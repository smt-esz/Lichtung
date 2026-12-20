/* Paket 14: die Meereswelt. Eigene Karte (das Wasser überwiegt, Inseln, Riffe, Kelp, Lagunen, Kreide), eigener Katalog,
   eigene Grafiken für jeden Namen, eigene Sätze. Aufruf: node --test tests/meer.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,wachstumFuerWelt,karteVon} from '../src/growth/welt.js';
import {regel,KATALOGE,REGELN,aktuelleRegelVon} from '../src/growth/katalog.js';
import {WELTEN,waehlbareWelten} from '../src/welten.js';
import {mulberry32} from '../src/growth/zufall.js';
import {setzeKarte,zellenArt,lageDerWelt,waehleStart,gelaende,KB} from '../src/growth/weltkarte.js';
import {planeGebiet,stelleDinge,wegZwischen,wegAbstandPx,ABSTAND_KLEIN,ABSTAND_TIER} from '../src/canvas/plaetze.js';
import {MEER} from '../src/sprites/meer.js';
import {SPRECHEN,vorrat,OEFFNEN} from '../src/growth/sprechen.js';

const ARTEN=['bauwerk','pflanze','tier','ueberraschung'],STUFEN={bauwerk:4,pflanze:3,tier:4,ueberraschung:2};
const namenVon=R=>{const s=new Set();for(const t of Object.values(R.themen??{}))for(const k of ARTEN)for(const d of t[k])s.add(d.name);return s};

test('Das Meer ist für alle wählbar und hat eine ruhige Beschreibung',()=>{
  const w=WELTEN.find(x=>x.id==='meer');
  assert.ok(w&&!w.nurWerkstatt);
  assert.equal(w.name,'Das Meer');
  assert.ok(waehlbareWelten(false).some(x=>x.id==='meer'));
});

test('Das Meer wächst aus ihrem eigenen Katalog, auf ihrer Karte und nach denselben Regeln',()=>{
  const s=beispielStand({tage:240,saat:11}),std=berechneWelt(s,'2026-12-09');
  const u={...s,wachstum:wachstumFuerWelt(s.wachstum,'meer')};
  const w=berechneWelt(u,'2026-12-09');
  assert.equal(w.welt,'meer');assert.equal(w.startFrei,true);
  assert.equal(w.schritteGesamt,std.schritteGesamt);
  assert.ok(w.gebiete.length>1);
  const R=regel(aktuelleRegelVon('meer'),'meer'),namen=namenVon(R);namen.add(R.pfad.name);
  for(const d of [...w.fertig,...w.baustellen])assert.ok(namen.has(d.name),`${d.name} gehört zum Meer`);
  const gebietsnamen=new Set(R.gebiete.map(g=>g.name));
  for(const g of w.gebiete)assert.ok(gebietsnamen.has(g.name),g.name);
  assert.deepEqual(berechneWelt(u,'2026-12-09'),w);
  assert.deepEqual(karteVon(u),{start:s.wachstum.start,felder:false,merkmale:'meer',flut:2});
});

test('Meer-Katalog: jede Gebietsart hat ein Thema mit mindestens vier Dingen je Art, keine Doppelten',()=>{
  const R=regel(1,'meer');
  for(const g of REGELN[3].gebiete)assert.ok(R.themen[g.art],g.art);
  for(const g of R.gebiete)assert.ok(R.themen[g.art],`Thema für ${g.art}`);
  for(const [art,t] of Object.entries(R.themen))for(const k of ARTEN){
    const n=t[k].map(d=>d.name);assert.equal(new Set(n).size,n.length,`${art}/${k}`);
    assert.ok(n.length>=4,`${art}/${k} hat mindestens 4`);
  }
});

test('Namen des Meeres kommen in keiner anderen Welt vor, und jeder hat eine eigene Grafik mit allen Stufen',()=>{
  const U=namenVon(regel(1,'meer'));
  const andere=new Set();
  for(const [welt,k] of Object.entries(KATALOGE))if(welt!=='meer')for(const r of Object.values(k)){
    for(const n of namenVon(r))andere.add(n);
    for(const art of ARTEN)for(const d of r[art]??[])andere.add(d.name)}
  assert.deepEqual([...U].filter(n=>andere.has(n)),[]);
  const fehlt=[];
  for(const t of Object.values(regel(1,'meer').themen))for(const art of ARTEN)for(const d of t[art]){
    const g=MEER[art][d.name];
    if(!g)fehlt.push(`${art}:${d.name}`);else assert.equal(g.stufen.length,STUFEN[art],`${art} ${d.name}`);
    if(art==='tier'&&g)assert.equal(typeof g.figur,'function',d.name);
  }
  assert.deepEqual(fehlt,[]);
});

test('Meer-Karte: mehr Wasser als die Standardkarte, Inseln, Lagunen, Riffe, Kelp und Kreideklippen',()=>{
  let gleich=0,n=0;const arten={};
  for(let i=0;i<12;i++){
    const start=waehleStart(mulberry32(500+i)),std=[],me=[];
    setzeKarte({start,felder:false});for(let gy=-5;gy<=5;gy++)for(let gx=-5;gx<=5;gx++)std.push(zellenArt(gx,gy));
    setzeKarte({start,felder:false,merkmale:'meer'});for(let gy=-5;gy<=5;gy++)for(let gx=-5;gx<=5;gx++)me.push(zellenArt(gx,gy));
    std.forEach((a,k)=>{if(a==null&&me[k]==null)return;n++;if(a===me[k])gleich++;arten[me[k]]=(arten[me[k]]??0)+1});
  }
  const anteil=gleich/n;
  console.log(`# Meer-Karte: ${Math.round(anteil*100)} Prozent der Gebiete wie in der Standardwelt`,arten);
  assert.ok(anteil>=.3&&anteil<=.6,`${anteil}`);
  for(const a of ['insel','lagune','riff','kelpwald','berge'])assert.ok(arten[a]>2,`${a} kommt vor`);
  const R=regel(1,'meer');for(const a of Object.keys(arten))if(a!=='null')assert.ok(R.themen[a]&&R.gebiete.some(g=>g.art===a),`Thema und Name für ${a}`);
  /* Wasser überwiegt: in den ersten zwölf Gebieten deutlich mehr Wasser als in der Standardwelt */
  const wasser=merkmale=>{let w=0,z=0;for(let i=0;i<8;i++){setzeKarte({start:waehleStart(mulberry32(500+i)),felder:false,merkmale});
    for(const g of lageDerWelt(12))for(let y=0;y<15;y+=.5)for(let x=0;x<KB;x+=.5){z++;const a=gelaende(g.gx*KB+x,g.gy*15+y).art;if(a==='meer'||a==='wasser')w++}}return w/z};
  const ws=wasser(undefined),wm=wasser('meer');
  console.log(`# Wasser in den ersten Gebieten: Standard ${Math.round(ws*100)}, Meer ${Math.round(wm*100)} Prozent`);
  assert.ok(wm>ws*1.6,`${wm} gegen ${ws}`);
  setzeKarte({start:{x:0,y:0},felder:false,merkmale:'meer'});
  const m={};for(let y=-300;y<300;y+=1.5)for(let x=-300;x<300;x+=1.5){const g=gelaende(x,y);if(g.merkmal)m[g.merkmal]=(m[g.merkmal]??0)+1}
  for(const k of ['insel','riff','kelp','lagune','kreide'])assert.ok(m[k]>20,`${k}: ${m[k]}`);
  setzeKarte();
});

test('Meer-Karte: die Welt bleibt nie im offenen Meer stecken',()=>{
  for(let i=0;i<30;i++){setzeKarte({start:waehleStart(mulberry32(700+i)),felder:false,merkmale:'meer'});
    const l=lageDerWelt(40);assert.equal(l.length,40);for(const g of l)assert.notEqual(g.art,null)}
  setzeKarte();
});

test('Meer-Karte: Plätze halten Abstand zum Weg und stehen nicht im Meer',()=>{
  const R=regel(1,'meer'),GR=['pflanze-a','pflanze-b','tier','ueberraschung'],nummer=id=>+id.slice(id.lastIndexOf('-')+1);
  const fehler=[];let dinge=0;
  for(let i=0;i<8;i++){
    setzeKarte({start:waehleStart(mulberry32(900+i)),felder:false,merkmale:'meer'});
    const alle=lageDerWelt(9),lage=alle.slice(0,8);
    const verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[alle[8].von],alle[8]]];
    const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
    for(const g of lage){
      const plan=planeGebiet(g,{sichtbar,wege:verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b)),regel3:true,feldNoetig:[false,false,false]});
      assert.equal(plan.bauplaetze.length,3,`drei Bauplätze in ${g.art}`);
      const T=R.themen[g.art],d=[];
      for(let j=0;j<5;j++)for(const p of GR){const art=p.startsWith('pflanze')?'pflanze':p,l=T[art];d.push({id:`${p}-${j}`,platz:p,art,name:l[j%l.length].name})}
      const lageD=stelleDinge(plan,d,nummer);
      for(const x of d){const p=lageD.get(x.id);if(!p.platz||p.platz.reserve)continue;dinge++;
        if(wegAbstandPx(plan,p.x,p.y)<(x.art==='tier'?ABSTAND_TIER:ABSTAND_KLEIN)-1e-9)fehler.push(`${x.name} zu nah am Weg (${g.art})`);
        const k=plan.kacheln[Math.floor(p.y/32)*KB+Math.floor(p.x/32)];if(k&&k.art==='meer')fehler.push(`${x.name} im Meer (${g.art})`)}
    }
  }
  setzeKarte();
  assert.deepEqual(fehler.slice(0,5),[],`${fehler.length} Fehler`);
  assert.ok(dinge>300,`${dinge}`);
});

test('Das Meer spricht: eigener Vorrat, Geräusche für alle Tiere, Seemannskiste und Jakobsmuschel lassen sich öffnen',()=>{
  assert.ok(vorrat('meer').length>=40);
  assert.notDeepEqual(vorrat('meer'),vorrat('standard'));
  const tiere=new Set(Object.values(KATALOGE.meer).flatMap(k=>Object.values(k.themen)).flatMap(t=>t.tier.map(d=>d.name)));   // seit Paket 29 aus allen Regeln
  for(const n of Object.keys(SPRECHEN.meer.geraeusche))assert.ok(tiere.has(n),`Geräusch für ${n}, das es gibt`);
  for(const n of ['Seemannskiste','Jakobsmuschel'])assert.ok(OEFFNEN.has(n));
  assert.equal(Object.keys(SPRECHEN.meer.geraeusche).length,tiere.size);
});

/* Seit Paket 17 ist das Meer eingefroren wie Fantasy: Katalog und Landschaft ändern sich nicht mehr, sonst verschiebt sich,
   was in bestehenden Meerwelten schon gewachsen ist. Wer hier etwas ändern will, braucht eine neue Regelversion. */
test('Meer-Katalog ist eingefroren (Regel 1, feste Prüfsumme)', async ()=>{
  const {createHash}=await import('node:crypto');
  assert.equal(createHash('sha256').update(JSON.stringify(KATALOGE.meer[1])).digest('hex').slice(0,16),'3e6f1a989908b6dd');
});
test('Meer-Landschaft ist eingefroren (Gelände und Gebietsarten, feste Prüfsumme)', async ()=>{
  const {createHash}=await import('node:crypto');
  setzeKarte({start:{x:37,y:-11},felder:false,merkmale:'meer'});let s='';
  for(let y=-90;y<90;y+=2)for(let x=-120;x<120;x+=2){const g=gelaende(x+.5,y+.5);s+=g.art+(g.merkmal??'')+'|'}
  for(let gy=-5;gy<=5;gy++)for(let gx=-5;gx<=5;gx++)s+=zellenArt(gx,gy)+',';
  assert.equal(createHash('sha256').update(s).digest('hex').slice(0,16),'2511a5c6f437c04d');
});
