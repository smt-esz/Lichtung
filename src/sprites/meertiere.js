/* Tiere des Meeres (Paket 14): Wal, Delfin, Meeresschildkröte, Fische, Rochen, Qualle, Seekuh, Seeotter, dazu am Strand
   Seestern, Einsiedlerkrebs, Hummer und die Vögel der Küste. Ruhig und rundlich gezeichnet wie die übrigen Tiere.
   Format wie tiere.js (tierEintrag): Spuren, Unterschlupf, scheu, bleibt. Tiere schauen nach links, Fußpunkt (0,0) unten
   in der Mitte, Einheiten zu 2 Pixeln. Tiere im Wasser schwimmen in ihrer eigenen kleinen Wasserstelle. */
import {SCHATTEN,O,WASSER as Wa} from './farben.js';
import {tierEintrag} from './tiere.js';
import {schattiere} from './neustil.js';

const AUGE='#fff6e0',GISCHT='#e8f6fc';
const auge=(o,x,y)=>{o.P(x,y,AUGE);o.P(x-.5,y,O)};
/* Seit 21e: weiche Wasserlinie ohne Umriss (halb durchsichtig, darum zieht pinsel.js keinen Rand), vorher ein harter weißer Balken */
const wellen=(o,x,w)=>{o.E(x,-1.2,w*.85,1.3,'rgba(232,246,252,.22)');o.R(x-w*.7,-1.5,w*.45,.5,'rgba(232,246,252,.5)');o.R(x+w*.2,-.9,w*.35,.5,'rgba(232,246,252,.4)')};

/* ---------- Spuren ---------- */
/* Im Sand: kleine Kreise, wo etwas aufgetaucht ist, und Schaum */
const ringe=(u,info)=>{for(let i=0;i<4;i++){const x=-9+i*6,y=-1-(i%2)*1.5;u.E(x,y,2.2,.9,'rgba(120,170,200,.55)');u.E(x,y,1.4,.5,'rgba(216,240,251,.8)')}
  for(let i=0;i<6;i++)u.P(-10+i*4,-3+(i%3),GISCHT)};
/* Kleine Krabbenspuren: Punktreihen nach beiden Seiten */
const krabbelspur=u=>{for(let i=0;i<9;i++){const x=-12+i*3,y=-1-(i%3)*.6;u.P(x,y,'#8a6a3a');u.P(x+.5,y-1.2,'#8a6a3a');u.P(x-.5,y+.8,'#a8885a')}};
/* Vogelspuren mit Schwimmhaut */
const schwimmfuss=u=>{for(let i=0;i<6;i++){const x=-10+i*4,y=-.5-i*1.1+(i%2?1.4:-.4);u.L(x,y,x-1.2,y-1.6,'#7a5a32',.5);u.L(x,y,x,y-2,'#7a5a32',.5);u.L(x,y,x+1.2,y-1.6,'#7a5a32',.5);u.L(x-1.2,y-1.6,x+1.2,y-1.6,'rgba(122,90,50,.5)',.3)}};

/* ---------- Unterschlupf ---------- */
const riffstein=(o,u)=>{u.E(0,-1.5,8,2.6,Wa.ufer);u.E(0,-1.7,7.2,2.1,Wa.m);o.E(0,-3,4.5,3,'#8a8478');o.E(-1,-3.6,3.4,2,'#a8a294');
  o.D(-3,-5,1.2,'#e86a6a');o.D(2,-5.5,1,'#f0a050');o.L(3.5,-3,4.5,-7,'#c86aa8',.5);o.L(4.5,-5,5.5,-6.5,'#c86aa8',.4);o.P(-1,-6,'#ffe0e0')};
const tangbett=(o,u)=>{u.E(0,-1.5,8,2.6,Wa.ufer);u.E(0,-1.7,7.2,2.1,'#2e6a80');for(let i=0;i<6;i++){const x=-5+i*2;o.L(x,-1,x+(i%2?1:-1),-6-(i%3)*1.5,i%2?'#5a7a2a':'#6a8a34',.6)}};
const sandmulde=(o,u)=>{u.E(0,0,7,2,SCHATTEN);o.E(0,-1.2,6,2,'#d8c08a');o.E(0,-1.4,4.4,1.3,'#b89c64');o.E(-.5,-1.5,2,.7,'#8a7048')};
const klippennest=(o,u)=>{u.E(0,0,8,2,SCHATTEN);o.E(0,-3.5,7,4,'#d8d4cc');o.E(-1,-4,5.5,3,'#ecebe4');o.R(-6,-2,12,.5,'#b0aca2');
  o.E(1,-7,3,1.2,'#8a6a40');o.E(1,-7.3,2.2,.8,'#5a4028');o.E(.5,-7.6,.8,.6,'#f0ead8');o.E(1.8,-7.5,.8,.6,'#e8e4d8')};
const muschelschale=(o,u)=>{u.E(0,0,6,1.6,SCHATTEN);for(let i=0;i<5;i++){const a=-1.1+i*.55;o.L(0,-.5,Math.sin(a)*5,-.5-Math.cos(a)*4,'#e8c8b0',1)}
  o.E(0,-.8,5.4,1.2,'#f0d8c0');for(let i=0;i<5;i++){const a=-1.1+i*.55;o.L(0,-.5,Math.sin(a)*4.6,-.5-Math.cos(a)*3.6,'#c89a80',.3)}};
const schneckenhaus=(o,u)=>{u.E(0,0,6,1.6,SCHATTEN);o.D(0,-3,3,'#e0b890');o.D(.4,-3.3,2,'#f0d0a8');o.D(.8,-3.6,1,'#c89060');o.P(1,-3.8,'#fff0d8');o.R(-3,-1,2,1,'#c89060')};

/* ---------- Figuren (b: zweites Bild) ---------- */
function wal(o,b){
  const R='#4a6a8a',D='#36506c',L='#6a8aa8',B='#c8d8e0';
  /* Fontäne im zweiten Bild */
  if(b){o.L(-8,-11,-9,-17,GISCHT,.6);o.L(-8,-11,-6,-16,GISCHT,.6);o.P(-10,-17.5,GISCHT);o.P(-5.5,-16.5,GISCHT)}
  o.E(0,-4,13,5,R);o.E(-1,-5.5,10,2.5,L);o.E(-2,-1.8,10,1.6,B);for(let x=-9;x<6;x+=2)o.R(x,-2.4,.5,1.2,D);
  /* Schwanzflosse hinten */
  o.L(11,-4,16,-6,R,1.4);o.L(16,-6,19,-9,R,1);o.L(16,-6,19,-3.5,R,1);
  o.R(-6,-2.5,3,1,D);auge(o,-9,-4.5);o.R(-13,-3.5,3,.5,D);
  wellen(o,0,13);
}
function delfin(o,b){
  const R='#7a92a8',D='#58708a',L='#a8bccc',B='#e0e8ee';const y=b?-2:0;
  o.E(1,-6+y,7,3,R);o.E(1,-7+y,5,1.5,L);o.E(0,-4.6+y,5,1.2,B);
  o.L(-5,-6+y,-9,-5.2+y,R,1);o.R(-10,-5.5+y,2,1,R);auge(o,-5,-6.8+y);o.L(-6,-5+y,-9,-4.6+y,D,.3);
  o.L(1,-9+y,3,-12+y,D,.8);o.L(3,-12+y,4,-9+y,D,.6);
  o.L(7,-6+y,10,-8+y,R,.8);o.L(10,-8+y,11,-5+y,D,.6);
  if(!o.ohneWellen)wellen(o,0,9);if(b){o.P(-8,-2,GISCHT);o.P(6,-2.5,GISCHT)}   // ohneWellen: Kachel der Weltwahl (Paket 16)
}
function meeresschildkroete(o,b){
  const P='#6a7a4a',PD='#4a5a32',PL='#8a9a62',H='#9ab08a',HD='#6a806a';
  const f=b?1:0;
  o.L(-5,-3,-9,-1+f,H,1);o.L(5,-3,9,-1-f,H,1);o.L(-4,-1,-7,1,HD,.8);o.L(4,-1,7,1,HD,.8);
  o.E(0,-3.5,6,3.5,P);o.E(0,-4,4.5,2.6,PL);for(const [x,y] of [[-2,-4.5],[2,-4.5],[0,-3],[-3,-3],[3,-3]])o.E(x,y,1.3,.9,PD);
  o.E(-7,-4,2.2,1.6,H);auge(o,-7.5,-4.6);o.P(-9,-3.6,HD);
  wellen(o,0,8);
}
function anemonenfisch(o,b){
  const R='#f08030',W='#fff6ea',D='#2a2420';const y=b?-.5:0;
  o.E(0,-4+y,4.5,2.6,R);for(const x of [-2,1.5]){o.R(x,-6.4+y,1,4.8,W);o.R(x-.5,-6.4+y,.5,4.8,D)}
  o.L(4,-4+y,7,-6+y,R,.8);o.L(4,-4+y,7,-2+y,R,.8);o.R(6.5,-6+y,.5,4,D);
  o.L(-1,-6.5+y,2,-7.5+y,R,.6);auge(o,-3,-4.8+y);
  for(let i=0;i<5;i++)o.L(-6+i*3,0,-6.5+i*3+(i%2),-3,i%2?'#e870a0':'#f0a0c0',.6);
  wellen(o,0,7);
}
function fischschwarm(o,b){
  const F=['#c8d8e8','#a8c0d8','#e0ecf4'];
  for(let i=0;i<7;i++){const x=-9+((i*7)%18)+(b?1:0),y=-3-((i*5)%7)+(b&&i%2?-.5:0);
    o.E(x,y,1.6,.8,F[i%3]);o.L(x+1.5,y,x+2.6,y-.8,F[1],.4);o.L(x+1.5,y,x+2.6,y+.8,F[1],.4);o.P(x-1,y-.3,O)}
  wellen(o,0,10);
}
function rochen(o,b){
  const R='#8a8a9a',D='#6a6a7a',L='#aaaabc';const f=b?1:0;
  o.E(0,-3,8,2.6-f*.4,R);o.L(-7,-3,-10,-4-f,R,.8);o.L(7,-3,10,-4-f,R,.8);o.E(0,-3.6,5,1.4,L);
  for(const [x,y] of [[-3,-3],[2,-2.6],[4,-3.4],[-1,-2.2]])o.P(x,y,D);
  o.L(8,-3,14,-2.5,D,.4);auge(o,-3,-4.6);auge(o,-.5,-4.8);
  wellen(o,0,9);
}
function qualle(o,b){
  const S='rgba(230,180,240,.85)',SD='rgba(190,130,220,.9)',L='#fff0ff';const y=b?-1:0;
  for(let i=0;i<5;i++){const x=-3+i*1.5;o.L(x,-6+y,x+(i%2?.8:-.8),-1+y*.5,SD,.4);o.L(x+(i%2?.8:-.8),-1+y*.5,x,1,SD,.3)}
  o.E(0,-7+y,4.2,3,S);o.E(0,-6.2+y,3.6,.8,SD);o.E(-1.2,-8.5+y,1.4,.8,L);
  wellen(o,0,6);
}
function seekuh(o,b){
  const R='#8a8a82',D='#6a6a62',L='#a8a8a0';
  o.E(1,-4,9,3.4,R);o.E(1,-5.2,7,1.6,L);o.L(9,-4,13,-3,R,1.4);o.E(14,-3,2.6,1.4,D);
  o.E(-8,-4.2,3,2.4,R);o.E(-10,-3.4,1.6,1.2,L);for(const [x,y] of [[-10.5,-3.5],[-9.5,-2.8]])o.P(x,y,D);
  auge(o,-8,-5.4);o.L(-4,-2,-6,0,D,.8);
  if(b)o.D(-11,-7,.6,GISCHT);
  wellen(o,1,11);
}
function kugelfisch(o,b){
  const R=b?'#e0c070':'#d8b868',D='#a08840',L='#f0dc98';const r=b?4.2:3.2;
  o.D(0,-4,r,R);o.D(-.8,-4.8,r*.6,L);for(let a=0;a<10;a++){const w=a*.63;o.P(Math.cos(w)*(r+.5),-4+Math.sin(w)*(r+.5),D)}
  for(let i=0;i<4;i++)o.P(-1+i,-3+(i%2),D);o.L(r,-4,r+2,-5.5,R,.6);o.L(r,-4,r+2,-2.5,R,.6);
  auge(o,-r+1.2,-5);o.P(-r+.3,-3.6,'#c86050');
  wellen(o,0,7);
}
function seeotter(o,b){
  const F='#7a5a3e',D='#5a3e28',L='#c8a888',H='#e0d0bc';
  /* liegt auf dem Rücken im Wasser, eine Muschel auf dem Bauch */
  o.E(1,-3,7,2.4,F);o.E(1,-4,5,1.4,L);o.L(7,-3,11,-2,F,1);o.E(-6,-4.6,2.8,2.4,F);o.E(-6.6,-4,1.8,1.4,H);
  auge(o,-6.5,-5.6);o.P(-8.3,-4.2,O);o.R(-1,-6,2,1,D);o.R(2,-6,2,1,D);
  o.E(b?.5:0,-6.5,1.6,.8,'#e8c8b0');o.P(b?0:-.5,-7,'#fff0e0');o.L(4,-3.5,6,-5.5,D,.6);
  wellen(o,1,10);
}
function seestern(o,b){
  const R=b?'#e86a4a':'#e05a3a',L='#f0a080';const w=b?.2:0;
  for(let a=0;a<5;a++){const t=-Math.PI/2+a*Math.PI*2/5+w;o.L(0,-2.5,Math.cos(t)*4.5,-2.5+Math.sin(t)*2.6,R,1.1)}
  o.D(0,-2.5,1.4,R);for(let a=0;a<5;a++){const t=-Math.PI/2+a*Math.PI*2/5+w;o.P(Math.cos(t)*2.5,-2.5+Math.sin(t)*1.5,L)}o.P(0,-2.5,L);
}
function einsiedlerkrebs(o,b){
  const S='#e8c8a0',SD='#c8a070',K='#d8604a',KD='#a8402e';
  o.D(2,-4,3.4,S);o.D(2.5,-4.5,2.2,'#f0dcc0');o.D(3,-5,1,SD);o.P(3.2,-5.2,'#fff');
  for(let i=0;i<3;i++)o.L(-1+i*.8,-1.5,-2.5+i*1.2,0,KD,.4);
  o.E(-2,-2.6,2,1.4,K);o.L(-3,-3,-4.5,-5.5-(b?.5:0),KD,.4);o.L(-2,-3,-3,-6,KD,.4);o.P(-4.5,-6-(b?.5:0),O);o.P(-3,-6.4,O);
  o.E(-4.5,-1.8,1.2,.9,K);o.P(-5.4,-2.2,KD);
}
function hummer(o,b){
  const R='#3a5a8a',D='#2a4068',L='#5a7aa8';const s=b?-.6:0;
  o.E(1,-2.6,4.5,1.6,R);for(let x=-1;x<6;x+=1.5)o.R(x,-4,.4,2.6,D);o.L(5,-2.6,8,-2,R,.8);o.L(8,-2,9,-3.2,L,.6);o.L(8,-2,9,-.8,L,.6);
  o.E(-4,-3,1.8,1.4,R);o.L(-5,-3.5,-8,-6+s,D,.3);o.L(-4.5,-3.6,-7,-7+s,D,.3);
  o.L(-4,-2,-6,-1,R,.6);o.E(-7,-1.2,1.6,.9,L);o.L(-3,-1.5,-4,0,D,.4);o.L(-1,-1.5,-1.5,0,D,.4);o.L(1,-1.5,.8,0,D,.4);
  o.P(-4.5,-3.8,AUGE);
}
function pelikan(o,b){
  const W='#f0ece4',G='#c8c4bc',S='#e8b050',SD='#c08a30';
  o.R(-1,-4,1,4,'#d89a40');o.R(1.5,-4,1,4,'#d89a40');o.R(-1.5,-.5,2,.5,'#d89a40');o.R(1,-.5,2,.5,'#d89a40');
  o.E(1.5,-7.5,5,3.6,W);o.E(3,-7.5,3.4,2.4,G);o.L(5,-8,8,-7,G,.8);
  const kx=b?-3:-2.5,ky=b?-10:-13.5;
  o.L(-1,-9,kx,ky+1.5,W,1.2);o.D(kx,ky,1.8,W);auge(o,kx-.5,ky-.5);
  o.L(kx-1.5,ky,kx-8,ky+2,S,.6);o.L(kx-1.5,ky+.8,kx-7.5,ky+2.6,SD,.8);o.E(kx-5,ky+2.6,2.4,1,S);
}
function papageitaucher(o,b){
  const S='#2a2a32',W='#f4f0ea',K='#f08a30',KD='#3a5a8a';
  o.R(-1,-1.5,1,1.5,'#f08a30');o.R(1,-1.5,1,1.5,'#f08a30');
  o.E(.5,-4.5,3.2,3.6,S);o.E(-.3,-4,2.2,2.8,W);o.L(3,-4,5,-2.5,S,.6);
  const y=b?.5:0;o.D(-.5,-8.6+y,2.4,S);o.E(-1.2,-8.4+y,1.6,1.4,W);auge(o,-1.5,-9+y);
  o.R(-4.5,-9+y,2.4,1.6,K);o.R(-4.5,-9.5+y,1.6,.6,KD);o.R(-4.2,-8+y,1.8,.4,'#e0b030');
}
function kormoran(o,b){
  const S='#24282a',L='#3a4448',G='#c8a050';
  o.R(-1,-3,1,3,S);o.R(1,-3,1,3,S);
  o.E(.5,-6.5,2.6,4,S);o.E(-.2,-7,1.4,2.6,L);
  /* breitet im zweiten Bild die Flügel zum Trocknen aus */
  if(b){o.L(1,-8,-5,-10,S,1);o.L(-5,-10,-6,-6,S,.8);o.L(1,-8,7,-10,S,1);o.L(7,-10,8,-6,S,.8);for(let i=0;i<4;i++){o.P(-4+i,-8.5-i*.3,L);o.P(6-i,-8.5-i*.3,L)}}
  else o.L(2,-8,3,-3,L,.8);
  o.L(-.5,-10,-1.5,-12.5,S,.8);o.D(-1.5,-13,1.3,S);auge(o,-2,-13.3);o.R(-5,-13,3,.6,G);o.P(-5,-12.6,G);
}

const T={
  'Wal':{spur:ringe,heim:tangbett,fig:wal,wasser:true},
  'Delfin':{spur:ringe,heim:riffstein,fig:delfin,wasser:true},
  'Meeresschildkröte':{spur:'schleif',heim:sandmulde,fig:meeresschildkroete,wasser:true},
  'Anemonenfisch':{spur:ringe,heim:riffstein,fig:anemonenfisch,wasser:true},
  'Fischschwarm':{spur:ringe,heim:tangbett,fig:fischschwarm,wasser:true},
  'Rochen':{spur:ringe,heim:sandmulde,fig:rochen,wasser:true},
  'Qualle':{spur:ringe,heim:tangbett,fig:qualle,wasser:true},
  'Seekuh':{spur:ringe,heim:tangbett,fig:seekuh,wasser:true},
  'Kugelfisch':{spur:ringe,heim:riffstein,fig:kugelfisch,wasser:true},
  'Seeotter':{spur:'pfote',heim:tangbett,fig:seeotter,wasser:true},
  'Seestern':{spur:krabbelspur,heim:riffstein,fig:seestern,schatten:4},
  'Einsiedlerkrebs':{spur:krabbelspur,heim:schneckenhaus,fig:einsiedlerkrebs},
  'Hummer':{spur:krabbelspur,heim:riffstein,fig:hummer},
  'Pelikan':{spur:schwimmfuss,heim:klippennest,fig:pelikan},
  'Papageitaucher':{spur:schwimmfuss,heim:klippennest,fig:papageitaucher},
  'Kormoran':{spur:schwimmfuss,heim:klippennest,fig:kormoran}
};
const GROSS={'Wal':{b:48,h:40,fuss:4}};
/* 28f: Licht von oben links */
export const MEER_TIERE=Object.fromEntries(Object.entries(T).map(([n,t])=>[n,tierEintrag(n,{...t,fig:(o,b,w)=>schattiere(o,u=>t.fig(u,b,w))},GROSS[n])]));
export {wellen,riffstein,muschelschale,klippennest,krabbelspur,schwimmfuss,ringe,auge};
