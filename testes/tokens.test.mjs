import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const ler = (caminho) => readFileSync(new URL(`../${caminho}`, import.meta.url), 'utf8');
const css = ler('tokens/tokens.css');

const cores = Object.fromEntries(
  [...css.matchAll(/--ds-([a-z0-9-]+):\s*(#[0-9a-f]{6});/g)].map(([, nome, valor]) => [nome, valor]),
);
const definidos = new Set([...css.matchAll(/(--ds-[a-z0-9-]+):/g)].map(([, nome]) => nome));

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a, b) {
  assert.ok(cores[a], `a cor ${a} não existe`);
  assert.ok(cores[b], `a cor ${b} não existe`);
  const [claro, escuro] = [luminancia(cores[a]), luminancia(cores[b])].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

const SITUACOES = ['sucesso', 'informacao', 'aviso', 'grave', 'erro', 'neutro'];

const TEXTO = [
  ...['grafite', 'cinza-escuro', 'cinza-medio', 'verde-texto', 'azul-institucional'].flatMap((cor) => [
    [cor, 'branco'],
    [cor, 'cinza-claro'],
  ]),
  ['grafite', 'cinza-fundo'],
  ['cinza-escuro', 'cinza-fundo'],
  ['azul-institucional', 'cinza-fundo'],
  ['verde-ativo', 'sucesso-fundo'],
  ['branco', 'verde-botao'],
  ['branco', 'verde-texto'],
  ['branco', 'azul-institucional'],
  ['branco', 'erro-texto'],
  ...SITUACOES.flatMap((s) => [
    [`${s}-texto`, `${s}-fundo`],
    [`${s}-texto`, 'branco'],
    [`${s}-texto`, 'cinza-claro'],
    ['grafite', `${s}-fundo`],
  ]),
];

const INTERFACE = [
  ['borda-campo', 'branco'],
  ['borda-campo', 'cinza-claro'],
  ...[1, 2, 3, 4, 5, 6].map((n) => [`serie-${n}`, 'branco']),
];

test('texto tem contraste de 4,5:1 ou mais', () => {
  for (const [frente, fundo] of TEXTO) {
    const valor = contraste(frente, fundo);
    assert.ok(valor >= 4.5, `${frente} sobre ${fundo}: ${valor.toFixed(2)}`);
  }
});

test('borda de campo e série de gráfico têm contraste de 3:1 ou mais', () => {
  for (const [frente, fundo] of INTERFACE) {
    const valor = contraste(frente, fundo);
    assert.ok(valor >= 3, `${frente} sobre ${fundo}: ${valor.toFixed(2)}`);
  }
});

test('os dois perfis definem os mesmos tokens', () => {
  const doPerfil = (nome) => {
    const bloco = new RegExp(`\\n(?::root,\\n)?\\[data-perfil='${nome}'\\] \\{([^}]*)\\}`).exec(css);
    assert.ok(bloco, `perfil ${nome} não encontrado`);
    return [...bloco[1].matchAll(/(--ds-[a-z0-9-]+):/g)].map(([, token]) => token);
  };
  assert.deepEqual(doPerfil('interno'), doPerfil('publico'));
});

test('todo token citado nos arquivos existe', () => {
  const arquivos = ['README.md', 'tokens/base.css', 'tokens/tailwind.css', 'tokens/tokens.css'];
  for (const pasta of ['docs', 'exemplos', 'modelos']) {
    for (const nome of readdirSync(new URL(`../${pasta}`, import.meta.url))) arquivos.push(`${pasta}/${nome}`);
  }
  for (const arquivo of arquivos) {
    for (const [, token] of ler(arquivo).matchAll(/var\((--ds-[a-z0-9-]+)\)/g)) {
      assert.ok(definidos.has(token), `${arquivo} cita ${token}, que não existe`);
    }
  }
});

test('as cores da documentação são as dos tokens', () => {
  const linhas = [...ler('docs/cores.md').matchAll(/^\| `([a-z0-9-]+)` \| `(#[0-9A-F]{6})`/gm)];
  assert.ok(linhas.length > 0);
  for (const [, nome, valor] of linhas) assert.equal(valor.toLowerCase(), cores[nome], nome);

  const situacoes = [...ler('docs/cores.md').matchAll(/^\| (\S+) \| `(#\w{6})` \| `(#\w{6})` \| `(#\w{6})`/gm)];
  assert.equal(situacoes.length, SITUACOES.length);
  for (const [, rotulo, cor, fundo, texto] of situacoes) {
    const nome = rotulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    assert.equal(cor.toLowerCase(), cores[`${nome}-cor`], rotulo);
    assert.equal(fundo.toLowerCase(), cores[`${nome}-fundo`], rotulo);
    assert.equal(texto.toLowerCase(), cores[`${nome}-texto`], rotulo);
  }
});
