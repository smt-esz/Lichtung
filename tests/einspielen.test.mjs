/* Tests für das Einspielen einer Sicherung (v110). Aufruf: node --test tests/einspielen.test.mjs
   Die Zusammenfassung zählt richtig, erkennt die Welt von damals und die gemerkten Welten. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fasseZusammen,zusammenfassungsZeilen,istSicherung} from '../src/ui/einspielen.js';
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
