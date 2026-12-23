import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const ler = (caminho) => readFileSync(new URL(`../${caminho}`, import.meta.url), 'utf8');
const css = ler('tokens/tokens.css');

/** O conteúdo do primeiro bloco com este seletor, depois do ponto dado. */
function bloco(seletor, desde = '') {
  const inicio = css.indexOf(seletor, css.indexOf(desde));
  assert.ok(inicio >= 0, `${seletor} não encontrado`);
  return css.slice(css.indexOf('{', inicio) + 1, css.indexOf('}', inicio));
}

const valores = (texto) =>
  Object.fromEntries([...texto.matchAll(/--ds-([a-z0-9-]+):\s*([^;]+);/g)].map(([, nome, valor]) => [nome, valor]));

const TEMAS = {
  claro: valores(bloco(":root,\n[data-tema='claro'],\n[data-tema='auto'] {")),
  escuro: valores(bloco("[data-tema='escuro'] {")),
};
const definidos = new Set([...css.matchAll(/(--ds-[a-z0-9-]+):/g)].map(([, nome]) => nome));

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(tema, a, b) {
  const cores = TEMAS[tema];
  assert.ok(cores[a], `a cor ${a} não existe`);
  assert.ok(cores[b], `a cor ${b} não existe`);
  const [claro, escuro] = [luminancia(cores[a]), luminancia(cores[b])].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

const SITUACOES = ['sucesso', 'informacao', 'aviso', 'grave', 'erro', 'neutro'];

const TEXTO = [
  ...['texto', 'texto-secundario', 'texto-apoio', 'link', 'marca-texto', ...SITUACOES.map((s) => `${s}-texto`)].flatMap(
    (cor) => [
      [cor, 'superficie'],
      [cor, 'fundo'],
    ],
  ),
  ['texto', 'fundo-suave'],
  ['texto-secundario', 'fundo-suave'],
  ['link', 'fundo-suave'],
  ['menu-ativo', 'sucesso-fundo'],
  ...['principal', 'principal-ponteiro', 'perigo', 'perigo-ponteiro'].map((cor) => ['texto-sobre-cor', cor]),
  ...SITUACOES.flatMap((s) => [
    [`${s}-texto`, `${s}-fundo`],
    ['texto', `${s}-fundo`],
  ]),
];

const INTERFACE = [
  ['borda-campo', 'superficie'],
  ['borda-campo', 'fundo'],
  ...[1, 2, 3, 4, 5, 6].map((n) => [`serie-${n}`, 'superficie']),
];

for (const tema of Object.keys(TEMAS)) {
  test(`tema ${tema}: texto tem contraste de 4,5:1 ou mais`, () => {
    for (const [frente, fundo] of TEXTO) {
      const valor = contraste(tema, frente, fundo);
      assert.ok(valor >= 4.5, `${frente} sobre ${fundo}: ${valor.toFixed(2)}`);
    }
  });

  test(`tema ${tema}: borda de campo e série de gráfico têm contraste de 3:1 ou mais`, () => {
    for (const [frente, fundo] of INTERFACE) {
      const valor = contraste(tema, frente, fundo);
      assert.ok(valor >= 3, `${frente} sobre ${fundo}: ${valor.toFixed(2)}`);
    }
  });

  test(`tema ${tema}: o foco tem a cor dos links`, () => {
    assert.equal(TEMAS[tema].foco, `3px solid ${TEMAS[tema].link}`);
  });
}

test('os temas definem os mesmos tokens', () => {
  assert.deepEqual(Object.keys(TEMAS.escuro), Object.keys(TEMAS.claro));
});

test('o tema automático usa os mesmos valores do escuro', () => {
  assert.deepEqual(valores(bloco("[data-tema='auto'] {", 'prefers-color-scheme: dark')), TEMAS.escuro);
});

test('os dois perfis definem os mesmos tokens', () => {
  const publico = valores(bloco("[data-perfil='publico'] {"));
  const interno = valores(bloco("[data-perfil='interno'] {"));
  assert.ok(Object.keys(publico).length > 0);
  assert.deepEqual(Object.keys(interno), Object.keys(publico));
});

test('todo token citado nos arquivos existe', () => {
  const arquivos = ['README.md'];
  for (const pasta of ['componentes', 'docs', 'exemplos', 'modelos', 'tokens']) {
    for (const nome of readdirSync(new URL(`../${pasta}`, import.meta.url))) {
      if (/\.(css|html|md|tsx?)$/.test(nome)) arquivos.push(`${pasta}/${nome}`);
    }
  }
  for (const arquivo of arquivos) {
    for (const [, token] of ler(arquivo).matchAll(/var\((--ds-[a-z0-9-]*[a-z0-9])(?![a-z0-9-])/g)) {
      if (token.startsWith('--ds-tom-')) continue; // Só existe dentro do componentes.css.
      assert.ok(definidos.has(token), `${arquivo} cita ${token}, que não existe`);
    }
  }
});

test('as cores da documentação são as dos tokens', () => {
  const texto = ler('docs/cores.md');
  const linhas = [...texto.matchAll(/^\| `([a-z0-9-]+)` \| `(#\w{6})` \| `(#\w{6})` \|/gm)];
  assert.ok(linhas.length > 0);
  for (const [, nome, claro, escuro] of linhas) {
    assert.equal(claro.toLowerCase(), TEMAS.claro[nome], `${nome} no claro`);
    assert.equal(escuro.toLowerCase(), TEMAS.escuro[nome], `${nome} no escuro`);
  }

  const situacoes = [...texto.matchAll(/^\| (\S+) \| (Claro|Escuro) \| `(#\w{6})` \| `(#\w{6})` \| `(#\w{6})` \|/gm)];
  assert.equal(situacoes.length, SITUACOES.length * 2);
  for (const [, rotulo, tema, cor, fundo, frente] of situacoes) {
    const nome = rotulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const cores = TEMAS[tema.toLowerCase()];
    assert.equal(cor.toLowerCase(), cores[`${nome}-cor`], `${rotulo}, ${tema}`);
    assert.equal(fundo.toLowerCase(), cores[`${nome}-fundo`], `${rotulo}, ${tema}`);
    assert.equal(frente.toLowerCase(), cores[`${nome}-texto`], `${rotulo}, ${tema}`);
  }
});
