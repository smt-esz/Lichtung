/* Hilfe (Paket 11b): Bildschirmfoto der Karte mit Beispieldaten in einer Welt.
   Aufruf: NODE_PATH=$(npm root -g) node tools/zeige-karte.mjs <ausgabe.png> <welt> [tage=200] [zeit=2026-07-15T13:30:00+02:00] [rauszoomen=3] [saat=7] */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium,devices}=createRequire(import.meta.url)('playwright');
const wurzel=new URL('..',import.meta.url).pathname;
const typen={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(q,a)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');
  try{const d=await readFile(join(wurzel,p.endsWith('/')?p+'index.html':p));a.writeHead(200,{'content-type':typen[extname(p)]||'text/html'});a.end(d)}catch{a.writeHead(404);a.end()}}).listen(0);
const [aus,welt='fantasy',tage='200',zeit='2026-07-15T13:30:00+02:00',raus='3',saat='7']=process.argv.slice(2);
const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13'],timezoneId:'Europe/Berlin'});
await ctx.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1')});
const s=await ctx.newPage();s.on('pageerror',e=>console.log('Seitenfehler',e.message));
await s.clock.install({time:new Date(zeit)});
await s.goto(`http://localhost:${server.address().port}/Lichtung/#ort`);
await s.evaluate(async({welt,tage,saat,zeit})=>{
  const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');const {wachstumFuerWelt}=await import('./src/growth/welt.js');
  const d=new Date(zeit);const st=beispielStand({tage:+tage,saat:+saat,bis:new Date(d.getFullYear(),d.getMonth(),d.getDate()-1)});
  if(welt!=='standard'){const w=wachstumFuerWelt({},welt);st.wachstum={...w,start:st.wachstum.start}}
  await sp.ersetzeStand(st);
},{welt,tage,saat,zeit});
await s.reload();await s.waitForSelector('#ort[data-bereit="1"]');await s.clock.runFor(800);
const box=await s.locator('canvas').first().boundingBox();
for(let i=0;i<+raus;i++){await s.mouse.move(box.x+box.width/2,box.y+box.height/2);await s.mouse.wheel(0,300);await s.clock.runFor(300)}
await s.clock.runFor(1500);
await s.screenshot({path:aus});
console.log(JSON.stringify(await s.evaluate(()=>window.lichtungKarte?.info?.())));
await b.close();server.close();
