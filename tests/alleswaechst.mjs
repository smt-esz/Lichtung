/* Browser-Test für Regel 3, "Alles wächst" (Paket 10d): erster Start mit eigenem Startpunkt, Wald lichten nur einmal,
   leere Welt ohne Wege, erste Spur nach dem ersten Eintrag, Felder an Bauwerken, Start übersteht Neuladen, alte Welten bleiben.
   Aufruf: NODE_PATH=$(npm root -g) node tests/alleswaechst.mjs */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium,devices}=createRequire(import.meta.url)('playwright');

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
const browser=await chromium.launch();

async function neueSeite({onboarding=false,ruhig=false}={}){
  const ctx=await browser.newContext({...devices['iPhone 13'],reducedMotion:ruhig?'reduce':'no-preference'});
  await ctx.addInitScript(o=>{if(!o)localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')},onboarding);
  const s=await ctx.newPage();
  s.meldungen=[];
  s.on('pageerror',e=>s.meldungen.push('Seitenfehler: '+e.message));
  s.on('console',m=>{if(m.type()==='error'||m.type()==='warning')s.meldungen.push(m.type()+': '+m.text())});
  await s.clock.setFixedTime(new Date(2026,11,8,13,0));
  await s.goto(basis+'?werkstatt#ort');
  if(!onboarding)await s.waitForSelector('#ort[data-bereit]');   // Paket 34: erst wenn der erste Aufbau seinen Merker geschrieben hat
  return s;
}
const lade=s=>s.evaluate(async()=>{const sp=await import('./src/data/speicher.js');return {stand:await sp.ladeStand(),meta:await sp.ladeMeta()}});
const info=s=>s.evaluate(()=>window.lichtungKarte.info());
const lichtet=s=>s.evaluate(()=>window.lichtungKarte.lichtetGerade());
async function neuLaden(s){await s.reload();await s.waitForSelector('#ort[data-bereit="1"]');await s.waitForTimeout(250)}

/* Seit Paket 31 führt beim ersten Start nur der Weg durch. Ohne Vorhaben bis zur Karte. */
const ohneVorhaben=async s=>{await s.waitForSelector('.onboarding[data-schritt]');
  for(let i=0;i<20;i++){const schritt=await s.evaluate(()=>document.querySelector('.onboarding')?.dataset.schritt);if(!schritt)break;
    await s.click(schritt==='ziele'?'[data-spaeter]':'[data-weiter]',{timeout:20000});await s.waitForTimeout(500)}   // Speichern läuft, der Schritt wechselt etwas später
  await s.waitForSelector('.onboarding',{state:'detached'})};

/* 1. Erster Start: Onboarding, Vorhaben später. Danach ein eigener Start, der Wald wird einmal gelichtet. */
const s=await neueSeite({onboarding:true});
await ohneVorhaben(s);
/* Es beginnt 290 bis 430 ms nach dem Tipp (gemessen), je nach Last. Bis v154 schaute der Test starr nach 400 ms und wackelte. */
for(let q=0;q<60&&!(await lichtet(s));q++)await s.waitForTimeout(50);
pruefe(await lichtet(s),'nach dem Onboarding wird der Wald gelichtet');
let {stand,meta}=await lade(s);
pruefe(stand.wachstum.regelVersion===5&&Number.isInteger(stand.wachstum.start?.x)&&Number.isInteger(stand.wachstum.start?.y),`neue Welt nach Regel 5 mit eigenem Start (${JSON.stringify(stand.wachstum)})`);
pruefe(meta.waldGelichtet===true,'Merker waldGelichtet in der Meta');
await s.waitForTimeout(3300);
pruefe(!(await lichtet(s)),'nach etwa 3 Sekunden ist die Wiese frei');
let i=await info(s);
/* Seit Paket 22: Auch nach "Später" steht das erste Haus als Geschenk da, mit Trampelpfad zur Tür, sonst nichts */
pruefe(stand.wachstum.geschenk===true&&meta.geschenkHinweis===false,'Das Geschenk ist gemerkt, der Hinweis wurde auf der Karte gezeigt');
pruefe(i.gebiete.length===1&&i.gezeichnet.fertig.join()==='geschenk-3'&&i.gezeichnet.baustellen.length===0,`neue Welt: nur das Geschenk-Haus (${i.gezeichnet.fertig.join()})`);
pruefe(i.gezeichnet.wege.join()==='trampel:geschenk-3'&&i.gezeichnet.felder.length===0,`neue Welt: ein Trampelpfad zum Haus, keine Felder (${i.gezeichnet.wege.join()})`);
const start=stand.wachstum.start;
await neuLaden(s);
({stand}=await lade(s));
pruefe(JSON.stringify(stand.wachstum.start)===JSON.stringify(start),'Start bleibt nach dem Neuladen');
pruefe(!(await lichtet(s)),'nach dem Neuladen wird nicht noch einmal gelichtet');

/* 2. Der erste Eintrag bringt sofort eine Spur */
await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js');
  await sp.speichereEintrag({datum:'2026-12-08',stimmung:2,erledigt:['yoga'],gedanke:'',geaendert:new Date().toISOString()})});
await neuLaden(s);
i=await info(s);
pruefe(i.gezeichnet.wege.some(w=>w.startsWith('spur:')),`erster Eintrag: eine Fußspur (${i.gezeichnet.wege.join()})`);
pruefe(i.gezeichnet.arbeit.length>0,'erster Eintrag: heute wird gearbeitet');

/* 3. Ein anderer Mensch bekommt einen anderen Start */
const s2=await neueSeite({onboarding:true});
await ohneVorhaben(s2);await s2.waitForTimeout(300);
const start2=(await lade(s2)).stand.wachstum.start;
pruefe(JSON.stringify(start2)!==JSON.stringify(start),`zweite Person, eigener Start (${JSON.stringify(start)} / ${JSON.stringify(start2)})`);

/* 4. Reduzierte Bewegung: keine Animation, die Wiese ist einfach da, der Merker trotzdem gesetzt */
const s3=await neueSeite({onboarding:true,ruhig:true});
await ohneVorhaben(s3);await s3.waitForTimeout(400);
pruefe(!(await lichtet(s3))&&(await lade(s3)).meta.waldGelichtet===true,'reduzierte Bewegung: kein Lichten, Merker gesetzt');

/* 5. Beispieldaten nach Regel 3: Wege und Felder entstehen aus Einträgen */
const s4=await neueSeite();
await s4.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');
  await sp.ersetzeStand(beispielStand({tage:150,bis:new Date(2026,11,7)}))});
await neuLaden(s4);
i=await info(s4);
pruefe(i.gezeichnet.wege.some(w=>w.startsWith('trampel:')||w.startsWith('schotter:')),`150 Tage: Wege zwischen Bauwerken (${i.gezeichnet.wege.length})`);
const w4=await s4.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const {berechneWelt}=await import('./src/growth/welt.js');return berechneWelt(await sp.ladeStand())});
const mitFeld=[...w4.fertig,...w4.baustellen].filter(d=>['Scheune','Kornspeicher','Bienenhaus'].includes(d.name)&&(d.stufe!=null||d.fertigAm));
console.log(`     Bauwerke mit Feld: ${mitFeld.map(d=>d.name).join(', ')||'keins'}, gezeichnete Felder: ${i.gezeichnet.felder.length}`);
pruefe(i.gezeichnet.felder.length<=mitFeld.length,'Felder nur an Bauwerken mit Feld');

/* 6. Eine Welt nach Regel 2 mit Einträgen lädt unverändert */
const s5=await neueSeite();
await s5.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');
  const st=beispielStand({tage:90,bis:new Date(2026,11,7)});st.wachstum={regelVersion:2};await sp.ersetzeStand(st)});
await neuLaden(s5);
const r2=await lade(s5);i=await info(s5);
pruefe(r2.stand.wachstum.regelVersion===2&&!r2.stand.wachstum.start,'Regel 2 bleibt Regel 2, ohne Start');
pruefe(i.gebiete[0].gx===0&&i.gebiete[0].art==='lichtung'&&i.gezeichnet.wege.length===0,'Regel 2: Lichtung am Fluss, kein Wegenetz aus Regel 3');
pruefe(!(await lichtet(s5)),'Regel 2: kein Lichten');

for(const x of [s,s2,s3,s4,s5])if(x.meldungen.length){console.log(x.meldungen.join('\n'));fehler++}
pruefe(true,'keine Fehler in der Konsole');
await browser.close();server.close();
console.log(fehler?`\n${fehler} Fehler`:'\nAlles gut.');
process.exit(fehler?1:0);
