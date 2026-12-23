import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { ErroDeUso, exigirLista, montarEndereco, numero, tabelaMarkdown } from './configuracao.mjs';

// Um 4G comum, num celular simples: 9 Mbps, 170 ms de resposta e processador 4 vezes mais lento.
const REDE_4G = { offline: false, latency: 170, downloadThroughput: 9e6 / 8, uploadThroughput: 9e6 / 8 };
const LENTIDAO = 4;
const VEZES = 3;
const ESPERA_MAXIMA = 20_000;

/** O Playwright vem do projeto que está sendo medido. */
async function abrirNavegador() {
  const { resolve } = createRequire(join(process.cwd(), 'package.json'));
  for (const pacote of ['playwright', '@playwright/test', 'playwright-core']) {
    let caminho;
    try {
      caminho = resolve(pacote);
    } catch {
      continue;
    }
    const modulo = await import(pathToFileURL(caminho).href);
    return (modulo.chromium ?? modulo.default.chromium).launch();
  }
  throw new ErroDeUso(
    'Esta medição usa o Playwright. Instale no seu projeto:\n' +
      '  npm install -D playwright\n  npx playwright install chromium',
  );
}

/**
 * Espera a página terminar: nada baixando, processador livre e nenhum pedido novo em meio
 * segundo. Só olhar a rede não basta: num computador lento, ela para enquanto o código roda,
 * e o que ele ainda vai pedir ficaria de fora. Página que nunca para é medida no limite.
 */
async function esperarTerminar(pagina, rede) {
  const limite = performance.now() + ESPERA_MAXIMA;
  let pedidos;
  do {
    pedidos = rede.pedidos;
    await pagina.evaluate(() => new Promise((pronto) => requestIdleCallback(() => setTimeout(pronto, 500))));
  } while ((rede.pedidos !== pedidos || rede.abertos.size > 0) && performance.now() < limite);
}

/** Abre a página como na primeira visita: sem nada guardado. */
async function abrir(navegador, endereco, cabecalhos) {
  const contexto = await navegador.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const pagina = await contexto.newPage();
    if (cabecalhos && Object.keys(cabecalhos).length > 0) {
      // Só para o próprio sistema: outro site citado na página não pode receber a senha.
      await pagina.route(`${new URL(endereco).origin}/**`, (rota) =>
        rota.continue({ headers: { ...rota.request().headers(), ...cabecalhos } }),
      );
    }
    const rede = await contexto.newCDPSession(pagina);
    const andamento = { pedidos: 0, abertos: new Set() };
    rede.on('Network.requestWillBeSent', ({ requestId }) => {
      andamento.pedidos += 1;
      andamento.abertos.add(requestId);
    });
    rede.on('Network.loadingFailed', ({ requestId }) => andamento.abertos.delete(requestId));
    const tipos = new Map();
    const pesos = {};
    rede.on('Network.responseReceived', ({ requestId, type }) => tipos.set(requestId, type));
    rede.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
      andamento.abertos.delete(requestId);
      const tipo = tipos.get(requestId) ?? 'Other';
      pesos[tipo] = (pesos[tipo] ?? 0) + encodedDataLength / 1024;
    });
    await rede.send('Network.enable');
    await rede.send('Network.emulateNetworkConditions', REDE_4G);
    await rede.send('Emulation.setCPUThrottlingRate', { rate: LENTIDAO });
    await pagina.addInitScript(() => {
      new PerformanceObserver((lista) => {
        window.__maiorConteudo = lista.getEntries().at(-1).startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    const resposta = await pagina.goto(endereco, { timeout: 60_000 });
    if (!resposta.ok()) throw new ErroDeUso(`${endereco} respondeu ${resposta.status()}.`);
    if (new URL(pagina.url()).pathname !== new URL(endereco).pathname) {
      throw new ErroDeUso(`${endereco} levou para outra página: ${new URL(pagina.url()).pathname}.`);
    }
    await esperarTerminar(pagina, andamento);
    const tempo = await pagina.evaluate(() => window.__maiorConteudo);
    return { pesos, total: Object.values(pesos).reduce((a, b) => a + b, 0), tempo: (tempo ?? NaN) / 1000 };
  } finally {
    await contexto.close();
  }
}

/** Quanto cada página baixa e em quanto tempo o conteúdo principal aparece. */
export async function medirPaginas({ endereco, cabecalhos, paginas = {} }) {
  const { metaKB = 500, metaSegundos = 2 } = paginas;
  const lista = exigirLista(paginas.lista, 'paginas.lista');
  const navegador = await abrirNavegador();
  const falhas = [];
  const linhas = [];
  try {
    for (const { nome, caminho, ...metas } of lista) {
      const limiteKB = metas.metaKB ?? metaKB;
      const limiteSegundos = metas.metaSegundos ?? metaSegundos;
      const visitas = [];
      // Uma por vez: juntas, disputariam o processador e o tempo sairia errado.
      for (let i = 0; i < VEZES; i++) {
        visitas.push(await abrir(navegador, montarEndereco(endereco, caminho), cabecalhos));
      }
      const { pesos, total } = visitas.reduce((a, b) => (b.total > a.total ? b : a));
      const tempo = visitas.map((visita) => visita.tempo).sort((a, b) => a - b)[Math.floor(VEZES / 2)];
      if (total > limiteKB) falhas.push(`${nome}: ${Math.round(total)} KB. O limite é ${limiteKB} KB.`);
      if (!(tempo <= limiteSegundos)) {
        falhas.push(
          Number.isNaN(tempo)
            ? `${nome}: a página abriu sem nenhum texto ou imagem para medir.`
            : `${nome}: ${numero.format(tempo)} s para mostrar o conteúdo. A meta é ${numero.format(limiteSegundos)} s.`,
        );
      }
      const kb = (tipo) => `${Math.round(pesos[tipo] ?? 0)} KB`;
      linhas.push([
        nome,
        `${Math.round(total)} KB`,
        kb('Script'),
        kb('Font'),
        kb('Image'),
        Number.isNaN(tempo) ? '' : `${numero.format(tempo)} s`,
        `${limiteKB} KB e ${numero.format(limiteSegundos)} s`,
      ]);
    }
  } finally {
    await navegador.close();
  }
  return {
    tabela: tabelaMarkdown(['Página', 'Peso', 'Código', 'Fontes', 'Imagens', 'Conteúdo no 4G', 'Meta'], linhas),
    falhas,
  };
}
