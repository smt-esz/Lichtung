/* Bauwerke (Paket 5), in vier Stufen: Grund, Wände, Dach, fertig.
   Jeder Eintrag: stufen[0..3](oben, unten, info) zeichnet mit dem Pinsel (pinsel.js) in Einheiten zu 2 Pixeln, Fußpunkt (0,0).
   breite: halbe Breite in Einheiten (dort steht die Arbeitsfigur). lichter: [x, y, r] in Einheiten, nur fertig.
   rauch: [x, y] in Einheiten, wo fertig Rauch aufsteigt.
   Ein Bauplatz ist 3 Kacheln breit (48 Einheiten). Das Dach darf eine Kachelreihe höher ragen. */
import {HOLZ as H,STEIN as S,HAUS as K,WASSER as Wa,SCHATTEN,LAUB} from './farben.js';
import {misch,heller,dunkler,wuerfel,mauer,kegel,flaeche,quer,bauphasenLicht} from './neustil.js';

/* ---------- Bausteine ---------- */
/* Seit Paket 28 im neuen Stil: Steine einzeln, Licht oben links, Fugen und Unterkante dunkel */
function sockel(o,x,y,w,h=2){
  o.R(x,y,w,h,S.d);
  for(let r=0;r<h/2;r++)for(let i=(r%2)*-1.5,n=0;i<w;i+=3.5,n++){const a=Math.max(0,i),b=Math.min(w,i+3.5)-.5;if(b-a<.5)continue;
    const v=wuerfel(n,r,x*3|0),c=v<.25?S.l:v>.8?misch(S.m,S.d,.4):S.m;
    o.R(x+a,y+r*2,b-a,1.5,c);o.R(x+a,y+r*2,b-a,.5,heller(c,.3));o.P(x+a,y+r*2,heller(c,.5))}
  o.R(x,y+h-.5,w,.5,dunkler(S.d,.3));
}
function dielen(o,x,y,w,h){o.R(x,y,w,h,H.floor);for(let i=3;i<w;i+=3)o.R(x+i,y,.5,h,H.floorD);o.R(x,y,w,.5,H.plankL)}
/* Dach im neuen Stil: Ziegel in Reihen, jeder mit Lichtkante oben und Schattenkante unten, links heller, rechts dunkler,
   First und Traufe mit Kante, Ortgang links im Licht und rechts im Schatten. f: {roof, roofD, roofL} */
function dach(o,x,y,w,h,f=K){
  const M=f.roof,D=f.roofD,L=f.roofL,DD=dunkler(D,.35);
  const ton=t=>t<.2?misch(M,L,.4*(1-t/.2)+.08):t>.68?misch(M,D,Math.min(.6,(t-.68)/.32*.6)):M;
  for(let i=0;i<w;i+=.5)o.R(x+i,y,.5,h,ton(i/w));
  /* Reet: kurze senkrechte Halme in Lagen, unten eine dicke, runde Kante */
  if(f.reet){for(let yy=y,k=0;yy<y+h-2;yy+=.5,k++)for(let i=0;i<w;i+=.5){const v=wuerfel(Math.round(i*2),Math.floor((k+Math.round(i*2)%3)/3),Math.round(x*7)),c0=ton(i/w),lage=((yy-y)%4)<.5;
      o.R(x+i,yy,.5,.5,lage?dunkler(c0,.22):v<.18?heller(c0,.2):v>.8?dunkler(c0,.14):c0)}
    o.R(x,y-1.5,w,1.5,D);o.R(x,y-1.5,w,.5,heller(M,.25));
    o.R(x-.5,y+h-2.5,w+1,2,heller(M,.1));o.R(x-.5,y+h-2.5,w+1,.5,heller(M,.3));o.R(x-.5,y+h-.5,w+1,.5,DD);
    o.R(x,y-1,.5,h,heller(M,.3));o.R(x+w-.5,y-1,.5,h,DD);return}
  /* Ziegel in Reihen: jede Reihe liegt über der nächsten, darunter ein Schattenstrich, nur kurze Fugen unten */
  const zh=2;
  for(let yy=y+1,k=0;yy<y+h-2;yy+=zh,k++)for(let j=-(k%2)*1.25;j<w;j+=2.5){
    const a=Math.max(0,j),b=Math.min(w,j+2.5);if(b-a<.5)continue;
    const v=wuerfel(Math.round(j*2),k,Math.round(x*7)),c0=ton((a+b)/2/w),c=v<.2?heller(c0,.08):v>.85?dunkler(c0,.1):c0,hh=Math.min(zh,y+h-2-yy);
    o.R(x+a,yy,b-a,hh,c);o.R(x+a+.5,yy,Math.max(.5,b-a-1),.5,heller(c,.18));
    if(hh>=1.5){o.R(x+a,yy+hh-.5,b-a,.5,dunkler(c,.38));if(b<w)o.P(x+b-.5,yy+hh-1,dunkler(c,.25))}}
  o.R(x,y-1.5,w,1.5,D);o.R(x,y-1.5,w,.5,heller(M,.25));o.R(x+w*.7,y-1,w*.3,1,DD);
  o.R(x,y+h-2,w,1.5,heller(M,.12));o.R(x,y+h-2,w,.5,heller(M,.32));o.R(x,y+h-.5,w,.5,DD);
  o.R(x,y-1,.5,h+.5,heller(M,.35));o.R(x+w-.5,y-1,.5,h+.5,DD);
}
/* Kamin aus Ziegeln: links Licht, rechts Schatten, Deckel mit Kante */
function kamin(o,x,y,w,h,schnee=false){
  o.R(x,y,w,h,S.m);o.R(x,y,1,h,S.l);o.R(x+w-1.5,y,1.5,h,S.d);
  for(let k=0;k*1.5<h-.5;k++){o.R(x,y+1.5+k*1.5,w,.5,misch(S.m,S.d,.6));for(let i=(k%2)*1.5+1;i<w-.5;i+=3)o.R(x+i,y+k*1.5+.5,.5,1,misch(S.m,S.d,.5))}
  o.R(x-1,y-2,w+2,2,S.d);o.R(x-1,y-2,w+2,.5,S.ll);o.R(x-1,y-.5,w+2,.5,dunkler(S.d,.3));o.R(x+.5,y-1.5,w-1,1,'#2a2420');
  if(schnee)o.R(x-1,y-3,w+2,1.2,'#f4f8fb');
}
/* Fenster: Rahmen mit Licht und Schatten, Bank darunter. Tags spiegelt das Glas den Himmel, fertig leuchtet es warm. */
function fenster(o,x,y,w,h,licht){
  const F=K.frame;o.R(x,y,w,h,F);o.R(x,y,w,.5,heller(F,.3));o.R(x,y,.5,h,heller(F,.2));
  const gx=x+1,gy=y+1,gw=w-2,gh=h-2;
  if(licht){o.R(gx,gy,gw,gh,K.glow);o.R(gx,gy,gw,.5,K.glowL);o.R(gx,gy,.5,gh,K.glowL);o.R(gx+gw-.5,gy,.5,gh,misch(K.glow,'#c08a40',.5));o.R(gx,gy+gh-.5,gw,.5,misch(K.glow,'#c08a40',.4))}
  else{o.R(gx,gy,gw,gh,K.dunkel);o.R(gx,gy,gw,.5,'#46505e');for(let i=0;i<Math.min(gw,gh);i+=.5)if(i<gw)o.P(gx+gw-1-i,gy+i,'#5e6c7c')}
  o.R(x+w/2-.25,gy,.5,gh,F);o.R(x+1,y+h/2-.25,w-2,.5,F);
  o.R(x-.5,y+h,w+1,1,H.plank);o.R(x-.5,y+h,w+1,.5,H.plankL);o.R(x-.5,y+h+.5,w+1,.5,H.plankD);
}
/* Balken im Fachwerk: links Licht, rechts Schatten */
function balken(o,x,y,w,h){o.R(x,y,w,h,K.beam);o.R(x,y,.5,h,heller(K.beam,.3));o.R(x+w-.5,y,.5,h,dunkler(K.beam,.35))}
/* Putz: links etwas heller, rechts dunkler, feine Körnung, unter der Traufe Schatten */
function putz(o,x,y,w,h,F={wall:K.wall,wallD:K.wallD}){
  for(let i=0;i<w;i+=.5){const t=i/w;o.R(x+i,y,.5,h,t<.15?misch(F.wall,K.wallL??F.wall,.5):t>.8?misch(F.wall,F.wallD,.45):F.wall)}
  for(let i=0;i<w*h*.18;i++){const v=wuerfel(i,7,Math.round(x)),px=x+Math.floor(v*w*2)/2,py=y+2+Math.floor(wuerfel(i,9,Math.round(y))*Math.max(1,(h-2)*2))/2;o.P(px,py,wuerfel(i,3)<.6?misch(F.wall,F.wallD,.6):heller(F.wall,.15))}
  o.R(x,y,w,1.5,dunkler(F.wallD,.25));o.R(x,y+1.5,w,.5,F.wallD);
}
function dachGeruest(o,x,y,w,h){
  for(let yy=y+2;yy<y+h-1;yy+=3)o.R(x+1,yy,w-2,.7,H.plankL);
  for(let i=1;i<w;i+=5.5)o.R(x+i,y,1,h,H.post);o.R(x+w-2,y,1,h,H.post);
  o.R(x,y-1,w,1.5,H.postD);o.R(x,y+h-1.5,w,1.5,H.postD);
}
function stapel(o,x,y){[[0,0,10,H.plank],[1,-2,9,H.plank2],[2,-4,7,H.plank]].forEach(([dx,dy,l,f])=>{o.R(x+dx,y+dy,l,2,f);o.R(x+dx,y+dy,l,.5,H.plankL);o.R(x+dx+l-.5,y+dy,.5,2,H.plankD)})}
function steinhaufen(o,x,y){o.E(x,y-1,3,1.8,S.d);o.E(x-.5,y-1.5,2.4,1.3,S.m);o.E(x+2.5,y-.5,1.8,1.2,S.m);o.P(x-1.5,y-2.5,S.ll);o.P(x+2,y-1,S.l)}
/* 28: Rückwand im Bau aus waagerechten Brettern, jedes mit Lichtkante, versetzten Stößen und Ton von links nach rechts */
function bretterwand(o,x,y,w,h){
  for(let j=0,r=0;j<h;j+=3,r++){const hh=Math.min(3,h-j);
    flaeche(o,x,y+j,w,hh,k=>k<.5?heller(H.back,.12):k>=hh-.5?H.backD:H.back);
    const st=x+3+((r*5)%7);for(let sx=st;sx<x+w-1;sx+=14)o.R(sx,y+j,.5,hh,H.backD)}
}
function bretter(o,x,y,w,f=H.plank){o.R(x,y,w,3,f);o.R(x,y,w,.5,H.plankL);o.R(x,y+2.5,w,.5,H.plankD)}
/* Kleiner fester Zufall für Blätter und Blüten */
const zufall=s=>()=>(s=(s*1103515245+12345)>>>0,(s>>>8)/16777216);

/* ---------- Hütte mit Kamin (wie die Hütte im Stiltest, etwas steiler) ---------- */
function huetteWand(o,licht){
  sockel(o,-21,-2,42,2);
  putz(o,-20,-15,40,13);
  balken(o,-20,-15,2.5,13);balken(o,17.5,-15,2.5,13);balken(o,-1,-15,2,13);
  /* Tür aus Brettern mit Licht links */
  balken(o,-14.5,-13,8,1);o.R(-14,-12,7,10,K.door);o.R(-14,-12,.5,10,heller(K.door,.25));o.R(-7.5,-12,.5,10,dunkler(K.door,.4));
  for(const xx of [-11.75,-9.25])o.R(xx,-12,.5,10,K.frame);o.R(-14,-12,7,.5,dunkler(K.door,.3));o.P(-8,-7,'#f0c850');o.P(-8,-6.5,'#a07020');
  fenster(o,5,-12,10,7,licht);
  if(licht){o.P(6.5,-10.5,K.glowL);o.P(10.5,-10.5,K.glowL)}
}
const HUETTE={breite:21,lichter:[[10,-8.5,8]],rauch:[13.5,-46],stufen:[
  (o,u)=>{u.E(1,0,24,3,SCHATTEN);sockel(o,-21,-2,42,2);dielen(o,-20,-14,40,12);
    for(const x of [-20,17.5]){o.R(x,-16,2.5,3,H.post);o.R(x,-5,2.5,3,H.post)}stapel(o,3,-6);o.R(-15,-10,6,1,H.postD)},
  (o,u)=>{u.E(1,0,24,3.5,SCHATTEN);sockel(o,-21,-2,42,2);dielen(o,-20,-14,40,12);
    bretterwand(o,-18,-27,36,13);
    o.R(-20,-29,40,1.5,H.post);o.R(-20,-29,2.5,27,H.post);o.R(17.5,-29,2.5,27,H.post);o.R(-20,-29,.5,27,H.postL);o.R(17.5,-29,.5,27,H.postL);
    o.R(-20,-16,40,1.5,H.post);o.R(-1,-16,2,14,H.post);
    for(const yy of [-5,-8])for(const [x,w] of [[-17.5,3.5],[-6,5],[1,16.5]])bretter(o,x,yy,w,yy===-5?H.plank:H.plank2)},
  (o,u)=>{u.E(1,0,24,3.5,SCHATTEN);huetteWand(o,false);dachGeruest(o,-23,-35,46,20);
    o.R(-23,-20,46,4.5,K.roof);o.R(-23,-17,46,.5,K.roofD);o.R(-23,-16,46,1,K.roofD);kamin(o,10,-37,7,5)},
  (o,u)=>{u.E(1,0,24,3.5,SCHATTEN);huetteWand(o,true);
    for(let i=0;i<5;i++)o.R(4.5+i*2.3,-6.5,1.5,1.5,['#9c74c8','#c8a04a','#e2707a'][i%3]);
    dach(o,-23,-35,46,20);kamin(o,10,-43,7,11)}
]};

/* ---------- Laternenturm ---------- */
const HELLSTEIN={l:S.ll,m:S.l,d:S.m};
function turmSchaft(o,oben){mauer(o,-7,oben,14,-4-oben,HELLSTEIN,{rund:true,seed:3})}
/* Tür mit Bogen, Licht links, Schatten rechts */
function bogenTuer(o,x,y,w,h,f=K.door){
  o.R(x-.5,y-.5,w+1,h+.5,S.d);o.R(x,y,w,h,f);o.R(x+.5,y-1,w-1,1,f);o.R(x,y,.5,h,heller(f,.22));o.R(x+w-.5,y,.5,h,dunkler(f,.4));
  o.R(x+w/2-.25,y-1,.5,h+1,dunkler(f,.3));o.R(x+.5,y-1.5,w-1,.5,S.d);o.P(x+w-1.5,y+h/2,'#f0c850');
}
/* Laterne: Rahmen, warmes Glas mit hellem Rand, Stäbe */
function laterne(o,x,y,w,h,an=true){
  o.R(x,y,w,h,K.frame);o.R(x,y,w,.5,heller(K.frame,.3));
  const g=an?K.glow:K.dunkel;o.R(x+1,y+1,w-2,h-1.5,g);
  if(an){o.R(x+1,y+1,w-2,.5,K.glowL);o.R(x+1,y+1,.5,h-1.5,K.glowL);o.R(x+w-1.5,y+1,.5,h-1.5,misch(K.glow,'#c08a40',.5))}
  for(let i=x+w/3;i<x+w-1;i+=w/3)o.R(i-.25,y+1,.5,h-1.5,K.frame);
}
function galerie(o,y){o.R(-9,y,18,2,H.post);o.R(-9,y,18,.5,H.postL);o.R(-9,y+1.5,18,.5,H.postD);o.R(8.5,y,.5,2,H.postD)}
const TURM={breite:10,lichter:[[0,-32,15]],stufen:[
  (o,u)=>{u.E(1,0,12,2.5,SCHATTEN);o.R(-8,-9,16,5,S.ll);for(let x=-6;x<8;x+=4)o.R(x,-9,.5,5,S.l);sockel(o,-9,-4,18,4);steinhaufen(o,13,0);steinhaufen(o,-13,-1)},
  (o,u)=>{u.E(1,0,13,2.5,SCHATTEN);sockel(o,-9,-4,18,4);turmSchaft(o,-16);o.R(-2.5,-11,5,7,K.door);
    o.R(-10.5,-25,1,25,H.postD);o.R(9.5,-25,1,25,H.postD);o.R(-11,-17,22,1,H.plank);o.R(-11,-25,22,1,H.plank);o.L(-10,-17,9.5,-25,H.post,.5);steinhaufen(o,14,0)},
  (o,u)=>{u.E(1,0,13,2.5,SCHATTEN);sockel(o,-9,-4,18,4);turmSchaft(o,-26);bogenTuer(o,-2.5,-11,5,7);galerie(o,-28);
    for(const x of [-6,-.5,5])o.R(x,-36,1,8,H.postD);o.R(-6.5,-37,13,1,H.postD);
    o.L(-7,-37,0,-47,H.post,1);o.L(7,-37,0,-47,H.post,1);o.R(-.5,-47,1,10,H.post)},
  (o,u)=>{u.E(1,0,13,2.5,SCHATTEN);sockel(o,-9,-4,18,4);turmSchaft(o,-26);bogenTuer(o,-2.5,-11,5,7);
    o.R(-1,-21.5,2,4.5,S.d);o.R(-.5,-21,1,3.5,K.glow);o.P(-.5,-21,K.glowL);galerie(o,-28);
    laterne(o,-6,-36,12,8);kegel(o,0,-36,17,11,K);
    o.R(-.5,-49,1,2.5,H.postD);o.D(0,-49.5,.8,'#c8a040')}
]};

/* ---------- Brunnen ---------- */
function brunnenStein(o,wasser){
  /* Rund gemauert: Steine in drei Reihen, außen links hell, rechts im Schatten, oben der Rand mit Licht */
  o.R(-9,-6,18,6,S.m);
  for(let r=0;r<3;r++)for(let x=-9+(r%2)*-2,n=0;x<9;x+=4,n++){const a=Math.max(-9,x),b=Math.min(9,x+4)-.5;if(b-a<.5)continue;
    const t=(a+b)/2,v=wuerfel(n,r,5),c0=t<-5?S.l:t>4?misch(S.m,S.d,.5):S.m,c=v<.2?heller(c0,.12):v>.85?dunkler(c0,.1):c0;
    o.R(a,-6+r*2,b-a,1.5,c);o.R(a,-6+r*2,b-a,.5,heller(c,.25))}
  o.R(-9,-.5,18,.5,dunkler(S.d,.3));o.R(8.5,-6,.5,6,dunkler(S.d,.2));
  o.E(0,-6,9.5,3,S.d);o.E(0,-6.3,9.5,2.7,S.l);o.E(-.5,-6.6,8.5,2.2,S.ll);
  o.E(0,-6,7,2,wasser?Wa.d:'#5a4630');
  if(wasser){o.E(.5,-5.6,6,1.4,Wa.m);o.R(-4,-6.5,3,.5,Wa.l);o.P(-4.5,-6.5,Wa.ll);o.P(2.5,-5.5,Wa.l);o.R(-5,-7.6,10,.5,dunkler(Wa.d,.3))}
}
/* Pfosten mit Licht links und Schatten rechts */
const pfosten=(o,x,y,w,h)=>{o.R(x,y,w,h,H.post);o.R(x,y,.5,h,H.postL);o.R(x+w-.5,y,.5,h,H.postD);for(let k=2;k<h;k+=3.5)o.P(x+.5+(k%2)*.5,y+k,H.postD)};
const BRUNNEN={breite:11,stufen:[
  (o,u)=>{u.E(0,0,12,2.5,SCHATTEN);o.E(0,-5,9.5,3,S.d);o.E(0,-5,7,2,'#5a4630');o.R(-9,-5,18,3,S.m);o.R(-9,-3.5,18,.5,S.d);o.R(-9,-2.5,18,.5,S.d);
    for(let x=-6;x<9;x+=4)o.R(x,-5,.5,3,S.d);steinhaufen(o,13,0);o.R(-15,-8,1,8,H.postD);o.R(-16,-1,3,1.5,'#7a7a7a')},
  (o,u)=>{u.E(0,0,12,2.5,SCHATTEN);brunnenStein(o,true);steinhaufen(o,13,0)},
  (o,u)=>{u.E(0,0,13,2.5,SCHATTEN);brunnenStein(o,true);
    o.R(-10,-22,2,16,H.post);o.R(8,-22,2,16,H.post);o.R(-10,-19,20,1.5,H.postD);dachGeruest(o,-13,-30,26,8)},
  (o,u)=>{u.E(0,0,13,2.5,SCHATTEN);brunnenStein(o,true);
    pfosten(o,-10,-23,2,17);pfosten(o,8,-23,2,17);
    o.R(-10,-19,20,1.5,H.post);o.R(-10,-19,20,.5,H.postL);o.R(-10,-18,20,.5,H.postD);o.D(0,-18.25,1.2,H.postD);o.P(-.5,-18.75,H.postL);
    o.R(10,-19.5,1,3,H.postD);o.R(10,-17,2.5,1,H.postD);o.P(12,-17,H.postL);
    o.R(-.25,-17.5,.5,6,'#d8c8a0');o.R(-.25,-17.5,.25,6,'#f0e4c0');
    o.R(-1.5,-12,3,2.5,H.plank);o.R(-1.5,-12,3,.5,H.plankL);o.R(-1.5,-10,3,.5,H.plankD);o.R(1,-12,.5,2.5,H.plankD);o.R(-1.5,-11,3,.25,'#5a5a5a');
    dach(o,-13,-31,26,9)}
]};

/* ---------- Laube mit Rosen ---------- */
function laubenBoden(o){o.R(-16,-13,32,11,'#a3895c');
  for(let yy=-12.5,r=0;yy<-2.5;yy+=2.5,r++)for(let x=-15.5+(r%2)*2;x<15;x+=4){const w=Math.min(3.5,15.5-x);o.R(x,yy,w,2,'#cbb282');o.R(x,yy,w,.5,'#ddc79a')}}
function bank(o){o.R(-8,-13,16,1.5,H.plank);o.R(-8,-13,16,.5,H.plankL);o.R(-8,-10,16,2,H.plank);o.R(-8,-10,16,.5,H.plankL);o.R(-7.5,-8,1,2,H.postD);o.R(6.5,-8,1,2,H.postD)}
function laubenPfosten(o){for(const x of [-16,14]){o.R(x,-30,2,16,H.post);o.R(x,-18,2,17,H.post);o.R(x,-30,.5,29,H.postL)}}
function laubenDach(o){o.R(-17,-31,34,1.5,H.postD);o.R(-17,-19.5,34,1.5,H.postD);for(let x=-13;x<14;x+=3)o.R(x,-30,1,11,H.post)}
const LAUBE={breite:18,stufen:[
  (o,u)=>{u.E(0,0,19,3,SCHATTEN);laubenBoden(o);for(const [x,y] of [[-15,-13],[15,-13],[-15,-2],[15,-2]])o.R(x-1,y-1,2,1.5,'#3a2a1c');
    o.R(18,-4,5,1.5,S.l);o.R(18.5,-5.5,4,1.5,S.ll)},
  (o,u)=>{u.E(0,0,19,3,SCHATTEN);laubenBoden(o);laubenPfosten(o);stapel(o,-6,-4)},
  (o,u)=>{u.E(0,0,19,3,SCHATTEN);laubenBoden(o);bank(o);laubenPfosten(o);laubenDach(o)},
  (o,u)=>{u.E(0,0,19,3,SCHATTEN);laubenBoden(o);bank(o);laubenPfosten(o);laubenDach(o);
    const r=zufall(7);
    for(let i=0;i<34;i++){const x=-16+r()*32,y=-32+r()*5;o.D(x,y,1.6,LAUB[(r()*3)|0])}
    for(const px of [-15,15])for(let i=0;i<9;i++){const y=-30+r()*28;o.D(px+(r()-.5)*2.5,y,1.3,LAUB[(r()*3)|0])}
    for(let i=0;i<16;i++){const x=-16+r()*32,y=-33+r()*6;o.R(x,y,1,1,r()<.5?'#e2707a':'#f2a6b8')}
    for(const px of [-15,15])for(let i=0;i<4;i++)o.R(px+(r()-.5)*2,-26+r()*22,1,1,'#e2707a');
    for(let i=0;i<10;i++)o.P(-15+r()*30,-33+r()*4,LAUB[3])}
]};

/* ---------- Steg am Fluss: ein kleiner Teich gehört dazu, weil Bauplätze auf trockenem Boden liegen ---------- */
function teich(u){u.E(2,-11,21,9.5,Wa.ufer);u.E(2,-11.5,19.5,8.5,Wa.m);u.E(3.5,-12.5,13,5,Wa.d);u.R(-12,-15,4,.5,Wa.l);u.R(9,-7.5,5,.5,Wa.l);u.R(12,-17,3,.5,Wa.l)}
function schilf(o,x,y){for(let i=0;i<4;i++){const xx=x+i*1.2-2;o.L(xx,y,xx+(i%2?.5:-.5),y-6-(i%3),'#5d8a38',.5);if(i%2===0)o.R(xx-.25,y-7-(i%3),1,2,'#6e4a2a')}}
function stegPfosten(o){for(const y of [-6,-11,-16]){o.R(-5,y-1,1.5,3,H.postD);o.R(3.5,y-1,1.5,3,H.postD)}}
function stegBretter(o,bis){for(let yy=-2.5,i=0;yy>=bis;yy-=2,i++){const f=i%2?H.plank2:H.plank;
  for(let x=0;x<9;x+=.5)o.R(-4.5+x,yy,.5,1.7,quer(f,(x+.25)/9));o.R(-4.5,yy,9,.4,heller(f,.25));o.R(-4.5,yy+1.7,9,.3,dunkler(f,.45));
  o.P(-3.5,yy+.5,H.plankD);o.P(3,yy+.5,H.plankD);if(wuerfel(i,3)<.4)o.R(-1+wuerfel(i,5)*3,yy+.9,1.5,.3,dunkler(f,.15))}}
/* Seit Paket 21e: Steht der Steg nicht am Wasser, liegt das Boot auf zwei Böcken an Land (Wasser nur mit Herkunft) */
export function boecke(o,xs,y,h=2.6){for(const x of xs){o.L(x-1.3,y,x,y-h,H.postD,.5);o.L(x+1.3,y,x,y-h,H.postD,.5);o.R(x-1.6,y-h-.4,3.2,.6,H.plankD)}}
function bootAufBoecken(o,x,y){boecke(o,[x-3,x+3],y);const b=y-3.2;
  o.E(x,b,5.5,2.2,H.plank2);o.E(x,b-.3,4.2,1.3,H.back);o.R(x-2.5,b-.5,5,.5,H.plankL);o.R(x-5,b+.8,10,.4,H.plankD)}
const STEG={breite:8,lichter:[[-5.5,-24.5,9]],stufen:[
  (o,u)=>{teich(u);schilf(o,-16,-5);schilf(o,19,-13);stegPfosten(o);stegBretter(o,-4.5);stapel(o,8,1)},
  (o,u)=>{teich(u);schilf(o,-16,-5);schilf(o,19,-13);stegPfosten(o);stegBretter(o,-10.5)},
  (o,u)=>{teich(u);schilf(o,-16,-5);schilf(o,19,-13);stegPfosten(o);stegBretter(o,-17)},
  (o,u,info)=>{teich(u);schilf(o,-16,-5);schilf(o,19,-13);
    if(info?.trocken)bootAufBoecken(o,13,-9);
    else{o.E(13,-12,5.5,2.2,H.plank2);o.E(13,-12.3,4.2,1.3,H.back);o.R(10.5,-12.5,5,.5,H.plankL);o.L(8,-12,4.5,-15,'#d8c8a0',.5)}
    stegPfosten(o);stegBretter(o,-17);
    o.R(3.5,-20,1.5,4,H.postD);o.R(-6,-24,1,7,H.postD);o.R(-7,-26.5,3,3,K.frame);o.R(-6.5,-26,2,2,K.glow);o.R(-7.5,-27.5,4,1,K.frame)}
]};

/* ---------- Holzbrücke über einen kleinen Bach, der zur Brücke gehört ---------- */
function bach(u){
  for(let yy=-31;yy<3;yy+=.5){const cx=Math.sin(yy*.18)*2,t=Math.min(1,(yy+31)/5,(3-yy)/4),w=6*Math.max(.25,t);
    u.R(cx-w-1,yy,2*w+2,.5,Wa.ufer);u.R(cx-w,yy,2*w,.5,Wa.m);u.R(cx-w*.35,yy,w*.7,.5,Wa.d)}
  u.R(-2,-24,3,.5,Wa.l);u.R(1,-4,2.5,.5,Wa.l);
}
const bogen=x=>2*(1-(x/16)**2);
/* Bretter quer über den Bach: jedes Brett oben hell, nach unten dunkler, Kante zum Wasser im Schatten */
function brueckenBretter(o){for(let x=-16,i=0;x<16;x+=2,i++){const a=bogen(x+1),f=i%2?H.plank:H.plank2;
  for(let j=0;j<7;j+=.5)o.R(x,-17-a+j,2,.5,j<1?heller(f,.2):j>5?dunkler(f,.18):f);
  o.R(x+1.5,-17-a,.5,7,dunkler(f,.4));o.R(x,-10-a,2,1.5,H.back);o.R(x,-10-a,2,.5,dunkler(H.back,.3));o.P(x+.5,-16-a,H.plankD);o.P(x+.5,-11.5-a,H.plankD)}}
function widerlager(o){for(const x of [-20,15]){mauer(o,x,-18,5,10,S,{stein:2.5,seed:x});o.R(x,-18,5,.5,S.ll)}}
const BRUECKE={breite:18,stufen:[
  (o,u)=>{bach(u);widerlager(o);steinhaufen(o,-22,-2);o.D(0,-31,1.2,S.m);o.D(1.5,3,1.2,S.m)},
  (o,u)=>{bach(u);widerlager(o);for(let x=-16;x<16;x+=.5){const a=bogen(x);o.R(x,-17-a,.5,1.2,H.postD);o.R(x,-10-a,.5,1.2,H.postD)}stapel(o,-26,0)},
  (o,u)=>{bach(u);widerlager(o);brueckenBretter(o)},
  (o,u)=>{bach(u);widerlager(o);
    for(let x=-16;x<16;x+=.5){const a=bogen(x);o.R(x,-21-a,.5,.8,H.postL);o.R(x,-20.2-a,.5,.3,H.postD)}
    for(let x=-16;x<=14;x+=6)o.R(x,-21-bogen(x),1,4,H.post);
    brueckenBretter(o)
    for(let x=-16;x<=14;x+=6)o.R(x,-14-bogen(x),1,4,H.post);
    for(let x=-16;x<16;x+=.5){const a=bogen(x);o.R(x,-14-a,.5,.8,H.postL);o.R(x,-13.2-a,.5,.3,H.postD)}}
]};

export const BAUWERKE={
  'Hütte mit Kamin':HUETTE,
  'Laternenturm':TURM,
  'Brunnen':BRUNNEN,
  'Laube':LAUBE,
  'Steg am Fluss':STEG,
  'Holzbrücke':BRUECKE
};bauphasenLicht(BAUWERKE);   // 28: Licht von oben links auch beim Bauen


/* Bausteine für die Bauwerke der anderen Gebiete (bauwerke2.js) */
export {bretterwand,kamin,fenster,balken,putz,sockel,dielen,dach,dachGeruest,stapel,steinhaufen,bretter,zufall,schilf,teich,turmSchaft,stegBretter};
