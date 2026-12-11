/* Tests für Paket 33 (ruhiger Start). Aufruf: node --test tests/start.test.mjs
   Bäume aus Wald und Saum liegen im Bodenbild unter den Bauwerken. Ein solcher Baum darf nicht vor einem Bauplatz stehen
   und mit seiner Krone in das Bauwerk ragen (vorBauplatz in src/canvas/boden.js). Einheiten: 2 px, 16 je Kachel. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {vorBauplatz} from '../src/canvas/boden.js';

/* Bauplatz auf Kachel (5, 6): Bauwerk mittig bei x = 88 Einheiten, Fuß bei y = 110, Bild bis 114 */
const platz=[[5,6]];
const baum=(x,y,r=8)=>({x,y,r});

test('Baum direkt vor dem Bauwerk, Krone ragt hinein: fehlt',()=>{
  assert.equal(vorBauplatz(baum(88,130),platz),true);
  assert.equal(vorBauplatz(baum(70,125,6),platz),true);
});
test('Baum hinter dem Bauwerk bleibt (das Bauwerk verdeckt ihn zu Recht)',()=>{
  assert.equal(vorBauplatz(baum(88,100),platz),false);
  assert.equal(vorBauplatz(baum(88,110),platz),false);
});
test('Baum weit vor dem Bauwerk bleibt, die Krone reicht nicht hinauf',()=>{
  assert.equal(vorBauplatz(baum(88,150,8),platz),false);   // Krone bis 150 - 25,6 = 124,4, das Bauwerk endet bei 114
});
test('Baum neben dem Bauwerk bleibt',()=>{
  assert.equal(vorBauplatz(baum(88+16+8+3,125),platz),false);
  assert.equal(vorBauplatz(baum(88-16-8-3,125),platz),false);
});
test('Verschobener Bauplatz (Brücke mit v) zählt an seiner echten Stelle',()=>{
  assert.equal(vorBauplatz(baum(88,125),[[5,6,true,{v:3}]]),false);
  assert.equal(vorBauplatz(baum(88+48,125),[[5,6,true,{v:3}]]),true);
});
test('Baum, dessen Krone in das Feld eines Bauplatzes ragt, fehlt',()=>{
  /* Feld rechts vom Bauplatz (5, 6): Kacheln 7 bis 10 breit, 5 bis 7 hoch, in Einheiten x 112 bis 160, y 80 bis 112 */
  const mitFeld=[[5,6,1]];
  assert.equal(vorBauplatz(baum(136,125),mitFeld),true);
  assert.equal(vorBauplatz(baum(136,100),mitFeld),true);     // Fuß im Feld
  assert.equal(vorBauplatz(baum(136,78),mitFeld),false);     // hinter dem Feld, Krone ragt nach oben weg
  assert.equal(vorBauplatz(baum(136,145,8),mitFeld),false);  // weit davor
  assert.equal(vorBauplatz(baum(136,125),[[5,6,0]]),false);  // ohne Feld bleibt er
  /* Feld links: Kacheln 1 bis 4 */
  assert.equal(vorBauplatz(baum(40,125),[[5,6,-1]]),true);
});
test('Ohne Bauplätze fehlt kein Baum',()=>{assert.equal(vorBauplatz(baum(88,125),[]),false)});
