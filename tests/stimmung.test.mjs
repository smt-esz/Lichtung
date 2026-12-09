/* Paket 20: Stimmungs-Set. Logik ohne Browser. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SETS,vorschlagFuer,pruefeStimmungsSet,aufloesen,merkeStimmungsSet,aktivesSet,gleichesSet} from '../src/stimmung.js';
import {ZEICHENREIHEN,zeichenMarkup} from '../src/ui/stimmungszeichen.js';
import {pruefeStand,leererStand} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';
import {WELTEN} from '../src/welten.js';

test('fünf Sets: klassisch und eine pro Welt, je fünf Wörter, Mitte nie "still"', ()=>{
  assert.deepEqual(SETS.map(s=>s.id),['klassisch',...WELTEN.map(w=>w.id)]);
  for(const s of SETS){
    assert.equal(s.woerter.length,5,s.id);
    assert.ok(ZEICHENREIHEN.includes(s.zeichen),s.id);
    assert.notEqual(s.woerter[2],'still',s.id);
    for(const w of s.woerter)assert.ok(w.length<=12,`${s.id}: ${w} ist zu lang`);
  }
  assert.equal(new Set(SETS.map(s=>s.woerter[2])).size,SETS.length,'jede Mitte hat ein eigenes Wort');
  assert.deepEqual(SETS[0].woerter,['mies','naja','okay','gut','super']);
});

test('jede Zeichenreihe hat fünf verschiedene Zeichen', ()=>{
  for(const r of ZEICHENREIHEN){
    const z=[0,1,2,3,4].map(i=>zeichenMarkup(r,i));
    assert.equal(new Set(z).size,5,r);
    for(const m of z)assert.match(m,/^<svg viewBox="0 0 24 24"[^>]*>.+<\/svg>$/,r);
  }
});

test('Vorschlag einer Welt: ihre Zeichen und ihre Wörter', ()=>{
  assert.deepEqual(vorschlagFuer('standard'),{zeichen:'mond',woerter:'standard'});
  assert.deepEqual(vorschlagFuer('fantasy'),{zeichen:'stern',woerter:'fantasy'});
  assert.deepEqual(vorschlagFuer('urzeit'),{zeichen:'sonne',woerter:'urzeit'});
  assert.deepEqual(vorschlagFuer('meer'),{zeichen:'welle',woerter:'meer'});
  assert.deepEqual(vorschlagFuer('gibtsnicht'),{zeichen:'mond',woerter:'standard'});
});

test('ohne Wahl gilt die Welt, mit Wahl die Wahl, auch gemischt', ()=>{
  merkeStimmungsSet(null);
  assert.deepEqual(aktivesSet('meer'),vorschlagFuer('meer'));
  merkeStimmungsSet({zeichen:'mond',woerter:'klassisch'});
  assert.deepEqual(aktivesSet('meer'),{zeichen:'mond',woerter:'klassisch'});
  assert.deepEqual(aufloesen(aktivesSet()).woerter,['mies','naja','okay','gut','super']);
  merkeStimmungsSet({zeichen:'kaputt',woerter:'klassisch'});
  assert.deepEqual(aktivesSet('fantasy'),vorschlagFuer('fantasy'),'Unbekanntes fällt weg');
  merkeStimmungsSet(null);
  assert.ok(gleichesSet({zeichen:'mond',woerter:'meer'},{woerter:'meer',zeichen:'mond'}));
});

test('Prüfung: nur bekannte Zeichen und Wörter, sonst null', ()=>{
  assert.deepEqual(pruefeStimmungsSet({zeichen:'gesicht',woerter:'urzeit',extra:1}),{zeichen:'gesicht',woerter:'urzeit'});
  for(const x of [null,undefined,'mond',[],{zeichen:'mond'},{zeichen:'mond',woerter:'xy'},{zeichen:'xy',woerter:'meer'}])
    assert.equal(pruefeStimmungsSet(x),null,JSON.stringify(x));
});

test('Stand und Sicherung: Feld freiwillig, Format bleibt 2, alte Sicherungen gelten', ()=>{
  const alt=pruefeStand(leererStand());
  assert.equal('stimmungsSet' in alt,false,'ohne Wahl kein Feld');
  const mit=pruefeStand({...leererStand(),stimmungsSet:{zeichen:'stern',woerter:'klassisch'}});
  assert.deepEqual(mit.stimmungsSet,{zeichen:'stern',woerter:'klassisch'});
  const text=sicherungAlsText(mit);
  assert.equal(JSON.parse(text).formatVersion,2);
  assert.deepEqual(leseSicherung(text).stand.stimmungsSet,{zeichen:'stern',woerter:'klassisch'});
  const fremd=pruefeStand({...leererStand(),stimmungsSet:{zeichen:'blume',woerter:'klassisch'}});
  assert.equal('stimmungsSet' in fremd,false,'ein unbekanntes Set fällt still weg');
  assert.equal('stimmungsSet' in leseSicherung(sicherungAlsText(alt)).stand,false);
});
