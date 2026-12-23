import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { servir } from './servidor.mjs';

const programa = fileURLToPath(new URL('../desempenho/ds-desempenho.mjs', import.meta.url));
const raiz = fileURLToPath(new URL('..', import.meta.url));
const pasta = mkdtempSync(join(tmpdir(), 'ds-desempenho-'));
let contador = 0;

function rodar(medicao, configuracao, { opcoes = [], ambiente = {} } = {}) {
  const arquivo = join(pasta, `${(contador += 1)}.json`);
  writeFileSync(arquivo, JSON.stringify(configuracao));
  return new Promise((pronto) => {
    execFile(process.execPath, [programa, medicao, arquivo, ...opcoes], { cwd: raiz, env: { ...process.env, ...ambiente } }, (erro, saida, falha) =>
      pronto({ codigo: erro?.code ?? 0, texto: saida + falha }),
    );
  });
}

describe('medições de desempenho', { concurrency: 2 }, () => {
  let servidor;
  const recebidos = [];

  before(async () => {
    servidor = await servir((pedido, resposta) => {
      recebidos.push(pedido);
      const { pathname } = new URL(pedido.url, 'http://x');
      if (pathname === '/lento') return setTimeout(() => resposta.end('ok'), 200);
      if (pathname === '/erro') return resposta.writeHead(500).end();
      if (pathname === '/entrar-primeiro') return resposta.writeHead(302, { location: '/' }).end();
      if (pathname === '/pesado.js') return resposta.writeHead(200, { 'content-type': 'text/javascript' }).end(`//${'x'.repeat(700 * 1024)}`);
      resposta.writeHead(200, { 'content-type': 'text/html' });
      resposta.end(`<title>t</title><h1>Olá</h1>${pathname === '/pesada' ? '<script src="/pesado.js" async></script>' : ''}`);
    });
  });
  after(() => servidor.fechar());

  const carga = (passos, resto) => ({
    endereco: servidor.endereco,
    carga: { pessoas: 5, subida: 0.2, duracao: 1, pausa: [0, 0.05], passos, ...resto },
  });

  test('carga dentro da meta termina bem', async () => {
    const { codigo, texto } = await rodar('carga', carga([{ nome: 'Início', caminho: '/' }], { metaMs: 5000 }));
    assert.equal(codigo, 0, texto);
    assert.match(texto, /\| Início \| \d+/);
  });

  test('carga fora da meta diz o que falhou', async () => {
    const { codigo, texto } = await rodar(
      'carga',
      carga([
        { nome: 'Lento', caminho: '/lento', metaMs: 100 },
        { nome: 'Quebrado', caminho: '/erro' },
        { nome: 'Sem entrar', caminho: '/entrar-primeiro' },
      ]),
    );
    assert.equal(codigo, 1, texto);
    assert.match(texto, /Lento: \d+ ms em 95%/);
    assert.match(texto, /Quebrado: 100% com erro \(resposta 500/);
    assert.match(texto, /Sem entrar: 100% com erro \(resposta 302/);
  });

  test('carga em outro computador pede autorização antes de enviar qualquer pedido', async () => {
    const { codigo, texto } = await rodar('carga', { ...carga([{ nome: 'Início', caminho: '/' }]), endereco: 'http://sistema.invalid' });
    assert.equal(codigo, 2);
    assert.match(texto, /--autorizado/);
  });

  test('a senha vem do ambiente e não aparece no resultado', async () => {
    const configuracao = { ...carga([{ nome: 'Início', caminho: '/com-senha' }], { metaMs: 5000 }), cabecalhos: { authorization: 'Bearer ${DS_SENHA}' } };
    const sem = await rodar('carga', configuracao);
    assert.equal(sem.codigo, 2);
    assert.match(sem.texto, /Falta a variável de ambiente DS_SENHA/);
    const com = await rodar('carga', configuracao, { ambiente: { DS_SENHA: 'segredo' } });
    assert.equal(com.codigo, 0, com.texto);
    assert.ok(!com.texto.includes('segredo'));
    assert.equal(recebidos.find(({ url }) => url === '/com-senha').headers.authorization, 'Bearer segredo');
  });

  test('página leve passa, e página pesada não', async () => {
    const lista = [{ nome: 'Leve', caminho: '/' }, { nome: 'Pesada', caminho: '/pesada' }];
    const { codigo, texto } = await rodar('paginas', { endereco: servidor.endereco, paginas: { lista, metaSegundos: 30 } });
    assert.equal(codigo, 1, texto);
    assert.match(texto, /Pesada: 70\d KB\. O limite é 500 KB/);
    assert.doesNotMatch(texto, /- Leve/);
  });

  test('página que leva para a tela de entrada não é medida', async () => {
    const { codigo, texto } = await rodar('paginas', { endereco: servidor.endereco, paginas: { lista: [{ nome: 'x', caminho: '/entrar-primeiro' }] } });
    assert.equal(codigo, 2);
    assert.match(texto, /levou para outra página/);
  });

  test('o modelo tem o formato que as medições leem', () => {
    const modelo = JSON.parse(readFileSync(new URL('../modelos/desempenho.json', import.meta.url), 'utf8'));
    for (const { nome, caminho } of [...modelo.carga.passos, ...modelo.paginas.lista]) {
      assert.ok(nome && caminho.startsWith('/'));
    }
  });
});
