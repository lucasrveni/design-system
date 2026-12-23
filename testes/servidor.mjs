import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { createGzip } from 'node:zlib';

const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };

/** Sobe um servidor numa porta livre. Devolve o endereço e como fechar. */
export async function servir(responder) {
  const servidor = createServer(responder);
  await new Promise((pronto) => servidor.listen(0, '127.0.0.1', pronto));
  return {
    endereco: `http://127.0.0.1:${servidor.address().port}`,
    fechar: () => {
      servidor.closeAllConnections();
      return new Promise((pronto) => servidor.close(pronto));
    },
  };
}

/** Os arquivos de uma pasta, compactados, como um servidor de verdade faz. */
export function servirPasta(pasta) {
  return servir((pedido, resposta) => {
    let arquivo = join(pasta, normalize(new URL(pedido.url, 'http://x').pathname));
    try {
      if (statSync(arquivo).isDirectory()) arquivo = join(arquivo, 'index.html');
      statSync(arquivo);
    } catch {
      return resposta.writeHead(404).end();
    }
    const tipo = extname(arquivo);
    const compacta = tipo !== '.woff2';
    resposta.writeHead(200, { 'content-type': TIPOS[tipo] ?? 'application/octet-stream', ...(compacta ? { 'content-encoding': 'gzip' } : {}) });
    const leitura = createReadStream(arquivo);
    (compacta ? leitura.pipe(createGzip()) : leitura).pipe(resposta);
  });
}
