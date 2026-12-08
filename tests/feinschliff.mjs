/* Browser-Test für Paket 10b: Datum mittig, Tageszeit-Zeichen, Versionsprüfung, keine Werkstatt.
   Aufruf: node tests/feinschliff.mjs   (Playwright global installiert, NODE_PATH wie bei browser.mjs) */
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
const kontext=await browser.newContext({viewport:{width:390,height:844}});
await kontext.addInitScript(()=>localStorage.setItem('lichtung-ohne-onboarding','1'));
const seite=await kontext.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
await seite.goto(basis+'?werkstatt#ort');
await seite.waitForSelector('#ort[data-bereit]');

const k=await seite.locator('#ort .date').boundingBox();
pruefe(Math.abs(k.x+k.width/2-195)<=2,`Datum mittig (Mitte bei ${(k.x+k.width/2).toFixed(1)} von 195)`);
const g=await seite.locator('#ort .date .glyph').boundingBox();
pruefe(g.width>=32&&g.x<k.x+k.width/2,'Tageszeit-Zeichen steht links neben dem Datum, mindestens 32 px');
pruefe(await seite.locator('#ort .messung').count()===0,'Ohne Merker keine Werkstatt, auch mit ?werkstatt in der Adresse');
pruefe(await seite.locator('#ort [data-zeit]').count()===0,'Kein Zeit-Fach');

/* Zeichen unterscheiden sich */
const bilder=await seite.evaluate(async()=>{const {himmelsZeichen}=await import('./src/sprites/himmel.js');
  return ['morgen','tag','abend','nacht'].map(t=>himmelsZeichen(t,.5).toDataURL())});
pruefe(new Set(bilder).size===4,'Vier Tageszeit-Zeichen sind verschieden');

/* Versionsprüfung: erst mit aktivem Service Worker */
await seite.evaluate(()=>navigator.serviceWorker.ready);
await seite.reload();
await seite.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:10000});
await seite.goto(basis+'#rueckblick');
await seite.click('#rueckblick .fach-sichern summary');
const hinweis=seite.locator('#rueckblick [data-version]');
await seite.waitForFunction(()=>/Version v\d+/.test(document.querySelector('#rueckblick [data-version]').textContent),null,{timeout:5000});
pruefe(true,'Versionsnummer steht im Fach: '+await hinweis.textContent());
await seite.click('#rueckblick [data-tun="version"]');
await seite.waitForFunction(()=>/aktuelle Version/.test(document.querySelector('#rueckblick .fach-sichern .meldung').textContent),null,{timeout:15000});
pruefe(true,'Meldung: '+await seite.locator('#rueckblick .fach-sichern .meldung').textContent());

/* Offline: ruhige Meldung statt Fehler */
await kontext.setOffline(true);
await seite.click('#rueckblick [data-tun="version"]');
await seite.waitForFunction(()=>/keine Verbindung/.test(document.querySelector('#rueckblick .fach-sichern .meldung').textContent),null,{timeout:15000});
pruefe(true,'Offline: '+await seite.locator('#rueckblick .fach-sichern .meldung').textContent());

/* Namen von Zielen: nie mehr als zwei Zeilen, kein Umbruch mitten im Wort */
for(const breite of [390,320]){
  const k3=await browser.newContext({viewport:{width:breite,height:844}});
  await k3.addInitScript(()=>localStorage.setItem('lichtung-ohne-onboarding','1'));
  const p3=await k3.newPage();
  p3.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
  await p3.goto(basis+'#eintragen');await p3.waitForSelector('#eintragen .chip');
  await p3.evaluate(async()=>{const m=await import('./src/data/speicher.js');const st=await m.ladeStand();
    const namen=['Frühstück vorbereiten','Gemüsebeet umgraben und danach gießen','Spazierengehen im Wald am Morgen','Donaudampfschifffahrtskapitänsmütze üben','Bad putzen'];
    await m.speichereAktivitaeten(namen.map((n,i)=>({id:'t'+i,name:n,bereich:'aktivitaet',aktiv:true,symbol:i%2?'yoga':'gitarre'})))});
  await p3.reload();await p3.waitForSelector('#eintragen .chip');await p3.goto(basis+'#eintragen');await p3.waitForSelector('#eintragen .chip');
  await p3.waitForTimeout(400);
  const messe=()=>p3.evaluate(()=>[...document.querySelectorAll('.passe')].filter(e=>e.offsetParent).map(e=>{const cs=getComputedStyle(e),px=parseFloat(cs.fontSize),lh=(parseFloat(cs.lineHeight)||px*1.2);
    const gk=e.classList.contains('gekuerzt');const zeilen=Math.round(e.getBoundingClientRect().height/lh*10)/10;
    return {text:e.textContent,zeilen,schrift:px,breit:!gk&&e.scrollWidth>e.clientWidth+1,gekuerzt:gk,lh}}));
  let m=await messe();
  pruefe(m.length>=5,`Eintragen ${breite}px: ${m.length} Namen gemessen`);
  for(const x of m)pruefe(x.zeilen<=2.05&&!x.breit,`Eintragen ${breite}px: "${x.text.slice(0,24)}" ${x.zeilen} Zeile(n), Schrift ${x.schrift}px${x.gekuerzt?' (gekürzt)':''}`);
  await p3.goto(basis+'#rueckblick');await p3.waitForSelector('#rueckblick .raster .name');await p3.waitForTimeout(400);
  m=await messe();
  for(const x of m)pruefe(x.zeilen<=2.05&&!x.breit,`Rückblick ${breite}px: "${x.text.slice(0,24)}" ${x.zeilen} Zeile(n), Schrift ${x.schrift}px${x.gekuerzt?' (gekürzt)':''}`);
  await p3.click('#rueckblick .fach-ziele summary');await p3.waitForTimeout(400);
  m=await messe();
  for(const x of m)pruefe(x.zeilen<=2.05&&!x.breit,`Liste ${breite}px: "${x.text.slice(0,24)}" ${x.zeilen} Zeile(n), Schrift ${x.schrift}px${x.gekuerzt?' (gekürzt)':''}`);
  await k3.close();
}

/* Ziele später hinzufügen: Plus im Ziele-Fach, dieselben drei Wege wie im Onboarding */
{
  const k4=await browser.newContext({viewport:{width:390,height:844}});
  await k4.addInitScript(()=>localStorage.setItem('lichtung-ohne-onboarding','1'));
  const p4=await k4.newPage();
  p4.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
  await p4.goto(basis+'#rueckblick');await p4.waitForSelector('#rueckblick .raster');
  await p4.click('#rueckblick .fach-ziele summary');
  const vorher=await p4.locator('#rueckblick .aktzeile').count();
  await p4.click('[data-neu]');
  await p4.waitForSelector('.zielfenster .obname');
  pruefe(await p4.locator('.zielfenster .weg').count()===3,'Fenster hat die drei Wege');
  await p4.fill('.zielfenster .obname','Tanzen');
  await p4.selectOption('.zielfenster .obwoche','2');
  await p4.click('.zielfenster [data-hinzu]');
  await p4.waitForSelector('.zielfenster .zfneu li');
  pruefe(/Tanzen/.test(await p4.textContent('.zielfenster .zfneu')),'Von Hand: Ziel erscheint unter "Gerade hinzugefügt"');
  await p4.fill('.zielfenster .obname','tanzen');
  await p4.click('.zielfenster [data-hinzu]');
  pruefe(/schon in der Liste/.test(await p4.textContent('.zielfenster .obmeldung')),'Doppelter Name wird abgewiesen');
  await p4.fill('.zielfenster .obname','Gemüsebeet umgraben und danach gießen');
  pruefe(await p4.isVisible('.zielfenster .kuerzhilfe')&&await p4.isVisible('.zielfenster [data-kuerzen]'),'Langer Name: Kürzen-Hilfe erscheint');
  await p4.click('.zielfenster [data-kuerzen]');
  pruefe(await p4.inputValue('.zielfenster .obname')==='Gemüsebeet umgraben','Kürzen: "Gemüsebeet umgraben"');
  pruefe(await p4.isHidden('.zielfenster .kuerzhilfe'),'Danach ist die Hilfe wieder weg');
  await p4.fill('.zielfenster .obname','');
  await p4.click('.zielfenster .weg[data-weg=text]');
  await p4.fill('.zielfenster textarea','{"app":"lichtung","art":"ziele","formatVersion":1,"aktivitaeten":[{"name":"Singen"},{"name":"Schwimmen","proWoche":1}]}');
  await p4.click('.zielfenster .textweg .primary');
  await p4.waitForFunction(()=>document.querySelectorAll('.zielfenster .zfneu li').length===3);
  pruefe(true,'Text einfügen: zwei weitere Ziele');
  await p4.click('.zielfenster .weg[data-weg=prompt]');
  pruefe(await p4.locator('.zielfenster [data-prompt]').count()===1,'Prompt-Weg ist da');
  await p4.click('.zielfenster .swzu');
  pruefe(await p4.locator('.zielfenster').count()===0,'Fertig schließt das Fenster');
  await p4.waitForFunction(n=>document.querySelectorAll('#rueckblick .aktzeile').length===n+3,vorher);
  pruefe(true,'Liste im Fach zeigt die drei neuen Ziele');
  const s4=await p4.evaluate(async()=>{const st=await (await import('./src/data/speicher.js')).ladeStand();return st.aktivitaeten.filter(a=>a.aktiv).map(a=>[a.name,a.proWoche??null,a.symbol??null])});
  pruefe(s4.some(x=>x[0]==='Tanzen'&&x[1]===2),'Gespeichert: Tanzen mit 2 pro Woche ('+JSON.stringify(s4.find(x=>x[0]==='Tanzen'))+')');
  pruefe(s4.length===vorher+3,'Die alten Ziele sind alle noch aktiv');
  await k4.close();
}

/* Vorschau-Weg: data-werkstatt am <html> zeigt die Werkstatt, auch ohne Merker */
const k2=await browser.newContext({viewport:{width:390,height:844}});
await k2.addInitScript(()=>localStorage.setItem('lichtung-ohne-onboarding','1'));
await k2.route(basis,async r=>{const t=await (await r.fetch()).text();await r.fulfill({contentType:'text/html',body:t.replace('<html lang="de">','<html lang="de" data-werkstatt>')})});
const w=await k2.newPage();
await w.goto(basis+'#rueckblick');await w.waitForSelector('#rueckblick .raster');
await w.click('#rueckblick .fach-sichern summary');
pruefe(await w.locator('#rueckblick [data-tun="beispiel"]').count()===1,'Vorschau mit data-werkstatt: Beispieldaten-Knopf da');

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');process.exit(fehler?1:0);
