/* Paket 12, Lebendige Karte: Sätze, Rätsel und Fundstücke (reine Logik) */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SPRECHEN,vorrat,fundstueck,erstelleSprecher,OEFFNEN,datumText,STOISCH,SPRUECHE,ZITATE,MISCHUNG,ZUHAUSE} from '../src/growth/sprechen.js';
import {regungVon,verlauf,teilchen,DAUER} from '../src/canvas/regung.js';
import {KATALOGE} from '../src/growth/katalog.js';

const alleTexte=w=>{const v=SPRECHEN[w];return [...STOISCH,...v.saetze,...v.witze.flat(),...v.raetsel.flat(),...Object.values(v.geraeusche)]};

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

test('Tiere sagen zuerst ihr Geräusch und bewegen sich nach ihrer Art, Pflanzen wiegen sich',()=>{
  const sp=erstelleSprecher('standard');
  const a=sp.tippe({id:'t1',art:'tier',name:'Ente',stufe:3,fertig:true});
  assert.equal(a.bewegung,'flattern');assert.equal(a.art,'geraeusch');assert.equal(a.text,'Quak.');
  assert.equal(sp.tippe({id:'p1',art:'pflanze',name:'Mohn',stufe:2,fertig:true}).bewegung,'wiegen');
  assert.equal(sp.tippe({id:'b1',art:'bauwerk',name:'Brunnen',stufe:3,fertig:true}).bewegung,'puffen');
});

test('Paket 19: jede Sorte wiederholt sich erst, wenn sie einmal ganz durch ist',()=>{
  const sp=erstelleSprecher('standard'),stoisch=[];
  for(let i=0;stoisch.length<STOISCH.length;i++){const a=sp.tippe({id:'d'+i,art:'bauwerk',name:'Haus',stufe:3,fertig:true},i*100000);if(a.art==='stoisch')stoisch.push(a.text)}
  assert.equal(new Set(stoisch).size,STOISCH.length);
});

test('Paket 19: Mischung auf 200 Tipps wie abgestimmt',()=>{
  const sp=erstelleSprecher('fantasy'),zahl={};
  for(let i=0;i<200;i++){const a=sp.tippe({id:'m'+i,art:'bauwerk',name:'Haus',stufe:3,fertig:true},i*100000);const k=a.art==='satz'?'spruch':a.art==='zitat'?'stoisch':a.art;zahl[k]=(zahl[k]??0)+1}
  for(const [k,n] of Object.entries(MISCHUNG))assert.equal(zahl[k],n*10,`${k}: ${zahl[k]}`);
  assert.equal(zahl.still,20);
});

test('Paket 19: was noch entsteht, sagt nichts, bewegt sich aber',()=>{
  const sp=erstelleSprecher('standard');
  for(const d of [{art:'bauwerk',name:'Brunnen',stufe:1},{art:'tier',name:'Reh',stufe:0},{art:'tier',name:'Reh',stufe:2},{art:'pflanze',name:'Mohn',stufe:0}]){
    const a=sp.tippe({id:'e'+d.stufe+d.name,...d,fertig:false});assert.equal(a.art,'entsteht');assert.equal(a.text,'');assert.notEqual(a.bewegung,'keine')}
});

test('Paket 19: ein Zuhause sagt, ob sein Tier schläft, und bewegt sich nicht',()=>{
  const sp=erstelleSprecher('meer');
  const a=sp.tippe({id:'h~heim',art:'heim',name:'Biber',stufe:1,fertig:true,schlaeft:true});
  assert.equal(a.text,ZUHAUSE.schlaeft);assert.equal(a.bewegung,'keine');
  assert.equal(sp.tippe({id:'h~heim',art:'heim',name:'Biber',stufe:1,fertig:true,schlaeft:false}).text,ZUHAUSE.weg);
});

test('Paket 19: eigene Sprüche kommen bei ihrem Ding vor',()=>{
  const sp=erstelleSprecher('meer'),texte=new Set();
  for(let i=0;i<40;i++)texte.add(sp.tippe({id:'w',art:'tier',name:'Wal',stufe:3,fertig:true},i*100000).text);
  assert.ok(texte.has(SPRUECHE.Wal[0]));
});

test('Paket 19: Gedanken, Sprüche und Zitate ohne Ausrufezeichen und Gedankenstriche, Sprüche nur für Namen aus den Katalogen',()=>{
  const namen=new Set(JSON.stringify(KATALOGE).match(/"[^"]+"/g).map(s=>s.slice(1,-1)));
  for(const t of [...STOISCH,...Object.values(SPRUECHE).flat(),...ZITATE.map(z=>z.text),...Object.values(ZUHAUSE)]){
    assert.ok(!t.includes('!'),t);assert.ok(!/[–—]| - /.test(t),t);assert.ok(t.trim()===t&&t.length>3,t)}
  assert.equal(new Set(STOISCH).size,STOISCH.length);
  for(const n of Object.keys(SPRUECHE))assert.ok(namen.has(n),n);
  for(const z of ZITATE)assert.ok(z.wer&&z.stelle,z.text);
});

test('Paket 19: jedes Tier aller Welten hat eine Bewegung, alle Bewegungen bleiben auf geraden Pixeln',()=>{
  const tiere=new Set();const walk=o=>{if(!o||typeof o!=='object')return;if(o.name&&o.stufen?.length===4&&o.stufen[0]==='Spuren'){tiere.add(o.name);return}for(const v of Object.values(o))walk(v)};
  walk(KATALOGE);assert.ok(tiere.size>50,`${tiere.size}`);
  for(const n of tiere){const r=regungVon({art:'tier',name:n,stufe:3});assert.ok(DAUER[r]>0,`${n}: ${r}`)}
  assert.equal(regungVon({art:'tier',name:'Delfin',stufe:3}),'springen');assert.equal(regungVon({art:'tier',name:'Wal',stufe:3}),'blasen');
  assert.equal(regungVon({art:'tier',name:'Hase',stufe:3}),'hoppeln');assert.equal(regungVon({art:'tier',name:'Kuh',stufe:3}),'stampfen');
  assert.equal(regungVon({art:'tier',name:'Möwen',stufe:3}),'flattern');assert.equal(regungVon({art:'tier',name:'Krabbe',stufe:3}),'trippeln');
  assert.equal(regungVon({art:'tier',name:'Anemonenfisch',stufe:3}),'tauchen');assert.equal(regungVon({art:'tier',name:'Reh',stufe:0}),'wackeln');
  for(const art of Object.keys(DAUER))for(let p=0;p<=1;p+=.05){const v=verlauf(art,p);assert.ok(v.dx%2===0,art);assert.ok(v.dy%2===0,art);
    for(const t of teilchen(art,p,-16)){assert.ok(t.x%2===0,art);assert.ok(Math.round(t.y)%2===0,art)}}
});

test('Fundstück: ein eigener Gedanke aus einem früheren Eintrag',()=>{
  const stand={eintraege:{
    '2026-12-01':{datum:'2026-12-01',gedanke:'Heute war der Tee gut.'},
    '2026-12-03':{datum:'2026-12-03',gedanke:'  '},
    '2026-12-09':{datum:'2026-12-09',gedanke:'Von heute, zählt nicht.'}}};
  const f=fundstueck(stand,'2026-12-09');
  assert.equal(f.eigen,true);assert.equal(f.gedanke,'Heute war der Tee gut.');assert.match(f.text,/Di\. 01\.12\.26/);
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

test('Paket 19: Zitate kommen vor, mit Name und Stelle',()=>{
  assert.equal(ZITATE.length,11);
  const sp=erstelleSprecher('standard'),z=new Set();
  for(let i=0;i<400;i++){const a=sp.tippe({id:'z'+i,art:'bauwerk',name:'Haus',stufe:3,fertig:true},i*100000);if(a.art==='zitat'){assert.ok(a.quelle.includes(','));z.add(a.text)}}
  assert.equal(z.size,ZITATE.length);
});

/* Seit v150: bei jedem Start eine andere Reihenfolge, und nach einer Runde neu gemischt */
test('Sprüche kommen bei jedem Start in anderer Reihenfolge',()=>{
  const folge=saat=>{const sp=erstelleSprecher('standard',{saat});return Array.from({length:12},(_,i)=>sp.tippe({id:'d'+i,name:'Stein '+i,art:'ueberraschung',stufe:2,fertig:true},i*1e6).text)};
  assert.notDeepEqual(folge(1),folge(2));
  assert.deepEqual(folge(5),folge(5));
});
test('ein Topf mischt sich nach einer Runde neu',()=>{
  const sp=erstelleSprecher('standard',{saat:3}),texte=[];
  for(let i=0;i<400;i++)texte.push(sp.tippe({id:'x'+i,name:'Ding '+i,art:'ueberraschung',stufe:2,fertig:true},i*1e6).text);
  for(let i=1;i<texte.length;i++)if(texte[i]!=='…')assert.notEqual(texte[i],texte[i-1],`zweimal hintereinander: ${texte[i]}`);
});
