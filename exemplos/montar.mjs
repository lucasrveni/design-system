// Monta o site de exemplos em exemplos/saida. Abre direto no navegador, sem servidor.
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const caminho = (relativo) => fileURLToPath(new URL(relativo, import.meta.url));

/** `import codigo from 'codigo:./paginas/botoes.tsx'` traz o texto do arquivo, para mostrar na tela. */
const codigo = {
  name: 'codigo',
  setup(montagem) {
    montagem.onResolve({ filter: /^codigo:/ }, ({ path }) => ({ path: caminho(path.slice(7)), namespace: 'codigo' }));
    montagem.onLoad({ filter: /.*/, namespace: 'codigo' }, ({ path }) => ({
      // Quem copiar vai importar do pacote, e não desta pasta.
      contents: readFileSync(path, 'utf8').replace('../../componentes/index.js', 'design-system-prefeitura'),
      loader: 'text',
    }));
  },
};

/** `react` é a pasta node_modules de onde vem o React, para testar versões diferentes. */
export async function montar(saida, { react = caminho('../node_modules'), teste = false } = {}) {
  rmSync(saida, { recursive: true, force: true });
  mkdirSync(saida, { recursive: true });
  await build({
    entryPoints: { site: caminho('./site.tsx') },
    bundle: true,
    minify: !teste,
    outdir: saida,
    assetNames: 'fontes/[name]',
    jsx: 'automatic',
    loader: { '.woff2': 'file' },
    plugins: [codigo],
    alias: { react: `${react}/react`, 'react-dom': `${react}/react-dom` },
    define: { 'process.env.NODE_ENV': teste ? '"development"' : '"production"' },
    logLevel: 'warning',
  });
  writeFileSync(
    join(saida, 'index.html'),
    `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Os componentes do design system da Prefeitura, funcionando.">
<title>Design system da Prefeitura</title>
<link rel="icon" href="data:,">
<script>try{document.documentElement.dataset.tema=localStorage.getItem('ds-tema')||'claro'}catch{}</script>
<link rel="stylesheet" href="site.css">
</head>
<body>
<div id="raiz"></div>
<script src="site.js"></script>
</body>
</html>
`,
  );
  // O exemplo sem React usa os arquivos como eles são.
  for (const item of ['tokens', 'componentes/componentes.css', 'exemplos/perfis.html']) {
    cpSync(caminho(`../${item}`), join(saida, item), { recursive: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await montar(caminho('./saida'));
  console.log('Pronto: abra exemplos/saida/index.html no navegador.');
}
