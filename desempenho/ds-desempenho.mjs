#!/usr/bin/env node
// npx ds-desempenho carga | paginas   [arquivo]   [--autorizado]
// Como usar: docs/medir-desempenho.md

import { parseArgs } from 'node:util';

import { ErroDeUso, lerConfiguracao } from './configuracao.mjs';

const USO = `Como usar:
  npx ds-desempenho carga      várias pessoas usando ao mesmo tempo
  npx ds-desempenho paginas    peso e tempo de abertura no celular, com 4G

Lê o desempenho.json desta pasta. Para outro arquivo, coloque o caminho no fim.`;

const MEDICOES = {
  carga: async (...args) => (await import('./carga.mjs')).medirCarga(...args),
  paginas: async (...args) => (await import('./paginas.mjs')).medirPaginas(...args),
};

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { autorizado: { type: 'boolean' } },
  });
  const [nome, arquivo = 'desempenho.json'] = positionals;
  if (!Object.hasOwn(MEDICOES, nome ?? '')) throw new ErroDeUso(USO);
  const { tabela, falhas } = await MEDICOES[nome](lerConfiguracao(arquivo), values);
  console.log(`\n${tabela}\n`);
  if (falhas.length > 0) {
    console.error(`Fora da meta:\n${falhas.map((falha) => `- ${falha}`).join('\n')}`);
    process.exitCode = 1;
  } else {
    console.log('Tudo dentro da meta.');
  }
} catch (erro) {
  if (!(erro instanceof ErroDeUso) && !erro.code?.startsWith('ERR_PARSE_ARGS')) throw erro;
  console.error(erro.message);
  process.exitCode = 2;
}
