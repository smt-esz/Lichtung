/* Logik-Test für Paket 19b: Vorrat und Wahl der Schreibanlässe, Feld `frage` im Eintrag. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {FRAGEN,GRUPPEN,frageFuer,schrittVon} from '../src/growth/schreibanlaesse.js';
import {pruefeEintrag} from '../src/data/modell.js';

test('Vorrat: Fragen ohne Doppel, ruhig geschrieben', ()=>{
  assert.ok(FRAGEN.length>=30);
  assert.equal(new Set(FRAGEN).size,FRAGEN.length);
  for(const f of FRAGEN){
    assert.ok(f.endsWith('?'),f);
    assert.ok(!/[!–—]|highlight|wenn du magst/i.test(f),f);
    assert.ok(f.length<=100,f);
  }
  assert.ok(GRUPPEN.every(g=>g.fragen.length>=3));
  assert.ok(FRAGEN.includes('Was war heute dein schönster Moment des Tages?'));
});

test('Frage des Tages ist fest, Andere Frage geht den ganzen Vorrat durch', ()=>{
  assert.equal(frageFuer('2026-12-09'),frageFuer('2026-12-09',0));
  const runde=new Set(FRAGEN.map((_,n)=>frageFuer('2026-12-09',n)));
  assert.equal(runde.size,FRAGEN.length);
  assert.equal(frageFuer('2026-12-09',FRAGEN.length),frageFuer('2026-12-09',0));
  const tage=new Set(Array.from({length:20},(_,i)=>frageFuer(`2026-11-${String(i+1).padStart(2,'0')}`)));
  assert.ok(tage.size>=10,'verschiedene Tage, verschiedene Fragen');
});

test('schrittVon findet die Stelle einer gespeicherten Frage wieder', ()=>{
  for(const n of [0,1,7,FRAGEN.length-1])assert.equal(schrittVon('2026-12-06',frageFuer('2026-12-06',n)),n);
  assert.equal(schrittVon('2026-12-06','Gibt es nicht?'),-1);
});

test('Feld frage: nur mit Gedanke, sonst still weg, fremde Werte abgewiesen', ()=>{
  const e={datum:'2026-12-06',stimmung:null,erledigt:[],gedanke:'Antwort',frage:'Wofür bist du heute dankbar?'};
  assert.equal(pruefeEintrag(e,'2026-12-06').frage,'Wofür bist du heute dankbar?');
  assert.ok(!('frage' in pruefeEintrag({...e,gedanke:'  '},'2026-12-06')));
  assert.ok(!('frage' in pruefeEintrag({...e,frage:''},'2026-12-06')));
  assert.ok(!('frage' in pruefeEintrag({...e,frage:undefined},'2026-12-06')));
  assert.throws(()=>pruefeEintrag({...e,frage:3},'2026-12-06'));
  assert.throws(()=>pruefeEintrag({...e,frage:'x'.repeat(301)},'2026-12-06'));
});

test('Rückschau: Blasen und Erinnerung bringen die Frage mit', async()=>{
  const {gedankenBlasen,erinnerungsKarte}=await import('../src/growth/rueckschau.js');
  const e=(datum,gedanke,frage)=>({datum,stimmung:null,erledigt:[],gedanke,...(frage?{frage}:{}),geaendert:'2026-12-01T08:00:00Z'});
  const stand={aktivitaeten:[],eintraege:{'2026-12-05':e('2026-12-05','Auf den Spaziergang.','Worauf freust du dich morgen?'),'2026-12-06':e('2026-12-06','Ruhig.'),'2026-11-09':e('2026-11-09','Tee.','Wie war das Licht heute?')}};
  const bl=gedankenBlasen(stand,'2026-12-09');
  assert.equal(bl.find(b=>b.datum==='2026-12-05').frage,'Worauf freust du dich morgen?');
  assert.ok(!('frage' in bl.find(b=>b.datum==='2026-12-06')));
  assert.equal(erinnerungsKarte(stand,'2026-12-09').frage,'Wie war das Licht heute?');
});
