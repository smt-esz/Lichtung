/* Browser-Test (Nachtrag 10d): "Welt neu beginnen" im Fach Welt (seit Paket 16, vorher Sichern).
   Einträge und Ziele bleiben, die Welt bekommt Regel 3 mit neuem Start, der Wald lichtet sich einmal. */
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
const kontext=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,serviceWorkers:'block'});
await kontext.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const seite=await kontext.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
await seite.goto(basis+'?werkstatt');
await seite.waitForSelector('#ort[data-bereit]');
/* Eine Welt nach Regel 2 mit Einträgen, wie bei jemandem, der vor 10d angefangen hat */
await seite.evaluate(async()=>{
  const b=await import('./src/data/beispiel.js'),s=await import('./src/data/speicher.js');
  const st=b.beispielStand({tage:20,bis:new Date()});st.wachstum={regelVersion:2};
  await s.ersetzeStand(st);await s.setzeMeta({onboardingFertig:true,waldGelichtet:false});
});
const vorher=await seite.evaluate(async()=>{const s=await (await import('./src/data/speicher.js')).ladeStand();return {w:s.wachstum,n:Object.keys(s.eintraege).length,a:s.aktivitaeten.length}});
pruefe(vorher.w.regelVersion===2&&!vorher.w.start,'Vorher: Regel 2 ohne eigenen Start');

await seite.goto(basis+'?werkstatt#rueckblick');
await seite.click('#rueckblick .fach-welt summary');
await seite.waitForSelector('[data-tun=neubeginn]');
pruefe(await seite.locator('.fach-sichern [data-tun=neubeginn]').count()===0,'Neu beginnen steht nicht mehr im Fach Sichern');
await seite.click('[data-tun=neubeginn]');
await seite.waitForSelector('.fach-welt .frage:not([hidden])');
pruefe(/Einträge und Vorhaben bleiben/.test(await seite.textContent('.fach-welt .frage p')),'Rückfrage nennt, dass Einträge und Vorhaben bleiben');
await seite.click('.fach-welt .frage [data-a=nein]');
await seite.waitForTimeout(200);
pruefe((await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).wachstum.regelVersion))===2,'Abbrechen ändert nichts');

await seite.click('[data-tun=neubeginn]');
await seite.click('.fach-welt .frage [data-a=ja]');
await seite.waitForFunction(()=>location.hash==='#ort',null,{timeout:5000});
await seite.waitForSelector('#ort[data-bereit]');
const lichtet=await seite.waitForFunction(()=>window.lichtungKarte?.lichtetGerade?.(),null,{timeout:4000}).then(()=>true,()=>false);
pruefe(lichtet,'Auf der Karte lichtet sich der Wald, obwohl es Einträge gibt');
const nachher=await seite.evaluate(async()=>{const m=await import('./src/data/speicher.js');const s=await m.ladeStand();return {w:s.wachstum,n:Object.keys(s.eintraege).length,a:s.aktivitaeten.length,meta:await m.ladeMeta()}});
pruefe(nachher.w.regelVersion===3&&Number.isInteger(nachher.w.start?.x)&&Number.isInteger(nachher.w.start?.y),'Nachher: Regel 3 mit eigenem Start '+JSON.stringify(nachher.w.start));
pruefe(nachher.n===vorher.n&&nachher.a===vorher.a,`Einträge (${nachher.n}) und Ziele (${nachher.a}) sind geblieben`);
pruefe(nachher.meta.waldGelichtet===true&&nachher.meta.neuBegonnen===false,'Merker zurückgesetzt, das Lichten kommt nur einmal');
await seite.waitForTimeout(3500);
await seite.goto(basis+'?werkstatt#eintragen');await seite.goto(basis+'?werkstatt');await seite.waitForSelector('#ort[data-bereit]');
await seite.waitForTimeout(400);
pruefe(!(await seite.evaluate(()=>window.lichtungKarte?.lichtetGerade?.())),'Beim nächsten Öffnen kein zweites Lichten');

/* In einer anderen Welt bleibt die Welt beim Neubeginn erhalten (Fehler bis v57: sie wurde zur Standardwelt) */
await seite.evaluate(async()=>{const m=await import('./src/data/speicher.js');const s=await m.ladeStand();await m.speichereWachstum({welt:'meer',regelVersion:1,start:{x:3,y:4}})});
await seite.goto(basis+'?werkstatt#eintragen');await seite.goto(basis+'?werkstatt#rueckblick');
await seite.click('#rueckblick .fach-welt summary');
await seite.click('[data-tun=neubeginn]');
await seite.click('.fach-welt .frage [data-a=ja]');
await seite.waitForFunction(()=>location.hash==='#ort',null,{timeout:5000});
const meer=await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).wachstum);
pruefe(meer.welt==='meer'&&meer.regelVersion===1&&Number.isInteger(meer.start?.x),'Neubeginn im Meer bleibt im Meer '+JSON.stringify(meer));

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
