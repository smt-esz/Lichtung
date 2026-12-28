/* Browser-Test der Karte (Paket 4): Gebiete, Baustellen, Zoomgrenze, Fingerbedienung, ruhige Karte, Leistung, keine Fehler.
   Aufruf: NODE_PATH=$(npm root -g) node tests/karte.mjs */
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

async function neueSeite(optionen={}){
  const ctx=await browser.newContext({...devices['iPhone 13'],...optionen});
  await ctx.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  const s=await ctx.newPage();
  s.meldungen=[];
  s.on('pageerror',e=>s.meldungen.push('Seitenfehler: '+e.message));
  s.on('console',m=>{if(m.type()==='error'||m.type()==='warning')s.meldungen.push(m.type()+': '+m.text())});
  /* Fester Abend am 8. Dezember 2026, 21 Uhr: logischer Tag ist der 8. Die Uhren laufen weiter (Animation). */
  await s.clock.setFixedTime(new Date(2026,11,8,21,0));
  await s.goto(basis+'?werkstatt#ort');
  await s.waitForSelector('#ort[data-bereit]');   // Paket 34: erst wenn der erste Aufbau seinen Merker geschrieben hat
  return s;
}
async function mitDaten(s,tage,{heute=false,regel=null}={}){
  await s.evaluate(async([tage,heute,regel])=>{
    const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');
    const st=beispielStand({tage,bis:new Date(2026,11,7)});
    if(heute)st.eintraege['2026-12-08']={datum:'2026-12-08',stimmung:2,erledigt:['yoga','lesen'],gedanke:'',geaendert:''};
    if(regel)st.wachstum={regelVersion:regel};
    await sp.ersetzeStand(st);
  },[tage,heute,regel]);
  await s.reload();
  await s.waitForSelector('#ort[data-bereit="1"]');
  await s.waitForTimeout(300);
}
const info=s=>s.evaluate(()=>window.lichtungKarte.info());
const welt=s=>s.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const {berechneWelt}=await import('./src/growth/welt.js');return berechneWelt(await sp.ladeStand())});
const imRahmen=(i)=>{const {kamera:k,stufen:st}=i,[w,h]=[390*3,664*3],fr=i.frei??{o:0,u:0};   // seit 21c: Spiel oben und unten für die Leisten
  const g={...i.grenze,y0:i.grenze.y0-fr.o*h/k.z,y1:i.grenze.y1+fr.u*h/k.z};
  const hw=w/(2*k.z),hh=h/(2*k.z),ok=(v,a0,a1,hh)=>2*hh>=a1-a0?Math.abs(v-(a0+a1)/2)<1:v-hh>=a0-1&&v+hh<=a1+1;
  return ok(k.x,g.x0,g.x1,hw)&&ok(k.y,g.y0,g.y1,hh)&&k.z>=st.min-1e-9&&k.z<=st.max+1e-9};

/* 1. 90 Tage: Gebiete und Baustellen wie berechnet */
const s=await neueSeite();
await mitDaten(s,90);
let i=await info(s),w=await welt(s);
pruefe(i.gebiete.length===w.gebiete.length&&i.gebiete.every((g,n)=>g.art===w.gebiete[n].art),`Gebiete wie berechnet (${i.gebiete.map(g=>g.art).join(', ')})`);
const sollFertig=w.fertig.filter(f=>f.art!=='pfad').map(f=>f.id).sort();
pruefe(JSON.stringify([...i.gezeichnet.fertig].sort())===JSON.stringify(sollFertig),`alles Fertige gezeichnet (${sollFertig.length})`);
const sollBau=w.baustellen.filter(b=>b.stufe!=null).map(b=>b.id).sort();
pruefe(JSON.stringify([...i.gezeichnet.baustellen].sort())===JSON.stringify(sollBau),`begonnene Baustellen gezeichnet (${sollBau.join(', ')})`);

/* 2. Zoomgrenze: Fläche der Gebiete plus 25 Prozent auf jeder Seite */
const f=i.flaeche,g=i.grenze,bw=f.x1-f.x0,bh=f.y1-f.y0;
pruefe(Math.abs(g.x0-(f.x0-bw*.25))<1e-6&&Math.abs(g.x1-(f.x1+bw*.25))<1e-6&&Math.abs(g.y0-(f.y0-bh*.25))<1e-6&&Math.abs(g.y1-(f.y1+bh*.25))<1e-6,'Grenze ist Gebiete plus 25 Prozent');
await s.evaluate(()=>window.lichtungKarte.setzeKamera({x:1e6,y:-1e6,z:0.001}));
i=await info(s);
pruefe(imRahmen(i)&&i.kamera.z===i.stufen.min,`weit weg und winzig: bleibt in der Grenze, Zoom ${i.kamera.z} = kleinste Stufe`);
await s.evaluate(()=>window.lichtungKarte.setzeKamera({x:-1e6,y:1e6,z:500}));
i=await info(s);
pruefe(imRahmen(i)&&i.kamera.z===i.stufen.max,`ganz nah: höchstens Zoom ${i.stufen.max}, in der Grenze`);
/* Alle Gebiete passen bei der kleinsten Stufe auf den Bildschirm */
pruefe(bw*i.stufen.min<=390*3+1&&bh*i.stufen.min<=664*3+1,'bei kleinster Stufe sind alle Gebiete im Bild');

/* 3. Mit dem Rad (Rechner) herauszoomen und mit der Maus weit ziehen: bleibt in der Grenze und rastet ein */
await s.evaluate(()=>window.lichtungKarte.zumFokus());
await s.mouse.move(195,330);
for(let n=0;n<10;n++)await s.mouse.wheel(0,600);
await s.waitForTimeout(700);
i=await info(s);
pruefe(imRahmen(i)&&i.kamera.z===i.stufen.min,`Rad heraus: Zoom ${i.kamera.z}, eingerastet, in der Grenze`);
await s.mouse.move(100,300);await s.mouse.down();await s.mouse.move(380,640,{steps:8});await s.mouse.move(390,660,{steps:2});await s.mouse.up();
await s.waitForTimeout(900);
i=await info(s);
pruefe(imRahmen(i),'weit gezogen: in der Grenze');
/* Doppeltippen: Überblick und zurück nah */
await s.evaluate(()=>window.lichtungKarte.zumFokus());
await s.mouse.click(195,400);await s.waitForTimeout(90);await s.mouse.click(195,400);await s.waitForTimeout(600);
const z1=(await info(s)).kamera.z;
await s.mouse.click(195,400);await s.waitForTimeout(90);await s.mouse.click(195,400);await s.waitForTimeout(600);
i=await info(s);
pruefe(z1===i.stufen.min&&i.kamera.z===i.stufen.nah,`Doppeltippen: Überblick (${z1}) und wieder nah (${i.kamera.z})`);

/* 4. Heute eingetragen: dort wird gearbeitet, die Ansicht startet dort */
await mitDaten(s,90,{heute:true});
i=await info(s);w=await welt(s);
pruefe(w.inArbeit.length>0&&i.gezeichnet.arbeit.length===w.inArbeit.length,`Schein an ${i.gezeichnet.arbeit.length} Baustelle(n), an denen heute gearbeitet wird`);
const a=i.gezeichnet.arbeit[0];
pruefe(Math.abs(i.kamera.x-a.x)<390*3/(2*i.kamera.z)&&Math.abs(i.kamera.y-a.y)<664*3/(2*i.kamera.z),'Ansicht startet bei der Baustelle von heute');

/* 5. Leistung mit gedrosselter CPU (4x langsamer, grobe Annäherung an ein älteres iPhone) */
const cdp=await s.context().newCDPSession(s);
await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await s.waitForTimeout(2500);
i=await info(s);
console.log(`     Messung bei 4x gedrosselter CPU: ${i.fps.toFixed(1)} Bilder/s, ${i.ms.toFixed(2)} ms Zeichenzeit pro Bild, Zeichenfläche ${i.leinwand.join(' x ')}`);
pruefe(i.fps>=25,'mindestens 25 Bilder pro Sekunde (Ziel 30)');
await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});

/* 6. Wechsel auf Regel 2: eine Welt nach Regel 1 im ersten Gebiet */
await mitDaten(s,20,{regel:1});
const rv=await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js');return (await sp.ladeStand()).wachstum.regelVersion});
pruefe(rv===2,`Regel 1 im ersten Gebiet wechselt auf Regel 2 (jetzt ${rv})`);

pruefe(s.meldungen.length===0,'keine Fehler oder Warnungen in der Konsole'+(s.meldungen.length?': '+s.meldungen.join(' | '):''));

/* 7. Reduzierte Bewegung: die Karte steht still */
const r=await neueSeite({reducedMotion:'reduce'});
await mitDaten(r,90);
const vorher=(await info(r)).fps;
await r.evaluate(()=>{window.__bilder=0;const alt=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(...x){window.__bilder++;return alt.apply(this,x)}});
await r.waitForTimeout(1500);
const bilder=await r.evaluate(()=>window.__bilder);
pruefe(bilder===0,`bei reduzierter Bewegung wird ohne Berührung nichts neu gezeichnet (${bilder} Zeichenaufrufe in 1,5 s)`);
pruefe(r.meldungen.length===0,'keine Fehler in der Konsole (ruhige Karte)'+(r.meldungen.length?': '+r.meldungen.join(' | '):''));

/* v166: Im Meer sind Bäume an der Küste ganz zu sehen, und in der Standardwelt liegt über Wasser im Unerforschten kein Wald */
const v166=await r.evaluate(async()=>{
  const W=await import('./src/growth/welt.js'),K=await import('./src/growth/weltkarte.js'),B=await import('./src/canvas/boden.js'),KR=await import('./src/sprites/krone.js');
  let baeume=0,weg=0;
  for(const [x,y] of [[-2011,-2055],[3002,-2541],[388,-1351],[2274,1886],[2963,2509]]){
    W.berechneWelt({eintraege:{},wachstum:W.wachstumFuerWelt({start:{x,y}},'meer')},'2026-12-28');
    const g=K.lageDerWelt(1)[0],d=B.erzeugeBoden({...g,nr:0},{sichtbar:(a,b)=>a===g.gx&&b===g.gy}),D=d.bild.getContext('2d').getImageData(0,0,d.bild.width,d.bild.height);
    for(const b of d.waldbaeume){baeume++;KR.baum((px,py)=>{if(py<0)return;if(px<0||px*2>=D.width||py*2>=D.height||D.data[(py*2*D.width+px*2)*4+3]<200)weg++},b.x,b.y,b.r,b.art,b.s,{stufe:b.stufe,schnee:b.schnee,stamm:b.stamm??true})}}
  W.berechneWelt({eintraege:{},wachstum:W.wachstumFuerWelt({start:{x:1757,y:-1192}},'standard')},'2026-12-28');
  let nass=0,frei=0,land=0,zu=0;const N=4,R=B.AHNUNG_RAND;
  for(const g of K.lageDerWelt(9)){const a=B.erzeugeWasserAhnung(g.gx,g.gy);if(!a)continue;const c=a.bild??a,D=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    const kern=(x,y,art)=>[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]].every(([p,q])=>{const G=K.gelaende(g.gx*K.KB+x+p,g.gy*K.KH+y+q);return art?G.art==='wasser'&&G.merkmal!=='quelle':G.art!=='wasser'});
    for(let y=0;y<K.KH*N;y++)for(let x=0;x<K.KB*N;x++){const al=D[((y+R)*c.width+x+R)*4+3];
      if(kern((x+.5)/N,(y+.5)/N,true)){nass++;if(al>200)frei++}else if(kern((x+.5)/N,(y+.5)/N,false)){land++;if(al>90)zu++}}}
  return {baeume,weg,nass,frei,land,zu};
});
pruefe(v166.baeume>0&&v166.weg===0,`im Meer ist kein Baum an der Küste angeschnitten (${v166.baeume} Bäume, ${v166.weg} fehlende Punkte)`);
pruefe(v166.nass>50&&v166.frei>v166.nass*.95&&v166.zu<v166.land*.02,`im Unerforschten der Standardwelt liegt Wasser frei, Land bleibt Wald (${JSON.stringify(v166)})`);

/* v167: Nichts steht auf einer Baumkrone oder über dem Unerforschten, in keiner Welt. Eine Seite nach der anderen, die Welt wird dort neu geladen. */
for(const [welt,start] of [['standard',{x:1769,y:-1027}],['fantasy',{x:1769,y:-1027}],['urzeit',{x:1002,y:1580}],['meer',{x:3002,y:-2541}]]){
  const s=await neueSeite();
  await s.evaluate(async([welt,start])=>{const {beispielStand}=await import('./src/data/beispiel.js'),W=await import('./src/growth/welt.js');const st=beispielStand({tage:200,saat:11,bis:new Date(2026,11,7)});
    st.wachstum=W.wachstumFuerWelt({start},welt);await (await import('./src/data/speicher.js')).ersetzeStand(st)},[welt,start]);
  await s.reload();await s.waitForSelector('#ort[data-bereit]');await s.waitForFunction(()=>window.lichtungKarte?.standorte().length>40);
  const l=(await s.evaluate(()=>window.lichtungKarte.standorte())).filter(o=>o.art!=='einzelbaum'),schlecht=l.filter(o=>o.frei<(o.art==='laeuft'||o.art==='bauwerk'?.5:.75));
  pruefe(l.length>40&&!schlecht.length,`${welt}: nichts steht auf Baumkronen oder über dem Unerforschten (${l.length} geprüft${schlecht.length?', schlecht: '+schlecht.map(o=>`${o.name} ${o.frei.toFixed(2)}`).join(', '):''})`);
  pruefe(!s.meldungen.length,`${welt}: keine Fehler in der Konsole`+(s.meldungen.length?': '+s.meldungen.join(' | '):''));
  await s.context().close();
}

await browser.close();server.close();
console.log(fehler?`${fehler} Prüfung(en) fehlgeschlagen`:'alle Prüfungen ok');
process.exit(fehler?1:0);
