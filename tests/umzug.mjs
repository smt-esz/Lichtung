/* Browser-Test (Paket 16): Weltwahl als Kacheln auf dem kleinen iPhone (375 mal 667) ohne Scrollen,
   Fenster mit der großen Karte, Umzug im Rückblick (Fach Welt) und Zurückziehen in die alte Landschaft.
   Mit BILD_ORDNER=... legt er Bildschirmfotos ab. */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const wurzel=new URL('..',import.meta.url).pathname;
const TYP={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=createServer(async(q,a)=>{
  let p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');if(p.endsWith('/'))p+='index.html';
  try{a.writeHead(200,{'content-type':TYP[extname(p)]??'application/octet-stream'});a.end(await readFile(join(wurzel,p)))}catch{a.writeHead(404);a.end()}
});
await new Promise(r=>server.listen(0,r));
const basis=`http://localhost:${server.address().port}/Lichtung/`;
const BILD=process.env.BILD_ORDNER;
let fehler=0;
const pruefe=(ok,text)=>{console.log((ok?'ok   ':'FEHL ')+text);if(!ok)fehler++};
/* Seit Paket 31 führt beim ersten Start nur der Weg durch. Ohne Vorhaben bis zur Karte. */
const ohneVorhaben=async s=>{await s.waitForSelector('.onboarding[data-schritt]');
  for(let i=0;i<20;i++){const schritt=await s.evaluate(()=>document.querySelector('.onboarding')?.dataset.schritt);if(!schritt)break;
    await s.click(schritt==='ziele'?'[data-spaeter]':'[data-weiter]',{timeout:20000});await s.waitForTimeout(500)}   // Speichern läuft, der Schritt wechselt etwas später
  await s.waitForSelector('.onboarding',{state:'detached'})};
const browser=await chromium.launch();
const neu=async(extra={})=>{const k=await browser.newContext({viewport:{width:375,height:667},deviceScaleFactor:BILD?2:1,serviceWorkers:'block',...extra});const s=await k.newPage();s.setDefaultTimeout(10000);
  s.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});return {k,s}};
const stand=s=>s.evaluate(async()=>JSON.parse(JSON.stringify(await (await import('./src/data/speicher.js')).ladeStand())));

/* Seit Paket 22: Die Begrüßung ist eine Story mit mehreren Absätzen. */
const durchStory=async s=>{await s.waitForSelector('.onboarding[data-schritt]');for(let i=0;i<12&&await s.evaluate(()=>document.querySelector('.onboarding')?.dataset.schritt==='willkommen');i++)await s.click('[data-weiter]',{timeout:20000})};   // im letzten Absatz ruhen die Knöpfe gut 12 Sekunden (v103)

/* ---------- 1. Onboarding auf dem kleinen iPhone ---------- */
{
  const {k,s}=await neu();
  await s.goto(basis);await s.waitForSelector('.onboarding[data-schritt]');
  const passt=()=>s.evaluate(()=>{const i=document.querySelector('.obinhalt');return i.scrollHeight<=i.clientHeight+1});
  pruefe(await passt(),'Begrüßung passt ohne Scrollen');
  if(BILD)await s.screenshot({path:BILD+'/1-willkommen.png'});
  await durchStory(s);
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Wähle deine Welt');
  await s.waitForTimeout(300);
  pruefe(await passt(),'Weltwahl passt bei 375 mal 667 ohne Scrollen');
  const bilder=await s.$$eval('.onboarding .weltkachel canvas.weltbild',l=>l.map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const f=new Set();for(let i=0;i<d.length;i+=16)f.add(d[i]<<16|d[i+1]<<8|d[i+2]);return f.size}));
  pruefe(bilder.length===4&&bilder.every(n=>n>20),'Jede Kachel hat ein gezeichnetes Bild ('+bilder.join(', ')+' Farben)');
  const namen=await s.evaluate(async()=>{const {BILD}=await import('./src/ui/weltwahl.js'),{KATALOGE}=await import('./src/growth/katalog.js'),{hatGrafik}=await import('./src/sprites/zeichner.js');
    const fehlt=[];for(const [w,b] of Object.entries(BILD)){const R=Object.values(KATALOGE[w]).at(-1),alle=new Set();
      for(const t of [R,...Object.values(R.themen??{})])for(const k of ['bauwerk','pflanze','tier'])for(const d of t?.[k]??[])alle.add(d.name??d);
      for(const k of ['bauwerk','pflanze','tier'])if(!alle.has(b[k])||!hatGrafik(k,b[k]))fehlt.push(w+': '+b[k])}return fehlt});
  pruefe(namen.length===0,'Die Dinge auf den Kacheln gibt es im Katalog ihrer Welt, mit Grafik'+(namen.length?': '+namen.join(', '):''));
  await s.waitForFunction(()=>!document.querySelector('.onboarding .obflug')&&!document.getAnimations().some(a=>a.effect?.target?.closest?.('.weltkacheln')),null,{timeout:8000});
  const spalten=await s.$$eval('.onboarding .weltkachel',l=>new Set(l.map(e=>Math.round(e.getBoundingClientRect().left))).size);
  pruefe(spalten===2,'Kacheln stehen zu zweit nebeneinander');
  if(BILD)await s.screenshot({path:BILD+'/2-weltwahl.png'});
  const lagen=[];
  for(const id of ['standard','fantasy','meer','urzeit']){
    await s.click(`.onboarding .weltkachel[data-weltwahl=${id}]`);await s.waitForSelector('.weltfenster');await s.waitForTimeout(250);
    const f=await s.evaluate(()=>{const b=document.querySelector('.wfblatt'),r=b.getBoundingClientRect(),k=b.querySelector('[data-weltja]').getBoundingClientRect();
      return {ganz:b.scrollHeight<=b.clientHeight+1,oben:r.top,knopf:Math.round(k.top),pillen:b.querySelectorAll('.weltgebiet').length,dinge:b.querySelectorAll('.weltding canvas').length}});
    pruefe(f.ganz&&f.oben>=0,`Fenster ${id} passt ohne Scrollen`);
    pruefe(f.dinge===6&&f.pillen===6,`Fenster ${id} zeigt sechs Dinge mit Bild und Schild (Probe v108: ${f.dinge}/${f.pillen})`);
    lagen.push(`${Math.round(f.oben)}/${f.knopf}`);
    if(BILD)await s.screenshot({path:BILD+`/3-fenster-${id}.png`});
    if(id!=='urzeit'){await s.click('.weltfenster',{position:{x:10,y:10}});await s.waitForSelector('.weltfenster',{state:'detached'})}
  }
  pruefe(new Set(lagen).size===1,'Alle Weltkarten haben dieselbe Oberkante und den Knopf an derselben Stelle ('+[...new Set(lagen)].join(', ')+')');
  await s.click('.weltfenster [data-weltja=urzeit]');await s.waitForSelector('.weltfenster',{state:'detached'});
  pruefe(await s.getAttribute('.onboarding .weltkachel[data-weltwahl=urzeit]','aria-pressed')==='true','Urzeit gewählt, Tippen daneben hat nichts gewählt');
  if(BILD)await s.screenshot({path:BILD+'/4-urzeit-gewaehlt.png'});
  await ohneVorhaben(s);
  pruefe((await stand(s)).wachstum.welt==='urzeit','Auch ohne Vorhaben bleibt die gewählte Welt');
  await k.close();
}

/* ---------- 2. Umzug im Rückblick und zurück ---------- */
{
  const {k,s}=await neu();
  await k.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  await s.goto(basis+'?werkstatt');await s.waitForSelector('#ort[data-bereit]');
  await s.evaluate(async()=>{const b=await import('./src/data/beispiel.js'),sp=await import('./src/data/speicher.js');
    const st=b.beispielStand({tage:100,bis:new Date()});st.wachstum={regelVersion:6,start:{x:219,y:3848},altGebiete:3};   // seit Paket 34 wächst ein Gebiet langsamer bei vollen Tagen: 100 statt 60 Tage
    await sp.ersetzeStand(st);await sp.setzeMeta({onboardingFertig:true,waldGelichtet:true})});
  const vorher=await stand(s);
  const bildVorher=await s.evaluate(async()=>{const w=await import('./src/growth/welt.js'),sp=await import('./src/data/speicher.js');const x=w.berechneWelt(await sp.ladeStand());return JSON.stringify([x.gebiete,x.fertig])});
  await s.goto(basis+'?werkstatt#rueckblick');
  await s.click('#rueckblick .fach-welt summary');
  await s.waitForFunction(()=>/Die Lichtung/.test(document.querySelector('.fach-welt .fachhinweis')?.textContent));
  pruefe(true,'Das Fach Welt nennt die Welt, in der man wohnt');
  pruefe(await s.locator('.fach-sichern [data-tun=neubeginn]').count()===0&&await s.locator('.fach-welt [data-tun=neubeginn]').count()===1,'Welt neu beginnen steht im Fach Welt, nicht mehr in Sichern');
  await s.evaluate(()=>document.querySelector('.fach-welt').scrollIntoView());
  if(BILD)await s.screenshot({path:BILD+'/5-fach-welt.png'});
  await s.click('.fach-welt .weltkachel[data-weltwahl=standard]');await s.waitForSelector('.weltfenster');
  pruefe(await s.locator('.weltfenster [data-weltja]').count()===0&&/wohnst du gerade/.test(await s.textContent('.weltfenster')),'Die eigene Welt zeigt nur das Fenster, ohne Umzugsknopf');
  await s.keyboard.press('Escape');await s.waitForSelector('.weltfenster',{state:'detached'});
  await s.click('.fach-welt .weltkachel[data-weltwahl=meer]');await s.waitForSelector('.weltfenster');
  pruefe(/ziehen mit/.test(await s.textContent('.weltfenster .wfhinweis')),'Rückfrage sagt, dass Einträge und Ziele mitziehen');
  if(BILD)await s.screenshot({path:BILD+'/6-umzug-frage.png'});
  await s.click('.weltfenster [data-weltja=meer]');
  await s.waitForFunction(()=>location.hash==='#ort',null,{timeout:5000});
  await s.waitForSelector('#ort[data-bereit="1"]');
  const lichtet=await s.waitForFunction(()=>window.lichtungKarte?.lichtetGerade?.(),null,{timeout:4000}).then(()=>true,()=>false);
  pruefe(lichtet,'Nach dem Umzug lichtet sich der Wald');
  {const n=await s.evaluate(()=>window.lichtungKarte.lichtetGebiete()),g=await s.evaluate(async()=>{const w=await import('./src/growth/welt.js'),sp=await import('./src/data/speicher.js');return w.berechneWelt(await sp.ladeStand()).gebiete.length});
   pruefe(n>1&&n===g,`Seit 16b: alle offenen Gebiete liegen erst zu und öffnen sich nacheinander (${n} von ${g})`);}
  if(BILD){await s.waitForTimeout(1200);await s.screenshot({path:BILD+'/7a-aufdecken.png'})}
  const imMeer=await stand(s);
  pruefe(imMeer.wachstum.welt==='meer'&&Number.isInteger(imMeer.wachstum.start?.x),'Jetzt im Meer, mit eigenem Start');
  pruefe(JSON.stringify(imMeer.wachstum.frueher)===JSON.stringify({standard:{regelVersion:6,start:{x:219,y:3848},altGebiete:3}}),'Die Lichtung ist gemerkt');
  pruefe(Object.keys(imMeer.eintraege).length===Object.keys(vorher.eintraege).length&&imMeer.aktivitaeten.length===vorher.aktivitaeten.length,'Einträge und Ziele sind mitgezogen');
  pruefe(await s.getAttribute('html','data-welt')==='meer','Die Farben sind die des Meeres');
  {const box=await s.locator('#ort .scene canvas').boundingBox();await s.mouse.click(box.x+box.width/2,box.y+box.height*.4);await s.waitForTimeout(600);
   pruefe(!(await s.evaluate(()=>window.lichtungKarte.lichtetGerade())),'Ein Tipp auf die Karte springt ans Ende des Aufdeckens');}
  await s.waitForTimeout(1500);
  if(BILD)await s.screenshot({path:BILD+'/7-meer-karte.png'});
  /* Sicherung mit frueher übersteht Export und Import */
  const roh=await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),f=await import('./src/data/format.js');
    const text=f.sicherungAlsText(await sp.ladeStand());await sp.loescheAlles();await sp.ersetzeStand(f.leseSicherung(text).stand);return JSON.parse(text).formatVersion});
  pruefe(roh===2&&JSON.stringify((await stand(s)).wachstum)===JSON.stringify(imMeer.wachstum),'Sicherung bleibt Format 2 und bringt die gemerkte Welt mit');
  await s.goto(basis+'?werkstatt#rueckblick');
  await s.evaluate(()=>{document.querySelector('#rueckblick .fach-welt').open=true});
  await s.click('.fach-welt .weltkachel[data-weltwahl=standard]');await s.waitForSelector('.weltfenster');
  pruefe(/schon einmal hier/.test(await s.textContent('.weltfenster .wfhinweis'))&&(await s.textContent('.weltfenster [data-weltja]'))==='Zurückziehen','Zurück in die Lichtung: das Fenster weiß, dass man schon da war');
  await s.click('.weltfenster [data-weltja=standard]');
  await s.waitForFunction(()=>location.hash==='#ort',null,{timeout:5000});
  const zurueck=await stand(s);
  pruefe(zurueck.wachstum.welt===undefined&&zurueck.wachstum.regelVersion===6&&zurueck.wachstum.altGebiete===3&&zurueck.wachstum.start?.x===219&&zurueck.wachstum.start?.y===3848,'Zurück: derselbe Start wie vorher');
  pruefe(zurueck.wachstum.frueher?.meer?.start?.x===imMeer.wachstum.start.x,'Das Meer ist jetzt gemerkt');
  const bildNachher=await s.evaluate(async()=>{const w=await import('./src/growth/welt.js'),sp=await import('./src/data/speicher.js');const x=w.berechneWelt(await sp.ladeStand());return JSON.stringify([x.gebiete,x.fertig])});
  pruefe(bildNachher===bildVorher,'Die Lichtung sieht genau aus wie vor dem Umzug');
  await k.close();
}

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
