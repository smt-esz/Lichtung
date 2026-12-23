/* Testläufer in vier Stufen. Aufruf:
     node tools/teste.mjs immer              Logik-Tests, Cache-Prüfung, Rauchtest im Browser (etwa 30 s)
     node tools/teste.mjs bereich            Browser-Tests der Bereiche, an denen gearbeitet wurde (aus git, siehe BEREICHE)
     node tools/teste.mjs bereich onboarding rueckblick     Bereiche von Hand wählen (Name = Testdatei ohne .mjs)
     node tools/teste.mjs kern               Daten und Start: browser, einspielen, neubeginn, start
     node tools/teste.mjs voll               alles: immer, alle Browser-Tests (3 gleichzeitig), Rote einmal einzeln wiederholt
   Die Regel steht in PLAN.md unter "Tests". Ein Test, der erst beim zweiten Lauf grün wird, wird als "wackelt" gemeldet,
   nicht verschwiegen. Rot bleibt rot, wenn auch der Einzellauf scheitert. */
import {spawn,execSync} from 'node:child_process';
import {readdirSync,readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';

const wurzel=new URL('..',import.meta.url).pathname;
process.chdir(wurzel);
const sh=(c)=>{try{return execSync(c,{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{return ''}};
if(!process.env.NODE_PATH)process.env.NODE_PATH=sh('npm root -g');

const alle=readdirSync('tests').filter(n=>/\.mjs$/.test(n)&&!/\.test\.mjs$/.test(n)&&!/^testdaten-/.test(n)).map(n=>n.replace(/\.mjs$/,'')).sort();
const KERN=['browser','einspielen','neubeginn','start'];
/* Misst die Bildrate. Läuft nie neben anderen Tests, sonst reißt die Messung. */
const ALLEIN=['jahreszeiten'];
const GLEICHZEITIG=3;
/* Rauchtest und Kern zählen nicht als Bereich, sie laufen ohnehin vor dem Push. */
const BREIT=['feinschliff','karte','start','eintragen','rueckblick'];

/* Datei (Muster) zu Browser-Tests. Die erste passende Zeile gilt. Leere Liste: reicht Logik und Kern.
   Eine Datei ohne Zeile gilt als "breit" und löst BREIT aus. Neue Dateien hier eintragen, wenn sie zu einem klaren Bereich gehören. */
const BEREICHE=[
  [/^tests\/([a-z0-9]+)\.mjs$/,(m)=>alle.includes(m[1])?[m[1]]:[]],
  [/^tests\//,()=>[]],
  [/^(src\/views\/onboarding|src\/ui\/(weltwahl|planeten|geschichte|zieleingabe|zielfenster|zielfeld|zielprompt|wunsch)|src\/data\/(erststart|ziele))\.js$/,()=>['onboarding','welten']],
  [/^src\/welten\.js$/,()=>['welten','onboarding','stimmung']],
  [/^src\/ui\/(einspielen|sichern|kopieren)\.js$|^src\/data\/(format|teilen)\.js$/,()=>['einspielen','browser']],
  [/^src\/data\/(speicher|modell)\.js$/,()=>[]],
  [/^src\/data\/(beispiel|testhaken)\.js$/,()=>['rueckblick']],
  [/^src\/ui\/weltfach\.js$/,()=>['umzug','neubeginn']],
  [/^src\/(views\/eintragen|ui\/(aktivitaetenliste|stimmungswahl|stimmungszeichen)|stimmung)\.js$/,()=>['eintragen','stimmung','tastatur','vorhaben']],
  [/^src\/ui\/symbol[a-z]*\.js$/,()=>['symbole']],
  [/^src\/(views\/rueckblick|growth\/(rueckblick|rueckschau))\.js$/,()=>['rueckblick','umzug']],
  [/^src\/(ui|growth)\/vorschlag\.js$/,()=>['vorschlag']],
  [/^src\/growth\/tagesplan\.js$/,()=>['vorhaben']],
  [/^src\/growth\/(gruss|sprechen|schreibanlaesse)\.js$/,()=>['gruss','lebendig']],
  [/^src\/canvas\/(bewegung|regung|drache)\.js$/,()=>['lebendig','haltung']],
  [/^src\/sprites\/haltung\.js$/,()=>['haltung','grafiken']],
  [/^src\/canvas\/rodung\.js$/,()=>['rodung','alleswaechst']],
  [/^src\/(ui\/(ton|postkarte|zurueckspulen)|growth\/(herkunft|zurueck))\.js$/,()=>['ideen']],
  [/^src\/sprites\/ausbau[a-z]*\.js$/,()=>['ideen','grafiken']],
  [/^src\/growth\/viele\.js$/,()=>['ideen','eintragen','rueckblick']],
  [/^src\/views\/ort\.js$/,()=>['ideen','karte','start','vorschlag','gruss']],
  [/^src\/ui\/datum\.js$/,()=>['ideen','lebendig','rueckblick']],
  [/^styles\/app\.css$/,()=>[...BREIT,'tastatur']],
  [/^src\/main\.js$/,()=>[...BREIT,'tastatur']],
  [/^sw\.js$/,()=>[]],
  [/^src\/canvas\/(sonne|tageszeit|jahreszeitfarben|wetter|wetterlage|wetterbild|licht|uhr)\.js$/,()=>['jahreszeiten','wetter']],
  [/^src\/canvas\/(karte|kamera|gesten|boden|plaetze|lage|rauschen|landwirkung)\.js$|^src\/growth\/(welt|weltkarte)\.js$/,()=>['karte','rodung','start','drumherum','ideen']],
  [/^src\/(growth|sprites)\/drumherum\.js$/,()=>['drumherum']],
  [/^src\/sprites\//,()=>['grafiken']],
  [/^src\/growth\/(katalog|orte|zufall|tag|zeitalter)\.js$/,()=>[]],
  [/\.(md|txt)$|^(pakete|docs|tools|icons)\//,()=>[]],
];
const bereicheAus=(dateien)=>{
  const gewaehlt=new Set(),ohne=[];
  for(const d of dateien){
    const z=BEREICHE.find(([re])=>re.test(d));
    if(!z){ohne.push(d);BREIT.forEach(n=>gewaehlt.add(n));continue}
    z[1](d.match(z[0])).forEach(n=>gewaehlt.add(n));
  }
  return {namen:[...gewaehlt].filter(n=>alle.includes(n)).sort(),ohne};
};

const geaendert=()=>{
  const basis=sh('git merge-base HEAD origin/main')||sh('git merge-base HEAD main')||'HEAD';
  const a=sh(`git diff --name-only ${basis}`).split('\n');
  const b=sh('git ls-files --others --exclude-standard').split('\n');
  return [...new Set([...a,...b])].filter(Boolean);
};

const jetzt=()=>Date.now();
const lauf=(befehl,args,name)=>new Promise(ok=>{
  const t=jetzt();let aus='';
  const k=spawn(befehl,args,{env:process.env});
  k.stdout.on('data',d=>aus+=d);k.stderr.on('data',d=>aus+=d);
  k.on('close',code=>ok({name,code,sek:Math.round((jetzt()-t)/1000),aus}));
});
const browserTest=(n)=>lauf('node',[`tests/${n}.mjs`],n);

const pool=async(namen,breite)=>{
  const ergebnis=[],warte=[...namen];
  await Promise.all(Array.from({length:Math.min(breite,namen.length)},async()=>{
    while(warte.length)ergebnis.push(await browserTest(warte.shift()));
  }));
  return ergebnis;
};
const browserRunde=async(namen)=>{
  const rest=namen.filter(n=>!ALLEIN.includes(n)),allein=namen.filter(n=>ALLEIN.includes(n));
  const erst=await pool(rest,GLEICHZEITIG);
  for(const n of allein)erst.push(await browserTest(n));
  const ausgabe=[];let rot=0;
  for(const e of erst.sort((a,b)=>a.name.localeCompare(b.name))){
    if(e.code===0){ausgabe.push(`ok     ${e.name} (${e.sek} s)`);continue}
    const nochmal=await browserTest(e.name);   // einzeln, ohne Last
    if(nochmal.code===0){ausgabe.push(`WACKELT ${e.name}: im Parallellauf rot, einzeln grün (${nochmal.sek} s). Fehlzeilen im ersten Lauf: ${(e.aus.match(/^FEHL.*$/gm)||['(keine)']).join(' | ')}`)}
    else{rot++;ausgabe.push(`ROT    ${e.name}: auch einzeln rot`);
      ausgabe.push(...nochmal.aus.split('\n').filter(z=>/^FEHL|Seitenfehler|Error/.test(z)).map(z=>'         '+z))}
  }
  console.log(ausgabe.join('\n'));
  return rot;
};

const logik=async()=>{
  const dateien=readdirSync('tests').filter(n=>/\.test\.mjs$/.test(n)).map(n=>'tests/'+n);
  const e=await lauf('node',['--test',...dateien],'logik');
  const z=(k)=>(e.aus.match(new RegExp(`^# ${k} (\\d+)`,'m'))||[])[1];
  console.log(`${e.code===0?'ok    ':'ROT   '} Logik-Tests: ${z('pass')} grün, ${z('fail')} rot (${e.sek} s)`);
  if(e.code!==0)console.log(e.aus.split('\n').filter(l=>/^not ok|^# Subtest|failureType|error:/.test(l)).slice(0,20).join('\n'));
  return e.code===0?0:1;
};
const cache=async()=>{
  const e=await lauf('node',['tools/pruefe-cache.mjs'],'cache');
  console.log(`${e.code===0?'ok    ':'ROT   '} Cache-Prüfung: ${e.aus.trim().split('\n').pop()}`);
  if(e.code!==0)console.log(e.aus);
  return e.code===0?0:1;
};
/* Rauchtest: Seite lädt, drei Ansichten wechseln, nichts in der Konsole. */
const rauch=async()=>{
  const {chromium}=createRequire(import.meta.url)('playwright');
  const typen={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
  const server=createServer(async(q,a)=>{
    const p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');
    try{const d=await readFile(join(wurzel,p.endsWith('/')?p+'index.html':p));a.writeHead(200,{'content-type':typen[extname(p)]||'text/html'});a.end(d)}
    catch{a.writeHead(404);a.end()}
  }).listen(0);
  const basis=`http://localhost:${server.address().port}/Lichtung/`;
  const t=jetzt(),meldungen=[];
  const b=await chromium.launch();
  const k=await b.newContext();
  await k.addInitScript(()=>localStorage.setItem('lichtung-ohne-onboarding','1'));
  const s=await k.newPage();
  s.on('pageerror',e=>meldungen.push('Seitenfehler: '+e.message));
  s.on('console',m=>{if(m.type()==='error'||m.type()==='warning')meldungen.push(m.type()+': '+m.text())});
  await s.goto(basis);
  await s.waitForSelector('#ort.sichtbar',{timeout:15000}).catch(()=>meldungen.push('Karte (#ort.sichtbar) erscheint nicht'));
  for(const h of ['eintragen','rueckblick','ort']){
    await s.evaluate(x=>{location.hash=x},h);await s.waitForTimeout(400);
    if(!await s.$('#'+h))meldungen.push(`Ansicht #${h} fehlt`);
  }
  await b.close();server.close();
  console.log(`${meldungen.length?'ROT   ':'ok    '} Rauchtest Browser (${Math.round((jetzt()-t)/1000)} s)${meldungen.length?': '+meldungen.join(' | '):''}`);
  return meldungen.length?1:0;
};

const [,,stufe,...rest]=process.argv;
const start=jetzt();let rot=0;
if(stufe==='immer'){rot+=await logik();rot+=await cache();rot+=await rauch()}
else if(stufe==='kern'){rot+=await browserRunde(KERN)}
else if(stufe==='bereich'){
  let namen=rest,ohne=[];
  if(!namen.length){const g=geaendert();({namen,ohne}=bereicheAus(g));console.log(`Geändert: ${g.length} Dateien. Bereiche: ${namen.join(', ')||'(keine, Logik und Kern reichen)'}`);
    if(ohne.length)console.log(`Ohne Zuordnung (breit getestet, bitte in tools/teste.mjs eintragen): ${ohne.join(', ')}`)}
  else{const falsch=namen.filter(n=>!alle.includes(n));if(falsch.length){console.log('Unbekannt: '+falsch.join(', ')+'. Möglich: '+alle.join(', '));process.exit(2)}}
  if(namen.length)rot+=await browserRunde(namen);
}
else if(stufe==='voll'){rot+=await logik();rot+=await cache();rot+=await browserRunde(alle)}
else{console.log(readFileSync(new URL(import.meta.url),'utf8').split('*/')[0].replace('/*','').trim());process.exit(2)}
console.log(`${rot?`${rot} Stufe(n) rot`:'Alles grün'} (${Math.round((jetzt()-start)/1000)} s)`);
process.exit(rot?1:0);
