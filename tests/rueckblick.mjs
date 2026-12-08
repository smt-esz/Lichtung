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
await seite.waitForSelector('#rueckblick .tagzeile');
const t=s=>seite.textContent(s);
const zeilen=()=>seite.$$eval('#rueckblick .tagzeile',z=>z.map(e=>({zukunft:e.classList.contains('zukunft'),namen:[...e.querySelectorAll('.symbol')].map(s=>s.getAttribute('aria-label')),monde:e.querySelectorAll('.mond,.mondleer').length})));
const summen=()=>seite.$$eval('#rueckblick .aktzeile',z=>z.map(e=>e.querySelector('.name').textContent+' '+e.querySelector('.zahl').textContent));

/* laufende Woche, Di 8.12. */
pruefe(await t('#rueckblick h2')==='Diese Woche','Titel: Diese Woche');
pruefe(await t('#rueckblick .sub')==='7. bis 13. Dezember','Spanne: '+await t('#rueckblick .sub'));
pruefe(await seite.isDisabled('[data-w="1"]'),'Vorwärts gesperrt in der laufenden Woche');
pruefe(await seite.isHidden('[data-diese]'),'"Zu dieser Woche" versteckt');
let z=await zeilen();
pruefe(z.length===7,'Sieben Tage');
pruefe(JSON.stringify(z.map(x=>x.zukunft))==='[false,false,true,true,true,true,true]','Tage nach heute sind gedimmt');
pruefe(z[1].namen.join()==='Radfahren'&&z[1].monde===1,'Di 8.12.: Radfahren und Mond');

/* eine Woche zurück: Monatswechsel */
await seite.click('[data-w="-1"]');
pruefe(await t('#rueckblick h2')==='Letzte Woche','Titel: Letzte Woche');
pruefe(await t('#rueckblick .sub')==='30. November bis 6. Dezember','Spanne über den Monatswechsel: '+await t('#rueckblick .sub'));
z=await zeilen();
pruefe(z[0].namen.join()==='Gitarre,Yoga','Mo: Gitarre, Yoga (Reihenfolge der Liste)');
pruefe(z[1].namen.join()==='Lesen,Schwimmen','Di: Lesen nur einmal, Schwimmen (ausgeblendet) sichtbar');
pruefe(z[2].namen.length===0,'Mi: leer');
pruefe(z[3].namen.join()==='Gitarre,Yoga,Frühstück vorbereiten','Do: drei Symbole');
pruefe(z.map(x=>x.monde).join()==='1,1,1,1,1,1,1','Jeder Tag hat ein Mond-Element (gefüllt oder leer)');
pruefe(await seite.locator('#rueckblick .tagzeile .mond').count()===2,'Zwei Tage mit Stimmung (Mo, Do)');

/* nach Aktivität */
await seite.click('[data-modus="aktivitaet"]');
pruefe(JSON.stringify(await summen())===JSON.stringify(['Gitarre 2×','Yoga 2×','Lesen 1×','Frühstück vorbereiten 1×','Schwimmen 1×']),'Anzahlen: '+(await summen()).join(' | '));
pruefe(await seite.locator('#rueckblick .woche .zahl').count()===5,'Keine Balken, nur Zahlen');

/* weiter zurück bis zum ältesten Eintrag (Sa 28.11. liegt in der Woche ab 23.11.), dann Stopp */
await seite.click('[data-w="-1"]');
pruefe(await t('#rueckblick h2')==='Woche vom 23. November','Titel: '+await t('#rueckblick h2'));
pruefe(JSON.stringify(await summen())===JSON.stringify(['Lesen 1×']),'Woche davor: Lesen 1×');
pruefe(await seite.isDisabled('[data-w="-1"]'),'Weiter zurück als der älteste Eintrag geht nicht');
await seite.click('[data-w="1"]');await seite.click('[data-w="1"]');
pruefe(await t('#rueckblick h2')==='Diese Woche','Wieder in der laufenden Woche');
await seite.click('[data-modus="aktivitaet"]');
pruefe(JSON.stringify(await summen())===JSON.stringify(['Radfahren 1×']),'Laufende Woche nach Aktivität: Radfahren 1×');

/* Logbuch */
const log=await seite.$$eval('#rueckblick .logzeile',z=>z.map(e=>({datum:e.dataset.tag,text:e.querySelector('.logdatum').textContent,gedanke:e.querySelector('.loggedanke')?.textContent||'',symbole:e.querySelectorAll('.symbol').length})));
pruefe(log.map(l=>l.datum).join()==='2026-12-08,2026-12-06,2026-12-03,2026-12-01,2026-11-30,2026-11-28','Logbuch neueste zuerst, leerer Tag fehlt: '+log.map(l=>l.datum).join(' '));
pruefe(log[0].text==='Dienstag, 8. Dezember','Datum im Logbuch: '+log[0].text);
pruefe(log[2].symbole===3&&log[2].gedanke==='Hell.','Do 3.12.: drei Symbole, Gedanke');
pruefe(log[5].gedanke.endsWith('…')&&log[5].gedanke.length<=91,'Langer Gedanke gekürzt');
pruefe(await seite.isHidden('#rueckblick .mehr'),'Kein "Ältere zeigen" bei wenigen Einträgen');

/* Nachtragen: Antippen eines Tages springt zu Eintragen auf genau diesen Tag */
await seite.click('#rueckblick .logzeile[data-tag="2026-12-03"]');
await seite.waitForSelector('#eintragen:not([hidden]) .chip');
await seite.waitForFunction(()=>/3\. Dezember/.test(document.querySelector('#eintragen h2').textContent));
pruefe(/3\. Dezember/.test(await t('#eintragen h2')),'Eintragen steht auf dem 3. Dezember: '+await t('#eintragen h2'));
pruefe(await t('.tagname')==='Vor 5 Tagen','Beschriftung: '+await t('.tagname'));
pruefe(await seite.getAttribute('#eintragen .chip[data-id="gitarre"]','aria-pressed')==='true','Gitarre ist dort schon angehakt');
await seite.click('#eintragen .chip[data-id="lesen"]');
await seite.waitForTimeout(100);
const gespeichert=await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-03'].erledigt);
pruefe(gespeichert.includes('lesen')&&gespeichert.includes('gitarre'),'Nachtrag fügt hinzu und lässt Bestehendes: '+gespeichert.join());
/* zurück, die Zahl stimmt jetzt */
await seite.click('.tabs a[data-view="rueckblick"]');
await seite.waitForSelector('#rueckblick:not([hidden]) .woche .aktzeile');
pruefe(await t('#rueckblick h2')==='Diese Woche','Nach der Rückkehr (unter 10 Minuten): dieselbe Woche und Ansicht bleiben');
await seite.click('[data-modus="tage"]');
await seite.click('[data-w="-1"]');
pruefe((await zeilen())[3].namen.includes('Lesen'),'Do hat jetzt auch Lesen');
await seite.click('[data-modus="aktivitaet"]');
pruefe((await summen()).includes('Lesen 2×'),'Lesen zählt jetzt 2× in der Woche');

/* Sichern: eingeklappt, Hinweis in der Kopfzeile, Knöpfe nach dem Aufklappen */
await seite.evaluate(()=>{const v=document.querySelector('#rueckblick');v.scrollTop=v.scrollHeight});
pruefe(await seite.isHidden('#rueckblick .fach [data-tun="export"]'),'Sichern: Knöpfe eingeklappt');
pruefe(/Noch keine Sicherung/.test(await t('#rueckblick .fachhinweis')),'Hinweis in der Kopfzeile: '+await t('#rueckblick .fachhinweis'));
await seite.click('#rueckblick .fach summary');
pruefe(await seite.isVisible('#rueckblick .fach [data-tun="export"]'),'Sichern: Knöpfe nach dem Aufklappen');
await seite.evaluate(()=>{const v=document.querySelector('#rueckblick');v.scrollTop=v.scrollHeight});

await seite.screenshot({path:process.env.BILD||'/tmp/lichtung-rueckblick.png'});
await seite.screenshot({path:(process.env.BILD||'/tmp/lichtung-rueckblick.png').replace('.png','-voll.png'),fullPage:false});
await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles grün');
process.exit(fehler?1:0);
