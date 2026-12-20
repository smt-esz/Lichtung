/* Tests für Paket 26 (Drumherum wächst). Aufruf: node --test tests/drumherum.test.mjs
   Was um ein fertiges Bauwerk entsteht, hängt nur an Name und Tagen seit dem Fertigwerden, und es kommt nur dazu.
   Der Platz dafür steht ab dem Planen fest: keine kleinen Dinge, keine Wege, keine anderen Bauplätze darauf. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GRUPPE,gruppeVon,drumherumVon,brauchtPlatz,tageZwischen} from '../src/growth/drumherum.js';
import {bauwerkeImGebiet,GESCHENK} from '../src/growth/welt.js';
import {regel,AKTUELLE_REGEL} from '../src/growth/katalog.js';
import {setzeKarte,waehleStart,lageDerWelt,zellenArt} from '../src/growth/weltkarte.js';
import {mulberry32} from '../src/growth/zufall.js';
import {planeGebiet,wegZwischen,FELD_AN,feldVon} from '../src/canvas/plaetze.js';
import {ORT,ortVon,ortImGebiet} from '../src/growth/orte.js';
import {KB,KH} from '../src/growth/weltkarte.js';

const TEILE=new Set(['zaun','feldbreit','obstbaum','holzstapel','beet','gatter','boot','netze','faesser','bienenkoerbe']);

test('Gruppen: nur Bauwerke der Standardwelt mit bekanntem Ort',()=>{
  const standard=new Set();for(const t of Object.values(regel(AKTUELLE_REGEL.standard,'standard').themen))for(const b of t.bauwerk)standard.add(b.name);
  standard.add(GESCHENK.standard);
  for(const n of Object.keys(GRUPPE)){assert.ok(ORT[n],`${n} hat keinen Ort`);assert.ok(standard.has(n),`${n} gibt es in der Standardwelt nicht`)}
  for(const w of ['fantasy','urzeit','meer'])assert.equal(gruppeVon(GESCHENK[w]),null);
});

test('Vor dem Fertigwerden nichts, danach kommt nur dazu, nie fällt etwas weg',()=>{
  for(const n of Object.keys(GRUPPE)){
    assert.deepEqual(drumherumVon(n,null),[]);assert.deepEqual(drumherumVon(n,-1),[]);
    let vorher=[];
    for(let t=0;t<=200;t++){const jetzt=drumherumVon(n,t);
      assert.ok(jetzt.length>=vorher.length,`${n}: Tag ${t}`);
      assert.deepEqual(jetzt.slice(0,vorher.length),vorher,`${n}: Tag ${t} ändert, was schon stand`);
      for(const x of jetzt)assert.ok(TEILE.has(x.teil),`${n}: unbekanntes Teil ${x.teil}`);
      vorher=jetzt}
    assert.ok(drumherumVon(n,0).length>=1,`${n}: am ersten Tag nichts`);
  }
  assert.deepEqual(drumherumVon('Laube',300),[]);
  /* Stichproben aus dem Auftrag: Zaun am Hof, Holzstapel an der Hütte, Boot an der Fischerhütte, Feld wird breiter */
  assert.ok(drumherumVon('Scheune',0).some(x=>x.teil==='zaun'));
  assert.ok(drumherumVon('Hütte mit Kamin',0).some(x=>x.teil==='holzstapel'));
  assert.ok(drumherumVon('Fischerhütte',0).some(x=>x.teil==='boot'));
  assert.ok(!drumherumVon('Kornspeicher',69).some(x=>x.teil==='feldbreit'));
  assert.ok(drumherumVon('Kornspeicher',70).some(x=>x.teil==='feldbreit'));
});

test('Tage zwischen zwei Tagen, auch über Monats- und Jahresgrenzen und die Zeitumstellung',()=>{
  assert.equal(tageZwischen('2026-12-19','2026-12-19'),0);
  assert.equal(tageZwischen('2026-12-19','2027-01-02'),14);
  assert.equal(tageZwischen('2026-03-28','2026-03-30'),2);
  assert.equal(tageZwischen('2026-10-24','2026-10-26'),2);
  assert.equal(tageZwischen('2027-01-02','2026-12-19'),-14);
});

/* Gebiete wie in orte.test.mjs, mit den Namen der Bauwerke (die Karte gibt sie seit Paket 26 mit) */
function gebieteVon(welt,start,n){
  const R=regel(AKTUELLE_REGEL[welt],welt);setzeKarte({start,felder:false,merkmale:R.merkmale??null,flut:R.flut??1});
  const alle=lageDerWelt(n+1),lage=alle.slice(0,n),nx=alle[n];
  const verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[nx.von],nx]];
  const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
  return lage.map(g=>{const wege=verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b));
    const namen=bauwerkeImGebiet(AKTUELLE_REGEL[welt],g.nr,welt),alleN=g.nr===0?[...namen,GESCHENK[welt]]:namen;
    const orte=alleN.map((x,i)=>i<3?ortVon(x):ortImGebiet(g.gx,g.gy,x));
    const opt={sichtbar,wege,regel3:true,feldNoetig:namen.map(x=>!!FELD_AN[x]),geschenk:g.nr===0,orte};
    return {g,namen:alleN,opt,plan:planeGebiet(g,{...opt,namen:alleN})}});
}
const STARTS=Array.from({length:6},(_,i)=>waehleStart(mulberry32(260+i)));

test('Der Hof liegt frei: nicht unter Häusern, Feldern, kleinen Plätzen, Bäumen oder Wegen, nur bei Bauwerken mit Gruppe',()=>{
  let gruppen=0,mitPlatz=0;
  for(const s of STARTS)for(const {g,namen,plan} of gebieteVon('standard',s,14)){
    const x0=g.gx*KB,y0=g.gy*KH;
    plan.bauplaetze.forEach((bp,i)=>{const h=plan.hof[i];
      if(!gruppeVon(namen[i])){assert.equal(h,null);return}
      if(!h)return;   // Brücken haben keinen Hof
      gruppen++;if(h.spalten.length||h.wasser||h.aussen)mitPlatz++;
      assert.ok(h.spalten.length<=brauchtPlatz(namen[i]).spalten);
      const kacheln=[...h.spalten.flatMap(([x,y])=>[[x,y],[x,y-1]]),...(h.aussen??[])];
      for(const [tx,ty] of kacheln){
        assert.ok(tx>=0&&ty>=0&&tx<KB&&ty<KH,`Gebiet ${g.nr}: Hof außerhalb`);
        for(const [j,b] of plan.bauplaetze.entries()){if(!b)continue;
          assert.ok(!(Math.abs(b[0]-tx)<=1&&ty>=b[1]-1&&ty<=b[1]),`Gebiet ${g.nr}: Hof von ${i} unter Haus ${j}`);
          if(b[2]){const f=feldVon(b);assert.ok(!(tx>=f.x0&&tx<f.x0+f.b&&ty>=f.y0&&ty<f.y0+f.h),`Gebiet ${g.nr}: Hof von ${i} im Feld von ${j}`)}}
        assert.ok(!plan.plaetze.some(p=>p.tx===tx&&p.ty===ty),`Gebiet ${g.nr}: kleiner Platz im Hof`);
        assert.ok(!(plan.baeume??[]).some(b=>b.tx===tx&&b.ty===ty),`Gebiet ${g.nr}: Baum im Hof`);
        const k=plan.kacheln[ty*KB+tx];assert.ok(k.weg>=.5,`Gebiet ${g.nr}: Weg durch den Hof (${k.weg.toFixed(2)})`);
      }
      if(h.wasser){const k=plan.kacheln[h.wasser[1]*KB+h.wasser[0]];assert.equal(k.art,'wasser')}
    });
  }
  assert.ok(gruppen>20,`zu wenig Bauwerke mit Gruppe (${gruppen})`);
  assert.ok(mitPlatz/gruppen>=.6,`nur ${mitPlatz} von ${gruppen} Bauwerken mit Gruppe haben Platz drumherum`);
});

test('Ohne Namen (alte Aufrufe, Tests) und in den anderen Welten gibt es keinen Hof, die Bauplätze bleiben, wo sie waren',()=>{
  for(const s of STARTS.slice(0,2)){
    for(const {g,opt,plan} of gebieteVon('standard',s,10)){const ohne=planeGebiet(g,opt);
      assert.deepEqual(ohne.bauplaetze.map(b=>b&&b.slice(0,3)),plan.bauplaetze.map(b=>b&&b.slice(0,3)),`Gebiet ${g.nr}: Bauplatz gerückt`);
      assert.ok(ohne.hof.every(h=>h===null))}
    for(const w of ['fantasy','urzeit','meer'])for(const {plan} of gebieteVon(w,s,8))assert.ok(plan.hof.every(h=>h===null),w);
  }
});

test('Derselbe Plan bei jedem Aufruf',()=>{
  const a=gebieteVon('standard',STARTS[0],8),b=gebieteVon('standard',STARTS[0],8);
  assert.deepEqual(a.map(x=>x.plan.hof),b.map(x=>x.plan.hof));
});
