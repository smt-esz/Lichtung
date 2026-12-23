/* Browser-Test Paket 9: Jahreszeiten und Tageszeit auf der Karte, mit fester Uhr und über die Werkstatt.
   Aufruf: NODE_PATH=$(npm root -g) node tests/jahreszeiten.mjs [Ordner für Bilder] */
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

/* Gerätezeit: 15. Juli 2026, 13:30 in Berlin, die Uhr läuft weiter */
await s.clock.install({time:new Date('2026-07-15T13:30:00+02:00')});
await s.goto(basis+'?werkstatt#ort');
await s.evaluate(async()=>{
  const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');
  const st=beispielStand({tage:90,bis:new Date(2026,6,14)});st.wachstum.altGebiete=50;   // dieselbe Welt wie vor v161, die Zahl der Schatten hängt an ihr
  await sp.ersetzeStand(st);
});
await s.reload();
await s.waitForSelector('#ort[data-bereit="1"]');
await s.clock.runFor(500);
pruefe(await s.getAttribute('#ort','data-tageszeit')==='tag','Gerätezeit 13:30 im Juli: Tag');
let i=await s.evaluate(()=>window.lichtungKarte.info());
pruefe(i.licht.schatten!=='0'&&i.licht.werfer>5,`Schatten am Tag, ${i.licht.werfer} Dinge werfen einen`);

/* Zeitpunkt über die Uhr der Werkstatt stellen (dasselbe Modul wie in der App) */
/* Seit Paket 36: Die Farbvergleiche brauchen klares Wetter, sonst dunkelt ein Regentag das Mittagslicht. wetter: null ist das Wetter des Tages. */
async function stelle(iso,wetter='klar'){
  await s.evaluate(async ([iso,wetter])=>{(await import('./src/canvas/wetterlage.js')).stelleWetter(wetter);const u=await import('./src/canvas/uhr.js');u.stelleUhr(new Date(iso))},[iso,wetter]);
  await s.clock.runFor(400);
  return s.evaluate(async()=>{
    const {lichtZustand,jahreszeit}=await import('./src/canvas/tageszeit.js');const u=await import('./src/canvas/uhr.js');const {jahreszeitSchluessel}=await import('./src/canvas/jahreszeitfarben.js');
    const z=lichtZustand(u.jetzt(),u.breitengrad()),q=document.querySelector('#ort canvas'),cv=document.createElement('canvas');cv.width=q.width;cv.height=q.height;
    const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(q,0,0);const d=c.getImageData(0,0,cv.width,cv.height).data;
    let r=0,g=0,b=0,n=0;for(let k=0;k<d.length;k+=16){r+=d[k];g+=d[k+1];b+=d[k+2];n++}
    return {zeichen:document.querySelector('#ort').dataset.tageszeit,info:window.lichtungKarte.info(),soll:jahreszeitSchluessel(jahreszeit(u.jetzt())),hoehe:z.sonne.hoehe,schatten:z.schatten,farbe:[r/n,g/n,b/n]};
  },null);
}
const FAELLE=[
  ['winter','2026-01-15',[['08:20','morgen'],['12:30','tag'],['16:40','abend'],['22:00','nacht']]],
  ['fruehling','2026-04-15',[['06:40','morgen'],['13:00','tag'],['20:15','abend'],['23:30','nacht']]],
  ['sommer','2026-07-15',[['05:20','morgen'],['13:30','tag'],['21:30','abend'],['23:45','nacht']]],
  ['herbst','2026-10-15',[['07:45','morgen'],['13:00','tag'],['18:45','abend'],['22:30','nacht']]]
];
const mittag={};
for(const [jz,tag,zeiten] of FAELLE)for(const [uhr,soll] of zeiten){
  const off=tag<'2026-03-29'||tag>'2026-10-25'?'+01:00':'+02:00';
  const e=await stelle(`${tag}T${uhr}:00${off}`);
  pruefe(e.zeichen===soll&&e.info.licht.jahreszeit===e.soll,`${jz} ${uhr}: ${e.zeichen} (Sonne ${e.hoehe.toFixed(1)}°), Jahreszeit ${e.info.licht.jahreszeit}`);
  if(soll==='nacht')pruefe(e.info.licht.schatten==='0','  nachts keine Schatten');
  if(soll==='tag'){mittag[jz]=e.farbe;pruefe(e.schatten.dy<0,`  mittags zeigt der Schatten nach Norden (oben), Länge ${e.schatten.laenge.toFixed(2)}`)}
  if(bilder)await s.screenshot({path:`${bilder}/${jz}-${uhr.replace(':','')}.png`});
}
/* Farben: Winter heller und blasser als Sommer, Herbst röter als Sommer */
const satt=([r,g,b])=>g-(r+b)/2;
pruefe(satt(mittag.winter)<satt(mittag.sommer)-3,`Winter blasser als Sommer (Grünüberhang ${satt(mittag.winter).toFixed(1)} gegen ${satt(mittag.sommer).toFixed(1)})`);
pruefe(mittag.winter[2]>mittag.sommer[2]+5,`Winter heller im Blau (Schnee): ${mittag.winter[2].toFixed(0)} gegen ${mittag.sommer[2].toFixed(0)}`);
pruefe(mittag.herbst[0]-mittag.herbst[1]>mittag.sommer[0]-mittag.sommer[1]+3,`Herbst röter als Sommer`);

/* Schatten wandern: vormittags nach Westen (links), nachmittags nach Osten (rechts) */
let a=await stelle('2026-07-15T09:00:00+02:00'),b=await stelle('2026-07-15T17:30:00+02:00');
pruefe(a.schatten.dx<0&&b.schatten.dx>0&&a.info.licht.schatten!==b.info.licht.schatten,'Schatten wandern von West nach Ost');

/* Übergang: am 1. Juni Mitte zwischen Frühling und Sommer */
const ue=await s.evaluate(async()=>{const {jahreszeit}=await import('./src/canvas/tageszeit.js');return jahreszeit(new Date(2026,5,1,0,0))});
pruefe(Math.abs(ue.fruehling-.5)<.1&&Math.abs(ue.sommer-.5)<.1,`Übergang am 1. Juni: Frühling ${ue.fruehling.toFixed(2)}, Sommer ${ue.sommer.toFixed(2)}`);

/* Schnee wächst über den Winter: Anfang Dezember wenig, Ende Januar viel, Mitte März nichts mehr (jeweils mittags) */
const weiss=f=>Math.min(...f);
const schnee=[];
for(const iso of ['2026-12-03T12:30:00+01:00','2026-12-28T12:30:00+01:00','2027-01-28T12:30:00+01:00','2027-03-15T12:30:00+01:00']){
  const e=await stelle(iso);schnee.push(weiss(e.farbe));
  if(bilder)await s.screenshot({path:`${bilder}/schnee-${iso.slice(0,10)}.png`});
}
pruefe(schnee[0]<schnee[1]-4&&schnee[1]<schnee[2]-4&&schnee[3]<schnee[1],`Schnee wächst (hellster Anteil ${schnee.map(x=>x.toFixed(0)).join(', ')})`);

/* Herbst nach und nach: Anfang September noch grün, Mitte Oktober am buntesten (mehr Rot gegenüber Grün) */
const rot=[];
for(const iso of ['2026-09-05T13:00:00+02:00','2026-09-28T13:00:00+02:00','2026-10-20T13:00:00+02:00']){
  const e=await stelle(iso);rot.push(e.farbe[0]-e.farbe[1]);
  if(bilder)await s.screenshot({path:`${bilder}/herbst-${iso.slice(0,10)}.png`});
}
pruefe(rot[0]<rot[1]-1&&rot[1]<rot[2]-1,`Herbst färbt nach und nach (Rot minus Grün ${rot.map(x=>x.toFixed(1)).join(', ')})`);

/* Werkstatt-Knöpfe */
await s.click('#ort .zeitfach summary');
await s.click('#ort [data-jahreszeit="10-15"]');
await s.clock.runFor(300);
i=await s.evaluate(()=>window.lichtungKarte.info());
pruefe(i.licht.jahreszeit.startsWith('00010|'),'Knopf Herbst stellt den 15. Oktober');
await s.click('#ort [data-zeitraffer]');
const t0=await s.evaluate(async()=>(await import('./src/canvas/uhr.js')).jetzt().getTime());
await s.clock.runFor(2000);
const t1=await s.evaluate(async()=>(await import('./src/canvas/uhr.js')).jetzt().getTime());
pruefe(Math.abs((t1-t0)/2000-1440)<150,`Zeitraffer: ein Tag pro Minute (Faktor ${Math.round((t1-t0)/2000)})`);
await s.click('#ort [data-geraetezeit]');
await s.clock.runFor(300);
pruefe(!(await s.evaluate(async()=>(await import('./src/canvas/uhr.js')).uhrGestellt())),'Gerätezeit: Uhr wieder frei');
await s.click('#ort .zeitfach summary');

/* Bildrate bei 4-fach gedrosselter CPU: Winterabend mit Schneefall und Herbstnacht mit Blättern, Sternen und Mond */
const schneetag=await s.evaluate(async()=>{const {jahreszeit}=await import('./src/canvas/tageszeit.js');
  for(let t=1;t<60;t++){const d=new Date(2026,0,t,17,0);if(jahreszeit(d).schneefall>.5)return d.toISOString()}return null});
pruefe(!!schneetag,`ein Wintertag mit Schneefall gefunden (${schneetag})`);
const cdp=await ctx.newCDPSession(s);
async function miss(iso,name){
  await stelle(iso,null);
  await s.clock.resume();await s.waitForTimeout(400);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await s.waitForTimeout(2600);
  const m=await s.evaluate(()=>window.lichtungKarte.info());
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  console.log(`     ${name}: ${m.fps.toFixed(1)} Bilder/s, ${m.ms.toFixed(2)} ms pro Bild`);
  if(bilder)await s.screenshot({path:`${bilder}/messung-${name}.png`});
  return m;
}
const m1=await miss(schneetag,'schneefall'),m2=await miss('2026-10-20T22:30:00+02:00','herbstnacht'),m3=await miss('2026-07-15T23:45:00+02:00','sommernacht');
for(const [m,n] of [[m1,'Schneefall'],[m2,'Herbstnacht'],[m3,'Sommernacht']])pruefe(m.fps>=24,`${n}: mindestens 24 Bilder pro Sekunde bei gedrosselter CPU (${m.fps.toFixed(1)})`);

pruefe(meldungen.length===0,'keine Fehler oder Warnungen in der Konsole'+(meldungen.length?': '+meldungen.join(' | '):''));
await browser.close();server.close();
console.log(fehler?`${fehler} Prüfung(en) fehlgeschlagen`:'alle Prüfungen ok');
process.exit(fehler?1:0);
