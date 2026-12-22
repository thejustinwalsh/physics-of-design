import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
const types = {
  '.png': 'image/png',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.html': 'text/html',
  '.txt': 'text/plain',
  '.tgz': 'application/gzip',
};
createServer(async (req, res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  try {
    if (!/^[a-zA-Z0-9.-]+$/.test(name) || !Object.hasOwn(types, extname(name)))
      throw Error();
    const file = await readFile('dist/' + name);
    res.writeHead(200, {
      'Content-Type': types[extname(name)],
      'Cache-Control': 'no-store',
    });
    res.end(file);
  } catch {
    res.writeHead(404);
    res.end('Missing resource');
  }
}).listen(Number(process.env.PORT || 4177), '127.0.0.1', () =>
  console.log('Preview on http://127.0.0.1:' + (process.env.PORT || 4177)),
);
