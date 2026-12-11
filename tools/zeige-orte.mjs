/* Hilfe (Paket 25, Sinn der Orte): Bilder von Bauwerken an ihrem Ort, für Vorher und Nachher.
   Aufruf: NODE_PATH=$(npm root -g) node tools/zeige-orte.mjs <Ordner> [welten=standard,fantasy,urzeit,meer]
   Ohne STELLEN sucht es je Welt bis zu drei Bauwerke ohne Sinn an ihrem Ort (Wasser-Bauwerk fern vom Wasser,
   Brücke ohne Wasser darunter) und schreibt die Kamerastellen nach <Ordner>/stellen.json.
   STELLEN=<datei>: genau diese Stellen zeigen (für Nachher dieselben Gebiete). SUCHE=<Muster>: fertige Bauwerke mit passendem Namen.
   WURZEL: anderer Stand der App.
   Die Daten sind immer dieselben (300 Tage Beispieldaten bis zum 14. Juli 2026, Mittag). */
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium,devices}=createRequire(import.meta.url)('playwright');
const wurzel=process.env.WURZEL??new URL('..',import.meta.url).pathname;
const typen={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(q,a)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');
  try{const d=await readFile(join(wurzel,p.endsWith('/')?p+'index.html':p));a.writeHead(200,{'content-type':typen[extname(p)]||'text/html'});a.end(d)}catch{a.writeHead(404);a.end()}}).listen(0);
const [ordner,weltenArg='standard,fantasy,urzeit,meer']=process.argv.slice(2);
await mkdir(ordner,{recursive:true});
const vorgabe=process.env.STELLEN?JSON.parse(await readFile(process.env.STELLEN,'utf8')):null,stellen={};
/* Bauwerke, die Wasser brauchen (alte Liste, auch ohne Paket 25 lesbar) */
const NASS=['Steg','Brücke','brücke','Mühle','mühle','Boot','boot','Hafen','Fischer','Wasser','wasser','Pfahl','Stelzen','Floß','Lagune','Nixen','See','Muschel','Leuchtturm','Wrack','Riff','Furt','Ufer','Meer','Bad','Pavillon am','Moorsteg','Kahn','Werft','Boje','Taucher','Gezeiten','Korallen','Welle','Klippen'];
const b=await chromium.launch();
for(const welt of weltenArg.split(',')){
  const ctx=await b.newContext({...devices['iPhone 13'],timezoneId:'Europe/Berlin'});
  await ctx.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  const s=await ctx.newPage();s.on('pageerror',e=>console.log('Seitenfehler',e.message));
  await s.clock.install({time:new Date('2026-07-15T13:30:00+02:00')});
  await s.goto(`http://localhost:${server.address().port}/Lichtung/?werkstatt#ort`);
  await s.evaluate(async({welt})=>{
    const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');const {wachstumFuerWelt}=await import('./src/growth/welt.js');
    const st=beispielStand({tage:300,saat:7,bis:new Date(2026,6,14)});
    if(welt!=='standard'){const w=wachstumFuerWelt({},welt);st.wachstum={...w,start:st.wachstum.start}}
    await sp.ersetzeStand(st);
  },{welt});
  await s.reload();await s.waitForSelector('#ort[data-bereit="1"]');await s.clock.runFor(1500);
  const k0=await s.evaluate(()=>window.lichtungKarte.info());
  let liste=vorgabe?.[welt];
  if(!liste&&process.env.SUCHE){
    /* SUCHE=<Muster>: fertige Bauwerke, deren Name passt (für Nachher: Brücken, Stege an ihrem neuen Ort) */
    liste=await s.evaluate(m=>window.lichtungKarte.tippbar(true).filter(t=>t.art==='bauwerk'&&t.fertig&&new RegExp(m,'i').test(t.name))
      .slice(0,3).map(t=>({name:t.name,x:Math.round(t.wx),y:Math.round(t.wy)})),process.env.SUCHE);
  }
  if(!liste){
    liste=await s.evaluate(async(NASS)=>{
      const {gelaende}=await import('./src/growth/weltkarte.js');
      const nass=(X,Y)=>{for(let dy=-1.75;dy<=.5;dy+=.25)for(let dx=-1.25;dx<=1.25;dx+=.25){const a=gelaende(X+dx,Y+dy).art;if(a==='wasser'||a==='meer')return true}return false};
      const bw=window.lichtungKarte.tippbar(true).filter(t=>t.art==='bauwerk'&&t.fertig);
      const r=[];for(const t of bw){const braucht=NASS.some(n=>t.name.includes(n));if(!braucht)continue;
        /* Fußpunkt ungefähr: wy ist die Mitte der Grafik, darunter etwa eine Kachel */
        if(!nass(t.wx/32,t.wy/32+.6))r.push({name:t.name,x:Math.round(t.wx),y:Math.round(t.wy)})}
      return r.slice(0,3)},NASS);
  }
  stellen[welt]=liste;
  console.log(welt,liste.map(x=>x.name).join(', ')||'nichts gefunden');
  for(const [i,p] of liste.entries()){
    await s.evaluate(({x,y,z})=>window.lichtungKarte.setzeKamera({x,y,z}),{x:p.x,y:p.y,z:Math.min(k0.stufen.max,3)});await s.clock.runFor(1500);
    await s.screenshot({path:join(ordner,`${welt}-${i+1}.png`)});
  }
  await ctx.close();
}
if(!vorgabe)await writeFile(join(ordner,'stellen.json'),JSON.stringify(stellen,null,1));
await b.close();server.close();
