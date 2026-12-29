import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import { montar } from '../exemplos/montar.mjs';
import { servirPasta } from './servidor.mjs';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const temporaria = mkdtempSync(join(tmpdir(), 'ds-'));

/** `react` é a pasta node_modules de onde vem o React. */
export function testarComponentes(versao, react) {
  const modulos = fileURLToPath(new URL(react, import.meta.url));
  describe(`componentes no React ${versao}`, { concurrency: 4 }, () => {
    let navegador;
    let servidor;

    before(async () => {
      const pasta = join(temporaria, `react-${versao}`);
      await montar(pasta, { react: modulos, teste: true });
      assert.ok(readFileSync(join(pasta, 'site.js'), 'utf8').includes(`"${versao}.`), `o pacote não é do React ${versao}`);
      servidor = await servirPasta(pasta);
      navegador = await chromium.launch();
    });

    after(() => Promise.all([navegador?.close(), servidor?.fechar()]));

    /** Abre a página do site de exemplos, roda o passo e reprova se o React ou o navegador reclamarem de algo. */
    function cenario(nome, rota, passo, opcoes = {}) {
      test(nome, async () => {
        const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 }, ...opcoes });
        try {
          const pagina = await contexto.newPage();
          pagina.setDefaultTimeout(15_000);
          const queixas = [];
          pagina.on('console', (m) => ['error', 'warning'].includes(m.type()) && queixas.push(m.text()));
          pagina.on('pageerror', (erro) => queixas.push(erro.message));
          await pagina.goto(`${servidor.endereco}/#/${rota}`);
          const botao = (name) => pagina.getByRole('button', { name, exact: true });
          await passo({ pagina, botao, foco: () => pagina.evaluate(() => document.activeElement.textContent || document.activeElement.id) });
          assert.deepEqual(queixas, []);
        } finally {
          await contexto.close();
        }
      });
    }

    /** Segura as esperas do exemplo que duram `ms`, para o teste não correr contra o relógio. */
    async function segurar(pagina, ms) {
      await pagina.evaluate((alvo) => {
        const original = window.setTimeout;
        const presas = [];
        window.setTimeout = (funcao, tempo, ...resto) =>
          tempo === alvo ? presas.push(funcao) : original(funcao, tempo, ...resto);
        window.__soltar = () => {
          window.setTimeout = original;
          presas.forEach((funcao) => funcao());
        };
      }, ms);
      return () => pagina.evaluate(() => window.__soltar());
    }

    /** No meio de uma entrada, a cor e a posição ainda estão pela metade. */
    const parar = (pagina) =>
      pagina.evaluate(async () => {
        const passageiras = document.getAnimations().filter((a) => a.effect.getTiming().iterations !== Infinity);
        await Promise.allSettled(passageiras.map((a) => a.finished));
      });

    async function semProblemas(pagina, onde) {
      await parar(pagina);
      await pagina.evaluate(axe);
      const problemas = await pagina.evaluate(async () => {
        const { violations } = await window.axe.run();
        return violations.map((v) => `${v.id}: ${v.nodes[0].html}`);
      });
      assert.deepEqual(problemas, [], onde);
    }

    const PAGINAS = ['', 'botoes', 'formulario', 'campos', 'janelas', 'avisos', 'tabela', 'graficos'];
    const CELULAR = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

    for (const tema of ['claro', 'escuro']) {
      for (const rota of PAGINAS) {
        cenario(`acessibilidade no tema ${tema}: ${rota || 'início'}`, rota, async ({ pagina, botao }) => {
          await pagina.getByLabel('Aparência').selectOption(tema);
          // Um perfil em cada tema: o que muda entre eles é só medida.
          await pagina.getByLabel('Perfil').selectOption(tema === 'claro' ? 'publico' : 'interno');
          if (rota === 'formulario') await botao('Enviar pedido').click();
          if (rota === 'graficos') await pagina.getByText('Ver em tabela').first().click();
          await semProblemas(pagina, 'página');
          if (rota === 'janelas') {
            await botao('Trocar o nome').click();
            await semProblemas(pagina, 'diálogo');
          }
        });
      }
    }

    cenario('no celular, nenhuma página rola de lado e o toque tem 44 px', '', async ({ pagina }) => {
      await pagina.getByLabel('Perfil').selectOption('interno');
      for (const rota of PAGINAS) {
        await pagina.evaluate((r) => (location.hash = `#/${r}`), rota);
        await pagina.waitForTimeout(100);
        await parar(pagina);
        assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth), 390, rota);
        const baixos = await pagina.evaluate(() =>
          [...document.querySelectorAll('button, select, summary, .ds-entrada, .ds-opcao, .ds-menu-item')]
            .filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 44)
            .map((e) => e.outerHTML),
        );
        assert.deepEqual(baixos, [], rota);
      }
    }, CELULAR);

    cenario('o menu destaca a página, e a tecla Tab começa pelo atalho para o conteúdo', 'tabela', async ({ pagina, foco }) => {
      const menu = pagina.getByRole('navigation', { name: 'Menu principal' });
      assert.equal(await menu.locator('[aria-current=page]').textContent(), 'Tabela');
      await pagina.keyboard.press('Tab');
      assert.equal(await foco(), 'Pular para o conteúdo');
      await pagina.keyboard.press('Enter');
      assert.equal(await pagina.evaluate(() => document.activeElement.id), 'conteudo');
      await menu.getByRole('link', { name: 'Gráficos' }).click();
      assert.equal(await menu.locator('[aria-current=page]').textContent(), 'Gráficos');
    });

    cenario('no celular, o menu é uma gaveta', 'tabela', async ({ pagina, botao }) => {
      const gaveta = pagina.getByRole('dialog', { name: 'Design system' });
      await botao('Abrir o menu').tap();
      await gaveta.waitFor();
      await semProblemas(pagina, 'gaveta');
      await pagina.keyboard.press('Escape');
      await gaveta.waitFor({ state: 'hidden' });
      assert.ok(await botao('Abrir o menu').evaluate((e) => e === document.activeElement), 'o foco volta');
      await botao('Abrir o menu').tap();
      await gaveta.getByRole('link', { name: 'Gráficos' }).tap();
      await gaveta.waitFor({ state: 'hidden' });
      await pagina.getByRole('heading', { level: 1, name: 'Gráficos' }).waitFor();
    }, CELULAR);

    cenario('a máscara pontua, guarda sem pontuação e não perde o cursor', 'campos', async ({ pagina }) => {
      const cpf = pagina.getByLabel('CPF');
      const cursor = () => cpf.evaluate((e) => e.selectionStart);
      const ir = (posicao) => cpf.evaluate((e, p) => e.setSelectionRange(p, p), posicao);
      await cpf.pressSequentially('5299a8224725');
      assert.equal(await cpf.inputValue(), '529.982.247-25');
      await pagina.getByText('Vai para o banco: 52998224725').waitFor();

      await cpf.press('9');
      assert.equal(await cpf.inputValue(), '529.982.247-25', 'campo cheio ignora a tecla');

      // Com o cursor depois do ponto, apagar tira o número antes dele: o 9.
      await ir(4);
      await cpf.press('Backspace');
      assert.equal(await cpf.inputValue(), '529.822.472-5');
      assert.equal(await cursor(), 2);
      await cpf.press('9');
      assert.equal(await cpf.inputValue(), '529.982.247-25');
      assert.equal(await cursor(), 3);

      await cpf.fill('');
      await cpf.fill('111.111.111-11');
      await pagina.getByText('Este CPF não confere').waitFor();
    });

    cenario('CNPJ com letras e telefone colado com +55', 'campos', async ({ pagina }) => {
      const cnpj = pagina.getByLabel('CNPJ');
      await cnpj.pressSequentially('12abc34501de35');
      assert.equal(await cnpj.inputValue(), '12.ABC.345/01DE-35');
      assert.equal(await pagina.getByText('Este CNPJ não confere').count(), 0);
      const telefone = pagina.getByLabel('Telefone');
      await telefone.fill('+55 (11) 90000-0000');
      assert.equal(await telefone.inputValue(), '(11) 90000-0000');
      await telefone.fill('1130000000');
      assert.equal(await telefone.inputValue(), '(11) 3000-0000');
    });

    cenario('a data aceita digitar e escolher no calendário', 'campos', async ({ pagina, botao }) => {
      const data = pagina.getByRole('textbox', { name: 'Data de nascimento' });
      await data.pressSequentially('10032027');
      assert.equal(await data.inputValue(), '10/03/2027');
      await pagina.getByText('Vai para o banco: 2027-03-10').waitFor();
      await data.fill('31/02/2027');
      await pagina.getByText('Esta data não existe').waitFor();
      await pagina.evaluate(() => {
        HTMLInputElement.prototype.showPicker = function () {
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(this, '2027-12-25');
          this.dispatchEvent(new Event('input', { bubbles: true }));
        };
      });
      await botao('Abrir calendário').click();
      assert.equal(await data.inputValue(), '25/12/2027');
      assert.equal(await pagina.getByText('Esta data não existe').count(), 0);
    });

    cenario('o envio recusa o que não serve e deixa tirar', 'campos', async ({ pagina, botao, foco }) => {
      const campo = pagina.getByLabel('Documentos');
      const arquivo = (name, tamanho) => ({ name, mimeType: 'application/octet-stream', buffer: Buffer.alloc(tamanho) });
      // Criados na própria página: passar 11 MB pelo teste demora em computador ocupado.
      await campo.evaluate((e, lista) => {
        const escolha = new DataTransfer();
        for (const [nome, tamanho] of lista) escolha.items.add(new File([new Uint8Array(tamanho)], nome));
        e.files = escolha.files;
        e.dispatchEvent(new Event('change', { bubbles: true }));
      }, [['foto.bmp', 10], ['grande.pdf', 11 * 1024 * 1024], ['rg.pdf', 2048]]);
      const recusas = pagina.getByRole('alert');
      await recusas.getByText('"foto.bmp" não é de um tipo aceito.').waitFor();
      await recusas.getByText('"grande.pdf" tem 11 MB. O limite é 10 MB.').waitFor();
      await campo.setInputFiles([arquivo('casa.jpg', 2048)]);
      await pagina.getByText('2 arquivos escolhidos').waitFor();
      assert.equal(await recusas.textContent(), '');
      await botao('Tirar rg.pdf').click();
      await pagina.getByText('1 arquivo escolhido', { exact: true }).waitFor();
      assert.ok(await campo.evaluate((e) => e === document.activeElement), 'o foco vai para o campo');
      const soltar = await segurar(pagina, 200);
      await botao('Enviar documentos').click();
      await pagina.getByRole('progressbar', { name: 'Envio' }).waitFor();
      await pagina.getByText('Enviando. Não feche esta página.').waitFor();
      await soltar();
      await pagina.getByText('casa.jpg').waitFor({ state: 'detached' });
    });

    cenario('o gráfico mostra os números por teclado, por ponteiro e em tabela', 'graficos', async ({ pagina }) => {
      const grafico = pagina.getByRole('figure', { name: /Pedidos recebidos/ });
      const area = grafico.getByRole('group', { name: /Use as setas/ });
      const detalhe = grafico.locator('.ds-grafico-detalhe');
      await area.focus();
      await pagina.keyboard.press('End');
      assert.match(await detalhe.textContent(), /^dez \(previsão\)Alvará: 220Certidão: 124Licença: 65$/);
      await pagina.keyboard.press('Escape');
      assert.equal(await detalhe.count(), 0);
      const { x, y } = await area.boundingBox();
      await pagina.mouse.move(x + 40, y + 100);
      assert.match(await detalhe.textContent(), /^janAlvará: 120/);
      await grafico.getByText('Ver em tabela').click();
      await grafico.getByRole('row', { name: 'abr 149 98 Sem dado' }).waitFor();
    });

    cenario('o resumo de erros recebe o foco e leva ao campo', 'formulario', async ({ pagina, botao, foco }) => {
      await botao('Enviar pedido').click();
      assert.match(await foco(), /Falta corrigir 4 campos/);
      await pagina.getByRole('link', { name: /O CPF tem 11/ }).click();
      assert.equal(await foco(), 'cpf');
      const cpf = pagina.getByRole('textbox', { name: 'CPF' });
      assert.equal(await cpf.getAttribute('aria-invalid'), 'true');
      assert.equal(await cpf.getAttribute('aria-describedby'), 'cpf-ajuda cpf-erro');
    });

    cenario('formulário certo mostra o aviso rápido, que some sozinho', 'formulario', async ({ pagina, botao }) => {
      await pagina.getByRole('textbox', { name: 'CPF' }).fill('000.000.000-00');
      await pagina.getByRole('combobox', { name: 'Serviço' }).selectOption('Alvará');
      await pagina.getByLabel('Por e-mail').check();
      await pagina.getByLabel(/Li e aceito/).check();
      await botao('Enviar pedido').click();
      const aviso = pagina.getByText('Pedido enviado');
      await aviso.waitFor();
      await aviso.waitFor({ state: 'detached', timeout: 8000 });
    });

    cenario('o diálogo cuida do foco, do Esc e do clique fora', 'janelas', async ({ pagina, botao }) => {
      const dialogo = pagina.getByRole('dialog', { name: 'Trocar o nome' });
      const origem = botao('Trocar o nome');
      const focado = (alvo) => alvo.evaluate((e) => e === document.activeElement);

      await origem.click();
      assert.ok(await focado(pagina.getByRole('textbox', { name: 'Nome' })), 'começa no primeiro campo');
      await pagina.keyboard.press('Escape');
      await dialogo.waitFor({ state: 'hidden' });
      assert.ok(await focado(origem), 'volta ao botão');

      await origem.click();
      const { x, y } = await dialogo.boundingBox();
      await pagina.mouse.move(x + 60, y + 30);
      await pagina.mouse.down();
      await pagina.mouse.move(5, 5);
      await pagina.mouse.up();
      assert.ok(await dialogo.isVisible(), 'arrastar para fora não fecha');
      await pagina.mouse.click(5, 5);
      await dialogo.waitFor({ state: 'hidden' });
    });

    const animando = (alvo) => alvo.evaluate((e) => e.getAnimations().length > 0);

    cenario('o diálogo sai aos poucos, com o conteúdo, e já devolve o foco', 'janelas', async ({ pagina, botao }) => {
      // Lento de propósito, para dar tempo de olhar no meio.
      await pagina.addStyleTag({ content: ':root { --ds-duracao: 2s; --ds-duracao-rapida: 2s; }' });
      const dialogo = pagina.locator('dialog', { hasText: 'Trocar o nome' });
      await botao('Trocar o nome').click();
      assert.ok(await animando(dialogo), 'entra com transição');
      await pagina.getByRole('textbox', { name: 'Nome' }).fill('Outro nome');
      await pagina.keyboard.press('Escape');
      assert.deepEqual(
        await dialogo.evaluate((e) => [e.open, e.inert, e.checkVisibility(), e.querySelector('input').value]),
        [false, true, true, 'Outro nome'],
      );
      assert.ok(await botao('Trocar o nome').evaluate((e) => e === document.activeElement), 'o foco não espera');

      // Abrir de novo no meio da saída começa do zero.
      await pagina.keyboard.press('Enter');
      const nome = pagina.getByRole('textbox', { name: 'Nome' });
      assert.equal(await nome.inputValue(), 'Lista de março');
      await pagina.waitForTimeout(2300);
      assert.ok(await nome.isVisible(), 'a saída anterior não apaga a nova');
      await pagina.keyboard.press('Escape');
      await pagina.locator('dialog .ds-janela').waitFor({ state: 'detached' });
    });

    cenario('quem pediu menos movimento não vê transição', 'janelas', async ({ pagina, botao }) => {
      const demora = () =>
        pagina.evaluate(() =>
          Math.max(0, ...document.getAnimations().map((a) => a.effect.getComputedTiming().activeDuration)),
        );
      await botao('Trocar o nome').click();
      assert.ok((await demora()) < 1, 'entra na hora');
      await pagina.keyboard.press('Escape');
      assert.ok((await demora()) < 1, 'sai na hora');
      await pagina.locator('dialog .ds-janela').waitFor({ state: 'detached' });
    }, { reducedMotion: 'reduce' });

    cenario('a ajuda abre dentro do diálogo, e o Esc fecha só ela', 'janelas', async ({ pagina, botao }) => {
      await botao('Trocar o nome').click();
      await botao('O que é nome').press('Enter');
      const texto = pagina.getByText('Como a lista aparece para todos.');
      await texto.waitFor();
      await pagina.keyboard.press('Escape');
      await texto.waitFor({ state: 'hidden' });
      assert.ok(await pagina.getByRole('dialog', { name: 'Trocar o nome' }).isVisible());
    });

    cenario('a ajuda abre perto do botão', 'formulario', async ({ pagina, botao }) => {
      await botao('O que é serviço').click();
      const cartao = pagina.getByRole('dialog', { name: 'O que é serviço' });
      const origem = await botao('O que é serviço').boundingBox();
      await pagina.waitForFunction(() => document.querySelector('.ds-ajuda-cartao:popover-open')?.style.top);
      const caixa = await cartao.boundingBox();
      const distancia = Math.min(Math.abs(caixa.y - origem.y - origem.height), Math.abs(origem.y - caixa.y - caixa.height));
      assert.ok(distancia < 10, `a ${distancia} px do botão`);
      await botao('O que é serviço').click();
      await cartao.waitFor({ state: 'hidden' });
    });

    cenario('sem a API de popover, a ajuda abre e fecha pelos botões', 'formulario', async ({ pagina, botao }) => {
      await pagina.addInitScript(() => {
        delete HTMLElement.prototype.showPopover;
        delete HTMLElement.prototype.hidePopover;
      });
      await pagina.reload();
      const cartao = pagina.getByRole('dialog', { name: 'O que é serviço' });
      assert.ok(await cartao.isHidden());
      await botao('O que é serviço').click();
      await cartao.waitFor();
      await cartao.getByRole('button', { name: 'Fechar' }).click();
      await cartao.waitFor({ state: 'hidden' });
    });

    cenario('a confirmação começa no botão seguro e não fecha com clique fora', 'janelas', async ({ pagina, botao, foco }) => {
      await botao('Publicar lista').click();
      const dialogo = pagina.getByRole('alertdialog', { name: 'Publicar esta lista?' });
      assert.equal(await foco(), 'Voltar');
      await pagina.mouse.click(5, 5);
      assert.ok(await dialogo.isVisible());
      const soltar = await segurar(pagina, 800);
      await dialogo.getByRole('button', { name: 'Publicar lista' }).click();
      await pagina.keyboard.press('Escape');
      await pagina.keyboard.press('Escape');
      // No segundo Esc seguido, o navegador fecha por conta própria, e o diálogo reabre em seguida.
      await dialogo.waitFor();
      await pagina.waitForTimeout(200);
      assert.ok(await dialogo.isVisible(), 'espera a resposta mesmo com Esc');
      await soltar();
      await dialogo.waitFor({ state: 'hidden' });
      await pagina.getByText('Lista publicada').waitFor();
    });

    cenario('a confirmação que falha mostra o erro e continua aberta', 'janelas', async ({ pagina, botao }) => {
      await botao('Excluir pedido').click();
      const dialogo = pagina.getByRole('alertdialog', { name: 'Excluir este pedido?' });
      await dialogo.getByRole('button', { name: 'Excluir pedido' }).click();
      await dialogo.getByRole('alert').getByText('Não conseguimos concluir').waitFor();
      await pagina.keyboard.press('Escape');
      await dialogo.waitFor({ state: 'hidden' });
    });

    cenario('a paginação anda e respeita o começo e o fim', 'tabela', async ({ pagina, botao }) => {
      const faixa = () => pagina.getByRole('navigation', { name: 'Páginas de pedidos' }).getByRole('status').textContent();
      assert.equal(await faixa(), '1–25 de 60 pedidos');
      assert.ok(await botao('Anterior').isDisabled());
      await botao('Próxima').click();
      await botao('Próxima').click();
      assert.equal(await faixa(), '51–60 de 60 pedidos');
      assert.ok(await botao('Próxima').isDisabled());
      await pagina.getByLabel('Linhas por página').selectOption('100');
      assert.equal(await faixa(), '1–60 de 60 pedidos');
    });

    cenario('o tema escolhido continua depois de recarregar, e o papel sai claro', '', async ({ pagina }) => {
      const fundo = () => pagina.evaluate(() => getComputedStyle(document.body).backgroundColor);
      assert.equal(await fundo(), 'rgb(248, 250, 252)');
      await pagina.getByLabel('Aparência').selectOption('escuro');
      assert.equal(await fundo(), 'rgb(15, 23, 42)');
      await pagina.reload();
      await pagina.waitForFunction(() => document.documentElement.dataset.tema === 'escuro');
      assert.equal(await pagina.getByLabel('Aparência').inputValue(), 'escuro');
      await pagina.emulateMedia({ media: 'print' });
      assert.equal(await fundo(), 'rgb(248, 250, 252)');
    });

    cenario('o tema automático segue o aparelho', '', async ({ pagina }) => {
      const fundo = () => pagina.evaluate(() => getComputedStyle(document.body).backgroundColor);
      assert.equal(await fundo(), 'rgb(248, 250, 252)', 'sem escolha, continua claro');
      await pagina.getByLabel('Aparência').selectOption('auto');
      assert.equal(await fundo(), 'rgb(15, 23, 42)');
    }, { colorScheme: 'dark' });
  });
}
