/* Hilfe (Paket 21e): Bilder von Ufer und Wasser in allen vier Welten, für Vorher und Nachher.
   Pro Welt und Zeit ein Bild nah (an einer Stelle, wo Land und Wasser sich treffen) und eines weit (Überblick).
   Aufruf: NODE_PATH=$(npm root -g) node tools/zeige-ufer.mjs <Ordner> [welten=standard,fantasy,urzeit,meer] [zeiten=mittag,abend,winter]
   KAMERA=x,y,z: nur ein Bild an dieser Stelle (Kartenpixel, Zoom).
   Die Daten sind immer dieselben (200 Tage Beispieldaten bis zum 14. Juli 2026), nur die Uhr wechselt. */
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium,devices}=createRequire(import.meta.url)('playwright');
const wurzel=process.env.WURZEL??new URL('..',import.meta.url).pathname;
const typen={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(q,a)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');
  try{const d=await readFile(join(wurzel,p.endsWith('/')?p+'index.html':p));a.writeHead(200,{'content-type':typen[extname(p)]||'text/html'});a.end(d)}catch{a.writeHead(404);a.end()}}).listen(0);
const [ordner,weltenArg='standard,fantasy,urzeit,meer',zeitenArg='mittag,abend,winter']=process.argv.slice(2);
const ZEITEN={mittag:'2026-07-15T13:30:00+02:00',abend:'2026-07-15T21:20:00+02:00',winter:'2027-01-20T12:30:00+01:00',nacht:'2026-07-15T23:40:00+02:00'};
await mkdir(ordner,{recursive:true});
const b=await chromium.launch();
for(const welt of weltenArg.split(','))for(const zn of zeitenArg.split(',')){
  const ctx=await b.newContext({...devices['iPhone 13'],timezoneId:'Europe/Berlin'});
  await ctx.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  const s=await ctx.newPage();s.on('pageerror',e=>console.log('Seitenfehler',e.message));
  await s.clock.install({time:new Date(ZEITEN[zn])});
  await s.goto(`http://localhost:${server.address().port}/Lichtung/?werkstatt#ort`);
  await s.evaluate(async({welt})=>{
    const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');const {wachstumFuerWelt}=await import('./src/growth/welt.js');
    const st=beispielStand({tage:200,saat:7,bis:new Date(2026,6,14)});
    if(welt!=='standard'){const w=wachstumFuerWelt({},welt);st.wachstum={...w,start:st.wachstum.start}}
    await sp.ersetzeStand(st);
  },{welt});
  await s.reload();await s.waitForSelector('#ort[data-bereit="1"]');await s.clock.runFor(1500);
  /* Stelle mit dem meisten Ufer: eine Kachel im offenen Land, in deren Umgebung Land und Wasser etwa gleich viel sind */
  /* MERKMAL=teer (oder moor, sumpf, kreide, lagune): nur Stellen, in deren Umgebung dieses Merkmal liegt */
  const stelle=await s.evaluate(async(merkmal)=>{
    const {gelaende,KB,KH}=await import('./src/growth/weltkarte.js');const i=window.lichtungKarte.info();
    let best=null;
    for(const g of i.gebiete)for(let ty=3;ty<KH-3;ty++)for(let tx=3;tx<KB-3;tx++){
      let w=0,n=0,kante=0,m=0;
      for(let dy=-3;dy<=3;dy++)for(let dx=-4;dx<=4;dx++){const q=gelaende(g.gx*KB+tx+dx+.5,g.gy*KH+ty+dy+.5),a=q.art,nass=a==='wasser'||a==='meer'||q.merkmal==='teer';w+=nass;n++;m+=q.merkmal===merkmal;
        const b=gelaende(g.gx*KB+tx+dx+.5,g.gy*KH+ty+dy-.5).art;if(nass&&b!=='wasser'&&b!=='meer')kante++}
      if(merkmal&&!m)continue;
      const wert=-Math.abs(w/n-.45)*3+kante*.08;
      if(!best||wert>best.wert)best={wert,x:(g.gx*KB+tx+.5)*32,y:(g.gy*KH+ty+.5)*32}}
    return best},process.env.MERKMAL??null);
  if(process.env.KAMERA){const [x,y,z]=process.env.KAMERA.split(',').map(Number);await s.evaluate(k=>window.lichtungKarte.setzeKamera(k),{x,y,z});await s.clock.runFor(1500);
    await s.screenshot({path:join(ordner,`${welt}-${zn}-stelle.png`)});await ctx.close();continue}
  const k0=await s.evaluate(()=>window.lichtungKarte.info());
  if(stelle){await s.evaluate(({x,y,z})=>window.lichtungKarte.setzeKamera({x,y,z}),{x:stelle.x,y:stelle.y,z:k0.stufen.max});await s.clock.runFor(1200);
    await s.screenshot({path:join(ordner,`${welt}-${zn}-nah.png`)})}
  await s.evaluate(({x,y,z})=>window.lichtungKarte.setzeKamera({x,y,z}),{x:stelle?.x??k0.kamera.x,y:stelle?.y??k0.kamera.y,z:Math.max(k0.stufen.min,1)});await s.clock.runFor(1200);
  await s.screenshot({path:join(ordner,`${welt}-${zn}-weit.png`)});
  await s.evaluate(({z})=>window.lichtungKarte.setzeKamera({z}),{z:k0.stufen.min});await s.clock.runFor(1200);
  await s.screenshot({path:join(ordner,`${welt}-${zn}-ueberblick.png`)});
  console.log(welt,zn,'fertig',stelle&&Math.round(stelle.x)+','+Math.round(stelle.y));
  await ctx.close();
}
await b.close();server.close();
