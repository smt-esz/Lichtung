/* Tests für die Platzierung (Paket 10c). Aufruf: node --test tests/platzierung.test.mjs
   Prüft über viele Gebiete und Weltstände: kein Weg über ein Feld, Dinge mit Abstand zum Weg, Tiere rasten nie am Weg,
   Landtiere laufen nicht durchs Wasser, Schwimmer bleiben im Wasser. Alles fest gerechnet, gleiche Eingabe gleiches Ergebnis. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lageDerWelt,zellenArt,gelaende,KB,KH} from '../src/growth/weltkarte.js';
import {regel} from '../src/growth/katalog.js';
import {wegZwischen,planeGebiet,bodenArt,stelleDinge,revier,tierBei,wegAbstandPx,abstandZuLinie,
  ABSTAND_KLEIN,ABSTAND_TIER,SCHWIMMT,VORLIEBE,ABSCHNITT,PLATZIERUNG} from '../src/canvas/plaetze.js';

const R=regel(2),KACHEL=32;
const nummer=id=>+id.slice(id.lastIndexOf('-')+1);
const GRUPPEN=['pflanze-a','pflanze-b','tier','ueberraschung'];

/* Ein Weltstand: die ersten n Gebiete sind offen, der Pfad zum nächsten ist geplant */
function stand(n){
  const alle=lageDerWelt(n+1),lage=alle.slice(0,n),naechstes=alle[n];
  const verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[naechstes.von],naechstes]];
  const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`));
  const sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
  return {lage,verb,sichtbar};
}
/* Viele Dinge für ein Gebiet: 3 Bauwerke und 28 kleine, Namen aus dem Katalog der Gebietsart */
function dingeFuer(g){
  const T=R.themen[g.art]??R.themen.lichtung,d=[];
  for(let j=0;j<3;j++)d.push({id:`bauwerk-${j}`,platz:'bauwerk',art:'bauwerk',name:T.bauwerk[j%T.bauwerk.length].name});
  for(let j=0;j<7;j++)for(const p of GRUPPEN){const art=p.startsWith('pflanze')?'pflanze':p;const l=T[art];
    d.push({id:`${p}-${j}`,platz:p,art,name:l[(j+(p==='pflanze-b'?2:0))%l.length].name})}
  return d;
}
const rang=d=>d.platz==='bauwerk'?-1:nummer(d.id)*4+GRUPPEN.indexOf(d.platz);
const STAENDE=[1,2,4,7,10,15,20,30,45,60];
const planMerk=new Map();
function plaene(){
  if(planMerk.size)return planMerk;
  for(const n of STAENDE){const {lage,verb,sichtbar}=stand(n);
    for(const g of lage){const wege=verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b));
      planMerk.set(`${n}|${g.nr}`,{g,plan:planeGebiet(g,{sichtbar,wege}),wege})}}
  return planMerk;
}

test('Platzierung hat eine feste Nummer',()=>{assert.equal(PLATZIERUNG,1)});

test('Wege führen nie über ein Feld und nie über das Meer',()=>{
  /* Gezeichnet wird bodenArt: Wo der Weg doch durch Äcker muss, ist dort ein Grasstreifen (Feldrain). Gezählt wird, wie oft. */
  const {verb}=stand(60),alleWege=verb.map(([a,b])=>wegZwischen(a,b));let proben=0,rain=0;const fehler=[];
  for(const [a,b] of verb){const w=wegZwischen(a,b);
    for(let i=1;i<w.length;i++){const [ax,ay]=w[i-1],[bx,by]=w[i],l=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(l*10)),nx=-(by-ay)/(l||1),ny=(bx-ax)/(l||1);
      for(let k=0;k<n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;
        for(const o of [-.25,0,.25]){proben++;const X=x+nx*o,Y=y+ny*o,B=bodenArt(X,Y,alleWege),art=B.art;if(B.rain)rain++;
          if(art==='feld'||art==='meer')fehler.push(`${a.nr}>${b.nr} ${art} bei ${(x+nx*o).toFixed(1)},${(y+ny*o).toFixed(1)}`)}}}}
  assert.ok(proben>10000,`zu wenig Proben: ${proben}`);
  console.log(`# Wege: ${proben} Proben, davon ${(rain/proben*100).toFixed(1)} Prozent auf einem Feldrain`);
  assert.ok(rain/proben<.15,`zu oft durch Äcker: ${rain} von ${proben}`);
  assert.deepEqual(fehler.slice(0,5),[],`${fehler.length} Stellen auf Feld oder Meer`);
});

test('Wege sind auf beiden Seiten gleich und fest',()=>{
  const {verb}=stand(20);
  for(const [a,b] of verb)assert.deepEqual(wegZwischen(a,b),wegZwischen({...a},{...b}));
  const w=wegZwischen(verb[0][0],verb[0][1]);
  assert.ok(w.length>4);
  /* Anfang und Ende liegen im jeweiligen Gebiet */
  const drin=(g,[x,y])=>x>=g.gx*KB&&x<(g.gx+1)*KB&&y>=g.gy*KH&&y<(g.gy+1)*KH;
  for(const [a,b] of verb){const p=wegZwischen(a,b);assert.ok(drin(a,p[0])&&drin(b,p[p.length-1]),`${a.nr}>${b.nr}`)}
});

test('Kleine Dinge halten Abstand zum Weg, Tiere mehr',()=>{
  let geprueft=0,tiere=0;const fehler=[];
  for(const [k,{g,plan}] of plaene()){
    const d=dingeFuer(g).sort((a,b)=>rang(a)-rang(b)),lage=stelleDinge(plan,d,nummer);
    for(const x of d){if(x.platz==='bauwerk')continue;const p=lage.get(x.id),min=x.art==='tier'?ABSTAND_TIER:ABSTAND_KLEIN;geprueft++;if(x.art==='tier')tiere++;
      const a=wegAbstandPx(plan,p.x,p.y);if(a<min-1e-9)fehler.push(`${k} ${x.name} ${a.toFixed(2)}`)}}
  assert.ok(geprueft>2000&&tiere>500,`${geprueft} Dinge, ${tiere} Tiere`);
  assert.deepEqual(fehler.slice(0,5),[],`${fehler.length} zu nah am Weg`);
});

test('Vorlieben: Wer Wasser, Waldrand oder Feld mag, bekommt so einen Platz, solange einer frei ist',()=>{
  const z={wasser:[0,0],waldrand:[0,0],feld:[0,0]},fehler=[];
  for(const [k,{g,plan}] of plaene()){
    const d=dingeFuer(g).sort((a,b)=>rang(a)-rang(b)),lage=stelleDinge(plan,d,nummer);
    const benutzt=new Set(d.map(x=>lage.get(x.id).platz).filter(Boolean));
    for(const x of d){const v=VORLIEBE[x.name];if(!z[v])continue;const p=lage.get(x.id).platz;z[v][1]++;
      if(p&&p[v]){z[v][0]++;continue}
      const min=x.art==='tier'?ABSTAND_TIER:ABSTAND_KLEIN;
      if(plan.plaetze.some(q=>q[v]&&!q.reserve&&q.weg>=min&&!benutzt.has(q)))fehler.push(`${k} ${x.name}`)}}
  console.log('# Vorlieben erfüllt: '+Object.entries(z).map(([v,[j,a]])=>`${v} ${j} von ${a}`).join(', '));
  assert.deepEqual(fehler.slice(0,5),[],`${fehler.length} Dinge ohne passenden Platz, obwohl einer frei war`);
});

test('Tiere rasten nie am Weg, laufen an Land nicht durchs Wasser, Schwimmer bleiben im Wasser',()=>{
  let proben=0,unterwegs=0,schwimmer=0;const fehler=[];
  for(const [k,{g,plan}] of plaene()){
    if(!k.startsWith('60|'))continue;
    const d=dingeFuer(g).sort((a,b)=>rang(a)-rang(b)),lage=stelleDinge(plan,d,nummer);
    for(const x of d){if(x.art!=='tier')continue;
      const heim=lage.get(x.id),ziele=revier(plan,heim,x.name),sw=SCHWIMMT.has(x.name);if(sw)schwimmer++;
      for(const [zx,zy] of ziele.slice(1))if(wegAbstandPx(plan,zx,zy)<ABSTAND_TIER)fehler.push(`${k} ${x.name} Rastplatz am Weg`);
      for(let t=0;t<ABSCHNITT*40;t+=3){const p=tierBei(ziele,nummer(x.id)*131+g.nr*7+3,1.7e9+t);proben++;
        const art=gelaende(g.gx*KB+p.x/KACHEL,g.gy*KH+p.y/KACHEL).art,zuHause=Math.hypot(p.x-heim.x,p.y-heim.y)<=32;
        if(p.laeuft)unterwegs++;
        if(!sw&&zuHause&&['wasser','meer'].includes(gelaende(g.gx*KB+heim.x/KACHEL,g.gy*KH+heim.y/KACHEL).art))fehler.push(`${k} ${x.name} wohnt im Wasser`);
        if(!p.laeuft&&wegAbstandPx(plan,p.x,p.y)<ABSTAND_TIER-1e-9)fehler.push(`${k} ${x.name} rastet am Weg`);
        if(!sw&&!zuHause&&['wasser','meer','feld','wald'].includes(art))fehler.push(`${k} ${x.name} an Land auf ${art}`);
        if(sw&&!zuHause&&art!=='wasser')fehler.push(`${k} ${x.name} schwimmt auf ${art}`);
        if(p.x<0||p.y<0||p.x>KB*KACHEL||p.y>KH*KACHEL)fehler.push(`${k} ${x.name} läuft aus dem Gebiet`)}}}
  assert.ok(proben>20000&&unterwegs>proben*.1,`${proben} Proben, ${unterwegs} unterwegs`);
  assert.deepEqual([...new Set(fehler)].slice(0,5),[],`${fehler.length} Fehler`);
});

test('Tiere bewegen sich sichtbar, aber nicht ständig, und fest nach der Uhr',()=>{
  const {g,plan}=plaene().get('1|0');
  const heim={x:plan.plaetze[0].tx*KACHEL+16,y:plan.plaetze[0].ty*KACHEL+16},ziele=revier(plan,heim,'Reh');
  assert.ok(ziele.length>=3,`Revier zu klein: ${ziele.length}`);
  let weg=0,da=0;for(let t=0;t<3600;t++){const p=tierBei(ziele,7,1.7e9+t);if(p.laeuft)weg++;if(p.x===heim.x&&p.y===heim.y)da++}
  assert.ok(weg>200&&weg<1800,`läuft ${weg} von 3600 Sekunden`);
  assert.ok(da>900,`zu Hause ${da} von 3600 Sekunden`);
  assert.deepEqual(tierBei(ziele,7,1.7e9+123.5),tierBei(ziele,7,1.7e9+123.5));
});

test('Hilfsrechnung Abstand zur Linie',()=>{
  assert.equal(abstandZuLinie(0,1,[[0,0],[2,0]]),1);
  assert.equal(abstandZuLinie(3,0,[[0,0],[2,0]]),1);
});
