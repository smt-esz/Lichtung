/* Eigene Bauwerke der Fantasy-Welt (Paket 11b, Leitfiguren). Gleicher Pinsel und gleiche Einheiten wie bauwerke.js:
   Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln, nach oben negativ. Ein Bauplatz ist etwa 48 Einheiten breit.

   Stufen entstehen aus einem Bauplan (bau):
   koerper(o, u, licht) zeichnet Mauern, Türen und Fenster, dach(o) Dächer, Kronen und Zier.
   Grund: Grundriss und Baumaterial. Wände: der Körper bis etwa zur halben Höhe, mit Gerüst.
   Dach: der ganze Körper, Fenster dunkel, Gerüst oben. Fertig: alles, Fenster leuchten. */
import {HOLZ as H,STEIN as S,SCHATTEN,LAUB,SCHNEE,SCHNEED,WASSER as Wa} from './farben.js';
import {sockel,stapel,steinhaufen,dach as satteldach} from './bauwerke.js';
import {mauer as steinmauer,kuppel as lichtkuppel,quer,heller,dunkler,misch,flaeche} from './neustil.js';
import {baum as krBaum} from './krone.js';

/* ---------- Farben ---------- */
export const BURGSTEIN={m:'#9c98a4',d:'#6f6b7a',l:'#bcb8c2',ll:'#d8d4dc'};
export const NACHTSTEIN={m:'#3e3c54',d:'#2a2940',l:'#56547a',ll:'#7472a0'};
export const DUNKELSTEIN={m:'#56525e',d:'#3c3944',l:'#706c7a',ll:'#8a8694'};
export const FELS={m:'#7c7068',d:'#58504a',l:'#9c9086',ll:'#b8ac9e'};
export const EIS={m:'#a6d2ea',d:'#78aed0',l:'#cfeaf7',ll:'#f2fbff',tief:'#5a8eb8'};
export const MARMOR={m:'#e4e0ea',d:'#bcb6c8',l:'#f4f2f8',ll:'#ffffff'};
export const SCHIEFER={roof:'#41568a',roofD:'#2f3e68',roofL:'#5d74ac'};
export const VIOLETT={roof:'#5e3e90',roofD:'#44296c',roofL:'#8062b6'};
export const NACHTDACH={roof:'#2c2a48',roofD:'#1c1a30',roofL:'#4a4874'};
export const EISDACH={roof:'#6aa6d0',roofD:'#4a82b0',roofL:'#a8d8f0'};
export const RIED={roof:'#b8924a',roofD:'#8e6c32',roofL:'#d6b46a'};
export const GOLD='#f2c94c',GOLDD='#b8862a',GOLDL='#fff0a8';
export const ROT='#c43a4a',ROTD='#8a2632';
export const GLUT='#f2d488',GLUTL='#fff6d8',DUNKEL='#2e2622';
export const GRAS=['#5c8a38','#4a7a2e','#78a848','#9ac860'];

/* ---------- Bausteine ---------- */
/* Seit Paket 28e im neuen Stil: Steine einzeln mit Lichtkante, Licht von oben links */
export function mauer(o,x,y,w,h,P){
  steinmauer(o,x,y,w,h,P,{seed:Math.round(x*3+y)});
  o.R(x,y,w,.5,heller(P.l,.2));o.R(x+w-.5,y,.5,h,dunkler(P.d,.15));
}
export function zinnen(o,x,y,w,P){
  for(let i=x;i<x+w-1;i+=3.5){for(let k=0;k<2;k+=.5)o.R(i+k,y-2,.5,2,quer(P.m,(k+.25)/2));o.R(i,y-2,2,.5,P.ll??P.l);o.R(i+1.5,y-2,.5,2,P.d)}
  o.R(x,y-.5,w,.5,P.d);
}
/* Kegeldach: Spitze oben, Traufe bei yb, halbe Breite hw. Ziegelreihen, links im Licht, rechts im Schatten */
export function kegel(o,cx,yb,hw,h,F,{sterne=null}={}){
  const n=Math.round(h*2);
  for(let i=0;i<n;i++){const yy=yb-h+i/2,t=(i+1)/n,w=Math.max(.5,hw*t),reihe=i%3===2;
    for(let k=0;k<w*2;k+=.5){let c=quer(F.roof,(k+.25)/(w*2),true);if(reihe)c=dunkler(c,.25);else if(i%3===0&&((k+i*.75)%2.5)<.5)c=dunkler(c,.12);o.R(cx-w+k,yy,.5,.5,c)}}
  o.R(cx-hw-.5,yb-.5,hw*2+1,1,dunkler(F.roofD,.2));o.R(cx-hw-.5,yb-.5,hw*.8,.5,F.roofL);
  if(sterne)for(let k=0;k<Math.floor(h/3);k++){const t=.3+((k*37)%60)/100,w=hw*t;o.P(cx-w*.8+((k*53)%100)/100*w*1.6,yb-h+t*h,sterne)}
}
export function fenster(o,x,y,w,h,licht,{glas=GLUT,rahmen='#3a2c26'}={}){
  o.R(x,y+.5,w,h-.5,rahmen);o.R(x+.5,y,w-1,.5,rahmen);o.R(x,y+.5,.5,h-.5,heller(rahmen,.25));
  const gx=x+.5,gy=y+1,gw=w-1,gh=h-1.5;
  if(licht){o.R(gx,gy,gw,gh,glas);o.R(gx,gy,gw,.5,GLUTL);o.R(gx,gy,.5,gh,heller(glas,.4));o.R(gx+gw-.5,gy+.5,.5,gh-.5,misch(glas,'#a06a30',.3))}
  else{o.R(gx,gy,gw,gh,DUNKEL);o.R(gx,gy,gw,.5,'#4a4250');if(gw>1&&gh>1.5)o.P(gx+gw-1,gy+.5,'#6a6478')}
  if(w>2)o.R(x+w/2-.25,y+1,.5,h-1.5,rahmen);
  o.R(x-.25,y+h-.5,w+.5,.5,dunkler(rahmen,.2));
}
export function rundfenster(o,cx,cy,r,licht,{glas=GLUT,rahmen='#5a3a20'}={}){
  o.D(cx,cy,r,rahmen);o.D(cx,cy,r-.5,licht?glas:DUNKEL);if(licht)o.D(cx-r*.2,cy-r*.2,Math.max(.5,r-1.2),heller(glas,.3));
  o.R(cx-r+.5,cy-.25,2*r-1,.5,rahmen);o.R(cx-.25,cy-r+.5,.5,2*r-1,rahmen);
  if(licht)o.P(cx-r*.45,cy-r*.45,GLUTL);
}
export function bogentuer(o,x,y,w,h,f='#5c3b22',rahmen='#3a2618'){
  o.R(x,y+1,w,h-1,rahmen);o.R(x+.5,y+.5,w-1,.5,rahmen);o.R(x+1,y,w-2,.5,rahmen);
  for(let k=.5;k<w-.5;k+=.5)o.R(x+k,y+1.5,.5,h-1.5,quer(f,(k-.25)/(w-1)));o.R(x+1,y+1,w-2,.5,heller(f,.15));
  for(let i=x+2;i<x+w-1;i+=2)o.R(i,y+1.5,.5,h-1.5,rahmen);
  o.R(x+.5,y+1.5,w-1,.5,dunkler(f,.35));o.P(x+w-1.5,y+h*.55,GOLD);o.P(x+w-1.5,y+h*.55-.5,GOLDL);
}
export function fahne(o,x,y,f=ROT,lang=3){o.R(x-.25,y-5,.5,5,'#4a3a2a');o.R(x+.25,y-5,lang,1.5,f);o.R(x+.25,y-3.5,lang*.66,.5,f);o.P(x+.25,y-5,'#f08088')}
export function stern(o,x,y,f=GLUTL){o.P(x,y,f);o.P(x-.5,y,f);o.P(x+.5,y,f);o.P(x,y-.5,f);o.P(x,y+.5,f)}
/* Sichel: Kreis, aus dem ein versetzter Kreis ausgespart ist (Pixel für Pixel) */
export function sichel(o,cx,cy,r,f){for(let y=-r;y<=r;y+=.5)for(let x=-r;x<=r;x+=.5){if(x*x+y*y<=r*r&&((x-r*.55)**2+(y+r*.2)**2)>(r*.85)**2)o.P(cx+x,cy+y,f)}}
/* Halbe Ellipse, nur oberhalb von y0 (Hügel, Kuppel) */
export function kuppel(o,cx,y0,rx,ry,f){for(let yy=y0-ry;yy<y0;yy+=.5){const dy=(y0-yy-.25)/ry,hw=rx*Math.sqrt(Math.max(0,1-dy*dy));if(hw>.2)o.R(cx-hw,yy,hw*2,.5,f)}}

/* ---------- Bauplan zu Stufen ---------- */
const schatten=(u,b)=>u.E(1,0,b+3,3.5,SCHATTEN);
/* Alles oberhalb von y (Einheiten) wieder löschen. Jede Grafik hat ihre eigene Zeichenfläche, darum geht das. */
function schneide(o,y){const c=o.flaeche;c.clearRect(0,0,c.canvas.width,o.fy+Math.round(y*2*(o.k??1)))}
function geruest(o,x1,x2,y){
  for(const x of [x1,x2]){o.R(x,y,1,-y,H.post);o.R(x,y,.5,-y,H.postL)}
  o.R(x1-1,y,x2-x1+3,1,H.plank);o.R(x1-1,y,x2-x1+3,.5,H.plankL);
  o.L(x1+1,-1,x1+5,y+1,H.postD,.5);o.L(x2,-1,x2-4,y+1,H.postD,.5);
}
export function bau({breite,hoehe,koerper,dach,grund,lichter,rauch,mass,licht,geruestX}){
  const [gx1,gx2]=geruestX??[-breite+1,breite-2];
  return {breite,lichter,rauch,mass,licht,stufen:[
    (o,u)=>{schatten(u,breite);if(grund)grund(o,u);else{sockel(o,-breite,-2,breite*2,2);steinhaufen(o,-breite+8,-3);stapel(o,breite-14,-4)}},
    (o,u)=>{schatten(u,breite);koerper(o,u,false,1);const y=-Math.round(hoehe*.5);schneide(o,y);geruest(o,gx1,gx2,y);stapel(o,breite-12,-1.5)},
    (o,u)=>{schatten(u,breite);koerper(o,u,false,2);const y=-hoehe-2;geruest(o,gx1,gx2,y)},
    (o,u)=>{schatten(u,breite);koerper(o,u,true,3);dach(o,u)}
  ]};
}

/* ---------- Burg ---------- */
const BURG=bau({breite:24,hoehe:30,mass:{b:64,h:60,fuss:8},
  lichter:[[-19,-22,5],[19,-22,5],[0,-29,5],[0,-8,6]],
  koerper(o,u,licht){
    sockel(o,-25,-2,50,2,);
    mauer(o,-9,-36,18,16,BURGSTEIN);zinnen(o,-9,-36,18,BURGSTEIN);fenster(o,-1.5,-32,3,5,licht);
    mauer(o,-15,-20,30,18,BURGSTEIN);zinnen(o,-15,-20,30,BURGSTEIN);
    for(const x of [-24,14]){mauer(o,x,-30,10,28,BURGSTEIN);o.R(x,-30,10,1,BURGSTEIN.d);fenster(o,x+3.5,-25,3,5,licht);fenster(o,x+3.5,-14,3,4,licht)}
    o.R(-5,-14,10,12,'#3a2c26');bogentuer(o,-4.5,-13.5,9,11.5,licht?'#6a4428':'#4a3020');
    if(licht){o.R(-3.5,-9,7,.5,'#2a1c14');o.R(-3.5,-6,7,.5,'#2a1c14')}
    o.R(-8,-11,1.5,2,'#4a3a2a');o.R(6.5,-11,1.5,2,'#4a3a2a');
  },
  dach(o){
    kegel(o,-19,-30,7,13,SCHIEFER);kegel(o,19,-30,7,13,SCHIEFER);
    fahne(o,-19,-43);fahne(o,19,-43);
    o.R(-14,-18,1.5,6,ROT);o.R(12.5,-18,1.5,6,ROT);o.P(-13.5,-16,GOLD);o.P(13,-16,GOLD);
    o.P(-12,-15.5,'#fff');
  }
});

/* ---------- Drachenreiter-Festung (auf einer Klippe, mit Horst für die Drachen) ---------- */
function klippe(o,x,y,w,h){
  o.R(x,y,w,h,FELS.m);
  for(let i=0;i<w;i+=3){const t=((i*7)%5)/2;o.R(x+i,y-t,3,t+.5,FELS.m);o.R(x+i,y-t,3,.5,FELS.l)}
  for(let i=0;i<9;i++){const xx=x+2+((i*13)%(w-4)),yy=y+1.5+((i*5)%(h-2));o.R(xx,yy,.5,2,FELS.d);o.R(xx+.5,yy+1.5,1.5,.5,FELS.d)}
  o.R(x,y,.5,h,FELS.l);o.R(x+w-1,y,1,h,FELS.d);o.R(x,y+h-1,w,1,FELS.d);
}
const FESTUNG=bau({breite:24,hoehe:38,mass:{b:64,h:64,fuss:8},geruestX:[-19,20],
  lichter:[[-10,-21,5,'255,170,90'],[4,-21,5,'255,170,90'],[15,-35,5,'255,170,90']],
  grund(o,u){klippe(o,-24,-10,48,10);steinhaufen(o,-12,-11);stapel(o,6,-12)},
  koerper(o,u,licht){
    klippe(o,-24,-10,48,10);
    mauer(o,-20,-28,30,18,DUNKELSTEIN);zinnen(o,-20,-28,30,DUNKELSTEIN);
    for(const x of [-12,2])fenster(o,x,-24,3,6,licht,{glas:'#f4a858'});
    o.R(-5,-17,6,7,'#241c1a');bogentuer(o,-4.5,-17,5,7,'#4a2a20');
    mauer(o,10,-44,10,34,DUNKELSTEIN);o.R(10,-44,10,1,DUNKELSTEIN.d);
    fenster(o,13.5,-38,3,5,licht,{glas:'#f4a858'});fenster(o,13.5,-27,3,5,licht,{glas:'#f4a858'});
    /* Horst: Steinplatte, die links aus der Mauer ragt */
    o.R(-27,-30,10,2,DUNKELSTEIN.m);o.R(-27,-30,10,.5,DUNKELSTEIN.ll);o.R(-27,-28.5,10,.5,DUNKELSTEIN.d);
    o.L(-24,-28,-20,-23,DUNKELSTEIN.d,1);
  },
  dach(o){
    kegel(o,15,-44,7,12,{roof:'#5a2630',roofD:'#3e1820',roofL:'#843a46'});
    o.R(14.75,-60,.5,4,'#2a2028');o.R(15.25,-60,4,1.5,ROT);o.R(15.25,-58.5,2.5,.5,ROT);
    for(const x of [-16,-7,6]){o.R(x,-27,2.5,8,ROT);o.R(x,-27,2.5,.5,ROTD);o.R(x+.5,-20,1.5,1,ROT);o.P(x+1,-24.5,GOLD);o.P(x+1,-24,GOLD)}
    /* kleiner Drache auf dem Horst */
    const D='#b8403a',DD='#7a2a26',DL='#de6a52';
    o.E(-22,-32.5,3,1.6,D);o.R(-25.5,-35,2,2.5,D);o.R(-27,-36,2.5,1.5,D);o.P(-26.5,-35.5,'#ffd860');
    o.L(-21,-33,-17,-38,DD,.7);o.L(-17,-38,-18,-33.5,DD,.5);o.E(-19,-35,1.6,1.4,DL);
    o.L(-19,-31.5,-16,-30.5,D,.7);o.R(-15.5,-31,1.5,.5,D);
  }
});

/* ---------- Zauberturm ---------- */
const TURMSTEIN={m:'#a8a0b8',d:'#7c7290',l:'#c6bed4',ll:'#ddd6e8'};
const ZAUBERTURM=bau({breite:12,hoehe:42,mass:{b:64,h:66,fuss:8},geruestX:[-10,9],
  lichter:[[-1.5,-12,5,'200,170,255'],[2.5,-25,5,'200,170,255'],[-2.5,-35,5,'200,170,255']],
  grund(o){sockel(o,-10,-2,20,2);steinhaufen(o,-4,-3);stapel(o,3,-4)},
  koerper(o,u,licht){
    sockel(o,-10,-2,20,2);
    mauer(o,-7,-42,14,40,TURMSTEIN);
    o.R(-7,-15,14,1,TURMSTEIN.d);o.R(-7,-29,14,1,TURMSTEIN.d);o.R(-7,-42,1.5,40,TURMSTEIN.ll);o.R(4.5,-42,2.5,40,TURMSTEIN.d);
    const g='#c8b0ff';
    fenster(o,-3,-14,3,5,licht,{glas:g});fenster(o,1,-27,3,5,licht,{glas:g});fenster(o,-4,-37,3,5,licht,{glas:g});
    bogentuer(o,-2.5,-9,5,7,'#4a3070');
    /* Balkon */
    o.R(-10,-30,20,1.5,TURMSTEIN.m);o.R(-10,-30,20,.5,TURMSTEIN.ll);for(let x=-9.5;x<10;x+=2)o.R(x,-33,.5,3,'#4a3a5a');o.R(-10,-33,20,.5,'#4a3a5a');
  },
  dach(o){
    kegel(o,0,-42,10.5,18,VIOLETT,{sterne:GOLD});
    for(const [x,y] of [[-3,-50],[2,-46],[-1,-55],[4,-44.5],[-5.5,-44.5]])stern(o,x,y,GOLDL);
    o.R(-.25,-63,.5,3,GOLDD);sichel(o,0,-64.5,2,GOLD);
    stern(o,-9,-52);stern(o,9,-58);
  }
});

/* ---------- Hügelhaus mit runder Tür ---------- */
function erdhuegel(o,gras){
  kuppel(o,0,0,23,19,'#6a5030');kuppel(o,0,0,21,17,'#7c6038');
  if(gras){kuppel(o,0,-5,22,14,GRAS[1]);kuppel(o,-1,-6,20,12.5,GRAS[0]);kuppel(o,-3,-9,14,8.5,GRAS[2]);
    for(let i=0;i<26;i++){const x=-18+((i*29)%36),y=-4-((i*17)%14);if(Math.abs(x)<20-((-y)*.6))o.R(x,y,.5,1,i%3?GRAS[3]:GRAS[1])}}
}
const HUEGELHAUS=bau({breite:22,hoehe:16,rauch:[11,-22],
  lichter:[[-13,-7,5],[11,-7,5]],
  grund(o){o.R(-20,-1.5,40,1.5,'#6a5030');o.R(-20,-1.5,40,.5,'#8a7048');steinhaufen(o,-12,-2);stapel(o,5,-3)},
  koerper(o,u,licht,stufe){
    erdhuegel(o,stufe===3);
    /* Mauerring um die Tür */
    o.D(-1,-6,6.5,'#8a8274');o.D(-1,-6,6,'#a49c8c');for(let i=0;i<10;i++){const a=Math.PI+i*Math.PI/9;o.P(-1+Math.cos(a)*6,-6+Math.sin(a)*6,'#6e675c')}
    o.D(-1,-6,5,'#3a2a1a');o.D(-1,-6,4.5,'#3f7a3a');o.D(-1,-6.3,4,'#4a8a44');
    for(let x=-4;x<3;x+=1.5)o.R(x,-10,.5,8.5,'#2e5e2a');
    o.R(-6,-1.5,10,1.5,'#3a2a1a');
    o.D(-1,-6,.7,GOLD);o.P(-1.25,-6.25,GOLDL);
    rundfenster(o,-13,-7,2.5,licht);rundfenster(o,11,-7,2.5,licht);
    o.R(-3,0,4,.5,'#9a9282');o.R(-4,.5,6,.5,'#8a8274');
  },
  dach(o){
    /* Kamin und Blumen */
    o.R(9,-22,3.5,6,S.m);o.R(9,-22,3.5,.5,S.l);o.R(9,-22,.5,6,S.l);o.R(8.5,-23,4.5,1.5,S.d);
    for(let i=0;i<9;i++){const x=-19+i*4.6+((i*3)%2),y=-2.5-((i*5)%3)*.5;o.R(x,y,.5,1.5,GRAS[1]);o.D(x+.25,y-.5,.8,['#f2b8d0','#f6e27a','#e88aa8','#ffffff'][i%4])}
    o.R(-11,-15,.5,1.5,GRAS[1]);o.D(-10.75,-15.5,.8,'#f6e27a');o.R(6,-17,.5,1.5,GRAS[1]);o.D(6.25,-17.5,.8,'#e88aa8');
  }
});

/* ---------- Gasthaus am Hügel ---------- */
const FACHWERK={wall:'#e6d6b4',wallD:'#c2b08c',beam:'#5a3a22'};
const GASTHAUS=bau({breite:24,hoehe:34,mass:{b:64,h:60,fuss:8},rauch:[-13,-44],geruestX:[-22,8],
  lichter:[[-14,-7,6],[2,-7,6],[-14,-19,5],[-4,-19,5],[4,-19,5]],
  koerper(o,u,licht,stufe){
    /* Hügel rechts dahinter */
    kuppel(o,13,0,13,18,'#7c6038');if(stufe===3){kuppel(o,13,-3,13,14,GRAS[1]);kuppel(o,12,-4,11,12,GRAS[0]);kuppel(o,10,-7,7,7,GRAS[2])}
    sockel(o,-23,-2,32,2);
    mauer(o,-22,-13,30,11,S);
    o.R(-22,-25,30,12,FACHWERK.wall);o.R(-22,-25,30,1,FACHWERK.wallD);
    for(const x of [-22,-12,-2,7])o.R(x,-25,1,12,FACHWERK.beam);o.R(-22,-14,30,1,FACHWERK.beam);o.R(-22,-25,30,1,FACHWERK.beam);
    for(const [a,b] of [[-21,-11],[-11,-1],[-1,7]]){o.L(a,-14,b,-24,FACHWERK.beam,.5)}
    fenster(o,-16,-23,4,5,licht);fenster(o,-6,-23,4,5,licht);fenster(o,2,-23,4,5,licht);
    o.R(-17,-10,6,6,'#3a2c26');o.R(-16.5,-9.5,5,5,licht?GLUT:DUNKEL);o.R(-14.25,-9.5,.5,5,'#3a2c26');o.R(-16.5,-7.25,5,.5,'#3a2c26');
    o.R(-1,-10,6,6,'#3a2c26');o.R(-.5,-9.5,5,5,licht?GLUT:DUNKEL);o.R(1.75,-9.5,.5,5,'#3a2c26');o.R(-.5,-7.25,5,.5,'#3a2c26');
    bogentuer(o,-8.5,-11,6,9,'#6a4428');
    /* Fässer und Bank */
    for(const x of [-26,10]){o.R(x,-4.5,3,4.5,'#8a5a30');o.R(x,-4.5,3,.5,'#b07a44');o.R(x,-3,3,.5,'#4a3020');o.R(x,-1.5,3,.5,'#4a3020')}
  },
  dach(o){
    satteldach(o,-25,-38,36,14,RIED);
    for(let x=-24;x<11;x+=2)o.R(x,-25,.5,1.5,RIED.roofD);
    o.R(-15,-44,4,7,S.m);o.R(-15,-44,.5,7,S.l);o.R(-15.5,-45,5,1.5,S.d);
    /* Laterne über der Tür */
    o.R(-3,-13,3,.5,'#3a2a20');o.R(-1.5,-12.5,.5,1,'#3a2a20');o.R(-2.25,-11.5,2,2,'#3a2a20');o.R(-1.75,-11,1,1,GLUT);
    for(let i=0;i<5;i++){o.D(-22+i*7,-1,.8,['#f2b8d0','#f6e27a','#e88aa8'][i%3])}
  }
});

/* ---------- Baumschloss ---------- */
const RINDE={m:'#6e4c34',d:'#4e3424',l:'#8e6a4a'};
const BAUMSCHLOSS=bau({breite:22,hoehe:30,mass:{b:64,h:68,fuss:8},geruestX:[-9,8],
  lichter:[[-2,-17,5,'255,220,150'],[3,-27,5],[-16,-31,4],[16,-38,4]],
  grund(o){o.E(0,-1,10,2,RINDE.d);o.E(0,-1.5,8,1.5,RINDE.m);steinhaufen(o,-14,-2);stapel(o,8,-3)},
  koerper(o,u,licht){
    /* Wurzeln und Stamm */
    for(const [a,b] of [[-11,-1],[-8,-2],[8,-2],[11,-1]])o.L(a,b,0,-8,RINDE.m,1.5);
    flaeche(o,-6,-40,12,39,j=>Math.floor(j)%7===3?RINDE.d:RINDE.m,true);for(let i=0;i<12;i++){const x=-5+((i*7)%10);o.R(x,-38+i*3,.5,2.5,RINDE.d);o.R(x+.5,-38+i*3,.5,2.5,heller(RINDE.m,.12))}
    /* Äste zu den Türmchen */
    o.L(-4,-26,-15,-30,RINDE.m,1.5);o.L(4,-33,15,-37,RINDE.m,1.5);
    for(const [x,y] of [[-19,-34],[12,-41]]){mauer(o,x,y,7,6,BURGSTEIN);fenster(o,x+2.5,y+1,2,3.5,licht)}
    bogentuer(o,-3,-10,6,9,'#5e3a6e');
    fenster(o,-3.5,-20,3,5,licht);rundfenster(o,3,-27,1.8,licht);
    o.R(-6,-13,1,.5,RINDE.d);
  },
  dach(o){
    {const set=(x,y,f)=>o.R(x,y,1,1,f),P=['#1e3a1a','#2c4e24',LAUB[1],LAUB[0],LAUB[2],LAUB[3]];krBaum(set,-10,-33.5,10,'laub',17,{P,stamm:false});krBaum(set,10,-35.5,10,'laub',23,{P,stamm:false});krBaum(set,0,-37,13,'laub',29,{P,stamm:false})}
    for(let i=0;i<14;i++)o.P(-15+((i*23)%30),-56+((i*11)%14),i%2?LAUB[3]:'#f2b8d0');
    for(const [x,y] of [[-15.5,-34],[15.5,-41]]){kegel(o,x,y,4.5,8,VIOLETT);fahne(o,x,y-8,'#e8c84a',2.5)}
    for(let i=0;i<5;i++)stern(o,-14+i*7,-60+((i*3)%4),GLUTL);
  }
});

/* ---------- Elfenhaus am Wasserfall ---------- */
const ELFWAND={wall:'#eef0f2',wallD:'#c8d0d8',stuetze:'#b8c4cc'};
const SILBERDACH={roof:'#78a2ba',roofD:'#557e98',roofL:'#a8cade'};
function geschwungen(o,cx,ytop,yb,hw,F){for(let yy=ytop;yy<yb;yy+=.5){const t=(yy-ytop)/(yb-ytop),w=2+hw*t*t;o.R(cx-w,yy,w*2,.5,F.roof);o.R(cx+w*.3,yy,w*.7,.5,F.roofD);o.R(cx-w,yy,1,.5,F.roofL)}
  o.R(cx-hw-2.5,yb-.5,hw*2+5,1,F.roofD);o.R(cx-hw-3.5,yb-1.5,1.5,1,F.roofL);o.R(cx+hw+2,yb-1.5,1.5,1,F.roofD)}
const ELFENHAUS=bau({breite:24,hoehe:30,mass:{b:64,h:58,fuss:8},geruestX:[-20,4],
  lichter:[[-14,-12,5,'220,240,255'],[-4,-12,5,'220,240,255'],[-9,-24,4,'220,240,255']],
  koerper(o,u,licht){
    /* Fels mit Wasserfall */
    u.E(14,0,10,3,Wa.d);u.E(14,-.3,9,2.4,Wa.m);u.R(9,-1,3,.5,Wa.l);u.R(16,0,2,.5,Wa.ll);
    o.R(6,-36,18,30,FELS.m);for(let i=0;i<7;i++){o.R(7+((i*5)%15),-34+i*4.5,3,.5,FELS.d);o.R(7+((i*7)%14),-32+i*4,.5,2,FELS.l)}
    o.R(6,-36,18,1,FELS.l);o.R(23,-36,1,30,FELS.d);
    for(let i=0;i<8;i++)o.R(6+i*2.3,-37-((i*3)%3),2,1.5+((i*3)%3),i%2?GRAS[1]:GRAS[0]);
    o.R(11,-36,6,31,Wa.m);o.R(11.5,-36,1,31,Wa.l);o.R(14,-36,.5,31,Wa.ll);o.R(15.5,-36,1,31,Wa.d);
    for(let i=0;i<6;i++)o.R(12+((i*3)%4),-33+i*5,1,1.5,Wa.ll);
    o.E(14,-5,5,2,'#f2f8fc');o.D(10,-5,1.4,'#ffffff');o.D(18,-5.5,1.2,'#ffffff');
    /* Haus */
    sockel(o,-22,-2,26,2);
    o.R(-20,-20,22,18,ELFWAND.wall);o.R(-20,-20,22,1,ELFWAND.wallD);o.R(1,-20,1,18,ELFWAND.wallD);
    for(const x of [-20,-10,1])o.R(x,-20,1,18,ELFWAND.stuetze);
    fenster(o,-17,-17,4,9,licht,{glas:'#d8f0ff',rahmen:'#5a7080'});fenster(o,-7,-17,4,9,licht,{glas:'#d8f0ff',rahmen:'#5a7080'});
    o.R(-18,-27,14,7,ELFWAND.wall);o.R(-18,-27,14,.5,ELFWAND.wallD);rundfenster(o,-11,-24,2,licht,{glas:'#d8f0ff',rahmen:'#5a7080'});
    /* Steg zum Wasser */
    o.R(2,-5,9,1.5,H.plank);o.R(2,-5,9,.5,H.plankL);o.R(3,-3.5,.5,3,H.post);o.R(9,-3.5,.5,3,H.post);
  },
  dach(o){
    geschwungen(o,-11,-39,-27,9,SILBERDACH);geschwungen(o,-9,-27,-20,10,SILBERDACH);
    o.R(-11.25,-43,.5,4,GOLD);o.D(-11,-43.5,1,GOLD);o.E(-11,-41,1.5,.7,'#8ac870');
    for(const x of [-21,2])o.E(x,-20.5,1,1.5,'#8ac870');
  }
});

/* ---------- Hexenhaus ---------- */
const HEXHOLZ={m:'#4a3a34',d:'#2e2420',l:'#645048'};
const HEXDACH={roof:'#3a2c4a',roofD:'#261c34',roofL:'#564468'};
const GIFT='#9ae86a',GIFTL='#e0ffc8';
const HEXENHAUS=bau({breite:20,hoehe:20,rauch:[4,-36],geruestX:[-16,10],
  lichter:[[-9,-9,5,'150,240,110'],[4,-10,5,'150,240,110'],[-2,-24,4,'150,240,110']],
  licht:null,
  koerper(o,u,licht){
    sockel(o,-17,-2,30,2);
    /* schiefe Wand: jede Zeile etwas versetzt */
    for(let yy=-18;yy<-2;yy+=.5){const v=(yy+2)*-.12;o.R(-15+v,yy,27,.5,HEXHOLZ.m);o.R(-15+v,yy,1,.5,HEXHOLZ.l);o.R(11+v,yy,1,.5,HEXHOLZ.d);if(((yy*2)|0)%5===0)o.R(-15+v,yy,27,.5,HEXHOLZ.d)}
    o.R(-12,-12,6,6,HEXHOLZ.d);o.R(-11.5,-11.5,5,5,licht?GIFT:DUNKEL);o.R(-9.25,-11.5,.5,5,HEXHOLZ.d);if(licht)o.P(-11,-11,GIFTL);
    o.R(1.5,-14,5,6,HEXHOLZ.d);o.R(2,-13.5,4,5,licht?GIFT:DUNKEL);o.R(2,-11.25,4,.5,HEXHOLZ.d);
    o.R(-4.5,-11,5,9,HEXHOLZ.d);o.R(-4,-10.5,4,8.5,'#5a3070');o.R(-4,-10.5,4,.5,'#7a4a98');o.P(-1,-6,GOLD);
    for(const [x,y] of [[-15,-6],[8,-5],[-13,-16]])o.E(x,y,2,1,'#5a7a3a');
  },
  dach(o){
    /* krummer, spitzer Hut */
    for(let i=0;i<44;i++){const yy=-18-i/2,t=i/44,w=Math.max(.5,17*(1-t)**1.6),c=-1-14*t*t*t;
      o.R(c-w,yy,w*2,.5,HEXDACH.roof);o.R(c+w*.3,yy,w*.7,.5,HEXDACH.roofD);o.R(c-w,yy,Math.min(1,w*.4),.5,HEXDACH.roofL);if(i%5===4)o.R(c-w,yy,w*2,.5,HEXDACH.roofD)}
    o.R(-19,-18.5,36,1,HEXDACH.roofD);
    o.R(-6,-26,4,3,'#6a4a6a');o.R(4,-22,3,2,'#4a5a3a');
    rundfenster(o,-2,-24,1.6,true,{glas:GIFT,rahmen:HEXHOLZ.d});
    o.R(3,-34,3,9,S.d);o.R(2.5,-35,4,1.5,'#4a4640');o.R(3,-34,.5,9,S.m);
    /* Kessel und Kürbisse */
    o.E(16,-3,3.5,3,'#24202a');o.R(12.5,-6,7,1,'#3a3440');o.E(16,-6,3,.8,GIFT);o.D(15,-7,.6,GIFTL);o.D(17,-8,.5,GIFT);
    o.R(13,-1,1,1.5,'#6a4a2a');o.R(18,-1,1,1.5,'#6a4a2a');o.R(14,-.5,4,.5,'#f08a2a');
    for(const [x,r] of [[-19,2],[-16,1.4]]){o.E(x,-r,r*1.2,r,'#e07a24');o.R(x-.25,-r*2-.5,.5,1,'#4a6a2a');o.R(x-.25,-r*1.6,.5,r*1.4,'#b85a18')}
  }
});

/* ---------- Eiswall ---------- */
function eisbloecke(o,x,y,w,h){
  o.R(x,y,w,h,EIS.m);
  for(let r=0,yy=y;yy<y+h;yy+=3.5,r++){const hh=Math.min(3.5,y+h-yy);o.R(x,yy,w,.5,EIS.d);for(let i=(r%2)*3;i<w;i+=6){o.R(x+i,yy,.5,hh,EIS.d);o.R(x+i+.5,yy+.5,2,.5,EIS.ll);o.P(x+i+1,yy+1,EIS.l)}}
  o.R(x,y+h-2,w,2,EIS.d);o.R(x,y+h-2,w,.5,EIS.tief);o.R(x,y,w,.5,EIS.ll);o.R(x+w-.5,y,.5,h,EIS.tief);
  for(let i=0;i<5;i++)o.L(x+3+((i*11)%(w-6)),y+2+((i*7)%(h-4)),x+4.5+((i*11)%(w-6)),y+3.5+((i*7)%(h-4)),EIS.tief,.5);
}
const EISWALL=bau({breite:24,hoehe:20,
  lichter:[[-16,-24,5,'255,170,90'],[16,-24,5,'255,170,90']],
  koerper(o){
    sockel(o,-25,-2,50,2);
    eisbloecke(o,-24,-20,48,18);
    o.R(-24,-7,4,5,EIS.tief);o.R(-23.5,-6.5,3,4,'#3a6a98');
    o.R(-24,-20,48,1,EIS.ll);
  },
  dach(o){
    zinnen(o,-24,-20,48,EIS);
    for(let i=0;i<14;i++){const x=-23+i*3.5;o.R(x,-21.5,3,1,SCHNEE);o.R(x,-20,3,.5,SCHNEED)}
    for(let i=0;i<9;i++){const x=-21+i*5.3+((i*3)%2);o.R(x,-19,.5,2+((i*5)%3),EIS.ll)}
    for(const x of [-16,16]){o.R(x-.25,-26,.5,4,'#4a3a2a');o.E(x,-27,1.3,1,'#f2a040');o.E(x,-27.6,.8,.8,'#ffe080')}
  }
});

/* ---------- Wachturm am Eiswall ---------- */
const WACHTURM=bau({breite:22,hoehe:40,mass:{b:64,h:58,fuss:8},geruestX:[1,15],
  lichter:[[8,-46,7,'255,170,90'],[8,-28,4,'255,200,130']],
  koerper(o,u,licht){
    sockel(o,-23,-2,46,2);
    eisbloecke(o,-22,-16,22,14);eisbloecke(o,14,-12,8,10);
    mauer(o,1,-40,14,38,DUNKELSTEIN);o.R(1,-40,14,1,DUNKELSTEIN.d);
    fenster(o,6.5,-31,3,5,licht,{glas:'#f4c070'});fenster(o,6.5,-20,3,4,licht,{glas:'#f4c070'});
    bogentuer(o,5.5,-10,5,8,'#4a3426');
  },
  dach(o){
    zinnen(o,1,-40,14,DUNKELSTEIN);
    for(let i=0;i<4;i++){o.R(1.5+i*3.5,-42.5,2,1,SCHNEE)}
    o.R(6,-44,4,2,'#3a3440');o.R(5.5,-44.5,5,.5,'#5a5460');o.E(8,-45.5,2,1.5,'#e8702a');o.E(8,-46.5,1.3,1.4,'#f6b040');o.E(8,-47.5,.6,.8,'#fff0b0');
    for(let i=0;i<6;i++){o.R(-21+i*3.6,-17.5,3,1,SCHNEE)}o.R(14,-13.5,8,1,SCHNEE);
  }
});

/* ---------- Eispalast ---------- */
/* Eis in Blöcken: Fläche mit Licht links, Fugen hell und bläulich, ab und zu ein Glanzstrich */
function eiswand(o,x,y,w,h,rund=false){
  flaeche(o,x,y,w,h,EIS.l,rund);
  for(let r=0;r*3<h;r++){const yy=y+r*3;if(r)o.R(x,yy,w,.5,misch(EIS.l,EIS.d,.45));for(let i=x+((r%2)*2.5)+2;i<x+w-.5;i+=5)o.R(i,yy+.5,.5,Math.min(2.5,y+h-yy-.5),misch(EIS.l,EIS.d,.35))}
  for(let i=0;i<w*h/40;i++){const px=x+((i*7)%Math.max(1,w-2))+1,py=y+((i*11)%Math.max(1,h-2))+1;o.P(px,py,EIS.ll);o.P(px+.5,py+.5,EIS.ll)}
}
const EISPALAST=bau({breite:23,hoehe:30,mass:{b:64,h:66,fuss:8},
  lichter:[[-7,-15,5,'170,230,255'],[7,-15,5,'170,230,255'],[0,-32,5,'170,230,255']],
  koerper(o,u,licht){
    eiswand(o,-23,-5,46,3);o.R(-23,-5,46,.5,EIS.ll);o.R(-23,-2.5,46,.5,EIS.d);o.R(-20,-2,40,2,EIS.m);
    for(const x of [-21,15]){eiswand(o,x,-30,6,25,true);fenster(o,x+1.5,-24,3,6,licht,{glas:'#c8f0ff',rahmen:EIS.tief})}
    eiswand(o,-15,-24,30,19);o.R(-15,-24,30,1,EIS.ll);
    for(const x of [-9,5])fenster(o,x,-20,4,10,licht,{glas:'#c8f0ff',rahmen:EIS.tief});
    o.R(-3,-13,6,8,EIS.tief);o.R(-2.5,-12.5,5,7.5,licht?'#e8fbff':'#2a4a68');o.R(-2,-13.5,4,.5,EIS.tief);
    eiswand(o,-4,-38,8,14,true);fenster(o,-1.5,-35,3,6,licht,{glas:'#c8f0ff',rahmen:EIS.tief});
  },
  dach(o){
    kegel(o,0,-38,5.5,17,EISDACH);kegel(o,-18,-30,4,12,EISDACH);kegel(o,18,-30,4,12,EISDACH);
    kegel(o,-10,-24,3,7,EISDACH);kegel(o,10,-24,3,7,EISDACH);
    for(const [x,y] of [[0,-56],[-18,-43],[18,-43]])stern(o,x,y,'#ffffff');
    for(const [x,h] of [[-22,5],[-19.5,3],[20,4],[22,6]]){o.R(x,-h,1,h,EIS.ll);o.R(x+.5,-h,.5,h,EIS.d)}
  }
});

/* ---------- Sternenhof ---------- */
const STERNKUPPEL={roof:'#2c3a7a',roofD:'#1e2858',roofL:'#4a5ca8'};
const STERNENHOF=bau({breite:23,hoehe:30,mass:{b:64,h:60,fuss:8},
  lichter:[[0,-11,6,'255,230,160'],[-16,-14,4,'255,230,160'],[16,-14,4,'255,230,160']],
  koerper(o,u,licht){
    for(let i=0;i<3;i++){o.R(-23+i,-2-i*1.2,46-i*2,1.2,i%2?MARMOR.m:MARMOR.l);o.R(-23+i,-2-i*1.2,46-i*2,.3,MARMOR.ll)}
    o.R(-20,-25,40,2,MARMOR.l);o.R(-20,-25,40,.5,MARMOR.ll);o.R(-20,-23.5,40,.5,MARMOR.d);
    for(const x of [-19,-13,12,18]){o.R(x,-23,2,18,MARMOR.m);o.R(x,-23,.5,18,MARMOR.ll);o.R(x+1.5,-23,.5,18,MARMOR.d);o.R(x-.5,-23,3,1,GOLD);o.R(x-.5,-6,3,1,MARMOR.d)}
    o.R(-10,-24,20,19,MARMOR.l);o.R(9,-24,1,19,MARMOR.d);o.R(-10,-24,20,.5,GOLD);
    o.R(-4,-15,8,10,'#5a4a30');o.R(-3.5,-14.5,7,9.5,licht?'#ffe8a8':'#2a2440');o.R(-3,-15.5,6,.5,'#5a4a30');o.R(-2,-16,4,.5,'#5a4a30');
    for(const x of [-8,5])fenster(o,x,-20,3,6,licht,{glas:'#ffe8a8',rahmen:'#5a4a30'});
    for(const x of [-16,16]){o.D(x,-14,1.5,licht?'#ffe8a8':'#3a3450')}
  },
  dach(o){
    kuppel(o,0,-24,11,10,STERNKUPPEL.roof);kuppel(o,2.5,-24,7,9,STERNKUPPEL.roofD);kuppel(o,-4,-26.5,4,5,STERNKUPPEL.roofL);
    o.R(-11,-25,22,1,GOLD);
    for(const [x,y] of [[-6,-28],[-2,-32],[3,-29],[6,-27],[0,-27],[-4,-25.8]])o.P(x,y,GOLDL);
    o.R(-.25,-38,.5,4,GOLDD);stern(o,0,-39.5,GOLD);o.P(0,-41,GOLDL);
    for(const x of [-16,16]){kuppel(o,x,-25,4,4,STERNKUPPEL.roof);o.R(x-4,-25.5,8,.5,GOLD);o.P(x,-30,GOLD)}
    for(const [x,y] of [[-22,-36],[21,-40],[-12,-44],[12,-46]])stern(o,x,y,GOLDL);
  }
});

/* ---------- Nachtpalast ---------- */
const NACHTGLAS='#c0a6ff';
const NACHTPALAST=bau({breite:23,hoehe:34,mass:{b:64,h:66,fuss:8},
  lichter:[[-8,-17,5,'190,160,255'],[8,-17,5,'190,160,255'],[0,-36,5,'190,160,255'],[-19,-26,4,'190,160,255'],[19,-26,4,'190,160,255']],
  koerper(o,u,licht){
    sockel(o,-24,-2,48,2);
    mauer(o,-16,-28,32,26,NACHTSTEIN);o.R(-16,-28,32,1,'#b8bcd0');
    for(const x of [-23,16]){mauer(o,x,-36,7,34,NACHTSTEIN);o.R(x,-36,7,1,'#b8bcd0');fenster(o,x+2,-28,3,5,licht,{glas:NACHTGLAS,rahmen:'#1a1830'});fenster(o,x+2,-16,3,5,licht,{glas:NACHTGLAS,rahmen:'#1a1830'})}
    for(const x of [-11,6])fenster(o,x,-22,5,10,licht,{glas:NACHTGLAS,rahmen:'#1a1830'});
    o.R(-4,-14,8,12,'#1a1830');o.R(-3.5,-13.5,7,11.5,licht?'#8a6ad8':'#241f3a');o.R(-3,-14.5,6,.5,'#1a1830');o.R(-.25,-13.5,.5,11.5,'#1a1830');
    mauer(o,-5,-42,10,14,NACHTSTEIN);o.R(-5,-42,10,1,'#b8bcd0');fenster(o,-1.5,-39,3,6,licht,{glas:NACHTGLAS,rahmen:'#1a1830'});
  },
  dach(o){
    kegel(o,0,-42,6.5,12,NACHTDACH);kegel(o,-19.5,-36,4.5,11,NACHTDACH);kegel(o,19.5,-36,4.5,11,NACHTDACH);
    o.R(-.25,-58,.5,4,'#c8ccdc');sichel(o,0,-59.5,2,'#e4e8f4');
    for(const x of [-19.5,19.5]){o.R(x-.25,-50,.5,3,'#c8ccdc');o.P(x,-50.5,'#e4e8f4')}
    zinnen(o,-16,-28,32,NACHTSTEIN);
    for(const [x,y] of [[-12,-48],[10,-52],[-22,-54],[22,-50],[5,-46]])stern(o,x,y,'#e8e4ff');
  }
});

export const FANTASY_BAUWERKE={
  'Burg':BURG,'Drachenreiter-Festung':FESTUNG,'Zauberturm':ZAUBERTURM,'Hügelhaus mit runder Tür':HUEGELHAUS,'Gasthaus am Hügel':GASTHAUS,
  'Baumschloss':BAUMSCHLOSS,'Elfenhaus am Wasserfall':ELFENHAUS,'Hexenhaus':HEXENHAUS,'Eiswall':EISWALL,'Wachturm am Eiswall':WACHTURM,
  'Eispalast':EISPALAST,'Sternenhof':STERNENHOF,'Nachtpalast':NACHTPALAST
};
