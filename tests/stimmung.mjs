/* Browser-Test (Paket 20): Stimmungs-Set. Schritt im Onboarding nach der Weltwahl, Vorschlag der Welt, Mischen,
   Eintragen und Rückblick zeigen das Set, Fach "Stimmung" im Rückblick, lange Wörter passen auch bei 320 px.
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
const browser=await chromium.launch();
const neu=async(breite=390,hoehe=844,ohneOnboarding=false)=>{
  const k=await browser.newContext({viewport:{width:breite,height:hoehe},deviceScaleFactor:BILD?2:1,serviceWorkers:'block'});
  if(ohneOnboarding)await k.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1')});
  const s=await k.newPage();s.setDefaultTimeout(10000);
  s.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});return {k,s}};
const stand=s=>s.evaluate(async()=>JSON.parse(JSON.stringify(await (await import('./src/data/speicher.js')).ladeStand())));
const gedrueckt=(s,sel)=>s.$$eval(sel+'[aria-pressed=true]',l=>l.map(e=>e.dataset.zeichen??e.dataset.woerter));
const woerterEintragen=s=>s.$$eval('#eintragen .mondknopf .wort',l=>l.map(e=>e.textContent));

/* Seit Paket 22: Die Begrüßung ist eine Story mit mehreren Absätzen. */
const durchStory=async s=>{await s.waitForSelector('.onboarding[data-schritt]');for(let i=0;i<12&&await s.evaluate(()=>document.querySelector('.onboarding')?.dataset.schritt==='willkommen');i++)await s.click('[data-weiter]',{timeout:20000})};   // im letzten Absatz ruhen die Knöpfe gut 12 Sekunden (v103)

/* ---------- 1. Onboarding: Welt wählen, dann Stimmung ---------- */
{
  const {k,s}=await neu();
  await s.goto(basis);await s.waitForSelector('.onboarding[data-schritt]');
  await durchStory(s);
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Wähle deine Welt');
  await s.click('.onboarding .weltkachel[data-welt=fantasy]');await s.click('[data-weltja]');
  await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Stimmung');
  pruefe((await s.textContent('.onboarding .smvorschlag p')).includes('Das Zauberland'),'Oben steht, was zur Welt passt');
  pruefe((await gedrueckt(s,'.onboarding .smreihe')).join()==='stern,fantasy','Vorgewählt sind Zeichen und Wörter der Welt');
  pruefe(await s.$$eval('.onboarding .smreihe',l=>l.length)===10,'Fünf Zeichenreihen und fünf Wortreihen');
  if(BILD)await s.screenshot({path:BILD+'/1-onboarding.png'});
  await s.click('.onboarding .smreihe[data-zeichen=gesicht]');
  pruefe((await gedrueckt(s,'.onboarding .smreihe')).join()==='gesicht,fantasy','Zeichen gemischt, Wörter bleiben');
  pruefe(await s.$$eval('.onboarding .smvorschau svg',l=>l.every(e=>e.dataset.reihe==='gesicht')),'Die Vorschau zeigt die Gesichter');
  pruefe(await s.$('.onboarding [data-vorschlag]')!==null,'Nach dem Mischen lässt sich der Vorschlag wieder übernehmen');
  const tasten=await s.$$eval('.onboarding .smreihe',l=>l.map(e=>e.getBoundingClientRect().height));
  pruefe(tasten.every(h=>h>=44),'Jede Reihe ist mindestens 44 px hoch');
  if(BILD)await s.screenshot({path:BILD+'/2-gemischt.png',fullPage:true});
  await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding')?.dataset.schritt==='ziele');
  await s.fill('.obname','Lesen');await s.click('[data-hinzu]');await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding')?.dataset.schritt==='fertig');
  pruefe(JSON.stringify((await stand(s)).stimmungsSet)==='{"zeichen":"gesicht","woerter":"fantasy"}','Die Wahl steht im Stand');
  await s.click('[data-weiter]');await s.waitForSelector('.onboarding',{state:'detached'});
  await s.evaluate(()=>{location.hash='#eintragen'});await s.waitForTimeout(400);
  pruefe((await woerterEintragen(s)).join()==='trüb,neblig,klar,funkelnd,strahlend','Eintragen zeigt die Wörter des Sets');
  pruefe(await s.$$eval('#eintragen .mondknopf svg',l=>l.length===5&&l.every(e=>e.dataset.reihe==='gesicht')),'Eintragen zeigt die gewählten Zeichen');
  if(BILD)await s.screenshot({path:BILD+'/3-eintragen.png'});
  await k.close();
}

/* ---------- 2. Fach "Stimmung" im Rückblick, Raster und Mosaik ---------- */
{
  const {k,s}=await neu(390,844,true);
  await s.goto(basis+'#rueckblick');await s.waitForSelector('.fach-stimmung');
  await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),{neuerEintrag}=await import('./src/data/modell.js'),{logischerTag}=await import('./src/growth/tag.js');
    const e=neuerEintrag(logischerTag());e.stimmung=1;e.gedanke='Test';await sp.speichereEintrag(e)});
  await s.reload();await s.waitForSelector('.fach-stimmung');await s.waitForTimeout(300);
  pruefe((await s.textContent('.fach-stimmung .fachhinweis'))==='Die Lichtung','Ohne Wahl gilt das Set der Welt');
  pruefe(await s.$$eval('.mzelle svg.mond',l=>l.length===1&&!l[0].dataset.reihe),'Ohne Wahl zeigt das Mosaik den Mond wie bisher');
  await s.click('.fach-stimmung summary');
  await s.click('.fach-stimmung .smreihe[data-zeichen=welle]');await s.waitForTimeout(300);
  pruefe(JSON.stringify((await stand(s)).stimmungsSet)==='{"zeichen":"welle","woerter":"standard"}','Ein Tipp speichert sofort');
  pruefe((await s.textContent('.fach-stimmung .fachhinweis'))==='Zeichen: Das Meer, Wörter: Die Lichtung','Der Hinweis nennt die Mischung');
  pruefe(await s.$$eval('.mzelle svg.mond',l=>l.length===1&&l[0].dataset.reihe==='welle'),'Das Mosaik zeigt die neuen Zeichen');
  pruefe(await s.$$eval('.mondzelle svg.mond',l=>l.some(e=>e.dataset.reihe==='welle')),'Das Wochenraster zeigt die neuen Zeichen');
  if(BILD)await s.screenshot({path:BILD+'/4-fach.png',fullPage:true});
  await s.click('.fach-stimmung [data-vorschlag]');await s.waitForTimeout(300);
  pruefe(JSON.stringify((await stand(s)).stimmungsSet)==='{"zeichen":"mond","woerter":"standard"}','Übernehmen setzt den Vorschlag der Welt');
  await k.close();
}

/* ---------- 3. Lange Wörter auf schmalen Bildschirmen ---------- */
for(const breite of [320,360,390]){
  const {k,s}=await neu(breite,700,true);
  await s.goto(basis+'#eintragen');await s.waitForSelector('#eintragen .mondknopf .wort');
  const passt=await s.$$eval('#eintragen .mondknopf',l=>{const r=l.map(b=>b.getBoundingClientRect());const breiten=r.map(x=>Math.round(x.width));
    const raus=l.some(b=>{const w=b.querySelector('.wort');return w.scrollWidth>b.clientWidth+10});return {gleich:new Set(breiten).size===1,raus,breiten}});
  pruefe(passt.gleich,`${breite} px: alle fünf Knöpfe gleich breit (${passt.breiten.join(', ')})`);
  pruefe(!passt.raus,`${breite} px: kein Wort ragt über den Knopf`);
  await k.close();
}

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'Alles grün');
process.exit(fehler?1:0);
