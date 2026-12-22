/* Baukasten für das Weiterwachsen der Bauwerke (v158). Jedes Teil wird auf die fertige Zeichnung gesetzt, bevor der Umriss kommt.
   Alle Maße in Einheiten zu 2 Pixeln wie in bauwerke.js, Fußpunkt (0,0), nach oben negativ. Licht von links oben.

   Ein Teil ist [name, ...werte]. Zu jedem Teil gehören male(q, werte, F, hilf) und licht(werte): wo nachts etwas leuchtet.
   F: Farben des Bauwerks {dach, wand, holz, stein, glas}. hinten: das Teil liegt hinter dem Haus.
   stock ist besonders: es verdoppelt ein Band der Zeichnung und hebt alles darüber an, so passt das neue Stockwerk genau zum Haus. */
import {misch,heller,dunkler,mauer,kegel} from './neustil.js';

const DUNKEL='#2e2622';
/* Fenster mit Licht: Rahmen, Glas, Kreuz */
function fenster(q,x,y,w,h,F){const r=dunkler(F.holz,.35);q.R(x,y,w,h,r);q.R(x+.5,y+.5,w-1,h-1,F.glas);q.R(x+.5,y+.5,w-1,.5,heller(F.glas,.6));q.R(x+w/2-.25,y+.5,.5,h-1,r)}
/* kleines Satteldach von vorn, y: Unterkante */
function giebel(q,x,y,w,h,f){for(let j=0;j<h;j+=.5){const b=w*(1-j/h),t=j/h;q.R(x-b/2,y-j-.5,b,.5,j===0?dunkler(f,.4):(Math.floor(j*2)%3===0?dunkler(f,.2):f));q.R(x-b/2,y-j-.5,Math.min(1,b),.5,heller(f,.25*(1-t*.5)));q.R(x+b/2-Math.min(1,b/2),y-j-.5,Math.min(1,b/2),.5,dunkler(f,.3))}}
function wand(q,x,y,w,h,f){q.R(x,y,w,h,f);q.R(x,y,.5,h,heller(f,.3));q.R(x+w-1,y,1,h,dunkler(f,.18));q.R(x,y,w,.5,dunkler(f,.3))}
/* Geländer mit Pfosten auf einer Platte. y: Oberkante der Platte */
function gelaender(q,x,y,w,f,hoch=3.5){
  q.R(x-w/2,y,w,1.5,f);q.R(x-w/2,y+1,w,.5,dunkler(f,.3));q.R(x-w/2,y,w,.5,heller(f,.35));
  for(let i=0;i<=w-.75;i+=2)q.R(x-w/2+Math.min(i,w-.75),y-hoch,.75,hoch,misch(f,'#1a1428',.12));
  q.R(x+w/2-.75,y-hoch,.75,hoch,dunkler(f,.2));q.R(x-w/2-.5,y-hoch-.75,w+1,.75,heller(f,.12));q.R(x-w/2-.5,y-hoch-.75,w+1,.25,heller(f,.4))}

export const TEILE={
  /* Balkon vor einer Tür. y: Oberkante der Platte, w: nicht breiter, als neben der Tür Wand frei ist, Fenster bleiben unverdeckt (tests/ideen.mjs prüft das).
     tuer: es gibt dort noch keine, also eine verglaste Tür dahinter malen. */
  balkon:{male(q,[x,y,w,tuer=false],F){
    if(tuer){q.R(x-2,y-7,4,7,dunkler(F.holz,.35));q.R(x-1.5,y-6.5,3,6.5,F.glas);q.R(x-.25,y-6.5,.5,6.5,dunkler(F.holz,.35))}
    for(const s of [-1,1])q.R(x+s*(w/2-1.25)-.5,y+1.5,1,1.25,dunkler(F.holz,.3));
    q.R(x-w/2+.5,y+1.5,w-1,.5,'rgba(20,16,30,.28)');gelaender(q,x,y,w,F.holz,2.75)},licht:()=>[]},
  /* Rundgang um einen Turm: breiter als der Turm, ohne Blumen */
  ring:{male(q,[x,y,w],F){q.R(x-w/2+1,y+1.5,w-2,1,dunkler(F.stein,.25));q.R(x-w/2+1,y+2.5,w-2,.5,'rgba(20,16,30,.3)');gelaender(q,x,y,w,F.holz,2.75)},licht:()=>[]},
  /* Dachgaube: kleines Haus im Dach. y: Unterkante */
  gaube:{male(q,[x,y,w=7],F){q.R(x-w/2-.5,y-4,w+1.5,4.5,'rgba(20,16,30,.25)');wand(q,x-w/2,y-5,w,5,F.wand);fenster(q,x-w/2+1.5,y-4,w-3,3.5,F);giebel(q,x,y-4.5,w+2.5,4,misch(F.dach,'#1a1428',.1))},licht:([x,y])=>[[x,y-2.5,6]]},
  /* Anbau an der Seite (seite -1 links, 1 rechts): halbes Haus mit Pultdach. x: Kante des Hauses, an der er beginnt */
  anbau:{hinten:true,male(q,[x,seite,w=9,h=9],F){const x0=seite>0?x-2:x-w,b=w+2;
    wand(q,x0,-h,b,h-1.5,F.wand);q.R(x0-(seite<0?.5:0),-1.5,b+.5,1.5,F.stein);q.R(x0-(seite<0?.5:0),-1.5,b+.5,.5,heller(F.stein,.3));
    const wm=seite>0?x+w/2-2:x-w/2-2;fenster(q,wm,-h+2.5,4,3.5,F);
    for(let i=0;i<b+1.5;i+=.5){const t=i/(b+1),hh=3.5*(seite>0?1-t:t),xx=x0-(seite<0?1.5:0)+i;q.R(xx,-h-1.5-hh,.5,2.5+hh*.2,Math.floor(i)%3===0?dunkler(F.dach,.12):F.dach);q.R(xx,-h-1.5-hh,.5,.5,heller(F.dach,.22));q.R(xx,-h+.7,.5,.5,dunkler(F.dach,.4))}},
    licht:([x,seite,w=9,h=9])=>[[x+seite*w/2,-h+4,7]]},
  /* Runder Turm hinter dem Haus. w breit, h hoch bis zur Traufe */
  turm:{hinten:true,male(q,[x,w,h],F){const S={m:F.stein,d:dunkler(F.stein,.35),l:heller(F.stein,.25)};mauer(q,x-w/2,-h,w,h,S,{rund:true,seed:7});
    fenster(q,x-1.25,-h+3,2.5,4,F);kegel(q,x,-h+.5,w+3.5,w+2,{roof:F.dach,roofD:dunkler(F.dach,.3),roofL:heller(F.dach,.2)});q.R(x-.25,-h-w-3.5,.5,2.5,DUNKEL)},licht:([x,,h])=>[[x,-h+5,6]]},
  /* Dachreiter: Türmchen auf dem First mit Haube und Knauf. y: First */
  dachreiter:{male(q,[x,y,w=5],F){wand(q,x-w/2,y-4.5,w,5,F.wand);q.R(x-1,y-3.8,2,3,DUNKEL);q.R(x-.5,y-3.3,1,2,F.glas);giebel(q,x,y-4,w+2,4,F.dach);q.R(x-.25,y-10,.5,2.5,DUNKEL);q.D(x,y-10,.6,'#f2c94c')},licht:([x,y])=>[[x,y-2.5,5]]},
  /* Häuschen: ein kleines ganzes Haus, das auf etwas steht (Plattform, flaches Dach). y: Fußpunkt */
  haeuschen:{male(q,[x,y,w=8,h=7],F){wand(q,x-w/2,y-h,w,h,F.wand);fenster(q,x-1.5,y-h+1.5,3,3.5,F);giebel(q,x,y-h+.5,w+3,5,F.dach)},licht:([x,y,,h=7])=>[[x,y-h/2,7]]},
  /* Überdachung mit vier Pfosten, auf Stegen. y: Fußpunkt */
  laube:{male(q,[x,y,w=9,h=9],F){for(const s of [-1,1]){q.R(x+s*(w/2-.5)-.5,y-h,1,h,F.holz);q.R(x+s*(w/2-.5)-.5,y-h,.5,h,heller(F.holz,.3))}q.R(x-w/2-1,y-h-.5,w+2,1,dunkler(F.dach,.3));giebel(q,x,y-h,w+3,4.5,F.dach);q.D(x,y-h+2,.9,F.glas)},licht:([x,y,,h=9])=>[[x,y-h+2,8]]},
  /* Girlande aus Lichtern zwischen zwei Punkten */
  girlande:{male(q,[a,b,y,tief=2.5],F){const n=Math.max(3,Math.round((b-a)/3.5));for(let i=0;i<(b-a)*2;i++){const t=i/((b-a)*2);q.P(a+i/2,y+tief*4*t*(1-t),'#4a3a30')}
    for(let i=0;i<=n;i++){const t=(i+.0)/n,yy=y+tief*4*t*(1-t);q.R(a+(b-a)*t-.5,yy+.5,1,1,(F.lampen??['#ffd36a','#ff9a6a','#fff0b8'])[i%3]);q.P(a+(b-a)*t-.5,yy+.5,'#fff8e0')}},licht:([a,b,y,t=2.5])=>[[(a+b)/2,y+t,8]]},
  /* Fähnchen auf einer Stange. y: Fuß der Stange */
  fahne:{male(q,[x,y],F){q.R(x-.25,y-7,.5,7.5,DUNKEL);q.R(x+.25,y-7,4,1.5,F.fahne??'#c84a5a');q.R(x+.25,y-5.5,2.5,1,dunkler(F.fahne??'#c84a5a',.15));q.R(x+.25,y-7,4,.5,heller(F.fahne??'#c84a5a',.3))},licht:()=>[]},
  kamin:{male(q,[x,y,h=6],F){const s=F.stein;q.R(x-1.5,y-h,3,h+1,s);q.R(x-1.5,y-h,.5,h+1,heller(s,.25));q.R(x+.5,y-h,1,h+1,dunkler(s,.3));q.R(x-2,y-h-1,4,1.5,dunkler(s,.3));q.R(x-2,y-h-1,4,.5,heller(s,.35))},licht:()=>[]},
  /* Rundes Fenster in Fels oder Hügel */
  luke:{male(q,[x,y,r=2.2],F){q.D(x,y,r,F.holz);q.D(x,y,r-.6,F.glas);q.R(x-.25,y-r+.5,.5,2*r-1,dunkler(F.holz,.3));q.R(x-r+.5,y-.25,2*r-1,.5,dunkler(F.holz,.3))},licht:([x,y])=>[[x,y,6]]},
  /* Dasselbe noch einmal, kleiner und dahinter: zweiter Hügel, zweites Nest, zweiter Pilz. mass: Größe zum großen */
  zwilling:{hinten:true,male(q,[dx,mass],F,{nochmal}){nochmal(dx,mass)},licht:()=>[]}
};

/* Ein Stockwerk: das Band zwischen y0 (oben) und y1 (unten) kommt noch einmal dazu, alles darüber rückt hoch.
   spalten: nur dieser Bereich wächst (ein Turm einer Burg). leer: Bereiche, die im neuen Stockwerk frei bleiben (was neben dem Haus steht).
   decke: [von, bis, quelle] überdeckt mit Wand von woanders (wo vorn etwas vor der Wand steht). px: Pixel je Einheit */
let hilfe=null;
export function setzeStock(c,fx,fy,k,[y0,y1,{spalten=null,leer=[],decke=[]}={}]){
  const W=c.canvas.width,H=c.canvas.height,s=2*k,X=x=>Math.max(0,Math.min(W,Math.round(fx+x*s))),Y=y=>Math.round(fy+y*s);
  hilfe??=document.createElement('canvas');if(hilfe.width<W||hilfe.height<H){hilfe.width=Math.max(W,hilfe.width);hilfe.height=Math.max(H,hilfe.height)}
  const h=hilfe.getContext('2d');h.clearRect(0,0,hilfe.width,hilfe.height);h.drawImage(c.canvas,0,0);
  const a=Y(y0),b=Y(y1),d=b-a,xa=spalten?X(spalten[0]):0,xb=spalten?X(spalten[1]):W,w=xb-xa;
  c.save();c.imageSmoothingEnabled=false;
  c.clearRect(xa,0,w,a);
  c.drawImage(hilfe,xa,d,w,a-d,xa,0,w,a-d);                 // alles darüber, um das Stockwerk höher
  c.clearRect(xa,a-d,w,d);c.drawImage(hilfe,xa,a,w,d,xa,a-d,w,d);   // das Band noch einmal
  for(const [von,bis] of leer)c.clearRect(X(von),a-d,X(bis)-X(von),d);
  for(const [von,bis,q] of decke){c.clearRect(X(von),a-d,X(bis)-X(von),d);c.drawImage(hilfe,X(q),a,X(bis)-X(von),d,X(von),a-d,X(bis)-X(von),d)}
  c.restore();
}
/* Dieselbe Verschiebung für Lichter und Rauch: was über dem Band liegt, rückt hoch, was darin liegt, gibt es zweimal */
export function hebeLichter(liste,[y0,y1,{spalten=null,leer=[]}={}]){
  const h=y1-y0,out=[];
  for(const l of liste){const [x,y]=l,drin=!spalten||(x>=spalten[0]&&x<=spalten[1]);
    if(!drin||y>=y1)out.push(l);
    else if(y<y0)out.push([x,y-h,...l.slice(2)]);
    else{out.push(l);if(!leer.some(([a,b])=>x>=a&&x<=b))out.push([x,y-h,...l.slice(2)])}}
  return out;
}
