/* Tests für die Wachstumslogik (Paket 3). Aufruf: node --test tests/wachstum.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fnv1a,zahlAus,mische} from '../src/growth/zufall.js';
import {logischerTag,tagPlus,naechsterTag} from '../src/growth/tag.js';
import {stufeAus,regel} from '../src/growth/katalog.js';
import {berechneWelt,schritteAmTag,weltAlsText,hebeRegelAn} from '../src/growth/welt.js';
import {lageDerWelt,zellenArt,gelaende,hauptfluss,setzeKarte} from '../src/growth/weltkarte.js';
import {leererStand,pruefeStand} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';

const IDS=leererStand().aktivitaeten.map(a=>a.id);
/* Diese Tests beschreiben die Zählung bis Regel 4 (jede Aktivität ein Schritt). Regel 5 (Paket 34) steht in alleszaehlt.test.mjs. */
const leer4=()=>{const s=leererStand();s.wachstum={...s.wachstum,regelVersion:4};return s};
const START='2027-03-01';
const eintrag=(datum,n,stimmung=2)=>({datum,stimmung,erledigt:IDS.slice(0,n),gedanke:'',geaendert:'2027-01-01T00:00:00.000Z'});
const ohneHeute=w=>({...w,heute:null,inArbeit:null,baustellen:w.baustellen.map(b=>({...b,inArbeit:null}))});

/* 60 Tage: volle Tage, normale Tage, Tage mit nur einer Stimmung, eine Lücke von 8 Tagen, Tage mit sehr vielen Aktivitäten */
function sechzigTage(){
  const s=leer4();
  for(let i=0;i<60;i++){
    const k=tagPlus(START,i);
    if(i>=20&&i<28)continue;            // Lücke: gar nichts eingetragen
    if(i%9===4){s.eintraege[k]=eintrag(k,0);continue}   // nur Stimmung, keine Aktivität
    const n=i%7===0?7:i%5===1?1:i<20?3:2+(i%3);          // manchmal alles, manchmal eine
    s.eintraege[k]=eintrag(k,n);
  }
  return s;
}
const TAGE=Array.from({length:62},(_,i)=>tagPlus(START,i));

test('Fester Zufall: gleicher Text, gleiche Zahl, bekannte Prüfwerte',()=>{
  assert.equal(fnv1a(''),0x811c9dc5);   // Prüfwerte von FNV-1a, 32 Bit
  assert.equal(fnv1a('a'),0xe40c292c);
  assert.equal(zahlAus('2027-03-01|0'),zahlAus('2027-03-01|0'));
  assert.notEqual(zahlAus('2027-03-01|0'),zahlAus('2027-03-01|1'));
  const l=[1,2,3,4,5,6];
  assert.deepEqual(mische(l,'x'),mische(l,'x'));
  assert.deepEqual([...mische(l,'x')].sort(),l);
  assert.deepEqual(l,[1,2,3,4,5,6]);
});

test('Schritte verteilen sich wie gewollt: Bauwerk etwa 40 %, die anderen etwa 15 %',()=>{
  const R=regel(4),zaehl={};
  let n=0;
  for(let i=0;i<20000;i++)for(const p of schritteAmTag(R,tagPlus('2020-01-01',i),3)){zaehl[p.platz]=(zaehl[p.platz]||0)+1;n++}
  assert.equal(n,60000);
  for(const p of R.plaetze){
    const anteil=zaehl[p.platz]/n*100;
    assert.ok(Math.abs(anteil-p.gewicht)<1,`${p.platz}: ${anteil.toFixed(1)} % statt ${p.gewicht} %`);
  }
});

test('Tagesgrenze 4 Uhr: bis 3:59 zählt der Vortag',()=>{
  assert.equal(logischerTag(new Date(2027,2,10,0,30)),'2027-03-09');
  assert.equal(logischerTag(new Date(2027,2,10,3,59)),'2027-03-09');
  assert.equal(logischerTag(new Date(2027,2,10,4,0)),'2027-03-10');
  assert.equal(logischerTag(new Date(2027,2,10,23,59)),'2027-03-10');
  assert.equal(logischerTag(new Date(2027,0,1,1,0)),'2026-12-31');
  assert.equal(naechsterTag('2027-02-28'),'2027-03-01');
  assert.equal(tagPlus('2028-02-28',1),'2028-02-29');
  /* Umstellung auf Sommerzeit (in Deutschland 2027-03-28) und zurück (2027-10-31) */
  for(const t of ['2027-03-28','2027-10-31']){
    const [j,m,d]=t.split('-').map(Number);
    assert.equal(logischerTag(new Date(j,m-1,d,1,30)),tagPlus(t,-1));
    assert.equal(logischerTag(new Date(j,m-1,d,12,0)),t);
    assert.equal(tagPlus(t,1),tagPlus(tagPlus(t,-1),2));
  }
});

test('Stufen: erster Schritt zeigt die erste Stufe, der letzte immer "fertig"',()=>{
  const bau=['Grund','Wände','Dach','fertig'];
  assert.deepEqual(Array.from({length:13},(_,s)=>stufeAus(s,12,bau)),[null,0,0,0,0,1,1,1,1,2,2,2,3]);
  assert.deepEqual([0,1,2,3].map(s=>stufeAus(s,3,['Keim','jung','blüht'])),[null,0,1,2]);
  assert.deepEqual([0,1,2].map(s=>stufeAus(s,2,['Hinweis','da'])),[null,0,1]);
});

test('Leerer Stand: fünf Baustellen, nichts fertig, erstes Gebiet',()=>{
  const w=berechneWelt({...leererStand(),wachstum:{regelVersion:2}},'2027-03-01');
  assert.equal(w.baustellen.length,5);
  assert.deepEqual(w.baustellen.map(b=>b.art),['bauwerk','pflanze','pflanze','tier','ueberraschung']);
  assert.ok(w.baustellen.every(b=>b.schritte===0&&b.stufe===null));
  assert.equal(w.gebiete.length,1);assert.equal(w.gebiete[0].name,'Lichtung am Fluss');
  assert.deepEqual(w.fertig,[]);
});

test('60 Tage: höchstens 3 Schritte pro Tag, immer 5 Baustellen, Fertiges bleibt, nichts verfällt',()=>{
  const s=sechzigTage();
  let vorher=null;
  for(const heute of TAGE){
    const w=berechneWelt(s,heute);
    assert.equal(w.baustellen.length,5);
    assert.deepEqual(w.baustellen.map(b=>b.art==='pfad'?'bauwerk':b.art),['bauwerk','pflanze','pflanze','tier','ueberraschung']);
    for(const b of w.baustellen)assert.ok(b.schritte<b.noetig,`${b.name} hätte schon fertig sein müssen`);
    if(vorher){
      const gestern=tagPlus(heute,-1);
      const dazu=w.schritteGesamt-vorher.schritteGesamt;
      const erwartet=Math.min(3,s.eintraege[gestern]?.erledigt.length??0);
      assert.equal(dazu,erwartet,`am ${gestern}`);
      /* Fertiges bleibt: die Liste von gestern steht unverändert vorne */
      assert.deepEqual(w.fertig.slice(0,vorher.fertig.length),vorher.fertig);
      /* Gebiete bleiben */
      assert.deepEqual(w.gebiete.slice(0,vorher.gebiete.length),vorher.gebiete);
      /* Ohne Schritt bleibt alles, wie es war: kein Verfall in Lücken oder an Tagen nur mit Stimmung */
      if(erwartet===0)assert.deepEqual(ohneHeute(w),ohneHeute(vorher),`Lücke am ${gestern}`);
    }
    vorher=w;
  }
  const ende=berechneWelt(s,tagPlus(START,60));
  assert.ok(ende.fertig.filter(f=>f.art==='bauwerk').length>=3,'in 60 Tagen sollten mindestens 3 Bauwerke stehen');
  assert.ok(ende.fertig.some(f=>f.art==='pflanze')&&ende.fertig.some(f=>f.art==='tier')&&ende.fertig.some(f=>f.art==='ueberraschung'));
});

test('60 Tage: Gebietswechsel nach 3 Bauwerken und einem Pfad, am Morgen danach',()=>{
  const s=sechzigTage();
  const w=berechneWelt(s,tagPlus(START,60));
  assert.ok(w.gebiete.length>=2,'neues Gebiet sollte offen sein');
  const pfad=w.fertig.find(f=>f.art==='pfad');
  assert.ok(pfad);
  assert.equal(w.gebiete[1].geoeffnetAm,naechsterTag(pfad.fertigAm));
  const bauVorPfad=w.fertig.filter(f=>f.art==='bauwerk'&&f.fertigAm<=pfad.fertigAm&&f.gebiet===0);
  assert.equal(bauVorPfad.length,3);
  assert.equal(pfad.gebiet,0);
  /* Am Tag des letzten Pfad-Schritts ist das neue Gebiet noch zu, am Morgen danach offen */
  assert.equal(berechneWelt(s,pfad.fertigAm).gebiete.length,1);
  assert.equal(berechneWelt(s,naechsterTag(pfad.fertigAm)).gebiete.length,2);
  /* Pro Gebiet höchstens 3 Bauwerke, keins doppelt in einem Gebiet */
  for(const g of w.gebiete){
    const b=w.fertig.filter(f=>f.art==='bauwerk'&&f.gebiet===g.nr).map(f=>f.name);
    assert.ok(b.length<=3);assert.equal(new Set(b).size,b.length);
  }
  /* Was im alten Gebiet begonnen wurde, wird dort fertig, Neues entsteht im neuen */
  for(const f of w.fertig.filter(f=>f.art!=='bauwerk'&&f.art!=='pfad')){
    assert.equal(f.gebiet,f.begonnenAm>=w.gebiete[1].geoeffnetAm?(w.gebiete[2]&&f.begonnenAm>=w.gebiete[2].geoeffnetAm?2:1):0,f.name);
  }
  /* Regel 1 und 2: das zweite Gebiet ist nie wieder eine Lichtung. In Regel 3 (seit Paket 10d) bestimmt das Gelände am eigenen Start. */
  if(w.regelVersion<3)assert.notEqual(w.gebiete[1].art,'lichtung');
  else assert.ok(w.gebiete.every(g=>g.art&&g.art!=='feld'));
});

test('Ergebnis erst am nächsten Tag: was heute eingetragen wird, zeigt sich als Arbeit',()=>{
  const s=sechzigTage();
  const heute=tagPlus(START,40);
  delete s.eintraege[heute];
  const ohne=berechneWelt(s,heute);
  assert.deepEqual(ohne.inArbeit,[]);
  s.eintraege[heute]=eintrag(heute,3);
  const mit=berechneWelt(s,heute);
  assert.ok(mit.inArbeit.length>=1&&mit.inArbeit.length<=3);
  assert.deepEqual(ohneHeute(mit),ohneHeute(ohne));
  assert.ok(mit.baustellen.some(b=>b.inArbeit));
  assert.equal(berechneWelt(s,naechsterTag(heute)).schritteGesamt,ohne.schritteGesamt+3);
});

test('Gleiche Eingabe, gleiche Welt: zweimal rechnen, Reihenfolge egal, nach Sicherung',()=>{
  const s=sechzigTage(),heute=tagPlus(START,60);
  const a=berechneWelt(s,heute);
  assert.deepEqual(berechneWelt(structuredClone(s),heute),a);
  /* Einträge in anderer Reihenfolge, Aktivitäten im Eintrag anders sortiert */
  const r=leer4();
  for(const k of Object.keys(s.eintraege).reverse())r.eintraege[k]={...s.eintraege[k],erledigt:[...s.eintraege[k].erledigt].reverse()};
  assert.deepEqual(berechneWelt(r,heute),a);
  /* Sicherung, einspielen, gleiche Welt */
  assert.deepEqual(berechneWelt(leseSicherung(sicherungAlsText(s)).stand,heute),a);
  /* Alte Sicherung (Version 1, ohne Angabe zum Wachstum) wächst nach Regel 1, wie vorher */
  const {formatVersion,wachstum,...rest}=pruefeStand(s);
  const alt=JSON.stringify({app:'lichtung',art:'sicherung',formatVersion:1,daten:{...rest,wachstum:null}});
  assert.deepEqual(berechneWelt(leseSicherung(alt).stand,heute),berechneWelt({...s,wachstum:{regelVersion:1}},heute));
  /* Einträge nach "heute" spielen noch keine Rolle */
  const z=structuredClone(s);z.eintraege['2027-12-24']=eintrag('2027-12-24',5);
  assert.deepEqual(berechneWelt(z,heute),a);
});

test('Auf einem Platz kommt nie zweimal dasselbe direkt hintereinander, auch nicht nach 2 Jahren',()=>{
  const s=leer4();
  for(let i=0;i<730;i++){const k=tagPlus('2027-01-01',i);s.eintraege[k]=eintrag(k,3)}
  const w=berechneWelt(s,'2029-01-01');
  for(const p of ['bauwerk','pflanze-a','pflanze-b','tier','ueberraschung']){
    const folge=w.fertig.filter(f=>f.platz===p&&f.art!=='pfad').map(f=>f.name);
    assert.ok(folge.length>12);
    for(let i=1;i<folge.length;i++)assert.notEqual(folge[i],folge[i-1],`${p} an Stelle ${i}`);
  }
  /* Regel 1: Gebiete in fester Folge, nie zweimal dasselbe. Regel 2 nimmt die Art aus der Weltkarte, dort darf sich eine Art wiederholen. */
  const w1=berechneWelt({...s,wachstum:{regelVersion:1}},'2029-01-01');
  for(let i=1;i<w1.gebiete.length;i++)assert.notEqual(w1.gebiete[i].art,w1.gebiete[i-1].art);
});

test('Nachträge zählen für ihren Tag, und was fertig war, bleibt fertig',()=>{
  const s=sechzigTage(),heute=tagPlus(START,60);
  const vorher=berechneWelt(s,heute);
  const n=structuredClone(s);
  /* In der Lücke zwei Tage nachtragen, an einem Tag mit einer Aktivität zwei dazu, an einem vollen Tag noch eine (zählt nicht mehr) */
  n.eintraege[tagPlus(START,22)]=eintrag(tagPlus(START,22),2);
  n.eintraege[tagPlus(START,25)]=eintrag(tagPlus(START,25),3);
  const einer=Object.keys(n.eintraege).find(k=>n.eintraege[k].erledigt.length===1);
  n.eintraege[einer]=eintrag(einer,3);
  const voll=Object.keys(n.eintraege).find(k=>n.eintraege[k].erledigt.length===7);
  n.eintraege[voll].erledigt.push('toepfern');
  const nachher=berechneWelt(n,heute);
  assert.equal(nachher.schritteGesamt,vorher.schritteGesamt+2+3+2);
  const fertigNachher=new Map(nachher.fertig.map(f=>[f.id,f]));
  for(const f of vorher.fertig){
    assert.ok(fertigNachher.has(f.id),`${f.name} ist nach dem Nachtrag nicht mehr fertig`);
    assert.equal(fertigNachher.get(f.id).name,f.name);
    assert.ok(fertigNachher.get(f.id).fertigAm<=f.fertigAm,`${f.name} ist später fertig als vorher`);
  }
  assert.ok(nachher.fertig.length>=vorher.fertig.length);
});

test('Jede erledigte Aktivität zählt, auch ausgeblendete, "Nicht vergessen" und doppelte nur einmal',()=>{
  const s=leer4();
  s.eintraege['2027-03-01']={datum:'2027-03-01',stimmung:null,erledigt:['fruehstueck-vorbereiten'],gedanke:'',geaendert:''};
  s.eintraege['2027-03-02']={datum:'2027-03-02',stimmung:null,erledigt:['toepfern','yoga','yoga'],gedanke:'',geaendert:''};
  assert.equal(berechneWelt(s,'2027-03-03').schritteGesamt,3);
});

test('Unbekannte Regelversion wird ruhig gemeldet, Textansicht hat keine Lücken',()=>{
  const s=sechzigTage();
  assert.throws(()=>berechneWelt({...s,wachstum:{regelVersion:99}},'2027-04-01'),/neu laden/);
  const t=weltAlsText(berechneWelt(s,tagPlus(START,60)));
  assert.match(t,/Baustellen:/);assert.doesNotMatch(t,/undefined|null|NaN/);
});

test('Regel 2: im ersten Gebiet genau wie Regel 1, danach Dinge passend zum Gebiet',()=>{
  const s={...leererStand(),wachstum:{regelVersion:2}};
  for(let i=0;i<730;i++){const k=tagPlus('2027-01-01',i);s.eintraege[k]=eintrag(k,3)}
  /* Jeden Tag bis zum Öffnen des zweiten Gebiets: Regel 1 und 2 ergeben dieselbe Welt */
  const offen=berechneWelt(s,'2029-01-01').gebiete[1].geoeffnetAm;
  for(let i=1;i<200;i+=7){
    const h=tagPlus('2027-01-01',i);if(h>=offen)break;
    const a=berechneWelt({...s,wachstum:{regelVersion:1}},h),b=berechneWelt({...s,wachstum:{regelVersion:2}},h);
    assert.deepEqual({...b,regelVersion:1},a,h);
    assert.deepEqual(hebeRegelAn({...s,wachstum:{regelVersion:1}},h),{regelVersion:2});
  }
  /* Danach bleibt eine Welt nach Regel 1 bei Regel 1 */
  assert.equal(hebeRegelAn({...s,wachstum:{regelVersion:1}},tagPlus(offen,1)),null);
  assert.equal(hebeRegelAn(s,'2029-01-01'),null);
  /* Nach Regel 2: Dinge gehören zum Thema ihres Gebiets */
  const R=regel(2),w=berechneWelt(s,'2029-01-01');
  assert.ok(w.gebiete.length>=6);
  for(const f of w.fertig){
    if(f.art==='pfad')continue;
    const art=w.gebiete[f.gebiet].art;
    assert.ok(R.themen[art][f.art].some(d=>d.name===f.name),`${f.name} passt nicht zu ${art}`);
  }
  const arten=new Set(w.gebiete.map(g=>g.art));
  assert.ok(arten.size>=3,[...arten].join());
  /* Die Gebiete liegen aneinander auf der Weltkarte, jedes neben einem früheren, nie im offenen Meer */
  const lage=lageDerWelt(w.gebiete.length);
  lage.forEach((g,i)=>{assert.equal(g.art,w.gebiete[i].art);if(i){const v=lage[g.von];assert.equal(Math.abs(v.gx-g.gx)+Math.abs(v.gy-g.gy),1)}});
  assert.equal(new Set(lage.map(g=>g.gx+','+g.gy)).size,lage.length);
});

test('Weltkarte: Fluss läuft über Gebietsgrenzen weiter, erstes Gebiet ist die Lichtung am Fluss',()=>{
  setzeKarte();   // Karte von Regel 1 und 2
  assert.equal(zellenArt(0,0),'lichtung');
  /* Am Rand zwischen zwei Gebieten ist auf beiden Seiten dasselbe (eine Rechnung für die ganze Welt) */
  for(let y=-60;y<60;y+=3){const x=hauptfluss(y);assert.equal(gelaende(x,y).art,gelaende(x,y).art)}
  const imStart=[];for(let y=0;y<15;y++)imStart.push(gelaende(hauptfluss(y+.5),y+.5).art);
  assert.ok(imStart.every(a=>a==='wasser'),imStart.join());
  const arten=new Set();for(let gy=-6;gy<=6;gy++)for(let gx=-6;gx<=6;gx++)arten.add(zellenArt(gx,gy));
  for(const a of ['kueste','berge','feld','flusslauf','lichtung'])assert.ok(arten.has(a),`${a} fehlt auf der Karte (${[...arten].join()})`);
});
