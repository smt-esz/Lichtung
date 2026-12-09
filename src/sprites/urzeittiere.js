/* Tiere der Urzeit (Paket 13): Dinosaurier groß und klein, mit langem Hals, mit Hörnern, mit Platten, Flugsaurier,
   Meeresechse, dazu Urkrokodil, Riesenfrosch, Urlibelle, Tausendfüßer, Urfisch, Trilobit, Urschildkröte, Lavaechse.
   Freundlich und rundlich gezeichnet, nicht bedrohlich. Format wie tiere.js (tierEintrag): Spuren, Unterschlupf, scheu, bleibt.
   Tiere schauen nach links, Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln. */
import {SCHATTEN,O,WASSER as Wa,STEIN as S} from './farben.js';
import {tierEintrag} from './tiere.js';

const AUGE='#fff6e0';
const wellen=(o,x,w)=>{o.R(x-w,-1.5,w*2,.5,'#d8f0fb');o.R(x-w+1,-1,w*2-2,.5,'rgba(216,240,251,.6)')};
const beine=(o,xs,y,h,w,f)=>xs.forEach(x=>o.R(x,y,w,h,f));
const auge=(o,x,y)=>{o.P(x,y,AUGE);o.P(x-.5,y,O)};
/* Flecken auf dem Rücken, fest gestreut */
const flecken=(o,pts,f)=>pts.forEach(([x,y])=>o.P(x,y,f));

/* ---------- Spuren und Unterschlupf ---------- */
/* Dreizehige Spuren, groß oder klein */
const dreizeh=(gross=false)=>(u,info)=>{
  const f=info.gebietArt==='vulkan'?'#2a2224':info.gebietArt==='kueste'?'#8a6a3a':'#3a2a16';
  const k=gross?1.6:1;
  for(let i=0;i<(gross?5:8);i++){const x=-11+i*(gross?5:3),y=-.5-i*(gross?1.6:1.1)+(i%2?1.6:-.6);
    u.L(x,y,x-1.2*k,y-1.6*k,f,.5*k);u.L(x,y,x,y-2*k,f,.5*k);u.L(x,y,x+1.2*k,y-1.6*k,f,.5*k);u.E(x,y,.7*k,.5*k,f)}
};
const schleifspur=u=>{for(let i=0;i<9;i++){const x=-12+i*3;u.R(x,-1-i*.6,2.5,.8,'#5a4a32');if(i%2)u.R(x+1,-2.2-i*.6,.6,.6,'#5a4a32')}};
/* Nest mit Eiern im Sand */
const nest=(eier=['#e8dcc0','#d8c8a0','#f0e6d0'],tupfen='#8a7a5a')=>(o,u)=>{u.E(0,0,8,2,SCHATTEN);
  o.E(0,-2,7.5,2.8,'#8a6a40');o.E(0,-2.5,6,2,'#6a4e2c');for(let i=0;i<10;i++)o.R(-7+i*1.5,-3.2+(i%2)*.6,1.4,.5,'#a07a48');
  eier.forEach((f,i)=>{const x=-2.5+i*2.5;o.E(x,-4,1.3,1.8,f);o.P(x-.5,-5,'#ffffff');o.P(x+.3,-3.5,tupfen)})};
const farnversteck=(o,u)=>{u.E(0,0,8,2,SCHATTEN);for(let i=0;i<7;i++){const a=-1.3+i*.43,l=7+(i%2)*2;o.L(0,-1,Math.sin(a)*l,-1-Math.cos(a)*l*.8,i%2?'#4a8a34':'#5a9a3a',.8);
  for(let k=2;k<l;k+=1.5){const x=Math.sin(a)*k,y=-1-Math.cos(a)*k*.8;o.P(x-.7,y,'#6aaa44');o.P(x+.7,y,'#3a7a2a')}}};
const tuempel=(o,u)=>{u.E(0,-1.5,7,3,Wa.ufer);u.E(0,-1.8,6.2,2.5,Wa.m);u.R(-3,-2.5,2,.5,Wa.l);for(let i=0;i<4;i++)o.L(4.5+i*.8,-1,5+i*.8,-6-i,'#5a8a38',.5)};
const felsspalt=(o,u)=>{u.E(0,0,8,2,SCHATTEN);o.E(0,-4,7,4.5,'#5a5250');o.E(-1,-4.5,6,3.8,'#6e6664');o.E(-2.5,-6.5,2.5,1.2,'#8a8280');o.E(.5,-3,1.6,2.6,'#1e1a1a')};
const loch=(o,u)=>{u.E(0,0,7,2,SCHATTEN);o.E(0,-1.5,6,2.4,'#7a6040');o.E(0,-1.8,4.5,1.6,'#8f7450');o.E(-.5,-1.5,2.2,1.2,'#2a2018')};
const lavaspalt=(o,u)=>{u.E(0,0,8,2,SCHATTEN);o.E(0,-2,7,2.4,'#3a3234');o.L(-5,-2,5,-2.5,'#f08030',1);o.L(-3,-2,-1,-1,'#ffd070',.5);o.P(2,-2.5,'#ffe0a0')};

/* ---------- Figuren (b: zweites Bild) ---------- */
/* Langhals: großer Pflanzenfresser, Hals hoch, im zweiten Bild zum Grasen gesenkt */
function langhals(o,b,_w,c={m:'#7d9c6a',d:'#5a7a4e',l:'#9cbc86',bauch:'#c8d4a8',fleck:'#6a8a5a'}){
  o.L(9,-9,16,-6,c.m,2.4);o.L(16,-6,21,-4,c.m,1.4);o.L(21,-4,23,-4,c.d,.7);
  beine(o,[-5,3],-7,7,3,c.d);beine(o,[-3,5.5],-7,7,3,c.m);
  for(const x of [-5,-3,3,5.5])o.R(x,-.5,3,.5,c.d);
  o.E(2,-10,9,5.2,c.m);o.E(2,-8,7,2.4,c.bauch);o.E(0,-12.5,6,2,c.l);
  flecken(o,[[4,-13],[6,-12],[1,-14],[7,-10.5],[-1,-12]],c.fleck);
  const hx=b?-15:-9,hy=b?-8:-26;
  o.L(-5,-12,(-5+hx)/2-1,(-12+hy)/2-(b?0:2),c.m,2.2);o.L((-5+hx)/2-1,(-12+hy)/2-(b?0:2),hx+1,hy+1,c.m,1.8);
  o.L(-5,-13,(-5+hx)/2-1.3,(-13+hy)/2-(b?.6:2.6),c.l,.6);
  o.E(hx,hy,2.6,1.6,c.m);o.R(hx-3,hy-.2,2,1.2,c.m);auge(o,hx-.5,hy-.8);o.P(hx-2.5,hy+.6,c.d);
}
/* Dreihorn: Nackenschild und drei Hörner */
function dreihorn(o,b,_w,c={m:'#c8864a',d:'#9a6034',l:'#e0a466',schild:'#d8a050',rand:'#8a4a2a',horn:'#f0e6d0'}){
  o.L(7,-6,12,-4,c.m,1.6);o.L(12,-4,14,-3.5,c.d,.8);
  beine(o,[-3.5,4],-4,4,2.5,c.d);beine(o,[-2,6],-4,4,2.5,c.m);
  o.E(2,-7,7,4,c.m);o.E(2,-5.5,5.5,1.6,c.l);o.E(3,-9.5,4.5,1.2,c.l);flecken(o,[[5,-9],[2,-10],[7,-7.5]],c.d);
  const y=b?1:0;
  o.D(-5,-10+y,4.6,c.rand);o.D(-5,-10+y,3.8,c.schild);for(let a=0;a<7;a++){const w=-2.4+a*.8;o.P(-5+Math.cos(w)*4.4,-10+y+Math.sin(w)*4.4,c.horn)}
  o.E(-8,-7+y,3.2,2.4,c.m);o.R(-11.5,-7+y,2.5,2,c.m);o.R(-12,-6+y,1,1.2,c.d);auge(o,-7.5,-8+y);
  o.L(-8,-9+y,-11,-12.5+y,c.horn,.6);o.L(-6,-9.5+y,-8.5,-13+y,c.horn,.6);o.L(-11,-7.5+y,-12.5,-9+y,c.horn,.5);
}
/* Kleiner Flitzer: zwei Beine, Federkragen, neugierig */
function flitzer(o,b,_w,c={m:'#3aa08a',d:'#2a7a6a',l:'#6ad0b8',feder:'#e8c050'}){
  o.L(2,-6,8,-7.5,c.m,1);o.L(8,-7.5,11,-7,c.d,.6);o.L(8,-7.5,11,-9,c.feder,.4);
  const s=b?1:0;o.L(-.5,-4,-1.5-s,0,c.d,.6);o.L(1.5,-4,2.5+s,0,c.d,.6);o.R(-2.5-s,-.5,1.5,.5,c.d);o.R(2+s,-.5,1.5,.5,c.d);
  o.E(.5,-5.5,3,2.2,c.m);o.E(0,-4.8,2,1.2,c.l);
  o.L(-1.5,-6.5,-3,-9.5,c.m,.9);o.L(-2,-7,-1,-5.5,c.d,.4);
  o.D(-3.5,-10,1.6,c.m);o.R(-6,-10.2,2.5,1.2,c.m);auge(o,-3.8,-10.6);
  for(const [x,y] of [[-2,-11.5],[-1.5,-12],[-1,-11]])o.P(x,y,c.feder);
}
/* Entenschnabel: Kamm auf dem Kopf, breiter Schnabel */
function entenschnabel(o,b,_w,c={m:'#8a9ac8',d:'#62709a',l:'#aab8e0',bauch:'#dfe4f0',kamm:'#d8604a'}){
  o.L(7,-9,14,-6,c.m,1.8);o.L(14,-6,18,-5,c.d,1);
  beine(o,[1,4],-6,6,2.5,c.d);beine(o,[2.5,5.5],-6,6,2.5,c.m);if(!b){o.R(-2,-6,1.5,6,c.d)}
  o.E(3,-9,6.5,4,c.m);o.E(3,-7.5,5,1.8,c.bauch);o.E(2,-11.5,4,1.2,c.l);
  const hy=b?-7:-15;o.L(-2,-11,-5,hy+1,c.m,1.6);
  o.E(-6,hy,2.4,1.8,c.m);o.R(-10,hy,4,1.2,'#e8d8a8');o.R(-10,hy+1,4,.5,'#c8b888');auge(o,-6.5,hy-.6);
  o.L(-5.5,hy-1.5,-2.5,hy-4,c.kamm,.9);o.P(-2.5,hy-4,'#f08060');
}
/* Panzerechse: flach, Panzer mit Buckeln, Keule am Schwanz */
function panzerechse(o,b,_w,c={m:'#8a7a5a',d:'#5e5238',l:'#b0a07a',buckel:'#d8c8a0'}){
  const sw=b?-1:0;o.L(7,-3,12,-2.5+sw,c.m,1.2);o.E(13,-2.5+sw,1.8,1.4,c.d);o.P(12.5,-3.2+sw,c.buckel);
  beine(o,[-5,4],-3,3,2.2,c.d);beine(o,[-3,6],-3,3,2.2,c.m);
  o.E(1,-4.5,7.5,3.2,c.m);o.E(1,-6,6.5,1.6,c.l);
  for(let i=0;i<6;i++){const x=-4.5+i*2;o.P(x,-7,c.buckel);o.P(x+1,-5.5,c.buckel)}
  for(const x of [-6,8])o.P(x,-4,c.buckel);
  o.E(-7,-3.5,2.4,1.8,c.m);o.R(-9.5,-3.5,2,1.2,c.m);auge(o,-7.5,-4.2);o.P(-9.5,-2.5,c.d);
}
/* Plattenrücken: Platten in zwei Farben, Stacheln am Schwanz */
function plattenruecken(o,b,_w,c={m:'#7aa05a',d:'#5a7a40',l:'#9ac07a',platte:'#d8784a',platteL:'#f0a060'}){
  o.L(7,-7,12,-5,c.m,1.5);o.L(12,-5,15,-4,c.d,.8);o.L(14,-4.5,16,-7,'#e8e0c8',.4);o.L(14.5,-4.5,17,-5,'#e8e0c8',.4);
  beine(o,[-4,3.5],-5,5,2.5,c.d);beine(o,[-2,5.5],-5,5,2.5,c.m);
  o.E(1.5,-8,7,4,c.m);o.E(1.5,-6.5,5.5,1.5,c.l);
  for(let i=0;i<5;i++){const x=-3+i*2.5,h=2.5+Math.sin(i/4*Math.PI)*2.5,y=-11.5-Math.sin(i/4*Math.PI)*1;
    o.R(x-.8,y-h,1.6,h,i%2?c.platte:c.platteL);o.P(x-.25,y-h-.5,i%2?c.platte:c.platteL)}
  const y=b?1:0;o.E(-6.5,-5+y,2,1.4,c.m);o.R(-9,-5+y,2,1,c.m);auge(o,-7,-5.6+y);
}
/* Flugsaurier: Kamm am Kopf, sitzt mit angelegten Flügeln, im zweiten Bild breitet er sie aus */
function flugsaurier(o,b,_w,c={m:'#c89a6a',d:'#9a6a40',l:'#e8c090',haut:'#b87a5a',kamm:'#d84a3a'}){
  o.L(-.5,-3,-1,0,c.d,.5);o.L(1,-3,1.5,0,c.d,.5);
  if(b){o.L(0,-7,-10,-12,c.haut,1.4);o.L(-10,-12,-13,-8,c.haut,.8);o.L(0,-7,10,-12,c.haut,1.4);o.L(10,-12,13,-8,c.haut,.8);
    for(const s of [-1,1])o.L(0,-7,s*9,-10,c.d,.4)}
  else{o.L(1,-6,5,-3,c.haut,1.2);o.L(-1,-6,-3,-3,c.haut,1)}
  o.E(0,-5.5,2.2,2.6,c.m);o.E(-.3,-4.8,1.4,1.4,c.l);
  o.D(-1,-9.5,1.6,c.m);o.L(-2,-9.5,-7,-8.5,c.l,.6);o.L(-2,-9,-6.5,-8.2,c.d,.3);o.L(0,-10,3.5,-12.5,c.kamm,.8);auge(o,-1.5,-10);
}
/* Meeresechse: im Wasser, langer Hals, Flossen */
function meeresechse(o,b,_w,c={m:'#4a8aa0',d:'#2e6478',l:'#7ab8c8',bauch:'#c8e4e8'}){
  wellen(o,1,11);
  o.E(3,-1.8,7,2,c.m);o.E(3,-1.5,5,1,c.l);o.L(-2,-2.5,-5,-1,c.d,1);o.L(8,-2,11,-.5,c.d,1);o.L(10,-2,13,-2,c.m,.7);
  const hy=b?-10:-13,hx=b?-8:-6;
  o.L(-1,-3,hx,hy,c.m,1.4);o.L(-.5,-3.5,hx+.5,hy+.5,c.bauch,.4);
  o.E(hx-1,hy,2.2,1.4,c.m);o.R(hx-4,hy,2.5,1,c.m);auge(o,hx-1.5,hy-.6);
  o.R(-6,-.8,1.5,.5,'rgba(216,240,251,.9)');o.R(12,-.8,1.5,.5,'rgba(216,240,251,.9)');
}
/* Urkrokodil: lang und flach, mit Rückenbuckeln */
function urkrokodil(o,b,_w,c={m:'#5a7a4a',d:'#3e5a34',l:'#7a9a62',bauch:'#c8c898'}){
  o.L(6,-2,14,-1.5,c.m,1.2);o.L(14,-1.5,17,-1.2,c.d,.7);
  beine(o,[-4,4],-2,2,1.8,c.d);
  o.E(1,-2.8,6.5,2,c.m);o.R(-4,-2,10,.8,c.bauch);for(let i=0;i<8;i++)o.P(-4+i*1.5,-4.5,c.l);
  const m=b?.8:0;o.E(-7,-2.8,2.5,1.5,c.m);o.R(-13,-3,6,1.2,c.m);o.R(-13,-2-m,6,.8,c.d);o.P(-12,-3.5,'#ffffff');o.P(-10,-3.5,'#ffffff');
  auge(o,-7,-4);o.P(-7.5,-4.5,c.l);
}
function riesenfrosch(o,b,_w,c={m:'#6a9a3a',d:'#4a7a2a',l:'#9ac85a',bauch:'#e8e4b0'}){
  const y=b?-1.5:0;
  o.E(-3,-1+y,2.5,1,c.d);o.E(3.5,-1+y,2.5,1,c.d);
  o.E(0,-4+y,5,3.5,c.m);o.E(0,-3+y,3.5,2,c.bauch);o.E(-1,-6+y,3,1,c.l);
  for(const x of [-2.5,2.5]){o.D(x,-7.5+y,1.5,c.m);o.D(x,-7.8+y,.9,'#f8f0c0');o.P(x,-7.8+y,O)}
  o.R(-2,-4.8+y,4,.5,c.d);flecken(o,[[-3,-5],[3,-4.5],[1,-6.5]],c.d);
}
function urlibelle(o,b,_w,c={k:'#3a6ac8',kopf:'#4a8ae0',f:'rgba(200,230,255,.65)',f2:'rgba(230,245,255,.7)'}){
  const y=b?-1:0;o.R(-1,-9+y,.5,9-y,'#5a8a38');
  o.R(-7,-11+y,12,1,c.k);o.R(-7,-11+y,12,.5,'#5a8ae8');o.D(-7.5,-11+y,1.2,c.kopf);o.P(-8,-11.5+y,'#e0f0ff');
  if(b){o.E(-3,-13+y,3.5,1.2,c.f);o.E(1,-13+y,3.5,1.2,c.f2);o.E(-3,-9+y,3.5,1.2,c.f2);o.E(1,-9+y,3.5,1.2,c.f)}
  else{o.E(-3,-14+y,1.4,3.2,c.f);o.E(.5,-14+y,1.4,3.2,c.f2);o.E(-3,-8+y,1.4,2.5,c.f2);o.E(.5,-8+y,1.4,2.5,c.f)}
}
function tausendfuesser(o,b,_w,c={m:'#8a4a2a',d:'#5a2e1a',l:'#b06a3a'}){
  for(let i=0;i<9;i++){const x=-8+i*2,y=-2-Math.sin(i*.8+(b?1:0))*.8;o.E(x,y,1.3,1.1,i%2?c.m:c.l);o.L(x,y+.8,x-.6+(b&&i%2?.6:0),0,c.d,.3);o.L(x,y+.8,x+.6,0,c.d,.3)}
  o.D(-9.5,-2.3,1.2,c.d);o.L(-10,-3,-11.5,-4.5,c.d,.3);o.L(-9.5,-3,-10.5,-5,c.d,.3);auge(o,-10,-2.5);
}
function urfisch(o,b,_w,c={m:'#8a8a6a',d:'#5a5a48',l:'#b0b090',platte:'#6a6a58'}){
  wellen(o,0,8);const y=b?-1:0;
  o.E(0,-4+y,5,2.2,c.m);o.R(-4,-6+y,4,4,c.platte);o.R(-4,-6+y,4,.5,c.l);o.R(4.5,-5.5+y,1.5,3,c.d);o.P(6,-6+y,c.d);o.P(6,-2.5+y,c.d);
  auge(o,-3,-4.8+y);o.R(-5,-3.5+y,1,.5,c.d);for(const x of [-1,1,3])o.P(x,-5+y,c.l);
}
function trilobit(o,b,_w,c={m:'#9a7a5a',d:'#6a5038',l:'#c0a07a'}){
  const x=b?1:0;o.E(x,-1.8,3.5,2,c.m);for(let i=0;i<5;i++)o.R(x-2.5,-3+i*.6,5,.3,c.d);o.R(x-.5,-3.6,1,3.6,c.l);
  o.E(x-3.5,-1.8,1.5,1.8,c.m);o.P(x-4,-2.5,O);o.L(x-4.5,-.5,x-6,.3,c.d,.3);o.L(x+3,-.5,x+4.5,.3,c.d,.3);
}
function urschildkroete(o,b,_w,c={m:'#4a6a5a',d:'#2e4a3e',l:'#6a8a78',haut:'#8aa088'}){
  wellen(o,0,10);
  o.L(-5,-2,-9,-.5,c.haut,1);o.L(5,-2,9,-.5,c.haut,1);
  o.E(0,-3,6.5,2.6,c.m);o.E(0,-3.6,5,1.6,c.l);for(const x of [-3,0,3])o.R(x-.5,-5,1,3,c.d);
  const y=b?-.5:0;o.D(-7.5,-3.5+y,1.6,c.haut);o.R(-10,-3.5+y,1.5,.8,c.haut);auge(o,-8,-4+y);
}
function lavaechse(o,b,_w,c={m:'#3a3236',d:'#221e20',l:'#5a5054',glut:'#f08030',glutL:'#ffd070'}){
  o.L(5,-2,11,-1.5+(b?-1:0),c.m,1);o.L(11,-1.5+(b?-1:0),13,-3+(b?-1:0),c.d,.6);
  beine(o,[-3,3],-2,2,1.3,c.d);o.L(-4.5,-1,-6,0,c.d,.5);o.L(4,-1,5.5,0,c.d,.5);
  o.E(0,-2.8,5,1.8,c.m);for(let i=0;i<5;i++){o.P(-3+i*1.6,-4,c.glut);o.P(-2.5+i*1.6,-3.3,c.glutL)}
  o.E(-6,-3,2,1.4,c.m);o.R(-8.5,-3,2,1,c.m);auge(o,-6.3,-3.6);o.P(-9,-2.5,c.glut);
}
/* Großkopf: großer Zweibeiner mit kurzen Armen, freundlich mit offenem Lächeln */
function grosskopf(o,b,_w,c={m:'#6a8a4a',d:'#4a6a34',l:'#8aaa62',bauch:'#d8d8a8',streif:'#5a7a3e'}){
  o.L(5,-12,13,-8,c.m,2.6);o.L(13,-8,19,-6,c.m,1.4);o.L(19,-6,21,-5.5,c.d,.7);
  const s=b?1:0;o.R(-1-s,-8,3,8,c.d);o.R(3+s,-8,3,8,c.m);o.R(-2-s,-.5,4,.5,c.d);o.R(2.5+s,-.5,4,.5,c.d);
  o.E(2,-12,6,5,c.m);o.E(1,-10.5,4,3,c.bauch);for(const x of [3,5,7])o.R(x,-16,.6,3,c.streif);
  o.L(-2,-12,-3.5,-11,c.d,.6);o.L(-3.5,-11,-4,-11.8,c.d,.4);
  o.E(-4,-18,5,3.4,c.m);o.R(-10,-18,4,3.2,c.m);o.E(-3,-20,3.5,1.2,c.l);
  o.R(-10,-15.5,6,.6,c.d);o.R(-9.5,-15.2,5,.5,'#f0e8d0');auge(o,-5,-19.5);o.P(-9.5,-18.5,c.d);
}

/* ---------- Einträge ---------- */
const T={
  'Brachiosaurus':{spur:dreizeh(true),heim:nest(),fig:langhals,schatten:12},
  'Triceratops':{spur:dreizeh(true),heim:nest(['#e0d0b0','#d8c4a0','#ecdcc0']),fig:dreihorn,schatten:9},
  'Compsognathus':{spur:dreizeh(),heim:farnversteck,fig:flitzer},
  'Parasaurolophus':{spur:dreizeh(true),heim:nest(['#c8d0e8','#b8c4e0','#dce2f0'],'#7a86aa'),fig:entenschnabel,schatten:8},
  'Ankylosaurus':{spur:dreizeh(true),heim:felsspalt,fig:panzerechse,schatten:9},
  'Stegosaurus':{spur:dreizeh(true),heim:nest(['#d8e0c0','#c8d4ac','#e4ead0'],'#7a8a5a'),fig:plattenruecken,schatten:9},
  'Pteranodon':{spur:dreizeh(),heim:felsspalt,fig:flugsaurier},
  'Plesiosaurus':{spur:schleifspur,heim:tuempel,fig:meeresechse,wasser:true},
  'Deinosuchus':{spur:schleifspur,heim:tuempel,fig:urkrokodil,schatten:9},
  'Beelzebufo':{spur:'pfote',heim:tuempel,fig:riesenfrosch},
  'Meganeura':{spur:'vogel',heim:tuempel,fig:urlibelle},
  'Arthropleura':{spur:schleifspur,heim:loch,fig:tausendfuesser},
  'Dunkleosteus':{spur:schleifspur,heim:tuempel,fig:urfisch,wasser:true},
  'Trilobit':{spur:schleifspur,heim:loch,fig:trilobit},
  'Archelon':{spur:schleifspur,heim:tuempel,fig:urschildkroete,wasser:true},
  'Dimetrodon':{spur:dreizeh(),heim:lavaspalt,fig:lavaechse},
  'Tyrannosaurus':{spur:dreizeh(true),heim:nest(['#e8dcc0','#d0c4a0','#f0e6d0'],'#6a5a3a'),fig:grosskopf,schatten:9}
};
const GROSS={'Brachiosaurus':{b:48,h:58,fuss:4},'Tyrannosaurus':{b:44,h:36,fuss:4},'Parasaurolophus':{b:40,h:32,fuss:4}};
const LICHT={'Dimetrodon':[0,-3,5,'255,150,70']};
export const URZEIT_TIERE=Object.fromEntries(Object.entries(T).map(([n,t])=>{
  const e=tierEintrag(n,t,GROSS[n]);if(LICHT[n])e.licht=LICHT[n];return [n,e];
}));
export {nest,dreizeh,wellen};
