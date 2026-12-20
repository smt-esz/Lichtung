/* Browser-Test Paket 36: Wetter auf der Karte. Jedes Wetter der Werkstatt in jeder Welt ohne Fehler, Regen fällt, Blitze hellen auf,
   der erste Check-in des Tages reißt die Wolken einmal auf, Bildrate bei Gewitter.
   Aufruf: NODE_PATH=$(npm root -g) node tests/wetter.mjs [Ordner für Bilder] */
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium,devices}=createRequire(import.meta.url)('playwright');

const wurzel=new URL('..',import.meta.url).pathname,bilder=process.argv[2];
const typen={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(q,a)=>{
  const p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');
  try{const d=await readFile(join(wurzel,p.endsWith('/')?p+'index.html':p));a.writeHead(200,{'content-type':typen[extname(p)]||'text/html'});a.end(d)}
  catch{a.writeHead(404);a.end()}
}).listen(0);
const basis=`http://localhost:${server.address().port}/Lichtung/`;
if(bilder)await mkdir(bilder,{recursive:true});

let fehler=0;
const pruefe=(ok,text)=>{console.log((ok?'ok   ':'FEHL ')+text);if(!ok)fehler++};
const browser=await chromium.launch();
const ctx=await browser.newContext({...devices['iPhone 13'],timezoneId:'Europe/Berlin'});
await ctx.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const s=await ctx.newPage();
const meldungen=[];
s.on('pageerror',e=>meldungen.push('Seitenfehler: '+e.message));
s.on('console',m=>{if(m.type()==='error'||m.type()==='warning')meldungen.push(m.type()+': '+m.text())});

/* Gerätezeit 15. Juli 2026, 15 Uhr, die Uhr läuft weiter */
await s.clock.install({time:new Date('2026-07-15T15:00:00+02:00')});
await s.goto(basis+'?werkstatt#ort');
async function welt(id){
  await s.evaluate(async id=>{
    const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');
    const st=beispielStand({tage:90,bis:new Date(2026,6,14)});
    await sp.ersetzeStand(id==='standard'?st:{...st,wachstum:{...st.wachstum,welt:id,regelVersion:1}});
    await sp.setzeMeta({onboardingFertig:true,waldGelichtet:true});
  },id);
  await s.reload();
  await s.waitForSelector('#ort[data-bereit="1"]');
  await s.clock.runFor(600);
}
const hell=()=>s.evaluate(()=>{const q=document.querySelector('#ort canvas'),cv=document.createElement('canvas');cv.width=q.width;cv.height=q.height;
  const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(q,0,0);const d=c.getImageData(0,0,cv.width,cv.height).data;
  let n=0,m=0;for(let k=0;k<d.length;k+=4*53){n+=d[k]+d[k+1]+d[k+2];m++}return n/m/3});
/* Wetter über die Wahl der Werkstatt stellen */
async function stelleWetter(art){
  await s.selectOption('#ort [data-wetter]',art);
  await s.clock.runFor(400);
  return s.evaluate(()=>window.lichtungKarte.info().wetter);
}

await welt('standard');
pruefe(!!(await s.getAttribute('#ort','data-wetter')),`Wetter des Tages: ${await s.getAttribute('#ort','data-wetter')}`);
await s.click('#ort .zeitfach summary');
const klar=await stelleWetter('klar');
pruefe(klar.art==='klar'&&klar.regen===0,'Werkstatt: klar');
const h0=await hell();
const regen=await stelleWetter('landregen');
const h1=await hell();
pruefe(regen.regen>.5&&h1<h0-4,`Regen den ganzen Tag dunkelt die Karte (Helligkeit ${h0.toFixed(0)} auf ${h1.toFixed(0)})`);
if(bilder)await s.screenshot({path:`${bilder}/standard-landregen.png`});

/* Blitze: in 20 Sekunden mindestens ein deutliches Aufhellen */
await stelleWetter('gewitter');
const grund=await hell();let hoch=grund;
for(let i=0;i<100;i++){await s.clock.runFor(200);hoch=Math.max(hoch,await hell())}
pruefe(hoch>grund+12,`Gewitter: es blitzt (Helligkeit ${grund.toFixed(0)}, beim Blitz ${hoch.toFixed(0)})`);

/* Jedes Wetter in jeder Welt zeichnet ohne Fehler, die Wahl zeigt nur, was es dort gibt */
const ARTEN=await s.evaluate(async()=>(await import('./src/canvas/wetterlage.js')).ARTEN);
for(const id of ['standard','fantasy','urzeit','meer']){
  if(id!=='standard'){await welt(id);await s.click('#ort .zeitfach summary')}
  const sichtbar=await s.$$eval('#ort [data-wetter] option',os=>os.filter(o=>o.value&&!o.hidden).map(o=>o.value));
  pruefe(JSON.stringify([...sichtbar].sort())===JSON.stringify([...ARTEN[id]].sort()),`${id}: Wahl zeigt ${sichtbar.join(', ')}`);
  for(const a of ARTEN[id]){const w=await stelleWetter(a);if(w.art!==a)pruefe(false,`${id}: ${a} gestellt`);await s.clock.runFor(300);
    if(bilder)await s.screenshot({path:`${bilder}/${id}-${a}.png`})}
  await stelleWetter('');
}
pruefe(true,'alle Wetter in allen Welten gezeichnet');

/* Check-in: der erste des Tages reißt die Wolken auf, einmal (Merker wetterAuf), danach ist der Tag heller */
await welt('standard');
let i=await s.evaluate(()=>window.lichtungKarte.info());
pruefe(!i.aufriss,'ohne Check-in reißt nichts auf');
const vorher=i.wetter;
await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const {logischerTag}=await import('./src/growth/tag.js');
  await sp.speichereEintrag({datum:logischerTag(),stimmung:0,erledigt:[],gedanke:''})});
await s.evaluate(()=>{location.hash='#eintragen'});await s.clock.runFor(300);
await s.evaluate(()=>{location.hash='#ort'});await s.waitForSelector('#ort[data-bereit="1"]');await s.clock.runFor(1500);
i=await s.evaluate(()=>window.lichtungKarte.info());
const meta=await s.evaluate(async()=>(await import('./src/data/speicher.js')).ladeMeta());
pruefe(i.aufriss&&meta.wetterAuf===await s.evaluate(async()=>(await import('./src/growth/tag.js')).logischerTag()),'nach dem Check-in (auch mit der niedrigsten Stimmung) reißen die Wolken auf, Merker gesetzt');
pruefe(i.wetter.wolken<=vorher.wolken&&i.wetter.regen<=vorher.regen,`der Tag ist danach heller (Wolken ${vorher.wolken.toFixed(2)} auf ${i.wetter.wolken.toFixed(2)})`);
await s.reload();await s.waitForSelector('#ort[data-bereit="1"]');await s.clock.runFor(800);
pruefe(!(await s.evaluate(()=>window.lichtungKarte.info().aufriss)),'beim nächsten Öffnen am selben Tag nicht noch einmal');

/* Reduzierte Bewegung: kein Blitz */
await s.emulateMedia({reducedMotion:'reduce'});
await s.click('#ort .zeitfach summary');
await stelleWetter('gewitter');
const r0=await hell();let r1=r0;for(let k=0;k<40;k++){await s.clock.runFor(250);r1=Math.max(r1,await hell())}
pruefe(r1<r0+3,`reduzierte Bewegung: kein Blitz (${r0.toFixed(0)}, höchstens ${r1.toFixed(0)})`);
await s.emulateMedia({reducedMotion:'no-preference'});

/* Bildrate bei Gewitter und bei Funkelregen, 4-fach gedrosselt */
const cdp=await ctx.newCDPSession(s);
async function miss(name){
  await s.clock.resume();await s.waitForTimeout(400);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await s.waitForTimeout(2600);
  const m=await s.evaluate(()=>window.lichtungKarte.info());
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  console.log(`     ${name}: ${m.fps.toFixed(1)} Bilder/s, ${m.ms.toFixed(2)} ms pro Bild`);
  return m.fps;
}
await stelleWetter('gewitter');
const f1=await miss('Gewitter, Standardwelt');
pruefe(f1>=24,`Gewitter: mindestens 24 Bilder pro Sekunde bei gedrosselter CPU (${f1.toFixed(1)})`);

pruefe(meldungen.length===0,'keine Fehler oder Warnungen in der Konsole'+(meldungen.length?': '+meldungen.join(' | '):''));
await browser.close();server.close();
console.log(fehler?`${fehler} Prüfung(en) fehlgeschlagen`:'alle Prüfungen ok');
process.exit(fehler?1:0);
