/* Rechenkern der Rückschau (Paket 10b): Blasen, Monatsraster, Suche, "Vor einem Monat" */
import test from 'node:test';
import assert from 'node:assert/strict';
import {gedankenBlasen,monatsRaster,fruehesterMonat,monatPlus,sucheText,erinnerungsKarte} from '../src/growth/rueckschau.js';
import {leererStand,neuerEintrag} from '../src/data/modell.js';

const mit=(eintr)=>{
  const s=leererStand();
  for(const [k,e] of Object.entries(eintr))s.eintraege[k]={...neuerEintrag(k),...e};
  return s;
};

test('Blasen: nur Tage mit Gedanke, höchstens max, fest pro Tag, neu mischen ändert die Wahl',()=>{
  const e={};
  for(let i=1;i<=20;i++)e[`2026-11-${String(i).padStart(2,'0')}`]={gedanke:'Gedanke '+i};
  e['2026-11-25']={stimmung:3};                           // ohne Gedanke
  const s=mit(e);
  const a=gedankenBlasen(s,'2026-12-08');
  assert.equal(a.length,4);
  assert.deepEqual(a,gedankenBlasen(s,'2026-12-08'));
  assert.ok(a.every(b=>/Gedanke/.test(b.text)));
  assert.deepEqual(a.map(b=>b.datum),[...a.map(b=>b.datum)].sort().reverse(),'neueste zuerst');
  const andere=new Set();for(let z=1;z<8;z++)andere.add(gedankenBlasen(s,'2026-12-08',{salz:z}).map(b=>b.datum).join());
  assert.ok(andere.size>1,'neu mischen wechselt');
});
test('Blasen: sehr alte Gedanken kommen vor, wenn es sonst zu wenige gibt; leerer Stand ergibt nichts',()=>{
  const s=mit({'2026-01-05':{gedanke:'Alt'},'2026-12-01':{gedanke:'Neu'}});
  assert.equal(gedankenBlasen(s,'2026-12-08').length,2);
  assert.deepEqual(gedankenBlasen(leererStand(),'2026-12-08'),[]);
});
test('Blasen: ein Gedanke aus der Zukunft kommt nicht vor',()=>{
  const s=mit({'2026-12-20':{gedanke:'Später'},'2026-12-01':{gedanke:'Jetzt'}});
  assert.deepEqual(gedankenBlasen(s,'2026-12-08').map(b=>b.datum),['2026-12-01']);
});
test('Monatsraster: Montag zuerst, Lücken vorn und hinten, Dezember 2026 beginnt an einem Dienstag',()=>{
  const w=monatsRaster(leererStand(),2026,12,'2026-12-08');
  assert.ok(w.every(x=>x.length===7));
  assert.equal(w[0][0],null);assert.equal(w[0][1].datum,'2026-12-01');
  assert.equal(w.flat().filter(Boolean).length,31);
  assert.equal(w.flat().find(z=>z&&z.heute).datum,'2026-12-08');
  assert.ok(w.flat().filter(z=>z&&z.datum>'2026-12-08').every(z=>z.zukunft));
});
test('Monatsraster: Februar im Schaltjahr hat 29 Tage, Stimmung und Gedanke stehen in der Zelle',()=>{
  assert.equal(monatsRaster(leererStand(),2028,2,'2028-03-01').flat().filter(Boolean).length,29);
  const s=mit({'2026-12-03':{stimmung:4,gedanke:'Hell'},'2026-12-04':{erledigt:['yoga']}});
  const z=monatsRaster(s,2026,12,'2026-12-08').flat().filter(Boolean);
  const d3=z.find(x=>x.datum==='2026-12-03'),d4=z.find(x=>x.datum==='2026-12-04'),d5=z.find(x=>x.datum==='2026-12-05');
  assert.deepEqual([d3.stimmung,d3.gedanke,d3.eintrag],[4,true,true]);
  assert.deepEqual([d4.stimmung,d4.gedanke,d4.eintrag],[null,false,true]);
  assert.equal(d5.eintrag,false);
});
test('Monate: früheste, vor und zurück über den Jahreswechsel',()=>{
  const s=mit({'2026-02-14':{gedanke:'x'},'2026-12-01':{gedanke:'y'}});
  assert.deepEqual(fruehesterMonat(s,'2026-12-08'),{j:2026,m:2});
  assert.deepEqual(fruehesterMonat(leererStand(),'2026-12-08'),{j:2026,m:12});
  assert.deepEqual(monatPlus({j:2026,m:12},1),{j:2027,m:1});
  assert.deepEqual(monatPlus({j:2026,m:1},-1),{j:2025,m:12});
});
test('Suche: Gedanken und Aktivitätsnamen, neueste zuerst, kurze Eingabe sucht nichts',()=>{
  const s=mit({'2026-12-01':{gedanke:'Heute war es ruhig im Garten.'},'2026-12-05':{gedanke:'Garten umgegraben',erledigt:['yoga']},'2026-12-06':{erledigt:['yoga']}});
  s.aktivitaeten=[{id:'yoga',name:'Yoga',bereich:'aktivitaet',aktiv:true}];
  const r=sucheText(s,'garten');
  assert.deepEqual(r.treffer.map(x=>x.datum),['2026-12-05','2026-12-01']);
  assert.deepEqual(sucheText(s,'YOGA').treffer.map(x=>x.datum),['2026-12-06','2026-12-05']);
  assert.deepEqual(sucheText(s,'g').treffer,[]);
  assert.equal(sucheText(s,'garten',1).mehr,1);
  assert.deepEqual(sucheText(s,'gibtesnicht').treffer,[]);
});
test('Vor einem Monat: derselbe Tag, nur mit Gedanke, kürzere Monate werden übersprungen',()=>{
  const s=mit({'2026-11-08':{gedanke:'Damals ruhig'},'2026-09-08':{gedanke:'Früher'}});
  const k=erinnerungsKarte(s,'2026-12-08');
  assert.equal(k.datum,'2026-11-08');assert.equal(k.label,'Vor einem Monat');
  assert.equal(erinnerungsKarte(mit({'2026-09-08':{gedanke:'Früher'}}),'2026-12-08').label,'Vor drei Monaten');
  assert.equal(erinnerungsKarte(mit({'2026-11-08':{stimmung:2}}),'2026-12-08'),null);
  assert.equal(erinnerungsKarte(mit({'2026-02-28':{gedanke:'x'}}),'2026-03-31'),null,'31. März: kein 31. Februar');
  assert.equal(erinnerungsKarte(leererStand(),'2026-12-08'),null);
});
