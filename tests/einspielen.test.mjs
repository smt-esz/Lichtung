/* Tests für das Einspielen einer Sicherung (v110). Aufruf: node --test tests/einspielen.test.mjs
   Die Zusammenfassung zählt richtig, erkennt die Welt von damals und die gemerkten Welten. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fasseZusammen,zusammenfassungsZeilen,istSicherung,vergleiche,holeEintraegeDazu} from '../src/ui/einspielen.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';
import {umzug} from '../src/growth/welt.js';

/* Erfunden, im Aufbau einer echten Sicherung: Lichtung, drei gemerkte Welten, 3 Tage, 2 Gedanken, 2 Stimmungen */
const stand={
  aktivitaeten:[{id:'lesen',name:'Lesen',bereich:'aktivitaet',aktiv:true},{id:'brot',name:'Brot backen',bereich:'aktivitaet',aktiv:true},{id:'alt',name:'Alt',bereich:'aktivitaet',aktiv:false}],
  eintraege:{
    '2026-12-08':{datum:'2026-12-08',stimmung:3,erledigt:['lesen'],gedanke:'Schön.',geaendert:'2026-12-08T21:00:00.000Z'},
    '2026-12-09':{datum:'2026-12-09',stimmung:3,erledigt:['lesen'],gedanke:'Auch schön. ',geaendert:'2026-12-09T20:00:00.000Z'},
    '2026-12-10':{datum:'2026-12-10',stimmung:null,erledigt:['brot'],gedanke:'',geaendert:'2026-12-10T06:00:00.000Z'}},
  wachstum:{regelVersion:3,start:{x:1200,y:-800},frueher:{fantasy:{regelVersion:1,start:{x:300,y:600}},meer:{regelVersion:1,start:{x:-400,y:200}},urzeit:{regelVersion:1,start:{x:-900,y:1100}}}},
  stimmungsSet:{zeichen:'sonne',woerter:'klassisch'}
};

test('Zusammenfassung zählt Tage, Vorhaben, Gedanken und Stimmungen',()=>{
  const z=fasseZusammen(stand);
  assert.deepEqual({tage:z.tage,vorhaben:z.vorhaben,gedanken:z.gedanken,stimmungen:z.stimmungen,welt:z.welt,erster:z.erster,letzter:z.letzter},
    {tage:3,vorhaben:2,gedanken:2,stimmungen:2,welt:'standard',erster:'2026-12-08',letzter:'2026-12-10'});
  assert.deepEqual(z.frueher.sort(),['fantasy','meer','urzeit']);
  const zeilen=zusammenfassungsZeilen(z);
  assert.match(zeilen[0],/^3 Tage mit Einträgen, vom 8\. Dezember 2026 bis 10\. Dezember 2026$/);
  assert.ok(zeilen.includes('2 Vorhaben')&&zeilen.includes('2 Gedanken'));
});

test('Eine Sicherung aus einer anderen Welt: die Welt von damals ist die aktuelle, nicht die gemerkte',()=>{
  const imMeer={...stand,wachstum:umzug(stand.wachstum,'meer',()=>.5)};
  const z=fasseZusammen(imMeer);
  assert.equal(z.welt,'meer');
  assert.deepEqual(z.frueher.sort(),['fantasy','standard','urzeit']);
});

test('Sicherung wird erkannt, Vorhaben-Text und Unsinn nicht',()=>{
  const text=sicherungAlsText(stand,new Date('2026-12-10T06:47:29Z'));
  assert.ok(istSicherung(text));
  assert.ok(!istSicherung('{"app":"lichtung","art":"ziele","formatVersion":1,"aktivitaeten":[]}'));
  assert.ok(!istSicherung('Lesen, Gitarre'));
  /* Rundreise: was herausgeht, kommt gleich wieder an */
  assert.deepEqual(leseSicherung(text).stand.wachstum,stand.wachstum);
});

/* Sicherung und Export (v110 geprüft): in jeder Welt kommt alles wieder an, auch Frage, proWoche, Symbol, Geschenk und Stimmungs-Set */
test('Rundreise Export und Import in allen vier Welten',async()=>{
  const {beispielStand}=await import('../src/data/beispiel.js');
  const {wachstumFuerWelt}=await import('../src/growth/welt.js');
  for(const welt of ['standard','fantasy','urzeit','meer']){
    const s=beispielStand({tage:40,bis:new Date('2026-12-10T12:00:00')});
    s.wachstum={...wachstumFuerWelt(s.wachstum,welt),geschenk:true,frueher:welt==='standard'?{meer:{regelVersion:1,start:{x:1,y:2}}}:{standard:{regelVersion:3,start:{x:3,y:4}}}};
    s.stimmungsSet={zeichen:'stern',woerter:'klassisch'};
    const tag=Object.keys(s.eintraege).sort().at(-1);
    s.eintraege[tag]={...s.eintraege[tag],gedanke:'Ein Satz.',frage:'Was war heute leicht?'};
    s.aktivitaeten[0]={...s.aktivitaeten[0],proWoche:3,symbol:'lesen'};
    const zurueck=leseSicherung(sicherungAlsText(s)).stand;
    assert.deepEqual(zurueck,JSON.parse(JSON.stringify(leseSicherung(sicherungAlsText(s)).stand)));
    assert.equal(zurueck.wachstum.welt??'standard',welt,`${welt}: Welt`);
    assert.equal(zurueck.wachstum.geschenk,true,`${welt}: Geschenk`);
    assert.deepEqual(zurueck.wachstum.frueher,s.wachstum.frueher,`${welt}: gemerkte Welten`);
    assert.equal(zurueck.eintraege[tag].frage,'Was war heute leicht?',`${welt}: Frage zum Gedanken`);
    assert.equal(zurueck.aktivitaeten[0].proWoche,3,`${welt}: proWoche`);
    assert.deepEqual(zurueck.stimmungsSet,s.stimmungsSet,`${welt}: Stimmungs-Set`);
    assert.equal(Object.keys(zurueck.eintraege).length,Object.keys(s.eintraege).length,`${welt}: alle Tage`);
  }
});

/* v112: Einträge dazuholen. Erfundener Stand in der App: Meer-Welt mit Haus, ein eigener Tag, ein gleicher und ein anderer Tag */
const app={
  aktivitaeten:[{id:'lesen',name:'Lesen',bereich:'aktivitaet',aktiv:true},{id:'schwimmen',name:'Schwimmen',bereich:'aktivitaet',aktiv:true}],
  eintraege:{
    '2026-12-01':{datum:'2026-12-01',stimmung:2,erledigt:['schwimmen'],gedanke:'',geaendert:'2026-12-01T20:00:00.000Z'},
    '2026-12-08':{datum:'2026-12-08',stimmung:3,erledigt:['lesen'],gedanke:'Schön. ',geaendert:'2026-12-08T22:00:00.000Z'},
    '2026-12-09':{datum:'2026-12-09',stimmung:1,erledigt:['schwimmen'],gedanke:'Anders.',geaendert:'2026-12-09T20:00:00.000Z'}},
  wachstum:{welt:'meer',regelVersion:1,start:{x:10,y:20}},
  stimmungsSet:{zeichen:'welle',woerter:'meer'}
};

test('Vergleich: neue Tage, gleiche Tage, Tage mit Unterschied, unbekannte Vorhaben',()=>{
  const v=vergleiche(app,stand);
  assert.deepEqual(v.neueTage,['2026-12-10']);
  assert.deepEqual(v.konflikte,['2026-12-09']);
  assert.equal(v.gleiche,1);                                       // Leerzeichen am Ende des Gedankens zählen nicht
  assert.deepEqual(v.neueVorhaben.map(a=>a.id),['brot','alt']);
  assert.deepEqual(vergleiche(app,stand,{ohneVorhaben:true}).neueVorhaben.map(a=>a.id),['lesen','brot','alt']);
});

test('Dazuholen: die App bleibt, wo nichts gewählt ist, Welt und Set bleiben, das Haus steht',()=>{
  const {stand:neu,dazu}=holeEintraegeDazu(app,stand,{aktiv:[]});
  assert.equal(dazu,1);
  assert.deepEqual(Object.keys(neu.eintraege).sort(),['2026-12-01','2026-12-08','2026-12-09','2026-12-10']);
  assert.equal(neu.eintraege['2026-12-09'].gedanke,'Anders.');
  assert.equal(neu.wachstum.welt,'meer');assert.deepEqual(neu.wachstum.start,{x:10,y:20});assert.equal(neu.wachstum.geschenk,true);
  assert.deepEqual(neu.stimmungsSet,app.stimmungsSet);
  /* brot wird am 10. gebraucht und ruht, alt wird nirgends gebraucht und kommt nicht dazu */
  assert.deepEqual(neu.aktivitaeten.map(a=>[a.id,a.aktiv]),[['lesen',true],['schwimmen',true],['brot',false]]);
});

test('Dazuholen: gewählte Tage aus der Sicherung, gewählte Vorhaben aktiv',()=>{
  const {stand:neu,dazu}=holeEintraegeDazu(app,stand,{wahl:{'2026-12-09':'sicherung'},aktiv:['brot','alt']});
  assert.equal(dazu,2);
  assert.equal(neu.eintraege['2026-12-09'].gedanke,'Auch schön. ');
  assert.deepEqual(neu.aktivitaeten.map(a=>[a.id,a.aktiv]),[['lesen',true],['schwimmen',true],['brot',true],['alt',true]]);
});

test('Dazuholen im Onboarding: die Vorschlagsliste der App fällt weg',()=>{
  const {stand:neu}=holeEintraegeDazu({...app,eintraege:{}},stand,{aktiv:['lesen'],ohneVorhaben:true});
  assert.deepEqual(neu.aktivitaeten.map(a=>[a.id,a.aktiv]),[['lesen',true],['brot',false]]);
});
