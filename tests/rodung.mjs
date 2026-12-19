/* Browser-Test (Paket 15b, Paket 26): Rodung. Ein Weg durch Wald liegt in einer Schneise, nicht über den Baumkronen.
   Beim ersten Öffnen weicht der Wald sichtbar (Animation), beim nächsten Öffnen nicht mehr. Bei reduzierter Bewegung nie. */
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
async function welt(reducedMotion){
  const k=await browser.newContext({viewport:{width:390,height:780},serviceWorkers:'block',reducedMotion});
  await k.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  const s=await k.newPage();s.setDefaultTimeout(15000);s.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
  await s.goto(basis+'?werkstatt#rueckblick');await s.waitForTimeout(300);
  await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),b=await import('./src/data/beispiel.js');
    await sp.ersetzeStand(b.beispielStand({tage:240,saat:3}));await sp.setzeMeta({onboardingFertig:true,waldGelichtet:true})});
  return {k,s};
}
{
  const {k,s}=await welt('no-preference');
  await s.goto(basis+'?werkstatt#ort');await s.waitForFunction(()=>window.lichtungKarte?.rodungJetzt().length>0);
  const r=await s.evaluate(()=>window.lichtungKarte.rodungJetzt());
  pruefe(r.some(x=>x.anzahl>1000),'Ein Weg durch Wald bekommt eine Schneise');
  /* Paket 26 (Bild des Nutzers): Bäume an der Schneise fallen ganz, keine Krone wird zerteilt */
  pruefe(r.some(x=>x.gefallen>0),`Bäume an der Schneise fallen ganz (${r.reduce((a,x)=>a+x.gefallen,0)})`);
  pruefe(r.every(x=>!x.angeschnitten),'Kein stehender Baum ragt in die Schneise');
  pruefe(await s.evaluate(()=>window.lichtungKarte.rodetGerade()),'Beim ersten Öffnen weicht der Wald sichtbar');
  pruefe(await s.evaluate(()=>!!localStorage.getItem('lichtung-rodung')),'Das Gerät merkt sich, was gerodet ist');
  await s.waitForFunction(()=>!window.lichtungKarte.rodetGerade(),null,{timeout:8000}).then(()=>pruefe(true,'Die Rodung endet nach wenigen Sekunden'),()=>pruefe(false,'Die Rodung endet nach wenigen Sekunden'));
  await s.reload();await s.waitForFunction(()=>window.lichtungKarte?.rodungJetzt().length>0);
  pruefe(!await s.evaluate(()=>window.lichtungKarte.rodetGerade()),'Beim nächsten Öffnen steht die Schneise einfach da');
  const r2=await s.evaluate(()=>window.lichtungKarte.rodungJetzt());
  pruefe(JSON.stringify(r2)===JSON.stringify(r),'Die Schneise ist nach dem Neuladen dieselbe');
  await k.close();
}
{
  const {k,s}=await welt('reduce');
  await s.goto(basis+'?werkstatt#ort');await s.waitForFunction(()=>window.lichtungKarte?.rodungJetzt().length>0);
  pruefe(!await s.evaluate(()=>window.lichtungKarte.rodetGerade()),'Bei reduzierter Bewegung keine Animation');
  await k.close();
}
await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles grün');process.exit(fehler?1:0);
