import { readFileSync } from 'node:fs';

/** Erro de quem usa, para mostrar só a mensagem. */
export class ErroDeUso extends Error {}

/** Troca `${NOME}` pelo valor da variável de ambiente, para a senha não ficar no arquivo. */
function preencher(valor) {
  if (typeof valor === 'string') {
    return valor.replace(/\$\{(\w+)\}/g, (_, nome) => {
      if (process.env[nome] === undefined) throw new ErroDeUso(`Falta a variável de ambiente ${nome}.`);
      return process.env[nome];
    });
  }
  if (Array.isArray(valor)) return valor.map(preencher);
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor).map(([chave, conteudo]) => [chave, preencher(conteudo)]));
  }
  return valor;
}

export function lerConfiguracao(arquivo) {
  let texto;
  try {
    texto = readFileSync(arquivo, 'utf8');
  } catch {
    throw new ErroDeUso(`Não encontrei o arquivo ${arquivo}. Copie o modelo modelos/desempenho.json.`);
  }
  let configuracao;
  try {
    configuracao = JSON.parse(texto);
  } catch (erro) {
    throw new ErroDeUso(`O arquivo ${arquivo} não é um JSON válido: ${erro.message}`);
  }
  configuracao = preencher(configuracao);
  if (!URL.canParse(configuracao.endereco ?? '')) {
    throw new ErroDeUso(`Coloque em "endereco" o endereço do sistema, como http://localhost:3000.`);
  }
  return configuracao;
}

/** Junta o endereço do sistema com o caminho, mesmo quando o sistema mora numa subpasta. */
export function montarEndereco(endereco, caminho) {
  return endereco.replace(/\/$/, '') + caminho;
}

export function exigirLista(lista, onde) {
  if (!Array.isArray(lista) || lista.length === 0) throw new ErroDeUso(`Falta a lista "${onde}" no arquivo.`);
  for (const item of lista) {
    if (!item.nome || !item.caminho?.startsWith('/')) {
      throw new ErroDeUso(`Em "${onde}", cada item tem "nome" e um "caminho" que começa com /.`);
    }
  }
  return lista;
}

export const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

export function tabelaMarkdown(cabecalho, linhas) {
  return [cabecalho, cabecalho.map(() => '---'), ...linhas].map((linha) => `| ${linha.join(' | ')} |`).join('\n');
}
