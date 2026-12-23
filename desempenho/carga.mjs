import { monitorEventLoopDelay } from 'node:perf_hooks';
import { setTimeout as esperar } from 'node:timers/promises';

import { ErroDeUso, exigirLista, montarEndereco, numero, tabelaMarkdown } from './configuracao.mjs';

const LIMITE_DE_ESPERA = 30_000;

/** O tempo que 95% dos pedidos não passaram, com 0.95. */
function percentil(ordenados, parte) {
  return ordenados[Math.max(0, Math.ceil(ordenados.length * parte) - 1)];
}

async function pedir(endereco, { metodo = 'GET', corpo, cabecalhos, esperado = 200 }) {
  const inicio = performance.now();
  let erro = null;
  try {
    const resposta = await fetch(endereco, {
      method: metodo,
      headers: { ...(corpo ? { 'content-type': 'application/json' } : {}), ...cabecalhos },
      body: corpo ? JSON.stringify(corpo) : undefined,
      // Sem seguir: cair na tela de entrada é rápido e enganaria a medição.
      redirect: 'manual',
      signal: AbortSignal.timeout(LIMITE_DE_ESPERA),
    });
    await resposta.arrayBuffer();
    if (resposta.status !== esperado) erro = `resposta ${resposta.status}`;
  } catch (falha) {
    erro = falha.name === 'TimeoutError' ? 'passou de 30 s' : 'sem resposta';
  }
  return { tempo: performance.now() - inicio, erro };
}

/**
 * Cada pessoa segue os passos em ordem, com uma pausa entre eles, até o tempo acabar.
 * Só conta o que acontece depois que todas entraram.
 */
export async function medirCarga({ endereco, cabecalhos, carga = {} }, { autorizado = false } = {}) {
  const { pessoas = 20, subida = 10, duracao = 60, pausa = [1, 5], metaMs = 300, metaErros = 1 } = carga;
  const passos = exigirLista(carga.passos, 'carga.passos');
  const numeros = [pessoas, subida, duracao, metaMs, metaErros, ...pausa];
  if (pausa.length !== 2 || pessoas < 1 || duracao <= 0 || numeros.some((n) => !(n >= 0))) {
    throw new ErroDeUso('Confira os números de "carga". A pausa tem dois: o menor e o maior, em segundos.');
  }

  const { hostname, host } = new URL(endereco);
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(hostname) && !autorizado) {
    throw new ErroDeUso(
      `${host} não é este computador. O ensaio pode deixar o sistema lento para quem está usando.\n` +
        'Combine o horário com quem cuida do servidor e rode de novo com --autorizado.',
    );
  }

  console.log(`${pessoas} pessoas em ${host}: ${subida} s para entrarem todas e ${duracao} s de medição.`);
  const medidas = new Map(passos.map((passo) => [passo, { tempos: [], erros: new Map() }]));
  const comeco = performance.now() + subida * 1000;
  const fim = comeco + duracao * 1000;
  const folga = monitorEventLoopDelay({ resolution: 10 });
  folga.enable();

  async function pessoa(posicao) {
    await esperar((posicao / pessoas) * subida * 1000);
    for (;;) {
      for (const passo of passos) {
        const saida = performance.now();
        if (saida >= fim) return;
        const { tempo, erro } = await pedir(montarEndereco(endereco, passo.caminho), {
          ...passo,
          cabecalhos: { ...cabecalhos, ...passo.cabecalhos },
        });
        if (saida >= comeco) {
          const { tempos, erros } = medidas.get(passo);
          tempos.push(tempo);
          if (erro) erros.set(erro, (erros.get(erro) ?? 0) + 1);
        }
        const descanso = (pausa[0] + Math.random() * (pausa[1] - pausa[0])) * 1000;
        await esperar(Math.max(0, Math.min(descanso, fim - performance.now())));
      }
    }
  }
  await Promise.all(Array.from({ length: pessoas }, (_, posicao) => pessoa(posicao)));
  folga.disable();

  const falhas = [];
  const linhas = passos.map((passo) => {
    const { tempos, erros } = medidas.get(passo);
    const meta = passo.metaMs ?? metaMs;
    if (tempos.length === 0) {
      falhas.push(`${passo.nome}: nenhum pedido medido. Aumente a duração.`);
      return [passo.nome, '0', '', '', '', `${meta} ms`];
    }
    tempos.sort((a, b) => a - b);
    const p95 = percentil(tempos, 0.95);
    const parteComErro = ([...erros.values()].reduce((a, b) => a + b, 0) / tempos.length) * 100;
    if (p95 > meta) falhas.push(`${passo.nome}: ${Math.round(p95)} ms em 95% dos pedidos. A meta é ${meta} ms.`);
    if (parteComErro > metaErros) {
      const motivos = [...erros].map(([motivo, vezes]) => `${motivo}, ${vezes} vezes`).join('; ');
      falhas.push(`${passo.nome}: ${numero.format(parteComErro)}% com erro (${motivos}).`);
    }
    return [
      passo.nome,
      numero.format(tempos.length),
      `${Math.round(percentil(tempos, 0.5))} ms`,
      `${Math.round(p95)} ms`,
      `${numero.format(parteComErro)}%`,
      `${meta} ms`,
    ];
  });

  // Se quem mede engasga, o tempo medido é dele, e não do sistema.
  if (folga.percentile(95) / 1e6 > 50) {
    console.warn('Atenção: este computador não deu conta de simular tanta gente. Os tempos saíram maiores que os reais.');
  }

  return {
    tabela: tabelaMarkdown(['Passo', 'Pedidos', 'Metade em até', '95% em até', 'Erros', 'Meta'], linhas),
    falhas,
  };
}
