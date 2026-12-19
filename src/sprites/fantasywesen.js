/* Die übrigen Tiere der Fantasy-Welt (Paket 11b, vierter Schub), jedes mit eigener Figur.
   Spuren und Unterschlupf erben sie von ihrer Vorlage aus fantasyliste.js, damit Plätze und Wasser gleich bleiben.
   Wo die Form einer Standardfigur passt (Hase, Eule, Reh, Schwan), bekommt sie ein eigenes Merkmal, das die Figur prägt. */
import {SCHATTEN,O,LAUB} from './farben.js';
import {tierEintrag,TIERE} from './tiere.js';
import {greif,wolf,pferd,funkenspur} from './fantasytiere.js';
import {stern,sichel} from './fantasybauten.js';
import {ABLEITUNG} from './fantasyliste.js';
import {schattiere} from './neustil.js';
import {rehNeu,haseNeu,euleNeu} from './tierbilder.js';

const GOLD='#f2c94c',GOLDD='#b8862a',FUNKE='#fff6c8';
const krone=(o,x,y)=>{o.R(x-1.5,y-1,3,1,GOLD);o.P(x-1.5,y-1.5,GOLD);o.P(x,y-2,GOLD);o.P(x+1,y-1.5,GOLD);o.P(x,y-1,'#d84a5a');o.P(x-1,y-.5,GOLDD)};
const P4=(o,xs,y,h,f)=>xs.forEach(x=>o.R(x,y,1,h,f));
/* Wellen um eine Figur im Wasser */
const wellen=(o,x,w)=>{o.R(x-w,-1.5,w*2,.5,'#d8f0fb');o.R(x-w+1,-1,w*2-2,.5,'rgba(216,240,251,.6)')};

/* ---------- Figuren (schauen nach links, b: zweites Bild) ---------- */
function kobold(o,b){
  const R='#3e7a3a',RD='#2a5a2a',H='#e8c8a0',M='#b8343e';
  o.R(-2,-2,1.5,2,'#4a3020');o.R(.5,-2,1.5,2,'#4a3020');
  o.R(-2.5,-6.5,5,4.5,R);o.R(-2.5,-3,5,1,RD);o.R(-2,-6.5,1,4,'#5a9a4a');
  o.D(0,-8.5,2,H);o.P(-1,-9,O);o.L(-2,-9,-3.8,-10.5,H,.5);o.L(2,-9,3.8,-10.5,H,.5);o.R(-1.5,-7.5,1,.5,'#c88a70');
  o.R(-2,-11,4,1.5,M);o.R(-1.5,-12.5,3,1.5,M);o.R(-.5,-14,2,1.5,M);o.P(1.5,-14.5,'#f0e6d0');
  /* Laterne */
  const ly=b?-6:-5;o.L(2.5,-5,4,ly-1,'#5a4030',.5);o.R(3.5,ly-.5,1.5,2,'#3a2c26');o.R(3.75,ly,1,1,GOLD);o.P(3.75,ly,FUNKE);
}
function kater(o,b){
  const K='#26222e',KL='#3e3a4a';
  if(b){o.L(4,-1,9,-1.5,K,1);o.L(9,-1.5,10,-4,K,.7)}else{o.L(4,-2,7,-6,K,1);o.L(7,-6,6,-9,K,.7)}
  o.E(1.5,-3.5,4,3.2,K);o.E(2.5,-4.5,2.5,1.5,KL);P4(o,[-2,0],-2,2,K);o.R(-2.5,-.5,4,.5,K);
  o.D(-2.5,-8,2.6,K);o.R(-5,-11,1.5,2,K);o.R(-1.5,-11,1.5,2,K);o.P(-4.5,-10,'#5a3a4a');o.P(-1,-10,'#5a3a4a');
  o.P(-3.5,-8.5,'#e8d040');o.P(-1.5,-8.5,'#e8d040');o.P(-2.5,-7,'#c87a8a');
}
function rabe(o,b){
  const K='#22202c',KL='#3c3a52',S='#1a1820';
  o.R(-.5,-1.5,.5,1.5,'#4a4040');o.R(1,-1.5,.5,1.5,'#4a4040');
  o.E(1.5,-4,4,2.3,K);o.L(4.5,-4,8,-3,K,1);o.E(2.5,-4.8,2.5,1.2,KL);o.P(3,-5,'#6a6890');
  const ky=b?-4:-6.5;o.D(-2.5,ky,2,K);o.R(-6,ky,3,.8,S);o.R(-5.5,ky+.5,2,.5,S);o.P(-3,ky-.5,'#e8e4d8');
  if(b){o.R(-5,-2,1.5,.5,'#c8a860')}
}
function eulePlus(o,b){
  euleNeu(o,b,{base:'#6a5a9a',belly:'#b8a8e0',fleck:'#4a3a7a'});
  o.R(-3.5,-3.5,3,2,'#8a3a3a');o.R(-3.5,-3.5,3,.5,'#c85a5a');o.R(-2.2,-3.5,.5,2,GOLD);
  stern(o,4,-12,FUNKE);
}
function hirsch(o,b){
  rehNeu(o,b,{B:'#dfe4ec',b:'#a8b0c0',L:'#f6f8fc',C:'#eef0f6',W:'#ffffff',D:'#7a8090',E:'#1a1410',H:'#ffffff',N:'#4a4e5a',i:'#e8c8d8'});
  const A='#a8f0ff',y=b?-9:-17,x=b?-9:-8.5;
  for(const s of [-1,1]){o.L(x,y,x+s*2,y-4,A,.5);o.L(x+s*1,y-2,x+s*3.5,y-2.5,A,.5);o.L(x+s*2,y-4,x+s*1.5,y-6,A,.5);o.L(x+s*2,y-4,x+s*4,y-5,A,.5);o.P(x+s*4,y-5,FUNKE);o.P(x+s*1.5,y-6,FUNKE)}
  stern(o,4,-14,'#c8f8ff');
}
function mondhase(o,b){
  haseNeu(o,b,{base:'#b8c0d8',belly:'#eef0fa',ohr:'#e8b8d0'});
  sichel(o,2,b?-4:-3.5,1.6,'#fff6c8');sichel(o,5,-11,1.8,'#f4f0d0');
}
function geist(o,b,c){
  const y=b?-1:0;
  for(let i=0;i<4;i++)o.E(1+i*1.6,-2.5+y-i*.3,2.4-i*.45,1.4-i*.2,c.d);
  o.E(0,-7+y,3.6,4.8,c.m);o.E(-.8,-8+y,2.2,3,c.l);
  if(c.geweih){for(const s of [-1,1]){o.L(s*1.5,-11+y,s*3.5,-15+y,c.geweih,.5);o.L(s*2.5,-13+y,s*4.5,-13.5+y,c.geweih,.5);o.P(s*4.5,-14+y,'#c8f0a0')}}
  if(c.kapuze){o.E(0,-10+y,3.6,2.5,c.kapuze);o.E(0,-9+y,2,1.6,'#1a2a24')}
  o.P(-1.5,-9+y,c.auge);o.P(.5,-9+y,c.auge);
  if(c.blatt)for(const [x,yy] of [[-3,-5],[3,-7],[1,-3]])o.R(x,yy+y,1,.5,c.blatt);
}
function gluehfuchs(o,b){
  const F='#e0902a',W='#fff0c8',D='#4a2a18',S='#ffd860';
  P4(o,[-4,-2,2,4],-3,3,D);o.R(-5,-7,10,4,F);o.R(-4,-4,8,1,W);o.R(-4,-7,8,.5,'#f0b048');
  if(b){o.L(5,-7,7,-12,F,1.5);o.D(7.5,-13,1.6,S);o.P(7.5,-14,FUNKE)}else{o.L(5,-6,10,-8,F,1.5);o.D(11,-8.5,1.6,S);o.P(11.5,-9,FUNKE)}
  o.R(-9,-9,5,4,F);o.R(-11,-7.5,2,2,W);o.P(-11,-7.5,O);o.P(-7.5,-8,'#ffe070');o.R(-8.5,-11,1.5,2,'#a85a1a');o.R(-6,-11,1.5,2,'#a85a1a');
  stern(o,-2,-10,FUNKE);
}
function troll(o,b){
  const T='#7a8060',TD='#565c42',TL='#9aa07a',M='#4f8a34';
  o.R(-5,-4,3,4,TD);o.R(1.5,-4,3,4,TD);o.R(-5.5,-.5,4,.5,TD);o.R(1,-.5,4,.5,TD);
  o.E(0,-9,6.5,6,T);o.E(1,-8,4.5,4,TL);o.E(-1,-6,4,1.5,'#6a5a3a');
  o.D(-3,-15,3.2,T);o.R(-6.5,-15,2,1.5,TL);o.P(-4,-16,O);o.P(-2.2,-16,O);o.R(-4.5,-13.5,3,.5,TD);o.P(-4.2,-13,'#f0ead8');
  o.E(-2,-18,3.5,1.2,M);o.E(0,-17.5,2,1,LAUB[2]);o.P(-3,-19,'#e8a0c0');
  o.E(4,-13,1.8,1,M);
  if(b){o.L(5,-9,9,-15,'#6a4a30',1);o.D(9.5,-15.5,1.2,'#6a4a30')}else{o.L(5,-6,8,-1,'#6a4a30',1);o.R(6,-7,2,2,T)}
  o.R(-7.5,-11,2.5,5,T);
}
function kroete(o,b,{f='#6a6a3a',fl='#8a8a50',warze='#4a4a28',k=true}={}){
  o.R(-4,-1,2,1,f);o.R(2,-1,2,1,f);o.E(0,-2.5,4,2.8,f);o.E(0,-2,3,1.5,fl);
  for(const [x,y] of [[-2,-4],[1.5,-4.5],[2.5,-2.5],[-1,-3]])o.P(x,y,warze);
  o.D(-2,-5,1.1,f);o.D(2,-5,1.1,f);o.P(-2,-5,'#e8c040');o.P(2,-5,'#e8c040');o.P(-2,-4.8,O);o.P(2,-4.8,O);
  o.R(-2,-2.5,4,.5,b?'#e8c8a0':'#3a3a20');
  if(k)krone(o,0,-5.5);
}
function seeschlange(o,b,c){
  wellen(o,0,8);
  for(const [x,h] of [[6,2],[2,3],[-1.5,2.5]]){o.E(x,-1.5,1.8,h,c.m);o.E(x-.5,-1.5-h*.4,.9,h*.5,c.l);o.R(x-1.5,-1.5,3,1.5,'#4f92b8')}
  const ky=b?-6:-8;o.L(-4,-1.5,-6,ky+1,c.m,1.5);o.E(-7,ky,2.4,1.5,c.m);o.R(-10,ky+.3,2,.8,c.m);o.P(-7.5,ky-.5,c.auge);
  if(c.flosse){o.L(-6,ky-1,-4,ky-3,c.d,.5);o.L(-5,ky-1,-3.5,ky-2,c.d,.5);for(const x of [6,2])o.R(x-.25,-4.5,.5,1.5,c.d)}
  o.R(-1.5,-1,3,.5,'#d8f0fb');
}
function riesenschildkroete(o,b){
  const H='#3a8a8a',HD='#2a6a6a',HL='#5ab0a8';
  P4(o,[-5,4],-1.5,1.5,'#7a9a6a');o.E(0,-4,7,4,H);o.E(0,-4.6,5.5,3,HL);
  for(const [x,y] of [[-3,-4],[0,-5.5],[3,-4]]){o.E(x,y,1.4,1,HD);o.P(x,y,'#8ad0c8')}
  o.R(-7,-2,14,.5,HD);const k=b?-3:-4;o.E(-8.5,k,2,1.4,'#7a9a6a');o.P(-9.5,k-.5,O);
  /* kleiner Baum auf dem Panzer */
  o.R(.5,-11,1,4,'#6e4a2e');o.D(1,-12,2.5,LAUB[1]);o.D(.5,-12.5,1.8,LAUB[0]);o.P(0,-13.5,LAUB[3]);o.P(2,-12,'#e87ca0');
}
function papagei(o,b){
  const R='#d8382c',B='#2a6ad0',Y='#f2c230';
  o.R(-4,-4,9,1,'#6e4a2e');o.R(-4,-4,9,.5,'#8e6440');o.R(-.5,-4,.5,.8,'#c8a040');o.R(1,-4,.5,.8,'#c8a040');
  o.E(.5,-7,2.2,3,R);o.R(1,-8,2,3,B);o.R(1.5,-6,1.5,1,Y);o.L(1.5,-4.5,3,-1,B,.7);o.L(2,-4.5,3.5,-.5,R,.5);
  const ky=b?-9.5:-10.5;o.D(-.3,ky,1.8,R);o.P(-.8,ky-.3,'#f0f0f0');o.P(-.8,ky-.3,O);o.R(-2.8,ky,1.2,1.2,'#f0e8d0');o.P(-2.8,ky+1,'#3a3430');
}
function meerjungfrau(o,b){
  const S='#4a9a9a',SL='#7ad0c8',HA='#d8603a',HAL='#f08a50',H='#f0c8a8';
  /* Fels */
  o.E(0,-2,7,2.8,'#7a8590');o.E(-1,-3,5,1.8,'#9aa4ae');o.P(-3,-4,'#c0c8d0');
  o.L(1,-5,6,-3,S,1.5);o.L(6,-3,8.5,-2,S,1);o.L(8.5,-2,10,-4,SL,.7);o.L(8.5,-2,10,-.5,SL,.7);
  for(let i=0;i<3;i++)o.P(2+i*1.5,-4.5+i*.5,SL);
  o.R(-1,-9,2.5,4,H);o.R(-1,-7,2.5,1,'#7ac0b8');
  o.D(-.5,-10.5,1.6,H);o.P(-1.3,-10.7,O);
  o.R(-.5,-12.5,2.5,1.5,HA);o.R(1,-12,1.5,5,HA);o.R(1.5,-8,1,2,HAL);o.P(.5,-12.5,HAL);
  if(b){o.L(-1,-8,-3,-11,H,.5)}else{o.L(-1,-8,-3,-6,H,.5)}
  o.P(.5,-11.5,'#f4f8ff');
}
function nixe(o,b){
  const S='#3a8ab0',SL='#8ad0f0',HA='#7ad0a0',H='#e8d0c0';
  wellen(o,0,7);
  o.R(-1,-5,2.5,3.5,H);o.R(-1,-3.5,2.5,1,'#5ab0d0');o.D(-.5,-6.5,1.6,H);o.P(-1.3,-6.7,O);
  o.R(-.5,-8.5,2.5,1.5,HA);o.R(1,-8,1.5,5.5,HA);o.P(.5,-8.5,'#c8f0d8');
  const fx=b?6:5,fy=b?-3:-2;o.L(fx-1,-1.5,fx,fy,S,1);o.L(fx,fy,fx+1.5,fy-2,SL,.7);o.L(fx,fy,fx+2,fy+.5,SL,.7);
  o.P(-3,-3,'#d8f0fb');o.P(3,-4,'#d8f0fb');
}
function wasserpferd(o,b){
  const W='#6ab0d8',WL='#c8ecff',M='#e8f8ff';
  wellen(o,0,8);
  for(let i=0;i<5;i++)o.L(7,-11+i,9+i*.6,-6+i*.8+(b?.5:0),i%2?WL:W,.6);
  const p=pferd(o,b,{W,D:'#3a80b0',H:'#3a80b0',A:O});
  const [[ax,ay],[bx,by]]=p.hals;
  for(let i=0;i<3;i++)o.L(ax+i*.5,ay+i*.4,bx+i*.6,by+i*.5,i===1?WL:M,.5);
  for(const [x,y] of [[-2,-11],[2,-11.5],[0,-9]])o.P(x,y,M);
}
function libellen(o,b,c){
  for(const [x,y,s] of [[-4,-9,1],[3,-12,-1],[5,-6,1]]){const yy=y+(b?s*.5:0);
    o.R(x-.25,yy,2.5,.5,c.k);o.P(x-.5,yy,c.kopf);
    o.E(x+.5,yy-.8,1.4,.6,c.f);o.E(x+.5,yy+.9,1.4,.6,c.f);o.E(x+1.6,yy-.7,1.1,.5,c.f2);o.E(x+1.6,yy+.8,1.1,.5,c.f2);
    if(c.funke)u0(o,x+3.5,yy,c.funke)}
  for(let i=0;i<3;i++)o.L(-1+i*.8,0,-1.3+i*.8,-4-i,'#5d8a38',.5);
}
const u0=(o,x,y,f)=>o.P(x,y,f);
function motten(o,b){
  for(const [x,y,s] of [[-3,-8,1],[3,-11,-1]]){const yy=y+(b?s:0),w=b?1.6:2.4;
    o.E(x-1.2,yy,w,2,'#e8b8d8');o.E(x+1.2,yy,w,2,'#e8b8d8');o.D(x-1.4,yy-.3,.6,'#a868c8');o.D(x+1.4,yy-.3,.6,'#a868c8');
    o.E(x-1,yy+1.5,1,.9,'#f8d8ec');o.E(x+1,yy+1.5,1,.9,'#f8d8ec');o.R(x-.25,yy-1.5,.5,3.5,'#5a3a4a');
    o.L(x,yy-1.5,x-1,yy-2.5,'#5a3a4a',.3);o.L(x,yy-1.5,x+1,yy-2.5,'#5a3a4a',.3)}
  o.R(0,-6,.5,6,LAUB[1]);o.D(0,-6.5,1,'#f8f4e0');o.P(0,-6.5,GOLD);
}
function fische(o,b){
  wellen(o,0,8);
  for(const [x,h,s] of [[-4,b?5:3,1],[3,b?2.5:5,-1]]){const y=-2-h;
    o.E(x,y,2,1,'#f2c94c');o.R(x+1.5*s,y-1,1,2,'#e0a030');o.P(x-1.3*s,y-.3,O);o.P(x-.5*s,y-.5,'#fff6c8');
    o.P(x,y+2,'rgba(216,240,251,.8)');o.P(x+.5*s,y+3,'rgba(216,240,251,.8)')}
  o.R(-1,-1.5,2,.5,'#fff6c8');
}
function schwanenprinz(o,b){
  TIERE['Schwan'].fig(o,b);
  const y=b?-6:-11;krone(o,-4,y-.5);o.R(-3,y+3,1.5,.5,GOLD);
  for(const [x,yy] of [[-1,-5],[4,-7]])stern(o,x,yy,FUNKE);
}
function goldschaf(o,b){
  const G='#e8c04a',GL='#fff0a0',GD='#b8862a',K='#3a3430';
  P4(o,[-4,-2,2,4],-3,3,K);
  for(const [x,y,r] of [[-3,-5,2.2],[0,-6,2.6],[3,-5,2.2],[-1.5,-4,2],[1.5,-4,2]])o.D(x,y,r,G);
  for(const [x,y] of [[-3,-6],[0,-7.5],[2.5,-6.5],[-1,-5],[1.5,-4.5]])o.P(x,y,GL);
  const ky=b?-3.5:-5.5;o.E(-5.5,ky,1.6,1.3,K);o.P(-6.5,ky-.3,'#e8e0d0');o.D(-5,ky-1.5,1,GD);o.P(-5,ky-1.5,GOLD);
  stern(o,3,-10,FUNKE);
}
function krake(o,b){
  const K='#9a5ac8',KD='#6a3a98',KL='#c08ae8';
  for(let i=0;i<5;i++){const x=-4+i*2,ww=b?(i%2?1:-1):(i%2?-1:1);o.L(x,-3,x+ww*1.5,-.5,KD,.8);o.P(x+ww*1.5,-.5,KL)}
  o.E(0,-6,4,4,K);o.E(-1,-7,2.5,2.5,KL);o.D(-1.5,-5.5,1,'#ffffff');o.D(1.5,-5.5,1,'#ffffff');o.P(-1.5,-5.5,O);o.P(1.5,-5.5,O);
  for(const [x,y] of [[2,-8],[-2.5,-8.5],[0,-9.5]])o.P(x,y,KD);
}
function seepferdchen(o,b){
  const S='#e8a830',SD='#b8782a',SL='#ffd070';
  wellen(o,0,6);const y=b?-1:0;
  o.L(1,-2+y,2.5,-1+y,S,.7);o.L(2.5,-1+y,2,-2.5+y,S,.5);
  o.E(0,-5+y,1.8,3,S);o.R(-.5,-7+y,1,3,SL);for(let i=0;i<4;i++)o.R(1.2,-7.5+y+i*1.3,.8,.5,SD);
  o.D(-.5,-9+y,1.6,S);o.R(-3.5,-9+y,2.5,.9,S);o.P(-1,-9.5+y,O);o.R(0,-11+y,1,1.5,SD);o.R(1,-8+y,1.5,.5,SD);
}

/* ---------- Einträge ---------- */
const vorlage=name=>TIERE[ABLEITUNG[name][0]];
const T={
  'Kobold':{fig:kobold,licht:[4,-5,4,'255,214,140']},
  'Schwarzer Kater':{fig:kater},
  'Rabe':{fig:rabe},
  'Weise Eule':{fig:eulePlus},
  'Elfenhirsch':{fig:hirsch,licht:[-8,-19,6,'170,240,255'],schatten:7},
  'Mondhase':{fig:mondhase,licht:[3,-6,6,'230,236,255']},
  'Waldgeist':{fig:(o,b)=>geist(o,b,{d:'rgba(150,220,170,.35)',m:'rgba(170,235,190,.7)',l:'rgba(220,255,230,.8)',auge:'#2a5a3a',geweih:'#8ab870',blatt:'#5aa040'}),licht:[0,-8,7,'170,240,190'],spur:funkenspur},
  'Moorgeist':{fig:(o,b)=>geist(o,b,{d:'rgba(170,180,175,.35)',m:'rgba(190,200,196,.7)',l:'rgba(230,236,232,.75)',auge:'#9ae86a',kapuze:'rgba(110,120,116,.85)'}),licht:[0,-8,6,'150,240,110'],spur:funkenspur},
  'Glühfuchs':{fig:gluehfuchs,licht:[8,-10,6,'255,210,110']},
  'Baumtroll':{fig:troll,schatten:7},
  'Kröte mit Krone':{fig:(o,b)=>kroete(o,b)},
  'Froschkönig':{fig:(o,b)=>{o.E(0,-.8,5,1.6,'#4f8a5a');o.R(-.25,-1.5,.5,1,'#3a6a44');kroete(o,b,{f:'#5aa040',fl:'#a8d870',warze:'#3e7a2e'})}},
  'Seedrache':{fig:(o,b)=>seeschlange(o,b,{m:'#3ab0a0',l:'#8ae8d8',d:'#1a7a70',auge:'#f2c94c',flosse:true})},
  'Seeschlange':{fig:(o,b)=>seeschlange(o,b,{m:'#6a5aa8',l:'#a898e0',d:'#3a2a78',auge:'#e8f040'})},
  'Riesenschildkröte':{fig:riesenschildkroete,schatten:8},
  'Papagei':{fig:papagei},
  'Meerjungfrau':{fig:meerjungfrau,schatten:7},
  'Nixe':{fig:nixe,wasser:true},
  'Wasserpferd':{fig:wasserpferd,wasser:true,schatten:8},
  'Glühlibellen':{fig:(o,b)=>libellen(o,b,{k:'#e0b030',kopf:'#f2c94c',f:'rgba(255,240,180,.75)',f2:'rgba(255,250,220,.75)',funke:FUNKE}),licht:[0,-9,7,'255,230,140']},
  'Feenmotten':{fig:motten,licht:[0,-9,5,'240,200,240']},
  'Leuchtfische':{fig:fische,licht:[0,-5,6,'255,220,120']},
  'Schwanenprinz':{fig:schwanenprinz},
  'Goldschaf':{fig:goldschaf},
  'Krake':{fig:krake},
  'Seepferdchen':{fig:seepferdchen,wasser:true},
  'Schneegreif':{fig:(o,b)=>greif(o,b,{L:'#e8ecf2',LD:'#a8b4c4',LL:'#ffffff',F:'#ffffff',FD:'#d0d8e4',FL:'#b8c4d4',FLL:'#e4eaf2',K:'#8a98ac'}),schatten:8},
  'Frostwolf':{fig:(o,b,w)=>wolf(o,b,w,{G:'#dfe8f0',GD:'#9aaabc',GL:'#ffffff',A:'#5ac8f0'}),schatten:8}
};
/* Diese Figuren sind schon im neuen Stil gezeichnet */
const FERTIG=new Set(['Schwanenprinz','Weise Eule','Elfenhirsch','Mondhase']);
const GROSS={'Baumtroll':{b:32,h:32,fuss:4}};
export const FANTASY_WESEN=Object.fromEntries(Object.entries(T).map(([n,t])=>{
  const v=vorlage(n);
  const fig=FERTIG.has(n)?t.fig:(o,b,w)=>schattiere(o,u=>t.fig(u,b,w));   // 28e: Licht von oben links, der Schwan hat es schon
  const e=tierEintrag(n,{spur:v.spur,heim:v.heim,wasser:v.wasser,...t,fig},GROSS[n]);
  if(t.licht)e.licht=t.licht;
  return [n,e];
}));
