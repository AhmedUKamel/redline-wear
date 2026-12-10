// Mobile menu and header checks (spec WI-21) on both domains. Run through scripts/mobile-menu-check.sh.
// Read-only: every non-GET request is blocked. With LOCAL=1 the uploaded custom CSS/JS are replaced, in this
// browser only, by the files in store/theme/custom-assets/ (preview before upload).
import fs from 'fs';
const [port, outdir, root] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const local = process.env.LOCAL === '1';
const files = { 'redline-custom.css': ['css', 'text/css'], 'redline-custom.js': ['js', 'application/javascript'] };
const domains = { custom: 'https://redline-wear.com', native: 'https://redline-wear-eg-sihaq.myeasyorders.com' };
const WANT = ['أطقم ميلتون كاملة', 'هوديز ميلتون', 'سويت بانتس ميلتون', 'بحث'];

const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); let errors = [];
const send = (method, params = {}) => new Promise(r => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id) { pend.get(m.id)?.(m.result); pend.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 80));
  if (m.method !== 'Fetch.requestPaused') return;
  const { requestId, request } = m.params;
  if (request.method !== 'GET') return send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
  const name = Object.keys(files).find(n => request.url.endsWith(n));
  if (local && name) {
    const [dir, type] = files[name];
    return send('Fetch.fulfillRequest', { requestId, responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: `${type}; charset=utf-8` }, { name: 'Access-Control-Allow-Origin', value: '*' }],
      body: fs.readFileSync(`${root}/store/theme/custom-assets/${dir}/${name}`).toString('base64') });
  }
  send('Fetch.continueRequest', { requestId });
};
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.value;
const shot = async n => fs.writeFileSync(`${outdir}/${n}.png`, Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));

const header = `(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const items = [...document.querySelectorAll('#eo-header .ps-menu-btn, #eo-header .ps-icon-btn, #eo-header .ps-desktop-nav-link')].filter(vis);
  const white = items.every(e => getComputedStyle(e).color === 'rgb(255, 255, 255)');
  const btn = document.querySelector('.ps-menu-btn');
  let tap = null;
  if (btn && vis(btn)) {
    const r = btn.getBoundingClientRect();
    const covered = [...document.querySelectorAll('#eo-header .ps-icon-btn')].filter(vis).filter(o => {
      const q = o.getBoundingClientRect(); return q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; }).length;
    tap = { w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), right: Math.round(r.right), overlapsOtherButtons: covered };
  }
  return { items: items.length, white, tap };
})()`;
const drawer = `(() => {
  const d = document.querySelector('aside.ps-mobile-menu');
  const rows = d ? [...d.querySelectorAll('a.ps-mobile-link, button.ps-mobile-link')].filter(e => e.offsetHeight > 0) : [];
  return { open: !!d && d.classList.contains('ps-open'), rows: rows.map(e => e.innerText.trim()),
           hrefs: rows.map(e => e.getAttribute('href')), white: rows.every(e => getComputedStyle(e).color === 'rgb(255, 255, 255)') };
})()`;

let failed = 0;
for (const [dom, base] of Object.entries(domains)) for (const width of [390, 1440]) for (const [page, path] of [['home', '/'], ['product', '/products/melton-oversized-hoodie']]) {
  const mobile = width < 500; errors = [];
  await send('Emulation.setDeviceMetricsOverride', { width, height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile });
  await send('Page.navigate', { url: base + path }); await sleep(7000);
  const tag = `${dom}-${width}-${page}`, top = await ev(header);
  await shot(`${tag}-top`);
  await ev('window.scrollTo(0, 900)'); await sleep(1200);
  const scrolled = await ev(header);
  await ev('window.scrollTo(0, 0)'); await sleep(1200);
  const out = { tag, top, scrolledWhite: scrolled.white };
  let ok = top.items > 0 && scrolled.white;
  if (mobile) {
    await ev(`document.querySelector('.ps-menu-btn')?.click()`); await sleep(1500);
    out.drawer = await ev(drawer); await shot(`${tag}-menu`);
    await ev(`document.querySelector('aside.ps-mobile-menu button')?.click()`); await sleep(1000);
    out.closes = !(await ev(drawer)).open;
    ok = ok && out.drawer.open && out.drawer.white && out.closes && JSON.stringify(out.drawer.rows) === JSON.stringify(WANT)
      && top.tap && top.tap.w >= 44 && top.tap.h >= 44 && top.tap.overlapsOtherButtons === 0;
  }
  out.errors = errors.filter(Boolean); out.pass = !!ok; if (!ok) failed++;
  console.log(JSON.stringify(out));
}
console.log(failed ? `FAIL: ${failed} view(s)` : 'PASS: all views');
ws.close(); process.exit(failed ? 1 : 0);
