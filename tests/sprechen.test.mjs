/* Paket 12, Lebendige Karte: Sätze, Rätsel und Fundstücke (reine Logik) */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SPRECHEN,vorrat,fundstueck,erstelleSprecher,OEFFNEN,datumText} from '../src/growth/sprechen.js';
import {KATALOGE} from '../src/growth/katalog.js';

const alleTexte=w=>{const v=SPRECHEN[w];return [...v.saetze,...v.witze.flat(),...v.raetsel.flat(),...Object.values(v.geraeusche)]};

test('jede Welt hat mindestens 40 Sätze, Witze und Rätsel, ohne Ausrufezeichen und Gedankenstriche',()=>{
  for(const w of Object.keys(SPRECHEN)){
    assert.ok(vorrat(w).length>=40,`${w}: ${vorrat(w).length}`);
    for(const t of alleTexte(w)){assert.ok(!t.includes('!'),`${w}: ${t}`);assert.ok(!/[–—]| - /.test(t),`${w}: ${t}`);assert.ok(t.trim()===t&&t.length>1,`${w}: ${t}`)}
    assert.equal(new Set(vorrat(w).map(e=>e.text)).size,vorrat(w).length,`${w}: doppelte Texte`);
  }
});

test('unbekannte Welt nimmt den Standardvorrat',()=>{assert.deepEqual(vorrat('gibtsnicht'),vorrat('standard'))});

test('Rätsel: der zweite Tipp auf dasselbe Ding zeigt die Auflösung',()=>{
  const sp=erstelleSprecher('standard');let raetsel=null,t=1000;
  for(let i=0;i<60&&!raetsel;i++){const a=sp.tippe({id:'b'+i,art:'pflanze',name:'Mohn',stufe:2},t+=100);if(a.art==='raetsel')raetsel={a,id:'b'+i}}
  assert.ok(raetsel,'kein Rätsel gefunden');
  assert.equal(raetsel.a.aufloesung,undefined,'die Auflösung steht nicht schon in der ersten Blase');
  assert.equal(raetsel.a.offen,true);
  const b=sp.tippe({id:raetsel.id,art:'pflanze',name:'Mohn',stufe:2},t+=500);
  assert.equal(b.art,'aufloesung');
  const soll=SPRECHEN.standard.raetsel.find(([f])=>f===raetsel.a.text)[1];
  assert.equal(b.text,soll);
  /* danach ist das Rätsel zu, der nächste Tipp sagt etwas Neues */
  assert.notEqual(sp.tippe({id:raetsel.id,art:'pflanze',name:'Mohn',stufe:2},t+=500).art,'aufloesung');
});

test('Rätsel: ein Tipp woanders schließt es, dann gibt es keine Auflösung mehr',()=>{
  const sp=erstelleSprecher('fantasy');let id=null,t=0;
  for(let i=0;i<60&&!id;i++){const a=sp.tippe({id:'x'+i,art:'bauwerk',name:'Turm',stufe:3},t+=10);if(a.offen)id='x'+i}
  sp.tippe({id:'anderes',art:'bauwerk',name:'Turm',stufe:3},t+=10);
  assert.notEqual(sp.tippe({id,art:'bauwerk',name:'Turm',stufe:3},t+=10).art,'aufloesung');
});

test('Tiere hüpfen und sagen zuerst ihr Geräusch, Dinge wackeln',()=>{
  const sp=erstelleSprecher('standard');
  const a=sp.tippe({id:'t1',art:'tier',name:'Ente',stufe:3});
  assert.equal(a.bewegung,'huepfen');assert.equal(a.art,'geraeusch');assert.equal(a.text,'Quak.');
  assert.equal(sp.tippe({id:'p1',art:'pflanze',name:'Mohn',stufe:2}).bewegung,'wackeln');
});

test('der Vorrat wiederholt sich erst, wenn alles einmal dran war',()=>{
  const sp=erstelleSprecher('standard'),n=vorrat('standard').length,texte=[];
  for(let i=0;i<n;i++){const a=sp.tippe({id:'d'+i,art:'bauwerk',name:'Haus',stufe:3},i*100000);texte.push(a.text)}
  assert.equal(new Set(texte).size,n);
});

test('Fundstück: ein eigener Gedanke aus einem früheren Eintrag',()=>{
  const stand={eintraege:{
    '2026-12-01':{datum:'2026-12-01',gedanke:'Heute war der Tee gut.'},
    '2026-12-03':{datum:'2026-12-03',gedanke:'  '},
    '2026-12-09':{datum:'2026-12-09',gedanke:'Von heute, zählt nicht.'}}};
  const f=fundstueck(stand,'2026-12-09');
  assert.equal(f.eigen,true);assert.equal(f.gedanke,'Heute war der Tee gut.');assert.match(f.text,/1\. Dezember/);
});

test('Fundstück: ohne Gedanken ein ruhiger Satz',()=>{
  for(const stand of [null,{eintraege:{}},{eintraege:{'2026-12-01':{datum:'2026-12-01',gedanke:''}}}]){
    const f=fundstueck(stand,'2026-12-09');assert.equal(f.eigen,false);assert.ok(f.text.length>10&&!f.text.includes('!'))}
});

test('Truhen und Flaschenpost öffnen sich erst, wenn sie da sind, und zeigen ein Fundstück',()=>{
  const stand={eintraege:{'2026-11-30':{datum:'2026-11-30',gedanke:'Mehr spazieren.'}}};
  const sp=erstelleSprecher('standard',{stand,heute:'2026-12-09'});
  const a=sp.tippe({id:'f1',art:'ueberraschung',name:'Flaschenpost',stufe:1});
  assert.equal(a.bewegung,'oeffnen');assert.equal(a.art,'fund');assert.equal(a.gedanke,'Mehr spazieren.');
  assert.notEqual(sp.tippe({id:'f2',art:'ueberraschung',name:'Flaschenpost',stufe:0}).bewegung,'oeffnen');
  sp.setzeStand({eintraege:{}},'2026-12-09');
  assert.equal(sp.tippe({id:'f3',art:'ueberraschung',name:'Schatztruhe',stufe:1}).eigen,false);
});

test('was sich öffnen lässt, kommt in den Katalogen auch vor',()=>{
  const namen=new Set(JSON.stringify(KATALOGE).match(/"[^"]+"/g).map(s=>s.slice(1,-1)));
  for(const n of OEFFNEN)assert.ok(namen.has(n),n);
});

test('Datum als Text',()=>{assert.equal(datumText('2026-03-07'),'7. März')});
