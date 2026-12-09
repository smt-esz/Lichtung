/* Logik-Tests für Paket 17: Kein Meerestier liegt an Land. Ein Meerestier ist eines, das nur schwimmt (Art wasser oder tief)
   oder in WASSERTIER steht. Geprüft für alle Stufen: Spuren dürfen am Strand liegen (Ringe im Sand), der Unterschlupf von
   Schwimmern steht im Wasser, die scheue Figur zeigt sich im Wasser, und wer bleibt, wohnt und schwimmt im Wasser.
   Aufruf: node --test tests/meerestiere.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mulberry32} from '../src/growth/zufall.js';
import {setzeKarte,zellenArt,lageDerWelt,waehleStart,KB,KH} from '../src/growth/weltkarte.js';
import {planeGebiet,stelleDinge,wegZwischen} from '../src/canvas/plaetze.js';
import {baueRaster,bahnFuer,tierOrt,heimPlatz,heimZiel,tierStelle,schwimmtNur,meerestier,BODEN} from '../src/canvas/bewegung.js';
import {regel} from '../src/growth/katalog.js';

const nummer=id=>+id.slice(id.lastIndexOf('-')+1),KACHEL=32;
const NASS=new Set([BODEN.FLACH,BODEN.MEER]),SCHWIMMBAR=new Set([...NASS,BODEN.BRUECKE]);   // unter einer Brücke ist Wasser

export function welt(merkmale,saat,n=8){
  setzeKarte({start:waehleStart(mulberry32(saat)),felder:false,merkmale});
  const alle=lageDerWelt(n+1),lage=alle.slice(0,n),verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[alle[n].von],alle[n]]];
  const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
  const plaene=lage.map(g=>planeGebiet(g,{sichtbar,wege:verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b)),regel3:true,feldNoetig:[false,false,false]}));
  const meer=[];for(const g of lage)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=g.gx+dx,y=g.gy+dy;
    if(!offen.has(`${x},${y}`)&&zellenArt(x,y)==null&&!meer.some(m=>m.gx===x&&m.gy===y))meer.push({gx:x,gy:y})}
  const R=baueRaster([...lage.map((g,i)=>({g,plan:plaene[i]})),...meer.map(g=>({g,meer:true}))]);
  return {lage,plaene,R};
}

/* Prüft alle Meerestiere einer Welt auf den Stufen 1 bis 3. Ergebnis: Liste der Fehler und Zahl der Prüfungen */
export function pruefe(welt0,merkmale,saat){
  const W=welt(merkmale,saat),R0=regel(1,welt0),fehler=[];let n=0;
  W.lage.forEach((g,gi)=>{const T=R0.themen?.[g.art];if(!T)return;const plan=W.plaene[gi];
    const d=T.tier.map((x,j)=>({id:`tier-${j}`,platz:'tier',art:'tier',name:x.name})),L=stelleDinge(plan,d,nummer);
    for(const x of d){if(!meerestier(x.name))continue;n++;
      const p=L.get(x.id),h=heimPlatz(plan,{x:p.x,y:p.y},x.name,[]);
      const kl=q=>W.R.klasse(Math.floor(q.x/KACHEL),Math.floor(q.y/KACHEL));
      const wo=`${x.name} in ${g.art} (Gebiet ${g.nr})`;
      /* Stufe 1: Unterschlupf. Wer nur schwimmt, wohnt im Wasser (die Meeresschildkröte darf ihr Nest in den Sand legen) */
      const heim=tierStelle(W.R,plan,x.name,1,h);
      if(schwimmtNur(x.name)&&!NASS.has(kl(heim))&&!heimZiel(x.name).includes(kl(heim)))fehler.push(`${wo}: Unterschlupf an Land`);
      /* Stufe 2: scheu, im Wasser */
      if(!NASS.has(kl(tierStelle(W.R,plan,x.name,2,h))))fehler.push(`${wo}: scheu an Land`);
      /* Stufe 3: bleibt. Zuhause im Wasser, und jeder Ort über den Tag auch */
      const b=bahnFuer(W.R,x.name,{x:heim.x,y:heim.y},nummer(x.id)*131+gi*7+3);
      if(!b){fehler.push(`${wo}: keine Bahn`);continue}
      if(schwimmtNur(x.name)){
        if(!NASS.has(W.R.klasse(...b.haus)))fehler.push(`${wo}: Zuhause an Land`);
        for(let s=1784e6;s<1784e6+86400;s+=60){const o=tierOrt(W.R,b,s);if(o.schlaeft)continue;
          if(!SCHWIMMBAR.has(W.R.klasse(Math.floor(o.x/KACHEL),Math.floor(o.y/KACHEL)))){fehler.push(`${wo}: schwimmt an Land`);break}}
      }
    }});
  setzeKarte();
  return {fehler,n};
}

for(const [w,saat] of [['meer',1700],['urzeit',1800],['fantasy',1900]])
test(`${w}: kein Meerestier an Land, auf keiner Stufe`,()=>{
  const alle=[];let n=0;
  for(let i=0;i<8;i++){const r=pruefe(w,w,saat+i);alle.push(...r.fehler);n+=r.n}
  console.log(`${w}: ${n} Meerestiere geprüft, ${alle.length} Fehler`);
  assert.ok(n>=5,`nur ${n} Meerestiere`);
  assert.deepEqual([...new Set(alle)].slice(0,8),[],`${alle.length} Fehler`);
});
