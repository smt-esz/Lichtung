/* Logik-Tests für Paket 7c: Erster-Start-Erkennung und Prompt-Generator.
   Aufruf: node --test tests/onboarding.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {brauchtOnboarding,brauchtMerker,hatEintraege} from '../src/data/erststart.js';
import {leererStand,neuerEintrag} from '../src/data/modell.js';
import {leseZiele,wendeZieleAn} from '../src/data/ziele.js';
import {zielPrompt,BEISPIEL} from '../src/ui/zielprompt.js';
import {SYMBOLE,ALIASE} from '../src/ui/symbolliste.js';
import {woche} from '../src/growth/rueckblick.js';

const mitEintrag=()=>{const s=leererStand();s.eintraege['2026-12-01']={...neuerEintrag('2026-12-01'),erledigt:['yoga']};return s};

test('Erster Start: leerer Stand ohne Merker braucht das Onboarding',()=>{
  assert.equal(brauchtOnboarding(leererStand(),{}),true);
  assert.equal(brauchtOnboarding(leererStand(),undefined),true);
});
test('Mit Merker erscheint das Onboarding nie',()=>{
  assert.equal(brauchtOnboarding(leererStand(),{onboardingFertig:true}),false);
});
test('Wer Einträge hat, bekommt das Onboarding nie, auch ohne Merker',()=>{
  assert.equal(hatEintraege(mitEintrag()),true);
  assert.equal(brauchtOnboarding(mitEintrag(),{}),false);
  assert.equal(brauchtOnboarding(mitEintrag(),{zuletztExportiert:'2026-12-01T10:00:00Z'}),false);
});
test('Bei vorhandenen Einträgen wird der Merker nachgetragen, sonst nicht',()=>{
  assert.equal(brauchtMerker(mitEintrag(),{}),true);
  assert.equal(brauchtMerker(mitEintrag(),{onboardingFertig:true}),false);
  assert.equal(brauchtMerker(leererStand(),{}),false);
});
test('Der Merker steht nur in der Meta: der Stand und das Sicherungsformat bleiben unverändert',()=>{
  const s=leererStand();
  assert.equal(s.formatVersion,2);
  assert.deepEqual(Object.keys(s).sort(),['aktivitaeten','eintraege','formatVersion','wachstum']);
});

/* ---------- Prompt-Generator ---------- */
const block=text=>{const m=text.match(/```json\n([\s\S]*?)\n```/);assert.ok(m,'Der Prompt enthält einen JSON-Block');return m[1]};

test('zielPrompt: das Beispiel im Prompt wird von leseZiele gelesen',()=>{
  const ziele=leseZiele(block(zielPrompt()));
  assert.equal(ziele.length,BEISPIEL.aktivitaeten.length);
  assert.deepEqual(ziele.map(z=>z.name),['Gitarre','Yoga','Frühstück vorbereiten']);
  assert.equal(ziele[1].proWoche,3);
  assert.equal(ziele[2].bereich,'nicht-vergessen');
});
test('zielPrompt: das Beispiel lässt sich auf eine leere Liste anwenden',()=>{
  const {aktivitaeten}=wendeZieleAn([],leseZiele(block(zielPrompt())));
  assert.equal(aktivitaeten.length,3);
  assert.ok(aktivitaeten.every(a=>a.aktiv));
});
test('zielPrompt: alle genannten Symbolschlüssel gibt es, die Liste ist vollständig',()=>{
  const text=zielPrompt();
  const bekannt=new Set([...SYMBOLE.map(s=>s.k),...Object.keys(ALIASE),'keins']);
  for(const z of BEISPIEL.aktivitaeten)if(z.symbol)assert.ok(bekannt.has(z.symbol),`Beispielschlüssel ${z.symbol}`);
  const zeilen=text.split('\n').filter(l=>/^[a-z0-9-]+: /.test(l)).map(l=>l.split(':')[0]);
  assert.equal(zeilen.length,SYMBOLE.length);
  for(const k of zeilen)assert.ok(bekannt.has(k),`Schlüssel ${k} existiert`);
});
test('zielPrompt: nennt Format, Grenzen und genau einen Codeblock',()=>{
  const t=zielPrompt();
  for(const wort of ['"app"','"art"','formatVersion','"aktivitaeten"','"bereich"','"proWoche"','1 bis 7','nicht-vergessen','3 bis 8'])assert.ok(t.includes(wort),wort);
  assert.equal((t.match(/```/g)||[]).length,2);                 // ein Block (öffnen, schließen)
  assert.ok(t.length<14000,'Länge '+t.length);                    // passt bequem in eine Chat-Nachricht
});
test('zielPrompt: Stil der App (keine Ausrufezeichen, keine Gedankenstriche)',()=>{
  const t=zielPrompt().split('\n').filter(l=>!/^[a-z0-9-]+: /.test(l)&&!/^[{}\[\]" ]/.test(l)).join('\n');
  assert.ok(!t.includes('!'));
  assert.ok(!/[–—]/.test(t));
});

/* ---------- proWoche im Rückblick ---------- */
test('Rückblick: Zeilen tragen proWoche, ohne es bleibt das Feld leer',()=>{
  const s=leererStand();
  s.aktivitaeten=s.aktivitaeten.map(a=>a.id==='yoga'?{...a,proWoche:3}:a);
  s.eintraege['2026-12-07']={...neuerEintrag('2026-12-07'),erledigt:['yoga','lesen']};
  s.eintraege['2026-12-09']={...neuerEintrag('2026-12-09'),erledigt:['yoga']};
  const w=woche(s,'2026-12-07','2026-12-13');
  const yoga=w.zeilen.find(z=>z.id==='yoga'),lesen=w.zeilen.find(z=>z.id==='lesen');
  assert.equal(yoga.anzahl,2);assert.equal(yoga.proWoche,3);
  assert.equal(lesen.proWoche,undefined);
});

test('fuegeZielHinzu: ergänzt, ohne etwas auszublenden, und holt einen ausgeblendeten Namen zurück',async()=>{
  const {fuegeZielHinzu}=await import('../src/data/ziele.js');
  const start=[
    {id:'gitarre',name:'Gitarre',bereich:'aktivitaet',aktiv:true,symbol:'gitarre'},
    {id:'yoga',name:'Yoga',bereich:'aktivitaet',aktiv:true,proWoche:3},
    {id:'toepfern',name:'Töpfern',bereich:'aktivitaet',aktiv:false}];
  const {aktivitaeten:a}=fuegeZielHinzu(start,{name:'Tanzen',bereich:'aktivitaet',proWoche:2,symbol:'tanzen'});
  assert.deepEqual(a.filter(x=>x.aktiv).map(x=>x.name),['Gitarre','Yoga','Tanzen']);
  assert.equal(a.find(x=>x.id==='yoga').proWoche,3);
  assert.equal(a.find(x=>x.name==='Tanzen').proWoche,2);
  assert.equal(a.find(x=>x.id==='toepfern').aktiv,false);
  const {aktivitaeten:b}=fuegeZielHinzu(a,{name:'töpfern',bereich:'aktivitaet'});
  assert.equal(b.find(x=>x.id==='toepfern').aktiv,true);
  assert.equal(b.filter(x=>x.name.toLowerCase()==='töpfern').length,1);
});

test('kuerze: schneidet am Trennwort, sonst am Wortende, und lässt Kurzes in Ruhe',async()=>{
  const {kuerze,kuerzHilfe,LAENGE_HINWEIS}=await import('../src/ui/kuerzen.js');
  assert.equal(kuerze('Gemüsebeet umgraben und danach gießen'),'Gemüsebeet umgraben');
  assert.equal(kuerze('Yoga'),'Yoga');
  assert.equal(kuerze('Spazieren, Luft schnappen, Beine vertreten, Kopf freibekommen'),'Spazieren');
  assert.equal(kuerze('Frühstück vorbereiten'),'Frühstück vorbereiten');
  assert.ok(kuerze('Sehr lange Aufgabe ohne jedes Trennwort in der Mitte').length<=LAENGE_HINWEIS);
  assert.equal(kuerze('Sehr lange Aufgabe ohne jedes Trennwort in der Mitte'),'Sehr lange Aufgabe ohne');
  assert.ok(kuerze('Donaudampfschifffahrtskapitänsmütze üben').length<=LAENGE_HINWEIS);
  assert.equal(kuerzHilfe('Yoga'),null);
  assert.deepEqual(kuerzHilfe('Gemüsebeet umgraben und danach gießen'),{vorschlag:'Gemüsebeet umgraben'});
  assert.equal(kuerzHilfe('Donaudampfschifffahrtskapitänsmütze üben').vorschlag!==undefined,true);
  assert.ok(/höchstens 25 Zeichen/.test(zielPrompt()),'der Prompt nennt die Grenze');
});
