/* Tests für Regel 3, "Alles wächst" (Paket 10d). Aufruf: node --test tests/regel3.test.mjs
   Eine neue Welt beginnt an einer eigenen Stelle auf kahler Wiese, das Gelände hat keine Felder, Felder gehören zu Bauwerken,
   Wege entstehen aus dem Wegenetz der Bauwerke. Der Start übersteht eine Sicherung. Welten nach Regel 1 und 2 bleiben, wie sie waren. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leererStand,pruefeStand,FORMAT_VERSION} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,hebeRegelAn,bauwerkeImGebiet,karteVon,ERSATZSTART} from '../src/growth/welt.js';
import {AKTUELLE_REGEL_VERSION,regel} from '../src/growth/katalog.js';
import {setzeKarte,waehleStart,startTaugt,lageDerWelt,zellenArt,gelaende,KB,KH} from '../src/growth/weltkarte.js';
import {mulberry32} from '../src/growth/zufall.js';
import {planeGebiet,wegZwischen,stelleDinge,wegAbstandPx,feldVon,FELD_AN,ABSTAND_KLEIN,ABSTAND_TIER,PLATZIERUNG,PLATZIERUNG_3} from '../src/canvas/plaetze.js';

const tagPlus=(t,n)=>{const d=new Date(t+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const eintrag=(k,n)=>({datum:k,stimmung:2,erledigt:['gitarre','yoga','lesen','radfahren'].slice(0,n),gedanke:'',geaendert:'2027-01-01T08:00:00.000Z'});
const STARTS=Array.from({length:12},(_,i)=>waehleStart(mulberry32(1000+i)));

test('Neue Welten wachsen nach Regel 6 (v161: Regel 5 mit neuen Landschaften. Paket 34: Regel 5 ist Regel 4 mit Quellen, Regel 4 ist Regel 3 mit Orten)',()=>{
  assert.equal(AKTUELLE_REGEL_VERSION,6);
  assert.equal(leererStand().wachstum.regelVersion,6);
  assert.ok(regel(6).lande&&regel(6).quellen&&!regel(5).lande);
  assert.ok(regel(4).startFrei&&regel(4).orte&&!regel(3).orte);
  assert.ok(regel(5).startFrei&&regel(5).orte&&regel(5).quellen&&!regel(4).quellen);
  assert.equal(PLATZIERUNG,1);assert.equal(PLATZIERUNG_3,1);
});

test('Der Start liegt an Land, hat Platz und ist pro Person verschieden',()=>{
  const verschieden=new Set(STARTS.map(s=>`${s.x},${s.y}`));
  assert.ok(verschieden.size>=11,`nur ${verschieden.size} verschiedene Starts`);
  const arten=new Set();
  for(const s of STARTS){
    assert.ok(Number.isInteger(s.x)&&Number.isInteger(s.y));
    assert.ok(startTaugt(s.x,s.y),`${s.x},${s.y}`);
    setzeKarte({start:s,felder:false});
    const art=zellenArt(0,0);assert.ok(art,`Start ${s.x},${s.y} liegt im Meer`);arten.add(art);
    let meer=0;for(let y=0;y<KH;y++)for(let x=0;x<KB;x++)if(gelaende(x+.5,y+.5).art==='meer')meer++;
    assert.ok(meer/(KB*KH)<=.1,`zu viel Meer am Start ${s.x},${s.y}`);
  }
  /* Nicht immer dieselbe Landschaft: es kann auch am Fluss, in den Hügeln oder in den Bergen beginnen */
  assert.ok(arten.size>=3,`nur ${[...arten].join()}`);
  assert.ok(startTaugt(ERSATZSTART.x,ERSATZSTART.y),'Ersatzstart taugt');
});

test('Neue Welt: leer, bis etwas eingetragen ist, das erste Gebiet aus dem Gelände',()=>{
  const s={...leererStand(),wachstum:{regelVersion:3,start:STARTS[0]}};
  const w=berechneWelt(s,'2027-03-01');
  assert.deepEqual(w.fertig,[]);
  assert.ok(w.baustellen.every(b=>b.schritte===0&&b.stufe===null&&!b.inArbeit));
  assert.equal(w.gebiete.length,1);
  setzeKarte({start:STARTS[0],felder:false});
  assert.equal(w.gebiete[0].art,zellenArt(0,0));
  assert.deepEqual(w.start,STARTS[0]);
  /* Der erste Eintrag: heute wird schon gearbeitet (sichtbar), das Ergebnis kommt morgen */
  s.eintraege['2027-03-01']=eintrag('2027-03-01',2);
  const heute=berechneWelt(s,'2027-03-01');
  assert.ok(heute.inArbeit.length>0);assert.deepEqual(heute.fertig,[]);
  const morgen=berechneWelt(s,'2027-03-02');
  assert.ok(morgen.baustellen.some(b=>b.stufe!=null));
});

test('Das Gelände nach Regel 3 hat keine Felder, Regel 1 und 2 behalten ihre',()=>{
  for(const s of STARTS.slice(0,6)){setzeKarte({start:s,felder:false});
    for(const g of lageDerWelt(8))for(let y=0;y<KH;y++)for(let x=0;x<KB;x++)
      assert.notEqual(gelaende(g.gx*KB+x+.5,g.gy*KH+y+.5).art,'feld');
    assert.ok(lageDerWelt(8).every(g=>g.art!=='feld'))}
  setzeKarte();
  let felder=0;for(let gy=-4;gy<=4;gy++)for(let gx=-4;gx<=4;gx++)if(zellenArt(gx,gy)==='feld')felder++;
  assert.ok(felder>0,'Regel 2 hat keine Feldgebiete mehr');
});

test('Welten nach Regel 1 und 2 sind unverändert, auch wenn vorher eine Welt nach Regel 3 berechnet wurde',()=>{
  const s=leererStand();for(let i=0;i<400;i++){const k=tagPlus('2027-01-01',i);s.eintraege[k]=eintrag(k,1+i%3)}
  const r1={...s,wachstum:{regelVersion:1}},r2={...s,wachstum:{regelVersion:2}},r3={...s,wachstum:{regelVersion:3,start:STARTS[1]}};
  const a1=JSON.stringify(berechneWelt(r1,'2028-03-01')),a2=JSON.stringify(berechneWelt(r2,'2028-03-01')),l2=JSON.stringify(lageDerWelt(6));
  const w3=berechneWelt(r3,'2028-03-01');
  assert.ok(w3.gebiete.length>1);
  assert.equal(JSON.stringify(berechneWelt(r1,'2028-03-01')),a1);
  assert.equal(JSON.stringify(berechneWelt(r2,'2028-03-01')),a2);
  assert.equal(JSON.stringify(lageDerWelt(6)),l2);
  /* Regel 2 beginnt weiter auf der Lichtung am Fluss */
  assert.equal(berechneWelt(r2,'2028-03-01').gebiete[0].name,'Lichtung am Fluss');
  /* Regel 3 nimmt die eigenen Listen, auch im ersten Gebiet */
  const R=regel(3);
  for(const f of w3.fertig.filter(f=>f.art==='bauwerk')){const art=w3.gebiete[f.gebiet].art;
    assert.ok(R.themen[art].bauwerk.some(b=>b.name===f.name),`${f.name} passt nicht zu ${art}`)}
});

test('hebeRegelAn: Leere Welten beginnen neu an eigener Stelle, Welten mit Einträgen bleiben',()=>{
  const z=mulberry32(5);
  /* leer nach Regel 2 (z. B. nach dem Onboarding mit einer älteren Version): Regel 3 mit Start */
  const leer2={...leererStand(),wachstum:{regelVersion:2}};
  const n=hebeRegelAn(leer2,'2027-01-01',z);
  assert.equal(n.regelVersion,6);assert.ok(startTaugt(n.start.x,n.start.y));
  /* ohne Zufall nur prüfen, nichts ändern */
  assert.equal(hebeRegelAn(leer2,'2027-01-01'),null);
  /* Die aktuelle Regel ohne Start bekommt einen, mit Start bleibt alles */
  assert.ok(hebeRegelAn(leererStand(),'2027-01-01',z).start);
  assert.equal(hebeRegelAn({...leererStand(),wachstum:{regelVersion:6,start:STARTS[2]}},'2027-01-01',z),null);
  /* Seit Paket 25: eine ältere Regel mit Start wird die aktuelle, der Start bleibt (Beta: die Welt ordnet sich neu, Einträge bleiben) */
  assert.deepEqual(hebeRegelAn({...leererStand(),wachstum:{regelVersion:3,start:STARTS[2]}},'2027-01-01',z),{regelVersion:6,start:STARTS[2]});
  assert.deepEqual(hebeRegelAn({...leererStand(),wachstum:{regelVersion:4,start:STARTS[2]}},'2027-01-01',z),{regelVersion:6,start:STARTS[2]});
  /* mit Einträgen nach Regel 2: bleibt Regel 2 */
  const voll={...leererStand(),wachstum:{regelVersion:2}};voll.eintraege['2026-12-01']=eintrag('2026-12-01',2);
  assert.equal(hebeRegelAn(voll,'2027-01-01',z),null);
  /* Regel 1 im ersten Gebiet: wie bisher auf Regel 2 */
  assert.deepEqual(hebeRegelAn({...voll,wachstum:{regelVersion:1}},'2027-01-01',z),{regelVersion:2});
});

test('Der Start übersteht Sicherung und Einspielen, das Format bleibt 2',()=>{
  const s=beispielStand({tage:40});
  assert.ok(s.wachstum.start,'Beispielwelt hat einen Start');
  const text=sicherungAlsText(s,new Date('2027-01-01T10:00:00Z'));
  assert.equal(JSON.parse(text).formatVersion,2);assert.equal(FORMAT_VERSION,2);
  const zurueck=leseSicherung(text).stand;
  assert.deepEqual(zurueck.wachstum,s.wachstum);
  assert.deepEqual(berechneWelt(zurueck,'2027-01-10'),berechneWelt(s,'2027-01-10'));
  /* Sicherungen ohne Start (ältere) bleiben gültig, ein kaputter Start wird abgewiesen */
  assert.deepEqual(pruefeStand({...s,wachstum:{regelVersion:2}}).wachstum,{regelVersion:2});
  assert.throws(()=>pruefeStand({...s,wachstum:{regelVersion:3,start:{x:1.5,y:2}}}),/Startpunkt/);
  assert.throws(()=>pruefeStand({...s,wachstum:{regelVersion:3,start:{x:'a',y:2}}}),/Startpunkt/);
  /* Gleicher Stand, gleiche Welt. Anderer Start, andere Welt. */
  const anders={...s,wachstum:{regelVersion:3,start:STARTS[3]}};
  assert.notDeepEqual(berechneWelt(anders,'2027-01-10').start,berechneWelt(s,'2027-01-10').start);
  assert.deepEqual(karteVon(s),{start:s.wachstum.start,felder:false,lande:true,alt:1});
  assert.deepEqual(karteVon({...s,wachstum:{...s.wachstum,regelVersion:5}}),{start:s.wachstum.start,felder:false});
});

/* ---------- Platzierung nach Regel 3 ---------- */
const GRUPPEN=['pflanze-a','pflanze-b','tier','ueberraschung'];
const nummer=id=>+id.slice(id.lastIndexOf('-')+1);
function plaeneR3(start,n){
  setzeKarte({start,felder:false});
  const alle=lageDerWelt(n+1),lage=alle.slice(0,n),naechstes=alle[n];
  const verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[naechstes.von],naechstes]];
  const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
  return lage.map(g=>{const wege=verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b));
    const namen=bauwerkeImGebiet(3,g.nr);
    return {g,namen,plan:planeGebiet(g,{sichtbar,wege,regel3:true,feldNoetig:namen.map(x=>!!FELD_AN[x])})}});
}

test('Regel 3: Felder nur an Bauwerken mit Feld, auf freiem Boden, die Dinge halten Abstand zu Wegen und Feldern',()=>{
  const R=regel(3);let soll=0,mitFeld=0,dinge=0;const fehler=[];
  for(const [i,start] of STARTS.slice(0,6).entries())for(const {g,namen,plan} of plaeneR3(start,i%2?6:3)){
    assert.equal(plan.bauplaetze.length,3);assert.equal(plan.netz.length,3);
    namen.forEach((name,k)=>{const bp=plan.bauplaetze[k];
      if(FELD_AN[name]){soll++;if(bp[2])mitFeld++}
      if(!bp[2])return;
      /* Das Feld liegt im Gebiet, auf Land, nicht auf Wasser, nicht auf dem Weg ins Nachbargebiet */
      const f=feldVon(bp);
      for(let y=f.y0;y<f.y0+f.h;y++)for(let x=f.x0;x<f.x0+f.b;x++){
        if(x<0||y<0||x>=KB||y>=KH){fehler.push(`Feld außerhalb ${g.nr}`);continue}
        const k=plan.kacheln[y*KB+x];if(k.arten.has('wasser')||k.arten.has('meer'))fehler.push(`Feld im Wasser ${g.nr}`);
        if(!plan.unterHaus(x+.5,y+.5))fehler.push(`Feld nicht gesperrt ${g.nr}`)}});
    /* Kleine Dinge stehen nicht auf Feldern oder Häusern und halten Abstand zum Wegenetz (auch zum noch nicht gebauten) */
    const T=R.themen[g.art],d=[];
    for(let j=0;j<6;j++)for(const p of GRUPPEN){const art=p.startsWith('pflanze')?'pflanze':p,l=T[art];d.push({id:`${p}-${j}`,platz:p,art,name:l[j%l.length].name})}
    const lage=stelleDinge(plan,d,nummer);
    for(const x of d){const p=lage.get(x.id);if(!p.platz||p.platz.reserve)continue;dinge++;
      const min=x.art==='tier'?ABSTAND_TIER:ABSTAND_KLEIN;
      if(wegAbstandPx(plan,p.x,p.y)<min-1e-9)fehler.push(`${x.name} zu nah am Weg in ${g.nr}`);
      if(plan.unterHaus(Math.floor(p.x/32),Math.floor(p.y/32)))fehler.push(`${x.name} auf Haus oder Feld in ${g.nr}`)}
  }
  console.log(`# Regel 3: ${mitFeld} von ${soll} Bauwerken mit Feld haben ihr Feld, ${dinge} Dinge geprüft`);
  assert.deepEqual(fehler.slice(0,5),[],`${fehler.length} Fehler`);
  assert.ok(dinge>300,`${dinge}`);
  assert.ok(mitFeld/Math.max(1,soll)>=.6,`zu selten ein Feld: ${mitFeld} von ${soll}`);
});

test('Regel 3: Das Wegenetz verbindet jede Tür mit der Mitte des Gebiets',()=>{
  for(const start of STARTS.slice(6,9))for(const {g,plan} of plaeneR3(start,4)){
    const x0=g.gx*KB,y0=g.gy*KH;
    plan.netz.forEach((l,i)=>{const [tx,ty]=plan.bauplaetze[i];
      assert.ok(l.length>=2);
      /* beginnt an der Tür */
      assert.ok(Math.hypot(l[0][0]-(x0+tx+.5),l[0][1]-(y0+ty+1.5))<1,`Netz ${g.nr}/${i} beginnt nicht an der Tür`);
      /* bleibt im Gebiet und geht nicht durchs Meer */
      for(const [x,y] of l){assert.ok(x>=x0&&y>=y0&&x<=x0+KB&&y<=y0+KH);assert.notEqual(gelaende(x,y).art,'meer')}
    });
  }
});

test('Regel 3: Dinge verteilen sich locker',()=>{
  /* Die ersten 12 kleinen Plätze eines Gebiets liegen im Mittel weiter auseinander als bei Regel 2 üblich (mindestens 2 Kacheln zum nächsten) */
  let summe=0,n=0;
  for(const start of STARTS.slice(0,4))for(const {plan} of plaeneR3(start,3)){
    const p=plan.plaetze.slice(0,12);if(p.length<12)continue;
    for(const a of p){summe+=Math.min(...p.filter(b=>b!==a).map(b=>Math.hypot(a.tx-b.tx,a.ty-b.ty)));n++}}
  assert.ok(n>0);
  const mittel=summe/n;console.log(`# Regel 3: mittlerer Abstand zum nächsten kleinen Platz ${mittel.toFixed(2)} Kacheln`);
  assert.ok(mittel>=2,`${mittel}`);
});
