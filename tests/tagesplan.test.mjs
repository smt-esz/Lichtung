/* Tests für Paket 30, Vorhaben des Tages. Aufruf: node --test tests/tagesplan.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pruefeTagesplan,geplant,mitGeplant,mitModus,planAn,planbar,planFrage,merkerPlanFrage,PLAN_VORAUS,PLANFRAGE_SATZ} from '../src/growth/tagesplan.js';
import {pruefeStand,leererStand} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt} from '../src/growth/welt.js';

const H='2026-12-10';

test('Unlesbares fällt still weg, ein leerer Plan ist gar kein Plan',()=>{
  assert.equal(pruefeTagesplan(null),null);
  assert.equal(pruefeTagesplan([]),null);
  assert.equal(pruefeTagesplan({tage:{}}),null);
  assert.equal(pruefeTagesplan({an:false,tage:{'2026-12-10':[]}}),null);
  assert.deepEqual(pruefeTagesplan({an:true,tage:{'kaputt':['a'],'2026-12-11':['yoga',3,'yoga','']}}),{an:true,tage:{'2026-12-11':['yoga']}});
});

test('Vormerken, wieder abwählen, Modus an und aus',()=>{
  let p=mitGeplant(null,H,'yoga',true,H);
  assert.deepEqual(geplant(p,H),['yoga']);
  assert.equal(planAn(p),false,'Ja beim Vorschlag schaltet den Modus nicht ein');
  p=mitModus(p,true);assert.equal(planAn(p),true);
  p=mitGeplant(p,'2026-12-17','lesen',true,H);
  assert.deepEqual(geplant(p,'2026-12-17'),['lesen']);
  p=mitGeplant(p,H,'yoga',false,H);
  assert.deepEqual(geplant(p,H),[]);
  p=mitModus(p,false);
  assert.deepEqual(geplant(p,'2026-12-17'),['lesen'],'ausschalten löscht nichts');
  assert.equal(mitModus(mitGeplant(p,'2026-12-17','lesen',false,H),false),null);
});

test('Vergangene Tage fallen beim Schreiben weg, nichts wird übertragen',()=>{
  const p=mitGeplant({an:true,tage:{'2026-12-08':['yoga'],'2026-12-09':['lesen']}},H,'gitarre',true,H);
  assert.deepEqual(Object.keys(p.tage),[H]);
  assert.deepEqual(geplant(p,H),['gitarre']);
});

test('Vorplanen höchstens eine Woche voraus',()=>{
  assert.equal(PLAN_VORAUS,7);
  assert.ok(planbar(H,H));
  assert.ok(planbar('2026-12-17',H));
  assert.ok(!planbar('2026-12-18',H));
  assert.ok(!planbar('2026-12-09',H),'gestern nicht mehr');
});

test('Frage am Morgen nur mit Modus, einmal am Tag, ohne Vorgemerktes',()=>{
  const s=leererStand();
  assert.equal(planFrage(s,H,{}),false,'ohne Modus nie');
  s.tagesplan={an:true,tage:{}};
  assert.equal(planFrage(s,H,{}),true);
  assert.equal(planFrage(s,H,merkerPlanFrage(H)),false,'beantwortet');
  assert.equal(planFrage(s,'2026-12-11',merkerPlanFrage(H)),true,'am nächsten Tag wieder');
  s.tagesplan.tage[H]=['yoga'];
  assert.equal(planFrage(s,H,{}),false,'schon etwas vorgenommen');
  const leer={...leererStand(),aktivitaeten:[{id:'x',name:'X',bereich:'nicht-vergessen',aktiv:true}],tagesplan:{an:true,tage:{}}};
  assert.equal(planFrage(leer,H,{}),false,'ohne Vorhaben keine Frage');
  assert.ok(!/[!–—\d]/.test(PLANFRAGE_SATZ)&&/\?$/.test(PLANFRAGE_SATZ));
});

test('Rundreise: der Tagesplan kommt mit in die Sicherung, Format bleibt 2',()=>{
  const s={...beispielStand({tage:20}),tagesplan:{an:true,tage:{'2026-12-11':['yoga','lesen'],'2026-12-14':['radfahren']}}};
  const text=sicherungAlsText(s);
  assert.equal(JSON.parse(text).formatVersion,2);
  const {stand}=leseSicherung(text);
  assert.deepEqual(stand.tagesplan,s.tagesplan);
  assert.deepEqual(stand,pruefeStand(s));
});

test('Eine alte Sicherung ohne Tagesplan läuft weiter, ohne Feld',()=>{
  const s=beispielStand({tage:20});
  const {stand}=leseSicherung(sicherungAlsText(s));
  assert.ok(!('tagesplan' in stand));
});

test('Die Welt liest den Tagesplan nie',()=>{
  const s=beispielStand({tage:40});
  const mit={...s,tagesplan:{an:true,tage:{'2026-12-11':s.aktivitaeten.map(a=>a.id)}}};
  assert.deepEqual(berechneWelt(pruefeStand(mit)),berechneWelt(pruefeStand(s)));
});
