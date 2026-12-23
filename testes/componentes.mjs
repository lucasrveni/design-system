import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { chromium } from 'playwright';

import { montar } from '../exemplos/montar.mjs';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const temporaria = mkdtempSync(join(tmpdir(), 'ds-'));

/** `react` é a pasta node_modules de onde vem o React. */
export function testarComponentes(versao, react) {
  const modulos = fileURLToPath(new URL(react, import.meta.url));
  describe(`componentes no React ${versao}`, { concurrency: 4 }, () => {
    let navegador;
    let endereco;

    before(async () => {
      const arquivo = join(temporaria, `react-${versao}.html`);
      await montar(arquivo, modulos);
      assert.ok(readFileSync(arquivo, 'utf8').includes(`"${versao}.`), `o pacote não é do React ${versao}`);
      endereco = pathToFileURL(arquivo).href;
      navegador = await chromium.launch();
    });

    after(() => navegador?.close());

    /** Abre a página, roda o passo e reprova se o React ou o navegador reclamarem de algo. */
    function cenario(nome, passo, opcoes = {}) {
      test(nome, async () => {
        const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 }, ...opcoes });
        try {
          const pagina = await contexto.newPage();
          pagina.setDefaultTimeout(5000);
          const queixas = [];
          pagina.on('console', (m) => ['error', 'warning'].includes(m.type()) && queixas.push(m.text()));
          pagina.on('pageerror', (erro) => queixas.push(erro.message));
          await pagina.goto(endereco);
          const botao = (name) => pagina.getByRole('button', { name, exact: true });
          await passo({ pagina, botao, foco: () => pagina.evaluate(() => document.activeElement.textContent || document.activeElement.id) });
          assert.deepEqual(queixas, []);
        } finally {
          await contexto.close();
        }
      });
    }

    async function semProblemas(pagina, onde) {
      await pagina.evaluate(axe);
      const problemas = await pagina.evaluate(async () => {
        const { violations } = await window.axe.run();
        return violations.map((v) => `${v.id}: ${v.nodes[0].html}`);
      });
      assert.deepEqual(problemas, [], onde);
    }

    for (const tema of ['claro', 'escuro']) {
      for (const perfil of ['publico', 'interno']) {
        cenario(`acessibilidade, tema ${tema}, perfil ${perfil}`, async ({ pagina, botao }) => {
          await pagina.getByLabel('Aparência').selectOption(tema);
          await pagina.getByLabel('Perfil').selectOption(perfil);
          await botao('Enviar pedido').last().click();
          await semProblemas(pagina, 'página');
          await botao('Trocar o nome').click();
          await semProblemas(pagina, 'diálogo');
        });
      }
    }

    cenario('no celular, a página não rola de lado e o toque tem 44 px', async ({ pagina }) => {
      await pagina.getByLabel('Perfil').selectOption('interno');
      assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth), 390);
      const baixos = await pagina.evaluate(() =>
        [...document.querySelectorAll('button, select, input:not([type]), .ds-opcao')]
          .filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 44)
          .map((e) => e.outerHTML),
      );
      assert.deepEqual(baixos, []);
    }, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    cenario('o resumo de erros recebe o foco e leva ao campo', async ({ pagina, botao, foco }) => {
      await botao('Enviar pedido').last().click();
      assert.match(await foco(), /Falta corrigir 4 campos/);
      await pagina.getByRole('link', { name: /O CPF tem 11/ }).click();
      assert.equal(await foco(), 'cpf');
      const cpf = pagina.getByRole('textbox', { name: 'CPF' });
      assert.equal(await cpf.getAttribute('aria-invalid'), 'true');
      assert.equal(await cpf.getAttribute('aria-describedby'), 'cpf-ajuda cpf-erro');
    });

    cenario('formulário certo mostra o aviso rápido, que some sozinho', async ({ pagina, botao }) => {
      await pagina.getByRole('textbox', { name: 'CPF' }).fill('000.000.000-00');
      await pagina.getByRole('combobox', { name: 'Serviço' }).selectOption('Alvará');
      await pagina.getByLabel('Por e-mail').check();
      await pagina.getByLabel(/Li e aceito/).check();
      await botao('Enviar pedido').last().click();
      const aviso = pagina.getByText('Pedido enviado');
      await aviso.waitFor();
      await aviso.waitFor({ state: 'detached', timeout: 8000 });
    });

    cenario('o diálogo cuida do foco, do Esc e do clique fora', async ({ pagina, botao }) => {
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

    cenario('a ajuda abre dentro do diálogo, e o Esc fecha só ela', async ({ pagina, botao }) => {
      await botao('Trocar o nome').click();
      await botao('O que é nome').press('Enter');
      const texto = pagina.getByText('Como a lista aparece para todos.');
      await texto.waitFor();
      await pagina.keyboard.press('Escape');
      await texto.waitFor({ state: 'hidden' });
      assert.ok(await pagina.getByRole('dialog', { name: 'Trocar o nome' }).isVisible());
    });

    cenario('a ajuda abre perto do botão', async ({ pagina, botao }) => {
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

    cenario('sem a API de popover, a ajuda abre e fecha pelos botões', async ({ pagina, botao }) => {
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

    cenario('a confirmação começa no botão seguro e não fecha com clique fora', async ({ pagina, botao, foco }) => {
      await botao('Publicar lista').click();
      const dialogo = pagina.getByRole('alertdialog', { name: 'Publicar esta lista?' });
      assert.equal(await foco(), 'Voltar');
      await pagina.mouse.click(5, 5);
      assert.ok(await dialogo.isVisible());
      await dialogo.getByRole('button', { name: 'Publicar lista' }).click();
      await pagina.keyboard.press('Escape');
      await pagina.keyboard.press('Escape');
      assert.ok(await dialogo.isVisible(), 'espera a resposta mesmo com Esc');
      await dialogo.waitFor({ state: 'hidden' });
      await pagina.getByText('Lista publicada').waitFor();
    });

    cenario('a confirmação que falha mostra o erro e continua aberta', async ({ pagina, botao }) => {
      await botao('Excluir pedido').click();
      const dialogo = pagina.getByRole('alertdialog', { name: 'Excluir este pedido?' });
      await dialogo.getByRole('button', { name: 'Excluir pedido' }).click();
      await dialogo.getByRole('alert').getByText('Não conseguimos concluir').waitFor();
      await pagina.keyboard.press('Escape');
      await dialogo.waitFor({ state: 'hidden' });
    });

    cenario('a paginação anda e respeita o começo e o fim', async ({ pagina, botao }) => {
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

    cenario('o tema escolhido continua depois de recarregar, e o papel sai claro', async ({ pagina }) => {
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

    cenario('o tema automático segue o aparelho', async ({ pagina }) => {
      const fundo = () => pagina.evaluate(() => getComputedStyle(document.body).backgroundColor);
      assert.equal(await fundo(), 'rgb(248, 250, 252)', 'sem escolha, continua claro');
      await pagina.getByLabel('Aparência').selectOption('auto');
      assert.equal(await fundo(), 'rgb(15, 23, 42)');
    }, { colorScheme: 'dark' });
  });
}
