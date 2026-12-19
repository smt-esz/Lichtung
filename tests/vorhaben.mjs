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
pruefe(await seite.isDisabled('#eintragen [data-tag="1"]'),'Ohne Modus: vorwärts gesperrt');
pruefe(await seite.isVisible('#eintragen .stimmungsblock')&&await seite.isVisible('#eintragen .gedanke'),'Ohne Modus: Stimmung und Gedanke stehen da');
pruefe(await seite.locator('#eintragen .chip.vor').count()===0,'Ohne Modus: nichts schimmert');
pruefe(await seite.textContent('#eintragen .aktkopf')==='Was du getan hast','Ohne Modus: Überschrift wie vorher');
await bild('1-heute-ohne-modus');
await seite.goto(basis);await seite.waitForSelector('#ort[data-bereit]');
pruefe(!/vornimmst|vor\?/.test(await satz()),'Ohne Modus: keine Frage am Morgen, sondern: '+await satz());

/* "Ja" beim Tagesvorschlag merkt auch ohne Modus vor, wie bisher, jetzt im Tagesplan */
/* Seit v136 stellt die Karte nur eine Frage am Tag: die Erinnerung ruhen lassen, als wäre noch nicht gefragt */
await seite.evaluate(async()=>{const s=await import('./src/data/speicher.js');await s.setzeMeta({erinnerungRuht:{'fruehstueck-vorbereiten':'2026-12-30'},frageHeute:null})});
await seite.goto(basis+'#eintragen');await seite.goto(basis);await seite.waitForSelector('#ort[data-bereit]');
await seite.waitForFunction(()=>!/Frühstück/.test(document.querySelector('#ort .vsatz').textContent)&&!document.querySelector('#ort .vorschlag').hidden);
const vorschlagName=(await satz());
await seite.click('#ort [data-ja]');
await seite.waitForFunction(async()=>((await (await import('./src/data/speicher.js')).ladeStand()).tagesplan?.tage?.['2026-12-10']??[]).length===1);
const p0=await plan();
pruefe(p0&&!p0.an&&p0.tage['2026-12-10'].length===1,'Ja beim Vorschlag steht im Tagesplan, Modus bleibt aus ('+vorschlagName+')');
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip.vor');
pruefe(await seite.locator('#eintragen .chip.vor').count()===1,'Ohne Modus: das Ja schimmert wie bisher, sonst nichts Neues');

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
await seite.waitForSelector('#eintragen .chip');
await seite.waitForFunction(()=>document.querySelector('#eintragen .tagname').textContent==='Heute');
pruefe(true,'Vormerken führt nach Heute');
pruefe(await seite.isVisible('#eintragen .stimmungsblock')&&await seite.isVisible('#eintragen .gedanke'),'Heute bleibt alles da, kein Umschalter');
pruefe(await seite.locator('#eintragen .planwahl').count()===0,'Es gibt keinen Umschalter Getan/Vornehmen');
const chip=id=>seite.locator(`#eintragen .chip[data-id=${id}]`);
const stufe=async id=>{const c=chip(id);return (await c.getAttribute('aria-pressed'))==='true'?'getan':await c.evaluate(e=>e.classList.contains('vor'))?'vor':'leer'};
const eintragHeute=()=>seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-11']??null);
await chip('yoga').click();
pruefe(await stufe('yoga')==='vor','Erster Tipp: Yoga schimmert');
const kreis=id=>chip(id).locator('.haken').click();
await chip('gitarre').click();await kreis('gitarre');
pruefe(await stufe('gitarre')==='getan','Text, dann Kreis: Gitarre hat den Haken');
await chip('gitarre').click();
pruefe(await stufe('gitarre')==='vor','Tipp auf Abgehaktes: der Haken geht, Gitarre schimmert wieder');
await chip('gitarre').click();
pruefe(await stufe('gitarre')==='leer','Tipp auf den Namen: Gitarre ist wieder leer');
await kreis('bad-putzen');
pruefe(await stufe('bad-putzen')==='getan','Gleich auf den Kreis: abgehakt, ohne vorzumerken');
await kreis('bad-putzen');
pruefe(await stufe('bad-putzen')==='leer','Nochmal auf den Kreis: wieder leer');
await chip('lesen').click();
await seite.waitForFunction(async()=>((await (await import('./src/data/speicher.js')).ladeStand()).tagesplan.tage['2026-12-11']??[]).length===2);
pruefe(JSON.stringify((await plan()).tage['2026-12-11'])==='["yoga","lesen"]','Yoga und Lesen sind für heute vorgemerkt, Gitarre nicht mehr');
pruefe(!(await plan()).tage['2026-12-10'],'Der Plan von gestern ist beim nächsten Schreiben leise weg');
{const e=await eintragHeute();pruefe(!e||!e.erledigt.length,'Vormerken hakt nichts ab, die Welt bleibt, wie sie ist')}
await chip('fruehstueck-vorbereiten').click();
pruefe(await stufe('fruehstueck-vorbereiten')==='getan','Nicht vergessen: ein Tipp ist der Haken wie bisher');
await chip('fruehstueck-vorbereiten').click();
await bild('5-heute-stufen');

/* Vorplanen: Donnerstag, 17.12., ist eine Woche voraus, weiter geht es nicht */
for(let i=0;i<6;i++)await seite.click('#eintragen [data-tag="1"]');
pruefe(await seite.textContent('#eintragen .tagname')==='In 6 Tagen'&&/Donnerstag/.test(await seite.textContent('#eintragen .sub')),'Sechs Tage voraus ist Donnerstag: '+await seite.textContent('#eintragen .sub'));
pruefe(await seite.isHidden('#eintragen .stimmungsblock')&&await seite.isHidden('#eintragen .gedanke')&&await seite.isHidden('#eintragen [data-bereich=nicht-vergessen]'),'An künftigen Tagen nur die Vorhaben');
await chip('radfahren').click();
pruefe(await chip('radfahren').evaluate(e=>e.classList.contains('vor')),'Ein Tipp: Radfahren schimmert');
pruefe(await seite.locator('#eintragen.planend .chip .haken').evaluateAll(l=>l.every(h=>getComputedStyle(h).display==='none')),'Beim Vornehmen kein Haken');
await seite.waitForFunction(async()=>((await (await import('./src/data/speicher.js')).ladeStand()).tagesplan.tage['2026-12-17']??[]).includes('radfahren'));
pruefe(true,'Donnerstag Radfahren ist vorgeplant');
await bild('6-donnerstag');
await seite.click('#eintragen [data-tag="1"]');
pruefe(await seite.textContent('#eintragen .tagname')==='In 7 Tagen'&&await seite.isDisabled('#eintragen [data-tag="1"]'),'Nach einer Woche ist Schluss');

/* Tagname und "Zu heute" nebeneinander: die Seite springt beim Blättern nicht */
{const lage=()=>seite.evaluate(()=>{const n=document.querySelector('#eintragen .tagname').getBoundingClientRect(),z=document.querySelector('#eintragen [data-heute]'),zr=z.getBoundingClientRect(),c=document.querySelector('#eintragen [data-bereich=aktivitaet] h3').getBoundingClientRect();return {ny:n.top+n.height/2,zy:z.hidden?null:zr.top+zr.height/2,zx:zr.left,nx:n.right,kopf:c.top,tw:document.querySelector('#eintragen .tagwahl').getBoundingClientRect().height}});
 const fern=await lage();
 pruefe(Math.abs(fern.ny-fern.zy)<2&&fern.zx>fern.nx,'"Zu heute" steht neben dem Tagnamen');
 await seite.click('#eintragen [data-heute]');const h0=await lage();
 await seite.click('#eintragen [data-tag="-1"]');const g=await lage();
 pruefe(await seite.textContent('#eintragen .tagname')==='Gestern'&&Math.abs(g.ny-g.zy)<2,'Gestern: Name und Knopf auf einer Höhe');
 pruefe(Math.abs(g.tw-h0.tw)<1&&Math.abs(g.kopf-h0.kopf)<1,`Zwischen heute und gestern springt nichts (${h0.tw} / ${g.tw} px)`);
 await bild('8-gestern');
 await seite.setViewportSize({width:320,height:700});
 await seite.click('#eintragen [data-tag="-1"]');
 const schmal=await seite.evaluate(()=>{const t=document.querySelector('#eintragen .tagwahl');return t.scrollWidth<=t.clientWidth+1});
 pruefe(schmal,'Auch 320 px breit passt "Vorgestern" mit "Zu heute" in eine Zeile');
 await seite.setViewportSize({width:390,height:844});
}

/* Abends: Yoga zweimal getippt ist getan, Lesen schimmert noch */
await seite.click('#eintragen [data-heute]');
await kreis('yoga');
await seite.waitForFunction(async()=>((await (await import('./src/data/speicher.js')).ladeStand()).eintraege['2026-12-11']?.erledigt??[]).includes('yoga'));
pruefe(await stufe('yoga')==='getan'&&await stufe('lesen')==='vor','Abends: Yoga über den Kreis getan, Lesen schimmert noch, nichts ist rot');
pruefe(JSON.stringify((await plan()).tage['2026-12-11'])==='["yoga","lesen"]','Getan bleibt vorgemerkt');
await seite.clock.setFixedTime(new Date(2026,11,11,20,30));
await bild('7-abends');
pruefe(await seite.locator('#eintragen').evaluate(e=>!/rot|nicht geschafft|verpasst/i.test(e.textContent)),'Kein vorwurfsvolles Wort');

/* Ein Tag später: Lesen ist leise vergessen, nichts rückt nach */
await seite.clock.setFixedTime(new Date(2026,11,12,9,0));
await seite.goto(basis);await seite.waitForSelector('#ort[data-bereit]');
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip');
pruefe(await seite.locator('#eintragen .chip.vor').count()===0,'Am nächsten Tag schimmert nichts von gestern');

/* Modus wieder aus: alles ruhig, das Vorgeplante bleibt gemerkt */
await seite.goto(basis+'#rueckblick');await seite.waitForSelector('#rueckblick .fach-ziele');
await seite.click('#rueckblick .fach-ziele summary');
await seite.locator('#rueckblick .planschalter [role=switch]').click();
await seite.waitForFunction(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).tagesplan?.an!==true);
pruefe(JSON.stringify((await plan()).tage['2026-12-17'])==='["radfahren"]','Ausschalten löscht nichts');
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip');
pruefe(await seite.isDisabled('#eintragen [data-tag="1"]'),'Wieder aus: vorwärts gesperrt');
await chip('gitarre').click();
pruefe(await stufe('gitarre')==='getan','Wieder aus: ein Tipp ist der Haken');

/* Sicherung: Rundreise im Browser */
const rund=await seite.evaluate(async()=>{
  const f=await import('./src/data/format.js'),s=await import('./src/data/speicher.js');
  const st=await s.ladeStand();const {stand}=f.leseSicherung(f.sicherungAlsText(st));
  await s.ersetzeStand(stand);return JSON.stringify((await s.ladeStand()).tagesplan)===JSON.stringify(st.tagesplan);
});
pruefe(rund,'Sichern und Einspielen behalten den Tagesplan');

/* v128/v129: Beim Schreiben springt die Seite nicht, die Zeile mit dem Cursor bleibt mit Abstand über dem unteren Rand (am iPhone mit Tastatur nicht nachstellbar) */
await seite.setViewportSize({width:390,height:600});
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip');
await seite.click('#eintragen textarea');
const sprung=[];
for(let i=0;i<8;i++){
  await seite.keyboard.type('Eine Zeile, die etwas länger ist, damit sie umbricht. ');await seite.clock.runFor(50);
  sprung.push(await seite.evaluate(()=>{const v=document.querySelector('#eintragen'),f=document.querySelector('#eintragen textarea').getBoundingClientRect();return {top:v.scrollTop,unten:f.bottom,h:innerHeight}}));
}
pruefe(sprung.every((x,i)=>!i||x.top>=sprung[i-1].top-1),'Beim Schreiben rückt die Seite nur nach oben, nie zurück');
pruefe(sprung.every(x=>x.unten<=x.h-40),'Die Zeile mit dem Cursor bleibt mit Abstand über dem unteren Rand');
pruefe(sprung.filter((x,i)=>i&&x.top!==sprung[i-1].top).length<=3,'Die Seite rückt nicht bei jeder Zeile nach, sondern selten und mit Luft');
pruefe(await seite.evaluate(()=>getComputedStyle(document.querySelector('.tabs')).visibility==='hidden'),'Beim Schreiben ist die Reiterleiste weg');
/* v129 (Video vom iPhone): mit Frage über dem Feld bleibt das Feld sichtbar und rutscht nie oben heraus, auch bei einem kleinen Fenster wie über der Tastatur */
await seite.evaluate(()=>document.activeElement?.blur());await seite.clock.runFor(700);
await seite.setViewportSize({width:390,height:420});
await seite.goto(basis+'#eintragen');await seite.waitForSelector('#eintragen .chip');
await seite.click('#eintragen .innen[data-anlass]');
await seite.fill('#eintragen textarea','');await seite.click('#eintragen textarea');
const lagen=[];
for(let i=0;i<6;i++){await seite.keyboard.type('Noch eine Zeile, die umbricht und weiterläuft. ');await seite.clock.runFor(50);
  if(process.env.BILDER)await seite.screenshot({path:process.env.BILDER+'/frage'+i+'.png'});
  lagen.push(await seite.evaluate(()=>{const f=document.querySelector('#eintragen textarea').getBoundingClientRect();const e=document.querySelector("#eintragen");return {oben:f.top,unten:f.bottom,h:innerHeight,st:e.scrollTop,frage:document.querySelector('#eintragen .anlass').getBoundingClientRect().top}}))}
pruefe(lagen.every(x=>x.unten-20<=x.h-20&&x.unten>40),'Mit Frage: die letzte Zeile mit dem Cursor bleibt über dem unteren Rand');
pruefe(lagen.every(x=>x.frage>=-1||x.unten-x.frage>x.h*.8),'Mit Frage: die Frage bleibt beim Nachrücken im Bild');
pruefe(lagen.every(x=>x.oben>=-1||x.unten-x.oben>x.h*.6),'Das Feld rutscht oben nicht heraus, solange es nicht höher als der Platz ist');
/* v132 (Video vom iPhone): ab der fünften kurzen Zeile lief die Seite davon. Schiebt jemand anderes die Seite weiter
   (am iPhone vermutlich iOS selbst), kommen Frage und Feld zurück */
await seite.fill('#eintragen textarea','');await seite.click('#eintragen textarea');
for(const w of ['Eins','Zwei','Drei','Vier','Fünf']){await seite.keyboard.type(w);if(w!=='Fünf')await seite.keyboard.press('Enter');await seite.clock.runFor(50)}
await seite.evaluate(()=>{const e=document.querySelector('#eintragen');e.scrollTop=e.scrollHeight});
for(let i=0;i<4;i++){await seite.waitForTimeout(30);await seite.clock.runFor(20)}   // das Scroll-Ereignis kommt mit dem echten nächsten Bild
const zurueck=await seite.evaluate(()=>{const f=document.querySelector('#eintragen textarea').getBoundingClientRect(),a=document.querySelector('#eintragen .anlass').getBoundingClientRect();return {oben:f.top,unten:f.bottom,frage:a.top,h:innerHeight}});
if(process.env.ZEIG)console.log(zurueck);
pruefe(zurueck.oben>0&&zurueck.unten<=zurueck.h,'Fremdes Weiterschieben: das Feld kommt ganz zurück ins Bild');
pruefe(zurueck.frage>=0,'Fremdes Weiterschieben: die Frage rutscht oben nicht heraus');
/* v133 (Nutzer): beim Schreiben eine andere Frage holen, ohne Frage weiter oder den Gedankenanstoß tippen, der Cursor bleibt im Feld */
const imFeld=()=>seite.evaluate(()=>document.activeElement===document.querySelector('#eintragen textarea'));
const frageText=()=>seite.evaluate(()=>document.querySelector('#eintragen .anlass p').textContent);
const alt=await frageText();
await seite.click('#eintragen .anlass [data-anlass]');await seite.clock.runFor(700);
pruefe(await imFeld()&&(await frageText())!==alt,'Andere Frage beim Schreiben: neue Frage, der Cursor bleibt im Feld');
await seite.click('#eintragen .anlass [data-ohne]');await seite.clock.runFor(700);
pruefe(await imFeld(),'Ohne Frage beim Schreiben: der Cursor bleibt im Feld');
await seite.click('#eintragen .innen[data-anlass]');await seite.clock.runFor(700);
pruefe(await imFeld()&&!!(await frageText()),'Gedankenanstoß beim Schreiben: Frage da, der Cursor bleibt im Feld');
await seite.locator('#eintragen .chip:visible').first().click();await seite.clock.runFor(700);
pruefe(await seite.evaluate(()=>getComputedStyle(document.querySelector('.tabs')).visibility==='visible'),'Nach dem Schreiben ist die Reiterleiste wieder da');
await seite.setViewportSize({width:390,height:844});

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
