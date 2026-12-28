/* Browser-Test für Paket 7c: Onboarding (Ziele), Symbole in Eintragen, proWoche im Rückblick.
   Aufruf: NODE_PATH=$(npm root -g) node tests/onboarding.mjs */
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
const neu=async(optionen={})=>{
  const k=await browser.newContext({viewport:{width:390,height:844},...optionen});
  const s=await k.newPage();
  s.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
  return {k,s};
};
const meta=s=>s.evaluate(async()=>(await import('./src/data/speicher.js')).ladeMeta());
const stand=s=>s.evaluate(async()=>JSON.parse(JSON.stringify(await (await import('./src/data/speicher.js')).ladeStand())));
const aktiv=async s=>(await stand(s)).aktivitaeten.filter(a=>a.aktiv);
/* Seit Paket 22: Die Begrüßung ist eine Story mit mehreren Absätzen. Durchblättern bis zum nächsten Schritt. */
const durchStory=async s=>{await s.waitForSelector('.onboarding[data-schritt]');for(let i=0;i<12&&await s.evaluate(()=>document.querySelector('.onboarding')?.dataset.schritt==='willkommen');i++)await s.click('[data-weiter]',{timeout:20000})};   // im letzten Absatz ruhen die Knöpfe gut 12 Sekunden (v103)


/* ---------- 1. Neuer Nutzer: ganzer Ablauf ---------- */
{
  const {k,s}=await neu();
  await k.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(basis).origin});
  await s.goto(basis);
  await s.waitForSelector('.onboarding');
  pruefe(true,'Leere App: das Onboarding erscheint');
  pruefe((await s.textContent('.onboarding h2'))==='Herzlich willkommen in der Lichtung','Erster Schritt ist die Begrüßung (seit Paket 22)');
  pruefe(/Schön, dass du da bist/.test(await s.textContent('.obinhalt'))&&await s.locator('.obbild canvas').count()===1,'Der erste Absatz hat ein Bild und einen Satz');
  pruefe(await s.isHidden('[data-zurueck]'),'Im ersten Absatz gibt es kein Zurück');
  /* Die Story: Absatz für Absatz, jeder mit Szene, alles ohne Scrollen */
  const teile=[],saetze=[],lagen=[];let passtAlles=true;await s.waitForTimeout(900);
  await s.evaluate(()=>{window.__landung=[];new MutationObserver(ms=>{for(const m of ms){const k=m.target;
    if(k.classList?.contains('weltkachel')&&k.dataset.welt==='standard')window.__landung.push(k.classList.contains('landet')+':'+getComputedStyle(k,'::before').opacity)}})
    .observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']})});
  for(let i=0;i<12&&await s.evaluate(()=>document.querySelector('.onboarding').dataset.schritt==='willkommen');i++){
    teile.push(await s.evaluate(()=>document.querySelector('.onboarding').dataset.teil));
    saetze.push(await s.textContent('.obteil.da .obsatz'));
    lagen.push(await s.evaluate(()=>{const b=document.querySelector('.obbuehne').getBoundingClientRect(),x=document.querySelector('.obtexte').getBoundingClientRect();const o=document.querySelector('.onboarding').getBoundingClientRect().top;return [Math.round(b.top-o),Math.round(b.height),Math.round(x.top-o),Math.round(x.height)].join('/')}));
    passtAlles&&=await s.evaluate(()=>{const i=document.querySelector('.obinhalt');return i.scrollHeight<=i.clientHeight+1});
    if(i===1){await s.click('[data-zurueck]');pruefe(await s.evaluate(()=>document.querySelector('.onboarding').dataset.teil)==='nebel','Zurück blättert in der Story einen Absatz zurück');await s.click('.obbild');pruefe(await s.evaluate(()=>document.querySelector('.onboarding').dataset.teil)==='wachsen','Tippen aufs Bild blättert weiter');await s.click('[data-weiter]');}
    else await s.click('[data-weiter]');
  }
  pruefe(teile.join()==='nebel,wachsen,tagnacht,antippen,ueberraschung,umschauen','Sechs Absätze in der richtigen Reihenfolge: '+teile.join());
  pruefe(/über Nacht/.test(saetze.join(' '))&&saetze.at(-1)==='Schau dich um und sieh, was wächst.','Die Story erklärt, wie es geht, und führt zur Welt');
  pruefe(passtAlles,'Jeder Absatz passt bei 375 mal 667 ohne Scrollen');
  pruefe(new Set(lagen).size===1,'Beim Blättern springt nichts: Bild und Textfeld bleiben an derselben Stelle ('+[...new Set(lagen)].join(', ')+')');
  pruefe((await s.textContent('.onboarding h2'))==='Wähle deine Welt','Nach der Story kommt die Welt (seit Paket 22)');
  pruefe(await s.locator('.onboarding .obflug').count()===1,'Der Planet aus der Story fliegt in die Weltwahl');
  pruefe(await s.evaluate(()=>window.__landung[0]==='true:0'),'Der Platz der Lichtung leuchtet noch nicht, solange der Planet fliegt');
  await s.waitForFunction(()=>!document.querySelector('.onboarding .obflug'),null,{timeout:5000});
  pruefe(await s.evaluate(()=>!document.querySelector('.weltkachel.landet')),'Nach der Landung leuchtet der Platz wieder');
  pruefe(await s.evaluate(()=>getComputedStyle(document.querySelector('.weltkachel[data-welt=standard] canvas')).opacity==='1'),'Nach dem Flug steht die Lichtung an ihrem Platz');
  await s.click('[data-zurueck]');
  pruefe(await s.evaluate(()=>document.querySelector('.onboarding').dataset.teil)==='umschauen'&&await s.locator('.obbild[data-mit-planet]').count()===1,'Zurück führt zum letzten Absatz, der zum Planeten wird');
  pruefe(await s.evaluate(()=>getComputedStyle(document.querySelector('.obfuss')).visibility==='hidden'||document.querySelector('.onboarding').classList.contains('obruhe')),'Während Zoom und Name sind die Knöpfe weg');
  pruefe(await s.waitForFunction(()=>!document.querySelector('.obteil.da:not(.obname)'),null,{timeout:6000}).then(()=>true,()=>false)&&!(await s.locator('.obname').count()),
    'Mitten im Zoom zerfällt der Satz, bevor der Name kommt');
  pruefe(await s.waitForSelector('.obname.da',{timeout:14000}).then(()=>true,()=>false)&&(await s.textContent('.obname'))==='Lichtung'&&!(await s.locator('.obteil.da:not(.obname)').count()),'Ist der Planet fertig, kommt nach kurzer Ruhe der Name der App statt des Satzes');
  pruefe(await s.waitForFunction(()=>!document.querySelector('.onboarding').classList.contains('obruhe'),null,{timeout:6000}).then(()=>true,()=>false),'Steht der Name, kommen die Knöpfe zurück');
  pruefe(await s.evaluate(()=>{const g=[...document.querySelectorAll('.obname .obstein')].at(-1),r=g.getBoundingClientRect(),t=g.textContent;
    const c=document.createElement('canvas').getContext('2d');c.font=getComputedStyle(g).font;const m=c.measureText(t);
    const unten=r.top+parseFloat(getComputedStyle(g).paddingTop)+ (r.height-2*parseFloat(getComputedStyle(g).paddingTop))/2+m.actualBoundingBoxDescent;
    return t==='g'&&r.bottom>=unten}),'Das g von Lichtung liegt ganz in seiner Pixelmaske (Unterlänge nicht abgeschnitten)');
  pruefe(await s.evaluate(async()=>{const {planetBild}=await import('./src/ui/weltwahl.js');const {PLANET}=await import('./src/ui/weltwahl.js');
    /* Der Planet am Ende der Story und der Planet der Lichtung in der Weltwahl zeigen dasselbe: Mitte vergleichen */
    const a=document.querySelector('.obbild[data-mit-planet] canvas'),b=planetBild('standard');
    const pa=a.getContext('2d').getImageData(a.width/2-6,a.height/2-6,12,12).data,q=document.createElement('canvas');q.width=a.width;q.height=a.height;
    const k=q.getContext('2d');k.drawImage(b,a.width/2-PLANET.groesse/2*59/PLANET.r,a.height/2-PLANET.groesse/2*59/PLANET.r,PLANET.groesse*59/PLANET.r,PLANET.groesse*59/PLANET.r);
    const pb=k.getImageData(a.width/2-6,a.height/2-6,12,12).data;let d=0;for(let i=0;i<pa.length;i+=4)d+=Math.abs(pa[i]-pb[i])+Math.abs(pa[i+1]-pb[i+1])+Math.abs(pa[i+2]-pb[i+2]);
    return d/(pa.length/4)<60}),'Der Planet am Ende der Story ist derselbe wie die Lichtung in der Weltwahl');
  await s.click('[data-weiter]');
  await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Stimmung');
  pruefe(true,'Nach der Welt kommt die Stimmung');
  await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Vorhaben');
  pruefe(await s.isDisabled('[data-weiter]'),'Vorhaben: Weiter ist gesperrt, solange nichts in der Liste steht');

  /* Von Hand */
  await s.click('[data-hinzu]');
  pruefe(/Namen/.test(await s.textContent('.obmeldung')),'Ohne Namen kommt ein ruhiger Hinweis');
  await s.fill('.obname','Gitarre spielen');
  pruefe(await s.locator('.handweg .zielsymbol svg[data-symbol]').count()===1,'Für "Gitarre spielen" steht ein Symbol als Vorschlag');
  await s.selectOption('.obwoche','3');
  await s.click('[data-hinzu]');
  await s.fill('.obname','Tee kochen');
  await s.selectOption('.obbereich','nicht-vergessen');
  await s.click('[data-hinzu]');
  await s.fill('.obname','gitarre spielen');
  await s.click('[data-hinzu]');
  pruefe(/schon in der Liste/.test(await s.textContent('.obmeldung')),'Doppelter Name (ohne Groß/klein) wird freundlich abgewiesen');
  pruefe(await s.locator('.zielzeile').count()===2,'Zwei Ziele in der Liste');
  pruefe(/3 pro Woche/.test(await s.textContent('.zielzeile:nth-child(1)')),'Wochenzahl steht an der Zeile');
  pruefe(/nicht vergessen/.test(await s.textContent('.zielzeile:nth-child(2)')),'Bereich steht an der Zeile');
  pruefe(await s.isEnabled('[data-weiter]'),'Weiter ist frei');

  /* Text einfügen, mit einem Symbolschlüssel, den es nicht gibt, und typografischen Anführungszeichen */
  await s.click('.weg[data-weg=text]');
  await s.fill('.zielfeld textarea','Hier der Text:\n```json\n{“app”:“lichtung”,“art”:“ziele”,“formatVersion”:1,“aktivitaeten”:[{“name”:“Yoga”,“proWoche”:2,“symbol”:“yoga”},{“name”:“Lesen”,“symbol”:“gibtsnicht”}]}\n```');
  await s.click('.textweg .primary');
  pruefe(/2 Vorhaben übernommen/.test(await s.textContent('.textweg .obmeldung'))&&/Lesen/.test(await s.textContent('.textweg .obmeldung')),'Eingefügter Text wird gelesen, unbekanntes Symbol wird gemeldet');
  pruefe(await s.locator('.zielzeile').count()===4,'Vier Ziele in der Liste');
  await s.fill('.zielfeld textarea','das ist kein JSON');
  await s.click('.textweg .primary');
  pruefe(/lässt sich nicht lesen/.test(await s.textContent('.textweg .obmeldung')),'Kaputter Text: ruhige Meldung, nichts geht verloren');
  pruefe(await s.locator('.zielzeile').count()===4,'Die Liste bleibt unverändert');

  /* Prompt-Knopf mit freigegebener Zwischenablage */
  await s.click('.weg[data-weg=prompt]');
  await s.click('[data-prompt]');
  await s.waitForSelector('.promptweg .obmeldung:not(:empty)');
  const kopiert=await s.evaluate(()=>navigator.clipboard.readText());
  pruefe(/Kopiert/.test(await s.textContent('.promptweg .obmeldung'))&&kopiert.includes('Lichtung')&&kopiert.includes('formatVersion'),'Prompt wird in die Zwischenablage kopiert');
  const prompt=await s.evaluate(async()=>(await import('./src/ui/zielprompt.js')).zielPrompt());
  pruefe(kopiert===prompt,'Der kopierte Text ist der Prompt');
  await s.screenshot({path:(process.env.TMPDIR||'/tmp')+'/onboarding-ziele.png'});

  /* Eines entfernen, dann weiter */
  /* v165: Umbenennen auch hier, Tipp auf den Namen */
  const altName=await s.textContent('.zielzeile:nth-child(4) .text');
  await s.click('.zielzeile:nth-child(4) .mitte');await s.fill('.swnamensfeld','Balkon gießen');await s.click('.swzu');await s.waitForSelector('.swnamensfeld',{state:'detached'});
  pruefe(altName!=='Balkon gießen'&&await s.textContent('.zielzeile:nth-child(4) .text')==='Balkon gießen'&&await s.locator('.zielzeile').count()===4,'Umbenennen geht auch im Onboarding');
  await s.click('.zielzeile:nth-child(4) .entfernen');
  pruefe(await s.locator('.zielzeile').count()===3,'Entfernen nimmt ein Ziel aus der Liste');
  await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Fertig');
  pruefe(/keine Pflicht/.test(await s.textContent('.obinhalt')),'Nach den Vorhaben kommt Fertig');
  pruefe(await s.isHidden('[data-spaeter]'),'Im letzten Schritt gibt es kein "Später" mehr');
  await s.click('[data-weiter]');
  await s.waitForSelector('.onboarding',{state:'detached'});
  pruefe(true,'Die Schicht schließt sich');
  const a=await aktiv(s);
  pruefe(a.map(x=>x.name).join()==='Gitarre spielen,Tee kochen,Yoga','Gespeichert sind genau die gewählten Ziele in dieser Reihenfolge: '+a.map(x=>x.name));
  pruefe(a[0].proWoche===3&&a[2].proWoche===2&&a[1].bereich==='nicht-vergessen','proWoche und Bereich sind gespeichert');
  pruefe(a.every(x=>x.symbol==null||typeof x.symbol==='string')&&a[2].symbol==='yoga','Symbole sind gespeichert');
  const st=await stand(s);
  pruefe(st.aktivitaeten.length===3,'Die sieben Standard-Aktivitäten sind nicht dabei');
  pruefe((await meta(s)).onboardingFertig===true,'Der Merker steht in der Meta');
  pruefe(st.wachstum.geschenk===true&&typeof (await meta(s)).geschenkHinweis==='boolean','Das Geschenk steht im Wachstum, der Hinweis ist gesetzt (oder schon gezeigt)');
  pruefe(await s.waitForFunction(()=>document.querySelector('#ort .gruss')?.textContent.startsWith('Zum Start'),null,{timeout:5000}).then(()=>true,()=>false),'Auch nach der Story zeigt die Karte den Geschenk-Hinweis');

  /* Eintragen zeigt die Aktivitäten mit Symbolen */
  await s.goto(basis+'#eintragen');
  await s.waitForSelector('#eintragen .chip');
  pruefe(await s.locator('#eintragen .chip').count()===3,'Eintragen zeigt die drei neuen Ziele');
  pruefe(await s.locator('#eintragen .chip svg.symbol').count()===3,'Auf jeder Tippfläche steht ein Symbol');
  const maße=await s.evaluate(()=>{const c=document.querySelector('#eintragen .chip'),y=c.querySelector('svg.symbol').getBoundingClientRect();return {h:c.getBoundingClientRect().height,w:y.width}});
  pruefe(maße.w>=18&&maße.w<=20,'Das Symbol ist klein ('+maße.w+' px)');
  pruefe(maße.h>=54,'Die Tippfläche bleibt mindestens 54 px hoch ('+Math.round(maße.h)+' px)');
  pruefe(await s.locator('#eintragen .leerhinweis').isHidden(),'Kein Hinweis "Noch keine Ziele"');
  await s.screenshot({path:(process.env.TMPDIR||'/tmp')+'/eintragen-symbole.png'});

  /* Neuladen: das Onboarding kommt nicht wieder */
  await s.goto(basis);
  await s.waitForSelector('#ort');
  await s.waitForTimeout(500);
  pruefe(await s.locator('.onboarding').count()===0,'Nach dem Neuladen erscheint das Onboarding nicht mehr');
  await k.close();
}

/* ---------- 2. Zwischenablage nicht erlaubt: der Prompt steht markiert im Feld ---------- */
{
  const {k,s}=await neu();
  await s.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('nein'))},configurable:true})});
  await s.goto(basis);await s.waitForSelector('.onboarding');
  await durchStory(s);await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Stimmung');await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Vorhaben');
  await s.click('.weg[data-weg=prompt]');await s.click('[data-prompt]');
  await s.waitForSelector('.promptweg textarea:not([hidden])');
  const t=await s.inputValue('.promptweg textarea');
  pruefe(t.includes('formatVersion')&&/markiert/.test(await s.textContent('.promptweg .obmeldung')),'Ohne Zwischenablage steht der Prompt markiert in einem Feld');
  await k.close();
}

/* ---------- 3. Pflicht beim ersten Start (Paket 31), Vorhaben später ---------- */
{
  const {k,s}=await neu();
  await s.goto(basis);await s.waitForSelector('.onboarding[data-schritt]');
  pruefe(await s.isHidden('[data-spaeter]'),'In der Story gibt es beim ersten Start kein "Später"');
  pruefe(await s.isVisible('[data-ob-sicherung-frueh]'),'Auf dem ersten Bild steht "Sicherung einspielen"');
  await s.click('[data-weiter]');
  pruefe(await s.isHidden('[data-ob-sicherung-frueh]'),'Ab dem zweiten Bild nicht mehr');
  await durchStory(s);
  pruefe(await s.isHidden('[data-spaeter]'),'In der Weltwahl gibt es kein "Später"');
  await s.click('[data-weiter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Stimmung');
  pruefe(await s.isHidden('[data-spaeter]'),'Bei der Stimmung gibt es kein "Später"');
  await s.click('[data-weiter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Vorhaben');
  pruefe((await s.textContent('[data-spaeter]'))==='Vorhaben später'&&await s.isVisible('[data-spaeter]'),'Bei den Vorhaben heißt der Knopf "Vorhaben später"');
  await s.fill('.obname','Lesen');await s.click('[data-hinzu]');
  pruefe(await s.isHidden('[data-spaeter]'),'Steht ein Vorhaben drin, gibt es nur noch "Weiter"');
  await s.click('.zielzeile .entfernen');
  await s.click('[data-spaeter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Fertig');
  pruefe(/vor allem durch Vorhaben/.test(await s.textContent('.obinhalt')),'"Fertig" sagt ruhig, dass die Welt Vorhaben braucht');
  await s.click('[data-weiter]');await s.waitForSelector('.onboarding',{state:'detached'});
  pruefe((await aktiv(s)).length===0,'Die Liste bleibt leer');
  pruefe((await meta(s)).onboardingFertig===true,'Der Merker steht');
  await s.waitForSelector('#ort .leerhinweis:not([hidden])');
  pruefe(/vor allem durch Vorhaben/.test(await s.textContent('#ort .leerhinweis')),'Die Karte zeigt den ruhigen Hinweis');
  await s.goto(basis+'#eintragen');await s.waitForSelector('#eintragen .leerhinweis:not([hidden])');
  pruefe(await s.locator('#eintragen .chip').count()===0,'Eintragen zeigt keine Tippflächen, nur den Hinweis');
  await s.click('#eintragen [data-einrichten]');await s.waitForSelector('.onboarding[data-schritt]');
  pruefe((await s.textContent('[data-spaeter]'))==='Später'&&await s.isVisible('[data-spaeter]'),'Aus der App geöffnet, kommt man mit "Später" wieder hinaus');
  await s.click('[data-spaeter]');await s.waitForSelector('.onboarding',{state:'detached'});
  await s.click('#eintragen [data-einrichten]');
  await s.waitForSelector('.onboarding');
  pruefe(true,'Der Hinweis führt zurück zum Onboarding');
  await durchStory(s);await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Stimmung');await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Vorhaben');
  await s.fill('.obname','Lesen');await s.click('[data-hinzu]');
  await s.click('[data-weiter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Fertig');await s.click('[data-weiter]');
  await s.waitForSelector('.onboarding',{state:'detached'});
  await s.waitForSelector('#eintragen .chip');
  pruefe(await s.locator('#eintragen .chip').count()===1&&await s.locator('#eintragen .leerhinweis').isHidden(),'Nach dem zweiten Versuch steht das Ziel in Eintragen, der Hinweis ist weg');
  await k.close();
}

/* ---------- 4. Stand mit Daten: nie das Onboarding ---------- */
{
  const {k,s}=await neu();
  await s.addInitScript(()=>{if(!sessionStorage.getItem('vorbereitet')){localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')}});
  await s.goto(basis+'?werkstatt#rueckblick');
  await s.waitForSelector('#rueckblick .raster');
  await s.evaluate(async()=>{
    const {ersetzeStand}=await import('./src/data/speicher.js');
    const {beispielStand}=await import('./src/data/beispiel.js');
    await ersetzeStand(beispielStand({tage:30,bis:new Date()}));
    localStorage.removeItem('lichtung-ohne-onboarding');sessionStorage.setItem('vorbereitet','1');
  });
  pruefe(!(await meta(s)).onboardingFertig,'Vorbereitung: Daten da, noch kein Merker');
  await s.goto(basis);
  await s.waitForSelector('#ort');
  await s.waitForFunction(async()=>(await (await import('./src/data/speicher.js')).ladeMeta()).onboardingFertig===true);
  pruefe(await s.locator('.onboarding').count()===0,'Mit Daten und ohne Merker erscheint das Onboarding nicht');
  pruefe((await meta(s)).onboardingFertig===true,'Der Merker wird nachgetragen');
  pruefe(!(await stand(s)).wachstum?.geschenk,'Wer schon Einträge hat, bekommt kein Geschenk');

  /* Alles löschen: danach kein Onboarding, aber der Werkstatt-Knopf zeigt es auf Wunsch */
  await s.goto(basis+'?werkstatt#rueckblick');
  await s.waitForSelector('#rueckblick .raster');
  const vorher=await stand(s);
  await s.evaluate(()=>document.querySelector('#rueckblick .fach-sichern').open=true);
  await s.click('[data-tun=onboarding]');
  await s.waitForSelector('.onboarding');
  pruefe(true,'Werkstatt: "Onboarding erneut zeigen" öffnet die Schicht');
  await durchStory(s);                                            // mit Einträgen ohne Weltwahl: Story, Stimmung, Vorhaben
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Stimmung');await s.click('[data-weiter]');
  await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Deine Vorhaben');
  await s.fill('.obname','Neues Ziel');await s.click('[data-hinzu]');
  await s.click('[data-weiter]');await s.waitForFunction(()=>document.querySelector('.onboarding h2')?.textContent==='Fertig');await s.click('[data-weiter]');
  await s.waitForSelector('.onboarding',{state:'detached'});
  const nachher=await stand(s);
  pruefe(Object.keys(nachher.eintraege).length===Object.keys(vorher.eintraege).length,'Einträge bleiben unberührt');
  pruefe(nachher.aktivitaeten.some(a=>a.name==='Neues Ziel'&&a.aktiv)&&nachher.aktivitaeten.filter(a=>a.aktiv).length===1,'Das neue Ziel ist da, die alten sind nur ausgeblendet');
  pruefe(vorher.aktivitaeten.every(a=>nachher.aktivitaeten.some(b=>b.id===a.id)),'Keine Aktivität wurde gelöscht');
  await k.close();
}

/* ---------- 5. Sicherung einspielen setzt den Merker ---------- */
{
  const {k,s}=await neu();
  await s.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  await s.goto(basis+'?werkstatt#rueckblick');await s.waitForSelector('#rueckblick .raster');
  const text=await s.evaluate(async()=>{const {sicherungAlsText}=await import('./src/data/format.js');const {leererStand}=await import('./src/data/modell.js');return sicherungAlsText(leererStand())});
  await s.evaluate(()=>document.querySelector('#rueckblick .fach-sichern').open=true);
  const [chooser]=await Promise.all([s.waitForEvent('filechooser'),s.click('[data-tun=import]')]);
  await chooser.setFiles({name:'sicherung.json',mimeType:'application/json',buffer:Buffer.from(text)});
  await s.click('.einspielen [data-weg=ersetzen]');await s.click('.einspielen .wfja');
  await s.waitForFunction(async()=>(await (await import('./src/data/speicher.js')).ladeMeta()).onboardingFertig===true);
  pruefe(true,'Beim Einspielen einer Sicherung gilt das Onboarding als erledigt');
  await k.close();
}

/* ---------- 6. proWoche im Rückblick und in der Liste ---------- */
{
  const {k,s}=await neu();
  await s.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  await s.clock.install({time:new Date(2026,11,9,12,0)});          // Mittwoch, 9.12.2026
  await s.goto(basis+'?werkstatt#rueckblick');await s.waitForSelector('#rueckblick .raster');
  await s.evaluate(async()=>{
    const {ersetzeStand}=await import('./src/data/speicher.js');
    const {leererStand,neuerEintrag}=await import('./src/data/modell.js');
    const st=leererStand();
    st.aktivitaeten=st.aktivitaeten.map(a=>a.id==='yoga'?{...a,proWoche:3}:a.id==='gitarre'?{...a,proWoche:1}:a);
    st.eintraege['2026-12-07']={...neuerEintrag('2026-12-07'),erledigt:['yoga','gitarre','lesen']};
    st.eintraege['2026-12-09']={...neuerEintrag('2026-12-09'),erledigt:['yoga','gitarre']};
    await ersetzeStand(st);
  });
  await s.reload();await s.waitForSelector('#rueckblick .raster .punkt.an');
  const summen=await s.$$eval('#rueckblick .raster .name:not(.stimmungsname)',ns=>ns.map(n=>{let e=n;for(let i=0;i<8;i++)e=e.nextElementSibling;return [n.textContent.trim(),e.textContent.trim(),e.classList.contains('ziel')]}));
  const von=n=>summen.find(x=>x[0].startsWith(n));
  pruefe(von('Yoga')[1]==='2 von 3'&&von('Yoga')[2],'Yoga mit Wochenzahl 3: "2 von 3" ('+von('Yoga')[1]+')');
  pruefe(von('Gitarre')[1]==='2×','Mehr als die Wochenzahl: ruhig "2×" ('+von('Gitarre')[1]+')');
  pruefe(von('Lesen')[1]==='1×','Ohne Wochenzahl bleibt es bei "1×" ('+von('Lesen')[1]+')');
  const farbe=await s.$eval('#rueckblick .raster .summe.ziel',e=>getComputedStyle(e).color);
  pruefe(!/^rgb\((2[0-9]{2}|1[89][0-9]), ?[0-9]{1,2}, ?[0-9]{1,2}\)/.test(farbe),'Die Wochenzahl ist nie rot ('+farbe+')');
  const tag=await s.$$eval('#rueckblick .raster .kopfzelle',e=>e.slice(0,7).map(x=>x.getBoundingClientRect().width));
  pruefe(Math.min(...tag)>=27,'Tagesspalten bleiben breit genug ('+Math.round(Math.min(...tag))+' px)');
  await s.screenshot({path:'/tmp/claude-0/s/837535214154/scratchpad/rueckblick-prowoche.png'});

  /* Ändern in der Liste */
  await s.evaluate(()=>document.querySelector('#rueckblick .fach-ziele').open=true);
  await s.selectOption('.wochenziel select[data-id=lesen]','2');
  await s.waitForFunction(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).aktivitaeten.find(a=>a.id==='lesen').proWoche===2);
  pruefe(true,'Die Wochenzahl lässt sich in der Liste setzen');
  await s.waitForFunction(()=>[...document.querySelectorAll('#rueckblick .raster .name')].some(n=>n.textContent.includes('Lesen')&&n.nextElementSibling));
  const lesen=await s.$$eval('#rueckblick .raster .summe',es=>es.map(e=>e.textContent.trim()));
  pruefe(lesen.includes('1 von 2'),'Im Raster steht danach "1 von 2"');
  await s.selectOption('.wochenziel select[data-id=lesen]','');
  await s.waitForFunction(async()=>(await (await import('./src/data/speicher.js')).ladeStand()).aktivitaeten.find(a=>a.id==='lesen').proWoche==null);
  pruefe(true,'Und wieder entfernen');
  await k.close();
}

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles grün');
process.exit(fehler?1:0);
