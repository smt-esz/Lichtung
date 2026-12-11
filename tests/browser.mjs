/* Test im echten Browser (Chromium über Playwright): IndexedDB, Export, Löschen, Import, Oberfläche.
   Aufruf: node tests/browser.mjs   (startet selbst einen kleinen Server) */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
/* Playwright ist global installiert, nicht im Projekt. require findet es über den globalen Pfad. */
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
const kontext0=await browser.newContext({acceptDownloads:true});
await kontext0.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const seite=await kontext0.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
await seite.goto(basis+'?werkstatt#rueckblick');

/* 1. Rundlauf direkt über die Module */
const r=await seite.evaluate(async()=>{
  const sp=await import('./src/data/speicher.js');
  const fo=await import('./src/data/format.js');
  const {beispielStand}=await import('./src/data/beispiel.js');
  const {wendeZieleAn,leseZiele}=await import('./src/data/ziele.js');
  const art=await sp.speicherArt();
  const s=beispielStand({tage:120});
  s.aktivitaeten=wendeZieleAn(s.aktivitaeten,leseZiele('[{"name":"Yoga","proWoche":3},"Gitarre","Töpfern"]')).aktivitaeten;
  await sp.ersetzeStand(s);
  const vorher=await sp.ladeStand();
  const text=fo.sicherungAlsText(vorher);
  await sp.loescheAlles();
  const leer=await sp.ladeStand();
  await sp.ersetzeStand(fo.leseSicherung(text).stand);
  const nachher=await sp.ladeStand();
  const t0=performance.now();
  await sp.speichereEintrag({datum:'2026-12-09',stimmung:4,erledigt:['yoga'],gedanke:'Test'});
  const dauer=performance.now()-t0;
  return {art,gleich:JSON.stringify(vorher)===JSON.stringify(nachher),tage:Object.keys(vorher.eintraege).length,
    leerTage:Object.keys(leer.eintraege).length,leerAkt:leer.aktivitaeten.length,dauer,
    toepfern:nachher.aktivitaeten.find(a=>a.name==='Töpfern')?.id};
});
pruefe(r.art==='geraet','IndexedDB wird benutzt');
pruefe(r.leerTage===0&&r.leerAkt===7,'Löschen leert alles, danach gilt die Standardliste');
pruefe(r.gleich,`Export, Löschen, Import ergibt denselben Stand (${r.tage} Tage)`);
pruefe(r.toepfern==='toepfern','Neue Aktivität aus Zieldatei bekommt lesbare id');
pruefe(r.dauer<1000,`Ein Eintrag ist in ${r.dauer.toFixed(1)} ms gespeichert`);

/* 2. Stand übersteht Neuladen */
await seite.reload();
const nachReload=await seite.evaluate(async()=>Object.keys((await (await import('./src/data/speicher.js')).ladeStand()).eintraege).length);
pruefe(nachReload===r.tage+1,'Daten bleiben nach dem Neuladen');

/* 3. Über die Oberfläche: Sicherung erstellen (in Chromium ohne Teilen-Menü: Download) */
await seite.click('#rueckblick .fach-sichern summary');   // seit Paket 7 ist Sichern ein eingeklapptes Fach
await seite.waitForSelector('.sichern .hinweis:not(:empty)',{state:'attached'});
pruefe(/Noch keine Sicherung/.test(await seite.textContent('.fach-sichern .hinweis')),'Hinweis ohne Sicherung: '+await seite.textContent('.fach-sichern .hinweis'));
const [download]=await Promise.all([seite.waitForEvent('download'),seite.click('[data-tun=export]')]);
const pfad=await download.path();
const datei=await readFile(pfad,'utf8');
pruefe(download.suggestedFilename().startsWith('lichtung-sicherung-'),'Dateiname '+download.suggestedFilename());
await seite.waitForFunction(()=>/Zuletzt gesichert heute/.test(document.querySelector('.fach-sichern .hinweis').textContent));
pruefe(true,'Hinweis danach: '+await seite.textContent('.fach-sichern .hinweis'));

/* 4. Löschen und über die Oberfläche einspielen */
await seite.click('[data-tun=loeschen]');await seite.click('.fach-sichern .frage [data-a=ja]');
await seite.waitForFunction(()=>/^0 Tage/.test(document.querySelector('.stand').textContent));
const [wahl]=await Promise.all([seite.waitForEvent('filechooser'),seite.click('[data-tun=import]')]);
await wahl.setFiles({name:'s.json',mimeType:'application/json',buffer:Buffer.from(datei)});
await seite.waitForSelector('.einspielen .wfblatt');                 // seit v110: Fenster mit Zusammenfassung und Frage nach der Welt
console.log('      Zusammenfassung: '+[...await seite.$$eval('.einspielen .ezliste li',l=>l.map(x=>x.textContent))].join(' | '));
await seite.click('.einspielen [data-weg=ersetzen]');await seite.click('.einspielen .wfja');   // v112: erst der Weg "Alles ersetzen"
await seite.waitForFunction(()=>/Sicherung eingespielt/.test(document.querySelector('.fach-sichern .meldung').textContent));
const wieder=await seite.evaluate(async()=>JSON.stringify(await (await import('./src/data/speicher.js')).ladeStand()));
const ausDatei=await seite.evaluate(async t=>{const st=(await import('./src/data/format.js')).leseSicherung(t).stand;st.wachstum={...st.wachstum,geschenk:true};return JSON.stringify(st)},datei);
pruefe(wieder===ausDatei,'Über die Oberfläche: Export, Löschen, Import ergibt denselben Stand (seit v112 mit dem Haus)');

/* 5. Ziele einfügen über die Oberfläche */
await seite.click('#rueckblick .fach-ziele summary');await seite.click('[data-tun=ziele]');
await seite.fill('.fach-ziele .frage textarea','{"app":"lichtung","art":"ziele","formatVersion":1,"aktivitaeten":[{"name":"Gitarre"},{"name":"Spazieren gehen"}]}');
await seite.click('.fach-ziele .frage [data-a=ja]');
await seite.waitForSelector('.fach-ziele .frage:not([hidden])');
console.log('      Übersicht: '+await seite.textContent('.fach-ziele .frage p'));
await seite.click('.fach-ziele .frage [data-a=ja]');
await seite.waitForFunction(()=>/Vorhaben übernommen/.test(document.querySelector('.fach-ziele .meldung').textContent));
await seite.waitForFunction(()=>/· Spazieren gehen/.test(document.querySelector('.stand').textContent));
pruefe(/· Spazieren gehen/.test(await seite.textContent('.stand')),'Ziele übernommen');

/* 5b. Werkstatt zeigt das Wachstum als Text */
await seite.click('[data-tun=beispiel]');
await seite.waitForFunction(()=>/Baustellen:/.test(document.querySelector('.welt')?.textContent||''));
const welt=await seite.textContent('.welt');
pruefe(/Gebiete: (Lichtung|Flusslauf|Seeufer|Hügel|Küste|Schneeberge)/.test(welt)&&!/undefined|NaN/.test(welt),'Werkstatt zeigt das Wachstum ('+welt.split('\n')[1]+')');

/* 6. Falsche Datei wird ruhig abgelehnt */
const [w2]=await Promise.all([seite.waitForEvent('filechooser'),seite.click('[data-tun=import]')]);
await w2.setFiles({name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"hallo":1}')});
await seite.waitForFunction(()=>document.querySelector('.fach-sichern .meldung.fehler'));
pruefe(true,'Fehlermeldung: '+await seite.textContent('.fach-sichern .meldung'));

await seite.screenshot({path:process.env.BILD||'/tmp/lichtung-sichern.png',fullPage:true});
await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
