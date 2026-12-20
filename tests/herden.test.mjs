/* Paket 35: Herden. In der Urzeit öffnen ein Bauwerk und zwei Herden das nächste Gebiet, dann ein Wildwechsel.
   Im Meer zwei Bauten und eine Herde, dann der Steg. Herdentiere ziehen in allen Welten in kleinen Gruppen.
   Aufruf: node --test tests/herden.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,wachstumFuerWelt,hebeRegelAn} from '../src/growth/welt.js';
import {regel,AKTUELLE_REGEL} from '../src/growth/katalog.js';
import {HERDE,herdeGroesse,herdeVersatz,ARTEN,artVon} from '../src/canvas/bewegung.js';

const weltVon=(welt,saat=3,tage=300)=>{const s=beispielStand({tage,saat});s.wachstum=wachstumFuerWelt(s.wachstum,welt);return berechneWelt(s,'2026-12-09')};
const gebiet=(w,nr)=>w.fertig.filter(d=>d.gebiet===nr&&d.platz==='bauwerk');

test('Urzeit: je Gebiet ein Bauwerk, zwei Herden, dann der Wildwechsel',()=>{
  for(const saat of [3,7,11]){const w=weltVon('urzeit',saat);
    assert.equal(w.regelVersion,4);assert.ok(w.gebiete.length>2);
    for(let nr=0;nr<w.gebiete.length-1;nr++){const g=gebiet(w,nr);
      assert.deepEqual(g.map(d=>d.art),['bauwerk','tier','tier','pfad'],`Gebiet ${nr}`);
      assert.equal(g[3].name,'Wildwechsel');
      assert.ok(g[1].herde&&g[2].herde);assert.notEqual(g[1].name,g[2].name,`zwei verschiedene Herden in Gebiet ${nr}`);
      for(const d of g.slice(1,3))assert.ok(HERDE[d.name],`${d.name} lebt in einer Herde`)}}
});

test('Meer: je Gebiet zwei Bauten und eine Herde, dann der Steg',()=>{
  for(const saat of [3,7]){const w=weltVon('meer',saat);
    assert.equal(w.regelVersion,5);
    for(let nr=0;nr<w.gebiete.length-1;nr++){const g=gebiet(w,nr);
      assert.deepEqual(g.map(d=>d.art),['bauwerk','bauwerk','tier','pfad'],`Gebiet ${nr}`);
      assert.equal(g[3].name,'Steg übers Wasser');assert.ok(g[2].herde&&HERDE[g[2].name])}}
});

test('Standard und Zauberland wachsen weiter wie bisher, ohne Herden im Ablauf',()=>{
  assert.equal(AKTUELLE_REGEL.fantasy,3);
  for(const welt of ['standard','fantasy']){const w=weltVon(welt);
    assert.ok(!regel(w.regelVersion,welt).folge);
    assert.ok(!w.fertig.some(d=>d.herde),welt)}
});

test('Eine alte Urzeit (Regel 3) und ein altes Meer (Regel 4) gehen auf die neue Regel, Start bleibt',()=>{
  for(const [welt,alt,neu] of [['urzeit',3,4],['meer',4,5]]){
    const s=beispielStand({tage:60,saat:5});s.wachstum={...wachstumFuerWelt(s.wachstum,welt),regelVersion:alt};
    const h=hebeRegelAn(s,'2026-12-09');
    assert.equal(h.regelVersion,neu);assert.deepEqual(h.start,s.wachstum.start);assert.equal(h.welt,welt)}
});

test('Herdengröße: allein unter Stufe 2, zu zweit scheu, als ganze Herde fest aus dem Tier',()=>{
  assert.equal(herdeGroesse('Fuchs',3,1),1);
  assert.equal(herdeGroesse('Kuh',1,1),1);
  assert.equal(herdeGroesse('Kuh',2,1),2);
  for(const [name,[a,b]] of Object.entries(HERDE)){
    assert.ok(ARTEN[artVon(name)],`${name} hat eine Art`);
    for(let saat=0;saat<40;saat++){const n=herdeGroesse(name,3,saat);assert.ok(n>=a&&n<=b&&n>=2&&n<=4,`${name}: ${n}`)}
    assert.equal(herdeGroesse(name,3,17),herdeGroesse(name,3,17))}
  for(const name of ['Tyrannosaurus','Ankylosaurus','Compsognathus'])assert.ok(!HERDE[name],`${name} lebt allein`);
});

test('Ein Herdentier rückt nur auf Boden, den es betreten darf',()=>{
  const geht=new Set(ARTEN[artVon('Kuh')].geht),land=[...geht][0];
  /* nur die Kachel links ist Land: das Tier rückt nach links */
  const R={klasse:(X,Y)=>X===0&&Y===0?land:0};
  const [vx,vy]=herdeVersatz(R,'Kuh',2,20,40,8);
  assert.ok(geht.has(R.klasse(Math.floor((40+vx)/32),Math.floor((8+vy)/32))),`${vx},${vy}`);
  /* nirgends Land: dicht dahinter */
  assert.deepEqual(herdeVersatz({klasse:()=>0},'Kuh',1,20,40,8),[0,2]);
});
