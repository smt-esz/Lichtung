/* Logik-Tests für Paket 16b: Wassertiere im Meer und in der Urzeit wohnen im offenen Wasser und schwimmen nur dort.
   Aufruf: node --test tests/wassertiere.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mulberry32} from '../src/growth/zufall.js';
import {setzeKarte,zellenArt,lageDerWelt,waehleStart,gelaende,KB,KH} from '../src/growth/weltkarte.js';
import {planeGebiet,stelleDinge,wegZwischen,revier,wasserPlatz,WASSERTIER,SCHWIMMT} from '../src/canvas/plaetze.js';
import {regel} from '../src/growth/katalog.js';

const NASS=new Set(['wasser','meer']);
/* Eine Kachel, in der ein Wassertier Platz hätte: ihre Mitte ist Wasser (wie in plaetze.js) */
const kachelNass=(g,tx,ty)=>{for(const a of [.25,.5,.75])for(const b of [.3,.5,.7])if(!NASS.has(gelaende(g.gx*KB+tx+a,g.gy*KH+ty+b).art))return false;return true};
/* Prüft einen Punkt in Kartenpixeln des Gebiets: drumherum (halbe Kachel) nur Wasser */
const nass=(g,x,y)=>{for(const dx of [-4,0,4])for(const dy of [-3,0,3])if(!NASS.has(gelaende(g.gx*KB+(x+dx)/32,g.gy*KH+(y+dy)/32).art))return false;return true};

function pruefeWelt(merkmale,saat){
  const R=regel(1,merkmale),nummer=id=>+id.slice(id.lastIndexOf('-')+1);
  const tiere=[...new Set(Object.values(R.themen).flatMap(t=>t.tier.map(d=>d.name)))].filter(n=>WASSERTIER.has(n));
  const st={im:0,ufer:0,strecke:0,gebiete:0,land:[]};
  for(let i=0;i<6;i++){
    setzeKarte({start:waehleStart(mulberry32(saat+i)),felder:false,merkmale});
    const alle=lageDerWelt(9),lage=alle.slice(0,8);
    const verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[alle[8].von],alle[8]]];
    const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
    for(const g of lage){
      const plan=planeGebiet(g,{sichtbar,wege:verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b)),regel3:true,feldNoetig:[false,false,false]});
      const hier=(R.themen[g.art]?.tier??[]).map(t=>t.name).filter(n=>WASSERTIER.has(n));if(!hier.length)continue;st.gebiete++;
      const d=[];for(let j=0;j<6;j++)d.push({id:`tier-${j}`,platz:'tier',art:'tier',name:hier[(j+i)%hier.length]});
      const lageD=stelleDinge(plan,d,nummer);
      for(const x of d){const p=lageD.get(x.id);if(!p.platz||p.platz.reserve)continue;
        const w=wasserPlatz(plan,p,x.name);
        if(w===p){st.ufer++;
          const gibt=plan.kacheln.some((k,n)=>k.rand>=0&&!plan.unterHaus(n%KB,Math.floor(n/KB))&&kachelNass(g,n%KB,Math.floor(n/KB)));
          if(gibt)st.land.push(`${x.name}: bleibt am Ufer, obwohl das Gebiet Wasser hat (${g.art})`);continue}
        st.im++;
        if(!nass({gx:g.gx,gy:g.gy},w.x,w.y))st.land.push(`${x.name}: Platz nicht im Wasser (${g.art})`);
        const z=revier(plan,w,x.name);
        for(const [zx,zy] of z.slice(1))for(let k=1;k<=10;k++){const px=w.x+(zx-w.x)*k/10,py=w.y+(zy-w.y)*k/10;st.strecke++;
          if(!NASS.has(gelaende(g.gx*KB+px/32,g.gy*KH+py/32).art))st.land.push(`${x.name}: Weg über ${gelaende(g.gx*KB+px/32,g.gy*KH+py/32).art} (${g.art})`)}
      }
    }
  }
  setzeKarte();
  return st;
}

test('Wassertiere sind keine Enten: die Liste kennt nur Namen, die es im Meer oder in der Urzeit gibt',()=>{
  const alle=new Set(['meer','urzeit'].flatMap(w=>Object.values(regel(1,w).themen).flatMap(t=>t.tier.map(d=>d.name))));
  for(const n of WASSERTIER){assert.ok(alle.has(n),n);assert.ok(!SCHWIMMT.has(n),n)}
});
for(const [welt,saat] of [['meer',1300],['urzeit',1400]])test(`${welt}: Wassertiere wohnen im Wasser, wo es im Gebiet welches gibt, und schwimmen nie über Strand oder Land`,()=>{
  const st=pruefeWelt(welt,saat);
  assert.deepEqual(st.land.slice(0,5),[],`${st.land.length} Fehler`);
  console.log(`${welt}: ${st.gebiete} Gebiete mit Wassertieren, ${st.im} im Wasser, ${st.ufer} ohne Wasser in der Nähe, ${st.strecke} Wegpunkte geprüft`);
});
