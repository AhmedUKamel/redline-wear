// Local preview helper: media server (:4001) + two quick tunnels (theme :4000, media :4001).
// Writes .tunnel-url (theme) and .media-url (media). Stop with Ctrl+C. Prints no secrets.
// Prints the preview store URL (which carries the saved CLI token) only to files, never to stdout.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { Tunnel } from 'cloudflared';
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');
const BRAND = path.resolve(ROOT, '../../brand/assets');
const MIME = { '.mp4': 'video/mp4', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf' };
http.createServer((req, res) => {
  const p = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const f = path.join(BRAND, p);
  if (!f.startsWith(BRAND) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404, { 'access-control-allow-origin': '*' }); return res.end(); }
  const size = fs.statSync(f).size; const h = { 'access-control-allow-origin': '*', 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-cache' };
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m) { const s = m[1] ? +m[1] : 0, e = m[2] ? +m[2] : size - 1; res.writeHead(206, { ...h, 'content-range': `bytes ${s}-${e}/${size}`, 'content-length': e - s + 1 }); fs.createReadStream(f, { start: s, end: e }).pipe(res); }
  else { res.writeHead(200, { ...h, 'content-length': size }); fs.createReadStream(f).pipe(res); }
}).listen(4001);
const open = (port, file) => new Promise((resolve) => { const t = Tunnel.quick(`http://localhost:${port}`); t.on('url', (u) => { if (/^https:\/\/[a-z0-9-]+\.trycloudflare\.com\/?$/.test(u)) { fs.writeFileSync(path.join(ROOT, file), u.replace(/\/+$/, '')); resolve(u); } }); });
await open(4000, '.tunnel-url'); await open(4001, '.media-url');
console.log('tunnels ready');
setInterval(() => {}, 1 << 30);
