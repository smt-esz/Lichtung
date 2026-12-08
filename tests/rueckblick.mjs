/* Browser-Test für Paket 7: Rückblick mit festen Testdaten (tests/testdaten-rueckblick.mjs).
   Aufruf: NODE_PATH=$(npm root -g) node tests/rueckblick.mjs   (Bild: BILD=/pfad.png) */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');

const wurzel=new URL('..',import.meta.url).pathname;
const typen={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(q,a)=>{
  const p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');
  try{const d=await readFile(join(wurzel,p.endsWith('/')?p+'index.html':p));a.writeHead(200,{'content-type':typen[extname(p)]||'text/html'});a.end(d)}
  catch{a.writeHead(404);a.end()}
}).listen(0);
const basis=`http://localhost:${server.address().port}/Lichtung/`;
let fehler=0;
const pruefe=(ok,text)=>{console.log((ok?'ok   ':'FEHL ')+text);if(!ok)fehler++};

const browser=await chromium.launch();
const kontext=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await kontext.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const seite=await kontext.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
seite.on('console',m=>{if(m.type()==='error'){console.log('Konsole:',m.text());fehler++}});
/* Dienstag 8.12.2026, 10:00: die Woche davor (30.11. bis 6.12.) liegt über den Monatswechsel */
await seite.clock.install({time:new Date(2026,11,8,10,0)});
await seite.goto(basis+'#rueckblick');
await seite.evaluate(async()=>{
  const {testStand}=await import('./tests/testdaten-rueckblick.mjs');
  const {ersetzeStand}=await import('./src/data/speicher.js');
  await ersetzeStand(testStand());
});
await seite.reload();
await seite.waitForSelector('#rueckblick .raster .punkt');
const t=s=>seite.textContent(s);
/* Raster lesen: pro Aktivität die sieben Punkte als Zeichenkette, # = leuchtet */
const raster=()=>seite.$$eval('#rueckblick .raster .name:not(.stimmungsname)',ns=>ns.map(n=>{
  const zeile=[];let e=n.nextElementSibling;
  while(e&&e.classList.contains('punktzelle')){zeile.push(e.querySelector('.punkt').classList.contains('an')?'#':'.');e=e.nextElementSibling}
  return n.querySelector('.text').textContent+' '+zeile.join('')+' '+e.textContent}));
const monde=()=>seite.$$eval('#rueckblick .mondzelle',z=>z.map(c=>c.querySelector('.mond')?'M':'.').join(''));

/* laufende Woche, Di 8.12. */
pruefe(await t('#rueckblick h2')==='Diese Woche','Titel: Diese Woche');
pruefe(await t('#rueckblick .sub')==='7. bis 13. Dezember','Spanne: '+await t('#rueckblick .sub'));
pruefe(await seite.isDisabled('[data-w="1"]'),'Vorwärts gesperrt in der laufenden Woche');
pruefe(await seite.isHidden('[data-diese]'),'"Zu dieser Woche" versteckt');
let r=await raster();
pruefe(r.length===7,'Sieben Zeilen (alle aktiven Aktivitäten, auch ohne Eintrag)');
pruefe(r[2]==='Radfahren .#..... 1×','Radfahren leuchtet am Dienstag (zweiter Tag der Woche): '+r[2]);
pruefe(await monde()==='.M.....','Mond nur am Di 8.12.: '+await monde());
pruefe(await seite.locator('#rueckblick .raster div.zelle.zukunft').count()>0,'Tage nach heute sind gedimmt und nicht antippbar');

/* eine Woche zurück: Monatswechsel */
await seite.click('[data-w="-1"]');
pruefe(await t('#rueckblick h2')==='Letzte Woche','Titel: Letzte Woche');
pruefe(await t('#rueckblick .sub')==='30. November bis 6. Dezember','Spanne über den Monatswechsel: '+await t('#rueckblick .sub'));
r=await raster();
pruefe(JSON.stringify(r)===JSON.stringify(['Gitarre #..#... 2×','Yoga #..#... 2×','Radfahren ....... ','Lesen .#..... 1×','Putzen ....... ','Bad putzen ....... ','Frühstück vorbereiten ...#... 1×','Schwimmen .#..... 1×']),'Raster der Woche: '+r.join(' | '));
pruefe(await monde()==='M..M...','Monde am Mo und Do: '+await monde());
pruefe(await seite.locator('#rueckblick .raster .punkt.an').count()===7,'Sieben leuchtende Punkte, keine Balken');

/* weiter zurück bis zum ältesten Eintrag (Sa 28.11. liegt in der Woche ab 23.11.), dann Stopp */
await seite.click('[data-w="-1"]');
pruefe(await t('#rueckblick h2')==='Woche vom 23. November','Titel: '+await t('#rueckblick h2'));
pruefe((await raster()).includes('Lesen .....#. 1×'),'Woche davor: Lesen am Samstag');
pruefe(await seite.isDisabled('[data-w="-1"]'),'Weiter zurück als der älteste Eintrag geht nicht');
await seite.click('[data-w="1"]');

/* Logbuch */
const log=await seite.$$eval('#rueckblick .logzeile',z=>z.map(e=>({datum:e.dataset.log,text:e.querySelector('.logdatum').textContent,gedanke:e.querySelector('.loggedanke')?.textContent||'',symbole:e.querySelectorAll('.symbol').length})));
pruefe(log.map(l=>l.datum).join()==='2026-12-08,2026-12-06,2026-12-03,2026-12-01,2026-11-30,2026-11-28','Logbuch neueste zuerst, leerer Tag fehlt: '+log.map(l=>l.datum).join(' '));
pruefe(log[0].text==='Dienstag, 8. Dezember','Datum im Logbuch: '+log[0].text);
pruefe(log[2].symbole===3&&log[2].gedanke==='Hell.','Do 3.12.: drei Symbole, Gedanke');
pruefe(log[5].gedanke.endsWith('…')&&log[5].gedanke.length<=91,'Langer Gedanke gekürzt');
pruefe(await seite.isHidden('#rueckblick .mehr'),'Kein "Ältere zeigen" bei wenigen Einträgen');

/* Tag antippen: Fenster klappt auf, Gedanke ändern, wird gespeichert */
pruefe(await seite.isHidden('#rueckblick .tagfenster'),'Ohne Auswahl ist kein Tagesfenster offen');
await seite.click('#rueckblick .kopfzelle[data-tag="2026-12-03"]');
pruefe(await seite.isVisible('#rueckblick .tagfenster'),'Tagesfenster offen');
pruefe(/Donnerstag, 3\. Dezember/.test(await t('#rueckblick .tfdatum')),'Fenster zeigt den Donnerstag: '+await t('#rueckblick .tfdatum'));
pruefe((await seite.$$eval('#rueckblick .tfliste li',l=>l.map(x=>x.querySelector('span').textContent))).join()==='Gitarre,Yoga,Frühstück vorbereiten','Aktivitäten im Fenster');
pruefe(await seite.inputValue('#rueckblick .tagfenster textarea')==='Hell.','Gedanke im Fenster: Hell.');
pruefe(await seite.locator('#rueckblick .zelle.gewaehlt').count()>0,'Gewählte Spalte ist markiert');
await seite.fill('#rueckblick .tagfenster textarea','Hell. Und abends noch lange am Fenster gesessen.');
await seite.click('#rueckblick h2');                     // Fokus weg, speichert
await seite.waitForTimeout(150);
let gesp=await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-03']);
pruefe(gesp.gedanke==='Hell. Und abends noch lange am Fenster gesessen.'&&gesp.erledigt.length===3&&gesp.stimmung===4,'Gedanke gespeichert, Rest des Eintrags unverändert');
pruefe((await seite.$$eval('#rueckblick .logzeile[data-log="2026-12-03"] .loggedanke',l=>l.map(x=>x.textContent))).join().startsWith('Hell. Und abends'),'Neuer Gedanke steht im Logbuch');
/* Nachtrag an einem Tag ohne Eintrag legt ihn an */
await seite.click('#rueckblick .kopfzelle[data-tag="2026-12-02"]');
pruefe(await seite.inputValue('#rueckblick .tagfenster textarea')==='','Mi 2.12. hat noch keinen Gedanken');
pruefe(await seite.isHidden('#rueckblick .tfliste'),'Keine Aktivitätenliste ohne Aktivitäten');
await seite.fill('#rueckblick .tagfenster textarea','Spät eingefallen: Spaziergang im Regen.');
await seite.click('#rueckblick h2');await seite.waitForTimeout(150);
gesp=await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-02']);
pruefe(gesp&&gesp.gedanke==='Spät eingefallen: Spaziergang im Regen.'&&gesp.erledigt.length===0&&gesp.stimmung==null,'Nachtrag legt den Eintrag an');
/* nochmal antippen schließt */
await seite.click('#rueckblick .kopfzelle[data-tag="2026-12-02"]');
pruefe(await seite.isHidden('#rueckblick .tagfenster'),'Nochmal antippen schließt das Fenster');
/* Ein leeres Fenster legt nichts an */
await seite.click('#rueckblick .kopfzelle[data-tag="2026-12-04"]');
await seite.click('#rueckblick h2');await seite.waitForTimeout(100);
pruefe(!(await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-04'])),'Ohne Text wird kein Eintrag angelegt');

/* Logbuch: Antippen öffnet den Tag im Raster, von dort geht es nach Eintragen */
await seite.click('#rueckblick .logzeile[data-log="2026-12-03"]');
pruefe(await seite.isVisible('#rueckblick .tagfenster')&&/Donnerstag, 3\. Dezember/.test(await t('#rueckblick .tfdatum')),'Logbuch öffnet den Tag im Fenster');
await seite.click('#rueckblick [data-oeffne]');
await seite.waitForSelector('#eintragen:not([hidden]) .chip');
await seite.waitForFunction(()=>/3\. Dezember/.test(document.querySelector('#eintragen h2').textContent));
pruefe(/3\. Dezember/.test(await t('#eintragen h2')),'Eintragen steht auf dem 3. Dezember: '+await t('#eintragen h2'));
pruefe(await t('.tagname')==='Vor 5 Tagen','Beschriftung: '+await t('.tagname'));
pruefe(await seite.getAttribute('#eintragen .chip[data-id="gitarre"]','aria-pressed')==='true','Gitarre ist dort schon angehakt');
await seite.click('#eintragen .chip[data-id="lesen"]');
await seite.waitForTimeout(100);
const gespeichert=await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-03'].erledigt);
pruefe(gespeichert.includes('lesen')&&gespeichert.includes('gitarre'),'Nachtrag fügt hinzu und lässt Bestehendes: '+gespeichert.join());
/* zurück: der Punkt leuchtet jetzt */
await seite.click('.tabs a[data-view="rueckblick"]');
await seite.waitForSelector('#rueckblick:not([hidden]) .raster .punkt');
pruefe((await raster()).includes('Lesen .#.#... 2×'),'Lesen leuchtet jetzt auch am Donnerstag: '+(await raster())[3]);

/* Fehler aus der Praxis: Beispieldaten laden, während die Rückblick-Ansicht offen ist, muss die Woche gleich füllen */
const k2=await browser.newContext({viewport:{width:390,height:844}});
await k2.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const w2=await k2.newPage();
w2.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
await w2.clock.install({time:new Date(2026,11,13,10,0)});   // Sonntag: die Woche hat Beispieldaten
await w2.goto(basis+'?werkstatt#rueckblick');
await w2.waitForSelector('#rueckblick .raster .punkt');
pruefe(await w2.locator('#rueckblick .raster .punkt.an').count()===0,'Frische App: kein Punkt leuchtet');
await w2.click('#rueckblick .fach-sichern summary');
await w2.click('[data-tun="beispiel"]');
await w2.waitForFunction(()=>document.querySelectorAll('#rueckblick .raster .punkt.an').length>0,null,{timeout:5000});
pruefe(true,'Nach "Beispieldaten anlegen" leuchten Punkte, ohne Wechsel der Ansicht: '+await w2.locator('#rueckblick .raster .punkt.an').count());
pruefe(await w2.locator('#rueckblick .logzeile').count()>0,'Und das Logbuch ist gefüllt');
await k2.close();

/* Sichern: eingeklappt, Hinweis in der Kopfzeile, Knöpfe nach dem Aufklappen */
await seite.evaluate(()=>{const v=document.querySelector('#rueckblick');v.scrollTop=v.scrollHeight});
pruefe(await seite.isHidden('#rueckblick .fach-sichern [data-tun="export"]'),'Sichern: Knöpfe eingeklappt');
pruefe(/Noch keine Sicherung/.test(await t('#rueckblick .fach-sichern .fachhinweis')),'Hinweis in der Kopfzeile: '+await t('#rueckblick .fach-sichern .fachhinweis'));
await seite.click('#rueckblick .fach-sichern summary');
pruefe(await seite.isVisible('#rueckblick .fach-sichern [data-tun="export"]'),'Sichern: Knöpfe nach dem Aufklappen');
await seite.evaluate(()=>{const v=document.querySelector('#rueckblick');v.scrollTop=v.scrollHeight});

await seite.screenshot({path:process.env.BILD||'/tmp/lichtung-rueckblick.png'});
await seite.screenshot({path:(process.env.BILD||'/tmp/lichtung-rueckblick.png').replace('.png','-voll.png'),fullPage:false});
await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles grün');
process.exit(fehler?1:0);
