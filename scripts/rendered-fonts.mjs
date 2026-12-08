// Reports fonts the browser actually renders on the live store (loaded font files + computed font per element)
// and saves a mobile screenshot. Run through scripts/rendered-fonts.sh.
const port=process.argv[2], url=process.argv[3];
const tabs=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
let id=0; const pend={};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&pend[m.id]) pend[m.id](m.result)};
await new Promise(r=>ws.onopen=r);
await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
await send('Page.navigate',{url}); await new Promise(r=>setTimeout(r,9000));
const expr=`(async()=>{await document.fonts.ready;
 const loaded=[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/"/g,''));
 const pick=(sel)=>{const el=document.querySelector(sel); if(!el) return null; return {sel, text:(el.innerText||'').trim().slice(0,40), font:getComputedStyle(el).fontFamily}};
 const sels=['body','.ps-theme','.ps-announce-marquee-item','header a','nav a','h1','h2','h3','.product-card, [class*=product] [class*=name]','[class*=price]','button','footer','footer a'];
 const rs=document.documentElement.style; const root=getComputedStyle(document.querySelector('.ps-theme')||document.documentElement);
 return JSON.stringify({lang:document.documentElement.lang, loaded:[...new Set(loaded)], vars:{primary:root.getPropertyValue('--ps-ff-primary'),arabic:root.getPropertyValue('--ps-ff-arabic')}, els:sels.map(pick).filter(Boolean)},null,1)})()`;
const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
console.log(r.result.value);
const shot=await send('Page.captureScreenshot',{format:'png'});
(await import('fs')).writeFileSync(process.argv[4],Buffer.from(shot.data,'base64'));
ws.close(); process.exit(0);
