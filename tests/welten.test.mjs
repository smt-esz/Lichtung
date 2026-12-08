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

const ohneNeues=({welt,startFrei,...rest})=>rest;
const pruefsumme=w=>createHash('sha256').update(JSON.stringify(ohneNeues(w))).digest('hex').slice(0,16);

test('Fehlt die Welt, gilt die Standardwelt',()=>{
  const s=leererStand();
  assert.equal(s.wachstum.welt,undefined);
  assert.equal(weltVon(s),'standard');
  assert.equal(weltVon({}),'standard');
  assert.equal(regelVon(s.wachstum),REGELN[3]);
  assert.equal(regelVon(undefined),REGELN[3]);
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
  assert.deepEqual(Object.keys(KATALOGE).sort(),['fantasy','standard']);
  assert.equal(KATALOGE.standard,REGELN);
  assert.equal(AKTUELLE_REGEL.standard,3);
  assert.equal(AKTUELLE_REGEL.fantasy,1);
  assert.equal(regel(1,'fantasy').startFrei,true);
  assert.equal(regel(2),REGELN[2]);
  assert.throws(()=>regel(1,'weltraum'),/Welt "weltraum"/);
  assert.throws(()=>regel(2,'fantasy'),/Wachstumsregel 2/);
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
  assert.equal(pruefsumme(berechneWelt(pruefStand({...s,wachstum:{...s.wachstum,welt:'standard'}}),'2026-12-09')),VORHER[7]);
});
const pruefStand=s=>pruefeStand(s);

test('Die Fantasy-Welt wächst aus ihrem eigenen Katalog, auf derselben Karte und nach denselben Regeln',()=>{
  const s=beispielStand({tage:240,saat:7}), std=berechneWelt(s,'2026-12-09');
  const f={...s,wachstum:wachstumFuerWelt(s.wachstum,'fantasy')};
  assert.deepEqual(f.wachstum,{welt:'fantasy',regelVersion:1,start:s.wachstum.start});
  const w=berechneWelt(f,'2026-12-09');
  assert.equal(w.welt,'fantasy');assert.equal(w.startFrei,true);
  /* Gleiche Schritte und gleiche Folge der Gebietsarten (dieselbe Karte). Die Tage, an denen sich Gebiete öffnen,
     dürfen abweichen, weil die Bauwerke der Fantasy-Welt andere Schrittzahlen haben. */
  assert.equal(w.schritteGesamt,std.schritteGesamt);
  const n=Math.min(w.gebiete.length,std.gebiete.length);
  assert.deepEqual(w.gebiete.slice(0,n).map(g=>g.art),std.gebiete.slice(0,n).map(g=>g.art));
  assert.ok(w.gebiete.length>1,'in 240 Tagen öffnet sich mehr als ein Gebiet');
  const R=regel(1,'fantasy'),namen=new Set();
  for(const t of Object.values(R.themen))for(const k of ['bauwerk','pflanze','tier','ueberraschung'])for(const d of t[k])namen.add(d.name);
  namen.add(R.pfad.name);
  for(const d of [...w.fertig,...w.baustellen])assert.ok(namen.has(d.name),`${d.name} gehört zur Fantasy-Welt`);
  const gebietsnamen=new Set(R.gebiete.map(g=>g.name));
  for(const g of w.gebiete)assert.ok(gebietsnamen.has(g.name),g.name);
  /* Feste Rechnung: zweimal dasselbe */
  assert.deepEqual(berechneWelt(f,'2026-12-09'),w);
  assert.deepEqual(karteVon(f),{start:s.wachstum.start,felder:false});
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
  assert.equal(neu.welt,'fantasy');assert.equal(neu.regelVersion,1);assert.ok(Number.isInteger(neu.start.x));
  assert.equal(hebeRegelAn({...s,wachstum:neu},'2026-12-09',mulberry32(6)),null);
  /* Eine Fantasy-Welt mit Einträgen wird nie auf eine Standardregel gehoben */
  const b=beispielStand({tage:30,saat:3});b.wachstum=wachstumFuerWelt(b.wachstum,'fantasy');
  assert.equal(hebeRegelAn(b,'2026-12-09',mulberry32(7)),null);
});

test('wachstumFuerWelt: behält den Start, Standard ohne Feld, unbekannte Welt wirft',()=>{
  assert.deepEqual(wachstumFuerWelt({regelVersion:3,start:{x:3,y:4}},'standard'),{regelVersion:3,start:{x:3,y:4}});
  assert.deepEqual(wachstumFuerWelt({welt:'fantasy',regelVersion:1},'standard'),{regelVersion:3});
  assert.throws(()=>wachstumFuerWelt({regelVersion:3},'weltraum'));
});

test('Weltbeschreibungen: jede Welt mit Katalog, fünf Stimmungswörtern, Erzählung; Fantasy bis 11b nur in der Werkstatt',()=>{
  for(const w of WELTEN){
    assert.ok(KATALOGE[w.id],w.id);
    assert.equal(w.stimmung.length,5);
    assert.ok(w.erzaehlung.length>20&&w.name&&w.gebiete.length>=3);
    for(const t of [w.name,w.erzaehlung,w.besonderes,...w.gebiete,...w.stimmung])assert.ok(!/[!–—]/.test(t),`ruhig, ohne Ausrufezeichen und Gedankenstriche: ${t}`);
  }
  assert.deepEqual(stimmungsWoerter('standard'),['schwer','zäh','still','leicht','hell']);
  assert.equal(weltInfo('gibtsnicht').id,STANDARDWELT);
  assert.deepEqual(waehlbareWelten(false).map(w=>w.id),['standard']);
  assert.deepEqual(waehlbareWelten(true).map(w=>w.id),['standard','fantasy']);
});
