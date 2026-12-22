/* Browser-Test Paket 12, Lebendige Karte: Antippen bewegt das Ding und zeigt eine Sprechblase, ohne Kamera und Zoom zu verändern.
   Ziehen und Doppeltippen zeigen keine Blase. Truhen und Flaschenpost zeigen ein Fundstück. In beiden Welten.
   Aufruf: NODE_PATH=$(npm root -g) node tests/lebendig.mjs */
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

async function seite(welt){
  const ctx=await browser.newContext({...devices['iPhone 13']});
  await ctx.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  const s=await ctx.newPage();s.meldungen=[];
  s.on('pageerror',e=>s.meldungen.push('Seitenfehler: '+e.message));
  s.on('console',m=>{if(m.type()==='error')s.meldungen.push(m.text())});
  await s.clock.setFixedTime(new Date(2026,11,8,11,0));
  await s.goto(basis+'?werkstatt#ort');
  await s.waitForSelector('#ort[data-bereit]');   // Paket 34: erst wenn der erste Aufbau seinen Merker geschrieben hat
  await s.evaluate(async welt=>{
    const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');const {wachstumFuerWelt}=await import('./src/growth/welt.js');
    const st=beispielStand({tage:240,bis:new Date(2026,11,7)});
    st.eintraege['2026-11-20'].gedanke='Der Spaziergang am Fluss war gut.';
    if(welt!=='standard')st.wachstum=wachstumFuerWelt({start:{x:219,y:3848}},welt);
    await sp.ersetzeStand(st);
  },welt);
  await s.reload();await s.waitForSelector('#ort[data-bereit="1"]');await s.waitForTimeout(400);
  return s;
}
const kamera=s=>s.evaluate(()=>window.lichtungKarte.info().kamera);
const blase=s=>s.evaluate(()=>{const b=document.querySelector('#ort .blase');return b.hidden?null:{text:b.textContent,art:b.dataset.art}});
const schild=s=>s.evaluate(()=>{const e=document.querySelector('#ort .schild');return e.hidden?null:{name:e.querySelector('.sn').textContent,neu:e.classList.contains('neu')}});
const szene=async s=>(await s.locator('#ort .scene').boundingBox());

for(const welt of ['standard','fantasy','urzeit','meer']){
  const s=await seite(welt);
  await s.evaluate(()=>window.lichtungKarte.zumFokus());await s.waitForTimeout(300);
  const r=await szene(s);
  let liste=await s.evaluate(()=>window.lichtungKarte.tippbar());
  /* Etwas mit Abstand zum Rand, damit die Blase Platz hat */
  liste=liste.filter(t=>t.y>140&&t.y<r.height-180&&t.x>40&&t.x<r.width-40);
  /* Seit Paket 29: Im Meer liegt die Baustelle oft auf offenem Wasser mit wenig Dingen. Dann rückt die Kamera zu einem Ding. */
  if(!liste.length){const alle=await s.evaluate(()=>window.lichtungKarte.tippbar(true));const z=alle.find(t=>t.art==='bauwerk'&&t.fertig)??alle[0];
    await s.evaluate(([x,y])=>window.lichtungKarte.setzeKamera({x,y,z:3}),[z.wx,z.wy]);await s.waitForTimeout(400);
    liste=(await s.evaluate(()=>window.lichtungKarte.tippbar())).filter(t=>t.y>140&&t.y<r.height-180&&t.x>40&&t.x<r.width-40)}
  pruefe(liste.length>0,`${welt}: es gibt sichtbare Dinge zum Antippen (${liste.length})`);
  /* Seit Paket 37: Tiere ziehen weiter umher und schwimmen auch hinter die Karte mit dem Vorschlag. Angetippt wird nur, was frei liegt. */
  const frei=await s.evaluate(([l,x0,y0])=>l.map(t=>document.elementFromPoint(x0+t.x,y0+t.y)?.tagName==='CANVAS'),[liste,r.x,r.y]);
  liste=liste.filter((t,j)=>frei[j]);
  pruefe(liste.length>0,`${welt}: etwas davon liegt frei (${liste.length})`);
  const ding=liste.find(t=>t.art==='bauwerk'&&t.fertig)??liste.find(t=>t.fertig)??liste[0];
  const vorher=await kamera(s);
  await s.touchscreen.tap(r.x+ding.x,r.y+ding.y);
  await s.waitForTimeout(80);
  pruefe(await blase(s)===null,`${welt}: die Blase wartet, bis kein Doppeltipp mehr kommen kann`);
  await s.waitForTimeout(400);
  const b=await blase(s),w=await s.evaluate(()=>window.lichtungKarte.wackelt());
  if(!b)await s.screenshot({path:`${process.env.BILD_ORDNER??'/tmp'}/tipp-${welt}.png`}),console.log('     ding:',JSON.stringify(ding));
  if(ding.fertig)pruefe(!!b&&(b.text.length>3||b.art==='still'),`${welt}: Antippen von ${ding.name} zeigt eine Sprechblase (${b?.text})`);
  else pruefe(!b,`${welt}: ${ding.name} entsteht noch und sagt nichts`);
  const sch=await schild(s);
  pruefe(sch?.name===ding.name&&sch.neu===!ding.fertig,`${welt}: unter ${ding.name} steht ein Schild (${sch?.name}${sch?.neu?', entsteht noch':''})`);
  pruefe(w?.id===ding.id||(b&&w),`${welt}: das angetippte Ding bewegt sich (${w?.art})`);
  const nachher=await kamera(s);
  pruefe(JSON.stringify(vorher)===JSON.stringify(nachher),`${welt}: Kamera und Zoom bleiben beim Tipp gleich`);
  if(b&&(b.art==='raetsel'||b.art==='witz')){await s.screenshot({path:`${process.env.BILD_ORDNER??'/tmp'}/blase-${welt}.png`});
    await s.waitForTimeout(900);await s.evaluate(id=>window.lichtungKarte.tippeAuf(id),ding.id);const c=await blase(s);
    pruefe(c?.art==='aufloesung',`${welt}: der zweite Tipp zeigt die Auflösung (${c?.text})`);
    await s.screenshot({path:`${process.env.BILD_ORDNER??'/tmp'}/aufloesung-${welt}.png`})}
  else await s.screenshot({path:`${process.env.BILD_ORDNER??'/tmp'}/blase-${welt}.png`});
  await s.waitForTimeout(900);
  pruefe(!(await s.evaluate(()=>window.lichtungKarte.wackelt())),`${welt}: die Bewegung ist nach einem Moment vorbei`);
  const vorBild=await s.evaluate(()=>window.lichtungKarte.info().gezeichnet.fertig.length);
  pruefe(vorBild>0,`${welt}: nach dem Wackeln ist alles wieder gezeichnet (${vorBild})`);

  /* Ziehen: verschiebt und öffnet keine Blase. Seit v126 schließt Verschieben eine stehende Blase nicht mehr, sie wandert mit,
     darum vorher nach der Ruhezeit ins Leere tippen. */
  await s.waitForTimeout(2400);await s.evaluate(()=>window.lichtungKarte.tippe(2,2));
  const k0=await kamera(s);
  await s.mouse.move(r.x+ding.x,r.y+ding.y);await s.mouse.down();
  for(let i=1;i<=8;i++){await s.mouse.move(r.x+ding.x+i*12,r.y+ding.y+i*6)}
  await s.mouse.up();await s.waitForTimeout(500);
  const k1=await kamera(s);
  pruefe(k1.x!==k0.x||k1.y!==k0.y,`${welt}: Ziehen verschiebt die Karte`);
  pruefe(await blase(s)===null,`${welt}: nach dem Ziehen ist keine Blase zu sehen`);

  /* Doppeltippen: wechselt die Ansicht, keine Blase */
  await s.evaluate(()=>window.lichtungKarte.zumFokus());await s.waitForTimeout(300);
  const z0=(await kamera(s)).z;
  await s.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await s.waitForTimeout(90);await s.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
  await s.waitForTimeout(700);
  pruefe((await kamera(s)).z!==z0,`${welt}: Doppeltippen wechselt weiterhin die Ansicht`);
  pruefe(await blase(s)===null,`${welt}: Doppeltippen zeigt keine Blase`);

  /* Ein Tier hüpft und sagt etwas */
  await s.evaluate(()=>window.lichtungKarte.zumFokus());await s.waitForTimeout(300);
  const alle=await s.evaluate(()=>window.lichtungKarte.tippbar(true));
  const tier=alle.find(t=>t.art==='tier'&&t.stufe===3);
  if(tier){const t=await s.evaluate(id=>window.lichtungKarte.tippeAuf(id),tier.id);
    const w2=await s.evaluate(()=>window.lichtungKarte.wackelt()),b3=await blase(s);
    pruefe(t?.art==='tier'&&!!w2?.art&&!!b3,`${welt}: ein Tier (${t?.name}) bewegt sich beim Antippen (${w2?.art}) und sagt etwas (${b3?.text})`)}
  else console.log(`     ${welt}: kein Tier gewachsen, übersprungen`);

  /* Paket 19: ein Zuhause sagt, ob sein Tier schläft oder unterwegs ist, und bewegt sich nicht */
  const heim=alle.find(t=>t.art==='heim');
  if(heim){await s.evaluate(()=>window.lichtungKarte.tippe(2,2));await s.waitForTimeout(1400);await s.evaluate(id=>window.lichtungKarte.tippeAuf(id),heim.id);const b4=await blase(s);
    pruefe(['Schläft gerade.','Gerade unterwegs.'].includes(b4?.text)&&!(await s.evaluate(()=>window.lichtungKarte.wackelt())),`${welt}: das Zuhause von ${heim.name} sagt: ${b4?.text}`)}
  /* Was noch entsteht, zeigt nur das Schild */
  const neu=alle.find(t=>t.fertig===false&&t.art!=='tier');
  if(neu){await s.evaluate(()=>window.lichtungKarte.tippe(2,2));await s.evaluate(id=>window.lichtungKarte.tippeAuf(id),neu.id);
    const sch2=await schild(s);pruefe(!(await blase(s))&&sch2?.neu,`${welt}: ${neu.name} entsteht noch, nur das Schild (${sch2?.name})`)}

  /* Seit v126: Schild und Blase bleiben 3,5 s stehen, auch beim Verschieben und beim Tippen ins Leere. Danach schließt es wie vorher. */
  {const ding=alle.find(t=>t.fertig!==false&&t.art!=='heim');
   if(ding){await s.evaluate(id=>window.lichtungKarte.tippeAuf(id),ding.id);
    const vorher=await blase(s);
    const lage=()=>s.evaluate(()=>{const r=e=>{const b=document.querySelector(e).getBoundingClientRect();return {x:b.left+b.width/2,y:b.top}};return {schild:r('#ort .schild'),blase:r('#ort .blase')}});
    await s.waitForTimeout(700);const l0=await lage();
    await s.evaluate(()=>window.lichtungKarte.tippe(2,2));
    await s.mouse.move(195,420);await s.mouse.down();await s.mouse.move(165,390,{steps:4});await s.mouse.up();await s.waitForTimeout(250);
    pruefe(!!vorher&&!!(await blase(s)),`${welt}: gleich nach dem Antippen bleibt die Blase beim Verschieben und Tippen ins Leere stehen`);
    const l1=await lage(),dy=l1.schild.y-l0.schild.y;
    pruefe(dy<-10&&Math.abs((l1.blase.y-l0.blase.y)-dy)<2,`${welt}: Schild und Blase wandern mit dem Ding (Schild ${Math.round(dy)} px, Blase ${Math.round(l1.blase.y-l0.blase.y)} px)`);
    await s.waitForTimeout(3700)}}
  /* Daneben tippen: Blase weg */
  await s.evaluate(()=>{const b=document.querySelector('#ort .blase');b.hidden=false});
  await s.evaluate(()=>window.lichtungKarte.tippe(2,2));
  pruefe(await blase(s)===null,`${welt}: Tippen ins Leere schließt die Blase (nach der Ruhezeit)`);

  /* Fundstück: eine Truhe oder Flaschenpost irgendwo in der Welt (Kamera dorthin) */
  const fund=await s.evaluate(async()=>{
    const {berechneWelt}=await import('./src/growth/welt.js');const sp=await import('./src/data/speicher.js');const {OEFFNEN}=await import('./src/growth/sprechen.js');
    const w=berechneWelt(await sp.ladeStand());return w.fertig.find(f=>OEFFNEN.has(f.name))?.id??null});
  if(fund){
    const ort=(await s.evaluate(()=>window.lichtungKarte.tippbar(true))).find(t=>t.id===fund);
    await s.evaluate(([x,y])=>window.lichtungKarte.setzeKamera({x,y}),[ort.wx,ort.wy]);await s.waitForTimeout(200);
    const ziel=(await s.evaluate(()=>window.lichtungKarte.tippbar())).find(t=>t.id===fund);
    await s.screenshot({path:process.env.BILD_ORDNER?`${process.env.BILD_ORDNER}/fund-${welt}.png`:'/dev/null'}).catch(()=>{});
    if(ziel){await s.evaluate(id=>window.lichtungKarte.tippeAuf(id),ziel.id);
      const b2=await blase(s);
      if(process.env.BILD_ORDNER)await s.screenshot({path:`${process.env.BILD_ORDNER}/fundblase-${welt}.png`});
      pruefe(b2?.art==='fund'&&/Ein Zettel von dir|Darin liegt/.test(b2.text),`${welt}: ${ziel.name} öffnet sich und zeigt ein Fundstück (${b2?.text})`);
      pruefe((await s.evaluate(()=>window.lichtungKarte.wackelt()))?.art==='oeffnen',`${welt}: ${ziel.name} geht dabei auf`)}
    else console.log(`     ${welt}: Fundstück-Ding nicht ins Bild bekommen, übersprungen`);
  }else console.log(`     ${welt}: keine Truhe oder Flaschenpost gewachsen, übersprungen`);

  pruefe(s.meldungen.length===0,`${welt}: keine Fehler (${s.meldungen.join(' | ')})`);
  await s.context().close();
}
await browser.close();server.close();
console.log(fehler?`\n${fehler} Fehler`:'\nalles gut');process.exit(fehler?1:0);
