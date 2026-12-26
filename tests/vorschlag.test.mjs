/* Logik-Tests für Paket 8: Tagesvorschlag. Aufruf: node --test tests/vorschlag.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {tagesvorschlag,merkerFuerHeuteNicht,vorschlagSatz,SAETZE,MERKER,merkerVorschlagHeute,merkerErinnerungWeg,erinnerungSatz,frageDesTages,frageId,sicherungFaellig,merkerSichern,merkerFrage,merkerFrageBeantwortet,merkerErinnerungSpaeter,wocheErreicht,MERKER_STILL} from '../src/growth/vorschlag.js';
import {merkerPlanFrage} from '../src/growth/tagesplan.js';
import {leererStand,neuerEintrag} from '../src/data/modell.js';
import {logischerTag,tagPlus} from '../src/growth/tag.js';
import {beispielStand} from '../src/data/beispiel.js';

/* Die meisten Tests prüfen nur die Aktivität, deshalb ist "Frühstück vorbereiten" (Nicht vergessen) hier ausgeblendet */
const mit=(eintraege,{erinnerung=false}={})=>{
  const s=leererStand();
  if(!erinnerung)s.aktivitaeten.find(a=>a.bereich==='nicht-vergessen').aktiv=false;
  for(const [tag,erledigt] of Object.entries(eintraege))s.eintraege[tag]={...neuerEintrag(tag),erledigt};
  return s;
};
const id=a=>a?.id??null;

test('Ohne Aktivitäten kein Vorschlag',()=>{
  const s=mit({'2026-12-01':['yoga']});s.aktivitaeten=[];
  assert.equal(tagesvorschlag(s,'2026-12-08'),null);
});
test('Ohne jeden Eintrag kein Vorschlag, auch nicht mit leerem Eintrag',()=>{
  assert.equal(tagesvorschlag(mit({}),'2026-12-08'),null);
  const s=mit({'2026-12-07':[]});
  assert.equal(tagesvorschlag(s,'2026-12-08'),null);
});
test('Die am längsten zurückliegende Aktivität kommt zuerst',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga'],'2026-12-03':['radfahren'],'2026-12-04':['lesen'],'2026-12-05':['putzen'],'2026-12-06':['bad-putzen'],'2026-12-07':['yoga']});
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'gitarre');
});
test('Ein späterer Eintrag zählt, nicht der erste',()=>{
  const s=mit({'2026-11-01':['gitarre'],'2026-12-06':['gitarre'],'2026-12-02':['yoga'],'2026-12-03':['radfahren','lesen','putzen','bad-putzen']});
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'yoga');
});
test('Was heute schon eingetragen ist, wird nicht vorgeschlagen',()=>{
  const s=mit({'2026-12-01':['gitarre','yoga','radfahren','lesen','putzen','bad-putzen'],'2026-12-08':['gitarre']});
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'yoga');
});
test('Alles heute getan: nichts',()=>{
  const s=mit({'2026-12-08':['gitarre','yoga','radfahren','lesen','putzen','bad-putzen']});
  assert.equal(tagesvorschlag(s,'2026-12-08'),null);
});
test('Gleicher Abstand: Listenreihenfolge',()=>{
  const s=mit({'2026-12-05':['lesen','yoga','gitarre','radfahren','putzen','bad-putzen']});
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'gitarre');
});
test('Aktivitäten ohne je einen Eintrag kommen nach denen mit Eintrag',()=>{
  const s=mit({'2026-12-01':['yoga','radfahren','lesen','putzen','bad-putzen']});   // gitarre noch nie
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'yoga');
  // sind alle mit Eintrag heute dran gewesen, kommt die neue
  const t=mit({'2026-12-01':['yoga','radfahren','lesen','putzen','bad-putzen'],'2026-12-08':['yoga','radfahren','lesen','putzen','bad-putzen']});
  assert.equal(id(tagesvorschlag(t,'2026-12-08')),'gitarre');
});
test('Ausgeblendete Aktivitäten werden nie vorgeschlagen',()=>{
  const s=mit({'2026-12-01':['gitarre','fruehstueck-vorbereiten'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']});
  s.aktivitaeten.find(a=>a.id==='gitarre').aktiv=false;
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'yoga');    // gitarre wäre am längsten her, ist aber ausgeblendet
  const t=mit({'2026-12-01':['fruehstueck-vorbereiten']});
  assert.equal(id(tagesvorschlag(t,'2026-12-08')),'gitarre');   // nur das Frühstück eingetragen: Aktivitäten ohne Eintrag, erste in der Liste
  t.aktivitaeten.forEach(a=>{if(a.bereich==='aktivitaet')a.aktiv=false});
  assert.equal(tagesvorschlag(t,'2026-12-08'),null);
});
test('Nicht vergessen kommt zuerst, bis es heute abgehakt ist',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']},{erinnerung:true});
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'fruehstueck-vorbereiten');
  s.eintraege['2026-12-08']={...neuerEintrag('2026-12-08'),erledigt:['fruehstueck-vorbereiten']};
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'gitarre');
  assert.equal(erinnerungSatz('Frühstück vorbereiten'),'Nicht vergessen: Frühstück vorbereiten');
});
test('Nicht vergessen auch am ersten Tag, ausgeblendete Erinnerungen nie',()=>{
  const s=leererStand();
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'fruehstueck-vorbereiten');
  s.aktivitaeten.find(a=>a.bereich==='nicht-vergessen').aktiv=false;
  assert.equal(tagesvorschlag(s,'2026-12-08'),null);
});
test('Heute nicht bei einer Erinnerung lässt sie drei Tage ruhen (seit v136)',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']},{erinnerung:true});
  s.aktivitaeten.push({id:'blumen',name:'Blumen gießen',bereich:'nicht-vergessen',aktiv:true});
  let meta=merkerErinnerungWeg('2026-12-08','fruehstueck-vorbereiten');
  assert.deepEqual(meta.erinnerungRuht,{'fruehstueck-vorbereiten':'2026-12-11'});
  assert.equal(id(tagesvorschlag(s,'2026-12-08',meta)),'blumen');
  meta=merkerErinnerungWeg('2026-12-08','blumen',meta);
  assert.equal(id(tagesvorschlag(s,'2026-12-08',meta)),'gitarre');
  assert.equal(id(tagesvorschlag(s,'2026-12-10',meta)),'gitarre');
  assert.equal(id(tagesvorschlag(s,'2026-12-11',meta)),'fruehstueck-vorbereiten');
  /* abgelaufene Merker fallen beim nächsten Mal weg */
  assert.deepEqual(Object.keys(merkerErinnerungWeg('2026-12-12','blumen',meta).erinnerungRuht),['blumen']);
  /* der alte Merker von vor v136 gilt noch für seinen Tag */
  assert.equal(id(tagesvorschlag(s,'2026-12-08',{erinnerungAus:{tag:'2026-12-08',ids:['fruehstueck-vorbereiten']}})),'blumen');
});
test('Eine Aktivität am Tag: abgehakt heißt, es kommt keine zweite',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']});
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'gitarre');
  const meta=merkerVorschlagHeute('2026-12-08','gitarre');
  s.eintraege['2026-12-08']={...neuerEintrag('2026-12-08'),erledigt:['yoga']};
  assert.equal(id(tagesvorschlag(s,'2026-12-08',meta)),'gitarre');   // etwas anderes abgehakt: der Vorschlag bleibt
  s.eintraege['2026-12-08'].erledigt.push('gitarre');
  assert.equal(tagesvorschlag(s,'2026-12-08',meta),null);             // der Vorschlag ist abgehakt: Ruhe
  assert.equal(id(tagesvorschlag(s,'2026-12-09',meta)),'radfahren');  // am nächsten Tag gilt der Merker nicht mehr
});
test('proWoche: diese Woche schon oft genug, dann kein Vorschlag mehr (seit v136)',()=>{
  /* 2026-12-07 ist ein Montag. Alles andere ist heute schon getan, übrig bleibt die Gitarre. */
  const s=mit({'2026-12-01':['gitarre'],'2026-12-07':['gitarre'],'2026-12-08':['yoga','radfahren','lesen','putzen','bad-putzen']});
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'gitarre');
  s.aktivitaeten.find(x=>x.id==='gitarre').proWoche=1;
  assert.equal(tagesvorschlag(s,'2026-12-08'),null);
  assert.deepEqual([...wocheErreicht(s,'2026-12-08')],['gitarre']);
  assert.equal(id(tagesvorschlag(s,'2026-12-14')),'gitarre');   // neue Woche
  s.aktivitaeten.find(x=>x.id==='gitarre').proWoche=2;
  assert.equal(id(tagesvorschlag(s,'2026-12-08')),'gitarre');
  /* der Sonntag davor zählt zur alten Woche */
  const t=mit({'2026-12-06':['gitarre'],'2026-12-08':['yoga','radfahren','lesen','putzen','bad-putzen']});
  t.aktivitaeten.find(x=>x.id==='gitarre').proWoche=1;
  assert.equal(id(tagesvorschlag(t,'2026-12-08')),'gitarre');
});
test('"Heute nicht" hält bis zum nächsten logischen Tag und zeigt keinen zweiten Kandidaten',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']});
  const meta=merkerFuerHeuteNicht('2026-12-08');
  assert.equal(meta[MERKER],'2026-12-09');
  assert.equal(tagesvorschlag(s,'2026-12-08',meta),null);
  assert.equal(id(tagesvorschlag(s,'2026-12-09',meta)),'gitarre');
});
test('Tagesgrenze: um 0:30 gilt noch der Vortag, ab 4 Uhr der neue',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']});
  const nacht=logischerTag(new Date(2026,11,9,0,30));
  assert.equal(nacht,'2026-12-08');
  const meta=merkerFuerHeuteNicht(nacht);                      // um 0:30 "Heute nicht" getippt
  assert.equal(tagesvorschlag(s,logischerTag(new Date(2026,11,9,3,59)),meta),null);
  assert.equal(id(tagesvorschlag(s,logischerTag(new Date(2026,11,9,4,0)),meta)),'gitarre');
});
test('Ein Eintrag am logischen Tag nach Mitternacht gilt für den Vortag',()=>{
  const s=mit({'2026-12-01':['gitarre','yoga','radfahren','lesen','putzen','bad-putzen'],'2026-12-08':['gitarre']});
  assert.equal(id(tagesvorschlag(s,logischerTag(new Date(2026,11,9,0,30)))),'yoga');
});
test('Sätze: feste Wahl pro Tag, immer eine Frage, ohne Zahl, Ausrufezeichen und Gedankenstrich',()=>{
  for(const t of SAETZE){
    assert.match(t,/\?$/);assert.match(t,/\{name\}/);
    assert.doesNotMatch(t,/[!–—\d]|\s-\s/);
  }
  assert.equal(vorschlagSatz('2026-12-08','Yoga'),vorschlagSatz('2026-12-08','Yoga'));
  const benutzt=new Set();let t='2026-10-01';
  for(let i=0;i<60;i++){benutzt.add(vorschlagSatz(t,'X'));t=tagPlus(t,1)}
  assert.ok(benutzt.size>=6,'die Sätze wechseln: '+benutzt.size);
  assert.match(vorschlagSatz('2026-12-08','Bad putzen'),/Bad putzen/);
});
test('60 simulierte Tage: immer höchstens ein Vorschlag, nie etwas, das heute schon getan ist',()=>{
  const s=beispielStand({tage:60,bis:new Date(2026,11,8)});
  let t=tagPlus('2026-12-08',-59),gesehen=new Set();
  for(let i=0;i<60;i++){
    const v=tagesvorschlag(s,t);
    if(v){
      gesehen.add(v.id);
      assert.ok(['aktivitaet','nicht-vergessen'].includes(v.bereich));assert.equal(v.aktiv,true);
      assert.ok(!(s.eintraege[t]?.erledigt??[]).includes(v.id),`${t}: ${v.id} ist heute schon getan`);
    }
    t=tagPlus(t,1);
  }
  assert.ok(gesehen.size>=2,'mehrere verschiedene Aktivitäten kommen vor');
});

test('jaWort: bleibt den Tag über gleich und wechselt über die Tage',async()=>{
  const {jaWort,JA_WOERTER}=await import('../src/growth/vorschlag.js');
  assert.equal(jaWort('2026-12-08'),jaWort('2026-12-08'));
  const benutzt=new Set();let t='2026-10-01';
  for(let i=0;i<60;i++){benutzt.add(jaWort(t));t=tagPlus(t,1)}
  assert.equal(benutzt.size,JA_WOERTER.length);
  for(const w of JA_WOERTER)assert.doesNotMatch(w,/[!–—\d]/);
});

test('Seit 16b: "Ja" bei der Aktivität beantwortet die Frage für den Tag, Eintragen kennt die vorgemerkte',async()=>{
  const {merkerVorschlagJa,vorgemerkt}=await import('../src/growth/vorschlag.js');
  const s=mit({'2026-12-01':['gitarre'],'2026-12-05':['yoga','radfahren','lesen','putzen','bad-putzen']});
  const tag='2026-12-09',a=tagesvorschlag(s,tag);
  assert.equal(a.id,'gitarre');
  const meta=merkerVorschlagJa(tag,a.id);
  assert.equal(tagesvorschlag(s,tag,meta),null,'nach Ja keine Frage mehr');
  assert.equal(vorgemerkt(meta,tag),'gitarre');
  assert.equal(vorgemerkt(meta,tagPlus(tag,1)),null,'am nächsten Tag nicht mehr');
  assert.equal(vorgemerkt(merkerVorschlagHeute(tag,a.id),tag),null,'nur gezeigt ist nicht vorgemerkt');
  assert.equal(id(tagesvorschlag(s,tagPlus(tag,1),meta)),'gitarre','am nächsten Tag fragt sie wieder');
  /* Erinnerungen kommen trotzdem */
  const mitE=mit({'2026-12-01':['gitarre']},{erinnerung:true});
  assert.equal(tagesvorschlag(mitE,tag,meta).bereich,'nicht-vergessen');
});

/* v114: Erinnerung mit drei Knöpfen. Später ruht sie eine Weile, Ja, mach ich hakt nicht ab und hebt sie in Eintragen hervor */
test('Erinnerung: Später ruht SPAETER_MINUTEN, danach kommt sie wieder',async()=>{
  const {tagesvorschlag,merkerErinnerungSpaeter,naechstesSpaeter,SPAETER_MINUTEN}=await import('../src/growth/vorschlag.js');
  const st={aktivitaeten:[{id:'zahnseide',name:'Zahnseide',bereich:'nicht-vergessen',aktiv:true},{id:'brief',name:'Brief',bereich:'nicht-vergessen',aktiv:true}],eintraege:{}};
  const t0=Date.UTC(2026,11,11,9),tag='2026-12-11';
  const meta=merkerErinnerungSpaeter('zahnseide',t0);
  assert.equal(tagesvorschlag(st,tag,meta,t0+60000).id,'brief','die nächste kommt solange');
  assert.equal(naechstesSpaeter(meta,t0),t0+SPAETER_MINUTEN*60000);
  assert.equal(tagesvorschlag(st,tag,meta,t0+SPAETER_MINUTEN*60000+1).id,'zahnseide','danach wieder da');
  const zwei=merkerErinnerungSpaeter('brief',t0+SPAETER_MINUTEN*60000+5,meta);
  assert.deepEqual(Object.keys(zwei.erinnerungSpaeter),['brief'],'abgelaufene Merker fallen weg');
});
test('Erinnerung: Ja, mach ich hakt nicht ab, ruht heute und leuchtet in Eintragen',async()=>{
  const {tagesvorschlag,merkerErinnerungJa,merkerVorschlagJa,alleVorgemerkt}=await import('../src/growth/vorschlag.js');
  const st={aktivitaeten:[{id:'zahnseide',name:'Zahnseide',bereich:'nicht-vergessen',aktiv:true}],eintraege:{}};
  const tag='2026-12-11',meta={...merkerVorschlagJa(tag,'gitarre'),...merkerErinnerungJa(tag,'zahnseide')};
  assert.equal(tagesvorschlag(st,tag,meta),null);
  assert.deepEqual(alleVorgemerkt(meta,tag).sort(),['gitarre','zahnseide']);
  assert.deepEqual(alleVorgemerkt(meta,'2026-12-12'),[],'am nächsten Tag vorbei');
  assert.equal(tagesvorschlag(st,'2026-12-12',meta).id,'zahnseide','am nächsten Tag erinnert sie wieder');
});

/* Seit v136: höchstens eine Frage am Tag */
const mitPlan=s=>{s.tagesplan={an:true,tage:{}};return s};
test('Eine Frage am Tag: nach der Antwort auf eine Erinnerung kommt nichts mehr',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']},{erinnerung:true});
  s.aktivitaeten.push({id:'blumen',name:'Blumen gießen',bereich:'nicht-vergessen',aktiv:true});
  const t='2026-12-08';
  assert.equal(id(frageDesTages(s,t,{})),'fruehstueck-vorbereiten');
  let meta=merkerFrage(t,'fruehstueck-vorbereiten');
  assert.equal(id(frageDesTages(s,t,meta)),'fruehstueck-vorbereiten');
  meta={...meta,...merkerErinnerungWeg(t,'fruehstueck-vorbereiten'),...merkerFrageBeantwortet(t,'fruehstueck-vorbereiten')};
  assert.equal(frageDesTages(s,t,meta),null);
  assert.equal(id(frageDesTages(s,'2026-12-09',meta)),'blumen');
});
test('Eine Frage am Tag: abgehakt in Eintragen heißt auch still',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']},{erinnerung:true});
  const t='2026-12-08',meta=merkerFrage(t,'fruehstueck-vorbereiten');
  s.eintraege[t]={...neuerEintrag(t),erledigt:['fruehstueck-vorbereiten']};
  assert.equal(frageDesTages(s,t,meta),null);
  assert.equal(id(frageDesTages(s,t,{})),'gitarre');   // ohne Merker käme die Aktivität, mit ihm nicht
});
test('Eine Frage am Tag: zZz ist keine Antwort, dieselbe Erinnerung kommt wieder, sonst nichts',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']},{erinnerung:true});
  const t='2026-12-08',jetzt=Date.UTC(2026,11,8,9);
  const meta={...merkerFrage(t,'fruehstueck-vorbereiten'),...merkerErinnerungSpaeter('fruehstueck-vorbereiten',jetzt)};
  assert.equal(frageDesTages(s,t,meta,jetzt+60000),null);
  assert.equal(id(frageDesTages(s,t,meta,jetzt+91*60000)),'fruehstueck-vorbereiten');
});
test('Eine Frage am Tag: die Frage am Morgen zählt als die eine',()=>{
  const s=mitPlan(mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']},{erinnerung:true}));
  const t='2026-12-08';
  assert.deepEqual(frageDesTages(s,t,{}),{plan:true});
  let meta=merkerFrage(t,'plan');
  assert.deepEqual(frageDesTages(s,t,meta),{plan:true});
  meta={...meta,...merkerPlanFrage(t),...merkerFrageBeantwortet(t,'plan')};
  assert.equal(frageDesTages(s,t,meta),null);
  /* geplant in Eintragen, ohne die Frage zu beantworten: auch still */
  s.tagesplan.tage[t]=['yoga'];
  assert.equal(frageDesTages(s,t,merkerFrage(t,'plan')),null);
});
test('Eine Frage am Tag: die Aktivität, auch wenn sie in Eintragen abgehakt wird',()=>{
  const s=mit({'2026-12-01':['gitarre'],'2026-12-02':['yoga','radfahren','lesen','putzen','bad-putzen']});
  const t='2026-12-08';
  assert.equal(id(frageDesTages(s,t,{})),'gitarre');
  const meta={...merkerFrage(t,'gitarre'),...merkerVorschlagHeute(t,'gitarre')};
  s.eintraege[t]={...neuerEintrag(t),erledigt:['gitarre']};
  assert.equal(frageDesTages(s,t,meta),null);
});
test('Schalter: Fragen auf der Karte aus heißt keine Frage, auch nicht am Morgen',()=>{
  const s=mitPlan(mit({'2026-12-01':['gitarre']},{erinnerung:true}));
  assert.equal(frageDesTages(s,'2026-12-08',{[MERKER_STILL]:true}),null);
  assert.notEqual(frageDesTages(s,'2026-12-08',{[MERKER_STILL]:false}),null);
});
test('60 Tage mit Antworten: nie mehr als eine Frage am Tag',()=>{
  const s=beispielStand({tage:60,bis:new Date(2026,11,8)});
  s.aktivitaeten.push({id:'blumen',name:'Blumen gießen',bereich:'nicht-vergessen',aktiv:true});
  let t=tagPlus('2026-12-08',-59),meta={},hinweise=0;
  for(let i=0;i<60;i++){
    const f=frageDesTages(s,t,meta);
    if(f){
      const fid=frageId(f);meta={...meta,...merkerFrage(t,fid),...(f.sichern?merkerSichern(t):{})};
      if(f.sichern)hinweise++;
      if(i%2)meta={...meta,...merkerErinnerungWeg(t,fid,meta)};
      meta={...meta,...merkerFrageBeantwortet(t,fid)};
      assert.equal(frageDesTages(s,t,meta),null,t+': nach der Antwort eine zweite Frage');
    }
    t=tagPlus(t,1);
  }
  assert.equal(hinweise,2,'in 60 Tagen zweimal der Hinweis aufs Sichern');
});

/* Paket 38: Ans Sichern erinnern */
const tage=(n,von,geaendert)=>{const s=mit({});for(let i=0;i<n;i++){const t=tagPlus(von,i);s.eintraege[t]={...neuerEintrag(t),erledigt:['yoga'],...(geaendert?{geaendert}:{})}}return s};
test('Sichern: ohne Sicherung erst ab sieben Tagen mit Eintrag, leere Tage zählen nicht',()=>{
  assert.equal(sicherungFaellig(mit({}),'2026-12-08',{}),false);
  const s=tage(6,'2026-12-01');s.eintraege['2026-12-07']=neuerEintrag('2026-12-07');
  assert.equal(sicherungFaellig(s,'2026-12-08',{}),false);
  assert.deepEqual(frageDesTages(tage(7,'2026-12-01'),'2026-12-08',{}),{sichern:true});
});
test('Sichern: nach einer Sicherung 30 Tage still, danach nur, wenn etwas dazugekommen ist',()=>{
  const z=new Date(2026,10,8,12).toISOString(),meta={zuletztExportiert:z};
  const neu=tage(3,'2026-11-20',new Date(2026,10,22,20).toISOString()),alt=tage(9,'2026-10-20',new Date(2026,9,30,20).toISOString());
  assert.equal(sicherungFaellig(neu,'2026-12-07',meta),false);
  assert.equal(sicherungFaellig(neu,'2026-12-08',meta),true);
  assert.equal(sicherungFaellig(alt,'2026-12-08',meta),false,'nichts Neues');
});
test('Sichern: steht er da, bleibt er den Tag über, dann ist einen Monat Ruhe, auch ohne Antwort',()=>{
  const s=tage(9,'2026-12-01'),t='2026-12-10',meta={...merkerFrage(t,'sichern'),...merkerSichern(t)};
  assert.deepEqual(frageDesTages(s,t,meta),{sichern:true});
  assert.equal(frageDesTages(s,t,{...meta,...merkerFrageBeantwortet(t,'sichern')}),null);
  assert.equal(frageDesTages(s,t,{...meta,zuletztExportiert:new Date(2026,11,10,12).toISOString()}),null,'heute gesichert');
  for(let i=1;i<30;i++)assert.ok(!frageDesTages(s,tagPlus(t,i),meta)?.sichern,`Tag ${i}`);
  assert.deepEqual(frageDesTages(s,tagPlus(t,30),meta),{sichern:true});
});
test('Sichern: der Schalter Fragen auf der Karte stellt auch diesen Hinweis ab',()=>{
  assert.equal(frageDesTages(tage(9,'2026-12-01'),'2026-12-10',{[MERKER_STILL]:true}),null);
});
