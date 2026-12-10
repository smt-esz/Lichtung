/* Browser-Test für Paket 11a: Weltwahl im Onboarding, Farben und Stimmungswörter pro Welt.
   Aufruf: NODE_PATH=$(npm root -g) node tests/welten.mjs */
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
const neu=async(optionen={})=>{
  const k=await browser.newContext({viewport:{width:390,height:844},...optionen});
  const s=await k.newPage();
  s.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
  return {k,s};
};
const meta=s=>s.evaluate(async()=>(await import('./src/data/speicher.js')).ladeMeta());
const stand=s=>s.evaluate(async()=>JSON.parse(JSON.stringify(await (await import('./src/data/speicher.js')).ladeStand())));
const aktiv=async s=>(await stand(s)).aktivitaeten.filter(a=>a.aktiv);
const acc=s=>s.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--acc').trim());

/* Seit Paket 22: Willkommen, Welt, Stimmung, Vorhaben, Fertig. Bis zur Weltwahl laufen. */
const BEGRUESSUNG='Herzlich willkommen in der Lichtung';
/* Seit Paket 22: Die Begrüßung ist eine Story mit mehreren Absätzen. Durchblättern bis zum nächsten Schritt. */
const durchStory=async s=>{await s.waitForSelector('.onboarding[data-schritt]');for(let i=0;i<12&&await s.evaluate(()=>document.querySelector('.onboarding')?.dataset.schritt==='willkommen');i++)await s.click('[data-weiter]',{timeout:20000})};   // im letzten Absatz ruhen die Knöpfe gut 12 Sekunden (v103)

const zurWelt=async s=>{
  await s.waitForFunction(t=>document.querySelector('.onboarding h2')?.textContent===t,BEGRUESSUNG);
  await durchStory(s);
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Wähle deine Welt');
};
/* Von der Welt aus: Stimmung, ein Vorhaben, Fertig, schließen */
const bisFertig=async(s,ziel='Lesen')=>{
  await s.click('[data-weiter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Stimmung');
  await s.click('[data-weiter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Vorhaben');
  await s.fill('.obname',ziel);await s.click('[data-hinzu]');
  await s.click('[data-weiter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Fertig');
  await s.click('[data-weiter]');
};
/* Kachel antippen, im Fenster "Diese Welt" */
const waehle=async(s,id)=>{await s.click(`.onboarding .weltkachel[data-weltwahl=${id}]`);await s.click(`.weltfenster [data-weltja=${id}]`);await s.waitForSelector('.weltfenster',{state:'detached'})};

/* ---------- 1. Ohne Werkstatt: alle vier Welten wählbar, die Wahl kommt nach den Zielen ---------- */
{
  const {k,s}=await neu();
  await s.goto(basis);
  await s.waitForSelector('.onboarding[data-schritt]');
  pruefe((await s.textContent('.onboarding h2'))===BEGRUESSUNG,'Das Onboarding beginnt mit der Begrüßung, nicht mit der Welt');
  await zurWelt(s);
  pruefe(await s.locator('.onboarding .weltkachel').count()===4,'Vier Kacheln: Standard, Fantasy, Urzeit und Meer');
  pruefe(await acc(s)==='#b8d6a6','Standardfarbe Salbei (Paket 15)');
  await k.close();
}

/* ---------- 2. Werkstatt: Weltwahl nach den Zielen, Fenster, Speichern ---------- */
{
  const {k,s}=await neu();
  await k.addInitScript(()=>localStorage.setItem('lichtung-werkstatt','1'));
  await s.goto(basis+'?werkstatt');
  await s.waitForSelector('.onboarding[data-schritt]');
  await zurWelt(s);
  pruefe(await s.locator('.onboarding .weltkachel').count()===4,'Vier Welten zur Wahl');
  pruefe(await s.getAttribute('.onboarding .weltkachel[data-weltwahl=standard]','aria-pressed')==='true','Die Standardwelt ist vorgewählt');
  const kartenFarbe=await s.evaluate(()=>getComputedStyle(document.querySelector('.onboarding .weltkachel[data-weltwahl=fantasy] .kachelname')).color);
  pruefe(kartenFarbe==='rgb(240, 212, 140)','Die Fantasy-Kachel zeigt sich in ihren eigenen Farben');
  await s.click('.onboarding .weltkachel[data-weltwahl=fantasy]');
  await s.waitForSelector('.weltfenster');
  const fenster=await s.textContent('.weltfenster');
  pruefe(/Elfenhain/.test(fenster)&&/funkelnd/.test(fenster),'Das Fenster nennt Gebiete und Stimmungswörter');
  await s.keyboard.press('Escape');await s.waitForSelector('.weltfenster',{state:'detached'});
  pruefe(await s.getAttribute('.onboarding .weltkachel[data-weltwahl=standard]','aria-pressed')==='true','Schließen ohne Wahl ändert nichts');
  await waehle(s,'fantasy');
  pruefe(await s.getAttribute('.onboarding .weltkachel[data-weltwahl=fantasy]','aria-pressed')==='true','"Diese Welt" wählt die Fantasy-Welt');
  pruefe(await s.getAttribute('html','data-welt')==='fantasy'&&await acc(s)==='#f0d48c','Die ganze Einrichtung färbt sich gleich um');
  pruefe(await s.getAttribute('meta[name="theme-color"]','content')==='#15121f','Auch die Leiste des Browsers bekommt den Grund der Welt (v110)');
  pruefe((await stand(s)).wachstum.welt===undefined,'Gespeichert wird erst beim Weiter');
  await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Stimmung');
  pruefe(await s.getAttribute('html','data-welt')==='fantasy'&&await acc(s)==='#f0d48c','Die Stimmung erscheint schon in den Farben der gewählten Welt (v106)');
  await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Vorhaben');
  pruefe(await s.evaluate(()=>document.documentElement.dataset.welt)==='fantasy','Auch die Vorhaben stehen in den Farben der gewählten Welt');
  const w=(await stand(s)).wachstum;
  pruefe(w.welt==='fantasy'&&w.regelVersion===1,'Nach Weiter: Welt fantasy, Regel 1 gespeichert');
  await s.click('[data-zurueck]');await s.click('[data-zurueck]');
  pruefe((await s.textContent('.onboarding h2'))==='Wähle deine Welt'&&await s.getAttribute('.onboarding .weltkachel[data-weltwahl=fantasy]','aria-pressed')==='true','Zurück zeigt die Wahl wieder');
  await bisFertig(s);
  await s.waitForSelector('.onboarding',{state:'detached'});
  pruefe(true,'Onboarding abgeschlossen');
  await s.waitForFunction(async()=>{const st=await (await import('./src/data/speicher.js')).ladeStand();return !!st.wachstum.start});
  const w2=(await stand(s)).wachstum;
  pruefe(w2.welt==='fantasy'&&Number.isInteger(w2.start?.x),'Die Fantasy-Welt hat einen eigenen Start bekommen und ist Fantasy geblieben');
  await s.goto(basis+'?werkstatt#eintragen');
  await s.waitForFunction(()=>document.querySelector('.mondknopf .wort')?.textContent==='trüb');
  const woerter=await s.$$eval('.mondknopf .wort',l=>l.map(x=>x.textContent));
  pruefe(woerter.join(',')==='trüb,neblig,klar,funkelnd,strahlend','Eintragen zeigt die Stimmungswörter der Welt');
  pruefe(await s.getAttribute('html','data-welt')==='fantasy','Nach dem Neuladen gilt die Welt weiter');
  await s.click('.mondknopf[data-stimmung="3"]');
  await s.waitForFunction(async()=>{const st=await (await import('./src/data/speicher.js')).ladeStand();return Object.values(st.eintraege).some(e=>e.stimmung===3)});
  pruefe(true,'Die Stimmung bleibt eine Zahl (3)');
  await s.goto(basis+'?werkstatt#ort');
  await s.waitForSelector('#ort[data-bereit="1"],[data-bereit="1"]');
  pruefe(true,'Die Karte der Fantasy-Welt lädt ohne Fehler');
  /* Sicherung: Welt bleibt erhalten */
  const roh=await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),f=await import('./src/data/format.js');
    const text=f.sicherungAlsText(await sp.ladeStand());await sp.loescheAlles();const vorher=(await sp.ladeStand()).wachstum.welt??'standard';
    await sp.ersetzeStand(f.leseSicherung(text).stand);return {vorher,nachher:(await sp.ladeStand()).wachstum.welt,attr:document.documentElement.dataset.welt}});
  pruefe(roh.vorher==='standard'&&roh.nachher==='fantasy'&&roh.attr==='fantasy','Löschen ergibt Standard, Einspielen der Sicherung bringt die Fantasy-Welt zurück');
  await k.close();
}

/* ---------- 3. Werkstatt mit Einträgen: Onboarding erneut, keine Weltwahl ---------- */
{
  const {k,s}=await neu();
  await k.addInitScript(()=>{localStorage.setItem('lichtung-werkstatt','1');localStorage.setItem('lichtung-ohne-onboarding','1')});
  await s.goto(basis+'?werkstatt#rueckblick');
  await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),b=await import('./src/data/beispiel.js');await sp.ersetzeStand(b.beispielStand({tage:20}))});
  await s.evaluate(async()=>(await import('./src/views/onboarding.js')).oeffneOnboarding());
  await s.waitForSelector('.onboarding[data-schritt]');
  pruefe((await s.textContent('.onboarding h2'))===BEGRUESSUNG,'Mit Einträgen beginnt es mit der Begrüßung');
  const teile=[];
  let planet=false;
  for(let i=0;i<12&&await s.evaluate(()=>document.querySelector('.onboarding').dataset.schritt==='willkommen');i++){teile.push(await s.evaluate(()=>document.querySelector('.onboarding').dataset.teil));planet||=await s.locator('.obbild[data-mit-planet]').count()>0;await s.click('[data-weiter]')}
  pruefe(teile.length===6&&!planet,'Ohne Weltwahl wird die Lichtung am Ende nicht zum Planeten: '+teile.join());
  pruefe((await s.textContent('.onboarding h2'))==='Deine Stimmung','Nach der Begrüßung kommt gleich die Stimmung');
  await k.close();
}

/* ---------- 4. Seit Paket 13: die Urzeit wählen, eintragen, Karte laden ---------- */
{
  const {k,s}=await neu();
  const meldungen=[];s.on('pageerror',e=>meldungen.push(e.message));s.on('console',m=>{if(m.type()==='error')meldungen.push(m.text())});
  await s.goto(basis);
  await s.waitForSelector('.onboarding[data-schritt]');
  await zurWelt(s);
  await s.click('.onboarding .weltkachel[data-weltwahl=urzeit]');
  pruefe(/Feuerberge/.test(await s.textContent('.weltfenster')),'Die Urzeit-Karte nennt ihre Gebiete');
  await s.click('.weltfenster [data-weltja=urzeit]');
  pruefe(await s.getAttribute('html','data-welt')==='urzeit','Diese Welt färbt in die Urzeit um');
  await bisFertig(s,'Laufen');
  await s.waitForSelector('.onboarding',{state:'detached'});
  await s.waitForFunction(async()=>{const st=await (await import('./src/data/speicher.js')).ladeStand();return !!st.wachstum.start});
  pruefe((await stand(s)).wachstum.welt==='urzeit','Die Urzeit ist gespeichert und hat einen Start');
  await s.goto(basis+'#eintragen');
  await s.waitForFunction(()=>document.querySelector('.mondknopf .wort')?.textContent==='düster');
  const woerter=await s.$$eval('.mondknopf .wort',l=>l.map(x=>x.textContent));
  pruefe(woerter.join(',')==='düster,bewölkt,mild,sonnig,glühend','Eintragen zeigt die Stimmungswörter der Urzeit');
  await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),b=await import('./src/data/beispiel.js');
    const st=await sp.ladeStand(),bs=b.beispielStand({tage:200,saat:5});await sp.ersetzeStand({...bs,wachstum:{...bs.wachstum,welt:'urzeit',regelVersion:1}})});
  await s.goto(basis+'#ort');
  await s.waitForSelector('[data-bereit="1"]');await s.waitForTimeout(600);
  pruefe(meldungen.length===0,'Die Karte der Urzeit lädt mit 200 Tagen ohne Fehler'+(meldungen.length?': '+meldungen.join(' | '):''));
  if(process.env.BILD_ORDNER)await s.screenshot({path:process.env.BILD_ORDNER+'/urzeit-karte.png'});
  await k.close();
}

/* ---------- 5. Seit Paket 14: das Meer wählen, eintragen, Karte laden ---------- */
{
  const {k,s}=await neu();
  const meldungen=[];s.on('pageerror',e=>meldungen.push(e.message));s.on('console',m=>{if(m.type()==='error')meldungen.push(m.text())});
  await s.goto(basis);
  await s.waitForSelector('.onboarding[data-schritt]');
  await zurWelt(s);
  await s.click('.onboarding .weltkachel[data-weltwahl=meer]');
  pruefe(/Schiffswrack/.test(await s.textContent('.weltfenster')),'Die Meer-Karte nennt ihre Gebiete');
  await s.click('.weltfenster [data-weltja=meer]');
  pruefe(await s.getAttribute('html','data-welt')==='meer','Diese Welt färbt ins Meer um');
  await bisFertig(s,'Laufen');
  await s.waitForSelector('.onboarding',{state:'detached'});
  await s.waitForFunction(async()=>{const st=await (await import('./src/data/speicher.js')).ladeStand();return !!st.wachstum.start});
  pruefe((await stand(s)).wachstum.welt==='meer','Das Meer ist gespeichert und hat einen Start');
  await s.goto(basis+'#eintragen');
  await s.waitForFunction(()=>document.querySelector('.mondknopf .wort')?.textContent==='stürmisch');
  const woerter=await s.$$eval('.mondknopf .wort',l=>l.map(x=>x.textContent));
  pruefe(woerter.join(',')==='stürmisch,grau,ruhig,glitzernd,strahlend','Eintragen zeigt die Stimmungswörter des Meeres');
  await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js'),b=await import('./src/data/beispiel.js');
    const st=await sp.ladeStand(),bs=b.beispielStand({tage:200,saat:5});await sp.ersetzeStand({...bs,wachstum:{...bs.wachstum,welt:'meer',regelVersion:1}})});
  await s.goto(basis+'#ort');
  await s.waitForSelector('[data-bereit="1"]');await s.waitForTimeout(600);
  pruefe(meldungen.length===0,'Die Karte des Meeres lädt mit 200 Tagen ohne Fehler'+(meldungen.length?': '+meldungen.join(' | '):''));
  if(process.env.BILD_ORDNER)await s.screenshot({path:process.env.BILD_ORDNER+'/meer-karte.png'});
  await k.close();
}

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'Alles gut');
process.exit(fehler?1:0);
