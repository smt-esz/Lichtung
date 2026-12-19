/* Browser-Test (Paket 26): Drumherum wächst. In einer alten Beispielwelt stehen um Höfe, Hütten und Stege die Dinge,
   die dazugehören, im Bild der Gebiete (nicht jedes Bild neu). Andere Welten bleiben ohne. Nach dem Neuladen dasselbe Bild. */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const wurzel=new URL('..',import.meta.url).pathname;
const TYP={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=createServer(async(q,a)=>{
  let p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');if(p.endsWith('/'))p+='index.html';
  try{a.writeHead(200,{'content-type':TYP[extname(p)]??'application/octet-stream'});a.end(await readFile(join(wurzel,p)))}catch{a.writeHead(404);a.end()}
});
await new Promise(r=>server.listen(0,r));
const basis=`http://localhost:${server.address().port}/Lichtung/`;
let fehler=0;
const pruefe=(ok,text)=>{console.log((ok?'ok   ':'FEHL ')+text);if(!ok)fehler++};
const browser=await chromium.launch();
async function welt(name,saat){
  const k=await browser.newContext({viewport:{width:390,height:780},serviceWorkers:'block',reducedMotion:'reduce'});
  await k.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  const s=await k.newPage();s.setDefaultTimeout(20000);
  s.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
  s.on('console',m=>{if((m.type()==='warning'||m.type()==='error')&&!/Service Worker/.test(m.text())){console.log('Konsole:',m.text());fehler++}});
  await s.clock.install({time:new Date('2026-07-15T13:30:00+02:00')});
  await s.goto(basis+'?werkstatt#rueckblick');await s.clock.runFor(300);
  await s.evaluate(async([name,saat])=>{const sp=await import('./src/data/speicher.js'),b=await import('./src/data/beispiel.js'),w=await import('./src/growth/welt.js');
    const st=b.beispielStand({tage:400,saat,bis:new Date(2026,6,14)});
    if(name!=='standard'){const ww=w.wachstumFuerWelt({},name);st.wachstum={...ww,start:st.wachstum.start}}
    await sp.ersetzeStand(st);await sp.setzeMeta({onboardingFertig:true,waldGelichtet:true})},[name,saat]);
  await s.goto(basis+'?werkstatt#ort');await s.waitForSelector('#ort[data-bereit="1"]');await s.clock.runFor(1200);
  return {k,s};
}
{
  const {k,s}=await welt('standard',19);
  const d=await s.evaluate(()=>window.lichtungKarte.info().gezeichnet.drumherum);
  const teile=new Set(d.map(x=>x.split(':')[0]));
  pruefe(d.length>=8,`In einer alten Welt steht um die Bauwerke einiges (${d.length})`);
  pruefe(['zaun','obstbaum','holzstapel'].every(t=>teile.has(t)),`Hof, Hang und Holz: ${[...teile].join(', ')}`);
  /* Alles steht im Bild der Gebiete: die Zahl der Schattenwerfer zählt sie mit, gezeichnet wird nichts zusätzlich je Bild */
  const hof=await s.evaluate(()=>Array.from({length:30},(_,n)=>window.lichtungKarte.hofVon(n)).filter(Boolean));
  pruefe(hof.some(h=>h.hof.some(x=>x&&x.spalten.length)),'Neben Häusern mit Gruppe ist Platz frei');
  await s.reload();await s.waitForSelector('#ort[data-bereit="1"]');await s.clock.runFor(1200);
  const d2=await s.evaluate(()=>window.lichtungKarte.info().gezeichnet.drumherum);
  pruefe(JSON.stringify([...d2].sort())===JSON.stringify([...d].sort()),'Nach dem Neuladen steht dasselbe da');
  await k.close();
}
for(const w of ['fantasy','urzeit','meer']){
  const {k,s}=await welt(w,7);
  const d=await s.evaluate(()=>window.lichtungKarte.info().gezeichnet.drumherum);
  pruefe(d.length===0,`${w}: bleibt vorerst, wie es ist`);
  await k.close();
}
await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles grün');process.exit(fehler?1:0);
