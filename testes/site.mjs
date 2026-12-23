// Roda depois dos outros, sozinho: com o computador ocupado, o tempo medido sairia errado.

import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';
import { chromium } from 'playwright';

import { medirPaginas } from '../desempenho/paginas.mjs';
import { montar } from '../exemplos/montar.mjs';
import { servirPasta } from './servidor.mjs';

const pasta = mkdtempSync(join(tmpdir(), 'ds-site-'));
let servidor;

before(async () => {
  await montar(pasta);
  servidor = await servirPasta(pasta);
});
after(() => servidor.fechar());

test('o site de exemplos cumpre as metas de peso e de tempo', async () => {
  const { tabela, falhas } = await medirPaginas({
    endereco: servidor.endereco,
    paginas: {
      metaKB: 250,
      lista: [
        { nome: 'Com React', caminho: '/' },
        { nome: 'Só HTML', caminho: '/exemplos/perfis.html' },
      ],
    },
  });
  console.log(tabela);
  assert.deepEqual(falhas, []);
});

test('a foto grande diminui, e o que não é foto passa como veio', async () => {
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(new URL('../dist/reduzir-foto.js', import.meta.url))],
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'ds',
  });
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    await pagina.goto(servidor.endereco);
    await pagina.addScriptTag({ content: outputFiles[0].text });
    const resultado = await pagina.evaluate(async () => {
      const foto = async (largura, altura) => {
        const tela = Object.assign(document.createElement('canvas'), { width: largura, height: altura });
        const desenho = tela.getContext('2d');
        // Ruído, porque desenho liso em PNG já é menor que a foto reduzida.
        const pontos = desenho.createImageData(largura, altura);
        for (let i = 0; i < pontos.data.length; i++) pontos.data[i] = i % 4 === 3 ? 255 : Math.random() * 255;
        desenho.putImageData(pontos, 0, 0);
        return new File([await new Promise((ok) => tela.toBlob(ok, 'image/png'))], 'casa.png', { type: 'image/png' });
      };
      const grande = await ds.reduzirFoto(await foto(2400, 1800));
      const { width, height } = await createImageBitmap(grande);
      const pequena = await foto(300, 200);
      const texto = new File(['a'], 'a.pdf', { type: 'application/pdf' });
      const quebrada = new File(['a'], 'a.jpg', { type: 'image/jpeg' });
      return [
        grande.name, grande.type, width, height,
        (await ds.reduzirFoto(pequena)) === pequena,
        (await ds.reduzirFoto(texto)) === texto,
        (await ds.reduzirFoto(quebrada)) === quebrada,
      ];
    });
    assert.deepEqual(resultado, ['casa.jpg', 'image/jpeg', 2000, 1500, true, true, true]);
  } finally {
    await navegador.close();
  }
});
