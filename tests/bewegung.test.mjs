/* Logik-Tests für Paket 16c: Tiere ziehen über die ganze offene Karte, nur über Boden, den sie gehen dürfen,
   haben ein Zuhause und schlafen nach ihrer Art. Aufruf: node --test tests/bewegung.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mulberry32} from '../src/growth/zufall.js';
import {setzeKarte,zellenArt,lageDerWelt,waehleStart,KB,KH} from '../src/growth/weltkarte.js';
import {planeGebiet,stelleDinge,wegZwischen} from '../src/canvas/plaetze.js';
import {luftZu,baueRaster,bahnFuer,tierOrt,ARTEN,artVon,wachVon,schlaeftBei,BODEN,ABSCHNITT,heimPlatz,heimZiel,bodenKlasse} from '../src/canvas/bewegung.js';
import {regel,KATALOGE} from '../src/growth/katalog.js';
import {sonnenstand} from '../src/canvas/sonne.js';

const nummer=id=>+id.slice(id.lastIndexOf('-')+1),KACHEL=32;
/* Eine Welt mit acht offenen Gebieten, wie die Karte sie baut: Pläne der Gebiete und das sichtbare Meer daneben */
function welt(merkmale,saat,flut){
  setzeKarte({start:waehleStart(mulberry32(saat)),felder:false,merkmale,flut});
  const alle=lageDerWelt(9),lage=alle.slice(0,8),verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[alle[8].von],alle[8]]];
  const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
  const plaene=lage.map(g=>planeGebiet(g,{sichtbar,wege:verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b)),regel3:true,feldNoetig:[false,false,false]}));
  const meer=[];for(const g of lage)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=g.gx+dx,y=g.gy+dy;
    if(!offen.has(`${x},${y}`)&&zellenArt(x,y)==null&&!meer.some(m=>m.gx===x&&m.gy===y))meer.push({gx:x,gy:y})}
  const R=baueRaster([...lage.map((g,i)=>({g,plan:plaene[i]})),...meer.map(g=>({g,meer:true}))]);
  return {lage,plaene,R};
}
/* Alle Tiere eines Themas mit ihrem Unterschlupf an ihrem Platz */
function tiereIn(W,R0){
  const out=[];
  W.lage.forEach((g,gi)=>{const T=R0.themen?.[g.art];if(!T)return;
    const d=T.tier.map((x,j)=>({id:`tier-${j}`,platz:'tier',art:'tier',name:x.name})),L=stelleDinge(W.plaene[gi],d,nummer);
    for(const x of d){const p=L.get(x.id);out.push({name:x.name,g,heim:{x:g.gx*KB*KACHEL+p.x,y:g.gy*KH*KACHEL+p.y},saat:nummer(x.id)*131+gi*7+3})}});
  return out;
}
const START=Date.UTC(2026,6,15,0,0)/1000;   // ein Sommertag

for(const [w,rv,merkmale,saat] of [['standard',3,undefined,1300],['fantasy',1,'fantasy',1310],['urzeit',1,'urzeit',1320],['meer',1,'meer',1330]])
test(`${w}: jedes Tier geht nur über erlaubten Boden, entfernt sich auch weit vom Zuhause und kommt zurück`,()=>{
  const W=welt(merkmale,saat),R0=regel(rv,w);let proben=0,lauf=0,weit=0,fern=0;const fehler=[];
  const tiere=tiereIn(W,R0);assert.ok(tiere.length>20,`${tiere.length} Tiere`);
  for(const t of tiere){
    const b=bahnFuer(W.R,t.name,t.heim,t.saat);if(!b){fehler.push(`${t.name} hat keine Bahn`);continue}
    const geht=new Set(ARTEN[artVon(t.name)].geht);let maxd=0;
    for(let s=START;s<START+86400;s+=15){const o=tierOrt(W.R,b,s);proben++;if(o.schlaeft)continue;if(o.laeuft)lauf++;
      const c=W.R.klasse(Math.floor(o.x/KACHEL),Math.floor(o.y/KACHEL));
      if(!geht.has(c))fehler.push(`${t.name} (${artVon(t.name)}) auf Boden ${Object.keys(BODEN).find(k=>BODEN[k]===c)??'gesperrt'}`);
      const d=Math.hypot(o.x-(b.haus[0]+.5)*KACHEL,o.y-(b.haus[1]+.5)*KACHEL)/KACHEL;maxd=Math.max(maxd,d)}
    weit=Math.max(weit,maxd);if(maxd>10)fern++}
  assert.deepEqual([...new Set(fehler)].slice(0,6),[],`${fehler.length} Fehler`);
  assert.ok(lauf>proben*.05,`unterwegs ${lauf} von ${proben}`);
  assert.ok(weit>15&&fern>=3,`weitester Ausflug ${weit.toFixed(1)} Kacheln, ${fern} Tiere mehr als 10 Kacheln weit`);
});

test('Fest nach der Uhr: gleiche Zeit, gleicher Ort, auch mit neu gebautem Raster',()=>{
  const W=welt('meer',1330),t=tiereIn(W,regel(1,'meer')).find(x=>x.name==='Delfin');assert.ok(t,'kein Delfin');
  const a=bahnFuer(W.R,t.name,t.heim,t.saat);
  const W2=welt('meer',1330),b=bahnFuer(W2.R,t.name,t.heim,t.saat);
  for(const s of [START+100,START+5000.5,START+40000])assert.deepEqual(tierOrt(W.R,a,s),tierOrt(W2.R,b,s));
});

test('Jeder Delfin der Meerwelt wohnt im Meer, nicht auf der Wiese (seit Paket 17 nicht mehr auf der Dünenlichtung)',()=>{
  let geprueft=0;
  for(let i=0;i<12;i++){const W=welt('meer',1400+i);
    for(const t of tiereIn(W,regel(1,'meer')).filter(x=>x.name==='Delfin')){geprueft++;
      const b=bahnFuer(W.R,t.name,t.heim,t.saat);assert.ok(b,'keine Bahn');
      assert.ok([BODEN.MEER,BODEN.FLACH].includes(W.R.klasse(...b.haus)),'Zuhause nicht im Wasser')}}
  assert.ok(geprueft>=3,`${geprueft} Delfine geprüft`);
});

test('Schlafen: tagaktive Tiere schlafen nachts, nachtaktive am Tag, Fische nie',()=>{
  assert.equal(wachVon('Reh'),'tag');assert.equal(wachVon('Eule'),'nacht');assert.equal(wachVon('Fuchs'),'nacht');
  assert.equal(wachVon('Fischschwarm'),'immer');assert.equal(wachVon('Seeotter'),'tag');
  const mittag=Date.UTC(2026,6,15,11,0)/1000,nacht=Date.UTC(2026,6,15,23,30)/1000;
  assert.ok(sonnenstand(new Date(mittag*1000)).hoehe>40&&sonnenstand(new Date(nacht*1000)).hoehe<-5);
  assert.equal(schlaeftBei('tag',mittag),false);assert.equal(schlaeftBei('tag',nacht),true);
  assert.equal(schlaeftBei('nacht',mittag),true);assert.equal(schlaeftBei('nacht',nacht),false);
  assert.equal(schlaeftBei('immer',nacht),false);
  /* Wer schläft, ist zu Hause */
  const W=welt(undefined,1300),t=tiereIn(W,regel(3,'standard')).find(x=>wachVon(x.name)==='tag');
  const b=bahnFuer(W.R,t.name,t.heim,t.saat);
  for(let s=nacht;s<nacht+3600;s+=60){const o=tierOrt(W.R,b,s);assert.ok(o.schlaeft,'nachts wach');
    assert.equal(Math.floor(o.x/KACHEL),b.haus[0]);assert.equal(Math.floor(o.y/KACHEL),b.haus[1])}
});

test('Jedes Tier aller Welten hat eine Art und eine Zeit, in der es wach ist',()=>{
  for(const [w,K] of Object.entries(KATALOGE)){const n=new Set();
    for(const R of Object.values(K))for(const t of [R,...Object.values(R.themen??{})])for(const d of t?.tier??[])n.add(d.name??d);
    for(const name of n){assert.ok(ARTEN[artVon(name)],`${w}: ${name}`);assert.ok(['tag','nacht','immer'].includes(wachVon(name)),name)}}
  assert.equal(artVon('Wal'),'tief');assert.equal(artVon('Ente'),'schwimmt');assert.equal(artVon('Einhorn'),'land');assert.equal(artVon('Leuchtfische'),'wasser');
  assert.ok(ABSCHNITT>=60);
});

/* Paket 16c, Nachtrag: der Unterschlupf steht auf dem Boden, der zum Tier passt, wenn es den in der Nähe gibt */
const klasseIm=(plan,x,y)=>{const tx=Math.floor(x/KACHEL),ty=Math.floor(y/KACHEL),k=plan.kacheln[ty*KB+tx];
  return bodenKlasse(plan.g.gx*KB+tx,plan.g.gy*KH+ty,k,k.rand<0||plan.unterHaus(tx,ty))};
const passtIm=(plan,x,y,name)=>{const z=heimZiel(name),c=klasseIm(plan,x,y);if(z.includes(c))return true;
  if(!z.includes('kante')||(c!==BODEN.FLACH&&c!==BODEN.MEER))return false;const tx=Math.floor(x/KACHEL),ty=Math.floor(y/KACHEL);
  return [[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const X=tx+a,Y=ty+b;if(X<0||Y<0||X>=KB||Y>=KH)return false;
    const n=klasseIm(plan,(X+.5)*KACHEL,(Y+.5)*KACHEL);return n&&n!==BODEN.FLACH&&n!==BODEN.MEER&&n!==BODEN.BRUECKE})};
for(const [w,rv,merkmale,saat] of [['standard',3,undefined,1300],['fantasy',1,'fantasy',1310],['urzeit',1,'urzeit',1320],['meer',1,'meer',1330]])
test(`${w}: Unterschlüpfe stehen auf passendem Boden (Biberdamm am Ufer im Wasser, Felsnest auf dem Fels)`,()=>{
  const W=welt(merkmale,saat),R0=regel(rv,w);let vorher=0,nachher=0,n=0;const weg=[];
  W.lage.forEach((g,gi)=>{const T=R0.themen?.[g.art];if(!T)return;const plan=W.plaene[gi];
    const d=T.tier.map((x,j)=>({id:`tier-${j}`,platz:'tier',art:'tier',name:x.name})),L=stelleDinge(plan,d,nummer);
    for(const x of d){const p=L.get(x.id),h=heimPlatz(plan,p,x.name,[]);n++;
      if(passtIm(plan,p.x,p.y,x.name))vorher++;if(passtIm(plan,h.x,h.y,x.name))nachher++;
      const dist=Math.hypot(h.x-p.x,h.y-p.y)/KACHEL;if(dist>12.5&&passtIm(plan,p.x,p.y,x.name))weg.push(`${x.name} ${dist.toFixed(1)}`);
      const tx=Math.floor(h.x/KACHEL),ty=Math.floor(h.y/KACHEL);assert.ok(!plan.unterHaus(tx,ty),`${x.name} unter einem Haus`)}});
  assert.deepEqual(weg,[],'zu weit gerückt');
  assert.ok(nachher>=vorher&&nachher>=n*.6,`passend vorher ${vorher}, nachher ${nachher} von ${n}`);
});
test('Ziele: Biber und Riffstein im Wasser am Land, Eisvogel am Ufer, Steinbock am Fels, Reh am Waldrand',()=>{
  assert.deepEqual(heimZiel('Biber'),['kante']);assert.deepEqual(heimZiel('Eisvogel'),[BODEN.UFER]);
  assert.ok(heimZiel('Steinbock').includes(BODEN.FELS));assert.deepEqual(heimZiel('Reh'),[BODEN.WALDRAND]);
  assert.ok(heimZiel('Delfin').includes('kante'));assert.deepEqual(heimZiel('Wal'),[BODEN.MEER]);
});

/* ---------- Paket 37: Platz zueinander und freies Meer ---------- */
const WELTEN=[['standard',3,undefined,1300],['fantasy',1,'fantasy',1310],['urzeit',1,'urzeit',1320],['meer',1,'meer',1330,2]];
test('Tiere rasten nicht auf einem Haufen',()=>{
  for(const [name,rv,merkmale,saat,flut] of WELTEN){
    const W=welt(merkmale,saat,flut),B=tiereIn(W,regel(rv,name)).map(t=>bahnFuer(W.R,t.name,t.heim,t.saat)).filter(Boolean);let eng=0,n=0;
    for(let i=0;i<20;i++){const s=START+10*3600+i*ABSCHNITT,orte=B.map((b,j)=>({...tierOrt(W.R,b,s),r:B[j].radius})).filter(o=>!o.laeuft&&!o.schlaeft);
      for(let a=0;a<orte.length;a++){n++;if(orte.some((C,c)=>c!==a&&luftZu(orte[a].x/KACHEL,orte[a].y/KACHEL,orte[a].r,C.x/KACHEL,C.y/KACHEL,C.r)<.35))eng++}}
    assert.ok(n>100,`${name}: nur ${n} Proben`);assert.ok(eng/n<.06,`${name}: ${eng} von ${n} rastenden Tieren zu eng`)}
});
test('Fische und Wale ziehen durch das ganze offene Meer und springen dabei nie',()=>{
  const W=welt('meer',1330,2),T=tiereIn(W,regel(1,'meer')).filter(t=>['wasser','tief'].includes(artVon(t.name)));assert.ok(T.length>3);
  let weit=0,alle=0,sprung=0;
  for(const x of T){const b=bahnFuer(W.R,x.name,x.heim,x.saat);if(!b)continue;alle++;const G=new Set();let vor=null;
    for(let i=0;i<3000;i++){const o=tierOrt(W.R,b,START+8*3600+i*3);G.add(`${Math.floor(o.x/576)},${Math.floor(o.y/480)}`);
      if(vor)sprung=Math.max(sprung,Math.hypot(o.x-vor.x,o.y-vor.y));vor=o}
    if(G.size>=4)weit++}
  assert.ok(weit>=alle*.7,`nur ${weit} von ${alle} besuchen vier Gebiete`);
  assert.ok(sprung<130,`Sprung von ${Math.round(sprung)} Pixeln in drei Sekunden`);
});
