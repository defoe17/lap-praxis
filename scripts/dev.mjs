import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { handle } from '../api/anfragen.js';
const pages = new Map([
  ['/', ['index.html', 'text/html']],
  ['/styles.css', ['public/styles.css', 'text/css']],
  ['/main.js', ['public/main.js', 'text/javascript']]
]);
createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/api/anfragen') return handle(req, res);
  const page = pages.get(path);
  if (!page || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const file = await readFile(page[0]);
    res.writeHead(200, { 'Content-Type': page[1] + '; charset=utf-8' });
    res.end(req.method === 'HEAD' ? undefined : file);
  } catch {
    res.writeHead(500).end();
  }
}).listen(3000, '127.0.0.1', () => console.log('http://127.0.0.1:3000'));
