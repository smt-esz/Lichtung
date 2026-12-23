/* Tests für Welten (Paket 11a). Aufruf: node --test tests/welten.test.mjs
   Fehlt die Welt, gilt die Standardwelt. Die Standardwelt wächst Zeichen für Zeichen wie vor 11a (feste Prüfsummen).
   Die Fantasy-Welt wächst aus ihrem eigenen Katalog. Die Welt übersteht Export und Import. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {leererStand,pruefeStand,pruefeWachstum,FORMAT_VERSION} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,hebeRegelAn,weltVon,wachstumFuerWelt,karteVon,bauwerkeImGebiet} from '../src/growth/welt.js';
import {regel,regelVon,KATALOGE,AKTUELLE_REGEL,REGELN,STANDARDWELT} from '../src/growth/katalog.js';
import {WELTEN,weltInfo,waehlbareWelten,stimmungsWoerter} from '../src/welten.js';
import {mulberry32} from '../src/growth/zufall.js';

const ohneNeues=({welt,startFrei,orte,...rest})=>rest;
const pruefsumme=w=>createHash('sha256').update(JSON.stringify(ohneNeues(w))).digest('hex').slice(0,16);

test('Fehlt die Welt, gilt die Standardwelt',()=>{
  const s=leererStand();
  assert.equal(s.wachstum.welt,undefined);
  assert.equal(weltVon(s),'standard');
  assert.equal(weltVon({}),'standard');
  assert.equal(regelVon(s.wachstum),REGELN[6]);
  assert.equal(regelVon(undefined),REGELN[6]);
  assert.equal(berechneWelt(s,'2026-12-09').welt,'standard');
});

test('Das Feld welt: Standard wird nicht gespeichert, andere Welten bleiben, Unsinn wird abgewiesen',()=>{
  assert.deepEqual(pruefeWachstum({regelVersion:3,start:{x:1,y:2}}),{regelVersion:3,start:{x:1,y:2}});
  assert.deepEqual(pruefeWachstum({regelVersion:3,welt:'standard'}),{regelVersion:3});
  assert.deepEqual(pruefeWachstum({regelVersion:1,welt:'fantasy',start:{x:5,y:6}}),{welt:'fantasy',regelVersion:1,start:{x:5,y:6}});
  assert.deepEqual(pruefeWachstum({regelVersion:1,welt:'fantasy'}),{welt:'fantasy',regelVersion:1});
  for(const w of ['Fantasy','',42,'a b','x'.repeat(41)])assert.throws(()=>pruefeWachstum({regelVersion:1,welt:w}));
});

test('Katalog pro Welt: jede Welt zählt ab 1, unbekannte Welt oder Regel ergibt eine ruhige Meldung',()=>{
  assert.deepEqual(Object.keys(KATALOGE).sort(),['fantasy','meer','standard','urzeit']);
  assert.equal(KATALOGE.standard,REGELN);
  /* Seit Paket 25: Standard nach Regel 4, die anderen Welten nach ihrer Regel 2 (dieselben Dinge, Bauwerke nach ihrem Ort).
     Seit Paket 34: Standard 5, die anderen 3 (dazu: alles zählt). Seit v161: Standard 6 (vier neue Landschaften) */
  assert.equal(AKTUELLE_REGEL.standard,6);
  assert.equal(AKTUELLE_REGEL.fantasy,3);
  assert.equal(AKTUELLE_REGEL.urzeit,4);   // seit Paket 35: Herden öffnen die Gebiete
  assert.equal(AKTUELLE_REGEL.meer,5);   // seit Paket 29: Meer 2 mit kleiner Startinsel, seit Paket 35 mit Herde
  assert.ok(regel(4,'meer').quellen&&regel(4,'meer').orte&&regel(4,'meer').flut===2);
  for(const w of ['fantasy','urzeit','meer'])assert.ok(regel(3,w).quellen&&regel(3,w).orte&&!regel(2,w).quellen);
  for(const w of ['fantasy','urzeit','meer']){assert.equal(regel(1,w).startFrei,true);assert.ok(!regel(1,w).orte);assert.ok(regel(2,w).orte&&regel(2,w).startFrei)}
  assert.equal(regel(2),REGELN[2]);
  assert.throws(()=>regel(1,'weltraum'),/Welt "weltraum"/);
  assert.throws(()=>regel(4,'fantasy'),/Wachstumsregel 4/);
  assert.throws(()=>berechneWelt({...leererStand(),wachstum:{regelVersion:1,welt:'weltraum'}}));
});

/* Aufgenommen vor dem Umbau (Stand von 10d, Commit c8f20b6), mit scratchpad-Skript basis.mjs: gleiche Eingabe, gleiche Welt */
const VORHER=['f9c8303beb2eecaa','23ff272e6f250788','ac2b14f2674e2220','634c3cde862f1aec','e0862ef360e123e3','3c801bf941f54feb','426dc5bca6d73ac9','8c67f8ed7dd97d02','542388bfdac87afb'];
test('Die Standardwelt wächst unverändert (Regel 1, 2 und 3, je drei Beispielwelten über 240 Tage)',()=>{
  const jetzt=[];
  for(const v of [1,2,3])for(const saat of [3,7,11]){
    const s=beispielStand({tage:240,saat});s.wachstum={...s.wachstum,regelVersion:v};if(v<3)delete s.wachstum.start;
    jetzt.push(pruefsumme(berechneWelt(s,'2026-12-09')));
  }
  assert.deepEqual(jetzt,VORHER);
  /* Mit ausdrücklichem welt:'standard' (etwa aus einer Hand-Sicherung) dieselbe Welt */
  const s=beispielStand({tage:240,saat:7});
  assert.equal(pruefsumme(berechneWelt(pruefStand({...s,wachstum:{...s.wachstum,regelVersion:3,welt:'standard'}}),'2026-12-09')),VORHER[7]);
});
const pruefStand=s=>pruefeStand(s);

test('Die Fantasy-Welt wächst aus ihrem eigenen Katalog, auf derselben Karte und nach denselben Regeln',()=>{
  const s=beispielStand({tage:240,saat:7}), std=berechneWelt({...s,wachstum:{...s.wachstum,regelVersion:5}},'2026-12-09');   // seit v161 hat nur die Standardwelt neue Landschaften (Regel 6)
  const f={...s,wachstum:wachstumFuerWelt(s.wachstum,'fantasy')};
  assert.deepEqual(f.wachstum,{welt:'fantasy',regelVersion:3,start:s.wachstum.start});
  const w=berechneWelt(f,'2026-12-09');
  assert.equal(w.welt,'fantasy');assert.equal(w.startFrei,true);
  /* Gleiche Schritte und gleiche Folge der Gebietsarten (dieselbe Karte). Die Tage, an denen sich Gebiete öffnen,
     dürfen abweichen, weil die Bauwerke der Fantasy-Welt andere Schrittzahlen haben. */
  assert.equal(w.schritteGesamt,std.schritteGesamt);
  const n=Math.min(w.gebiete.length,std.gebiete.length);
  assert.deepEqual(w.gebiete.slice(0,n).map(g=>g.art),std.gebiete.slice(0,n).map(g=>g.art));
  assert.ok(w.gebiete.length>1,'in 240 Tagen öffnet sich mehr als ein Gebiet');
  const R=regel(2,'fantasy'),namen=new Set();
  for(const t of Object.values(R.themen))for(const k of ['bauwerk','pflanze','tier','ueberraschung'])for(const d of t[k])namen.add(d.name);
  namen.add(R.pfad.name);
  for(const d of [...w.fertig,...w.baustellen])assert.ok(namen.has(d.name),`${d.name} gehört zur Fantasy-Welt`);
  const gebietsnamen=new Set(R.gebiete.map(g=>g.name));
  for(const g of w.gebiete)assert.ok(gebietsnamen.has(g.name),g.name);
  /* Feste Rechnung: zweimal dasselbe */
  assert.deepEqual(berechneWelt(f,'2026-12-09'),w);
  assert.deepEqual(karteVon(f),{start:s.wachstum.start,felder:false,merkmale:'fantasy'});
  assert.equal(bauwerkeImGebiet(1,0,'fantasy').length,3);
});

test('Fantasy-Katalog: keine doppelten Namen innerhalb einer Liste, jede Gebietsart der Karte hat ein Thema',()=>{
  const R=regel(1,'fantasy');
  for(const g of REGELN[3].gebiete)assert.ok(R.themen[g.art],g.art);
  for(const [art,t] of Object.entries(R.themen))for(const k of ['bauwerk','pflanze','tier','ueberraschung']){
    const n=t[k].map(d=>d.name);assert.equal(new Set(n).size,n.length,`${art}/${k}`);
    assert.ok(n.length>=4,`${art}/${k} hat mindestens 4`);
  }
});

test('Die Welt übersteht Export und Import, auch mit Start',()=>{
  const s=beispielStand({tage:30,saat:3});
  s.wachstum=wachstumFuerWelt(s.wachstum,'fantasy');
  const {stand}=leseSicherung(sicherungAlsText(s));
  assert.equal(stand.formatVersion,FORMAT_VERSION);
  assert.equal(FORMAT_VERSION,2);
  assert.deepEqual(stand.wachstum,s.wachstum);
  assert.deepEqual(berechneWelt(stand,'2026-12-09'),berechneWelt(s,'2026-12-09'));
  /* Eine Sicherung der Standardwelt bleibt ohne Feld */
  const t=beispielStand({tage:30,saat:3});
  assert.equal(JSON.parse(sicherungAlsText(t)).daten.wachstum.welt,undefined);
});

test('hebeRegelAn: Fantasy ohne Start bekommt einen, die Welt bleibt; mit Start ändert sich nichts',()=>{
  const s={...leererStand(),wachstum:{welt:'fantasy',regelVersion:1}};
  assert.equal(hebeRegelAn(s,'2026-12-09'),null,'ohne Zufall nur prüfen');
  const neu=hebeRegelAn(s,'2026-12-09',mulberry32(5));
  /* Seit Paket 25 gleich nach der neuesten Regel der Fantasy-Welt (seit Paket 34: 3) */
  assert.equal(neu.welt,'fantasy');assert.equal(neu.regelVersion,3);assert.ok(Number.isInteger(neu.start.x));
  assert.equal(hebeRegelAn({...s,wachstum:neu},'2026-12-09',mulberry32(6)),null);
  /* Eine Fantasy-Welt mit Einträgen wird nie auf eine Standardregel gehoben */
  const b=beispielStand({tage:30,saat:3});b.wachstum=wachstumFuerWelt(b.wachstum,'fantasy');
  assert.equal(hebeRegelAn(b,'2026-12-09',mulberry32(7)),null);
  /* Eine Fantasy-Welt nach Regel 1 mit Start wird die aktuelle: Start und Welt bleiben (Beta, Paket 25) */
  const alt={...b,wachstum:{...b.wachstum,regelVersion:1}};
  assert.deepEqual(hebeRegelAn(alt,'2026-12-09',mulberry32(7)),{welt:'fantasy',regelVersion:3,start:b.wachstum.start});
});

test('wachstumFuerWelt: behält den Start, Standard ohne Feld, unbekannte Welt wirft',()=>{
  assert.deepEqual(wachstumFuerWelt({regelVersion:3,start:{x:3,y:4}},'standard'),{regelVersion:6,start:{x:3,y:4}});
  assert.deepEqual(wachstumFuerWelt({welt:'fantasy',regelVersion:1},'standard'),{regelVersion:6});
  assert.throws(()=>wachstumFuerWelt({regelVersion:3},'weltraum'));
});

test('Weltbeschreibungen: jede Welt mit Katalog, fünf Stimmungswörtern, Erzählung; Fantasy bis 11b nur in der Werkstatt',()=>{
  for(const w of WELTEN){
    assert.ok(KATALOGE[w.id],w.id);
    assert.equal(w.stimmung.length,5);
    assert.ok(w.erzaehlung.length>20&&w.name&&w.gebiete.length>=3);
    for(const t of [w.name,w.erzaehlung,w.besonderes,...w.gebiete,...w.stimmung])assert.ok(!/[!–—]/.test(t),`ruhig, ohne Ausrufezeichen und Gedankenstriche: ${t}`);
  }
  assert.deepEqual(stimmungsWoerter('standard'),['schwer','zäh','im Lot','leicht','hell']);
  assert.equal(weltInfo('gibtsnicht').id,STANDARDWELT);
  assert.deepEqual(waehlbareWelten(false).map(w=>w.id),['standard','fantasy','urzeit','meer']);
  assert.deepEqual(waehlbareWelten(true).map(w=>w.id),['standard','fantasy','urzeit','meer']);
});

/* ---------- Eigene Landschaft der Fantasy-Welt ---------- */
import {setzeKarte,zellenArt,lageDerWelt,waehleStart,KB} from '../src/growth/weltkarte.js';
import {planeGebiet,stelleDinge,wegZwischen,wegAbstandPx,ABSTAND_KLEIN,ABSTAND_TIER} from '../src/canvas/plaetze.js';

test('Fantasy-Karte: etwa zwei Drittel wie die Standardkarte, dazu Zauberwald, Hexenmoor und Feeninsel',()=>{
  let gleich=0,n=0;const arten={};
  for(let i=0;i<12;i++){
    const start=waehleStart(mulberry32(500+i)),std=[],fan=[];
    setzeKarte({start,felder:false});for(let gy=-5;gy<=5;gy++)for(let gx=-5;gx<=5;gx++)std.push(zellenArt(gx,gy));
    setzeKarte({start,felder:false,merkmale:'fantasy'});for(let gy=-5;gy<=5;gy++)for(let gx=-5;gx<=5;gx++)fan.push(zellenArt(gx,gy));
    std.forEach((a,k)=>{if(a==null&&fan[k]==null)return;n++;if(a===fan[k])gleich++;arten[fan[k]]=(arten[fan[k]]??0)+1});
  }
  const anteil=gleich/n;
  console.log(`# Fantasy-Karte: ${Math.round(anteil*100)} Prozent der Gebiete wie in der Standardwelt`,arten);
  assert.ok(anteil>.5&&anteil<.8,`${anteil}`);
  for(const a of ['zauberwald','hexenmoor','insel','berge','flusslauf'])assert.ok(arten[a]>10,`${a} kommt vor`);
  assert.equal(arten.feld,undefined,'keine Feldgebiete (Felder gehören zu Bauwerken)');
  const R=regel(1,'fantasy');for(const a of Object.keys(arten))assert.ok(R.themen[a]&&R.gebiete.some(g=>g.art===a),`Thema und Name für ${a}`);
  assert.throws(()=>setzeKarte({start:{x:0,y:0},felder:false,merkmale:'weltraum'}));
  setzeKarte();
});

test('Fantasy-Karte: Plätze in den neuen Gebieten halten Abstand zum Weg und stehen nicht im Wasser',()=>{
  const R=regel(1,'fantasy'),GR=['pflanze-a','pflanze-b','tier','ueberraschung'],nummer=id=>+id.slice(id.lastIndexOf('-')+1);
  const fehler=[];let dinge=0;const gesehen=new Set();
  for(let i=0;i<8;i++){
    setzeKarte({start:waehleStart(mulberry32(800+i)),felder:false,merkmale:'fantasy'});
    const alle=lageDerWelt(9),lage=alle.slice(0,8);
    const verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[alle[8].von],alle[8]]];
    const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
    for(const g of lage){
      gesehen.add(g.art);
      const plan=planeGebiet(g,{sichtbar,wege:verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b)),regel3:true,feldNoetig:[false,false,false]});
      assert.equal(plan.bauplaetze.length,3,`drei Bauplätze in ${g.art}`);
      const T=R.themen[g.art],d=[];
      for(let j=0;j<5;j++)for(const p of GR){const art=p.startsWith('pflanze')?'pflanze':p,l=T[art];d.push({id:`${p}-${j}`,platz:p,art,name:l[j%l.length].name})}
      const lageD=stelleDinge(plan,d,nummer);
      for(const x of d){const p=lageD.get(x.id);if(!p.platz||p.platz.reserve)continue;dinge++;
        if(wegAbstandPx(plan,p.x,p.y)<(x.art==='tier'?ABSTAND_TIER:ABSTAND_KLEIN)-1e-9)fehler.push(`${x.name} zu nah am Weg (${g.art})`);
        const k=plan.kacheln[Math.floor(p.y/32)*KB+Math.floor(p.x/32)];if(k&&(k.art==='meer'))fehler.push(`${x.name} im Meer (${g.art})`)}
    }
  }
  setzeKarte();
  assert.deepEqual(fehler.slice(0,5),[],`${fehler.length} Fehler`);
  assert.ok(dinge>300,`${dinge}`);
  for(const a of ['zauberwald','hexenmoor'])assert.ok(gesehen.has(a),`${a} unter den ersten Gebieten`);
});

/* Probe v108: die sechs Dinge auf der Weltkarte gibt es im Katalog ihrer Welt, mit der Art, als die sie gezeichnet werden */
test('Weltkarte: jedes gezeigte Ding steht im Katalog seiner Welt',async()=>{
  const {WELTEN}=await import('../src/welten.js');
  const {regel,aktuelleRegelVon}=await import('../src/growth/katalog.js');
  const ART={bauwerk:'bauwerk',pflanze:'pflanze',tier:'tier',ding:'ueberraschung'};
  for(const w of WELTEN){
    assert.equal(w.zeigen?.length,6,`${w.id}: sechs Dinge`);
    const r=regel(aktuelleRegelVon(w.id),w.id),namen=new Set();
    const sammle=(o,art)=>{if(Array.isArray(o))for(const e of o){if(e?.name)namen.add(`${art}|${e.name}`)}else if(o&&typeof o==='object')for(const [k,v] of Object.entries(o))sammle(v,Object.values(ART).includes(k)?k:art)};
    sammle(r,null);
    for(const [art,name] of w.zeigen)assert.ok(namen.has(`${ART[art]}|${name}`),`${w.id}: ${name} als ${art}`);
  }
});
