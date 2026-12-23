// Gera exemplos/saida/componentes.html, um arquivo só, que abre direto no navegador.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const caminho = (relativo) => fileURLToPath(new URL(relativo, import.meta.url));

/** `react` é a pasta node_modules de onde vem o React, para testar versões diferentes. */
export async function montar(saida, react = caminho('../node_modules')) {
  const { outputFiles } = await build({
    entryPoints: [caminho('./componentes.tsx')],
    bundle: true,
    minify: true,
    write: false,
    outdir: 'saida',
    jsx: 'automatic',
    loader: { '.woff2': 'dataurl' },
    alias: { react: `${react}/react`, 'react-dom': `${react}/react-dom` },
    define: { 'process.env.NODE_ENV': '"development"' },
    logLevel: 'warning',
  });
  const texto = (tipo) => outputFiles.find(({ path }) => path.endsWith(tipo)).text;
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Componentes do design system</title>
<style>${texto('.css')}</style>
</head>
<body>
<div id="raiz"></div>
<script>${texto('.js').replaceAll('</script', '<\\/script')}</script>
</body>
</html>
`;
  writeFileSync(saida, html);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(caminho('./saida'), { recursive: true });
  await montar(caminho('./saida/componentes.html'));
  console.log('Pronto: abra exemplos/saida/componentes.html no navegador.');
}
