/* Browser-Test für Paket 8: Tagesvorschlag auf der Karte.
   Aufruf: node tests/vorschlag.mjs   (Playwright global installiert, NODE_PATH wie bei browser.mjs) */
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
const kontext=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
await kontext.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const seite=await kontext.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
/* Uhr: 9.12.2026, 10:00 */
await seite.clock.install({time:new Date(2026,11,9,10,0)});
await seite.goto(basis);
await seite.waitForSelector('#ort[data-bereit]');
const ort=seite.locator('#ort .vorschlag');

/* Seit 10d: Nicht vergessen kommt zuerst, auch ohne Einträge. Eine Aktivität erst, wenn es Haken gibt. */
pruefe(await ort.isVisible()&&(await seite.textContent('#ort .vsatz')).replace(/\u00a0/g,' ').trim()==='Nicht vergessen: Frühstück vorbereiten','Ohne Einträge steht nur die Erinnerung da');

/* Einträge: Gitarre am 1.12., die anderen am 5.12. */
await seite.evaluate(async()=>{
  const m=await import('./src/data/modell.js'),s=await import('./src/data/speicher.js');
  await s.speichereEintrag({...m.neuerEintrag('2026-12-01'),erledigt:['gitarre']});
  await s.speichereEintrag({...m.neuerEintrag('2026-12-05'),erledigt:['yoga','radfahren','lesen','putzen','bad-putzen']});
});
const neuLaden=async()=>{await seite.goto(basis+'#eintragen');await seite.goto(basis);await seite.waitForSelector('#ort[data-bereit]')};
await neuLaden();
pruefe(/Frühstück/.test(await seite.textContent('#ort .vsatz')),'Mit Einträgen kommt zuerst noch die Erinnerung');
pruefe((await seite.$$eval('#ort .vknoepfe button',l=>l.map(b=>b.getAttribute('aria-label')))).join('|')==='Ja, mach ich|Später erinnern|Heute nicht','Seit v119: drei Zeichen bei einer Erinnerung, Haken, zZz, X');
{const bs=await seite.$$eval('#ort .vknoepfe button',l=>l.map(b=>{const r=b.getBoundingClientRect();return r.width>=40&&r.height>=44}));pruefe(bs.every(Boolean),'Jedes Zeichen ist groß genug zum Tippen')}
{const v=await ort.boundingBox(),k=await seite.locator('#ort .vknoepfe').boundingBox();pruefe(k.x+k.width<=v.x+v.width+.5,'Die Zeichen bleiben in der Fläche')}
await seite.click('[data-heute-nicht]');
await seite.waitForFunction(()=>document.querySelector('#ort .vorschlag').hidden);
await seite.waitForTimeout(300);
await neuLaden();
pruefe(await ort.isHidden(),'Seit v136: nach "Heute nicht" bei der Erinnerung kommt heute keine zweite Frage, auch nach Neuladen');
const frageOffen=async()=>{await seite.evaluate(async()=>{const s=await import('./src/data/speicher.js');await s.setzeMeta({frageHeute:null})});await neuLaden()};
await frageOffen();
await seite.waitForFunction(()=>/Gitarre/.test(document.querySelector('#ort .vsatz').textContent));
pruefe(await ort.isVisible(),'Ist die Frage wieder offen, kommt der Vorschlag: die Erinnerung ruht');
await seite.waitForTimeout(300);
const satz=(await seite.textContent('#ort .vsatz')).trim();
pruefe(/Gitarre/.test(satz)&&/\?$/.test(satz),'Der Satz nennt die Gitarre und ist eine Frage: '+satz);
pruefe(!/[!–—\d]/.test(satz),'Keine Zahl, kein Ausrufezeichen, kein Gedankenstrich');
pruefe(await seite.locator('#ort .vorschlag svg').count()>=1,'Symbol der Aktivität steht daneben');
{
  const v=await ort.boundingBox(),k=await seite.locator('#ort .primary').boundingBox(),t=await seite.locator('.tabs').boundingBox();
  pruefe(v.y+v.height<=k.y,`Vorschlag liegt über dem Knopf Eintragen (${Math.round(v.y+v.height)} <= ${Math.round(k.y)})`);
  pruefe(v.height<90,`Vorschlag ist flach (${Math.round(v.height)} px)`);
  const b=await seite.locator('[data-heute-nicht]').boundingBox();
  pruefe(b.height>=44,`"Heute nicht" ist mindestens 44 px hoch (${Math.round(b.height)})`);
}
pruefe(await seite.locator('#ort .vorschlag').count()===1,'Genau ein Vorschlag');
{
  const ja=seite.locator('#ort [data-ja]');
  const jb=await ja.boundingBox();
  pruefe(['Ja','Gern','Mach ich'].includes((await ja.textContent()).trim())&&jb.height>=44,`"Ja" ist da und mindestens 44 px hoch: "${(await ja.textContent()).trim()}" (${Math.round(jb.height)})`);
  await ja.click();
  await seite.waitForFunction(()=>document.querySelector('#ort .vorschlag').hidden);
  await seite.waitForTimeout(200);
  pruefe(await seite.evaluate(()=>location.hash)!=='#eintragen','Seit 16b: "Ja" bleibt auf der Karte, die Frage verschwindet');
  await neuLaden();
  pruefe(await ort.isHidden(),'Nach Neuladen fragt sie heute nicht noch einmal');
  await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip.vor');
  pruefe(await seite.locator('.chip[data-id=gitarre].vor').count()===1,'In Eintragen ist die Gitarre hervorgehoben');
  pruefe(await seite.getAttribute('.chip[data-id=gitarre]','aria-pressed')==='false','Sie ist nicht abgehakt');
  pruefe(await seite.locator('.chip.vor').count()===1,'Nur eine ist hervorgehoben');
  await seite.click('.chip[data-id=gitarre]');
  pruefe(await seite.locator('.chip.vor').count()===0,'Nach dem Abhaken leuchtet nichts mehr');
  await seite.click('.chip[data-id=gitarre]');
  pruefe(await seite.locator('.chip[data-id=gitarre].vor').count()===1,'Wieder abgewählt: wieder hervorgehoben');
  await seite.clock.runFor(300);
  /* Für die folgenden Prüfungen den Merker zurücksetzen, als wäre die Frage heute noch offen */
  await seite.evaluate(async()=>{const s=await import('./src/data/speicher.js');await s.setzeMeta({vorschlagHeute:null,frageHeute:null})});
  await seite.goto(basis+'#ort');await seite.waitForSelector('#ort[data-bereit]');
}

/* Erst eintragen: verschwindet */
await seite.goto(basis+'#eintragen');
await seite.waitForSelector('#eintragen .chip');
await seite.click('.chip[data-id=gitarre]');
await seite.clock.runFor(300);
await seite.goto(basis+'#ort');
await seite.waitForSelector('#ort[data-bereit]');
await seite.reload();
await seite.waitForSelector('#ort[data-bereit]');
pruefe(await ort.isHidden(),'Nach dem Abhaken des Vorschlags kommt kein zweiter');

/* Alle Aktivitäten heute getan: nichts */
await seite.goto(basis+'#eintragen');
await seite.waitForSelector('#eintragen .chip');
for(const id of ['yoga','radfahren','lesen','putzen','bad-putzen'])await seite.click(`.chip[data-id=${id}]`);
await seite.clock.runFor(300);
await seite.reload();                                    // wartet, bis die Seite geladen ist (vorher: location.reload() lief manchmal in das folgende goto, net::ERR_ABORTED)
await seite.goto(basis);await seite.waitForSelector('#ort[data-bereit]');
pruefe(await ort.isHidden(),'Alles heute getan: kein Vorschlag');

/* Zurück auf "nicht eingetragen" und "Heute nicht" */
for(const id of ['gitarre','yoga'])await (async()=>{await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip');await seite.click(`.chip[data-id=${id}]`);await seite.clock.runFor(300)})();
await neuLaden();
pruefe(await ort.isVisible(),'Nach dem Abwählen ist der Vorschlag wieder da');
await seite.click('[data-heute-nicht]');
pruefe(await ort.isHidden(),'"Heute nicht" blendet aus');
pruefe(await seite.locator('#ort .vorschlag:visible').count()===0,'Es rückt kein zweiter Kandidat nach');
await seite.waitForTimeout(300);   // Merker wird im Hintergrund gespeichert, nicht vor dem Speichern neu laden
await neuLaden();
pruefe(await ort.isHidden(),'Nach Neuladen bleibt er aus');
/* Heute um 23:59 noch aus, nach 4 Uhr am nächsten Morgen wieder da */
await seite.clock.setSystemTime(new Date(2026,11,10,3,59));
await neuLaden();
pruefe(await ort.isHidden(),'Um 3:59 am nächsten Kalendertag gilt noch derselbe Tag, er bleibt aus');
await seite.clock.setSystemTime(new Date(2026,11,10,4,0));
await neuLaden();
pruefe(await ort.isVisible(),'Ab 4:00 ist der Vorschlag wieder da');
pruefe(!(await seite.evaluate(async()=>JSON.stringify(await (await import('./src/data/speicher.js')).ladeStand()))).includes('vorschlagAusBis'),'Der Merker liegt nur in der Meta, nicht im Stand');

/* Seit v136: "Heute nicht" bei der Erinnerung am 9. lässt sie drei Tage ruhen, am 12. ist sie wieder da */
await seite.clock.setSystemTime(new Date(2026,11,11,10,0));
await neuLaden();
pruefe(!/Frühstück/.test(await seite.textContent('#ort .vsatz'))||await ort.isHidden(),'Am 11. ruht die Erinnerung noch');
/* v114: Später (zZz) bei einer Erinnerung: sie ruht anderthalb Stunden, dann ist sie wieder da */
await seite.clock.setSystemTime(new Date(2026,11,12,10,0));
await neuLaden();
pruefe(/Frühstück/.test(await seite.textContent('#ort .vsatz')),'Am 12. ist die Erinnerung wieder da');
await seite.click('#ort [data-schlummern]');
await seite.waitForFunction(()=>!/Frühstück/.test(document.querySelector('#ort .vsatz').textContent)||document.querySelector('#ort .vorschlag').hidden);
pruefe(true,'Nach Später ist die Erinnerung weg');
await seite.clock.setSystemTime(new Date(2026,11,12,11,0));await neuLaden();
pruefe(!/Frühstück/.test(await seite.textContent('#ort .vsatz'))||await ort.isHidden(),'Eine Stunde später ruht sie noch');
await seite.clock.setSystemTime(new Date(2026,11,12,11,31));await neuLaden();
pruefe(/Frühstück/.test(await seite.textContent('#ort .vsatz'))&&await ort.isVisible(),'Nach anderthalb Stunden ist sie wieder da');
/* v114: Ja, mach ich hakt nicht ab, die Erinnerung leuchtet in Eintragen */
await seite.click('#ort [data-ja]');
await seite.waitForFunction(()=>!/Frühstück/.test(document.querySelector('#ort .vsatz').textContent)||document.querySelector('#ort .vorschlag').hidden);
const abgehakt=await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-12']?.erledigt??[]);
pruefe(!abgehakt.includes('fruehstueck-vorbereiten'),'Ja, mach ich hakt nicht ab: '+JSON.stringify(abgehakt));
pruefe(await seite.evaluate(()=>location.hash)!=='#eintragen','Ja bleibt auf der Karte');
await neuLaden();
pruefe(!/Frühstück/.test(await seite.textContent('#ort .vsatz'))||await ort.isHidden(),'Heute fragt sie nicht noch einmal');
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip[data-id=fruehstueck-vorbereiten]');
pruefe(await seite.locator('.chip[data-id=fruehstueck-vorbereiten].vor').count()===1&&await seite.getAttribute('.chip[data-id=fruehstueck-vorbereiten]','aria-pressed')==='false','In Eintragen leuchtet sie und ist nicht abgehakt');

/* Seit v136: der Schalter Fragen auf der Karte */
await seite.clock.setSystemTime(new Date(2026,11,13,10,0));
await neuLaden();
pruefe(await ort.isVisible(),'Am 13. fragt die Karte wieder');
await seite.goto(basis+'#rueckblick');await seite.waitForSelector('#rueckblick .fach-ziele');
await seite.click('#rueckblick .fach-ziele summary');
const fragen=seite.locator('#rueckblick .fragenschalter [role=switch]');
await seite.waitForTimeout(200);
pruefe(await fragen.getAttribute('aria-checked')==='true','Der Schalter Fragen auf der Karte steht auf an');
{const b=await fragen.boundingBox();pruefe(b.width>=44&&b.height>=30,'Er ist groß genug')}
await fragen.click();
await seite.waitForFunction(async()=>(await (await import('./src/data/speicher.js')).ladeMeta()).kartenFragenAus===true);
await neuLaden();
pruefe(await ort.isHidden(),'Aus: die Karte fragt nichts');
await seite.goto(basis+'#rueckblick');await seite.waitForSelector('#rueckblick .fach-ziele');
if(!await fragen.isVisible())await seite.click('#rueckblick .fach-ziele summary');
await seite.waitForTimeout(200);
pruefe(await fragen.getAttribute('aria-checked')==='false','Nach dem Wechsel steht er noch auf aus');
await fragen.click();
await seite.waitForFunction(async()=>(await (await import('./src/data/speicher.js')).ladeMeta()).kartenFragenAus===false);
await neuLaden();
pruefe(await ort.isVisible(),'Wieder an: dieselbe Frage ist wieder da');

/* Paket 38: der Hinweis aufs Sichern */
const metaLesen=()=>seite.evaluate(async()=>(await import('./src/data/speicher.js')).ladeMeta());
await seite.evaluate(async()=>{
  const m=await import('./src/data/modell.js'),s=await import('./src/data/speicher.js');
  for(let t=6;t<13;t++){const d=`2026-12-${String(t).padStart(2,'0')}`;await s.speichereEintrag({...m.neuerEintrag(d),erledigt:['yoga']})}
});
await seite.clock.setSystemTime(new Date(2026,11,14,10,0));
await neuLaden();
pruefe(/sichern\?$/.test(await seite.textContent('#ort .vsatz')),'Nach einer Woche mit Einträgen und ohne Sicherung fragt die Karte ans Sichern');
{const v=await ort.boundingBox(),k=await seite.locator('#ort .vknoepfe').boundingBox();pruefe(k.x+k.width<=v.x+v.width+.5&&v.x+v.width<=390,'Satz und Knöpfe passen in die Fläche')}
if(process.env.BILDER){await seite.waitForTimeout(2500);await seite.screenshot({path:process.env.BILDER+'/sichern-karte.png'})};
await seite.click('#ort [data-sichern]');
await seite.waitForFunction(()=>location.hash==='#rueckblick'&&document.querySelector('.fach-sichern').open);
await seite.waitForTimeout(400);
{const b=await seite.locator('#rueckblick [data-tun=export]').boundingBox();pruefe(b&&b.y>0&&b.y+b.height<844,'Sichern führt ins offene Fach, der Knopf Sicherung erstellen ist zu sehen')}
if(process.env.BILDER)await seite.screenshot({path:process.env.BILDER+'/sichern-fach.png'});
await neuLaden();
pruefe(await ort.isHidden(),'Danach ist die Karte für heute still');
pruefe((await metaLesen()).sicherungRuht==='2027-01-13','Der Hinweis ruht einen Monat');
await seite.clock.setSystemTime(new Date(2027,0,13,10,0));
await neuLaden();
pruefe(/sichern\?$/.test(await seite.textContent('#ort .vsatz')),'Nach einem Monat ohne Sicherung kommt er wieder');
await seite.click('#ort [data-jetzt-nicht]');
await seite.waitForFunction(()=>document.querySelector('#ort .vorschlag').hidden);
await seite.waitForTimeout(200);
await neuLaden();
pruefe(await ort.isHidden(),'Jetzt nicht: weg, und keine zweite Frage');
await seite.evaluate(async()=>{const s=await import('./src/data/speicher.js');await s.setzeMeta({sicherungRuht:null,zuletztExportiert:new Date(2027,0,13,11).toISOString()})});
await seite.clock.setSystemTime(new Date(2027,0,20,10,0));
await neuLaden();
pruefe(!/sichern/.test(await seite.textContent('#ort .vsatz'))||await ort.isHidden(),'Nach einer Sicherung kommt er nicht');

/* Ohne Ziele (Später): kein Vorschlag, nur der Hinweis */
await seite.evaluate(async()=>{const s=await import('./src/data/speicher.js');await s.speichereAktivitaeten([])});
await neuLaden();
pruefe(await ort.isHidden()&&await seite.locator('#ort .leerhinweis').isVisible(),'Ohne Ziele steht nur der Hinweis da');

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
