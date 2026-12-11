/* Browser-Test für Paket 33 (ruhiger Start).
   Aufruf: NODE_PATH=$(npm root -g) node tests/start.mjs   (Playwright global installiert)
   Geprüft: Karte, Datum und Knopf erscheinen zusammen, erst wenn das erste Bild steht und die Schrift da ist. Danach ändert nichts
   seine Größe oder Lage. Die Planeten im Fach Welt werden erst gezeichnet, wenn man sie sieht. Bei der Rückkehr zur Karte wird sie
   nicht neu aufgebaut und bleibt, wo sie war. */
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
const kontext=await browser.newContext({...devices['iPhone 13']});
await kontext.addInitScript(()=>{
  localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1');
  /* Beobachten, was vor dem Einblenden zu sehen ist und wie es beim Einblenden aussieht */
  window.__start={frueh:[],beimEinblenden:null};
  const rahmen=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(v=>Math.round(v*10)/10)};
  new MutationObserver(()=>{
    const ort=document.querySelector('#ort');if(!ort)return;
    if(!ort.classList.contains('sichtbar')){const t=ort.querySelector('.top');if(t)window.__start.frueh.push(getComputedStyle(t).opacity);return}
    if(window.__start.beimEinblenden)return;
    const sz=ort.querySelector('.scene').getBoundingClientRect(),cv=ort.querySelector('canvas');
    window.__start.beimEinblenden={
      schrift:document.fonts.check('700 1em "Cormorant Garamond"')&&document.fonts.check('600 1em Figtree')&&document.fonts.check('400 1em Figtree'),
      datum:rahmen('#ort .date'),knopf:rahmen('#ort .glasknopf'),
      leinwand:(r=>r.width>=sz.width-1&&r.height>=sz.height-1)(cv.getBoundingClientRect()),
      bereit:ort.dataset.bereit,gestartet:document.documentElement.classList.contains('gestartet')};
  }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-bereit']});
});
const seite=await kontext.newPage();
const meldungen=[];
seite.on('pageerror',e=>meldungen.push('Seitenfehler: '+e.message));
seite.on('console',m=>{if(m.type()==='error'||m.type()==='warning')meldungen.push(m.type()+': '+m.text())});
await seite.clock.setFixedTime(new Date(2026,11,8,10,0));
await seite.goto(basis+'?werkstatt#ort');
await seite.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');
  await sp.ersetzeStand(beispielStand({tage:40,bis:new Date(2026,11,7)}))});
await seite.reload();
await seite.waitForSelector('#ort.sichtbar',{timeout:20000});
const s=await seite.evaluate(()=>window.__start);
pruefe(s.frueh.length>0&&s.frueh.every(o=>o==='0'),'Vor dem ersten Bild sind Datum und Knopf nicht zu sehen');
pruefe(s.beimEinblenden?.bereit==='1','Eingeblendet wird erst, wenn die Welt gesetzt ist');
pruefe(s.beimEinblenden?.schrift===true,'Beim Einblenden sind die Schriften da');
pruefe(s.beimEinblenden?.leinwand===true,'Beim Einblenden hat die Leinwand schon ihre Größe (kein schwarzes Rechteck)');
pruefe(s.beimEinblenden?.gestartet===true,'Die Aura erscheint mit der Karte');
await seite.waitForTimeout(1500);
const danach=await seite.evaluate(()=>{const r=s=>{const e=document.querySelector(s).getBoundingClientRect();return [e.x,e.y,e.width,e.height].map(v=>Math.round(v*10)/10)};return {datum:r('#ort .date'),knopf:r('#ort .glasknopf'),deckkraft:getComputedStyle(document.querySelector('#ort .top')).opacity}});
pruefe(JSON.stringify(danach.datum)===JSON.stringify(s.beimEinblenden.datum),`Die Datumspille behält Größe und Lage (${s.beimEinblenden.datum} / ${danach.datum})`);
pruefe(JSON.stringify(danach.knopf)===JSON.stringify(s.beimEinblenden.knopf),'Der Knopf Heute behält Größe und Lage');
pruefe(danach.deckkraft==='1','Nach dem Einblenden ist alles ganz zu sehen');

/* Planeten im Fach Welt: beim Start nicht gezeichnet, nach dem Öffnen schon */
pruefe(await seite.locator('.weltfach canvas.planet[data-gezeichnet]').count()===0,'Die Planeten im Fach Welt sind beim Start noch nicht gezeichnet');
await seite.click('.tabs a[data-view=rueckblick]');
await seite.evaluate(()=>{let e=document.querySelector('.fach-welt');while(e){if(e.tagName==='DETAILS')e.open=true;e=e.parentElement}});
await seite.locator('.weltfach .weltkacheln').scrollIntoViewIfNeeded();
await seite.waitForFunction(()=>document.querySelectorAll('.weltfach canvas.planet[data-gezeichnet]').length>=3,null,{timeout:5000}).catch(()=>{});
pruefe(await seite.locator('.weltfach canvas.planet[data-gezeichnet]').count()>=3,'Nach dem Öffnen des Fachs sind die Planeten gezeichnet');

/* Rückkehr zur Karte: nicht neu aufgebaut, die Kamera bleibt */
await seite.click('.tabs a[data-view=ort]');await seite.waitForTimeout(400);
await seite.mouse.move(195,420);await seite.mouse.down();await seite.mouse.move(130,330,{steps:8});await seite.mouse.up();await seite.waitForTimeout(800);
const k1=await seite.evaluate(()=>JSON.stringify(window.lichtungKarte.info().kamera));
await seite.evaluate(()=>{window.__aufbau=0;const k=window.lichtungKarte,alt=k.setWelt;k.setWelt=(...a)=>{window.__aufbau++;return alt(...a)}});
await seite.click('.tabs a[data-view=eintragen]');await seite.waitForTimeout(500);
await seite.click('.tabs a[data-view=ort]');await seite.waitForTimeout(800);
const k2=await seite.evaluate(()=>JSON.stringify(window.lichtungKarte.info().kamera));
pruefe(k1===k2,'Nach der Rückkehr steht die Karte, wo sie war');
pruefe(await seite.evaluate(()=>window.__aufbau)===0,'Bei unveränderter Welt wird die Karte nicht neu aufgebaut');
/* Ein Eintrag ändert die Welt: dann wird sie neu gesetzt */
await seite.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const st=await sp.ladeStand();st.eintraege['2026-12-08']={datum:'2026-12-08',stimmung:3,erledigt:['yoga'],gedanke:'',geaendert:''};await sp.ersetzeStand(st)});
await seite.click('.tabs a[data-view=eintragen]');await seite.waitForTimeout(300);
await seite.click('.tabs a[data-view=ort]');await seite.waitForTimeout(800);
pruefe(await seite.evaluate(()=>window.__aufbau)===1,'Nach einem neuen Eintrag wird die Welt neu gesetzt');

/* v124: Reiterleiste in der Home-App. Reicht die Seite bis an den unteren Rand, stehen die Reiter über einem Streifen.
   Fehlen unten 50 px (so war iOS bis v123), bleibt die Leiste unten bündig. */
for(const [hoehe,voll] of [[844,true],[794,false]]){
  const k=await browser.newContext({viewport:{width:390,height:hoehe},screen:{width:390,height:844},deviceScaleFactor:1});
  await k.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');Object.defineProperty(navigator,'standalone',{value:true})});
  const p=await k.newPage();await p.goto(basis+'#ort');await p.waitForSelector('#ort.sichtbar',{timeout:20000});
  const r=await p.evaluate(()=>({voll:document.documentElement.classList.contains('volle-hoehe'),unten:document.querySelector('.tabs a').getBoundingClientRect().bottom,
    h:innerHeight,leiste:document.querySelector('.tabs').getBoundingClientRect().bottom,knopf:document.querySelector('#ort .glasknopf').getBoundingClientRect().bottom,
    oben:document.querySelector('.tabs').getBoundingClientRect().top}));
  pruefe(r.voll===voll,`Seite ${hoehe} hoch: ${voll?'Reiter bekommen unten Luft':'Leiste bleibt unten bündig'}`);
  pruefe(voll?r.unten<=r.h-16:r.unten===r.h,`Reiter enden ${Math.round(r.h-r.unten)} px über dem Rand`);
  pruefe(r.leiste===r.h,'Die Leiste reicht bis an den Rand');
  pruefe(r.knopf<=r.oben,'Der Knopf Heute steht über der Leiste');
  await k.close();
}
pruefe(meldungen.length===0,'Keine Warnungen oder Fehler'+(meldungen.length?': '+meldungen.join(' | '):''));
await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'Alles grün');
process.exit(fehler?1:0);
