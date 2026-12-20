/* Paket 13: die Urzeit-Welt. Eigene Karte (etwa zwei Drittel wie die Standardkarte), eigener Katalog,
   eigene Grafiken für jeden Namen, eigene Sätze. Aufruf: node --test tests/urzeit.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,wachstumFuerWelt,karteVon} from '../src/growth/welt.js';
import {regel,KATALOGE,REGELN} from '../src/growth/katalog.js';
import {WELTEN,waehlbareWelten} from '../src/welten.js';
import {mulberry32} from '../src/growth/zufall.js';
import {setzeKarte,zellenArt,lageDerWelt,waehleStart,gelaende,KB} from '../src/growth/weltkarte.js';
import {planeGebiet,stelleDinge,wegZwischen,wegAbstandPx,ABSTAND_KLEIN,ABSTAND_TIER} from '../src/canvas/plaetze.js';
import {URZEIT} from '../src/sprites/urzeit.js';
import {SPRECHEN,vorrat,OEFFNEN} from '../src/growth/sprechen.js';

const ARTEN=['bauwerk','pflanze','tier','ueberraschung'],STUFEN={bauwerk:4,pflanze:3,tier:4,ueberraschung:2};
const namenVon=R=>{const s=new Set();for(const t of Object.values(R.themen??{}))for(const k of ARTEN)for(const d of t[k])s.add(d.name);return s};

test('Urzeit ist für alle wählbar und hat eine ruhige Beschreibung',()=>{
  const w=WELTEN.find(x=>x.id==='urzeit');
  assert.ok(w&&!w.nurWerkstatt);
  assert.equal(w.name,'Die Urzeit');
  assert.ok(waehlbareWelten(false).some(x=>x.id==='urzeit'));
});

test('Die Urzeit wächst aus ihrem eigenen Katalog, auf ihrer Karte und nach denselben Regeln',()=>{
  const s=beispielStand({tage:240,saat:11}),std=berechneWelt(s,'2026-12-09');
  const u={...s,wachstum:wachstumFuerWelt(s.wachstum,'urzeit')};
  const w=berechneWelt(u,'2026-12-09');
  assert.equal(w.welt,'urzeit');assert.equal(w.startFrei,true);
  assert.equal(w.schritteGesamt,std.schritteGesamt);
  assert.ok(w.gebiete.length>1);
  const R=regel(1,'urzeit'),namen=namenVon(R);namen.add(R.pfad.name);namen.add(regel(w.regelVersion,'urzeit').pfad.name);
  for(const d of [...w.fertig,...w.baustellen])assert.ok(namen.has(d.name),`${d.name} gehört zur Urzeit`);
  const gebietsnamen=new Set(R.gebiete.map(g=>g.name));
  for(const g of w.gebiete)assert.ok(gebietsnamen.has(g.name),g.name);
  assert.deepEqual(berechneWelt(u,'2026-12-09'),w);
  assert.deepEqual(karteVon(u),{start:s.wachstum.start,felder:false,merkmale:'urzeit'});
});

test('Urzeit-Katalog: jede Gebietsart hat ein Thema mit mindestens vier Dingen je Art, keine Doppelten',()=>{
  const R=regel(1,'urzeit');
  for(const g of REGELN[3].gebiete)assert.ok(R.themen[g.art],g.art);
  for(const g of R.gebiete)assert.ok(R.themen[g.art],`Thema für ${g.art}`);
  for(const [art,t] of Object.entries(R.themen))for(const k of ARTEN){
    const n=t[k].map(d=>d.name);assert.equal(new Set(n).size,n.length,`${art}/${k}`);
    assert.ok(n.length>=4,`${art}/${k} hat mindestens 4`);
  }
});

test('Namen der Urzeit kommen in keiner anderen Welt vor, und jeder hat eine eigene Grafik mit allen Stufen',()=>{
  const U=namenVon(regel(1,'urzeit'));
  const andere=new Set();
  for(const [welt,k] of Object.entries(KATALOGE))if(welt!=='urzeit')for(const r of Object.values(k)){
    for(const n of namenVon(r))andere.add(n);
    for(const art of ARTEN)for(const d of r[art]??[])andere.add(d.name)}
  assert.deepEqual([...U].filter(n=>andere.has(n)),[]);
  const fehlt=[];
  for(const t of Object.values(regel(1,'urzeit').themen))for(const art of ARTEN)for(const d of t[art]){
    const g=URZEIT[art][d.name];
    if(!g)fehlt.push(`${art}:${d.name}`);else assert.equal(g.stufen.length,STUFEN[art],`${art} ${d.name}`);
    if(art==='tier'&&g)assert.equal(typeof g.figur,'function',d.name);
  }
  assert.deepEqual(fehlt,[]);
});

test('Urzeit-Karte: trocken (seit Paket 18), dazu Vulkane, Sumpf, Teergruben und Farnwald',()=>{
  let gleich=0,n=0;const arten={};
  for(let i=0;i<12;i++){
    const start=waehleStart(mulberry32(500+i)),std=[],ur=[];
    setzeKarte({start,felder:false});for(let gy=-5;gy<=5;gy++)for(let gx=-5;gx<=5;gx++)std.push(zellenArt(gx,gy));
    setzeKarte({start,felder:false,merkmale:'urzeit'});for(let gy=-5;gy<=5;gy++)for(let gx=-5;gx<=5;gx++)ur.push(zellenArt(gx,gy));
    std.forEach((a,k)=>{if(a==null&&ur[k]==null)return;n++;if(a===ur[k])gleich++;arten[ur[k]]=(arten[ur[k]]??0)+1});
  }
  const anteil=gleich/n;
  console.log(`# Urzeit-Karte: ${Math.round(anteil*100)} Prozent der Gebiete wie in der Standardwelt`,arten);
  /* Bis Paket 17 galt: etwa zwei Drittel wie die Standardkarte. Seit Paket 18 ist die Urzeit trockener und weicht mehr ab. */
  assert.ok(anteil>=.4&&anteil<=.7,`${anteil}`);
  for(const a of ['vulkan','sumpf','teergrube','farnwald'])assert.ok(arten[a]>5,`${a} kommt vor`);
  const R=regel(1,'urzeit');for(const a of Object.keys(arten))assert.ok(R.themen[a]&&R.gebiete.some(g=>g.art===a),`Thema und Name für ${a}`);
  /* Lava und Teer liegen in der Landschaft */
  setzeKarte({start:{x:0,y:0},felder:false,merkmale:'urzeit'});
  const m={};for(let y=-300;y<300;y+=1.5)for(let x=-300;x<300;x+=1.5){const g=gelaende(x,y);if(g.merkmal)m[g.merkmal]=(m[g.merkmal]??0)+1}
  for(const k of ['lava','teer','sumpf','farn'])assert.ok(m[k]>20,`${k}: ${m[k]}`);
  setzeKarte();
});

test('Urzeit-Karte (Paket 18): an Land etwa halb Sand und Steppe, ein Viertel Farn und Wasser, der Rest Feuerberge und Fels',()=>{
  const z={trocken:0,gruen:0,fels:0};
  for(let i=0;i<12;i++){
    setzeKarte({start:waehleStart(mulberry32(700+i)),felder:false,merkmale:'urzeit'});
    for(const g of lageDerWelt(30))for(let ty=0;ty<15;ty++)for(let tx=0;tx<KB;tx++){
      const G=gelaende(g.gx*KB+tx+.5,g.gy*15+ty+.5),a=G.art,m=G.merkmal;
      if(a==='meer')continue;
      if(m==='farn'||m==='sumpf'||m==='urwald'||a==='wasser'||a==='ufer'||a==='wald')z.gruen++;
      else if(a==='fels'||a==='huegel'&&m!=='steppe')z.fels++;
      else z.trocken++;
    }
  }
  const n=z.trocken+z.gruen+z.fels,p=k=>z[k]/n;
  console.log(`# Urzeit an Land: trocken ${Math.round(p('trocken')*100)}, Farn und Wasser ${Math.round(p('gruen')*100)}, Fels ${Math.round(p('fels')*100)} Prozent`);
  assert.ok(p('trocken')>=.42&&p('trocken')<=.58,`trocken ${p('trocken')}`);
  assert.ok(p('gruen')>=.2&&p('gruen')<=.33,`grün ${p('gruen')}`);
  assert.ok(p('fels')>=.17&&p('fels')<=.3,`Fels ${p('fels')}`);
});

test('Urzeit-Karte: Plätze halten Abstand zum Weg und stehen nicht im Meer',()=>{
  const R=regel(1,'urzeit'),GR=['pflanze-a','pflanze-b','tier','ueberraschung'],nummer=id=>+id.slice(id.lastIndexOf('-')+1);
  const fehler=[];let dinge=0;
  for(let i=0;i<8;i++){
    setzeKarte({start:waehleStart(mulberry32(900+i)),felder:false,merkmale:'urzeit'});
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

test('Urzeit spricht: eigener Vorrat, Geräusche für die Tiere, Bernstein und Riesenmuschel lassen sich öffnen',()=>{
  assert.ok(vorrat('urzeit').length>=40);
  assert.notDeepEqual(vorrat('urzeit'),vorrat('standard'));
  const tiere=new Set(Object.values(regel(1,'urzeit').themen).flatMap(t=>t.tier.map(d=>d.name)));
  for(const n of Object.keys(SPRECHEN.urzeit.geraeusche))assert.ok(tiere.has(n),`Geräusch für ${n}, das es gibt`);
  for(const n of ['Bernstein','Riesenmuschel'])assert.ok(OEFFNEN.has(n));
});

/* Seit Paket 18: echte Namen, und jedes Tier und jede Pflanze der Urzeit hat ein Zeitalter für das Schild */
test('Urzeit (Paket 18): echte Namen, jedes Tier und jede Pflanze mit Zeitalter, keine alten Namen mehr',async()=>{
  const {ZEITALTER}=await import('../src/growth/zeitalter.js');
  const R=regel(1,'urzeit'),tiere=new Set(),pflanzen=new Set();
  for(const t of Object.values(R.themen)){for(const d of t.tier)tiere.add(d.name);for(const d of t.pflanze)pflanzen.add(d.name)}
  for(const n of [...tiere,...pflanzen])assert.ok(ZEITALTER[n],`Zeitalter für ${n}`);
  for(const n of Object.keys(ZEITALTER))assert.ok(tiere.has(n)||pflanzen.has(n),`${n} steht im Katalog`);
  for(const alt of ['Langhals','Dreihorn','Plattenrücken','Großkopf','Lavaechse','Feuerfarn','Aschenblume'])assert.ok(!tiere.has(alt)&&!pflanzen.has(alt),alt);
  for(const n of ['Brachiosaurus','Triceratops','Stegosaurus','Tyrannosaurus','Dimetrodon'])assert.ok(tiere.has(n),n);
});

/* Seit Paket 18 ist die Urzeit eingefroren wie Fantasy und Meer: Katalog und Landschaft ändern sich nicht mehr, sonst verschiebt sich,
   was in bestehenden Urzeitwelten schon gewachsen ist. Wer hier etwas ändern will, braucht eine neue Regelversion. */
test('Urzeit-Katalog ist eingefroren (Regel 1, feste Prüfsumme)', async ()=>{
  const {createHash}=await import('node:crypto');
  assert.equal(createHash('sha256').update(JSON.stringify(KATALOGE.urzeit[1])).digest('hex').slice(0,16),'171bc0626791b43a');
});
test('Urzeit-Landschaft ist eingefroren (Gelände und Gebietsarten, feste Prüfsumme)', async ()=>{
  const {createHash}=await import('node:crypto');
  setzeKarte({start:{x:219,y:3848},felder:false,merkmale:'urzeit'});let s='';
  for(let y=3758;y<3938;y+=2)for(let x=99;x<339;x+=2){const g=gelaende(x+.5,y+.5);s+=g.art+(g.merkmal??'')+'|'}
  for(let gy=-5;gy<=5;gy++)for(let gx=-5;gx<=5;gx++)s+=zellenArt(gx,gy)+',';
  assert.equal(createHash('sha256').update(s).digest('hex').slice(0,16),'bdc44bb4cd01c303');
});
