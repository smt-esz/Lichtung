/* Browser-Test Paket 23, Bewegung: Tiere gehen, fliegen, fressen und liegen ohne Fehler, wer ein offenes Lager hat, schläft
   sichtbar daneben und bleibt beim Antippen liegen, wer einen Bau hat, schläft darin. In allen vier Welten.
   Aufruf: NODE_PATH=$(npm root -g) node tests/haltung.mjs */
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

async function seite(welt,stunde){
  const ctx=await browser.newContext({...devices['iPhone 13']});
  await ctx.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  const s=await ctx.newPage();s.meldungen=[];
  s.on('pageerror',e=>s.meldungen.push('Seitenfehler: '+e.message));
  s.on('console',m=>{if(m.type()==='error'||m.type()==='warning')s.meldungen.push(m.text())});
  s.T=new Date(2026,11,8,stunde,0).getTime();
  await s.clock.setFixedTime(new Date(s.T));
  await s.goto(basis+'?werkstatt#ort');
  await s.waitForSelector('#ort[data-bereit]');
  await s.evaluate(async welt=>{
    const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');const {wachstumFuerWelt}=await import('./src/growth/welt.js');
    const st=beispielStand({tage:240,bis:new Date(2026,11,7)});
    if(welt!=='standard')st.wachstum=wachstumFuerWelt({start:{x:219,y:3848}},welt);
    await sp.ersetzeStand(st);
  },welt);
  await s.reload();await s.waitForSelector('#ort.sichtbar');await s.waitForTimeout(400);
  return s;
}
const tiere=s=>s.evaluate(()=>window.lichtungKarte.tiereJetzt());
const weiter=async(s,sek)=>{s.T+=sek*1000;await s.clock.setFixedTime(new Date(s.T));await s.waitForTimeout(60)};

for(const welt of ['standard','fantasy','urzeit','meer']){
  const s=await seite(welt,11);
  /* Zwei Minuten in Schritten: alles, was gerade geht, fliegt, frisst oder liegt, wird gezeichnet */
  const gesehen=new Set();
  for(let i=0;i<40;i++){
    for(const t of await tiere(s))if(t.ort)gesehen.add(t.ort.laeuft?'geht':t.ort.tut);
    /* Die Kamera folgt einem Tier, das gerade unterwegs ist, damit es auch wirklich gezeichnet wird */
    const u=(await tiere(s)).find(t=>t.ort?.laeuft);
    if(u)await s.evaluate(({x,y})=>window.lichtungKarte.setzeKamera({x,y,z:3}),u.ort);
    await weiter(s,7);
  }
  pruefe(gesehen.has('geht'),`${welt}: Tiere sind unterwegs (${[...gesehen].join(', ')})`);
  pruefe(gesehen.has('frisst')||gesehen.has('trinkt')||gesehen.has('liegt'),`${welt}: Tiere fressen, trinken oder liegen in der Rast`);
  pruefe(s.meldungen.length===0,`${welt}: keine Meldung in der Konsole${s.meldungen.length?': '+s.meldungen.slice(0,3).join(' | '):''}`);
  await s.context().close();
}

/* Nachts in der Standardwelt: das Reh (Lager) schläft sichtbar, der Hase (Bau) im Bau */
{
  const s=await seite('standard',23);
  const l=await tiere(s),reh=l.find(t=>t.name==='Reh'),hase=l.find(t=>t.name==='Hase'||t.name==='Feldhase');
  pruefe(reh?.ort?.schlaeft===true,`Reh schläft sichtbar neben dem Lager (${JSON.stringify(reh?.ort)})`);
  if(hase)pruefe(hase.ort===null,`${hase.name} schläft im Bau (${JSON.stringify(hase.ort)})`);
  if(reh?.ort){
    await s.evaluate(({x,y})=>window.lichtungKarte.setzeKamera({x,y,z:3}),reh.ort);await s.waitForTimeout(200);
    const p=await s.evaluate(({x,y})=>window.lichtungKarte.aufSchirm(x,y-6),reh.ort),r=await s.locator('#ort .scene').boundingBox();
    await s.touchscreen.tap(r.x+p.x,r.y+p.y);await s.waitForTimeout(500);
    const w=await s.evaluate(()=>window.lichtungKarte.wackelt());
    pruefe(!w,`das schlafende Reh bleibt beim Antippen liegen (${JSON.stringify(w)})`);
  }
  pruefe(s.meldungen.length===0,`nachts keine Meldung in der Konsole${s.meldungen.length?': '+s.meldungen.slice(0,3).join(' | '):''}`);
  await s.context().close();
}

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'Alles grün');
process.exit(fehler?1:0);
