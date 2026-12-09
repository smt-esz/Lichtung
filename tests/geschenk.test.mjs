/* Tests für das erste Haus als Geschenk aus dem Onboarding (Paket 22). Aufruf: node --test tests/geschenk.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leererStand,pruefeWachstum} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,hebeRegelAn,wachstumFuerWelt,umzug,neuBeginnen,GESCHENK,GESCHENK_ID} from '../src/growth/welt.js';
import {mulberry32} from '../src/growth/zufall.js';
import {BILD} from '../src/ui/weltwahl.js';

const zufall=()=>mulberry32(42);
const START={x:30,y:20};

test('Ein neuer Stand mit Geschenk hat das erste Haus fertig im ersten Gebiet, ohne Eintrag',()=>{
  const s={...leererStand(),wachstum:{regelVersion:3,start:START,geschenk:true}};
  const w=berechneWelt(s,'2026-12-09');
  assert.equal(w.geschenk,true);
  assert.equal(w.schritteGesamt,0);
  assert.deepEqual(w.fertig.map(f=>[f.id,f.name,f.gebiet,f.art]),[[GESCHENK_ID,'Hütte mit Kamin',0,'bauwerk']]);
});

test('Jede Welt schenkt ihren Leitbau, derselbe wie auf der Weltkachel',()=>{
  for(const welt of ['standard','fantasy','urzeit','meer']){
    const s={...leererStand(),wachstum:{...wachstumFuerWelt({start:START},welt),geschenk:true}};
    const w=berechneWelt(s,'2026-12-09');
    assert.equal(w.fertig[0]?.name,GESCHENK[welt],welt);
    assert.equal(GESCHENK[welt],BILD[welt].bauwerk,welt);
  }
});

test('Das Geschenk zählt nicht mit: alles andere wächst genau wie ohne',()=>{
  for(const saat of [3,7,11]){
    const s=beispielStand({tage:240,saat}),mit={...s,wachstum:{...s.wachstum,geschenk:true}};
    const a=berechneWelt(s,'2026-12-09'),b=berechneWelt(mit,'2026-12-09');
    assert.deepEqual(b.fertig.slice(1),a.fertig);
    assert.deepEqual(b.baustellen,a.baustellen);
    assert.deepEqual(b.gebiete,a.gebiete);
    assert.equal(b.schritteGesamt,a.schritteGesamt);
  }
});

test('Ohne eigenen Start (Regel 1 und 2) gibt es kein Geschenk, ohne Merker auch nicht',()=>{
  const s=beispielStand({tage:30,saat:3});
  for(const v of [1,2]){const w=berechneWelt({...s,wachstum:{regelVersion:v,geschenk:true}},'2026-12-09');assert.ok(!w.fertig.some(f=>f.id===GESCHENK_ID));assert.equal(w.geschenk,undefined)}
  assert.ok(!berechneWelt(s,'2026-12-09').fertig.some(f=>f.id===GESCHENK_ID));
});

test('Der Merker bleibt bei Weltwahl, Umzug, neuem Startpunkt, Regelanhebung und Sicherung',()=>{
  const w={regelVersion:3,start:START,geschenk:true};
  assert.equal(wachstumFuerWelt(w,'fantasy').geschenk,true);
  const u=umzug(w,'meer',zufall());assert.equal(u.geschenk,true);assert.equal(u.welt,'meer');
  assert.equal(u.frueher.standard.geschenk,undefined,'in den gemerkten Welten steht kein eigener Merker');
  assert.equal(umzug(u,'standard',zufall()).geschenk,true);
  assert.equal(neuBeginnen(w,zufall()).geschenk,true);
  assert.equal(hebeRegelAn({...leererStand(),wachstum:{regelVersion:3,geschenk:true}},'2026-12-09',zufall()).geschenk,true);
  const s={...leererStand(),wachstum:w};
  assert.deepEqual(leseSicherung(sicherungAlsText(s)).stand.wachstum,w);
});

test('Ohne Merker bleibt das Wachstum Zeichen für Zeichen wie vorher, ein falscher Merker wird abgelehnt',()=>{
  assert.deepEqual(pruefeWachstum({regelVersion:3,start:START}),{regelVersion:3,start:START});
  assert.deepEqual(pruefeWachstum({regelVersion:3,start:START,geschenk:false}),{regelVersion:3,start:START});
  assert.throws(()=>pruefeWachstum({regelVersion:3,geschenk:'ja'}));
  assert.equal(wachstumFuerWelt({start:START},'fantasy').geschenk,undefined);
});
