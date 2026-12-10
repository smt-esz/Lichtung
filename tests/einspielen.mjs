/* Browser-Test für das Einspielen einer Sicherung (v110): Zusammenfassung, Frage nach der Welt, aus dem Fach Sichern und aus dem Onboarding.
   Die Testdatei ist erfunden, mit dem Aufbau einer echten Sicherung (Lichtung, drei gemerkte Welten).
   Aufruf: NODE_PATH=$(npm root -g) node tests/einspielen.mjs */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');

const wurzel=new URL('..',import.meta.url).pathname;
const DATEI=join(wurzel,'tests/daten/sicherung-lichtung-drei-welten.json');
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
const neu=async()=>{const s=await browser.newPage({viewport:{width:390,height:844}});s.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});return s};
const stand=s=>s.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const x=await sp.ladeStand(),m=await sp.ladeMeta();
  return {welt:x.wachstum.welt??'standard',frueher:Object.keys(x.wachstum.frueher||{}).sort().join('+'),tage:Object.keys(x.eintraege).length,html:document.documentElement.dataset.welt??'standard',fertig:m.onboardingFertig===true}});
const bisVorhaben=async(s,welt)=>{
  await s.goto(basis);await s.waitForSelector('.onboarding');
  for(let i=0;i<14&&await s.evaluate(()=>document.querySelector('.onboarding')?.dataset.schritt==='willkommen');i++)await s.click('[data-weiter]',{timeout:20000});
  await s.click(`.onboarding .weltkachel[data-weltwahl=${welt}]`);await s.click(`.weltfenster [data-weltja=${welt}]`);await s.waitForSelector('.weltfenster',{state:'detached'});
  await s.click('[data-weiter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Stimmung');
  await s.click('[data-weiter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Vorhaben');
};

/* 1. Onboarding nach einem Neustart, Zauberland gewählt: Knopf "Sicherung einspielen", dann woanders weiter (Meer, wie damals) */
{
  const s=await neu();await bisVorhaben(s,'fantasy');
  const [ch]=await Promise.all([s.waitForEvent('filechooser'),s.click('[data-ob-sicherung]')]);await ch.setFiles(DATEI);
  await s.waitForSelector('.einspielen .wfblatt');
  const zeilen=await s.$$eval('.einspielen .ezliste li',l=>l.map(x=>x.textContent));
  pruefe(zeilen[0]==='3 Tage mit Einträgen, vom 8. Dezember 2026 bis 10. Dezember 2026'&&zeilen.includes('7 Vorhaben')&&zeilen.includes('2 Gedanken'),'Die Zusammenfassung nennt Tage, Vorhaben und Gedanken ('+zeilen.join(' | ')+')');
  pruefe(await s.isVisible('.einspielen [data-weg=dazu]')&&await s.isVisible('.einspielen [data-weg=ersetzen]'),'Zwei Wege: Einträge dazuholen und alles ersetzen');
  await s.click('.einspielen [data-weg=ersetzen]');
  pruefe(/Zuletzt warst du in der Lichtung\./.test(await s.textContent('.einspielen'))&&(await s.textContent('.einspielen .wfja'))==='Zurück in die Lichtung','Die Frage nennt die Welt von damals');
  pruefe(await s.isHidden('.ezwelten'),'Die anderen Welten kommen erst mit "Woanders weitermachen"');
  await s.click('.ezwoanders');
  pruefe((await s.textContent('.ezwelten [data-einspielen=meer]'))==='Ins Meer, wie du es verlassen hast','Eine gemerkte Welt heißt "wie du es verlassen hast"');
  await s.click('.ezwelten [data-einspielen=meer]');await s.waitForSelector('.onboarding',{state:'detached'});
  const st=await stand(s);
  pruefe(st.welt==='meer'&&st.html==='meer'&&st.tage===3&&st.fertig,'Eingespielt, ins Meer umgezogen, Onboarding vorbei ('+JSON.stringify(st)+')');
  pruefe(st.frueher==='fantasy+standard+urzeit','Die Lichtung ist jetzt gemerkt, die anderen bleiben gemerkt');
  await s.close();
}
/* 2. Onboarding, Urzeit gewählt: die Sicherung als Text ins Vorhaben-Feld eingefügt, dann zurück in die Lichtung */
{
  const s=await neu();await bisVorhaben(s,'urzeit');
  await s.click('.zieleingabe .wege button:has-text("Text einfügen")');
  await s.fill('.zieleingabe textarea',await readFile(DATEI,'utf8'));
  await s.click('.zieleingabe .textweg button.primary');await s.waitForSelector('[data-sicherung-ein]');
  pruefe(/ganze Sicherung/.test(await s.textContent('.zieleingabe .obmeldung')),'Im Vorhaben-Feld wird die Sicherung erkannt und zum Einspielen angeboten');
  await s.click('[data-sicherung-ein]');await s.click('.einspielen [data-weg=ersetzen]');await s.click('.einspielen .wfja');await s.waitForSelector('.onboarding',{state:'detached'});
  const st=await stand(s);
  pruefe(st.welt==='standard'&&st.html==='standard'&&st.tage===3&&st.frueher==='fantasy+meer+urzeit','Zurück in der Lichtung, gemerkte Welten wie in der Datei ('+JSON.stringify(st)+')');
  await s.close();
}
/* 3. Gewachsene Meer-Welt, Einspielen über das Fach Sichern: Abbrechen ändert nichts, Einspielen ersetzt */
{
  const s=await neu();
  await s.addInitScript(()=>localStorage.setItem('lichtung-ohne-onboarding','1'));
  await s.goto(basis);await s.waitForTimeout(500);
  await s.evaluate(async()=>{const {ersetzeStand,setzeMeta}=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');const {wachstumFuerWelt}=await import('./src/growth/welt.js');
    const st=beispielStand({tage:20,bis:new Date()});st.wachstum=wachstumFuerWelt(st.wachstum,'meer');await ersetzeStand(st);await setzeMeta({onboardingFertig:true})});
  await s.goto(basis+'#rueckblick');await s.waitForSelector('#rueckblick .fach-sichern');
  await s.evaluate(()=>document.querySelector('#rueckblick .fach-sichern').open=true);
  let [ch]=await Promise.all([s.waitForEvent('filechooser'),s.click('[data-tun=import]')]);await ch.setFiles(DATEI);
  await s.click('.einspielen .wfzu');await s.waitForSelector('.einspielen',{state:'detached'});
  pruefe((await stand(s)).welt==='meer','Abbrechen lässt die gewachsene Welt, wie sie ist');
  [ch]=await Promise.all([s.waitForEvent('filechooser'),s.click('[data-tun=import]')]);await ch.setFiles(DATEI);
  await s.click('.einspielen [data-weg=ersetzen]');await s.click('.einspielen .wfja');
  await s.waitForFunction(()=>/Sicherung eingespielt/.test(document.querySelector('.fach-sichern .meldung').textContent));
  const st=await stand(s);
  pruefe(st.welt==='standard'&&st.tage===3&&st.frueher==='fantasy+meer+urzeit','Über das Fach Sichern: die Sicherung ersetzt die Meer-Welt ('+JSON.stringify(st)+')');
  await s.close();
}
/* 4. Ganz von vorn anfangen (v110, für alle im Fach Sichern): Rückfrage, alles weg, die Begrüßung kommt wieder */
{
  const s=await neu();
  await s.goto(basis);await s.waitForTimeout(500);
  await s.evaluate(async()=>{const {ersetzeStand,setzeMeta}=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');
    await ersetzeStand(beispielStand({tage:10,bis:new Date()}));await setzeMeta({onboardingFertig:true,waldGelichtet:true})});
  await s.goto(basis+'#rueckblick');await s.reload();await s.waitForSelector('#rueckblick .fach-sichern');
  await s.evaluate(()=>document.querySelector('#rueckblick .fach-sichern').open=true);
  await s.click('[data-tun=vonVorn]');
  pruefe(/noch keine Sicherung/.test(await s.textContent('.fach-sichern .frage p')),'Die Rückfrage warnt, wenn es noch keine Sicherung gibt');
  await s.click('.fach-sichern .frage [data-a=nein]');
  pruefe((await stand(s)).tage>0,'Abbrechen löscht nichts');
  await s.click('[data-tun=vonVorn]');
  await Promise.all([s.waitForNavigation(),s.click('.fach-sichern .frage [data-a=ja]')]);
  await s.waitForSelector('.onboarding',{timeout:15000});
  const st=await stand(s);
  pruefe(st.tage===0&&st.welt==='standard'&&!st.fertig,'Nach dem Neustart: keine Einträge, Lichtung, Begrüßung ist wieder da');
  pruefe((await s.textContent('.onboarding h2'))==='Herzlich willkommen in der Lichtung','Die Story beginnt von vorn');
  await s.close();
}
/* 5. v112: Einträge dazuholen über das Fach Sichern. Gewachsene Meer-Welt mit Haus. Die Sicherung (erfunden) hat ältere Tage,
   einen Tag, der anders in der App steht, und ein Vorhaben, das die App nicht kennt. Die Karte wächst mit, Welt und Haus bleiben. */
{
  const s=await neu();
  await s.addInitScript(()=>localStorage.setItem('lichtung-ohne-onboarding','1'));
  await s.goto(basis);await s.waitForTimeout(500);
  const {text,neu:neueTage}=await s.evaluate(async()=>{
    const {ersetzeStand,setzeMeta}=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');
    const {wachstumFuerWelt}=await import('./src/growth/welt.js');const {sicherungAlsText}=await import('./src/data/format.js');
    const app=beispielStand({tage:20,bis:new Date()});app.wachstum={...wachstumFuerWelt(app.wachstum,'meer'),geschenk:true};
    await ersetzeStand(app);await setzeMeta({onboardingFertig:true});
    const alt=beispielStand({tage:15,bis:new Date(Date.now()-40*864e5),saat:3});
    alt.aktivitaeten.push({id:'toepfern',name:'Töpfern',bereich:'aktivitaet',aktiv:true});
    for(const e of Object.values(alt.eintraege))e.erledigt=[...e.erledigt,'toepfern'];
    const gleich=Object.keys(app.eintraege).sort()[3];
    alt.eintraege[gleich]={...app.eintraege[gleich],gedanke:'Aus der Sicherung.',erledigt:['toepfern']};
    return {text:sicherungAlsText(alt),neu:Object.keys(alt.eintraege).filter(d=>!app.eintraege[d]).length};
  });
  const welt=()=>s.evaluate(async()=>{const {ladeStand}=await import('./src/data/speicher.js');const {berechneWelt}=await import('./src/growth/welt.js');
    const st=await ladeStand(),w=berechneWelt(st);
    return {welt:st.wachstum.welt,haus:!!w.geschenk,schritte:w.schritteGesamt,fertig:w.fertig.length,tage:Object.keys(st.eintraege).length,
      toepfern:st.aktivitaeten.find(a=>a.id==='toepfern')?.aktiv??null,gedanken:Object.values(st.eintraege).filter(e=>e.gedanke==='Aus der Sicherung.').length}});
  const vorher=await welt();
  await s.goto(basis+'#rueckblick');await s.waitForSelector('#rueckblick .fach-sichern');
  await s.evaluate(()=>document.querySelector('#rueckblick .fach-sichern').open=true);
  const [ch]=await Promise.all([s.waitForEvent('filechooser'),s.click('[data-tun=import]')]);
  await ch.setFiles({name:'alt.json',mimeType:'application/json',buffer:Buffer.from(text)});
  await s.click('.einspielen [data-weg=dazu]');await s.waitForSelector('.einspielen .wfblatt[data-schritt=dazu]');
  pruefe((await s.$$('.einspielen .ezkonflikt')).length===1,'Ein Tag steht anders in der App und wird zur Wahl gestellt');
  pruefe(await s.getAttribute('.ezfassung[data-quelle=app]','aria-pressed')==='true','Vorgewählt ist der Tag aus der App');
  pruefe(/Aus der Sicherung\./.test(await s.textContent('.ezfassung[data-quelle=sicherung]'))&&/Töpfern/.test(await s.textContent('.ezfassung[data-quelle=sicherung]')),'Die Fassung aus der Sicherung zeigt Gedanke und Vorhaben');
  pruefe(await s.getAttribute('.ezpille[data-vorhaben=toepfern]','aria-pressed')==='true','Das unbekannte Vorhaben steht zur Wahl, vorgewählt wie in der Sicherung');
  await s.click('.ezfassung[data-quelle=sicherung]');
  pruefe(await s.getAttribute('.ezfassung[data-quelle=app]','aria-pressed')==='false','Antippen wechselt die Wahl');
  if(process.env.BILD)await s.screenshot({path:process.env.BILD});
  await s.click('.einspielen [data-weg=uebernehmen]');
  await s.waitForFunction(()=>/Tage dazugeholt/.test(document.querySelector('.fach-sichern .meldung').textContent));
  const nachher=await welt();
  pruefe((await s.textContent('.fach-sichern .meldung')).startsWith(`${neueTage+1} Tage dazugeholt`),'Die Meldung zählt die dazugeholten Tage');
  pruefe(nachher.welt==='meer'&&nachher.haus&&nachher.tage===vorher.tage+neueTage,'Welt und Haus bleiben, die alten Tage sind dazu ('+JSON.stringify({vorher,nachher})+')');
  pruefe(nachher.schritte>vorher.schritte&&nachher.fertig>vorher.fertig,'Die Karte wächst mit den alten Tagen weiter');
  pruefe(nachher.toepfern===true&&nachher.gedanken===1,'Gewählter Tag und gewähltes Vorhaben sind übernommen');
  await s.close();
}
/* 6. v112: im Onboarding (Zauberland gewählt) Einträge dazuholen: die Welt bleibt, das Haus steht, die Vorschlagsliste fällt weg */
{
  const s=await neu();await bisVorhaben(s,'fantasy');
  const [ch]=await Promise.all([s.waitForEvent('filechooser'),s.click('[data-ob-sicherung]')]);await ch.setFiles(DATEI);
  await s.click('.einspielen [data-weg=dazu]');await s.waitForSelector('.einspielen .wfblatt[data-schritt=dazu]');
  pruefe((await s.$$('.einspielen .ezkonflikt')).length===0&&(await s.$$('.einspielen .ezpille')).length===7,'Im Onboarding: keine Tage zur Wahl, alle Vorhaben der Sicherung zum Anklicken');
  await s.click('.ezpille[data-vorhaben=musik]');
  await s.click('.einspielen [data-weg=uebernehmen]');await s.waitForSelector('.onboarding',{state:'detached'});
  const st=await s.evaluate(async()=>{const sp=await import('./src/data/speicher.js');const x=await sp.ladeStand(),m=await sp.ladeMeta();
    return {welt:x.wachstum.welt,haus:x.wachstum.geschenk===true,tage:Object.keys(x.eintraege).length,ids:x.aktivitaeten.map(a=>a.id+(a.aktiv?'':'-ruht')).join(' '),fertig:m.onboardingFertig,hinweis:m.geschenkHinweis}});
  pruefe(st.welt==='fantasy'&&st.haus&&st.tage===3&&st.fertig,'Zauberland bleibt, Haus steht, drei Tage da, Onboarding vorbei ('+JSON.stringify(st)+')');
  pruefe(!/gitarre|yoga/.test(st.ids)&&!/musik /.test(st.ids+' '),'Keine Vorschläge aus der App, abgewähltes Vorhaben ruht oder fehlt ('+st.ids+')');
  await s.close();
}
/* 7. v113: Ausweg ohne Dateiwahl (Sicherung als Text einfügen), und die Knöpfe bleiben nicht grau, wenn keine Datei ankommt */
{
  const s=await neu();
  await s.addInitScript(()=>localStorage.setItem('lichtung-ohne-onboarding','1'));
  await s.goto(basis);await s.waitForTimeout(500);
  await s.evaluate(async()=>{const {ersetzeStand,setzeMeta}=await import('./src/data/speicher.js');const {beispielStand}=await import('./src/data/beispiel.js');
    await ersetzeStand(beispielStand({tage:5,bis:new Date()}));await setzeMeta({onboardingFertig:true})});
  await s.goto(basis+'#rueckblick');await s.reload();await s.waitForSelector('#rueckblick .fach-sichern');
  await s.evaluate(()=>document.querySelector('#rueckblick .fach-sichern').open=true);
  /* Dateiwahl öffnet sich, es kommt keine Datei, die Seite ist wieder im Vordergrund */
  await Promise.all([s.waitForEvent('filechooser'),s.click('[data-tun=import]')]);
  pruefe(await s.isDisabled('[data-tun=import]'),'Während der Dateiwahl sind die Knöpfe gesperrt');
  await s.waitForTimeout(500);await s.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await s.waitForFunction(()=>!document.querySelector('[data-tun=import]').disabled,null,{timeout:12000}).catch(()=>{});
  pruefe(!await s.isDisabled('[data-tun=import]')&&!await s.$('input[type=file]'),'Ohne Datei werden die Knöpfe wieder frei, das Feld ist wieder weg');
  /* Text einfügen */
  await s.click('[data-tun=importText]');
  await s.fill('.fach-sichern .frage textarea','{"kein":"lichtung"}');await s.click('.fach-sichern .frage [data-a=ja]');
  pruefe(/keine Sicherung von Lichtung/.test(await s.textContent('.fach-sichern .meldung')),'Anderer Text wird freundlich abgelehnt');
  await s.click('[data-tun=importText]');
  await s.fill('.fach-sichern .frage textarea',await readFile(DATEI,'utf8'));await s.click('.fach-sichern .frage [data-a=ja]');
  await s.waitForSelector('.einspielen .wfblatt');
  await s.click('.einspielen [data-weg=dazu]');await s.waitForSelector('.einspielen .wfblatt[data-schritt=dazu]');
  await s.click('.einspielen [data-weg=uebernehmen]');
  await s.waitForFunction(()=>/dazugeholt/.test(document.querySelector('.fach-sichern .meldung').textContent));
  pruefe((await stand(s)).tage>=5,'Als Text eingefügt und dazugeholt ('+await s.textContent('.fach-sichern .meldung')+')');
  await s.close();
}
await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
