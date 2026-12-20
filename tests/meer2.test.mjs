/* Tests für Paket 29 (Meer wie Urzeit). Aufruf: node --test tests/meer2.test.mjs
   Ab Regel 4 ist das Meer vor allem Wasser: eine kleine Startinsel, nur etwa jedes dritte Gebiet hat Land.
   Jede Zelle hat eine Gebietsart. Draußen im Meer steht nur, was ins Wasser gehört. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mulberry32} from '../src/growth/zufall.js';
import {setzeKarte,waehleStart,lageDerWelt,zellenArt,gelaende,KB,KH} from '../src/growth/weltkarte.js';
import {planeGebiet,stelleDinge,wegZwischen,VORLIEBE,WASSERTIER} from '../src/canvas/plaetze.js';
import {regel,AKTUELLE_REGEL} from '../src/growth/katalog.js';
import {UNTER_WASSER} from '../src/sprites/meerneu.js';

const STARTS=Array.from({length:12},(_,i)=>waehleStart(mulberry32(700+i)));
const karte=s=>setzeKarte({start:s,felder:false,merkmale:'meer',flut:2});

test('Meer 2: viel Wasser, eine kleine Startinsel, jede Zelle hat eine Art',()=>{
  let w=0,n=0,land0=0,n0=0;
  for(const s of STARTS){karte(s);
    for(let gy=-4;gy<=4;gy++)for(let gx=-4;gx<=4;gx++)assert.ok(zellenArt(gx,gy),`keine Art bei ${gx},${gy}`);
    for(const g of lageDerWelt(12))for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){
      const a=gelaende(g.gx*KB+tx+.5,g.gy*KH+ty+.5).art;n++;if(a==='meer')w++;if(g.nr===0){n0++;if(a!=='meer')land0++}}}
  const wasser=w/n,start=land0/n0;
  assert.ok(wasser>.78&&wasser<.93,`Wasser ${(wasser*100).toFixed(0)} %`);
  assert.ok(start>.25&&start<.45,`Startinsel ${(start*100).toFixed(0)} % des ersten Gebiets`);
});

test('Meer 2 ist die aktuelle Regel der Meereswelt, mit Flut 2',()=>{
  const R=regel(AKTUELLE_REGEL.meer,'meer');
  assert.equal(R.flut,2);assert.equal(R.merkmale,'meer');
  const tiere=new Set(Object.values(R.themen).flatMap(t=>t.tier.map(d=>d.name)));
  for(const n of UNTER_WASSER)if(n!=='Wal')assert.ok(tiere.has(n),n);
});

test('Draußen im Meer steht nur, was ins Wasser gehört',()=>{
  let draussen=0;
  for(const s of STARTS.slice(0,6)){karte(s);
    const alle=lageDerWelt(9),lage=alle.slice(0,8),nx=alle[8];
    const verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[nx.von],nx]];
    const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
    for(const g of lage){const wege=verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b));
      const plan=planeGebiet(g,{sichtbar,wege,regel3:true,feldNoetig:[false,false,false],geschenk:g.nr===0,orte:['tal','tal','tal',...(g.nr===0?['tal']:[])]});
      const namen=['Kokospalme','Einsiedlerkrebs','Seetang','Delfin','Bimsstein','Treibholz','Silbermöwe','Buckelwal'];
      const dinge=Array.from({length:60},(_,i)=>{const name=namen[i%namen.length];return {id:`d${i}`,name,art:['Kokospalme','Seetang'].includes(name)?'pflanze':['Bimsstein','Treibholz'].includes(name)?'ueberraschung':'tier',platz:'x'}});
      const lageD=stelleDinge(plan,dinge,id=>+id.slice(1));
      for(const d of dinge){const p=lageD.get(d.id);if(!p.imMeer)continue;draussen++;
        assert.ok(VORLIEBE[d.name]==='wasser'||WASSERTIER.has(d.name),`${d.name} draußen im Meer`)}}}
  assert.ok(draussen>50,`nur ${draussen} Dinge draußen im Meer`);
});
