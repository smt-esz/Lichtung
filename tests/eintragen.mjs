/* Browser-Test für Paket 6: ein ganzer Eintrag über die Oberfläche.
   Aufruf: node tests/eintragen.mjs   (Playwright global installiert, NODE_PATH wie bei browser.mjs) */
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
const kontext=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await kontext.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const seite=await kontext.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
/* Uhr: 9.12.2026, 0:30. Der logische Tag ist noch der 8.12. (Tagesgrenze 4 Uhr). */
await seite.clock.install({time:new Date(2026,11,9,0,30)});
await seite.goto(basis+'#eintragen');
await seite.waitForSelector('#eintragen .chip');
const ladeStand=()=>seite.evaluate(async()=>JSON.stringify(await (await import('./src/data/speicher.js')).ladeStand()));

pruefe(/8\. Dezember/.test(await seite.textContent('#eintragen h2')),'Um 0:30 steht der Vortag: '+await seite.textContent('#eintragen h2'));
pruefe(await seite.textContent('.tagname')==='Heute','Der gewählte Tag heißt "Heute"');
pruefe(await seite.isDisabled('[data-tag="1"]'),'Vorwärts ist am logischen Tag gesperrt');
pruefe(await seite.isHidden('[data-heute]'),'"Zu heute" ist am logischen Tag versteckt');
pruefe((await ladeStand()).includes('"eintraege":{}'),'Ohne Eingabe wird nichts angelegt');
pruefe(await seite.locator('#eintragen .chip').count()===7,'7 Tippflächen (6 Aktivitäten, 1 Nicht vergessen)');
pruefe(await seite.locator('#eintragen [data-bereich=nicht-vergessen] .chip').count()===1,'Nicht vergessen ist ein eigener Bereich');

/* Stimmung, wieder abwählen, neu wählen */
await seite.click('.mondknopf[data-stimmung="3"]');
pruefe(await seite.getAttribute('.mondknopf[data-stimmung="3"]','aria-pressed')==='true','Stimmung gewählt');
await seite.click('.mondknopf[data-stimmung="3"]');
pruefe(await seite.getAttribute('.mondknopf[data-stimmung="3"]','aria-pressed')==='false','Nochmal antippen wählt ab');
await seite.click('.mondknopf[data-stimmung="3"]');

pruefe((await seite.locator('.mondknopf .wort').allTextContents()).join(',')==='schwer,zäh,im Lot,leicht,hell','Wörter unter den Mondphasen: schwer, zäh, still, leicht, hell');

/* Zwei Aktivitäten, Nicht vergessen, Gedanke */
await seite.click('.chip[data-id=yoga]');
await seite.click('.chip[data-id=gitarre]');
await seite.click('.chip[data-id=lesen]');
await seite.click('.chip[data-id=lesen]');   // wieder ab
await seite.click('.chip[data-id=fruehstueck-vorbereiten]');
pruefe((await seite.textContent('.zeichen')).trim()===''&&!/Heute wird gebaut/.test(await seite.textContent('#eintragen')),'Kein fester Satz mehr');
{
  const f=await seite.locator('[data-fertig]').boundingBox(), t=await seite.locator('.tabs').boundingBox();
  pruefe(f.y>0&&f.y+f.height<=t.y+1,`Fertig sitzt über den Tabs (Knopf ${Math.round(f.y)} bis ${Math.round(f.y+f.height)}, Tabs ab ${Math.round(t.y)})`);
}
/* Gedanke als Einladung (Paket 19b) */
pruefe(await seite.textContent('.gedankekopf')==='Ein Gedanke für heute'&&await seite.isVisible('#eintragen textarea')&&await seite.isHidden('.anlass'),'Ein Gedanke für heute: das Feld steht gleich offen, ohne Frage');
pruefe(!/wenn du magst|ein satz reicht/i.test(await seite.textContent('#eintragen .gedanke')+await seite.getAttribute('#eintragen textarea','placeholder')),'Kein "Wenn du magst" und kein "Ein Satz reicht" mehr');
{
  const f=await seite.locator('#eintragen .feld textarea').boundingBox(),k=await seite.locator('.innen').boundingBox();
  const mitte=Math.abs((k.y+k.height/2)-(f.y+f.height/2));
  pruefe(k.x+k.width<=f.x+f.width&&mitte<=1&&k.height>=44,`Pille "Gedankenanstoß" rechts im Feld, senkrecht mittig (Abweichung ${mitte.toFixed(1)} px), ${Math.round(k.height)} px hoch`);
  const st=await seite.locator('#eintragen .feld .stift').boundingBox();
  pruefe(Math.abs((st.y+st.height/2)-(f.y+f.height/2))<=1,'Stift senkrecht mittig im Feld');
}
await seite.fill('#eintragen textarea','Der Himmel war klar.');
await seite.clock.runFor(1200);     // Pause nach dem Tippen, dann wird gespeichert
/* v131: beim Schreiben wandert der Stift neben die Überschrift, der Knopf in die Überschriftzeile, der Text hat die volle Breite */
{
  await seite.waitForTimeout(900);   // CSS-Übergänge und die Bewegung laufen in echter Zeit
  if(process.env.BILDER)await seite.locator('#eintragen .gedanke').screenshot({path:process.env.BILDER+'/gedanke-offen.png'});
  const kopf=await seite.locator('.gedankekopf').boundingBox(),f=await seite.locator('#eintragen .feld textarea').boundingBox();
  const so=await seite.locator('.stiftoben').boundingBox(),k=await seite.locator('.innen').boundingBox();
  pruefe(so&&so.y>=kopf.y-4&&so.y+so.height<=kopf.y+kopf.height+4,'Offen: der Stift steht neben der Überschrift');
  pruefe(await seite.isHidden('#eintragen .feld>.stift'),'Offen: im Feld ist kein Stift mehr');
  pruefe(k.y+k.height<=f.y+4&&k.x+k.width>=f.x+f.width-2&&k.width>=44,'Offen: der Knopf Gedankenanstoß steht rechts in der Überschriftzeile');
  const pad=await seite.evaluate(()=>{const c=getComputedStyle(document.querySelector('#eintragen .feld textarea'));return [parseFloat(c.paddingLeft),parseFloat(c.paddingRight),parseFloat(c.lineHeight)]});
  pruefe(pad[0]<=20&&pad[1]<=20&&pad[2]===27,`Offen: Text mit voller Breite und 27 px Zeilenabstand (${pad.join(', ')})`);
}
await seite.waitForFunction(async()=>{const s=await (await import('./src/data/speicher.js')).ladeStand();return s.eintraege['2026-12-08']?.gedanke==='Der Himmel war klar.'});
let stand=JSON.parse(await ladeStand());
let e=stand.eintraege['2026-12-08'];
pruefe(e&&e.stimmung===3,'Gespeichert: Stimmung 3');
pruefe(JSON.stringify(e.erledigt)===JSON.stringify(['yoga','gitarre','fruehstueck-vorbereiten']),'Gespeichert: Aktivitäten '+JSON.stringify(e?.erledigt));
pruefe(e.gedanke==='Der Himmel war klar.'&&!('frage' in e),'Gespeichert: Gedanke (ohne Knopf, nach kurzer Pause), ohne Frage');

/* Nachtrag für gestern */
await seite.click('[data-tag="-1"]');
pruefe(/7\. Dezember/.test(await seite.textContent('#eintragen h2'))&&await seite.textContent('.tagname')==='Gestern','Einen Tag zurück: '+await seite.textContent('#eintragen h2'));
pruefe(await seite.isVisible('[data-heute]'),'"Zu heute" ist sichtbar');
pruefe(await seite.getAttribute('.chip[data-id=yoga]','aria-pressed')==='false','Gestern ist leer, nichts übernommen');
await seite.click('.mondknopf[data-stimmung="1"]');
await seite.click('.chip[data-id=radfahren]');
await seite.click('.chip[data-id=putzen]');
pruefe(await seite.textContent('.gedankekopf')==='Ein Gedanke für gestern','Gestern: Ein Gedanke für gestern');
await seite.fill('#eintragen textarea','Nachgetragen.');
await seite.click('[data-tag="-1"]');          // Wechsel sichert den Gedanken, auch ohne Pause
await seite.click('[data-tag="1"]');
await seite.waitForSelector('.chip[data-id=radfahren][aria-pressed=true]');
stand=JSON.parse(await ladeStand());
const g=stand.eintraege['2026-12-07'];
pruefe(g&&g.stimmung===1&&JSON.stringify(g.erledigt)===JSON.stringify(['radfahren','putzen'])&&g.gedanke==='Nachgetragen.','Nachtrag gespeichert: '+JSON.stringify(g));
pruefe(!stand.eintraege['2026-12-06'],'Der Tag davor, nur angesehen, wurde nicht angelegt');
pruefe(await seite.textContent('.tagname')==='Gestern','Ein Tag zurück und wieder vor: gestern, Nachtrag noch da');
await seite.click('[data-heute]');
pruefe(await seite.textContent('.tagname')==='Heute'&&await seite.getAttribute('.chip[data-id=yoga]','aria-pressed')==='true','"Zu heute" springt zurück, Eintrag von heute ist da');

/* Wachstum zählt die Schritte: gestern 2, heute (noch in Arbeit, zählt erst morgen) */
const welt=await seite.evaluate(async()=>{
  const {ladeStand}=await import('./src/data/speicher.js');
  const {berechneWelt}=await import('./src/growth/welt.js');
  const w=berechneWelt(await ladeStand(),'2026-12-08');
  return {schritte:w.schritteGesamt,inArbeit:w.inArbeit.length,heute:w.heute};
});
pruefe(welt.schritte===2&&welt.inArbeit===3,`Wachstum: ${welt.schritte} Schritte bis gestern, ${welt.inArbeit} Baustellen in Arbeit heute`);

/* Gedanke leeren und Stimmung ändern bleibt erhalten nach Neuladen */
await seite.reload();
await seite.waitForSelector('#eintragen .chip');
pruefe(await seite.getAttribute('.chip[data-id=yoga]','aria-pressed')==='true','Nach Neuladen: Yoga noch angehakt');
pruefe(await seite.inputValue('#eintragen textarea')==='Der Himmel war klar.','Nach Neuladen: Gedanke noch da');

/* Schreibanlass: vorgestern, Frage des Tages, andere Frage, mit Gedanke gespeichert */
await seite.click('[data-tag="-1"]');await seite.click('[data-tag="-1"]');
const {erste,zweite}=await seite.evaluate(async()=>{const m=await import('./src/growth/schreibanlaesse.js');return {erste:m.frageFuer('2026-12-06',0),zweite:m.frageFuer('2026-12-06',1)}});
await seite.click('.innen');
pruefe((await seite.textContent('.anlass p'))===erste&&await seite.isHidden('.innen')&&await seite.isVisible('.anlass [data-anlass]')&&await seite.isVisible('[data-ohne]'),'Gedankenanstoß: Frage über dem Feld, Pille weg, Mischen und × daneben: '+erste);
pruefe(!JSON.parse(await ladeStand()).eintraege['2026-12-06'],'Nur eine Frage ohne Gedanke legt keinen Tag an');
{
  const t=await seite.locator('.anlass p').boundingBox(),m=await seite.locator('.anlass [data-anlass]').boundingBox(),x=await seite.locator('[data-ohne]').boundingBox();
  const mitte=Math.max(Math.abs((m.y+m.height/2)-(t.y+t.height/2)),Math.abs((x.y+x.height/2)-(t.y+t.height/2)));
  pruefe(mitte<=1&&Math.abs(m.width-x.width)<0.5&&Math.abs(m.height-x.height)<0.5,`Mischen und × gleich groß (${Math.round(m.width)} px) und mittig neben der Frage (Abweichung ${mitte.toFixed(1)} px)`);
}
const vorher={k:await seite.locator('.anlass').boundingBox(),f:await seite.locator('#eintragen textarea').boundingBox()};
await seite.click('.anlass [data-anlass]');
pruefe((await seite.textContent('.anlass p'))===zweite,'Mischen: andere Frage: '+zweite);
{
  const k=await seite.locator('.anlass').boundingBox(),f=await seite.locator('#eintragen textarea').boundingBox();
  pruefe(k.height===vorher.k.height&&f.y===vorher.f.y,`Mischen: die Kiste bleibt ${k.height} px hoch, das Feld darunter bewegt sich nicht`);
  const r=await seite.evaluate(async()=>{const {FRAGEN}=await import('./src/growth/schreibanlaesse.js');const p=document.querySelector('.anlass p'),k=document.querySelector('.anlass'),alt=p.textContent,z=parseFloat(getComputedStyle(p).lineHeight);
    let zuLang=0,hoehen=new Set(),mitte=0;for(const q of [...FRAGEN,'Kurz?']){p.textContent=q;if(p.scrollHeight>2*z+1)zuLang++;hoehen.add(k.getBoundingClientRect().height);const a=p.getBoundingClientRect(),b=k.getBoundingClientRect();mitte=Math.max(mitte,Math.abs((a.top+a.bottom)-(b.top+b.bottom))/2)}
    p.textContent=alt;return {zuLang,hoehen:hoehen.size,mitte}});
  pruefe(r.zuLang===0&&r.hoehen===1&&r.mitte<=1,`Jede Frage passt in zwei Zeilen, kurze und lange Fragen haben dieselbe Kistenhöhe und stehen mittig (zu lang: ${r.zuLang}, Höhen: ${r.hoehen})`);
}
await seite.fill('#eintragen textarea','Eine Antwort.');
await seite.clock.runFor(1200);
await seite.waitForFunction(async()=>{const s=await (await import('./src/data/speicher.js')).ladeStand();return s.eintraege['2026-12-06']?.gedanke==='Eine Antwort.'});
pruefe(JSON.parse(await ladeStand()).eintraege['2026-12-06'].frage===zweite,'Die Frage ist mit dem Gedanken gespeichert');
await seite.reload();await seite.waitForSelector('#eintragen .chip');
await seite.click('[data-tag="-1"]');await seite.click('[data-tag="-1"]');
pruefe((await seite.textContent('.anlass p'))===zweite&&await seite.inputValue('#eintragen textarea')==='Eine Antwort.','Nach Neuladen: Frage und Gedanke stehen da');
await seite.click('[data-ohne]');
await seite.waitForFunction(async()=>{const s=await (await import('./src/data/speicher.js')).ladeStand();return !('frage' in s.eintraege['2026-12-06'])});
pruefe(await seite.isHidden('.anlass')&&await seite.isVisible('.innen'),'Ohne Frage (×): Frage weg, auch im Speicher, die Pille ist wieder da');
await seite.click('[data-heute]');

/* Fertig: Lichtzeichen, dann die Karte */
await seite.screenshot({path:process.env.BILD||'/tmp/lichtung-eintragen.png'});
await seite.click('[data-fertig]');
pruefe(await seite.isVisible('.lichtschleier')&&!/Angekommen/.test(await seite.textContent('#views')),'Lichtschleier erscheint, ohne Text');
await seite.clock.runFor(1400);
await seite.waitForFunction(()=>location.hash==='#ort');
pruefe(await seite.isVisible('#ort canvas')&&await seite.isVisible('.lichtschleier.geht'),'Auf der Karte ist der Schleier noch da und löst sich dort auf');
await seite.screenshot({path:(process.env.BILD||'/tmp/lichtung-eintragen.png').replace('.png','-karte.png')});
await seite.clock.runFor(3000);
pruefe(await seite.locator('.lichtschleier').count()===0,'Danach ist der Schleier weg');
pruefe(/8\. Dezember/.test(await seite.textContent('#ort .txt')),'Auch die Karte zeigt um 0:30 noch den Vortag: '+await seite.textContent('#ort .txt'));
await seite.click('.tabs a[data-view=eintragen]');
await seite.waitForSelector('#eintragen .chip');
pruefe(await seite.textContent('.tagname')==='Heute','Beim nächsten Öffnen wieder heute');

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
