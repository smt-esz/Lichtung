/* Tests für den Umzug zwischen Welten (Paket 16). Aufruf: node --test tests/umzug.test.mjs
   Einträge und Ziele bleiben, die Landschaft wächst in der neuen Welt aus ihnen. Zieht man zurück, sieht die frühere Welt aus wie vorher.
   Das Feld frueher ist freiwillig, das Sicherungsformat bleibt 2. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pruefeWachstum,pruefeStand,FORMAT_VERSION} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,hebeRegelAn,umzug,neuBeginnen,weltVon} from '../src/growth/welt.js';
import {mulberry32} from '../src/growth/zufall.js';

const HEUTE='2026-12-09';
const bild=w=>JSON.stringify({g:w.gebiete,f:w.fertig,a:w.inArbeit});
const zieht=(stand,ziel,saat)=>({...stand,wachstum:umzug(stand.wachstum,ziel,mulberry32(saat))});

test('Umzug: neue Welt mit eigenem Start, die alte wird gemerkt, Einträge bleiben',()=>{
  const s=beispielStand(new Date(2026,11,9));
  s.wachstum={regelVersion:3,start:{x:219,y:3848}};
  const u=zieht(s,'urzeit',7);
  assert.equal(weltVon(u),'urzeit');
  assert.ok(u.wachstum.start);
  assert.deepEqual(u.wachstum.frueher,{standard:{regelVersion:3,start:{x:219,y:3848}}});
  assert.equal(u.eintraege,s.eintraege);
  const w=berechneWelt(u,HEUTE);
  assert.equal(w.welt,'urzeit');
  assert.ok(w.fertig.length>0,'die Urzeit wächst aus denselben Einträgen');
});

test('Zurückziehen: die frühere Welt sieht genau aus wie vorher, auch über drei Welten',()=>{
  const s=beispielStand(new Date(2026,11,9));
  s.wachstum={regelVersion:3,start:{x:219,y:3848}};
  const vorher=bild(berechneWelt(s,HEUTE));
  const a=zieht(s,'meer',1),b=zieht(a,'fantasy',2),c=zieht(b,'standard',3);
  assert.deepEqual(c.wachstum,{regelVersion:3,start:{x:219,y:3848},frueher:{meer:{regelVersion:2,start:a.wachstum.start},fantasy:{regelVersion:2,start:b.wachstum.start}}});
  assert.equal(bild(berechneWelt(c,HEUTE)),vorher);
  /* zurück ins Meer: dieselbe Insel wie beim ersten Besuch */
  const d=zieht(c,'meer',99);
  assert.deepEqual(d.wachstum.start,a.wachstum.start);
  assert.equal(bild(berechneWelt(d,HEUTE)),bild(berechneWelt(a,HEUTE)));
});

test('Eine alte Standardwelt nach Regel 1 behält Regel 1 und bleibt ohne Start',()=>{
  const s=beispielStand(new Date(2026,11,9));
  s.wachstum={regelVersion:1};
  const vorher=bild(berechneWelt(s,HEUTE));
  const zurueck=zieht(zieht(s,'fantasy',4),'standard',5);
  assert.equal(zurueck.wachstum.regelVersion,1);
  assert.equal(zurueck.wachstum.start,undefined);
  assert.equal(zurueck.wachstum.welt,undefined);
  assert.equal(bild(berechneWelt(zurueck,HEUTE)),vorher);
  const an=hebeRegelAn(zurueck,HEUTE,mulberry32(1));
  assert.ok(an==null||(an.regelVersion<3&&!an.start),'eine gewachsene Regel-1-Welt bekommt keinen neuen Start');
});

test('Umzug in dieselbe Welt ändert nichts, unbekannte Welt wird abgewiesen',()=>{
  const w={welt:'urzeit',regelVersion:1,start:{x:3,y:4}};
  assert.equal(umzug(w,'urzeit',mulberry32(1)),w);
  assert.throws(()=>umzug(w,'mond',mulberry32(1)));
});

test('Neu beginnen behält die gemerkten Welten, hebeRegelAn auch',()=>{
  const w={welt:'urzeit',regelVersion:1,start:{x:3,y:4},frueher:{standard:{regelVersion:3,start:{x:1,y:2}}}};
  const n=neuBeginnen(w,mulberry32(8));
  assert.equal(n.welt,'urzeit');
  assert.notDeepEqual(n.start,w.start);
  assert.deepEqual(n.frueher,w.frueher);
  const ohneStart={eintraege:{},aktivitaeten:[],wachstum:{welt:'urzeit',regelVersion:1,frueher:w.frueher}};
  assert.deepEqual(hebeRegelAn(ohneStart,HEUTE,mulberry32(2)).frueher,w.frueher);
});

test('frueher im Datenmodell: gelesen, geprüft, übersteht die Sicherung, Format bleibt 2',()=>{
  assert.equal(FORMAT_VERSION,2);
  const w={welt:'meer',regelVersion:1,start:{x:9,y:9},frueher:{standard:{regelVersion:3,start:{x:1,y:2}},urzeit:{regelVersion:1}}};
  assert.deepEqual(pruefeWachstum(w),w);
  assert.deepEqual(pruefeWachstum({regelVersion:3,frueher:{}}),{regelVersion:3});
  for(const f of [[],'x',{Meer:{regelVersion:1}},{urzeit:{}},{urzeit:{regelVersion:1,start:{x:'a',y:1}}},{meer:{regelVersion:1}}])
    assert.throws(()=>pruefeWachstum({welt:'meer',regelVersion:1,frueher:f}),undefined,JSON.stringify(f));
  assert.throws(()=>pruefeWachstum({regelVersion:3,frueher:{standard:{regelVersion:3}}}),'die aktuelle Welt steht nicht in frueher');
  const s=beispielStand(new Date(2026,11,9));s.wachstum=w;
  const zurueck=leseSicherung(sicherungAlsText(pruefeStand(s),new Date(2026,11,9))).stand;
  assert.deepEqual(zurueck.wachstum,w);
  /* ältere Sicherungen ohne das Feld gelten unverändert */
  assert.deepEqual(pruefeWachstum({regelVersion:3,start:{x:1,y:2}}),{regelVersion:3,start:{x:1,y:2}});
});
