/* Paket 9: Jahreszeiten nach dem Kalender, Übergänge und Schneemenge */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {jahreszeit,lichtZustand} from '../src/canvas/tageszeit.js';

const haupt=d=>{const j=jahreszeit(d);return ['winter','fruehling','sommer','herbst'].sort((a,b)=>j[b]-j[a])[0]};

test('Mitten in der Jahreszeit gilt sie ganz',()=>{
  for(const [m,t,soll] of [[0,15,'winter'],[3,15,'fruehling'],[6,15,'sommer'],[9,15,'herbst']]){
    const j=jahreszeit(new Date(2026,m,t,12));assert.equal(haupt(new Date(2026,m,t,12)),soll);assert.ok(j[soll]>.999,`${soll}: ${j[soll]}`)}
});
test('Übergänge dauern etwa zwei Wochen und die Gewichte ergeben zusammen 1',()=>{
  for(let t=0;t<366;t+=3){const j=jahreszeit(new Date(2026,0,1+t,12)),s=j.winter+j.fruehling+j.sommer+j.herbst;assert.ok(Math.abs(s-1)<1e-9,`Summe ${s}`)}
  assert.ok(jahreszeit(new Date(2026,1,20)).winter>.99,'20. Februar noch ganz Winter');
  const m=jahreszeit(new Date(2026,2,1));assert.ok(m.winter>.3&&m.fruehling>.3,'1. März halb und halb');
  assert.ok(jahreszeit(new Date(2026,2,10)).fruehling>.99,'10. März ganz Frühling');
});
test('Schnee wächst langsam über den Winter und taut bis Anfang März',()=>{
  const s=(j,m,t)=>jahreszeit(new Date(j,m,t,12)).schnee;
  assert.equal(s(2026,10,15),0,'Mitte November kein Schnee');
  const reihe=[s(2026,10,30),s(2026,11,10),s(2026,11,25),s(2027,0,10),s(2027,0,25)];
  for(let i=1;i<reihe.length;i++)assert.ok(reihe[i]>reihe[i-1]+.05,`wächst: ${reihe.map(x=>x.toFixed(2))}`);
  assert.ok(reihe[0]<.15,'Anfang Dezember erst wenig');
  assert.ok(s(2027,1,5)>.99,'Anfang Februar am meisten');
  assert.ok(s(2027,1,25)<s(2027,1,10),'Ende Februar taut es');
  assert.equal(s(2027,2,15),0,'Mitte März kein Schnee');
  assert.equal(s(2027,6,1),0,'Sommer kein Schnee');
});
test('Fallende Blätter nur im Herbst, Glühwürmchen nur im Sommer bei Dunkelheit',()=>{
  assert.equal(jahreszeit(new Date(2026,6,15)).laub,0);assert.ok(jahreszeit(new Date(2026,10,5)).laub>.9,'Anfang November fallen die meisten');assert.equal(jahreszeit(new Date(2026,11,20)).laub,0);
  assert.ok(lichtZustand(new Date(2026,6,15,23,30),51).fly>.9,'Sommernacht');
  assert.equal(lichtZustand(new Date(2026,6,15,13,0),51).fly,0,'Sommertag');
  assert.equal(lichtZustand(new Date(2026,0,15,23,0),51).fly,0,'Winternacht');
});

test('Herbst: Laub verfärbt sich nach und nach, danach wird es kahl',()=>{
  const N=(m,t)=>jahreszeit(new Date(2026,m,t,12)).natur;
  const farbe=[N(7,20).herbst,N(8,15).herbst,N(9,1).herbst,N(9,20).herbst];
  for(let i=1;i<farbe.length;i++)assert.ok(farbe[i]>farbe[i-1]+.1,`Verfärbung wächst: ${farbe.map(x=>x.toFixed(2))}`);
  assert.equal(farbe[0],0,'Ende August noch grün');
  const kahl=[N(9,10).kahl,N(10,1).kahl,N(10,20).kahl,N(11,10).kahl];
  for(let i=1;i<kahl.length;i++)assert.ok(kahl[i]>kahl[i-1]+.1,`Kahl wächst: ${kahl.map(x=>x.toFixed(2))}`);
  assert.ok(kahl[0]<.05&&kahl[3]>.95);
});
test('Frühling: es treibt aus und blüht nach und nach, im Juni ist die Blüte vorbei',()=>{
  const N=(m,t)=>jahreszeit(new Date(2026,m,t,12)).natur;
  const bl=[N(2,10).bluete,N(2,25).bluete,N(3,10).bluete,N(3,25).bluete];
  for(let i=1;i<bl.length;i++)assert.ok(bl[i]>bl[i-1]+.1,`Blüte wächst: ${bl.map(x=>x.toFixed(2))}`);
  assert.ok(N(5,10).bluete<.05,'Mitte Juni keine Blüte mehr');
  assert.ok(N(1,15).kahl>.99&&N(3,15).kahl<N(2,15).kahl&&N(5,1).kahl<.01,'Austrieb von März bis Mai');
  assert.ok(N(7,20).trocken>.8&&N(5,15).trocken===0,'Spätsommer trockener');
});
