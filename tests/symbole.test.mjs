/* Logik-Tests für Paket 7b: Symbol-Bibliothek und schlageVor. Aufruf: node --test tests/symbole.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {SYMBOLE,KATEGORIEN,ALIASE,schluesselText} from '../src/ui/symbolliste.js';
import {PFADE} from '../src/ui/bibliothek.js';
import {schlageVor,suche,normalisiere,stamm} from '../src/ui/vorschlag.js';

test('Bibliothek: Schlüssel gültig und eindeutig, jedes Symbol hat Pfad, Kategorie und Stichwörter', () => {
  const schluessel=SYMBOLE.map(s=>s.k);
  assert.equal(new Set(schluessel).size,schluessel.length,'Schlüssel doppelt');
  const kategorien=new Set(KATEGORIEN.map(k=>k[0]));
  for(const s of SYMBOLE){
    assert.match(s.k,/^[a-z0-9-]{1,40}$/,`Schlüssel ${s.k}`);
    assert.notEqual(s.k,'keins','"keins" ist für "Kein Symbol" reserviert');
    assert.ok(kategorien.has(s.kat),`Kategorie von ${s.k}`);
    assert.ok(s.de.length>=1&&s.en.length>=1,`Stichwörter deutsch und englisch bei ${s.k}`);
    assert.ok(typeof PFADE[s.k]==='string'&&PFADE[s.k].length>40,`Pfad für ${s.k}`);
  }
  assert.deepEqual(Object.keys(PFADE).sort(),[...schluessel].sort(),'bibliothek.js passt nicht zur Liste, tools/baue-bibliothek.mjs neu laufen lassen');
  for(const [id] of KATEGORIEN)assert.ok(SYMBOLE.some(s=>s.kat===id),`Kategorie ${id} ist leer`);
  for(const [alt,neu] of Object.entries(ALIASE))assert.ok(PFADE[neu],`Alias ${alt} zeigt ins Leere`);
  assert.ok(schluessel.length>=140&&schluessel.length<=170,`Etwa 150 Symbole, es sind ${schluessel.length}`);
});

test('Bibliothek: Größe bleibt im Rahmen', async () => {
  const {statSync}=await import('node:fs');
  const kb=statSync(new URL('../src/ui/bibliothek.js',import.meta.url)).size/1024;
  assert.ok(kb<90,`bibliothek.js hat ${kb.toFixed(0)} KB`);
});

test('Normalisierung: Groß und klein, Umlaute, ß', () => {
  assert.equal(normalisiere('Frühstück'),'fruehstueck');
  assert.equal(normalisiere('FRÜHSTÜCK'),'fruehstueck');
  assert.equal(normalisiere('  Straße!! '),'strasse');
  assert.equal(normalisiere('Bad-putzen'),'bad putzen');
  assert.equal(stamm('laufen'),'lauf');
  assert.equal(stamm('laufe'),'lauf');
});

test('schlageVor: die sieben Standard-Aktivitäten treffen', () => {
  const erwartet={Gitarre:'gitarre',Yoga:'yoga',Radfahren:'radfahren',Lesen:'lesen',Putzen:'putzen','Bad putzen':'bad-putzen','Frühstück vorbereiten':'fruehstueck'};
  for(const [name,k] of Object.entries(erwartet))assert.equal(schlageVor(name)[0],k,name);
  assert.deepEqual(schlageVor('Bad putzen').slice(0,2),['bad-putzen','putzen'],'Das genauere zuerst');
});

test('schlageVor: weitere Namen, Endungen, Teilwörter', () => {
  const erwartet={
    Laufen:'laufen',Läufe:'laufen',Joggen:'laufen','Spazieren gehen':'gehen',Meditation:'meditieren','Wäsche waschen':'waschen',
    'Klavier üben':'klavier',Schwimmen:'schwimmen','Zähne putzen':'zaehne','Müll rausbringen':'muell',Krafttraining:'krafttraining',
    'Telefonieren mit Oma':'telefonieren',Beten:'beten',Fahrradtour:'radfahren',Gitarrenübung:'gitarre',Kochen:'kochen',
    'Gassi gehen':'hund',Abwasch:'abwasch',Bouldern:'berge',Journaling:'tagebuch',Hausputz:'putzen','Hund ausführen':'hund',
    Gitarrenuebung:'gitarre',GITARRE:'gitarre'
  };
  for(const [name,k] of Object.entries(erwartet))assert.equal(schlageVor(name)[0],k,name);
  assert.ok(schlageVor('Pflanzen gießen').includes('zimmerpflanze')||schlageVor('Pflanzen gießen').includes('pflanze'));
  assert.ok(schlageVor('Spanisch lernen').includes('sprachen'));
  assert.ok(schlageVor('Tagebuch schreiben').includes('tagebuch'));
  assert.ok(schlageVor('Gassi gehen').includes('gehen'));
});

test('schlageVor: englische Namen und Sprache', () => {
  assert.equal(schlageVor('Reading','en')[0],'lesen');
  assert.equal(schlageVor('Cooking','en')[0],'kochen');
  assert.equal(schlageVor('Cycling','en')[0],'radfahren');
  assert.equal(schlageVor('Piano')[0],'klavier','Auch mit deutscher Sprache klappt ein englisches Wort');
});

test('schlageVor: höchstens drei, leere Liste ohne Treffer, kein Absturz bei Unsinn', () => {
  for(const n of ['Qwertz','Xylophonstimmung','','   ','###','1234',null,undefined,'a'])assert.deepEqual(schlageVor(n),[],`Name: ${n}`);
  for(const n of ['Putzen','Bad putzen','Gassi gehen','Tagebuch schreiben','Sport'])assert.ok(schlageVor(n).length<=3);
  assert.ok(schlageVor('Sport').length>=1);
});

test('schlageVor: ein Treffer ist immer ein Schlüssel der Bibliothek', () => {
  for(const s of SYMBOLE)for(const w of [...s.de,...s.en])for(const k of schlageVor(w))assert.ok(PFADE[k],`${w} -> ${k}`);
});

test('schlageVor: das Hauptwort jedes Symbols findet das Symbol selbst', () => {
  /* Stichwörter dürfen mehreren Symbolen gehören (z. B. "Schlafen"), das Hauptwort soll aber das eigene Symbol unter die Vorschläge bringen */
  const fehl=SYMBOLE.filter(s=>!schlageVor(s.de[0]).includes(s.k)).map(s=>`${s.k} (${s.de[0]})`);
  assert.deepEqual(fehl,[]);
});

test('suche: Wortanfang, Enthaltenes, leere Eingabe', () => {
  assert.ok(suche('git').includes('gitarre'));
  assert.equal(suche('gitarre')[0],'gitarre');
  assert.ok(suche('musik').includes('musik'));
  assert.equal(suche('').length,SYMBOLE.length);
  assert.deepEqual(suche('qqqq'),[]);
  assert.ok(suche('guitar','en').includes('gitarre'));
});

test('Schlüsseltext zum Kopieren: eine Zeile pro Symbol', () => {
  const zeilen=schluesselText().split('\n');
  for(const s of SYMBOLE)assert.ok(zeilen.some(z=>z.startsWith(s.k+': ')),s.k);
  assert.match(zeilen[0],/Lichtung/);
});

test('Zweitmeinung 10b: neue Stichwörter und Symbole greifen', () => {
  const erwartet={'Fenster putzen':'putzen','Wäsche aufhängen':'waschen','Mama anrufen':'telefonieren','Tanken':'tanken','Rechnung bezahlen':'ueberweisen','Zuhause ankommen':'heimkommen','Französisch lernen':'sprachen','Zeitung lesen':'lesen','Aufräumen':'ordnen'};
  for(const [name,schluessel] of Object.entries(erwartet))assert.equal(schlageVor(name)[0],schluessel,name);
});
