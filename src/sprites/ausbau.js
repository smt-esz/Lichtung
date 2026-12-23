/* Bauwerke wachsen weiter (Idee vom 10. Dezember, gebaut mit v158). Reine Rechnung (ausbauStufe, massAusbau), dazu die Kleinigkeiten am Fuß.

   Ein fertiges Bauwerk entwickelt sich mit der Zeit weiter, in drei Stufen: eine Gaube, ein Stockwerk mit Balkon, ein Anbau, ein Turm
   (ausbauplan.js nennt für jedes Bauwerk die Teile, ausbauteile.js malt sie). Felsen, Höhlen, Nester und Boote werden als Ganzes größer. Es zählen nur die Tage, seit es fertig ist, nicht wie viel jemand einträgt.
   Nur Zeichnung: die Welt (welt.js) bleibt, wie sie ist, dieselbe Sicherung ergibt am selben Tag dasselbe Bild, und nichts wird wieder kleiner.
   Was als Ganzes wächst, wächst über den Maßstab des Pinsels (k), das Raster der Pixel bleibt fein. Der Fuß bleibt an seinem Platz, Wege und Tür passen weiter.
   Mit jeder Stufe kommt am Fuß etwas dazu: erst etwas Grünes, dann ein Licht, dann ein Schmuckstück, je nach Welt.
   Brücken und Stege über Wasser behalten ihre Größe, sie müssen von Ufer zu Ufer passen. Was im Wasser steht oder liegt, wächst ohne Schmuck. */
import {pinsel} from './pinsel.js';
import {ORT} from '../growth/orte.js';
import {URZEIT_BAUWERKE} from './urzeitbauten.js';
import {MEER} from './meer.js';
import {AUSBAUPLAN,stockHoehe} from './ausbauplan.js';
import {TEILE as BAUTEILE,setzeStock,hebeLichter} from './ausbauteile.js';

export const AUSBAU_TAGE=Object.freeze([42,120,240]);   // sechs Wochen, etwa vier und etwa acht Monate
export const AUSBAU_MASS=Object.freeze([1,1.08,1.16,1.24]);
const FEST=new Set(['ueber','teer']);
const IM_WASSER=new Set(['imwasser','see']);
/* Halb im Wasser oder flach am Boden: dort gäbe es keinen Platz für Beet und Laterne */
const OHNE_SCHMUCK=new Set(['Bohlensteg im Moor','Steg','Steg am Fluss','Hafensteg','Pavillon am Wasser','Moorsteg','Steg der Wassergeister','Elfenpavillon','Mondsteg','Elfenhaus am Wasserfall','Mühle mit Runenrad','Seilbrücke',
  'Felsen der Meerjungfrau','Piratenwrack','Seeschlösschen','Sternwarte am Wasser','Steinsteg','Steinkreis am Wasser','Muschelbank','Felsentor am Meer','Pfahlnest im Sumpf','Dampfquelle',
  'Holzsteg ins Meer','Gezeitenbecken','Hafenmauer','Wellenbrecher','Segelboot am Steg','Bootssteg mit Kahn','Schiffswrack','Dampfbad an der Quelle']);

export const waechstWeiter=name=>!!ORT[name]&&!FEST.has(ORT[name]);
/* tage: seit das Bauwerk fertig ist (null: noch nicht) */
export function ausbauStufe(name,tage){
  if(tage==null||!(tage>=0)||!waechstWeiter(name))return 0;
  return AUSBAU_TAGE.filter(t=>tage>=t).length;
}
/* Maßstab: nur, was im Plan als Ganzes wächst oder gar nicht darin steht */
export const massAusbau=(name,stufe)=>{const p=AUSBAUPLAN[name];return p&&!p.mass?1:AUSBAU_MASS[stufe]??1};
const teileBis=(name,stufe)=>(AUSBAUPLAN[name]?.s??[]).slice(0,stufe).flat();
/* Platz für die größere Zeichnung: {b, h} in Einheiten zusätzlich */
export const platzAusbau=(name,stufe)=>stufe?{b:20,h:Math.ceil(stockHoehe(name,stufe))+14}:{b:0,h:0};
/* Die Teile auf die fertige Zeichnung setzen. zeichne(pinsel): malt das Bauwerk noch einmal (für den Zwilling) */
export function baueAus(o,name,stufe,zeichne){
  const plan=AUSBAUPLAN[name];if(!plan||stufe<1)return;
  const c=o.flaeche,k=o.k??1,W=c.canvas.width,H=c.canvas.height;
  for(const [teil,...w] of teileBis(name,stufe)){
    if(teil==='stock'){setzeStock(c,o.fx,o.fy,k,w);continue}
    const T=BAUTEILE[teil];if(!T)continue;
    if(!T.hinten){T.male(pinsel(c,o.fx,o.fy,k),w,plan.f,{});continue}
    /* Dahinter: erst auf eine eigene Fläche, dann unter das Haus */
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const h=cv.getContext('2d');
    T.male(pinsel(h,o.fx,o.fy,k),w,plan.f,{nochmal:(dx,m)=>zeichne(pinsel(h,o.fx+dx*2*k,o.fy-2,k*m))});
    c.save();c.globalCompositeOperation='destination-over';c.drawImage(cv,0,0);c.restore();
  }
}
/* Lichter [x, y, r, farbe, flackern] und Rauchpunkt [x, y] nach dem Ausbau */
export function lichterAusbau(liste,name,stufe){
  const k=massAusbau(name,stufe);let l=liste.map(([x,y,...r])=>[x*k,y*k,...r]);
  for(const [teil,...w] of teileBis(name,stufe))l=teil==='stock'?hebeLichter(l,w):[...l,...BAUTEILE[teil].licht(w).map(([x,y,r])=>[x*k,y*k,r,LICHT[artVon(name)],.12])];
  return l;
}
export function rauchAusbau([x,y],name,stufe){
  const k=massAusbau(name,stufe);let p=[[x*k,y*k]];for(const [teil,...w] of teileBis(name,stufe))if(teil==='stock')p=[hebeLichter(p,w).at(-1)];return p[0];
}
const mitSchmuck=name=>!OHNE_SCHMUCK.has(name)&&!IM_WASSER.has(ORT[name]);

/* Welche Kleinigkeiten zu welcher Welt passen */
const artVon=(name,zauber)=>zauber?'zauber':URZEIT_BAUWERKE[name]?'urzeit':MEER.bauwerk[name]?'meer':'haus';
const GRUEN=['#4f8a34','#3c6e2a','#6aa444'];
const busch=(o,x,blueten)=>{o.E(x,-1.2,3.2,1.7,GRUEN[1]);o.E(x-.5,-1.7,2.4,1.2,GRUEN[0]);o.E(x-1,-2.2,1.2,.7,GRUEN[2]);
  blueten.forEach((f,i)=>o.R(x-2.5+i*1.5,-2.5+(i%2)*1.2,1,1,f))};
const laterne=(o,x,pfosten,hell)=>{o.R(x-.5,-9,1,9,pfosten[0]);o.R(x-.5,-9,.5,9,pfosten[1]);o.R(x-1.5,-12.5,3,3.5,pfosten[2]);o.R(x-1,-12,2,2.5,hell[0]);o.R(x-.5,-11.5,1,1.5,hell[1]);o.R(x-2,-13,4,.5,pfosten[2]);o.R(x-1,-13.5,2,.5,pfosten[2])};
const TEILE={
  haus:[(o,x)=>busch(o,x,['#e0564a','#f4efe4','#f2c94c','#e0564a']),
    (o,x)=>laterne(o,x,['#7a4e2c','#9c6c40','#3a3430'],['#ffcf70','#fff6d8']),
    /* Bäumchen im Kübel */
    (o,x)=>{o.R(x-1.5,-2.5,3,2.5,'#a0583a');o.R(x-2,-3,4,1,'#b86c48');o.R(x-.25,-5,.5,2,'#6b4a2c');o.D(x,-6.8,2.5,GRUEN[1]);o.D(x-.4,-7.2,2,GRUEN[0]);o.D(x-.9,-7.9,.9,GRUEN[2])}],
  zauber:[(o,x)=>busch(o,x,['#f0a8e0','#cdb8ff','#8ef0e0','#f0a8e0']),
    (o,x)=>laterne(o,x,['#4a3a6a','#6a568e','#2e2446'],['#c8a0ff','#f4e8ff']),
    /* Kristalle */
    (o,x)=>{for(const [dx,h,b,f] of [[-1.8,3.5,1.5,'#9a78d8'],[1.3,4.2,1.5,'#7a5ac0'],[-.4,6.5,2,'#b89af0']]){o.R(x+dx-b/2,-h,b,h,f);o.R(x+dx-b/4,-h-1,b/2,1,f);o.R(x+dx-b/2,-h,.5,h,'#e4d4ff')}}],
  urzeit:[(o,x)=>{for(const [dx,dy] of [[-3,-2.5],[-1.8,-4],[0,-4.6],[1.8,-4],[3,-2.5]])o.L(x,0,x+dx,dy,GRUEN[dx<0?0:1],.75)},   // Farn
    /* Feuerstelle */
    (o,x)=>{o.R(x-2.5,-1,1.5,1,'#8d887d');o.R(x+1,-1,1.5,1,'#68645b');o.R(x-1,-.8,2,.8,'#aca79c');o.L(x-1.5,-1.5,x+1.5,-1,'#583720',.75);o.E(x,-2.6,1.3,1.8,'#e8702a');o.E(x,-2.2,.7,1.1,'#ffd060')},
    /* Steinmännchen */
    (o,x)=>{o.E(x,-1,2.6,1.2,'#8d887d');o.E(x,-2.9,2,1,'#aca79c');o.E(x,-4.5,1.4,.8,'#8d887d');o.E(x,-5.8,.9,.6,'#c4bfb2')}],
  meer:[(o,x)=>{for(const dx of [-2.5,-1.5,-.5,.5])o.L(x,0,x+dx,-3.5+Math.abs(dx+1)*.5,'#7a9a4a',.5);o.E(x+1.6,-.7,1.2,.8,'#f4d8d0');o.R(x+1.4,-1.4,.5,1,'#d89a90')},   // Strandgras und Muschel
    (o,x)=>laterne(o,x,['#8a6a4a','#b08e66','#33506a'],['#ffd888','#fff6d8']),
    /* Netz über einem Pfahl, mit Schwimmern */
    (o,x)=>{o.R(x-.5,-8,1,8,'#8a6a4a');o.R(x-.5,-8,.5,8,'#b08e66');for(let i=0;i<4;i++)o.L(x,-7,x-3+i*2,-1,'#d8ceb0',.4);o.R(x-2,-3.5,4,.4,'#d8ceb0');o.D(x-2.6,-1.4,.9,'#e0683a');o.D(x+2.6,-1.8,.9,'#3a78a8')}]
};
const LICHT={haus:'255,205,130',meer:'255,205,130',zauber:'200,160,255',urzeit:'255,190,110'};
/* Wo sie stehen: vor den Ecken, links das Grüne und außen das Licht, rechts das Schmuckstück. halb: halbe Breite der Grafik in Einheiten, schon gewachsen */
const platz=halb=>({gruen:-halb+4,licht:-halb-1.5,schmuck:halb-2});
/* Keine Laterne, wo links angebaut wird, sie stünde sonst vor dem Fenster */
const mitLaterne=name=>!(AUSBAUPLAN[name]?.s??[]).flat().some(t=>t[0]==='anbau'&&t[2]<0||(t[0]==='turm'||t[0]==='zwilling')&&t[1]<-10);
export function maleAusbau(o,name,stufe,halb,{zauber=false}={}){
  if(stufe<1||!mitSchmuck(name))return;
  const T=TEILE[artVon(name,zauber)],p=platz(halb),q=pinsel(o.flaeche,o.fx,o.fy+4);   // zwei Einheiten vor der Wand
  if(stufe>=2&&mitLaterne(name))T[1](q,p.licht);
  T[0](q,p.gruen);
  if(stufe>=3&&!(AUSBAUPLAN[name]&&!AUSBAUPLAN[name].mass))T[2](q,p.schmuck);   // was selbst weitergebaut wird, braucht vorn nichts mehr
}
/* Das Licht der Laterne oder Feuerstelle, wie in lichterVon: [x, y, r, farbe, flackern] in Einheiten, oder null */
export function ausbauLicht(name,stufe,halb,{zauber=false}={}){
  if(stufe<2||!mitSchmuck(name)||!mitLaterne(name))return null;
  const a=artVon(name,zauber);return [platz(halb).licht,a==='urzeit'?0:-8.5,a==='urzeit'?11:10,LICHT[a],a==='urzeit'?.3:.12];
}
