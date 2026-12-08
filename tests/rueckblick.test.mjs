/* Rechenkern des Rückblicks: Zahlen der Woche, Reihenfolge im Logbuch, Tagesgrenze, Monatswechsel.
   Aufruf: node --test tests/rueckblick.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wochenStart,woche,logbuch,kurz,fruehesterWochenStart} from '../src/growth/rueckblick.js';
import {logischerTag} from '../src/growth/tag.js';
import {testStand} from './testdaten-rueckblick.mjs';

const stand=testStand();

test('Wochenstart ist der Montag, auch über den Monatswechsel',()=>{
  assert.equal(wochenStart('2026-12-03'),'2026-11-30');   // Do -> Mo im Vormonat
  assert.equal(wochenStart('2026-11-30'),'2026-11-30');   // Montag bleibt
  assert.equal(wochenStart('2026-12-06'),'2026-11-30');   // Sonntag gehört zur Woche davor
  assert.equal(wochenStart('2026-12-07'),'2026-12-07');
  assert.equal(wochenStart('2027-01-01'),'2026-12-28');   // über den Jahreswechsel
});

test('Tagesgrenze: um 3:30 gilt noch die alte Woche, ab 4:00 die neue',()=>{
  assert.equal(wochenStart(logischerTag(new Date(2026,11,7,3,30))),'2026-11-30');
  assert.equal(wochenStart(logischerTag(new Date(2026,11,7,3,59))),'2026-11-30');
  assert.equal(wochenStart(logischerTag(new Date(2026,11,7,4,0))),'2026-12-07');
});

test('Woche nach Tagen: sieben Tage, Stimmung, Aktivitäten in Reihenfolge der Liste',()=>{
  const w=woche(stand,'2026-11-30','2026-12-08');
  assert.deepEqual(w.tage.map(t=>t.datum),['2026-11-30','2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06']);
  assert.equal(w.ende,'2026-12-06');
  assert.deepEqual(w.tage[0].aktivitaeten.map(a=>a.id),['gitarre','yoga']);        // nicht in der Reihenfolge des Antippens
  assert.equal(w.tage[0].stimmung,2);
  assert.deepEqual(w.tage[1].aktivitaeten.map(a=>a.id),['lesen','schwimmen']);     // doppeltes Lesen nur einmal
  assert.equal(w.tage[1].stimmung,null);
  assert.deepEqual(w.tage[2].aktivitaeten,[]);                                     // Tag ohne Eintrag
  assert.equal(w.tage[2].hatEintrag,false);
  assert.deepEqual(w.tage[3].aktivitaeten.map(a=>a.id),['gitarre','yoga','fruehstueck-vorbereiten']);
  assert.equal(w.tage[3].stimmung,4);
  assert.equal(w.tage[6].gedanke,'Nur ein Gedanke.');
  assert.ok(w.tage.every(t=>!t.zukunft));
});

test('Woche nach Aktivität: Anzahl je Aktivität, ausgeblendete zählen, Reihenfolge der Liste',()=>{
  const w=woche(stand,'2026-11-30','2026-12-08');
  assert.deepEqual(w.summen.map(s=>[s.id,s.anzahl]),[
    ['gitarre',2],['yoga',2],['lesen',1],['fruehstueck-vorbereiten',1],['schwimmen',1]
  ]);
  assert.equal(w.summen.find(s=>s.id==='schwimmen').aktiv,false);
  /* Der 28.11. und der 8.12. liegen in anderen Wochen und zählen hier nicht mit */
  assert.ok(!w.summen.some(s=>s.id==='radfahren'));
});

test('Raster: eine Zeile je Aktivität, sieben Werte je Zeile, leere Zeilen bleiben',()=>{
  const w=woche(stand,'2026-11-30','2026-12-08');
  const f=id=>w.zeilen.find(z=>z.id===id);
  assert.deepEqual(w.zeilen.map(z=>z.id),['gitarre','yoga','radfahren','lesen','putzen','bad-putzen','fruehstueck-vorbereiten','schwimmen']);
  assert.deepEqual(f('gitarre').tage,[true,false,false,true,false,false,false]);
  assert.deepEqual(f('yoga').tage,[true,false,false,true,false,false,false]);
  assert.deepEqual(f('lesen').tage,[false,true,false,false,false,false,false]);
  assert.deepEqual(f('fruehstueck-vorbereiten').tage,[false,false,false,true,false,false,false]);
  assert.deepEqual(f('radfahren').tage,[false,false,false,false,false,false,false]);   // aktiv, aber diese Woche nicht: Zeile bleibt
  assert.equal(f('radfahren').anzahl,0);
  assert.deepEqual(f('schwimmen').tage,[false,true,false,false,false,false,false]);   // ausgeblendet, aber in der Woche vorgekommen
  assert.equal(f('schwimmen').aktiv,false);
  /* In einer Woche ohne Schwimmen fehlt die ausgeblendete Zeile */
  assert.ok(!woche(stand,'2026-12-07','2026-12-08').zeilen.some(z=>z.id==='schwimmen'));
  /* Summe je Zeile stimmt mit der Zahl der Punkte überein */
  assert.ok(w.zeilen.every(z=>z.anzahl===z.tage.filter(Boolean).length));
});

test('Die laufende Woche: spätere Tage sind noch nicht dran',()=>{
  const w=woche(stand,'2026-12-07','2026-12-08');
  assert.deepEqual(w.tage.map(t=>t.zukunft),[false,false,true,true,true,true,true]);
  assert.deepEqual(w.summen.map(s=>[s.id,s.anzahl]),[['radfahren',1]]);
});

test('Leere Woche ist einfach leer',()=>{
  const w=woche(stand,'2026-11-16','2026-12-08');
  assert.deepEqual(w.summen,[]);
  assert.ok(w.tage.every(t=>!t.hatEintrag&&t.aktivitaeten.length===0));
});

test('Früheste Woche zum Zurückblättern: die mit dem ältesten Eintrag',()=>{
  assert.equal(fruehesterWochenStart(stand,'2026-12-08'),'2026-11-23');   // 28.11. ist ein Samstag
  assert.equal(fruehesterWochenStart({eintraege:{}},'2026-12-08'),'2026-12-07');
});

test('Logbuch: neueste zuerst, Einträge ohne Inhalt fehlen',()=>{
  const l=logbuch(stand);
  assert.deepEqual(l.map(e=>e.datum),['2026-12-08','2026-12-06','2026-12-03','2026-12-01','2026-11-30','2026-11-28']);
  assert.deepEqual(l[2].aktivitaeten.map(a=>a.name),['Gitarre','Yoga','Frühstück vorbereiten']);
  assert.equal(l[3].aktivitaeten.at(-1).name,'Schwimmen');                  // ausgeblendet, aber lesbar
});

test('Gedanke in Kurzform: am Wortende gekürzt',()=>{
  assert.equal(kurz('Hell.'),'Hell.');
  assert.equal(kurz('  zwei\n\nZeilen  '),'zwei Zeilen');
  const k=kurz(stand.eintraege['2026-11-28'].gedanke);
  assert.ok(k.endsWith('…')&&k.length<=91,k);
  assert.ok(!/\s…$/.test(k));
  assert.equal(kurz(''),'');
});

test('Der Stand wird nicht verändert',()=>{
  const vorher=JSON.stringify(stand);
  woche(stand,'2026-11-30','2026-12-08');logbuch(stand);
  assert.equal(JSON.stringify(stand),vorher);
});
