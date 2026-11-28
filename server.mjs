import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const routes = new Map([
  ['/', ['index.html', 'text/html']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/app.mjs', ['app.mjs', 'text/javascript']],
  ['/lesson.mjs', ['lesson.mjs', 'text/javascript']],
  ['/library.mjs', ['library.mjs', 'text/javascript']],
  ['/interface.mjs', ['interface.mjs', 'text/javascript']],
  ['/whisper.mjs', ['whisper.mjs', 'text/javascript']],
  ['/whisper-worker.mjs', ['whisper-worker.mjs', 'text/javascript']],
  ['/images/lumi-study.webp', ['images/lumi-study.webp', 'image/webp']],
  ['/images/lumi-lessons.webp', ['images/lumi-lessons.webp', 'image/webp']],
]);

const port = Number(process.env.PORT || 8080);
createServer(async (request, response) => {
  const pathname = request.url.split('?')[0];
  const route = routes.get(pathname) || (/^\/audio\/[a-f0-9]{8}\.mp3$/.test(pathname) && [pathname.slice(1), 'audio/mpeg']);
  if (!route) {
    response.writeHead(404).end();
    return;
  }
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const body = await readFile(new URL(`./public/${route[0]}`, import.meta.url));
    const mime = route[1].startsWith('text/') ? `${route[1]}; charset=utf-8` : route[1];
    response.writeHead(200, { 'Content-Type': mime, 'Content-Length': body.length });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(500).end();
  }
}).listen(port, '0.0.0.0', () => console.log(`Lumi is ready at http://localhost:${port}`));
