/* Bauwerke der anderen Gebiete (Paket 5): Flusslauf, Seeufer, Hügel, Feld, Küste, Schneeberge.
   Viele Häuser entstehen aus einer gemeinsamen Vorlage (haus), die Stufen Grund, Wände, Dach und fertig gleich aufbaut
   wie die Hütte der Lichtung. Besondere Formen (Türme, Mühle, Iglu, Brücken) haben eigene Zeichner.
   Format wie bauwerke.js. Im Schnee (Gebiet berge) liegt auf den Dächern Schnee. */
import {HOLZ as H,STEIN as S,HAUS as K,WASSER as Wa,SCHATTEN,LAUB,O,SCHNEE,SCHNEED} from './farben.js';
import {kamin,fenster,balken,putz,sockel,dielen,dach,dachGeruest,stapel,steinhaufen,bretter,zufall,schilf,teich,turmSchaft,boecke,BAUWERKE} from './bauwerke.js';
import {istTrocken} from './pinsel.js';
import {misch,heller,dunkler} from './neustil.js';

const DACH={rot:K,schiefer:{roof:'#4a5a6e',roofD:'#36425a',roofL:'#6a7a90'},dunkel:{roof:'#5a4a40',roofD:'#433630',roofL:'#7a6a5a'},
  reet:{roof:'#b8994a',roofD:'#94783a',roofL:'#d4b466'},gruen:{roof:'#4f7a5a',roofD:'#3a5c44',roofL:'#6a9a74'},blau:{roof:'#3e6a8a',roofD:'#2e5068',roofL:'#5a8aaa'}};
const WAND={putz:{wall:K.wall,wallD:K.wallD},weiss:{wall:'#f0ece2',wallD:'#d0cabd'},holz:{wall:H.plank2,wallD:H.plankD},dunkelholz:{wall:'#7a5236',wallD:'#5a3a24'},
  rot:{wall:'#a8442e',wallD:'#7e3020'},stein:{wall:S.l,wallD:S.m},rosa:{wall:'#f2d8c8',wallD:'#d8b0a0'}};

/* ---------- Vorlage Haus ---------- */
function wand(o,a,licht){
  const {w,wh,art}=a,F=WAND[art],top=-2-wh;
  sockel(o,-w-1,-2,2*w+2,2);
  /* Seit Paket 28: jede Wand links im Licht, rechts im Schatten, unter der Traufe dunkel */
  if(art==='putz'||art==='weiss'||art==='rosa')putz(o,-w,top,2*w,wh,F);
  else{for(let i=0;i<2*w;i+=.5){const t=i/(2*w);o.R(-w+i,top,.5,wh,t<.12?heller(F.wall,.12):t>.82?misch(F.wall,F.wallD,.5):F.wall)}
    o.R(-w,top,2*w,1.5,dunkler(F.wallD,.2));
    if(art==='holz'||art==='dunkelholz')for(let y=top+3;y<-2;y+=2.5){o.R(-w,y,2*w,.5,F.wallD);o.R(-w,y+.5,2*w,.5,heller(F.wall,.15))}
    else if(art==='rot')for(let x=-w+2;x<w;x+=2.5){o.R(x,top+1.5,.5,wh-1.5,F.wallD);o.R(x+.5,top+1.5,.5,wh-1.5,heller(F.wall,.12))}
    else if(art==='stein')for(let y=top+2.5,r=0;y<-2;y+=2.5,r++){o.R(-w,y,2*w,.5,F.wallD);o.R(-w,y-2,2*w,.5,heller(F.wall,.18));for(let x=-w+1+(r%2)*2;x<w;x+=4)o.R(x,y-2,.5,2,F.wallD)}}
  if(a.fachwerk){balken(o,-w,top,2,wh);balken(o,w-2,top,2,wh);balken(o,-1,top,2,wh)}
  const t=a.tuer??{x:-w+5,w:6,h:9},TF=a.tuerF??K.door;
  balken(o,t.x-.5,-3-t.h,t.w+1,1);o.R(t.x,-2-t.h,t.w,t.h,TF);o.R(t.x,-2-t.h,.5,t.h,heller(TF,.22));o.R(t.x+t.w-.5,-2-t.h,.5,t.h,dunkler(TF,.4));
  o.R(t.x,-2-t.h,t.w,.5,dunkler(TF,.35));o.R(t.x+t.w/2-.25,-2-t.h,.5,t.h,K.frame);o.P(t.x+t.w-1.5,-2-t.h/2,'#f0c850');
  for(const [x,y,fw,fh] of a.fenster??[[w-12,-11,8,6]])fenster(o,x,y,fw,fh,licht);
}
function haus(a){
  const {w,wh,dh}=a,top=-2-wh,D=DACH[a.dach??'rot'],dw=w+3;
  const schatten=u=>u.E(1,0,w+4,3.5,SCHATTEN);
  const vorher=(o,u,s,info)=>{a.vorher?.(o,u,s,info);schatten(u)};
  const schnee=(o,winter)=>{if(!winter)return;o.R(-dw,top-dh-2,2*dw,5,SCHNEE);for(let i=0;i<2*dw;i+=3)o.R(-dw+i,top-dh+3,3,(i*7)%5>2?2:1,SCHNEE);o.R(-dw,top-1.5,2*dw,1,SCHNEED)};
  return {breite:a.breite??w+1,lichter:a.lichter??[[...(a.fenster?.[0]??[w-12,-11,8,6]).slice(0,2).map((v,i)=>v+(i?3:4)),8]],rauch:a.kamin!=null?[a.kamin+3.5,top-dh-9]:undefined,stufen:[
    (o,u,info)=>{vorher(o,u,0,info);sockel(o,-w-1,-2,2*w+2,2);dielen(o,-w,-14,2*w,12);for(const x of [-w,w-2.5]){o.R(x,-16,2.5,3,H.post);o.R(x,-5,2.5,3,H.post)}stapel(o,w-12,-6);a.nachher?.(o,u,0,info)},
    (o,u,info)=>{vorher(o,u,1,info);sockel(o,-w-1,-2,2*w+2,2);dielen(o,-w,-14,2*w,12);const hinten=top-11;
      o.R(-w+2,hinten,2*w-4,13,H.back);for(let y=hinten+3;y<hinten+13;y+=3)o.R(-w+2,y,2*w-4,.5,H.backD);
      o.R(-w,hinten-2,2*w,1.5,H.post);o.R(-w,hinten-2,2.5,-hinten,H.post);o.R(w-2.5,hinten-2,2.5,-hinten,H.post);o.R(-w,top-1,2*w,1.5,H.post);
      for(const y of [-5,-8])bretter(o,-w+2.5,y,2*w-5,y===-5?H.plank:H.plank2);const t=a.tuer??{x:-w+5,w:6};o.R(t.x,-8,t.w,6,'#3a2a1c');a.nachher?.(o,u,1,info)},
    (o,u,info)=>{vorher(o,u,2,info);wand(o,a,false);dachGeruest(o,-dw,top-dh,2*dw,dh);o.R(-dw,top-5,2*dw,4.5,D.roof);o.R(-dw,top-2,2*dw,.5,D.roofD);o.R(-dw,top-1,2*dw,1,D.roofD);a.nachher?.(o,u,2,info)},
    (o,u,info)=>{const winter=info.gebietArt==='berge';vorher(o,u,3,info);wand(o,a,true);dach(o,-dw,top-dh,2*dw,dh,D);
      if(a.kamin!=null)kamin(o,a.kamin,top-dh-8,7,11,winter);
      schnee(o,winter);a.fertig?.(o,u,info);a.nachher?.(o,u,3,info)}
  ]};
}

/* ---------- Mühlrad, Wasser, Netze und anderes Zubehör ---------- */
function bachRechts(u,x){for(let y=-30;y<3;y+=.5){const t=Math.min(1,(y+30)/4,(3-y)/3),w=4*Math.max(.3,t);u.R(x-w-1,y,2*w+2,.5,Wa.ufer);u.R(x-w,y,2*w,.5,Wa.m);u.R(x-w*.3,y,w*.6,.5,Wa.d)}}
function muehlrad(o,x,y,r,ganz){o.D(x,y,r,H.postD);o.D(x,y,r-1,Wa.m);for(let k=0;k<(ganz?8:4);k++){const a=k*.785;o.L(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,H.post,.7);o.R(x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,2,2,H.plank)}o.D(x,y,1.2,H.postD)}
function netz(o,x,y){o.R(x,y-8,.7,8,H.postD);o.R(x+8,y-8,.7,8,H.postD);o.R(x,y-8,8.7,.5,H.postD);for(let i=0;i<4;i++)o.L(x+.5+i*2,y-7.5,x+1.5+i*2,y-3,'#8a8a70',.25);o.L(x+.5,y-5,x+8,y-5.5,'#8a8a70',.25);
  for(let i=0;i<3;i++){o.R(x+1.5+i*2.5,y-7.5,.5,2,'#a8b4c0');o.P(x+1.5+i*2.5,y-5.5,'#7a8590')}}
function fass(o,x,y){o.R(x-1.5,y-4,3,4,H.post);o.R(x-1.5,y-3.5,3,.5,'#4a4a4a');o.R(x-1.5,y-1.2,3,.5,'#4a4a4a');o.R(x-1.5,y-4,3,.5,H.postL)}
/* Seit Paket 21e: fern vom Wasser liegt das Boot auf Böcken */
function boot(o,x,y){if(istTrocken()){boecke(o,[x-2.5,x+2.5],y,2.2);y-=2.6}o.E(x,y-1.5,4.5,1.7,H.plank2);o.E(x,y-1.8,3.5,1,H.back);o.R(x-3.5,y-2,7,.4,H.plankL)}
function meerFleck(u,x,y,rx,ry){u.E(x,y,rx,ry,'#c4ab70');u.E(x,y-.4,rx-1,ry-.8,'#4f92b8');u.E(x+.5,y-.6,rx-3,ry-1.8,'#2f6f93');u.R(x-rx+3,y-1,2.5,.5,'#d8f0fb')}

/* ---------- Türme ---------- */
function streifenTurm(o,oben,f1,f2){for(let y=oben,i=0;y<-4;y+=4,i++){const b=6-(y-oben)/(-4-oben)*0+((-4-y)/(-4-oben))*1.5;o.R(-b,y,2*b,Math.min(4,-4-y),i%2?f2:f1);o.R(-b,y,1,Math.min(4,-4-y),'rgba(255,255,255,.25)')}}
const LEUCHTTURM={breite:10,lichter:[[0,-46,22,'255,226,150']],stufen:[
  (o,u)=>{u.E(1,0,12,2.5,SCHATTEN);sockel(o,-10,-4,20,4);o.R(-8,-9,16,5,S.ll);steinhaufen(o,14,0)},
  (o,u)=>{u.E(1,0,12,2.5,SCHATTEN);sockel(o,-10,-4,20,4);streifenTurm(o,-22,'#f4f0ea','#c8382c');o.R(-11,-34,1,34,H.postD);o.R(10,-34,1,34,H.postD);for(const y of [-14,-24,-34])o.R(-11,y,22,1,H.plank)},
  (o,u)=>{u.E(1,0,12,2.5,SCHATTEN);sockel(o,-10,-4,20,4);streifenTurm(o,-40,'#f4f0ea','#c8382c');o.R(-8,-42,16,2,'#3a3430');for(const x of [-5,-.5,4])o.R(x,-50,1,8,'#3a3430');o.R(-5.5,-51,11,1,'#3a3430')},
  (o,u)=>{u.E(1,0,12,2.5,SCHATTEN);sockel(o,-10,-4,20,4);streifenTurm(o,-40,'#f4f0ea','#c8382c');o.R(-1.5,-11,3,7,K.door);o.R(-.5,-24,1.5,3,K.glow);
    o.R(-8,-42,16,2,'#3a3430');o.R(-8,-42,16,.5,'#6a6460');for(let x=-8;x<8;x+=2)o.R(x,-44,.5,2,'#3a3430');o.R(-8,-44,16,.5,'#3a3430');
    o.R(-4.5,-50,9,8,'#3a3430');o.R(-3.5,-49,7,6,'#fff0b0');o.R(-.25,-49,.5,6,'#3a3430');o.P(-3,-48.5,'#ffffff');
    for(let r=0;r<5;r++)o.R(-5+r,-51-r,10-2*r,1,r%2?'#a8302a':'#c8382c');o.R(-.5,-57,1,2,'#3a3430')}
]};
const STERNWARTE={breite:13,lichter:[[3,-10,8,'180,190,255']],stufen:[
  (o,u)=>{u.E(1,0,14,3,SCHATTEN);o.E(0,-4,12,4,S.d);o.E(0,-4.5,11,3.4,S.ll);steinhaufen(o,15,0)},
  (o,u)=>{u.E(1,0,14,3,SCHATTEN);sockel(o,-12,-2,24,2);o.R(-11,-9,22,7,S.l);for(let y=-7;y<-2;y+=2.5)o.R(-11,y,22,.5,S.m);o.E(0,-9,11,2,S.ll);o.R(-12,-20,1,18,H.postD);o.R(11,-20,1,18,H.postD);o.R(-12,-14,24,1,H.plank)},
  (o,u)=>{u.E(1,0,14,3,SCHATTEN);sockel(o,-12,-2,24,2);o.R(-11,-13,22,11,S.l);for(let y=-10.5;y<-2;y+=2.5)o.R(-11,y,22,.5,S.m);for(let k=0;k<7;k++){const a=Math.PI+k*Math.PI/6;o.L(0,-13,Math.cos(a)*11,-13+Math.sin(a)*10,H.post,.7)}o.R(-11,-14,22,1.5,H.postD)},
  (o,u,info)=>{u.E(1,0,14,3,SCHATTEN);sockel(o,-12,-2,24,2);o.R(-11,-13,22,11,S.l);for(let y=-10.5;y<-2;y+=2.5)o.R(-11,y,22,.5,S.m);o.R(-2.5,-10,5,8,K.door);o.R(5,-10,4,4,K.frame);o.R(5.5,-9.5,3,3,K.glow);
    o.E(0,-13,11.5,10,'#6a7a9a');o.E(-1,-14,10,8.5,'#8a9ab8');o.E(-4,-18,3,2,'#b0bcd8');o.R(-11.5,-14,23,1.5,'#4a5a7a');o.R(1,-23,3,9,'#2a3048');o.L(2.5,-18,7,-26,'#c8a040',1);o.R(6.5,-27,2,2,'#e0c060');
    if(info.gebietArt==='berge')o.E(-1,-21,6,1.2,SCHNEE)}
]};
const AUSSICHTSTURM={breite:9,stufen:[
  (o,u)=>{u.E(1,0,10,2.5,SCHATTEN);for(const x of [-8,6])for(const y of [0,-8]){o.R(x,y-2,2,2,S.m);o.R(x,y-2,2,.5,S.l)}stapel(o,9,0)},
  (o,u)=>{u.E(1,0,10,2.5,SCHATTEN);o.L(-7,0,-5,-22,H.post,1.5);o.L(7,0,5,-22,H.post,1.5);o.L(-7,-1,5,-12,H.postD,.7);o.L(7,-1,-5,-12,H.postD,.7);o.R(-7,-12,14,1,H.postD)},
  (o,u)=>{u.E(1,0,10,2.5,SCHATTEN);o.L(-7,0,-5,-34,H.post,1.5);o.L(7,0,5,-34,H.post,1.5);for(const [a,b] of [[-1,-12],[-12,-24],[-24,-34]]){o.L(-7+(-a)/17,a,5,b,H.postD,.7);o.L(7,a,-5,b,H.postD,.7);o.R(-7,b,14,1,H.postD)}
    o.R(-8,-35,16,2,H.plank);o.R(-8,-35,16,.5,H.plankL)},
  (o,u)=>{u.E(1,0,10,2.5,SCHATTEN);o.L(-7,0,-5,-34,H.post,1.5);o.L(7,0,5,-34,H.post,1.5);for(const [a,b] of [[-1,-12],[-12,-24],[-24,-34]]){o.L(-6.5,a,5,b,H.postD,.7);o.L(6.5,a,-5,b,H.postD,.7);o.R(-7,b,14,1,H.postD)}
    o.R(-8,-35,16,2,H.plank);o.R(-8,-35,16,.5,H.plankL);o.R(-8,-39,16,.7,H.post);for(let x=-8;x<=7;x+=3)o.R(x,-39,.7,4,H.post);o.R(-7.5,-46,1,7,H.postD);o.R(6.5,-46,1,7,H.postD);
    for(let r=0;r<5;r++)o.R(-9+r*1.2,-47-r,18-r*2.4,1,r%2?DACH.gruen.roofD:DACH.gruen.roof);o.R(-.5,-53,1,1.5,H.postD)}
]};
const WINDMUEHLE={breite:11,stufen:[
  (o,u)=>{u.E(1,0,12,3,SCHATTEN);sockel(o,-10,-3,20,3);o.R(-9,-8,18,5,S.ll);steinhaufen(o,13,0)},
  (o,u)=>{u.E(1,0,12,3,SCHATTEN);sockel(o,-10,-3,20,3);for(let y=-3;y>-16;y--){const b=9-(-3-y)*.15;o.R(-b,y-1,2*b,1,'#e8dcc4')}for(let y=-5;y>-16;y-=3)o.R(-8,y,16,.5,'#c8b8a0');o.R(-11,-20,1,20,H.postD);o.R(10,-20,1,20,H.postD);o.R(-11,-17,22,1,H.plank)},
  (o,u)=>{u.E(1,0,12,3,SCHATTEN);sockel(o,-10,-3,20,3);for(let y=-3;y>-28;y--){const b=9-(-3-y)*.15;o.R(-b,y-1,2*b,1,'#e8dcc4')}o.R(-2.5,-10,5,7,K.door);for(let k=0;k<6;k++)o.L(-6,-28,0,-36,H.post,.7),o.L(6,-28,0,-36,H.post,.7);o.R(-6,-29,12,1.5,H.postD)},
  (o,u)=>{u.E(1,0,12,3,SCHATTEN);sockel(o,-10,-3,20,3);for(let y=-3;y>-28;y--){const b=9-(-3-y)*.15;o.R(-b,y-1,2*b,1,y%3?'#e8dcc4':'#d8ccb4');o.R(-b,y-1,1,1,'#f4ecd8')}
    o.R(-2.5,-10,5,7,K.door);o.R(-1.5,-11,3,1,K.door);o.R(-1.5,-20,3,3,K.frame);o.R(-1,-19.5,2,2,K.glow);
    for(let r=0;r<7;r++)o.R(-6.5+r,-29-r,13-2*r,1,r%2?'#6a4030':'#8a5a3a');
    const mx=0,my=-28;for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){o.L(mx,my,mx+dx*13,my+dy*11,H.postD,1);for(let k=3;k<12;k+=2)o.L(mx+dx*k,my+dy*k*.85,mx+dx*k+dy*2,my+dy*k*.85-dx*1.7,'#e8e0d0',.5)}
    o.D(mx,my,1.3,H.postD)}
]};
const IGLU={breite:12,lichter:[[-7,-3,8,'255,220,160']],stufen:[
  (o,u)=>{u.E(0,0,12,2.5,'rgba(80,110,140,.3)');o.E(0,-2,10,3,'#c6d3de');o.E(0,-2.5,8,2,'#e8eef2');for(let k=0;k<6;k++)o.R(-8+k*3,-4,2.5,2,SCHNEE);o.R(9,-3,3,2.5,SCHNEE);o.R(9.5,-5,2.5,2,SCHNEED)},
  (o,u)=>{u.E(0,0,12,2.5,'rgba(80,110,140,.3)');for(let r=0;r<4;r++){const w=10*Math.sqrt(1-(r/9)**2);o.R(-w,-2-r*1.8-1.8,2*w,1.8,r%2?SCHNEE:'#e8eef2');for(let x=-w+((r%2)*1.5);x<w;x+=3)o.R(x,-2-r*1.8-1.8,.4,1.8,'#b9d4e2')}o.E(0,-9,7,1.5,'#8aa8bc')},
  (o,u)=>{u.E(0,0,12,2.5,'rgba(80,110,140,.3)');for(let r=0;r<8;r++){const w=10*Math.sqrt(1-(r/9)**2);o.R(-w,-2-r*1.8-1.8,2*w,1.8,r%2?SCHNEE:'#e8eef2');for(let x=-w+((r%2)*1.5);x<w;x+=3)o.R(x,-2-r*1.8-1.8,.4,1.8,'#b9d4e2')}o.E(0,-16.5,3,1,'#8aa8bc')},
  (o,u)=>{u.E(0,0,12,2.5,'rgba(80,110,140,.3)');for(let r=0;r<9;r++){const w=10*Math.sqrt(1-(r/9.3)**2);o.R(-w,-2-r*1.8-1.8,2*w,1.8,r%2?SCHNEE:'#e8eef2');for(let x=-w+((r%2)*1.5);x<w;x+=3)o.R(x,-2-r*1.8-1.8,.4,1.8,'#b9d4e2')}
    o.E(-3,-12,4,2,'#ffffff');o.R(-11,-7,7,5,'#e8eef2');o.R(-11,-7,7,.6,SCHNEE);o.E(-7.5,-3.5,2.2,2.5,'#f2d488');o.E(-7.5,-3,1.6,2,'#e8b860')}
]};
const SCHAEFERHUETTE={breite:13,lichter:[[5,-12,7]],rauch:[-6,-27],stufen:[
  (o,u)=>{u.E(1,0,13,2.5,SCHATTEN);for(const x of [-8,7]){o.D(x,-3,3,H.postD);o.D(x,-3,2,H.post);o.D(x,-3,.7,H.postD)}stapel(o,-4,-1)},
  (o,u)=>{u.E(1,0,13,2.5,SCHATTEN);o.R(-11,-7,22,2,H.postD);for(const x of [-8,7]){o.D(x,-3,3,H.postD);o.D(x,-3,2,H.post);o.D(x,-3,.7,H.postD)}o.R(-11,-17,1.5,10,H.post);o.R(9.5,-17,1.5,10,H.post);bretter(o,-9.5,-10,19)},
  (o,u)=>{u.E(1,0,13,2.5,SCHATTEN);o.R(-11,-17,22,10,'#3a6a8a');for(let x=-9;x<11;x+=2.5)o.R(x,-17,.5,10,'#2e5068');o.R(-11,-7,22,2,H.postD);for(const x of [-8,7]){o.D(x,-3,3,H.postD);o.D(x,-3,2,H.post);o.D(x,-3,.7,H.postD)}
    for(let x=-11;x<11;x+=3)o.L(x,-17,x+1.5,-23,H.post,.7);o.R(-11,-18,22,1,H.postD)},
  (o,u)=>{u.E(1,0,13,2.5,SCHATTEN);o.R(-11,-17,22,10,'#3a6a8a');for(let x=-9;x<11;x+=2.5)o.R(x,-17,.5,10,'#2e5068');o.R(-11,-7,22,2,H.postD);
    o.R(-8,-15,5,8,K.door);o.R(3,-14,5,4,K.frame);o.R(3.5,-13.5,4,3,K.glow);o.L(-9,-7,-12,0,H.post,.7);o.L(-5,-7,-8,0,H.post,.7);for(let k=0;k<3;k++)o.R(-11+k*1-.3,-5+k*2,4,.6,H.post);
    for(let r=0;r<6;r++){const w=23-Math.max(0,r-2)**2*.9;o.R(-w/2,-18-r,w,1,r%2?'#6a6460':'#8a847e')}o.R(-6.5,-27,2,4,S.d);
    for(const x of [-8,7]){o.D(x,-3,3,H.postD);o.D(x,-3,2,H.post);o.D(x,-3,.7,H.postD);for(let k=0;k<4;k++)o.L(x,-3,x+Math.cos(k*.785)*2,-3+Math.sin(k*.785)*2,H.postD,.25)}}
]};
const MUSCHELHAUS={breite:13,lichter:[[5,-10,7]],stufen:[
  (o,u)=>{u.E(1,0,14,3,SCHATTEN);o.E(0,-3,12,3.5,'#e2cf9a');o.E(0,-3.5,10,2.5,'#f2d8c8');for(let k=0;k<5;k++)o.E(-8+k*4,-1,1.2,.8,'#f4f0ea');stapel(o,8,0)},
  (o,u)=>{u.E(1,0,14,3,SCHATTEN);o.E(0,-8,12,7,'#f2d8c8');o.E(0,-9,9,5,'#e8c4b4');o.E(0,-12,8,2,'#d8a898');o.R(-12,-9,1,9,H.post);o.R(11,-9,1,9,H.post)},
  (o,u)=>{u.E(1,0,14,3,SCHATTEN);o.E(0,-11,12,10,'#f2d8c8');for(let k=0;k<5;k++)o.L(-10+k*5,-2,0,-20,'#d8a898',.5);o.R(-3,-8,6,7,'#3a2a20')},
  (o,u)=>{u.E(1,0,14,3,SCHATTEN);o.E(0,-11,12.5,10.5,'#f2d8c8');o.E(-2,-13,8,7,'#f8e4d8');for(let k=0;k<7;k++)o.L(-11+k*3.7,-2,0,-21,'#d8a898',.5);o.D(0,-21,1.5,'#d8908a');
    o.E(0,-5,3,4,K.door);o.R(-3,-5,6,4,K.door);o.D(5,-10,2,K.frame);o.D(5,-10,1.4,K.glow);o.D(-6,-11,1.5,K.frame);o.D(-6,-11,1,K.glow);
    for(const [x,c] of [[-9,'#f4f0ea'],[8,'#f2b0a0'],[10,'#f4f0ea']])o.E(x,-1,1.2,.8,c)}
]};
const GEWAECHSHAUS={breite:16,stufen:[
  (o,u)=>{u.E(1,0,17,3,SCHATTEN);sockel(o,-16,-2,32,2);o.R(-15,-12,30,10,'#7a6040');for(let x=-13;x<15;x+=4)o.R(x,-11,2,8,'#5a4630');stapel(o,4,-4)},
  (o,u)=>{u.E(1,0,17,3,SCHATTEN);sockel(o,-16,-2,32,2);o.R(-15,-12,30,10,'#7a6040');for(let x=-15;x<=15;x+=5)o.R(x,-24,.8,22,'#e8ece8');o.R(-15,-24,30,.8,'#e8ece8');o.R(-15,-14,30,.8,'#e8ece8')},
  (o,u)=>{u.E(1,0,17,3,SCHATTEN);sockel(o,-16,-2,32,2);o.R(-15,-14,30,12,'rgba(207,230,242,.75)');for(let x=-15;x<=15;x+=5)o.R(x,-14,.8,12,'#e8ece8');for(let x=-15;x<=15;x+=5)o.L(x,-14,0,-28,'#e8ece8',.7);o.R(-15,-14.5,30,1,'#e8ece8')},
  (o,u)=>{u.E(1,0,17,3,SCHATTEN);sockel(o,-16,-2,32,2);o.R(-15,-14,30,12,'#a8cfd8');
    const z=zufall(11);for(let i=0;i<14;i++)o.D(-13+z()*26,-5-z()*5,1.3,i%3?LAUB[0]:LAUB[2]);for(let i=0;i<5;i++)o.R(-12+z()*24,-8-z()*4,1,1,'#d84a3a');
    o.R(-15,-14,30,12,'rgba(220,240,250,.35)');for(let x=-15;x<=15;x+=5)o.R(x,-14,.8,12,'#f0f4f0');o.R(-15,-8,30,.6,'#f0f4f0');o.R(-2,-11,4,9,'rgba(220,240,250,.5)');o.R(-2,-11,.5,9,'#f0f4f0');o.R(1.5,-11,.5,9,'#f0f4f0');
    o.R(-17,-27,34,13,'#b8dce8');for(let y=-24;y<-14;y+=3.3)o.R(-17,y,34,.6,'#f0f4f0');for(let x=-17;x<=17;x+=5.6)o.R(x,-27,.8,13,'#f0f4f0');o.R(-17,-27.5,34,1.2,'#f0f4f0');o.R(-12,-25,6,1,'#ffffff');o.R(-17,-14.5,34,1,'#d0d8d8')}
]};
const PAVILLON={breite:14,stufen:[
  (o,u)=>{teich(u);o.E(-2,-4,10,3.5,H.plank);o.E(-2,-4.4,9,2.8,H.floor);for(let x=-10;x<8;x+=3)o.R(x,-6.5,.5,5,H.floorD)},
  (o,u)=>{teich(u);o.E(-2,-4,10,3.5,H.plank);o.E(-2,-4.4,9,2.8,H.floor);for(const [x,y] of [[-10,-4],[6,-4],[-6,-6.5],[2,-6.5],[-6,-1.5],[2,-1.5]])o.R(x,y-12,1.2,12,'#f0ece2')},
  (o,u)=>{teich(u);o.E(-2,-4,10,3.5,H.plank);o.E(-2,-4.4,9,2.8,H.floor);for(const [x,y] of [[-10,-4],[6,-4],[-6,-6.5],[2,-6.5],[-6,-1.5],[2,-1.5]])o.R(x,y-12,1.2,12,'#f0ece2');for(let k=0;k<5;k++)o.L(-11+k*4.5,-17,-2,-26,H.post,.7);o.R(-11,-17.5,19,1.2,H.postD)},
  (o,u)=>{teich(u);schilf(o,12,-14);o.E(-2,-4,10,3.5,H.plank);o.E(-2,-4.4,9,2.8,H.floor);for(const [x,y] of [[-6,-6.5],[2,-6.5]])o.R(x,y-12,1.2,12,'#e0dcd2');
    o.R(-10,-8,16,.7,'#f0ece2');for(let x=-10;x<6;x+=2)o.R(x,-8,.4,3,'#f0ece2');for(const [x,y] of [[-10,-4],[6,-4],[-6,-1.5],[2,-1.5]])o.R(x,y-12,1.2,12,'#f0ece2');
    for(let r=0;r<10;r++){const w=22-r*2.1;o.R(-2-w/2,-17-r,w,1,r%2?DACH.gruen.roofD:DACH.gruen.roof)}o.R(-13,-17,22,1,DACH.gruen.roofD);o.R(-2.5,-29,1,2,'#c8a040')}
]};
const KORNSPEICHER=(()=>{const h=haus({w:13,wh:11,dh:16,art:'holz',dach:'rot',tuer:{x:-3,w:6,h:8},fenster:[[6,-10,5,4]],breite:14});
  const stelzen=(o,u)=>{for(const x of [-12,-4,4,11]){o.R(x-1,-4,2.5,4,S.m);o.E(x+.25,-4.5,2.2,.8,S.l)}};
  /* Der Speicher steht auf steinernen Stelzen: alles ein Stück höher */
  return {...h,lichter:[[9.5,-11,7]],stufen:h.stufen.map((f,i)=>(o,u,info)=>{u.E(1,0,15,3,SCHATTEN);stelzen(o,u);const hoch={R:(x,y,a,b,c)=>o.R(x,y-4,a,b,c),P:(x,y,c)=>o.P(x,y-4,c),E:(x,y,a,b,c)=>o.E(x,y-4,a,b,c),D:(x,y,r,c)=>o.D(x,y-4,r,c),L:(a,b,c,d,f,w)=>o.L(a,b-4,c,d-4,f,w)};
    f(hoch,{E:()=>{},R:()=>{},P:()=>{},D:()=>{},L:()=>{}},info);if(i===3){o.L(-4,-3,-6,1,H.post,.7);o.L(-1,-3,-3,1,H.post,.7);o.R(-6,-1,3,.6,H.post)}})};
})();
const SEILBRUECKE={breite:18,stufen:[
  (o,u,info)=>{spalte(u,info);for(const x of [-18,15])o.R(x,-20,2,20,H.postD);steinhaufen(o,-22,-1)},
  (o,u,info)=>{spalte(u,info);for(const x of [-18,15]){o.R(x,-20,2,20,H.postD);o.R(x,-20,.5,20,H.post)}for(let x=-17;x<16;x+=.5){const s=2.5*(1-((x+1)/16)**2);o.R(x,-18+s,.5,.4,'#c8b080');o.R(x,-11+s,.5,.4,'#c8b080')}},
  (o,u,info)=>{spalte(u,info);for(const x of [-18,15]){o.R(x,-20,2,20,H.postD);o.R(x,-20,.5,20,H.post)}for(let x=-16,i=0;x<15;x+=2,i++){const s=2.5*(1-((x)/16)**2);o.R(x,-16+s,1.6,5,i%2?H.plank:H.plank2);o.R(x,-16+s,1.6,.5,H.plankL)}},
  (o,u,info)=>{spalte(u,info);for(const x of [-18,15]){o.R(x,-22,2,22,H.postD);o.R(x,-22,.5,22,H.post);o.R(x-.5,-23,3,1,H.postD)}
    for(let x=-17;x<16;x+=.5){const s=3*(1-((x+1)/16)**2);o.R(x,-21+s,.5,.4,'#c8b080')}
    for(let x=-16,i=0;x<15;x+=2,i++){const s=2.5*(1-((x)/16)**2);o.R(x,-16+s,1.6,5,i%2?H.plank:H.plank2);o.R(x,-16+s,1.6,.5,H.plankL);o.L(x+.8,-21+3*(1-((x)/16)**2),x+.8,-16+s,'#c8b080',.25)}
    for(let x=-17;x<16;x+=.5){const s=3*(1-((x+1)/16)**2);o.R(x,-14+s,.5,.4,'#c8b080')}if(info.gebietArt==='berge')for(const x of [-18,15])o.R(x-.5,-24,3,1,SCHNEE)}
]};
function spalte(u,info){const w=info.gebietArt==='berge';for(let y=-26;y<4;y+=.5){const cx=Math.sin(y*.2)*1.5,t=Math.min(1,(y+26)/5,(4-y)/4),b=7*Math.max(.25,t);u.R(cx-b-1.5,y,2*b+3,.5,w?'#aca79c':S.l);u.R(cx-b,y,2*b,.5,S.d);u.R(cx-b*.5,y,b,.5,'#3a3630')}
  u.R(-5,-20,2,.5,S.ll);u.R(3,-4,2,.5,S.ll)}
const HAFENSTEG={breite:9,stufen:[0,1,2,3].map(i=>(o,u,info)=>{meerFleck(u,2,-11,22,10);
  for(const y of [-6,-11,-16]){o.R(-5,y-1,1.5,3,H.postD);o.R(3.5,y-1,1.5,3,H.postD)}
  if(i===0){stapel(o,8,1);return}
  const bis=i===1?-10.5:-17;for(let yy=-2.5,k=0;yy>=bis;yy-=2,k++){o.R(-4.5,yy,9,1.7,k%2?H.plank2:H.plank);o.R(-4.5,yy,9,.4,H.plankL)}
  if(i===3){for(const y of [-8,-16]){o.R(-6,y,2,2,'#3a3430');o.R(-6,y,2,.5,'#6a6460')}o.R(1,-6,3,3,H.post);o.R(1,-6,3,.5,H.plankL);o.L(-5,-16,-9,-12,'#d8c8a0',.5);boot(o,-12,-11);o.R(1.5,-18,.6,6,H.postD);o.R(2,-18,3,1.5,'#4a6ad8')}})};

export const BAUWERKE2={
  'Wassermühle':haus({w:15,wh:13,dh:18,art:'stein',dach:'dunkel',fachwerk:false,tuer:{x:-11,w:6,h:9},fenster:[[-2,-12,6,5]],breite:22,
    vorher:(o,u)=>bachRechts(u,21),nachher:(o,u,s)=>{if(s>=2)muehlrad(o,19,-9,7,s===3);if(s===1)o.R(18,-14,2,12,H.postD)}}),
  'Fischerhütte':haus({w:13,wh:11,dh:16,art:'holz',dach:'reet',tuer:{x:-9,w:6,h:8},fenster:[[3,-10,6,5]],kamin:-12,breite:14,
    nachher:(o,u,s)=>{if(s===3){netz(o,15,0);fass(o,-17,0)}}}),
  'Bootshaus':haus({w:15,wh:13,dh:17,art:'dunkelholz',dach:'schiefer',tuer:{x:-6,w:12,h:11},tuerF:'#2a2420',fenster:[],breite:16,lichter:[[0,-8,9]],
    vorher:(o,u)=>{u.E(-14,-2,8,3,Wa.ufer);u.E(-14,-2.3,7,2.4,Wa.m);u.R(-18,-3,2,.5,Wa.l)},nachher:(o,u,s)=>{if(s===3){boot(o,-16,-1);o.R(-6,-6,12,1,'#2e638b')}}}),
  'Pavillon am Wasser':PAVILLON,
  'Steg':BAUWERKE['Steg am Fluss'],
  'Badehaus':haus({w:15,wh:12,dh:16,art:'weiss',dach:'blau',fachwerk:true,tuer:{x:-11,w:6,h:9},fenster:[[3,-11,8,5]],kamin:6,breite:16,
    nachher:(o,u,s)=>{if(s===3){u.E(0,4,8,2.2,S.l);u.E(0,3.8,7,1.6,'#6fc0d8');u.R(-3,3.4,3,.4,'#e2f4ff')}}}),
  'Windmühle':WINDMUEHLE,
  'Schäferhütte':SCHAEFERHUETTE,
  'Aussichtsturm':AUSSICHTSTURM,
  'Kapelle':haus({w:12,wh:15,dh:18,art:'weiss',dach:'schiefer',tuer:{x:-3,w:6,h:10},fenster:[[-10,-13,3,6],[7,-13,3,6]],breite:13,lichter:[[0,-12,10]],
    fertig:(o)=>{o.R(-3,-46,6,12,'#f0ece2');o.R(-3,-46,1,12,'#ffffff');o.R(-1.5,-43,3,4,K.dunkel);o.D(0,-41,1,'#c8a040');for(let r=0;r<6;r++)o.R(-4+r*.7,-47-r,8-r*1.4,1,r%2?DACH.schiefer.roofD:DACH.schiefer.roof);o.R(-.25,-56,.5,4,'#c8a040');o.R(-1.25,-55,2.5,.5,'#c8a040')}}),
  'Scheune':haus({w:20,wh:15,dh:18,art:'rot',dach:'dunkel',tuer:{x:-6,w:12,h:12},tuerF:'#8a3424',fenster:[[12,-12,4,4]],breite:21,
    fertig:(o)=>{o.L(-6,-14,6,-2,'#f0e8d8',.5);o.L(6,-14,-6,-2,'#f0e8d8',.5);o.R(-6,-14.5,12,.5,'#f0e8d8');o.R(-3,-28,6,5,'#f0e8d8');o.R(-2.5,-27.5,5,4,'#3a2a20')}}),
  'Kornspeicher':KORNSPEICHER,
  'Bienenhaus':haus({w:12,wh:11,dh:14,art:'holz',dach:'rot',tuer:{x:-10,w:5,h:8},fenster:[],breite:13,lichter:[],
    fertig:(o)=>{const f=['#e0c060','#5a9ad0','#e07a5a','#8cc05a','#e0c060'];for(let i=0;i<4;i++){o.R(-3+i*3.5,-9,3,6,f[i]);o.R(-3+i*3.5,-9,3,.5,'rgba(255,255,255,.4)');o.R(-2+i*3.5,-5,1,.5,O)}
      for(const [x,y] of [[13,-12],[15,-8],[-14,-14]]){o.P(x,y,'#f2c230');o.P(x+.5,y,O)}}}),
  'Gewächshaus':GEWAECHSHAUS,
  'Leuchtturm':LEUCHTTURM,
  'Hafensteg':HAFENSTEG,
  'Muschelhaus':MUSCHELHAUS,
  'Iglu':IGLU,
  'Berghütte':haus({w:16,wh:12,dh:20,art:'dunkelholz',dach:'dunkel',tuer:{x:-12,w:6,h:9},fenster:[[1,-11,6,5],[9,-11,5,5]],kamin:-5,breite:17,
    nachher:(o,u,s)=>{if(s===3){for(let i=0;i<3;i++)o.R(18,-2-i*1.6,5,1.5,i%2?H.post:H.postL);o.R(18,-7,5,.5,SCHNEE)}}}),
  'Seilbrücke':SEILBRUECKE,
  'Sternwarte':STERNWARTE
};
