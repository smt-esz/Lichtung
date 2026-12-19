/* Logik-Tests für Paket 23 Bewegung: Haltungen aus dem Raster (haltung.js), Tätigkeiten in der Rast und Gangart (bewegung.js).
   Aufruf: node --test tests/haltung.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fange,beineVon,gehen,liegen,kopfRunter,fliegen,schlaengeln,haltung,AST} from '../src/sprites/haltung.js';
import {gangVon,tunVon,tierOrt,ABSCHNITT} from '../src/canvas/bewegung.js';

/* Ein kleiner Vierbeiner: Körper 12 Zellen breit, vier Beine je 1 breit und 4 hoch. Kopf links oben. */
const VIER=[
'##..........',
'############',
'############',
'#..#....#..#',
'#..#....#..#',
'#..#....#..#',
'#..#....#..#'];
function zeichneMuster(m,farbe='#a06040'){return o=>{m.forEach((z,y)=>[...z].forEach((c,x)=>{if(c==='#')o.P(x/2,(y-m.length)/2,farbe)}))}}
const leer={R(){},P(){},E(){},D(){},L(){}};
const zellen=m=>fange(leer,zeichneMuster(m));
const schl=zs=>new Set(zs.filter(z=>z.f).map(z=>z.x+','+z.y));

test('Vier Beine werden gefunden, von vorn nach hinten',()=>{
  const B=beineVon(zellen(VIER));
  assert.ok(B);assert.equal(B.beine.length,4);assert.equal(B.unten-B.oben+1,4);
});
test('Ohne Beine (ein Fisch) gibt es keine',()=>{
  assert.equal(beineVon(zellen(['.####.','######','.####.'])),null);
});
test('Gehen: Bild 0 und 2 sind das Tier selbst, 1 und 3 schwingen die Beine gegeneinander',()=>{
  const z=zellen(VIER),a=schl(z);
  assert.deepEqual(schl(gehen(z,0)),a);assert.deepEqual(schl(gehen(z,2)),a);
  const b1=gehen(z,1),b3=gehen(z,3);
  assert.notDeepEqual(schl(b1),a);assert.notDeepEqual(schl(b1),schl(b3));
  /* Die Füße bleiben am Boden: die unterste Zeile bleibt gleich tief */
  const unten=zs=>Math.max(...zs.map(q=>q.y));
  assert.equal(unten(b1),unten(z));assert.equal(unten(b3),unten(z));
});
test('Liegen: keine Beine mehr, der Körper liegt auf dem Boden',()=>{
  const z=zellen(VIER),l=liegen(z),unten=zs=>Math.max(...zs.map(q=>q.y));
  assert.equal(unten(l),unten(z));
  assert.equal(beineVon(l),null);
  assert.ok(l.length<z.length);
});
test('Kopf runter: vorn sinkt etwas, hinten bleibt alles',()=>{
  const z=zellen(VIER),k=kopfRunter(z),obenVorn=zs=>Math.min(...zs.filter(q=>q.x<=1).map(q=>q.y));
  assert.ok(obenVorn(k)>obenVorn(z));
  const hinten=zs=>[...schl(zs)].filter(s=>+s.split(',')[0]>=8).sort().join(';');
  assert.equal(hinten(k),hinten(z));
});
test('Fliegen: Beine eingezogen, ein Flügel kommt dazu und schlägt',()=>{
  const z=zellen(VIER),f0=fliegen(z,0),f2=fliegen(z,2);
  assert.equal(beineVon(f0),null);
  assert.ok(Math.min(...f0.map(q=>q.y))<Math.min(...z.map(q=>q.y)),'Flügel oben ragt über den Rücken');
  assert.ok(Math.max(...f2.map(q=>q.y))>Math.max(...liegen(z).map(q=>q.y))-6,'Flügel unten');
  assert.notDeepEqual(schl(f0),schl(f2));
  assert.equal(beineVon(fliegen(z,1,{fluegel:false})),null);
});
test('Fliegen lässt den Ast zurück',()=>{
  const eule=fange(leer,o=>{o.R(-2,-8,4,6,'#8a6a4a');o.R(-3,-1.5,6,1.5,'#6a4a30')});
  const f=fliegen(eule,1,{ohne:AST['Eule']});
  assert.ok(f.every(q=>q.y<-3||q.f!=='#6a4a30'));
});
test('Schlängeln bewegt nur den Körper hinter dem Kopf',()=>{
  const fisch=zellen(['..########..','############','..########..']),s1=schlaengeln(fisch,1);
  const vorn=zs=>[...schl(zs)].filter(s=>+s.split(',')[0]<=2).sort().join(';');
  assert.equal(vorn(s1),vorn(fisch));
  assert.notDeepEqual(schl(s1),schl(fisch));
});
test('haltung malt auf den Pinsel, "steht" zeichnet unverändert',()=>{
  const a=[],b=[];
  haltung({R:(x,y,w,h,f)=>a.push([x,y,f])},zeichneMuster(VIER),{art:'gehen',bild:1});
  haltung({P:(x,y,f)=>b.push([x,y,f])},zeichneMuster(VIER),{art:'steht'});
  assert.ok(a.length>20);assert.equal(b.length,VIER.join('').split('#').length-1);
});

test('Gangart: Reh geht, Hase hoppelt, Eule fliegt, Wal schwimmt, Storch fliegt nur weit',()=>{
  assert.equal(gangVon('Reh'),'geht');assert.equal(gangVon('Hase'),'hoppelt');assert.equal(gangVon('Eule'),'fliegt');
  assert.equal(gangVon('Möwen'),'fliegt');assert.equal(gangVon('Wal'),'schwimmt');assert.equal(gangVon('Qualle'),'wippt');
  assert.equal(gangVon('Storch',50),'geht');assert.equal(gangVon('Storch',400),'fliegt');
});
test('Tätigkeit in der Rast: fest aus Abschnitt und Tier, am Anfang und Ende steht es',()=>{
  const R={klasse:()=>1};
  const b={saat:7,art:'land'};
  assert.equal(tunVon(R,b,3,[0,0],1,40),'steht');
  assert.equal(tunVon(R,b,3,[0,0],38,40),'steht');
  const arten=new Set();for(let n=0;n<200;n++)arten.add(tunVon(R,b,n,[0,0],20,40));
  assert.ok(arten.has('frisst')&&arten.has('liegt')&&arten.has('steht'));
  assert.ok(!arten.has('trinkt'),'ohne Wasser trinkt keiner');
  for(let n=0;n<20;n++)assert.equal(tunVon(R,b,n,[0,0],20,40),tunVon(R,b,n,[0,0],20,40));
  /* Fische tun nichts anderes als schwimmen */
  assert.equal(tunVon(R,{saat:7,art:'wasser'},3,[0,0],20,40),'steht');
  /* Neben flachem Wasser wird auch getrunken */
  const nass={klasse:(X)=>X===1?9:1},t=new Set();for(let n=0;n<200;n++)t.add(tunVon(nass,b,n,[0,0],20,40));
  assert.ok(t.has('trinkt'));
});
test('tierOrt meldet beim Gehen den zurückgelegten Weg, der mit der Zeit wächst',()=>{
  const R={klasse:()=>1,merk:new Map()};
  const pts=[{x:0,y:0},{x:400,y:0}];
  const w={pts,abschnitte:[400],laenge:400,an:true};
  const b={saat:1,versatz:0,wach:'immer',haus:[0,0],ringe:[[[0,0,1]],[[12,0,1]],[]],summen:[[1],[1],[]],art:'land',wege:new Map([['0,0>12,0',w],['12,0>0,0',w],['0,0>0,0',w],['12,0>12,0',w]]),geht:new Set([1])};
  let vorher=null;
  for(let s=0;s<ABSCHNITT;s+=1){const o=tierOrt(R,b,s);if(!o.laeuft)continue;
    assert.ok(o.strecke>=0&&o.bis>=0&&Math.abs(o.strecke+o.bis-o.laenge)<1e-6);
    if(vorher!=null)assert.ok(o.strecke>=vorher);vorher=o.strecke}
  assert.ok(vorher>0,'das Tier ist in einem Abschnitt gegangen');
});
