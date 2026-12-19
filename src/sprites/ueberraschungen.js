/* Überraschungen (Paket 5), in zwei Stufen: Hinweis (ein leises Funkeln und eine kleine Spur), da.
   Jeder Eintrag: hinweis(o, u, w) zeichnet die kleine Spur, da(o, u, w) das Ding. licht: [x, y, r, farbe] für die Nacht.
   Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln. */
import {HOLZ as H,STEIN as S,HAUS as K,WASSER as Wa,SCHATTEN,LAUB,O,SCHNEE,SCHNEED} from './farben.js';
import {figur,flaeche,kuppel,heller,dunkler,misch} from './neustil.js';
/* Seit Paket 28d im neuen Stil: Licht oben links, Flächen mit Ton (flaeche), Rundes als Kuppel */
const bei=(o,x,y,m,pal,opt)=>figur(o,x-Math.max(...m.map(z=>z.length))/4,y-m.length/2,m,pal,opt);

const schatten=(u,r=5)=>u.E(0,0,r,1.4,SCHATTEN);
const funkeln=u=>{u.P(-3,-5,'rgba(255,246,216,.9)');u.P(2.5,-7,'rgba(205,187,240,.9)');u.P(4,-3,'rgba(255,246,216,.7)');u.P(-4.5,-2,'rgba(205,187,240,.7)')};
const teich=(u,r=7)=>{u.E(0,-2,r,2.8,Wa.ufer);u.E(0,-2.2,r-.8,2.3,Wa.m);u.E(.5,-2.4,r-3,1.2,Wa.d);u.R(-r+2,-2.8,2,.5,Wa.l)};
const meer=(u,r=8)=>{u.E(0,-2,r,3,'#c4ab70');u.E(0,-2.4,r-1,2.4,'#4f92b8');u.E(.5,-2.6,r-3,1.3,'#2f6f93');u.R(-r+2,-3,2.5,.5,'#d8f0fb')};
const stein=(o,x,y,r=1.5,w)=>{kuppel(o,x,y,r,r*1.1,S.m);if(w)o.E(x-.3,y-r*1.05,r*.7,r*.25,SCHNEE)};
const PILZ=['.RRRR.','RwRRwR','RRRRRR','..ss..','..ss..'],PILZ_GROSS=['..RRRR..','.RwRRRR.','RRRRRwRR','RRwRRRRR','...ss...','...ss...','..sss...'];
const pilz=(o,x,y,s=1)=>bei(o,x,y,s>1?PILZ_GROSS:PILZ,{R:'#c8402e',w:'#f4f0ea',s:'#ece0c4'},{flach:'w'});
const brett=(o,x,y,l=5)=>{flaeche(o,x,y-1,l,1,H.plank);o.R(x,y-1,l,.5,H.plankL)};
const laterne=(o,x,y,h=10)=>{o.R(x-.5,y-h,1,h,H.postD);o.R(x-.5,y-h,.5,h,H.post);o.R(x-1,y-1,2,1,H.postD);o.R(x-1.5,y-h-3,3,3,K.frame);o.R(x-1,y-h-2.5,2,2,K.glow);o.R(x-1,y-h-2.5,2,.5,K.glowL);o.R(x-1,y-h-2.5,.5,2,K.glowL);o.R(x-2,y-h-3.5,4,1,K.frame);o.R(x-2,y-h-3.5,4,.4,heller(K.frame,.35));o.R(x-1,y-h-4.5,2,1,K.frame);o.P(x-.25,y-h-5,'#c8a040')};

/* Schneekugel mit Licht von oben links */
const kugel=(o,x,y,r)=>{for(let j=-r;j<r;j+=.5)for(let i=-r;i<r;i+=.5){const nx=(i+.25)/r,ny=(j+.25)/r;if(nx*nx+ny*ny>1)continue;const l=-nx*.5-ny*.5+Math.sqrt(Math.max(0,1-nx*nx-ny*ny))*.7;o.R(x+i,y+j,.5,.5,l>.85?'#ffffff':l>.5?'#f2f6f9':l>.2?'#dde7ee':'#c3d2de')}};
const UE={
  'Pilzring':{hinweis:(o,u)=>{funkeln(u);pilz(o,0,0,.8)},
    da:(o,u)=>{u.E(0,-2,7,2.8,'rgba(40,70,20,.25)');for(let k=0;k<7;k++){const a=k/7*6.283+.3;pilz(o,Math.cos(a)*6,-2+Math.sin(a)*2.6+1.5,k%3?.9:1.1)}}},
  'Glühwürmchen':{licht:[0,-6,9,'255,235,140'],hinweis:(o,u)=>{funkeln(u);u.R(-1,-6,.5,.5,'#fff0a0');u.R(2,-8,.5,.5,'#fff0a0')},
    da:(o,u,w)=>{for(let i=0;i<7;i++){const x=-4+i*1.3;o.L(x,0,x+(i%2?.8:-.8),-4-(i%3)*1.5,i%2?LAUB[1]:LAUB[0],.5)}
      for(const [x,y] of [[-5,-8],[-1,-11],[3,-7],[5,-12],[0,-6],[-3,-13]]){u.D(x,y,1.6,'rgba(255,230,120,.25)');u.R(x-.25,y-.25,1,1,'#fff6c0')}}},
  'Steinkreis':{hinweis:(o,u,w)=>{funkeln(u);stein(o,1,0,1.3,w)},
    da:(o,u,w)=>{u.E(0,-2,7,2.6,'rgba(40,70,20,.2)');for(let k=0;k<7;k++){const a=k/7*6.283-1.57,x=Math.cos(a)*6.5,y=-2+Math.sin(a)*2.5+1.5,h=a<0||a>3.14?3:4;
      flaeche(o,x-1,y-h,2.5,h,S.m,true);o.R(x-1,y-h,2.5,.5,heller(S.m,.25));o.R(x-.5,y-h-.5,1.5,.5,S.m);o.R(x-.5,y-h,1,.5,w?SCHNEE:'#6a8a4a')}}},
  'Laterne am Weg':{licht:[0,-13,10],hinweis:(o,u)=>{funkeln(u);o.R(-.5,-2,1,2,H.postD)},da:(o,u)=>{schatten(u,3);laterne(o,0,0,9)}},
  'Laterne am Steg':{licht:[2,-12,10],hinweis:(o,u)=>{teich(u,5);funkeln(u)},
    da:(o,u)=>{teich(u,8);for(let i=0;i<4;i++){o.R(-6,-2.5-i*1.5,8,1.2,i%2?H.plank2:H.plank);o.R(-6,-2.5-i*1.5,8,.3,H.plankL)}o.R(-6,-1.5,1,2,H.postD);o.R(1,-1.5,1,2,H.postD);laterne(o,2,-7,4)}},
  'Vogelhaus':{hinweis:(o,u)=>{funkeln(u);o.L(-1,-1,1,-2,'#f0ece0',.5);o.P(1,-2,'#8a6a4a')},
    da:(o,u)=>{schatten(u,3);o.R(-.5,-9,1,9,H.postD);o.R(-.5,-9,.5,9,H.post);flaeche(o,-2.5,-13,5,4,H.plank);o.D(0,-11.5,.8,'#2a1a10');o.R(-3.5,-14.5,7,1.5,'#9a4632');o.R(-3.5,-14.5,7,.5,'#b85c40');o.R(-.5,-10,1,.5,H.postD);
      o.E(2,-16,1.3,.9,'#8a6a4a');o.D(1,-16.8,.7,'#8a6a4a');o.P(.5,-16.8,O);o.P(0,-16.5,'#e0a030')}},
  'Bienenstock':{hinweis:(o,u)=>{funkeln(u);o.P(0,-5,'#f2c230');o.P(.5,-5,O);o.D(-2,-1,.7,'#9a7ad0')},
    da:(o,u)=>{schatten(u,5);o.R(-4,-2,8,1,H.post);o.R(-3.5,-1,1,1,H.postD);o.R(2.5,-1,1,1,H.postD);kuppel(o,0,-2,3.8,6.5,'#c8a04a');for(let r=0;r<5;r++){const y=-3-r*1.2,b=3.8*Math.sqrt(1-((r*1.2+.6)/6.5)**2);o.R(-b+.3,y,2*b-.6,.3,'#9a7a30')}o.R(-.75,-3.2,1.5,1.2,'#3a2a1a');o.R(-.75,-3.2,1.5,.3,'#1a120a');
      for(const [x,y] of [[-5,-8],[4,-9],[5,-5]]){o.P(x,y,'#f2c230');o.P(x+.5,y,O);o.P(x,y-.5,'#e8f0f8')}}},
  'Trittsteine':{hinweis:(o,u)=>{funkeln(u);u.E(0,-1,3,1,Wa.m);stein(o,0,-.5,1.2)},
    da:(o,u)=>{for(let x=-9;x<9;x+=.5){const y=-2+Math.sin(x*.4)*.8;u.R(x,y-2.5,.5,5,Wa.ufer);u.R(x,y-2,.5,4,Wa.m)}u.R(-7,-2,2,.5,Wa.l);u.R(3,-1,2,.5,Wa.l);
      for(const x of [-5,-1.5,2,5.5]){o.E(x,-2+Math.sin(x*.4)*.8,1.6,1,S.m);o.E(x-.3,-2.3+Math.sin(x*.4)*.8,1.1,.5,S.l)}}},
  'Floß':{hinweis:(o,u)=>{funkeln(u);o.R(-2,-1,4,1,H.post);o.R(-2,-1,4,.3,H.postL)},
    da:(o,u)=>{teich(u,9);for(let i=0;i<5;i++){flaeche(o,-4,-4.5+i*1.1,8,1,i%2?H.post:H.postL);o.R(-4,-3.7+i*1.1,8,.3,H.postD);o.P(-4,-4.5+i*1.1,H.postD)}o.R(-4.5,-4,.5,4,H.postD);o.R(3.5,-4,.5,4,H.postD);
      o.R(1,-10,.5,6,H.postD);o.R(1.5,-10,3,2,'#c8382c');o.R(1.5,-10,3,.5,'#e05a4a')}},
  'Flaschenpost':{hinweis:(o,u,w)=>{funkeln(u);o.P(0,-1,'#cfe6f2');o.P(.5,-1,'#7ac0a0')},
    da:(o,u)=>{u.E(0,-1,6,2,'#d3bd84');u.E(1,-1.5,5,1.4,'rgba(79,146,184,.45)');o.R(-3,-2.5,5,2,'#5a9a7a');o.R(-3,-2.5,5,.5,'#a8e0c8');o.R(2,-2,1.5,1,'#5a9a7a');o.R(3.5,-2.2,.7,1.4,'#8a6040');o.R(-2,-2,3,1,'#f0e8d0');o.P(-1,-2,'#c8382c')}},
  'Ruderboot':{hinweis:(o,u)=>{funkeln(u);o.L(-3,-1,3,-2,H.plank,.5);o.R(2.5,-2.5,1.5,1,H.plank)},
    da:(o,u)=>{teich(u,10);o.E(0,-3,6,2.2,dunkler(H.plank2,.2));o.E(-.3,-3.2,5.8,1.9,H.plank2);o.E(0,-3.4,4.8,1.4,H.back);o.E(.5,-3.2,4,1,dunkler(H.back,.2));o.R(-4.5,-3.6,9,.4,H.plankL);o.R(-1,-4,2,1.5,H.plank);o.R(-1,-4,2,.4,H.plankL);o.L(-3,-3,-7,-.5,H.plank,.5);o.L(3,-3,7,-1,H.plank,.5);o.R(-8,-1,1.5,1,H.plank);o.R(6.5,-1.5,1.5,1,H.plank)}},
  'Nebelinsel':{hinweis:(o,u)=>{u.E(0,-3,5,1.2,'rgba(230,230,240,.5)');funkeln(u)},
    da:(o,u)=>{teich(u,9);o.E(0,-2.5,4,1.6,'#5c8833');o.E(-.5,-3,3,1.1,'#6f9b3d');o.R(.5,-7,.7,4,'#6e4a2e');o.D(1,-8,2.2,LAUB[1]);o.D(.5,-8.6,1.6,LAUB[0]);
      u.E(-2,-5,8,1.3,'rgba(232,232,244,.55)');u.E(3,-9,6,1,'rgba(232,232,244,.45)')}},
  'Angel':{hinweis:(o,u)=>{funkeln(u);u.E(2,-1,2.5,1,Wa.m);o.P(2,-1.5,'#d8382c')},
    da:(o,u)=>{u.E(4,-2,5,2,Wa.ufer);u.E(4,-2.2,4.3,1.6,Wa.m);o.L(-5,0,-4,-3,H.postD,.5);o.L(-3,0,-4,-3,H.postD,.5);o.L(-7,-1,3,-10,'#8a6040',.5);o.L(3,-10,5,-2,'#e0e0e0',.25);o.R(4.5,-2.5,1,1,'#d8382c');o.P(4.5,-2.5,'#ffffff');
      o.R(-7,-3,3,3,'#7a8590');o.R(-7,-3,3,.5,'#a8b4c0')}},
  'Drachen im Wind':{hinweis:(o,u)=>{funkeln(u);o.L(-2,-1,2,-1.5,'#e0e0e0',.25);o.R(1.5,-2,1,1,'#d8382c')},
    da:(o,u)=>{o.R(-1,-1.5,1,1.5,H.postD);o.L(-.5,-1.5,5,-20,'#e8e8e8',.25);
      o.L(5,-26,9,-22,'#d8382c',1);o.L(5,-26,1,-22,'#f2c230',1);o.L(1,-22,5,-18,'#4a6ad8',1);o.L(9,-22,5,-18,'#d8382c',1);o.R(3,-23,4,2,'#f2c230');o.R(4.5,-25,1,6,'#d8382c');o.R(2,-22.5,6,1,'#4a6ad8');
      for(let i=0;i<4;i++){o.R(4+i*.6,-17+i*2,.25,1.5,'#e8e8e8');o.R(4.2+i*.6,-16+i*2,1,.6,i%2?'#f2c230':'#d8382c')}}},
  'Hünengrab':{hinweis:(o,u,w)=>{funkeln(u);stein(o,0,0,1.6,w)},
    da:(o,u,w)=>{u.E(0,0,8,1.8,SCHATTEN);o.R(-1.5,-5,3,5,dunkler(S.d,.2));flaeche(o,-6,-6,3,6,S.m,true);flaeche(o,3,-6,3,6,S.m,true);
      kuppel(o,0,-6,8,2.6,S.m);o.R(-8,-6.2,16,.6,S.d);if(w)o.E(0,-8.4,6,.7,SCHNEE);else{o.P(-3,-8.2,'#6a8a4a');o.P(2,-8,'#6a8a4a')}}},
  'Bank am Hang':{hinweis:(o,u)=>{funkeln(u);brett(o,-2,0,4)},
    da:(o,u)=>{schatten(u,6);flaeche(o,-5,-4,10,1.5,H.plank);o.R(-5,-4,10,.5,H.plankL);o.R(-5,-2.7,10,.3,H.plankD);flaeche(o,-5,-8,10,1.2,H.plank);flaeche(o,-5,-6.3,10,1.2,H.plank2);o.R(-5,-8,10,.4,H.plankL);o.R(-5,-6.3,10,.3,H.plankL);
      o.R(-4.5,-8,1,8,H.postD);o.R(3.5,-8,1,8,H.postD);o.R(-4.5,-2.5,1,2.5,H.postD);o.R(3.5,-2.5,1,2.5,H.postD)}},
  'Picknickdecke':{hinweis:(o,u)=>{funkeln(u);o.D(0,-.8,.8,'#d84a3a');o.P(0,-1.6,LAUB[1])},
    da:(o,u)=>{u.R(-6,-6,12,6,'#f4f0ea');for(let y=0;y<3;y++)for(let x=0;x<6;x++)if((x+y)%2)u.R(-6+x*2,-6+y*2,2,2,'#c8382c');u.R(-6,-6,12,.5,'#ffffff');
      o.R(1,-5,4,2.5,'#b08040');o.R(1,-5,4,.5,'#d0a060');o.L(1.5,-5,3,-7,'#8a6030',.5);o.L(4.5,-5,3,-7,'#8a6030',.5);o.D(-3,-2,.8,'#d84a3a');o.D(-1.5,-3,.8,'#8cc05a');o.R(-4,-5,2,1,'#e0c080')}},
  'Vogelscheuche':{hinweis:(o,u)=>{funkeln(u);o.L(-2,-.5,2,-1,'#e0c060',.5);o.L(-1,-1,1.5,0,'#c8a040',.5)},
    da:(o,u)=>{schatten(u,4);o.R(-.5,-14,1,14,H.postD);o.R(-6,-11,12,1,H.post);o.R(-2.5,-11,5,6,'#5a7aa0');o.R(-2.5,-11,5,.5,'#7a9ac0');o.R(-.5,-9,1,1,'#d8382c');
      o.L(-6,-10.5,-7.5,-9,'#e0c060',.5);o.L(6,-10.5,7.5,-9,'#e0c060',.5);o.L(-2,-5,-2.5,-3,'#e0c060',.5);o.L(2,-5,2.5,-3,'#e0c060',.5);
      o.D(0,-13,1.8,'#e8d8a8');o.P(-.7,-13.3,O);o.P(.7,-13.3,O);o.R(-3,-15,6,1,'#6a4a30');o.R(-1.5,-17,3,2,'#6a4a30');o.R(-1.5,-15.5,3,.5,'#c8382c');
      o.E(5,-12,1,.7,'#2a2c34');o.D(4.3,-12.6,.6,'#2a2c34');o.P(3.6,-12.6,'#e0a030')}},
  'Heuballen':{hinweis:(o,u)=>{funkeln(u);for(let i=0;i<4;i++)o.L(-2+i,-.5,-1+i,-1.5,'#e0c060',.25)},
    da:(o,u)=>{u.E(0,0,8,1.8,SCHATTEN);for(const [x,y] of [[-3.5,0],[3.5,-1.5]]){flaeche(o,x-3,y-5,6,5,j=>j%1.5<.5?'#c8a840':'#d8b850');o.R(x-3,y-5,6,.5,'#f0d880');for(let i=0;i<9;i++)o.P(x-2.5+(i*7%12)/2,y-4.5+(i*5%8)/2,i%2?'#f0d880':'#a88830');o.E(x+3,y-2.5,.8,2.5,'#b89838');o.R(x-3,y-3,6,.4,'#8a7030')}}},
  'Kornkreis':{hinweis:(o,u)=>{funkeln(u);u.E(0,-1,3,1,'rgba(240,220,140,.6)')},
    da:(o,u)=>{u.E(0,-2,8,3,'#c9a94a');u.E(0,-2,5.5,2,'#e0c870');u.E(0,-2,4,1.4,'#c9a94a');u.E(0,-2,2,.7,'#e8d488');
      for(let k=0;k<18;k++){const a=k/18*6.283,x=Math.cos(a)*8,y=-2+Math.sin(a)*3;if(Math.sin(a)<0)o.R(x,y-2.5,.5,2.5,'#b08f38'),o.R(x-.25,y-3.5,1,1,'#e0c060')}}},
  'Brotkorb':{hinweis:(o,u)=>{funkeln(u);o.P(-1,-.5,'#c88a40');o.P(1,-1,'#c88a40');o.P(0,-.5,'#e0b060')},
    da:(o,u)=>{schatten(u,4);flaeche(o,-3.5,-3.5,7,3.5,j=>j%1<.5?'#b08040':'#c09050',true);for(let i=0;i<4;i++)o.R(-3+i*2,-3.5,.5,3.5,'#8a6030');o.R(-3.5,-3.5,7,.5,'#d0a060');o.L(-3,-3.5,0,-7,'#8a6030',.5);o.L(3,-3.5,0,-7,'#8a6030',.5);
      o.E(-1,-4.3,2.4,1.2,'#c88a40');o.R(-2.5,-4.8,3,.5,'#e0b060');o.R(1,-5,2,1.5,'#f4f0ea');o.R(1,-5,2,.5,'#c8382c')}},
  'Sandburg':{hinweis:(o,u)=>{funkeln(u);o.E(0,-.8,2,1,'#d3bd84')},
    da:(o,u)=>{u.E(0,0,7,1.6,'rgba(120,95,55,.35)');flaeche(o,-4,-4,8,4,'#d8c088');o.R(-4,-4,8,.5,'#ecd8a8');flaeche(o,-5,-7,3,7,'#d8c088',true);flaeche(o,2,-7,3,7,'#d8c088',true);flaeche(o,-1,-9,2,5,'#e2cf9a',true);
      for(const x of [-5,-3.5,2,3.5])o.R(x,-8,1,1,'#d8c088');o.R(-1.5,-3,3,3,'#a89060');o.R(-.25,-12,.5,3,H.postD);o.R(.25,-12,2,1.2,'#d8382c');o.R(5.5,-2,2,2,'#4a6ad8');o.R(5.5,-2,2,.5,'#6a8af0')}},
  'Schatztruhe':{licht:[0,-5,6,'255,220,120'],hinweis:(o,u)=>{funkeln(u);o.L(-1.5,-1.5,1.5,.5,'#8a3a1a',.5);o.L(-1.5,.5,1.5,-1.5,'#8a3a1a',.5)},
    da:(o,u)=>{schatten(u,5);flaeche(o,-4,-4,8,4,'#7a4a24');o.R(-4,-4,8,.5,'#9a6a3a');o.R(-4,-.5,8,.5,'#4a2a14');o.R(-4,-2.5,8,.5,'#c8a040');o.R(-.5,-3,1,1.5,'#c8a040');
      flaeche(o,-4,-7.5,8,2.5,'#6a3a1c');o.R(-4,-7.5,8,.5,'#8a5a30');o.R(-4,-7.5,.5,2.5,'#c8a040');o.R(3.5,-7.5,.5,2.5,'#a8842a');o.R(-3.5,-5,7,1,'#f2c230');o.P(-2,-5.5,'#fff0a0');o.P(1.5,-5.5,'#fff0a0');o.D(5.5,-1,.8,'#f2c230');o.P(5.5,-1.5,'#fff0a0')}},
  'Strandkorb':{hinweis:(o,u)=>{funkeln(u);u.R(-2,-1.5,4,1.5,'#4a6ad8');u.R(-2,-1.5,4,.5,'#f4f0ea')},
    da:(o,u)=>{u.E(1,0,6,1.5,'rgba(120,95,55,.35)');flaeche(o,-4,-10,8,10,'#e8dcb8',true);o.R(-4,-10,8,.5,'#f8f0d8');for(let x=-3;x<4;x+=2)flaeche(o,x,-10,1,10,x>2?'#3a58c0':'#4a6ad8');
      o.R(-3,-8,6,5,'#5a4a38');o.R(-3,-4,6,1.5,'#f4f0ea');o.R(-4.5,-4,9,1,'#c8b890');o.R(-4.5,-1,9,1,'#c8b890')}},
  'Schneemann':{hinweis:(o,u)=>{funkeln(u);o.D(0,-1,1.2,SCHNEE)},
    da:(o,u)=>{u.E(0,0,5,1.4,'rgba(80,110,140,.3)');kugel(o,0,-3,3.2);kugel(o,0,-8,2.4);o.R(-2.5,-6,5,1,'#c8382c');o.R(1.5,-6,1,2.5,'#c8382c');
      o.P(-.7,-8.5,O);o.P(.7,-8.5,O);o.R(-2.5,-8,1.5,.6,'#e07a2a');o.R(-2,-11,4,1,'#2a2320');o.R(-1.3,-13,2.6,2,'#2a2320');o.L(2.5,-6.5,5.5,-9,'#6a4a30',.5);o.L(-2.5,-6.5,-5,-8.5,'#6a4a30',.5);o.P(0,-4,O);o.P(0,-2.5,O)}},
  'Eishöhle':{licht:[0,-3,6,'150,210,255'],hinweis:(o,u)=>{funkeln(u);o.R(0,-2,1,1,'#9fc0d2')},
    da:(o,u)=>{u.E(0,0,8,1.8,'rgba(80,110,140,.3)');kuppel(o,0,0,7.5,8.5,'#cfe2ec');o.E(0,-2.5,3,2.5,'#2a5a7a');o.E(0,-2,2,1.8,'#1a3a5a');
      for(const x of [-2,0,1.5])o.R(x,-5,.5,1.5,'#f4f8fb');o.E(-2,-8,3,.8,SCHNEE);o.P(3,-6,'#ffffff')}},
  'Nordlicht':{licht:[0,-10,14,'150,240,200'],hinweis:(o,u)=>{funkeln(u);u.R(-1,-7,.5,4,'rgba(150,240,200,.5)')},
    da:(o,u)=>{for(let x=-7;x<7;x+=.5){const h=8+Math.sin(x*.7)*3,y=-6-Math.sin(x*.5)*2;u.R(x,y-h,.5,h,'rgba(120,230,180,.28)');u.R(x,y-h,.5,h*.4,'rgba(170,140,240,.25)')}
      stein(o,-2,0,2,true);stein(o,2.5,-.5,1.5,true);o.R(-.5,-3,1,3,'#9fc0d2');o.R(-.25,-4,.5,1,'#dbeaf2')}},
  'Schlitten':{hinweis:(o,u)=>{funkeln(u);u.R(-4,-1,8,.3,'rgba(80,110,140,.5)');u.R(-4,0,8,.3,'rgba(80,110,140,.5)')},
    da:(o,u)=>{u.E(0,0,6,1.2,'rgba(80,110,140,.3)');o.R(-5,-1,10,.7,'#c8382c');o.R(5,-2,1,1.2,'#c8382c');o.R(-4,-3,1,2,'#8a5a30');o.R(3,-3,1,2,'#8a5a30');
      flaeche(o,-5,-4,10,1.5,H.plank);o.R(-5,-4,10,.5,H.plankL);o.R(-5,-2.7,10,.2,H.plankD);for(let x=-4;x<5;x+=2)o.R(x,-4,.5,1.5,H.plankD);o.L(5,-3,8,-5,'#c8a080',.3);o.R(-3,-6,4,2,'#5a7aa0')}}
};

export const UEBERRASCHUNG_GRAFIK=Object.fromEntries(Object.entries(UE).map(([name,e])=>{
  const w=info=>info.gebietArt==='berge';
  return [name,{mass:{b:32,h:30,fuss:4},licht:e.licht,stufen:[(o,u,info)=>e.hinweis(o,u,w(info)),(o,u,info)=>e.da(o,u,w(info))]}];
}));
export {schatten,funkeln,teich,meer,stein,pilz};
