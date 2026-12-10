import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { handle } from '../api/anfragen.js';

const staticTypes = { html: 'text/html', css: 'text/css', js: 'text/javascript', png: 'image/png' };
const routes = /^\/(?:[a-z][a-z-]*\.(?:html|css|js)|images\/[a-z][a-z-]*\.png)$/;
createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/api/anfragen') return handle(req, res);
  if (!['GET', 'HEAD'].includes(req.method) || (path !== '/' && !routes.test(path))) {
    res.writeHead(404).end();
    return;
  }
  try {
    const file = path === '/' ? 'index.html' : 'public' + path;
    const type = staticTypes[file.split('.').at(-1)];
    const contents = await readFile(file);
    res.writeHead(200, { 'Content-Type': type + (type.startsWith('text/') ? '; charset=utf-8' : '') });
    res.end(req.method === 'HEAD' ? undefined : contents);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
}).listen(3000, '127.0.0.1', () => console.log('http://127.0.0.1:3000'));
