// usage: node tools/i18n-audit.mjs [--widths 390,1440] [--langs ar,en] [--only substr] [--shots dir] [--switch]
// Per page: EN mode lists visible text nodes/attributes containing Arabic letters; AR mode lists visible English words
// (ignoring "RED Line", sizes, EGP amounts). Also checks horizontal overflow and overlapping text boxes.
// Reads the preview token/tunnel locally, never prints them. Nothing is submitted: cart POSTs are stubbed in the page.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] ?? true); };
const widths = String(arg('widths', '390,1440')).split(',').map(Number);
const langs = String(arg('langs', 'ar,en')).split(',');
const only = arg('only', ''); const shots = arg('shots', '');
const tok = JSON.parse(fs.readFileSync(ROOT + '.cli-tokens.json', 'utf8'))[0];
const TUN = fs.readFileSync(ROOT + '.tunnel-url', 'utf8').trim();
const BASE = `https://${tok.store_name}.myeasyorders.com`;
const mask = (s) => String(s).split(tok.token).join('***');
const urlFor = (p) => `${BASE}${p}${p.includes('?') ? '&' : '?'}load_theme=${TUN}/theme&code=${tok.token}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PRODUCTS = ['melton-oversized-hoodie', 'melton-crewneck-sweatshirt', 'melton-wide-leg-sweatpants', 'melton-oversized-hoodie-tracksuit', 'melton-crewneck-sweatshirt-tracksuit'];
const CATS = ['melton-tracksuits', 'melton-hoodies', 'melton-sweatpants', 'winter-collection'];

// runs inside the page: returns findings for the given language
const COLLECT = `((lang)=>{
  const ALLOW=/RED\\s*Line|\\b(XS|S|M|L|XL|XXL|[2-4]XL)\\b|EGP|\\bcm\\b|\\bkg\\b|\\bID\\b/gi;
  const out=[],seen=new Set();
  const vis=(e)=>{ if(!e||!e.checkVisibility) return true; if(!e.checkVisibility({checkVisibilityCSS:true})) return false; return e.offsetParent!==null||getComputedStyle(e).position==='fixed'; };
  const bad=(s)=>{ if(lang==='en') return /[\\u0600-\\u06FF]/.test(s.replace(/العربية/g,'')); const t=s.replace(ALLOW,' '); return /[A-Za-z]{2,}/.test(t); };
  const add=(s,el,kind)=>{ s=s.replace(/\\s+/g,' ').trim(); if(!s||!bad(s)) return; const k=kind+s; if(seen.has(k)) return; seen.add(k); out.push((kind?'['+kind+'] ':'')+s.slice(0,90)+'   <'+el.tagName.toLowerCase()+(el.className&&typeof el.className==='string'?'.'+el.className.split(' ')[0]:'')+'>'); };
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){ const p=n.parentElement; if(!p||/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(p.tagName)) continue; if(!n.nodeValue.trim()) continue; if(!vis(p)) continue; add(n.nodeValue,p,''); }
  document.querySelectorAll('[placeholder],[aria-label],[title],img[alt],input[type=submit],input[type=button]').forEach(e=>{ if(!vis(e)&&!e.matches('[aria-label]')) return; ['placeholder','aria-label','title','alt'].forEach(a=>{ const v=e.getAttribute(a); if(v) { if(a==='aria-label'&&!vis(e)) return; add(v,e,a);} }); if(e.value&&/^(submit|button)$/.test(e.type)) add(e.value,e,'value'); });
  return out; })`;
const LAYOUT = `(()=>{
  const W=innerWidth,res={overflow:[],overlap:[]};
  if(document.documentElement.scrollWidth>W+1){ res.overflow.push('scrollWidth '+document.documentElement.scrollWidth+' > '+W);
    const all=[...document.body.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>W+1&&getComputedStyle(e).position!=='fixed';}).slice(0,6);
    all.forEach(e=>res.overflow.push('  '+e.tagName.toLowerCase()+'.'+String(e.className).split(' ')[0]+' right='+Math.round(e.getBoundingClientRect().right))); }
  const els=[...document.querySelectorAll('main *,header *,footer *')].filter(e=>{ if(!e.checkVisibility||!e.checkVisibility({checkVisibilityCSS:true})) return false; if(/^(SCRIPT|STYLE|SVG|PATH|IMG|VIDEO|SOURCE|BR)$/i.test(e.tagName)) return false; if(![...e.childNodes].some(c=>c.nodeType===3&&c.nodeValue.trim())) return false; const r=e.getBoundingClientRect(); return r.width>2&&r.height>2&&r.bottom>0&&r.top<innerHeight*40; }).slice(0,1500);
  const R=els.map(e=>[e,e.getBoundingClientRect()]);
  for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){ const [a,ra]=R[i],[b,rb]=R[j]; if(a.contains(b)||b.contains(a)) continue; const ox=Math.min(ra.right,rb.right)-Math.max(ra.left,rb.left),oy=Math.min(ra.bottom,rb.bottom)-Math.max(ra.top,rb.top); if(ox>4&&oy>4){ const sm=Math.min(ra.width*ra.height,rb.width*rb.height); if(ox*oy>0.2*sm) res.overlap.push((a.textContent.trim().slice(0,25)+' <> '+b.textContent.trim().slice(0,25))); } }
  res.overlap=res.overlap.slice(0,6); return res; })()`;

async function session(w, lang) {
  const port = 9300 + Math.floor(Math.random() * 600);
  const ch = spawn('chromium', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/rl-audit-${port}`, '--no-sandbox', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let list; for (let i = 0; i < 40; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {} await sleep(250); }
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = {}; ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) pend[d.id](d); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Network.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('rl-lang','${lang}')}catch(e){}` });
  await send('Network.setCookie', { name: 'lang', value: lang, domain: new URL(BASE).hostname, path: '/' });
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 700 });
  const S = {
    ev: async (e) => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; },
    go: async (p, wait = 6500) => {
      if (!S.warm) { S.warm = 1; await send("Page.navigate", { url: urlFor(p) }); await sleep(8000); } await send("Page.navigate", { url: urlFor(p) }); await sleep(wait);
      await S.ev(`try{localStorage.setItem('rl-lang','${lang}')}catch(e){}`);
      await S.ev(`(()=>{const f=window.fetch;window.fetch=function(u,o){if(o&&o.method&&o.method!=='GET'&&/cart/i.test(String(u))){return Promise.resolve(new Response('{}',{status:200}))}return f.apply(this,arguments)}})()`);
    },
    shot: async (f) => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(f, Buffer.from(r.result.data, 'base64')); },
    close: () => { try { ws.close(); } catch {} ch.kill(); },
  };
  return S;
}

const pages = [
  { n: 'home', p: '/' },
  ...CATS.map((c) => ({ n: 'category-' + c, p: '/collections/' + c })),
  ...PRODUCTS.map((s, i) => ({ n: 'product-' + s, p: '/products/' + s, extra: i === 0 })),
  { n: 'policy-shipping', p: '/pages/shipping-policy' },
  { n: 'policy-exchange', p: '/pages/exchange-return-policy' },
  { n: 'search', p: '/search' },
  { n: 'checkout', p: '/checkout' },
  { n: '404', p: '/this-page-does-not-exist' },
].filter((x) => !only || x.n.includes(only));

const report = [];
const SH = (n) => /^(home|category-melton-hoodies|product-melton-oversized-hoodie|checkout)$/.test(n);
for (const w of widths) for (const lang of langs) {
  const S = await session(w, lang);
  const check = async (label, shotName) => {
    const found = await S.ev(`${COLLECT}('${lang}')`) || [];
    const lay = await S.ev(LAYOUT) || { overflow: [], overlap: [] };
    if (shots && shotName) { fs.mkdirSync(shots, { recursive: true }); await S.shot(`${shots}/${shotName}-${lang}-${w}.png`); }
    report.push({ w, lang, label, found, lay });
  };
  for (const pg of pages) {
    await S.go(pg.p);
    await check(pg.n, shots && SH(pg.n) ? pg.n.replace(/-melton.*/, '').replace('category', 'category') : '');
    if (pg.n === 'home') {
      await S.ev(`document.querySelector('.cart-btn')?.click()`); await sleep(1800);
      await check('home+cart-drawer', 'cart');
      await S.go('/', 5000);
      if (w < 700) { await S.ev(`document.querySelector('#eo-menu-btn')?.click()`); await sleep(700); await check('home+mobile-menu', ''); }
      await S.ev(`document.querySelector('.register-btn')?.click()`); await sleep(1500); await check('home+account-popup', '');
    }
    if (pg.n.startsWith('product-')) { await S.ev(`document.querySelector('.rl-size-btn')?.click()`); await sleep(1200); await check(pg.n + '+size-popup', ''); await S.ev(`document.querySelector('.rl-pop__x')?.click()`); }
    if (pg.extra) {
      await S.ev(`document.querySelector('.rl-cart-btn')?.click()`); await sleep(2500); await check(pg.n + '+added-sheet', '');
      await S.ev(`document.querySelector('.rl-pop__x')?.click()`);
      await S.ev(`(()=>{const b=[...document.querySelectorAll('.p_details_container button')].find(x=>/اطلب|Order now/.test(x.textContent)&&x.type==='submit');if(b){b.click()}})()`); await sleep(1500); await check(pg.n + '+form-validation', '');
    }
  }
  if (arg('switch', true) && lang === 'ar') {
    // live switch AR -> EN -> AR without reload on a product page
    for (const p of ['/', '/products/' + PRODUCTS[0], '/collections/melton-hoodies']) {
      await S.go(p);
      const b = `document.querySelector('[data-rl-lang-btn]')?.click()`;
      await S.ev(b); await sleep(1500);
      const en = await S.ev(`${COLLECT}('en')`) || [];
      report.push({ w, lang: 'ar>en live', label: p, found: en, lay: { overflow: [], overlap: [] } });
      await S.ev(b); await sleep(1500);
      const ar = await S.ev(`${COLLECT}('ar')`) || [];
      report.push({ w, lang: 'ar>en>ar live', label: p, found: ar, lay: { overflow: [], overlap: [] } });
    }
  }
  S.close();
}
let bad = 0;
for (const r of report) {
  const n = r.found.length + r.lay.overflow.length + r.lay.overlap.length; bad += n;
  console.log(`${n ? 'FAIL' : 'ok  '} ${r.w}px ${r.lang} ${r.label}`);
  r.found.forEach((x) => console.log('    text: ' + mask(x)));
  r.lay.overflow.forEach((x) => console.log('    overflow: ' + x));
  r.lay.overlap.forEach((x) => console.log('    overlap: ' + x));
}
console.log(`\n${report.length} checks, ${bad} findings`);
