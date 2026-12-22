/* Tests für Paket 37 (Meerwelt: Wege und Gebietsränder). Aufruf: node --test tests/meer37.test.mjs
   Das flache Wasser um eine Insel hört nicht an der Gebietsgrenze auf. Zwischen Inseln liegt kein Steg: der Weg endet am Strand,
   davor liegt ein Ruderboot. Ein Haus im Wasser bekommt einen geraden Steg zum nächsten Land oder gar keinen Weg. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mulberry32} from '../src/growth/zufall.js';
import {setzeKarte,waehleStart,lageDerWelt,zellenArt,gelaende,meerBild,KB,KH} from '../src/growth/weltkarte.js';
import {planeGebiet,wegZwischen,landTeile,wegTeile,bootStellen} from '../src/canvas/plaetze.js';

const STARTS=Array.from({length:10},(_,i)=>waehleStart(mulberry32(900+i)));
const karte=s=>setzeKarte({start:s,felder:false,merkmale:'meer',flut:2});
const meer=(x,y)=>gelaende(x,y).art==='meer';

test('Die Tiefe des Wassers springt nicht an der Gebietsgrenze',()=>{
  let n=0,gross=0;
  for(const s of STARTS){karte(s);
    for(let gx=-3;gx<=3;gx++)for(let gy=-3;gy<=3;gy++){
      /* senkrechte Grenze links der Zelle und waagerechte oben */
      for(let k=0;k<KH;k+=.25){const x=gx*KB,y=gy*KH+k,a=gelaende(x-.02,y),b=gelaende(x+.02,y),A=meerBild(x-.02,y),B=meerBild(x+.02,y);
        if(a.art!=='meer'||b.art!=='meer')continue;n++;if(Math.abs(A.tiefe-B.tiefe)>.03)gross++}
      for(let k=0;k<KB;k+=.25){const x=gx*KB+k,y=gy*KH,a=gelaende(x,y-.02),b=gelaende(x,y+.02),A=meerBild(x,y-.02),B=meerBild(x,y+.02);
        if(a.art!=='meer'||b.art!=='meer')continue;n++;if(Math.abs(A.tiefe-B.tiefe)>.03)gross++}}}
  assert.ok(n>5000,`nur ${n} Proben`);
  assert.equal(gross,0,`${gross} von ${n} Stellen mit Sprung`);
});

test('Der Platz für Weg und Boot reicht höchstens gut eine Kachel ins Meer',()=>{
  let geteilt=0;
  for(const s of STARTS){karte(s);
    const alle=lageDerWelt(13),lage=alle.slice(0,12);
    for(const g of lage.slice(1)){const linie=wegZwischen(lage[g.von],g),teile=landTeile(linie);
      if(teile.length!==1||teile[0].length!==linie.length)geteilt++;
      for(const t of teile){
        /* Jeder Punkt im Meer liegt höchstens gut eine Kachel (entlang der Linie) vom Land entfernt */
        const land=t.map(([x,y])=>!meer(x,y));assert.ok(land.some(Boolean),'ein Teil ganz im Meer');
        for(let i=0;i<t.length;i++){if(land[i])continue;let best=Infinity;
          for(let j=0;j<t.length;j++)if(land[j]){let l=0;for(let k=Math.min(i,j)+1;k<=Math.max(i,j);k++)l+=Math.hypot(t[k][0]-t[k-1][0],t[k][1]-t[k-1][1]);best=Math.min(best,l)}
          assert.ok(best<=1.5,`Steg ${best.toFixed(2)} Kacheln ins Meer`)}}}}
  assert.ok(geteilt>10,`nur ${geteilt} Wege übers Meer gefunden`);
});

test('Ein Haus im Wasser bekommt einen geraden Steg zum Land oder keinen Weg',()=>{
  let steg=0,ohne=0;
  for(const s of STARTS){karte(s);
    const alle=lageDerWelt(13),lage=alle.slice(0,12),nx=alle[12];
    const verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[nx.von],nx]];
    const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
    for(const g of lage){const wege=verb.filter(([a,b])=>a===g||b===g).flatMap(([a,b])=>landTeile(wegZwischen(a,b)));
      const plan=planeGebiet(g,{sichtbar,wege,regel3:true,feldNoetig:[false,false,false],orte:['imwasser','see','ufer']});
      plan.bauplaetze.forEach((bp,i)=>{if(bp[3]?.quer!=null||bp[3]?.v!=null)return;
        const x0=g.gx*KB,y0=g.gy*KH;if(!meer(x0+bp[0]+.5,y0+bp[1]+1.5))return;
        const l=plan.netz[i];if(!l){ohne++;return}
        steg++;
        /* Bis zum ersten Punkt an Land liegt der Weg auf einer Geraden und ist höchstens 5 Kacheln lang */
        const k=l.findIndex(([x,y])=>!meer(x,y));assert.ok(k>0,'Steg erreicht kein Land');
        const [ax,ay]=l[1],[bx,by]=l[k],lang=Math.hypot(bx-ax,by-ay);assert.ok(lang<=5.5,`Steg ${lang.toFixed(1)} Kacheln`);
        for(let j=1;j<=k;j++){const [px,py]=l[j],q=Math.abs((bx-ax)*(ay-py)-(ax-px)*(by-ay))/(lang||1);assert.ok(q<.05,'Steg macht einen Bogen')}})}}
  assert.ok(steg>5,`nur ${steg} Häuser mit Steg`);
  assert.ok(ohne>0,'kein Haus draußen ohne Weg');
});

test('Wege enden am Strand, davor liegt ein Boot im Wasser',()=>{
  let boote=0,enden=0;
  for(const s of STARTS){karte(s);
    const lage=lageDerWelt(12);
    for(const g of lage.slice(1)){const linie=wegZwischen(lage[g.von],g);
      for(const t of wegTeile(linie)){assert.ok(!t.some(([x,y])=>meer(x,y)),'ein Weg liegt im Meer');
        for(const e of [t[0],t.at(-1)])if(Math.min(...[linie[0],linie.at(-1)].map(p=>Math.hypot(p[0]-e[0],p[1]-e[1])))>.2)enden++}
      for(const [x,y] of bootStellen(linie)){boote++;for(const dx of [-.8,0,.8])assert.ok(meer(x+dx,y),'ein Boot liegt an Land')}}}
  assert.ok(boote>10,`nur ${boote} Boote`);assert.ok(boote>=enden*.7,`${boote} Boote für ${enden} Enden`);
});

test('Tiefe, Riff und Kelp ändern sich überall nur allmählich (keine Kante im Wasser)',()=>{
  for(const s of STARTS.slice(0,4)){karte(s);
    for(let y=-40;y<40;y+=.7)for(let x=-40;x<40;x+=.7){const a=meerBild(x,y),b=meerBild(x+.005,y);
      for(const k of ['tiefe','riff','kelp'])assert.ok(Math.abs(a[k]-b[k])<.03,`${k} springt bei ${x.toFixed(1)},${y.toFixed(1)}: ${a[k]} ${b[k]}`)}}
});

test('Inseln werden am Rand ihrer Zelle nicht gerade abgeschnitten',()=>{
  let n=0,ab=0;
  for(const s of STARTS.slice(0,3)){karte(s);
    for(let gx=-6;gx<=6;gx++)for(let gy=-6;gy<=6;gy++)for(let k=0;k<KH;k+=.25){n++;if(!meer(gx*KB+.02,gy*KH+k)!==!meer(gx*KB-.02,gy*KH+k))ab++}}
  assert.ok(ab/n<.002,`${ab} von ${n} Stellen`);
});
