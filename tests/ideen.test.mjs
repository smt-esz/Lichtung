/* v158: Herkunft, Zurückspulen, Ton und Ausbau, die reinen Rechnungen */
import test from 'node:test';
import assert from 'node:assert/strict';
import {herkunftVon,herkunftText,gedankeZu,zeigtGedanken,istBesonders,BESONDERS} from '../src/growth/herkunft.js';
import {spanneVon,tagBei,schritte,uebergang,BILDER} from '../src/growth/zurueck.js';
import {berechneWelt,wachstumFuerWelt} from '../src/growth/welt.js';
import {beispielStand} from '../src/data/beispiel.js';
import {pegelVon} from '../src/ui/ton.js';
import {AUSBAU_TAGE,waechstWeiter,ausbauStufe,massAusbau,lichterAusbau,rauchAusbau} from '../src/sprites/ausbau.js';
import {AUSBAUPLAN,stockHoehe} from '../src/sprites/ausbauplan.js';
import {TEILE,hebeLichter} from '../src/sprites/ausbauteile.js';
import {ORT} from '../src/growth/orte.js';

const stand=beispielStand({tage:200,saat:19,bis:new Date(2026,6,14)}),heute='2026-07-15',welt=berechneWelt(stand,heute);

test('Herkunft: Text je nach Art, Zeitraum und Jahr',()=>{
  const h=x=>herkunftText({fertig:true,art:'pflanze',...x},heute);
  assert.equal(h({begonnenAm:'2026-07-09',fertigAm:'2026-07-09'}),'am 9. Juli');
  assert.equal(h({begonnenAm:'2026-07-03',fertigAm:'2026-07-09'}),'3. bis 9. Juli');
  assert.equal(h({begonnenAm:'2025-11-03',fertigAm:'2025-11-09'}),'3. bis 9. November 2025');
  assert.equal(h({begonnenAm:'2025-12-30',fertigAm:'2026-01-02'}),'30. Dezember 2025 bis 2. Januar');
  assert.equal(h({art:'tier',begonnenAm:'2026-07-01',fertigAm:'2026-07-09'}),'da seit 9. Juli');
  assert.equal(h({geschenk:true}),'von Anfang an da');
  assert.equal(herkunftText({fertig:false,begonnenAm:'2026-07-03'},heute),'entsteht seit 3. Juli');
  assert.equal(herkunftText(null,heute),'');
});
test('Herkunft: jedes fertige Ding der Beispielwelt hat eine, auch über die Kennung eines Zuhauses',()=>{
  assert.ok(welt.fertig.length>20);
  for(const f of welt.fertig){const h=herkunftVon(welt,f.id);assert.ok(h?.fertig);assert.notEqual(herkunftText(h,heute),'')}
  const tier=welt.fertig.find(f=>f.art==='tier');
  assert.deepEqual(herkunftVon(welt,tier.id+'~heim'),herkunftVon(welt,tier.id));
  assert.equal(herkunftVon(welt,'gibtsnicht'),null);
});
test('Gedanke: vom Tag der Fertigstellung, sonst vom Beginn, und nur manchmal',()=>{
  const s={eintraege:{'2026-07-01':{gedanke:'Anfang'},'2026-07-05':{gedanke:' Ende '}}},f=(a,b)=>gedankeZu(s,{fertig:true,begonnenAm:a,fertigAm:b});
  assert.deepEqual(f('2026-07-01','2026-07-05'),{datum:'2026-07-05',text:'Ende'});
  assert.equal(f('2026-07-01','2026-07-06').text,'Anfang');
  assert.equal(f('2026-07-02','2026-07-06'),null);
  let n=0;for(let i=0;i<2000;i++)if(zeigtGedanken('ding-'+(i%40),i))n++;
  assert.ok(n>560&&n<880,String(n));
});
test('Gedanke nur bei Besonderem: Funde immer, sonst nur, was in der Liste steht, und jeden Namen gibt es (v163)',async()=>{
  const {KATALOGE}=await import('../src/growth/katalog.js');
  assert.ok(istBesonders({art:'ueberraschung',name:'Pilzring'}));assert.ok(istBesonders({art:'bauwerk',name:'Leuchtturm'}));
  assert.ok(!istBesonders({art:'bauwerk',name:'Hütte mit Kamin'}));assert.ok(!istBesonders({art:'pflanze',name:'Farn'}));assert.ok(!istBesonders({art:'heim',name:'Yeti'}));
  assert.ok(!istBesonders({art:'bauwerk',name:'Burg'},'standard'));assert.ok(istBesonders({art:'bauwerk',name:'Burg'},'fantasy'));assert.ok(!istBesonders(null));
  for(const w in KATALOGE){const alles=JSON.stringify(KATALOGE[w]);for(const n of BESONDERS[w])assert.ok(alles.includes(`"${n}"`),`${w}: ${n}`)}
});
test('Zurückspulen: vom ersten Tag bis heute, höchstens BILDER Schritte, der letzte ist heute',()=>{
  const sp=spanneVon(stand,heute);
  assert.equal(tagBei(sp,0),sp.von);assert.equal(tagBei(sp,sp.tage),heute);assert.equal(tagBei(sp,1e6),heute);
  const s=schritte(sp);assert.ok(s.length<=BILDER);assert.equal(s.at(-1),sp.tage);assert.ok(s.every((x,i)=>!i||x>s[i-1]));
  assert.deepEqual(schritte({...sp,tage:3}),[1,2,3]);assert.deepEqual(schritte(sp,sp.tage),[]);
  assert.equal(spanneVon({eintraege:{}},heute),null);
  assert.equal(berechneWelt(stand,sp.von).schritteGesamt,0);
  assert.equal(uebergang(BILDER),650);assert.equal(uebergang(5),1100);
  let vor=-1;for(const i of s){const n=berechneWelt(stand,tagBei(sp,i)).fertig.length;assert.ok(n>=vor);vor=n}
});
test('Ton: Pegel folgen Wetter, Wasser, Nacht und Jahreszeit',()=>{
  const nacht={sonne:{hoehe:-20},jahreszeit:{sommer:1}},tag={sonne:{hoehe:40},jahreszeit:{sommer:1}},winter={sonne:{hoehe:-20},jahreszeit:{sommer:0}};
  const still=pegelVon({licht:tag});assert.deepEqual(still,{regen:0,wind:0,wellen:0,grillen:0});
  assert.ok(pegelVon({wetter:{regen:1},licht:tag}).regen>.5);
  assert.ok(pegelVon({licht:nacht}).grillen>.3);
  assert.equal(pegelVon({licht:winter}).grillen,0);assert.ok(pegelVon({licht:winter,welt:'urzeit'}).grillen>.3);
  assert.equal(pegelVon({licht:nacht,wetter:{regen:1}}).grillen,0);
  assert.ok(pegelVon({licht:tag,wasser:{meer:.8,wasser:0}}).wellen>pegelVon({licht:tag,wasser:{meer:0,wasser:.3}}).wellen);
  assert.ok(Object.values(pegelVon({wetter:{regen:9,wind:9},licht:nacht,wasser:{meer:9,wasser:9}})).every(x=>x>=0&&x<=1));
});
test('Ausbau: Stufen nach Tagen, Brücken bleiben, jedes andere Bauwerk hat einen Plan aus bekannten Teilen',()=>{
  assert.deepEqual([0,AUSBAU_TAGE[0]-1,...AUSBAU_TAGE].map(t=>ausbauStufe('Hütte mit Kamin',t)),[0,0,1,2,3]);
  const namen=Object.keys(ORT);assert.ok(namen.some(n=>!waechstWeiter(n)));
  for(const n of namen){
    if(!waechstWeiter(n)){assert.equal(ausbauStufe(n,999),0,n);continue}
    const p=AUSBAUPLAN[n]??{s:[[],[],[]]};assert.equal(p.s.length,3);   // ohne Plan wächst es als Ganzes
    for(const [teil] of p.s.flat())assert.ok(teil==='stock'||TEILE[teil],n+': '+teil);
    /* In jeder Stufe ändert sich etwas: ein Teil kommt dazu oder die Form wächst */
    for(let i=1;i<=3;i++)assert.ok(p.s[i-1].length||massAusbau(n,i)>massAusbau(n,i-1),`${n}, Stufe ${i}`);
    assert.ok(stockHoehe(n,3)<=45,n)}
  for(const n of Object.keys(AUSBAUPLAN))assert.ok(namen.includes(n),'unbekannt: '+n);
});
test('Ausbau: Lichter und Rauch rücken mit dem neuen Stockwerk hoch',()=>{
  assert.deepEqual(hebeLichter([[0,-20,5],[0,-8,5],[0,1,5]],[-15,-2]),[[0,-33,5],[0,-8,5],[0,-21,5],[0,1,5]]);
  assert.deepEqual(hebeLichter([[9,-20,5]],[-15,-2,{spalten:[-5,5]}]),[[9,-20,5]]);
  assert.deepEqual(rauchAusbau([10,-47],'Hütte mit Kamin',0),[10,-47]);
  assert.deepEqual(rauchAusbau([10,-47],'Hütte mit Kamin',2),[10,-60]);
  assert.ok(lichterAusbau([[9,-8,8]],'Hütte mit Kamin',3).length>=4);
});

test('Eigene Gedanken von früher nennen den Wochentag kurz',async()=>{
  const {gedankenSatz}=await import('../src/growth/herkunft.js'),{fundstueck}=await import('../src/growth/sprechen.js');
  assert.equal(gedankenSatz({datum:'2026-12-17',text:'x'},'2026-12-22'),'Am Do. 17.12.26 schriebst du:');
  assert.equal(gedankenSatz({datum:'2025-12-17',text:'x'},'2026-12-22'),'Am Mi. 17.12.25 schriebst du:');
  assert.equal(fundstueck({eintraege:{'2026-12-17':{datum:'2026-12-17',gedanke:'x'}}},'2026-12-22').text,'Ein Zettel von dir, vom Do. 17.12.26');
});
