/* v155 (Nutzer: "Die Tiere liegen immer noch auf dem Wasser"): Tiere im Wasser haben eine Wasserlinie und zeigen sich verschieden. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {fange,imWasser,wasserLage,WASSERLINIE} from '../src/sprites/haltung.js';
import {MEER} from '../src/sprites/meer.js';
import {artVon} from '../src/canvas/bewegung.js';
const LEER=new Proxy({},{get:()=>()=>{}});
const raster=name=>fange({},o=>MEER.tier[name].figur(o,LEER,{name},0));
const ZEIGT=['Delfin','Schwertwal','Buckelwal','Wal','Seehund','Seekuh','Meeresschildkröte'];

test('Unter der Wasserlinie ist nichts deckend, darüber schaut das Tier heraus',()=>{
  for(const n of ZEIGT)for(const h of [{sicht:4},{sicht:2},{sicht:5,kopf:1},{sicht:6,kopf:2}]){const z=imWasser(raster(n),h);
    assert.ok(z.some(q=>q.f),`${n}: nichts zu sehen`);assert.ok(!z.some(q=>q.f&&q.y>=WASSERLINIE),`${n}: deckt unter der Wasserlinie`);
    assert.ok(z.some(q=>!q.f&&q.y>WASSERLINIE),`${n}: kein Schimmer unter Wasser`)}
});
test('Getaucht ist nur ein Schatten zu sehen, Fische bleiben unter der Oberfläche',()=>{
  for(const n of ZEIGT)assert.ok(!imWasser(raster(n),{sicht:0}).some(q=>q.f),n);
  for(const n of ['Kugelfisch','Mantarochen','Fischschwarm']){assert.ok(!imWasser(raster(n),{unter:true}).some(q=>q.f),n);assert.ok(wasserLage(n,'wasser',5,1).h.unter)}
});
test('Jedes Tier wechselt die Ansicht, Delfine springen, Wale blasen',()=>{
  for(const n of ZEIGT){const s=new Set();let sprung=0,blas=0;
    for(let t=0;t<70;t+=.1){const l=wasserLage(n,artVon(n),t,2.3);s.add(l.h.frei?'frei':`${l.h.sicht}|${l.h.kopf}`);if(l.h.frei)sprung++;if(l.blas!=null)blas++}
    assert.ok(s.size>=4,`${n}: ${[...s]}`);assert.equal(sprung>0,n==='Delfin',`${n}: Sprung`);assert.equal(blas>0,/[wW]al$/.test(n),`${n}: Blas`)}
});
test('Zwischen zwei Ansichten taucht das Tier ab, die Höhe springt nicht',()=>{
  for(const n of ZEIGT){let vor=null;for(let t=0;t<70;t+=1/30){const l=wasserLage(n,artVon(n),t,.7).h;
    if(vor&&!l.frei&&!vor.frei){assert.ok(Math.abs(l.sicht-vor.sicht)<=1,`${n} bei ${t.toFixed(2)}`);if(l.kopf!==vor.kopf)assert.ok(Math.min(l.sicht,vor.sicht)===0,`${n}: Kopf erscheint ohne Tauchen`)}vor=l}}
});
