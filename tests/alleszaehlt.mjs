/* Browser-Test für Paket 34: Alles zählt. Der Keim in Heute und der Aufbau nach einer neuen Regel.
   Aufruf: NODE_PATH=$(npm root -g) node tests/alleszaehlt.mjs   (Bilder: BILDER=/ordner) */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');

const wurzel=new URL('..',import.meta.url).pathname;
const typen={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(q,a)=>{
  const p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');
  try{const d=await readFile(join(wurzel,p.endsWith('/')?p+'index.html':p));a.writeHead(200,{'content-type':typen[extname(p)]||'text/html'});a.end(d)}
  catch{a.writeHead(404);a.end()}
}).listen(0);
const basis=`http://localhost:${server.address().port}/Lichtung/`;
let fehler=0;
const pruefe=(ok,text)=>{console.log((ok?'ok   ':'FEHL ')+text);if(!ok)fehler++};
const bilder=process.env.BILDER;

const browser=await chromium.launch();
const kontext=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:bilder?2:1});
await kontext.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const seite=await kontext.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
seite.on('console',m=>{if(m.type()==='warning'||m.type()==='error'){console.log('Konsole:',m.text());fehler++}});
/* Uhr fest: Donnerstag, 10.12.2026, 9:00. Zum Weiterstellen setFixedTime, die Karte rechnet beim Öffnen weiter. */
await seite.clock.setFixedTime(new Date(2026,11,10,9,0));
await seite.goto(basis);
await seite.waitForSelector('#ort[data-bereit]');

/* 1. Der Keim in Heute */
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip');
const keime=()=>seite.evaluate(()=>[...document.querySelectorAll('#eintragen .zaehlt')].filter(z=>!z.hidden).map(z=>z.dataset.quelle).sort().join(','));
pruefe(await keime()==='','Ein leerer Tag: kein Keim');
await seite.click('#eintragen .mondknopf >> nth=2');
pruefe(await keime()==='stimmung','Stimmung eingetragen: Keim bei der Stimmung');
/* v133 (Nutzer: "Verstehe ihn aber nicht"): beim Keimen und beim Antippen steht kurz daneben, was er heißt */
const erklaert=()=>seite.evaluate(()=>{const z=document.querySelector('#eintragen .zaehlt[data-quelle=stimmung]');return z.classList.contains('erklaert')&&getComputedStyle(z,'::after').opacity>0});
await seite.waitForTimeout(400);
pruefe(await erklaert(),'Der Keim sagt beim Keimen kurz, was er heißt');
await seite.waitForTimeout(3400);
pruefe(!await erklaert(),'Nach gut drei Sekunden ist der Satz wieder weg');
await seite.click('#eintragen .zaehlt[data-quelle=stimmung]');await seite.waitForTimeout(400);
if(bilder)await seite.screenshot({path:bilder+'/keimwort.png',clip:{x:0,y:0,width:390,height:420}});
pruefe(await erklaert(),'Antippen zeigt den Satz noch einmal');
pruefe(await seite.evaluate(()=>{const e=document.querySelector('#eintragen');return e.scrollWidth<=e.clientWidth}),'Der Satz schiebt die Seite nicht seitlich');
await seite.click('#eintragen [data-bereich=aktivitaet] .chip >> nth=0');
await seite.click('#eintragen [data-bereich=aktivitaet] .chip >> nth=1');
pruefe(await keime()==='stimmung,vorhaben','Zwei Vorhaben abgehakt: ein Keim bei den Vorhaben');
await seite.click('#eintragen textarea');await seite.keyboard.type('Ein ruhiger Tag.');
await seite.waitForTimeout(1200);
pruefe(await keime()==='gedanke,stimmung,vorhaben','Gedanke geschrieben: auch dort ein Keim');
/* v137 (Foto vom iPhone): beim Schreiben passt der Satz nicht neben den Keim. Er tritt dann an die Stelle der Überschrift
   und legt sich nicht über die Kärtchen darüber. */
const keimLage=await seite.evaluate(()=>{const z=document.querySelector('#eintragen .zaehlt[data-quelle=gedanke]'),k=z.closest('h3');
  const r=k.getBoundingClientRect(),zr=z.getBoundingClientRect(),w=parseFloat(getComputedStyle(z,'::after').width);
  let rand=document.querySelector('#eintragen').getBoundingClientRect().right-16;
  z.closest('.block').querySelectorAll('button').forEach(b=>{const q=b.getBoundingClientRect();if(q.width&&q.left>zr.right&&q.top<zr.bottom&&q.bottom>zr.top)rand=Math.min(rand,q.left-8)});
  return {statt:z.classList.contains('statt'),kopf:k.classList.contains('keimstatt'),daneben:zr.right+6+w<=rand,breit:w<=r.width}});
if(bilder)await seite.screenshot({path:bilder+'/keim-gedanke.png'});
pruefe(keimLage.statt?keimLage.kopf&&keimLage.breit:keimLage.daneben,'Der Satz beim Gedanken bleibt in der Zeile der Überschrift');
await seite.waitForTimeout(4200);
pruefe(await seite.evaluate(()=>{const k=document.querySelector('#eintragen .gedankekopf');return !k.classList.contains('keimstatt')&&getComputedStyle(k).color!=='rgba(0, 0, 0, 0)'}),'Danach steht die Überschrift wieder da');
if(bilder)await seite.screenshot({path:bilder+'/keim-heute.png'});
for(const c of await seite.$$('#eintragen [data-bereich=aktivitaet] .chip[aria-pressed=true]'))await c.click();
pruefe(await keime()==='gedanke,stimmung','Haken weg: der Keim der Vorhaben geht');
await seite.click('#eintragen [data-tag="-1"]');
pruefe(await keime()==='','Gestern ohne Eintrag: kein Keim');
const gespeichert=await seite.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const {berechneWelt}=await import('./src/growth/welt.js');
  return berechneWelt(await sp.ladeStand(),'2026-12-11').schritteGesamt});
pruefe(gespeichert===2,`Morgen zählen Stimmung und Gedanke als zwei Schritte (${gespeichert})`);

/* 2. Aufbau: eine Welt nach Regel 4 wird beim Öffnen auf Regel 5 gehoben. Was dazukommt, entsteht nacheinander. */
await seite.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),b=await import('./src/data/beispiel.js');
  const st=b.beispielStand({tage:150,bis:new Date(2026,11,9)});st.wachstum={regelVersion:4,start:st.wachstum.start};
  await sp.ersetzeStand(st)});
await seite.goto(basis+'?werkstatt#ort');await seite.reload();await seite.waitForSelector('#ort[data-bereit="1"]');await seite.waitForTimeout(300);
const lage=()=>seite.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),w=await import('./src/growth/welt.js');
  const st=await sp.ladeStand(),m=await sp.ladeMeta(),welt=w.berechneWelt(st),i=window.lichtungKarte.info();
  return {regel:st.wachstum.regelVersion,soll:welt.fertig.filter(f=>f.art!=='pfad').length,fertig:i.gezeichnet.fertig.length,baust:i.gezeichnet.baustellen.length,
    reihe:m.aufbau?.standard?.reihe?.length??0,dauer:m.aufbau?.standard?.dauer??0}});
let l=await lage();
pruefe(l.regel===5,'Die Welt wächst jetzt nach Regel 5');
pruefe(l.reihe>3&&l.fertig<l.soll,`Neues entsteht nacheinander: ${l.reihe} in der Reihe, ${l.fertig} von ${l.soll} stehen schon`);
pruefe(l.dauer===Math.min(6*3600000,l.reihe*20*60000),`Dauer ${Math.round(l.dauer/60000)} Minuten, höchstens 6 Stunden`);
if(bilder)await seite.screenshot({path:bilder+'/aufbau-anfang.png'});
await seite.clock.setFixedTime(new Date(2026,11,10,11,0));
await seite.goto(basis+'?werkstatt#eintragen');await seite.goto(basis+'?werkstatt#ort');await seite.waitForSelector('#ort[data-bereit="1"]');await seite.waitForTimeout(300);
const l2=await lage();
pruefe(l2.fertig>l.fertig&&l2.fertig<=l2.soll,`Zwei Stunden später steht mehr (${l2.fertig} von ${l2.soll})`);
await seite.clock.setFixedTime(new Date(2026,11,10,16,0));
await seite.goto(basis+'?werkstatt#eintragen');await seite.goto(basis+'?werkstatt#ort');await seite.waitForSelector('#ort[data-bereit="1"]');await seite.waitForTimeout(300);
const l3=await lage();
pruefe(l3.fertig===l3.soll&&l3.reihe===0,`Nach sieben Stunden steht alles (${l3.fertig} von ${l3.soll})`);
if(bilder)await seite.screenshot({path:bilder+'/aufbau-ende.png'});

/* 3. Beispieldaten und Einspielen stehen sofort da */
await seite.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),b=await import('./src/data/beispiel.js');
  await sp.ersetzeStand(b.beispielStand({tage:200,bis:new Date(2026,11,9),saat:3}))});
await seite.reload();await seite.waitForSelector('#ort[data-bereit="1"]');await seite.waitForTimeout(300);
const l4=await lage();
pruefe(l4.reihe===0&&l4.fertig===l4.soll,`Eingespielt: alles steht gleich da (${l4.fertig} von ${l4.soll})`);

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
