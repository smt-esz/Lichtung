/* Browser-Test für Paket 30: Vorhaben des Tages. Ohne Modus bleibt alles ruhig, mit Modus wird ein Tag geplant.
   Aufruf: NODE_PATH=$(npm root -g) node tests/vorhaben.mjs   (Bilder: BILDER=/ordner) */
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
const bilder=process.env.BILDER;

const browser=await chromium.launch();
const kontext=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:bilder?2:1});
await kontext.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const seite=await kontext.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
seite.on('console',m=>{if(m.type()==='warning'||m.type()==='error'){console.log('Konsole:',m.text());fehler++}});
/* Uhr: Donnerstag, 10.12.2026, 8:00 */
await seite.clock.install({time:new Date(2026,11,10,8,0)});
await seite.goto(basis);
await seite.waitForSelector('#ort[data-bereit]');
const plan=()=>seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).tagesplan??null);
const satz=async()=>(await seite.textContent('#ort .vsatz')).replace(/ /g,' ').trim();
const bild=async name=>{if(bilder){await seite.waitForTimeout(700);await seite.screenshot({path:`${bilder}/${name}.png`})}};

/* Ein paar Haken, damit es einen Tagesvorschlag gibt */
await seite.evaluate(async()=>{
  const m=await import('./src/data/modell.js'),s=await import('./src/data/speicher.js');
  await s.speichereEintrag({...m.neuerEintrag('2026-12-08'),erledigt:['yoga','lesen','fruehstueck-vorbereiten']});
});

/* ---------- Ohne Modus: alles wie vorher ---------- */
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip');
pruefe(await seite.isHidden('#eintragen .planwahl'),'Ohne Modus: kein Getan/Vornehmen');
pruefe(await seite.isDisabled('#eintragen [data-tag="1"]'),'Ohne Modus: vorwärts gesperrt');
pruefe(await seite.isVisible('#eintragen .stimmungsblock')&&await seite.isVisible('#eintragen .gedanke'),'Ohne Modus: Stimmung und Gedanke stehen da');
pruefe(await seite.locator('#eintragen .chip.vor').count()===0,'Ohne Modus: nichts schimmert');
pruefe(await seite.textContent('#eintragen .aktkopf')==='Was du getan hast','Ohne Modus: Überschrift wie vorher');
await bild('1-heute-ohne-modus');
await seite.goto(basis);await seite.waitForSelector('#ort[data-bereit]');
pruefe(!/vornimmst|vor\?/.test(await satz()),'Ohne Modus: keine Frage am Morgen, sondern: '+await satz());

/* "Ja" beim Tagesvorschlag merkt auch ohne Modus vor, wie bisher, jetzt im Tagesplan */
await seite.click('#ort [data-heute-nicht]');                       // Erinnerung Frühstück für heute weg
await seite.waitForFunction(()=>!/Frühstück/.test(document.querySelector('#ort .vsatz').textContent)&&!document.querySelector('#ort .vorschlag').hidden);
const vorschlagName=(await satz());
await seite.click('#ort [data-ja]');
await seite.waitForFunction(async()=>((await (await import('./src/data/speicher.js')).ladeStand()).tagesplan?.tage?.['2026-12-10']??[]).length===1);
const p0=await plan();
pruefe(p0&&!p0.an&&p0.tage['2026-12-10'].length===1,'Ja beim Vorschlag steht im Tagesplan, Modus bleibt aus ('+vorschlagName+')');
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip.vor');
pruefe(await seite.locator('#eintragen .chip.vor').count()===1&&await seite.isHidden('#eintragen .planwahl'),'Ohne Modus: das Ja schimmert wie bisher, sonst nichts Neues');

/* ---------- Modus einschalten ---------- */
await seite.goto(basis+'#rueckblick');await seite.waitForSelector('#rueckblick .fach-ziele');
await seite.click('#rueckblick .fach-ziele summary');
const schalter=seite.locator('#rueckblick .planschalter [role=switch]');
pruefe(await schalter.getAttribute('aria-checked')==='false','Schalter steht auf aus');
{const b=await schalter.boundingBox();pruefe(b.width>=44&&b.height>=30,'Schalter ist groß genug')}
await seite.locator('#rueckblick .planschalter').scrollIntoViewIfNeeded();
await bild('2-schalter-aus');
await schalter.click();
await seite.waitForFunction(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).tagesplan?.an===true);
pruefe(await schalter.getAttribute('aria-checked')==='true','Schalter steht auf an und ist gespeichert');
await bild('3-schalter-an');

/* Das Ja von heute zählt als vorgemerkt, also keine Frage heute. Ein Tag später kommt sie. */
await seite.goto(basis);await seite.waitForSelector('#ort[data-bereit]');
pruefe(!/vornimmst/.test(await satz()),'Heute ist schon etwas vorgemerkt: keine Frage');
await seite.clock.setFixedTime(new Date(2026,11,11,7,30));
await seite.goto(basis+'#eintragen');await seite.goto(basis);await seite.waitForSelector('#ort[data-bereit]');
pruefe(await satz()==='Was nimmst du dir heute vor?','Am Morgen mit Modus: die Frage kommt zuerst');
await bild('4-frage-am-morgen');
await seite.click('#ort [data-planen]');
await seite.waitForSelector('#eintragen.planend .chip');
pruefe((await seite.textContent('#eintragen .sub'))==='Was nimmst du dir heute vor?','Vormerken führt nach Heute, gleich ins Vornehmen');
pruefe(await seite.isHidden('#eintragen .stimmungsblock')&&await seite.isHidden('#eintragen .gedanke')&&await seite.isHidden('#eintragen [data-bereich=nicht-vergessen]'),'Beim Vornehmen nur die Vorhaben');
await seite.click('#eintragen .chip[data-id=yoga]');
await seite.click('#eintragen .chip[data-id=gitarre]');
await seite.click('#eintragen .chip[data-id=gitarre]');            // wieder abgewählt
await seite.click('#eintragen .chip[data-id=lesen]');
await seite.waitForFunction(async()=>((await (await import('./src/data/speicher.js')).ladeStand()).tagesplan.tage['2026-12-11']??[]).length===2);
pruefe(JSON.stringify((await plan()).tage['2026-12-11'])==='["yoga","lesen"]','Yoga und Lesen sind für heute vorgemerkt');
pruefe(await seite.locator('#eintragen .chip.vor').count()===2,'Beide schimmern');
pruefe(!(await plan()).tage['2026-12-10'],'Der Plan von gestern ist beim nächsten Schreiben leise weg');
pruefe(await seite.locator('#eintragen.planend .chip .haken').evaluateAll(l=>l.every(h=>getComputedStyle(h).display==='none')),'Beim Vornehmen kein Haken');
const eintragHeute=()=>seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-11']??null);
pruefe(await eintragHeute()===null,'Vormerken legt keinen Eintrag an, die Welt bleibt, wie sie ist');
await bild('5-vornehmen-heute');

/* Vorplanen: Donnerstag, 17.12., ist eine Woche voraus, weiter geht es nicht */
for(let i=0;i<6;i++)await seite.click('#eintragen [data-tag="1"]');
pruefe(await seite.textContent('#eintragen .tagname')==='In 6 Tagen'&&/Donnerstag/.test(await seite.textContent('#eintragen .sub')),'Sechs Tage voraus ist Donnerstag: '+await seite.textContent('#eintragen .sub'));
await seite.click('#eintragen .chip[data-id=radfahren]');
await seite.waitForFunction(async()=>((await (await import('./src/data/speicher.js')).ladeStand()).tagesplan.tage['2026-12-17']??[]).includes('radfahren'));
pruefe(true,'Donnerstag Radfahren ist vorgeplant');
await bild('6-donnerstag');
await seite.click('#eintragen [data-tag="1"]');
pruefe(await seite.textContent('#eintragen .tagname')==='In 7 Tagen'&&await seite.isDisabled('#eintragen [data-tag="1"]'),'Nach einer Woche ist Schluss');
pruefe(await seite.isHidden('#eintragen .planwahl'),'An künftigen Tagen nur Vornehmen, ohne Umschalter');

/* Zurück zu heute, auf Getan: Vorgemerktes schimmert, Abhaken nimmt den Schimmer */
await seite.click('#eintragen [data-heute]');
pruefe(await seite.isVisible('#eintragen .planwahl'),'Heute steht der Umschalter Getan/Vornehmen');
await seite.click('#eintragen .planwahl [data-art=getan]');
pruefe(await seite.isVisible('#eintragen .stimmungsblock')&&await seite.textContent('#eintragen .aktkopf')==='Was du getan hast','Getan: alles wie gewohnt');
pruefe((await seite.$$eval('#eintragen .chip.vor',l=>l.map(b=>b.dataset.id))).join()==='yoga,lesen','Getan: Yoga und Lesen schimmern');
await seite.click('#eintragen .chip[data-id=yoga]');
await seite.waitForFunction(async()=>((await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-11']?.erledigt??[]).includes('yoga'));
pruefe((await seite.$$eval('#eintragen .chip.vor',l=>l.map(b=>b.dataset.id))).join()==='lesen','Abends: Yoga getan, Lesen schimmert noch, nichts ist rot');
await seite.clock.setFixedTime(new Date(2026,11,11,20,30));
await bild('7-abends');
pruefe(await seite.locator('#eintragen').evaluate(e=>!/rot|nicht geschafft|verpasst/i.test(e.textContent)),'Kein vorwurfsvolles Wort');

/* Ein Tag später: Lesen ist leise vergessen, nichts rückt nach */
await seite.clock.setFixedTime(new Date(2026,11,12,9,0));
await seite.goto(basis);await seite.waitForSelector('#ort[data-bereit]');
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip');
await seite.click('#eintragen .planwahl [data-art=getan]').catch(()=>{});
pruefe(await seite.locator('#eintragen .chip.vor').count()===0,'Am nächsten Tag schimmert nichts von gestern');

/* Modus wieder aus: alles ruhig, das Vorgeplante bleibt gemerkt */
await seite.goto(basis+'#rueckblick');await seite.waitForSelector('#rueckblick .fach-ziele');
await seite.click('#rueckblick .fach-ziele summary');
await seite.locator('#rueckblick .planschalter [role=switch]').click();
await seite.waitForFunction(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).tagesplan?.an!==true);
pruefe(JSON.stringify((await plan()).tage['2026-12-17'])==='["radfahren"]','Ausschalten löscht nichts');
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip');
pruefe(await seite.isHidden('#eintragen .planwahl')&&await seite.isDisabled('#eintragen [data-tag="1"]'),'Wieder aus: kein Umschalter, vorwärts gesperrt');

/* Sicherung: Rundreise im Browser */
const rund=await seite.evaluate(async()=>{
  const f=await import('./src/data/format.js'),s=await import('./src/data/speicher.js');
  const st=await s.ladeStand();const {stand}=f.leseSicherung(f.sicherungAlsText(st));
  await s.ersetzeStand(stand);return JSON.stringify((await s.ladeStand()).tagesplan)===JSON.stringify(st.tagesplan);
});
pruefe(rund,'Sichern und Einspielen behalten den Tagesplan');

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
