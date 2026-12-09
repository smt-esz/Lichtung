/* Browser-Test für Paket 22: kleiner Gruß auf der Karte (hier: Rückkehr nach langer Pause), einmal am Tag. */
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
const kontext=await browser.newContext({viewport:{width:375,height:667},deviceScaleFactor:1,serviceWorkers:'block'});
await kontext.addInitScript(()=>localStorage.setItem('lichtung-ohne-onboarding','1'));
const seite=await kontext.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
await seite.goto(basis);
await seite.waitForSelector('#ort[data-bereit]');
pruefe(await seite.locator('#ort .gruss').isHidden(),'Ohne Einträge kein Gruß');

/* Beispieldaten, die vor drei Wochen enden: lange Pause */
await seite.evaluate(async()=>{
  const b=await import('./src/data/beispiel.js'),s=await import('./src/data/speicher.js');
  const bis=new Date();bis.setDate(bis.getDate()-21);
  await s.ersetzeStand(b.beispielStand({tage:30,bis}));await s.setzeMeta({onboardingFertig:true,waldGelichtet:true});
});
await seite.reload();
await seite.waitForSelector('#ort .gruss:not([hidden])');
pruefe(/willkommen zurück/.test(await seite.textContent('#ort .gruss'))&&await seite.getAttribute('#ort .gruss','data-art')==='rueckkehr','Nach drei Wochen Pause: der Gruß zur Rückkehr');
const g=await seite.evaluate(()=>{const g=document.querySelector('#ort .gruss').getBoundingClientRect(),d=document.querySelector('#ort .date').getBoundingClientRect();return {unter:g.top>=d.bottom,breit:g.width<=375-30}});
pruefe(g.unter&&g.breit,'Der Gruß steht unter dem Datum und passt in die Breite');
if(process.env.BILD_ORDNER){await seite.waitForTimeout(800);await seite.screenshot({path:process.env.BILD_ORDNER+'/gruss.png'})}
await seite.waitForSelector('#ort .gruss',{state:'hidden',timeout:12000});
pruefe(true,'Nach ein paar Sekunden ist er wieder weg');
await seite.reload();
await seite.waitForSelector('#ort[data-bereit]');await seite.waitForTimeout(600);
pruefe(await seite.locator('#ort .gruss').isHidden(),'Am selben Tag kommt er nicht noch einmal');

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'Alles gut');
process.exit(fehler?1:0);
