/* v165: Vorhaben umbenennen, die reinen Regeln */
import test from 'node:test';
import assert from 'node:assert/strict';
import {namensFehler,fuegeZielHinzu} from '../src/data/ziele.js';
const L=[{id:'yoga',name:'Yoga',bereich:'aktivitaet',aktiv:true},{id:'lesen',name:'Lesen',bereich:'aktivitaet',aktiv:true},{id:'malen',name:'Malen',bereich:'aktivitaet',aktiv:false}];
test('Neuer Name: frei ja, leer, zu lang oder doppelt nein, Groß und klein am eigenen Namen ja',()=>{
  assert.equal(namensFehler(L,L[0],'Pilates'),null);assert.equal(namensFehler(L,L[0],'YOGA'),null);
  for(const n of ['','  ','x'.repeat(61),'lesen',' LESEN ','malen'])assert.ok(namensFehler(L,L[0],n),n);
});
test('Der alte Name ist danach frei: ein neues Yoga bekommt eine eigene Kennung und erbt keine Einträge',()=>{
  const um=L.map(a=>a.id==='yoga'?{...a,name:'Pilates'}:a),{aktivitaeten}=fuegeZielHinzu(um,{name:'Yoga',bereich:'aktivitaet'});
  assert.equal(aktivitaeten.find(a=>a.name==='Pilates').id,'yoga');assert.equal(aktivitaeten.find(a=>a.name==='Yoga').id,'yoga-2');
  assert.equal(new Set(aktivitaeten.map(a=>a.id)).size,4);
});
