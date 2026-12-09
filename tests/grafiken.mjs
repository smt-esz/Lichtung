/* Browser-Test der Grafiken (Paket 5): Für jeden Namen in beiden Katalogen und jede Stufe gibt es eine Zeichnung,
   die Pixel setzt. Arbeitsfigur und Musterbogen laufen ohne Fehler in der Konsole.
   Seit dem Ende von Paket 5 hat jeder Name eine eigene Grafik, der Platzhalter dient nur noch als Rückfall.
   Aufruf: NODE_PATH=$(npm root -g) node tests/grafiken.mjs */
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
const browser=await chromium.launch();
const s=await browser.newPage();
await s.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const meldungen=[];
s.on('pageerror',e=>meldungen.push('Seitenfehler: '+e.message));
s.on('console',m=>{if(m.type()==='error'||m.type()==='warning')meldungen.push(m.type()+': '+m.text())});
await s.goto(basis+'?werkstatt#rueckblick');

/* 1. Jeder Name, jede Stufe, auf dem Boden jeder Gebietsart, in der er vorkommt */
const erg=await s.evaluate(async()=>{
  const {REGELN,KATALOGE}=await import('./src/growth/katalog.js');
  const Z=await import('./src/sprites/zeichner.js');
  /* Seit Paket 11b auch alle Namen aus Regel 3 und aus den anderen Welten */
  const listen=[['lichtung',REGELN[1]],...Object.entries(REGELN[2].themen),...Object.entries(REGELN[3].themen),
    ...Object.entries(KATALOGE).filter(([w])=>w!=='standard').flatMap(([,k])=>Object.values(k).flatMap(r=>Object.entries(r.themen??{})))];
  const leer=[],platzhalter=new Set(),alle=new Set();let geprueft=0;
  for(const [gebietArt,t] of listen)for(const art of ['bauwerk','pflanze','tier','ueberraschung'])for(const d of t[art]){
    alle.add(`${art}:${d.name}`);if(!Z.hatGrafik(art,d.name))platzhalter.add(`${art}:${d.name}`);
    for(let stufe=0;stufe<d.stufen.length;stufe++){
      const cv=document.createElement('canvas');cv.width=160;cv.height=160;const c=cv.getContext('2d',{willReadFrequently:true});
      const info={name:d.name,gebietArt,farbe:Z.farbeVon(d.name)};
      if(art==='tier'&&stufe>=2){Z.zeichneTier(c,80,130,info,stufe,0);if(stufe===3)Z.zeichneTier(c,80,130,info,3,1)}
      else{const f=Z.ZEICHNER[art][stufe];if(!f){leer.push(`${art} ${d.name} Stufe ${stufe}: kein Zeichner`);continue}f(c,80,130,info)}
      const px=c.getImageData(0,0,160,160).data;let n=0;for(let i=3;i<px.length;i+=4)if(px[i])n++;
      if(n<6)leer.push(`${gebietArt} ${art} ${d.name} Stufe ${stufe}: ${n} Pixel`);
      geprueft++;
    }
  }
  return {leer,geprueft,namen:alle.size,platzhalter:[...platzhalter]};
});
pruefe(erg.leer.length===0,`${erg.geprueft} Zeichnungen für ${erg.namen} Namen und alle Stufen`+(erg.leer.length?': '+erg.leer.join(' | '):''));
pruefe(erg.platzhalter.length===0,`jeder Name hat eine eigene Grafik, kein Platzhalter mehr`+(erg.platzhalter.length?': '+erg.platzhalter.join(', '):''));

/* 2. Arbeitsfigur in allen Bildern, auch still und im Schnee */
const arbeit=await s.evaluate(async()=>{
  const {zeichneArbeit}=await import('./src/sprites/arbeit.js');
  const cv=document.createElement('canvas');cv.width=80;cv.height=80;const c=cv.getContext('2d',{willReadFrequently:true});const n=[];
  for(const [z,still,winter] of [[0.1,false,false],[0.6,false,false],[5.5,false,true],[0.6,true,false]]){
    c.clearRect(0,0,80,80);zeichneArbeit(c,{x:40,y:70},z,still,winter);
    const px=c.getImageData(0,0,80,80).data;let k=0;for(let i=3;i<px.length;i+=4)if(px[i])k++;n.push(k)}
  return n;
});
pruefe(arbeit.every(k=>k>40),`Arbeitsfigur zeichnet in allen Lagen (${arbeit.join(', ')} Pixel)`);

/* 3. Musterbogen öffnet und schließt */
await s.evaluate(async()=>{const {zeigeMusterbogen}=await import('./src/views/musterbogen.js');zeigeMusterbogen()});
await s.waitForTimeout(400);
const bogen=await s.evaluate(()=>document.querySelectorAll('.musterbogen canvas').length);
pruefe(bogen>20,`Musterbogen mit ${bogen} Zeichenflächen`);
const teil=name=>s.evaluate(name=>{const h=[...document.querySelectorAll('.musterbogen h2,.musterbogen h3')].map(x=>[x.tagName,x.textContent]);const i=h.findIndex(([t,x])=>t==='H2'&&x===name);
  if(i<0)return [];const r=[];for(const [t,x] of h.slice(i+1)){if(t==='H2')break;r.push(x)}return r},name);
const fantasyTeil=await teil('Fantasy-Welt'),urzeitTeil=await teil('Urzeit'),meerTeil=await teil('Meer');
pruefe(fantasyTeil.length===10&&fantasyTeil.includes('Kristallberge'),`Musterbogen zeigt die Fantasy-Gebiete (${fantasyTeil.length})`);
pruefe(urzeitTeil.length>=10&&urzeitTeil.includes('Feuerberge'),`Musterbogen zeigt die Urzeit-Gebiete (${urzeitTeil.length})`);
pruefe(meerTeil.length===12&&meerTeil.includes('Kreideklippen')&&meerTeil.includes('Vulkaninsel'),`Musterbogen zeigt die Meer-Gebiete (${meerTeil.length})`);
await s.click('.musterbogen [data-a=zu]');
pruefe(await s.evaluate(()=>!document.querySelector('.musterbogen')),'Musterbogen schließt');

pruefe(meldungen.length===0,'keine Fehler oder Warnungen in der Konsole'+(meldungen.length?': '+meldungen.join(' | '):''));
await browser.close();server.close();
console.log(fehler?`${fehler} Prüfung(en) fehlgeschlagen`:'alle Prüfungen ok');
process.exit(fehler?1:0);
