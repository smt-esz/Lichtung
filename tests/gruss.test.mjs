/* Tests für die kleinen Texte auf der Karte (Paket 22). Aufruf: node --test tests/gruss.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tagesgruss,GRUSS,PAUSE_TAGE} from '../src/growth/gruss.js';

const e=(datum,erledigt=['lesen'],mehr={})=>({datum,stimmung:null,erledigt,gedanke:'',...mehr});

test('Ohne frühere Einträge kein Gruß',()=>{
  assert.equal(tagesgruss({},'2026-12-09',8),null);
  assert.equal(tagesgruss({'2026-12-09':e('2026-12-09')},'2026-12-09',8),null);
});
test('Gestern angetippt: morgens der Morgengruß, nachmittags nichts',()=>{
  const s={'2026-12-08':e('2026-12-08')};
  assert.deepEqual(tagesgruss(s,'2026-12-09',7),{art:'morgen',text:GRUSS.morgen});
  assert.equal(tagesgruss(s,'2026-12-09',15),null);
  assert.equal(tagesgruss(s,'2026-12-09',2),null);
});
test('Gestern nichts angetippt: leerer Tag, solange heute noch nichts getippt ist',()=>{
  const s={'2026-12-05':e('2026-12-05'),'2026-12-08':e('2026-12-08',[],{stimmung:2})};
  assert.equal(tagesgruss(s,'2026-12-09',9).art,'leer');
  assert.equal(tagesgruss({...s,'2026-12-09':e('2026-12-09')},'2026-12-09',9),null);
});
test(`Nach ${PAUSE_TAGE} Tagen Pause der Gruß zur Rückkehr, vorher nicht`,()=>{
  assert.equal(tagesgruss({'2026-11-25':e('2026-11-25')},'2026-12-09',9).art,'rueckkehr');
  assert.equal(tagesgruss({'2026-11-26':e('2026-11-26')},'2026-12-09',9).art,'leer');
  assert.equal(tagesgruss({'2026-11-20':e('2026-11-20')},'2027-01-03',20).art,'rueckkehr');
});
test('Nur ein Gruß am Tag',()=>{
  assert.equal(tagesgruss({'2026-11-01':e('2026-11-01')},'2026-12-09',9,'2026-12-09'),null);
  assert.equal(tagesgruss({'2026-11-01':e('2026-11-01')},'2026-12-09',9,'2026-12-08').art,'rueckkehr');
});
test('Die Texte bleiben ruhig: keine Ausrufezeichen, keine Gedankenstriche',()=>{
  for(const t of Object.values(GRUSS))assert.ok(!/[!–—]/.test(t),t);
});
