import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const root = resolve(process.env.CASTLE_SITE_ROOT || fileURLToPath(new URL('../', import.meta.url)));
const prefix = '/castle-photography-web/';
const compress = promisify(gzip);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json'
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === prefix.slice(0, -1)) {
    response.writeHead(308, { Location: prefix }).end();
    return;
  }
  try {
    const path = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : url.pathname.slice(1);
    let file = resolve(root, decodeURIComponent(path));
    if (file !== root && !file.startsWith(root + sep)) throw new Error('Outside project');
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    const body = await readFile(file);
    const extension = extname(file);
    const headers = { 'Content-Type': types[extension] || 'application/octet-stream' };
    if (['.html', '.css', '.js', '.xml', '.txt', '.webmanifest'].includes(extension) &&
        /\bgzip\b/.test(request.headers['accept-encoding'] || '')) {
      const zipped = await compress(body);
      response.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' }).end(zipped);
      return;
    }
    response.writeHead(200, headers).end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': types['.html'] });
    response.end(await readFile(resolve(root, '404.html')).catch(() => 'Not found'));
  }
}).listen(Number(process.env.CASTLE_PORT || 4173), '127.0.0.1');
