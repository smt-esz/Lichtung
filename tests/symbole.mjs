/* Browser-Test für Paket 7b: Symbole zeichnen, Auswahlfenster, Speichern, Sicherung, Zieldatei, Liste.
   Aufruf: NODE_PATH=$(npm root -g) node tests/symbole.mjs   (Bild: BILD=/ordner) */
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
const bild=n=>process.env.BILD?{path:`${process.env.BILD}/${n}.png`}:null;

const browser=await chromium.launch();
const kontext=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await kontext.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
const seite=await kontext.newPage();
seite.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
seite.on('console',m=>{if(m.type()==='error'){console.log('Konsole:',m.text());fehler++}});
await seite.clock.install({time:new Date(2026,11,8,10,0)});
await seite.goto(basis+'#rueckblick');
await seite.evaluate(async()=>{
  const {testStand}=await import('./tests/testdaten-rueckblick.mjs');
  const {ersetzeStand}=await import('./src/data/speicher.js');
  await ersetzeStand(testStand());
});
await seite.reload();
await seite.waitForSelector('#rueckblick .raster .punkt');

/* 1. Jeder Schlüssel der Bibliothek zeichnet ein sichtbares Symbol (Pixel zählen) */
const leer=await seite.evaluate(async()=>{
  const {SYMBOLE}=await import('./src/ui/symbolliste.js');
  const {symbol}=await import('./src/ui/symbole.js');
  const leer=[];
  for(const s of SYMBOLE){
    const svg=symbol(null,'',s.k);
    if(svg.classList.contains('ersatz')){leer.push(s.k+' (Ersatz)');continue}
    svg.setAttribute('width',48);svg.setAttribute('height',48);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('color','#000');
    const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML.replace('currentColor','#000'));
    const img=new Image();await new Promise((ok,nein)=>{img.onload=ok;img.onerror=()=>nein(new Error(s.k));img.src=url});
    const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.drawImage(img,0,0,48,48);
    const d=x.getImageData(0,0,48,48).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>128)n++;
    if(n<60||n>1500)leer.push(`${s.k} (${n} Pixel)`);
  }
  return leer;
});
pruefe(leer.length===0,'Alle Symbole der Bibliothek zeichnen sichtbar'+(leer.length?': '+leer.join(', '):''));
const unbekannt=await seite.evaluate(async()=>{
  const {symbol}=await import('./src/ui/symbole.js');
  const a=symbol('gibts-nicht','Zebra','auch-nicht'),b=symbol('gitarre','x','auch-nicht'),c=symbol('gitarre','Gitarre','keins'),d=symbol('fruehstueck-vorbereiten','F');
  return [a.classList.contains('ersatz')&&a.textContent==='Z',b.dataset.symbol==='gitarre',c.classList.contains('ersatz')&&c.textContent==='G',d.dataset.symbol==='fruehstueck'];
});
pruefe(unbekannt.join()==='true,true,true,true','Unbekannter Schlüssel: Ersatz oder id-Symbol, "keins" erzwingt den Buchstaben, alter Schlüssel über Alias');

/* 2. Raster zeigt Bibliothekssymbole für die Standard-Aktivitäten (über die id) */
const rasterSymbole=await seite.$$eval('#rueckblick .raster .name:not(.stimmungsname) .symbol',s=>s.map(x=>x.dataset.symbol||'Ersatz'));
pruefe(rasterSymbole.join()==='gitarre,yoga,radfahren,lesen,putzen,bad-putzen,fruehstueck','Raster: '+rasterSymbole.join());
const spalte=await seite.$$eval('#rueckblick .raster .punktzelle',z=>z.map(c=>c.getBoundingClientRect()).filter(r=>r.width>0));
pruefe(spalte.length>0,`Tagesspalten im Raster (390 px Breite): ${Math.round(Math.min(...spalte.map(r=>r.width)))} x ${Math.round(Math.min(...spalte.map(r=>r.height)))} px kleinste Tippfläche`);

/* 3. Liste im Fach: Auswahl setzt das Symbol */
await seite.click('#rueckblick .fach-ziele summary');
await seite.waitForSelector('#rueckblick .aktliste .aktzeile');
const namen=await seite.$$eval('#rueckblick .aktzeilen:not(.aus) .aktzeile .text',z=>z.map(x=>x.textContent));
pruefe(namen.join()==='Gitarre,Yoga,Radfahren,Lesen,Putzen,Bad putzen,Frühstück vorbereiten','Liste: alle aktiven Aktivitäten');
pruefe((await seite.$$eval('#rueckblick .aktzeilen.aus .aktzeile .text',z=>z.map(x=>x.textContent))).join()==='Schwimmen','Ausgeblendete stehen darunter: Schwimmen');
await seite.click('#rueckblick .aktzeile[data-id="gitarre"]');
await seite.waitForSelector('.symbolwahl .swzelle');
pruefe(await seite.getAttribute('.symbolwahl','role')==='dialog','Auswahlfenster ist ein Dialog');
pruefe(await seite.isVisible('.swvorschlag')&&(await seite.$$eval('.swvorschlag .swzelle',z=>z.map(x=>x.dataset.k))).includes('gitarre'),'Vorschlag oben enthält die Gitarre');
pruefe(await seite.getAttribute('.swzelle[data-k="gitarre"]','aria-pressed')==='true','Aktuelles Symbol ist markiert');
const kategorien=await seite.$$eval('.swinhalt h4',h=>h.map(x=>x.textContent));
pruefe(kategorien.length===10&&kategorien[0]==='Bewegung','Zehn Kategorien: '+kategorien.join(' | '));
if(bild('auswahl'))await seite.screenshot(bild('auswahl'));
/* Suche */
await seite.fill('.swsuche','klavier');
pruefe((await seite.$$eval('.swinhalt .swzelle',z=>z.map(x=>x.dataset.k)))[0]==='klavier','Suche "klavier" findet das Klavier zuerst');
await seite.fill('.swsuche','qqqqq');
pruefe(await seite.locator('.swleer').count()===1,'Suche ohne Treffer: freundlicher Hinweis');
await seite.fill('.swsuche','klavier');
await seite.click('.swinhalt .swzelle[data-k="klavier"]');
await seite.waitForSelector('.symbolwahl',{state:'detached'});
const gespeichert=await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).aktivitaeten.find(a=>a.id==='gitarre').symbol);
pruefe(gespeichert==='klavier','Wahl gespeichert: symbol = '+gespeichert);
pruefe(await seite.getAttribute('#rueckblick .aktzeile[data-id="gitarre"] .symbol','data-symbol')==='klavier','Liste zeigt das neue Symbol');
pruefe(await seite.getAttribute('#rueckblick .raster .name:not(.stimmungsname) .symbol','data-symbol')==='klavier','Raster zeigt das neue Symbol');

/* 4. Schließen und Escape ändern nichts */
await seite.click('#rueckblick .aktzeile[data-id="yoga"]');
await seite.waitForSelector('.symbolwahl');
await seite.keyboard.press('Escape');
await seite.waitForSelector('.symbolwahl',{state:'detached'});
await seite.click('#rueckblick .aktzeile[data-id="yoga"]');
await seite.click('.swzu');
await seite.waitForSelector('.symbolwahl',{state:'detached'});
pruefe(await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).aktivitaeten.find(a=>a.id==='yoga').symbol)===undefined,'Escape und Schließen lassen alles, wie es war');

/* 5. "Kein Symbol" zeigt den Anfangsbuchstaben, auch wenn die id ein Symbol hätte */
await seite.click('#rueckblick .aktzeile[data-id="lesen"]');
await seite.click('.swkein');
await seite.waitForSelector('.symbolwahl',{state:'detached'});
pruefe(await seite.evaluate(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).aktivitaeten.find(a=>a.id==='lesen').symbol)==='keins','Kein Symbol: gespeichert als "keins"');
pruefe(await seite.locator('#rueckblick .aktzeile[data-id="lesen"] .symbol.ersatz').count()===1&&await seite.textContent('#rueckblick .aktzeile[data-id="lesen"] .symbol text')==='L','Stattdessen steht das L im Ring');

/* 6. Ausgeblendete behalten ihr Symbol und lassen sich ändern */
await seite.click('#rueckblick .aktzeile[data-id="schwimmen"]');
await seite.click('.swzelle[data-k="meer"]');
await seite.waitForSelector('.symbolwahl',{state:'detached'});
pruefe(await seite.evaluate(async()=>{const a=(await (await import('./src/data/speicher.js')).ladeStand()).aktivitaeten.find(a=>a.id==='schwimmen');return a.symbol==='meer'&&a.aktiv===false}),'Ausgeblendete Aktivität: Symbol gesetzt, bleibt ausgeblendet');

/* 7. Symbol übersteht Sicherung, Löschen, Einspielen und eine Zieldatei ohne Symbol */
const rund=await seite.evaluate(async()=>{
  const sp=await import('./src/data/speicher.js'),fm=await import('./src/data/format.js'),zl=await import('./src/data/ziele.js');
  const text=fm.sicherungAlsText(await sp.ladeStand(),new Date());
  await sp.loescheAlles();
  await sp.ersetzeStand(fm.leseSicherung(text).stand);
  const s1=await sp.ladeStand();
  const ziele=zl.leseZiele(JSON.stringify({app:'lichtung',art:'ziele',formatVersion:1,aktivitaeten:[{name:'Gitarre'},{name:'Lesen'},{name:'Schwimmen'}]}));
  const {aktivitaeten}=zl.wendeZieleAn(s1.aktivitaeten,ziele);
  const sym=id=>aktivitaeten.find(a=>a.id===id)?.symbol;
  return {nachImport:[s1.aktivitaeten.find(a=>a.id==='gitarre').symbol,s1.aktivitaeten.find(a=>a.id==='lesen').symbol,s1.aktivitaeten.find(a=>a.id==='schwimmen').symbol],nachZiele:[sym('gitarre'),sym('lesen'),sym('schwimmen')],
    zieltext:zl.zieleAlsText(aktivitaeten).includes('"symbol": "klavier"')};
});
pruefe(rund.nachImport.join()==='klavier,keins,meer','Sicherung, Löschen, Einspielen: Symbole bleiben ('+rund.nachImport.join()+')');
pruefe(rund.nachZiele.join()==='klavier,keins,meer'&&rund.zieltext,'Zieldatei ohne Symbole lässt die Symbole stehen und gibt sie wieder aus');

/* 8. Zieldatei einspielen: Vorschlag je neue Aktivität, ändern möglich, unbekannter Schlüssel ohne Absturz */
const ziele={app:'lichtung',art:'ziele',formatVersion:1,aktivitaeten:[
  {name:'Gitarre'},{name:'Meditation'},{name:'Spanisch lernen'},{name:'Zebrapflege',symbol:'gibt-es-nicht'},{name:'Xyzzy'},{name:'Lesen',symbol:'buecher'}]};
await seite.click('[data-tun="ziele"]');
await seite.fill('.sichern textarea',JSON.stringify(ziele));
await seite.click('.sichern .frage [data-a="ja"]');
await seite.waitForSelector('.symbolvorschau .aktzeile');
const vorschau=await seite.$$eval('.symbolvorschau .aktzeile',z=>z.map(x=>x.querySelector('.text').textContent+':'+(x.querySelector('.symbol').dataset.symbol||'Ersatz')));
pruefe(vorschau.join()==='Meditation:meditieren,Spanisch lernen:sprachen,Zebrapflege:Ersatz,Xyzzy:Ersatz','Vorschläge für neue Aktivitäten: '+vorschau.join());
pruefe(/kennt die App das Symbol "gibt-es-nicht" nicht/.test(await seite.textContent('.sichern .frage p')),'Hinweis zum unbekannten Schlüssel');
if(bild('zieldatei'))await seite.screenshot(bild('zieldatei'));
await seite.click('.symbolvorschau .aktzeile[data-id="meditation"]');       // ändern: Vorschlag ersetzen
await seite.click('.swzelle[data-k="herz"]');
await seite.waitForSelector('.symbolwahl',{state:'detached'});
await seite.click('.symbolvorschau .aktzeile[data-id="xyzzy"]');            // Wählen bei Aktivität ohne Vorschlag
await seite.click('.swkein');
await seite.waitForSelector('.symbolwahl',{state:'detached'});
await seite.click('.sichern .frage [data-a="ja"]');
await seite.waitForFunction(()=>/Vorhaben übernommen/.test(document.querySelector('.sichern .meldung').textContent));
const nach=await seite.evaluate(async()=>Object.fromEntries((await (await import('./src/data/speicher.js')).ladeStand()).aktivitaeten.map(a=>[a.id,a.symbol??null])));
pruefe(nach.meditation==='herz'&&nach['spanisch-lernen']==='sprachen','Geändert und übernommen: Meditation herz, Spanisch sprachen');
pruefe(nach.zebrapflege===null,'Unbekannter Schlüssel wird nicht gespeichert, Ersatzsymbol');
pruefe(nach.xyzzy==='keins','Kein Symbol gewählt: keins');
pruefe(nach.gitarre==='klavier'&&nach.lesen==='buecher','Vorhandene Symbole bleiben, ausdrückliches Symbol aus der Zieldatei gilt (Lesen: buecher)');
pruefe(await seite.waitForSelector('#rueckblick .aktzeile[data-id="meditation"] .symbol[data-symbol="herz"]',{timeout:3000}).then(()=>true,()=>false),'Liste zeigt die neuen Aktivitäten mit Symbol');

/* 9. Schlüsselliste zum Kopieren */
await seite.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(basis).origin}).catch(()=>{});
await seite.click('[data-kopieren]');
await seite.waitForFunction(()=>document.querySelector('.aktmeldung').textContent.length>0);
const gekopiert=await seite.evaluate(()=>navigator.clipboard.readText().catch(()=>null));
const feldText=await seite.inputValue('.schluesseltext');
const text=gekopiert||feldText;
pruefe(/^gitarre: Gitarre/m.test(text)&&text.split('\n').length>140,'Schlüsselliste ('+(gekopiert?'Zwischenablage':'Textfeld zum Markieren')+', '+text.split('\n').length+' Zeilen)');

/* 10. Zieldatei mit nur unbekanntem Schlüssel und Standardliste: kein Absturz, kein Konsolenfehler (Fehler zählt der Hörer oben) */
await seite.reload();
await seite.waitForSelector('#rueckblick .raster .punkt');
pruefe(true,'Nach dem Neuladen keine Konsolenfehler');
/* v165: Umbenennen. Die id bleibt, alle Einträge bleiben am Vorhaben. */
{
  await seite.goto(basis+'#rueckblick');
  await seite.evaluate(async()=>{const {testStand}=await import('./tests/testdaten-rueckblick.mjs');await (await import('./src/data/speicher.js')).ersetzeStand(testStand())});
  await seite.reload();await seite.waitForSelector('#rueckblick .raster .punkt');
  const hol=()=>seite.evaluate(async()=>{const s=await (await import('./src/data/speicher.js')).ladeStand();return {a:s.aktivitaeten,e:JSON.stringify(s.eintraege)}});
  const auf=async()=>{if(!await seite.isVisible('#rueckblick .aktliste .aktzeile'))await seite.click('#rueckblick .fach-ziele summary');await seite.click('#rueckblick .aktzeile[data-id="yoga"]');await seite.waitForSelector('.swnamensfeld')};
  const vor=await hol();
  await auf();if(bild('umbenennen'))await seite.screenshot(bild('umbenennen'));
  pruefe(await seite.inputValue('.swnamensfeld')==='Yoga','Umbenennen: der Name steht im Fenster');
  await seite.fill('.swnamensfeld','lesen');await seite.click('.swzu');
  pruefe(await seite.isVisible('.swnamenshinweis.fehler')&&/anderes Vorhaben/.test(await seite.textContent('.swnamenshinweis')),'Umbenennen: doppelter Name geht nicht, das Fenster bleibt offen');
  if(bild('umbenennen2'))await seite.screenshot(bild('umbenennen2'));
  await seite.fill('.swnamensfeld','Schwimmen');await seite.click('.swzu');pruefe(/ausgeblendetes/.test(await seite.textContent('.swnamenshinweis')),'auch nicht der eines ausgeblendeten');
  await seite.fill('.swnamensfeld','  ');await seite.click('.swzu');pruefe(await seite.isVisible('.swnamenshinweis.fehler'),'leer geht auch nicht');
  await seite.keyboard.press('Escape');await seite.waitForSelector('.symbolwahl',{state:'detached'});
  pruefe(JSON.stringify(await hol())===JSON.stringify(vor),'Escape ändert nichts');
  await auf();await seite.fill('.swnamensfeld','Laufen im Park');await seite.press('.swnamensfeld','Enter');await seite.waitForSelector('.symbolwahl',{state:'detached'});
  await seite.waitForFunction(()=>[...document.querySelectorAll('#rueckblick .aktzeile .text')].some(x=>x.textContent==='Laufen im Park'));
  const nach=await hol(),y=nach.a.find(a=>a.id==='yoga'),y0=vor.a.find(a=>a.id==='yoga');
  pruefe(y.name==='Laufen im Park'&&y.symbol===y0.symbol&&y.proWoche===y0.proWoche&&nach.a.length===vor.a.length&&nach.e===vor.e,'Umbenannt: Kennung, Symbol, Wochenzahl und alle Einträge bleiben');
  await seite.waitForFunction(()=>document.querySelector('#rueckblick .raster').innerHTML.includes('Laufen im Park'));pruefe(true,'Der Rückblick zeigt den neuen Namen');
  await auf();await seite.fill('.swnamensfeld','Klavier spielen');await seite.click('.swvorschlag .swzelle[data-k="klavier"]');await seite.waitForSelector('.symbolwahl',{state:'detached'});
  await seite.waitForFunction(()=>[...document.querySelectorAll('#rueckblick .aktzeile .text')].some(x=>x.textContent==='Klavier spielen'));
  const z=(await hol()).a.find(a=>a.id==='yoga');pruefe(z.name==='Klavier spielen'&&z.symbol==='klavier','Name und Symbol in einem Zug, die Vorschläge folgen dem neuen Namen');
  await seite.evaluate(()=>{location.hash='#eintragen'});await seite.waitForSelector('#eintragen .chip[data-id="yoga"]');
  await seite.waitForFunction(()=>document.querySelector('#eintragen .chip[data-id="yoga"]').getAttribute('aria-label')==='Klavier spielen');pruefe(true,'Heute zeigt den neuen Namen');
}
await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles grün');
process.exit(fehler?1:0);
