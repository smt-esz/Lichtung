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

await browser.close();server.close();
console.log(fehler?`${fehler} Prüfung(en) fehlgeschlagen`:'alle Prüfungen ok');
process.exit(fehler?1:0);
