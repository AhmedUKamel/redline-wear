// usage: node tools/shot.mjs <url> <out.png> <width> <height> [lang] [waitMs]
import { spawn } from 'node:child_process';
const [url, out, w, h, lang = 'ar', wait = '6000'] = process.argv.slice(2);
const port = 9300 + Math.floor(Math.random() * 500);
const dir = `/tmp/rl-chrome-${port}`;
const ch = spawn('chromium', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-sandbox', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let list;
for (let i = 0; i < 40; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {} await sleep(250); }
const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {}; const logs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) pend[d.id](d.result); else if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + d.params.exceptionDetails.text + ' ' + (d.params.exceptionDetails.exception?.description || '').slice(0, 200)); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') logs.push('ERR ' + d.params.args.map((a) => a.value || a.description).join(' ').slice(0, 200)); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
const host = new URL(url).hostname;
const ck = await send('Network.setCookie', { name: 'lang', value: lang, url: new URL(url).origin + '/', secure: true }); await send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('rl-lang','" + lang + "')}catch(e){}" });
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 700 });
await send('Page.navigate', { url });
await sleep(+wait);
// scroll through to trigger lazy loads
const H = (await send('Runtime.evaluate', { expression: 'document.documentElement.scrollHeight', returnByValue: true })).result.value;
for (let y = 0; y < H; y += 600) { await send('Runtime.evaluate', { expression: `scrollTo(0,${y})` }); await sleep(120); }
await send('Runtime.evaluate', { expression: 'scrollTo(0,0)' }); await sleep(800);
const H2 = Math.min(9000, H);
const fs = await import('node:fs');
await send('Runtime.evaluate', { expression: "var st=document.createElement('style');st.textContent='.rl-top{position:absolute!important}';document.head.appendChild(st)" });
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: H2, deviceScaleFactor: 1, mobile: +w < 700 });
await sleep(1200);
const sh = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(out, Buffer.from(sh.data, 'base64'));
console.log(out, 'height', H2, 'logs', logs.length); logs.slice(0, 8).forEach((l) => console.log(l));
ws.close(); ch.kill();
