/* Tests für die neuen Landschaften der Standardwelt (v161): Vulkan, Heide, Alter Wald, Canyon.
   Aufruf: node --test tests/landschaften.test.mjs
   Was schon offen war, bleibt Zeichen für Zeichen gleich. Neue Gebiete dürfen neue Landschaften sein. Das Meer ändert sich nie. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leererStand,pruefeWachstum} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,bauwerkeImGebiet,hebeRegelAn,karteVon,umzug,wachstumFuerWelt} from '../src/growth/welt.js';
import {regel} from '../src/growth/katalog.js';
import {ORT,ortVon} from '../src/growth/orte.js';
import {planeGebiet} from '../src/canvas/plaetze.js';
import {setzeKarte,waehleStart,lageDerWelt,gelaende,rohHoehe,kraterVon,quellenVon,KB,KH} from '../src/growth/weltkarte.js';
import {mulberry32} from '../src/growth/zufall.js';
import {munter,AUSBRUCH} from '../src/canvas/landwirkung.js';
import {LAND_BAUWERK} from '../src/sprites/landbauten.js';
import {grafikVon} from '../src/sprites/zeichner.js';
import {REIHE,HERBSTZIEL,LAUB_ZAHLEN} from '../src/sprites/krone.js';
import {LAND_NATUR} from '../src/sprites/landnatur.js';

const NEU=['feuerberg','heide','altwald','canyon'],HEUTE='2026-12-09';
const STARTS=Array.from({length:20},(_,i)=>waehleStart(mulberry32(4000+i)));
const ohne=start=>({start,felder:false}),mit=(start,alt)=>({start,felder:false,lande:true,alt});
/* Alles, woraus ein Gebiet gezeichnet wird, auf einem Raster von einer halben Kachel, mit einem Rand von zwei Kacheln */
const abdruck=g=>{const l=[];for(let y=-2;y<KH+2;y+=.5)for(let x=-2;x<KB+2;x+=.5){const a=gelaende(g.gx*KB+x,g.gy*KH+y);l.push(`${a.art}${a.merkmal??''}${a.tiefe??''}|${rohHoehe(g.gx*KB+x,g.gy*KH+y)}`)}return l.join()};

test('Offene Gebiete bleiben gleich: Lage, Art, Gelände und Höhe',()=>{
  for(const start of STARTS.slice(0,8))for(const alt of [1,3,6]){
    setzeKarte(ohne(start));const vor=lageDerWelt(alt).map(g=>[g.gx,g.gy,g.art,g.name,abdruck(g)]);
    setzeKarte(mit(start,alt));const nach=lageDerWelt(alt).map(g=>[g.gx,g.gy,g.art,g.name,abdruck(g)]);
    for(let i=0;i<alt;i++)assert.ok(vor[i].join()===nach[i].join(),`Start ${start.x},${start.y}, Gebiet ${i} von ${alt} hat sich geändert`)}
});

test('Neue Landschaften kommen vor, jede der vier, und alle Gebiete liegen, wo sie vorher lagen',()=>{
  const zahl={};let n=0;
  for(const start of STARTS){setzeKarte(ohne(start));const a=lageDerWelt(14);setzeKarte(mit(start,1));const b=lageDerWelt(14);
    b.forEach((g,i)=>{assert.deepEqual([g.gx,g.gy],[a[i].gx,a[i].gy]);if(i){n++;zahl[g.art]=(zahl[g.art]??0)+1}})}
  const neu=NEU.reduce((s,k)=>s+(zahl[k]??0),0);
  for(const k of NEU)assert.ok(zahl[k]>=4,`${k}: ${zahl[k]}`);
  assert.ok(neu/n>.25&&neu/n<.65,`Anteil ${neu/n}`);
});

test('Das Meer ändert sich nie, ein Vulkan hat Krater und zwei warme Quellen',()=>{
  let berge=0;
  for(const start of STARTS){
    const punkte=[];for(let y=-60;y<60;y+=3)for(let x=-70;x<70;x+=3)punkte.push([x+.5,y+.5]);
    setzeKarte(ohne(start));const a=punkte.map(p=>gelaende(...p).art==='meer');
    setzeKarte(mit(start,1));punkte.forEach((p,i)=>assert.equal(gelaende(...p).art==='meer',a[i]));
    for(const g of lageDerWelt(14))if(g.art==='feuerberg'){berge++;const k=kraterVon(g.gx,g.gy);assert.ok(k);
      assert.equal(gelaende(k.x,k.y).merkmal,'lava');assert.equal(quellenVon(g.gx,g.gy).length,2);
      assert.ok(k.x>g.gx*KB&&k.x<(g.gx+1)*KB&&k.y>g.gy*KH&&k.y<(g.gy+1)*KH)}}
  assert.ok(berge>=4,`${berge} Vulkane`);
});

test('Der Wechsel merkt sich die offenen Gebiete, und nichts Offenes ändert seinen Platz',()=>{
  const s=beispielStand({tage:240,saat:3});s.wachstum={...s.wachstum,regelVersion:5};
  const vor=berechneWelt(s,HEUTE),w=hebeRegelAn(s,HEUTE,mulberry32(1));
  assert.equal(w.regelVersion,6);assert.equal(w.altGebiete,vor.gebiete.length);assert.ok(w.altGebiete>1);
  const t={...s,wachstum:w},nach=berechneWelt(t,HEUTE);
  assert.deepEqual(nach.gebiete,vor.gebiete);assert.deepEqual(nach.fertig,vor.fertig);assert.deepEqual(nach.baustellen,vor.baustellen);
  assert.equal(karteVon(t).alt,vor.gebiete.length);
  assert.equal(hebeRegelAn(t,HEUTE,mulberry32(1)),null);
  /* später: was offen war, ist noch da */
  const spaeter=berechneWelt(t,'2027-06-01');assert.deepEqual(spaeter.gebiete.slice(0,vor.gebiete.length).map(g=>g.name),vor.gebiete.map(g=>g.name));
});

test('altGebiete übersteht Sicherung und Umzug, Unsinn wird abgewiesen',()=>{
  const s=beispielStand({tage:30});s.wachstum={regelVersion:6,start:STARTS[1],altGebiete:4};
  assert.deepEqual(leseSicherung(sicherungAlsText(s)).stand.wachstum,s.wachstum);
  const weg=umzug(s.wachstum,'meer',mulberry32(2));assert.equal(weg.frueher.standard.altGebiete,4);assert.equal(weg.altGebiete,undefined);
  assert.equal(pruefeWachstum(weg).frueher.standard.altGebiete,4);
  assert.equal(umzug(weg,'standard',mulberry32(3)).altGebiete,4);
  for(const n of [0,-1,1.5,'3',1e9])assert.throws(()=>pruefeWachstum({regelVersion:6,start:STARTS[1],altGebiete:n}));
  assert.equal(leererStand().wachstum.altGebiete,undefined);
});

test('Jede neue Sache hat eine Grafik, jedes neue Haus einen Ort',()=>{
  const R=regel(6);
  for(const k of NEU){const t=R.themen[k];
    for(const b of t.bauwerk){assert.ok(ORT[b.name],`${b.name}: Ort`);assert.ok(LAND_BAUWERK[b.name],`${b.name}: Grafik`)}
    for(const art of Object.keys(LAND_NATUR))for(const d of t[art])assert.ok(grafikVon(art,d.name??d),`${d.name??d}: Grafik`)}
});

test('Der Vulkan ist fast immer ruhig und ab und zu kurz munter',()=>{
  for(const nr of [1,5,9]){let an=0,runden=0,vor=0;for(let z=0;z<AUSBRUCH.alle*10;z++){const m=munter(z,nr);assert.ok(m>=0&&m<=1);if(m>0){an++;if(!vor)runden++}vor=m>0}
    assert.ok(an/(AUSBRUCH.alle*10)<.13,`${an}`);assert.ok(runden>=9&&runden<=11,`${runden}`)}
});

test('Alter Wald: Kronen grün, jede mit eigenem Herbstziel, keine Farbe doppelt vergeben',()=>{
  const alle=Object.entries(REIHE).filter(([k])=>!k.startsWith('herbst')).flatMap(([,l])=>l);
  for(const k of ['altrot','altorange','altgold'])for(const c of REIHE[k]){const n=parseInt(c.slice(1),16),[r,g,b]=[n>>16,n>>8&255,n&255];
    assert.ok(g>r&&g>b+4,`${k} ${c} ist nicht grün`);assert.equal(alle.filter(x=>x===c).length,1,c);assert.ok(LAUB_ZAHLEN.has(n));
    const z=HERBSTZIEL.get(n);assert.ok(z&&z[0]>z[2],`${c} hat keine Herbstfarbe`)}
});

test('Am Vulkan steht kein Bauwerk auf der Lava, auch nicht in der Urzeit (v166)',()=>{
  for(const welt of ['standard','urzeit']){let n=0;
    for(const start of STARTS.slice(0,14)){const st={eintraege:{},wachstum:wachstumFuerWelt({start},welt)};berechneWelt(st,HEUTE);
      const L=lageDerWelt(14),offen=new Set(L.map(g=>g.gx+','+g.gy));
      for(const g of L){if(g.art!=='feuerberg'&&g.art!=='vulkan')continue;
        const namen=bauwerkeImGebiet(st.wachstum.regelVersion,g.nr,welt);
        const plan=planeGebiet(g,{sichtbar:(x,y)=>offen.has(x+','+y),wege:[],regel3:true,feldNoetig:namen.map(()=>false),orte:namen.map(ortVon),namen});
        plan.bauplaetze.forEach(([tx,ty],i)=>{n++;
          for(let y=-2;y<=1.6;y+=.2)for(let x=-1;x<=2;x+=.2)
            assert.notEqual(gelaende(g.gx*KB+tx+x,g.gy*KH+ty+y).merkmal,'lava',`${namen[i]} auf Lava (${welt}, Start ${start.x},${start.y}, Gebiet ${g.nr})`)})}}
    assert.ok(n>=20,`${welt}: ${n} Bauwerke geprüft`)}
});
