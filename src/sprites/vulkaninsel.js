/* Die Vulkaninsel des Meeres (Paket 17): eigene Dinge für die neue Gebietsart, dazu zwei Küstenvögel.
   Bauwerke: Hütte aus Lavastein (mit Gerüst), Dampfbad an der Quelle und Wetterwarte am Krater (ohne Gerüst, aus Steinen).
   Pflanzen nach echten Vorbildern von Vulkaninseln: Silberschwert (Hawaii), Ohia-Baum mit roten Blüten (Hawaii),
   Lavakaktus (Galápagos). Tiere: Blaufußtölpel, Fregattvogel, Rote Klippenkrabbe, dazu Sanderling (Dünenlichtung) und
   Basstölpel (Kreideklippen). Funde: Bimsstein, Vulkanglas (Obsidian), Schwefelkristall.
   Formate wie meerbauten.js, meerpflanzen.js, meertiere.js und meerfunde.js. */
import {SCHATTEN} from './farben.js';
import {bau,kegel,fenster} from './fantasybauten.js';
import {meerbau,holzwand,laterne,moewe} from './meerbauten.js';
import {keim as keimStd,busch} from './pflanzen.js';
import {tierEintrag} from './tiere.js';
import {klippennest,krabbelspur,schwimmfuss,auge} from './meertiere.js';
import {schattiere} from './neustil.js';

const LAVA={m:'#4a4448',d:'#2e2a2e',l:'#6a6268',ll:'#8a8288'};
const GLUT='#f08a30',GLUTL='#ffd070';
const lavawand=(o,x,y,w,h)=>{o.R(x,y,w,h,LAVA.m);for(let yy=y;yy<y+h;yy+=2)for(let xx=x+((yy-y)%4?1.5:0);xx<x+w-1;xx+=3){o.R(xx,yy,2.5,1.5,LAVA.l);o.R(xx,yy+1.5,2.5,.5,LAVA.d)}o.R(x,y,.5,h,LAVA.ll)};
const dunkelsand=u=>u.E(0,0,6,1.6,'rgba(40,36,40,.35)');

/* ---------- Bauwerke ---------- */
const HUETTE_LAVA=bau({breite:14,hoehe:12,lichter:[[4,-8,5]],rauch:[-7,-24],
  koerper(o,u,licht){lavawand(o,-12,-13,24,12);o.R(-6,-10,5,9,'#3a2a20');o.R(-5.5,-9.5,4,8.5,'#6a4a30');o.P(-2.5,-5.5,'#f2c94c');fenster(o,3,-10,5,4,licht)},
  dach(o){kegel(o,0,-13,16,8,{roof:'#6a7a3a',roofD:'#4a5a2a',roofL:'#8a9a4a'});o.R(-16,-13.5,32,1,'#3a4a22');
    o.R(-9,-24,4,6,LAVA.m);o.R(-9,-24,4,1,LAVA.l);for(const [x,y] of [[12,-1],[15,-1.5]])o.D(x,y,1.2,'#2e2a2e')}});
const DAMPFBAD=meerbau({breite:14,hoehe:10,lichter:[[0,-6,5,'255,200,140']],
  grund:o=>{for(let i=0;i<5;i++)o.E(-10+i*5,-1.5,2.2,1.4,LAVA.m)},
  koerper(o,u,stufe){o.E(0,-2,14,4,LAVA.d);o.E(0,-2.4,12.5,3.2,LAVA.m);
    if(stufe>=2){o.E(0,-2.8,10,2.4,'#5ab0b8');o.E(-2,-3.2,6,1.2,'#8ad8dc');o.R(-6,-3.6,3,.5,'#d8f6f8')}
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2;o.D(Math.cos(a)*12,-2.4+Math.sin(a)*3.4,1.3,i%2?LAVA.l:LAVA.m)}},
  zier:o=>{for(const [x,h] of [[-4,9],[2,12],[6,8]])for(let k=0;k<4;k++)o.D(x+Math.sin(k*1.7)*1.2,-5-k*h/4,1.1+k*.3,'rgba(240,244,246,'+(.7-k*.15)+')');
    o.R(9,-6,4,4,'#a8784a');o.R(9,-6,4,.6,'#c89a68');o.R(-13,-5,3,.8,'#f0e0c8')}});
const WETTERWARTE=meerbau({breite:12,hoehe:26,mass:{b:64,h:60,fuss:8},lichter:[[0,-16,4]],
  grund:o=>{for(let i=0;i<4;i++)o.E(-7+i*5,-1.5,2.2,1.4,LAVA.m);o.R(-1,-6,1,5,'#6a4a30')},
  koerper(o,u,stufe){lavawand(o,-8,-12,16,11);o.R(-8,-13,16,1,LAVA.d);
    if(stufe>=2){holzwand(o,-6,-22,12,9,{m:'#e8e4dc',d:'#c0bab0',l:'#f8f6f0'});fenster(o,-2,-20,4,4,stufe===3);o.R(-7,-23,14,1,'#3e6a90')}},
  zier:o=>{o.R(-.25,-31,.5,8,'#3a3a3a');for(let i=0;i<3;i++){const a=i*2.1;o.L(0,-31,Math.cos(a)*3,-31+Math.sin(a)*1,'#3a3a3a',.3);o.D(Math.cos(a)*3,-31+Math.sin(a),.7,'#e8e8e8')}
    o.L(4,-24,4,-29,'#3a3a3a',.3);o.L(4,-29,8,-28,'#e84a3a',.6);o.L(8,-28,4,-27,'#f8f0e0',.4);laterne(o,-10,-1,true);moewe(o,-12,-30)}});

/* ---------- Pflanzen ---------- */
const P={
  'Silberschwert':{jung:(o,u)=>{dunkelsand(u);for(let i=0;i<9;i++){const a=i/9*Math.PI*2;o.L(0,-2,Math.cos(a)*2.6,-2+Math.sin(a)*1.4-1,'#c8d0d4',.5)}o.D(0,-2.6,1,'#e4eaec')},
    blueht:(o,u)=>{dunkelsand(u);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;o.L(0,-2.5,Math.cos(a)*4.4,-2.5+Math.sin(a)*2-1.5,i%2?'#c8d0d4':'#dfe6e8',.6)}
      o.D(0,-3,1.6,'#eef2f4');o.R(-.8,-15,1.6,12,'#b0b8a8');for(let y=-14;y<-3;y+=1.5){o.D(-1.4,y,.7,'#a8486a');o.D(1.4,y+.7,.7,'#c8587a')}o.D(0,-15.5,.8,'#c8587a')}},
  'Ohia-Baum':{jung:(o,u)=>busch(o,u,2.8,['#4a6a3a','#36502c','#6a8a4a','#8aaa5a']),
    blueht:(o,u)=>{u.E(2,0,9,2,SCHATTEN);o.L(0,0,-1,-6,'#5a4436',1);o.L(-1,-6,-3,-10,'#5a4436',.7);o.L(-1,-6,2,-10,'#5a4436',.7);
      for(const [x,y,r] of [[-4,-11,3.6],[3,-11.5,3.4],[-.5,-14,3.4]]){o.D(x,y,r,'#3e5a32');o.D(x-.6,y-.6,r*.65,'#5a7a44')}
      for(const [x,y] of [[-5,-12],[-2,-15.5],[1,-13],[4,-12.5],[-3,-9.5],[2.5,-15]]){o.D(x,y,.9,'#d83a3a');o.P(x-.3,y-.5,'#f8a060')}}},
  'Lavakaktus':{jung:(o,u)=>{dunkelsand(u);o.R(-.8,-4,1.6,4,'#8a9a4a');o.R(-.4,-4.4,.8,.5,'#c8c070')},
    blueht:(o,u)=>{dunkelsand(u);for(const [x,h] of [[-3,6],[0,9],[2.8,7],[-1.6,4]]){o.R(x-.9,-h,1.8,h,'#7a8a3e');o.R(x-.9,-h,.5,h,'#9aaa5a');for(let y=-h+1;y<0;y+=1.5)o.P(x+.9,y,'#e8e0b0');o.R(x-.6,-h-.6,1.2,.6,'#c8b85a')}
      o.D(0,-9.6,.9,'#f0f0e0')}}
};
const VULKAN_PFLANZEN=Object.fromEntries(Object.entries(P).map(([name,p])=>[name,{mass:{b:32,h:32,fuss:4},stufen:[(o,u)=>keimStd(o,u),(o,u)=>schattiere(o,v=>p.jung(v,u)),(o,u)=>schattiere(o,v=>p.blueht(v,u))]}]));

/* ---------- Tiere ---------- */
const felsspalt=(o,u)=>{u.E(0,0,6,1.6,SCHATTEN);o.E(0,-2,6,2.6,LAVA.m);o.E(-1,-2.6,4.4,1.8,LAVA.l);o.E(.5,-1.6,2.4,.9,LAVA.d)};
function blaufusstoelpel(o,b){const W='#f4f0e8',B='#8a7a68',D='#5a4a3a',F='#3ab0d8';const s=b?1:0;
  /* hebt im zweiten Bild einen blauen Fuß, wie beim Balztanz */
  o.R(-1,-1.5,1,1.5,F);o.R(1,-1.5-s,1,1.5,F);o.R(-2,-.5,2,.5,F);o.R(.8,-.5-s,2,.5,F);
  o.E(.5,-5,3.2,3.4,W);o.E(1.5,-5.8,2.6,2.2,B);for(let x=0;x<4;x+=1)o.P(x,-6.6,D);
  o.D(-1.2,-9,1.7,'#e8e0d0');for(const [x,y] of [[-1.8,-9.6],[-.6,-8.6]])o.P(x,y,B);auge(o,-1.8,-9.2);o.L(-2.8,-8.8,-5.6,-8,'#7a9aa8',.6)}
function fregattvogel(o,b){const S='#26262e',L='#3e3e4a',R='#e83a3a';
  o.R(-.6,-2,1,2,S);o.R(1,-2,1,2,S);o.E(.5,-5.5,3,3.2,S);o.E(-.2,-6,1.8,2,L);
  if(b){o.L(1,-7,-8,-11,S,1);o.L(1,-7,10,-11,S,1);o.L(-8,-11,-10,-9,S,.6);o.L(10,-11,12,-9,S,.6)}else o.L(2,-7,4,-2,L,.7);
  o.D(-.6,-4.6,b?2.4:1.8,R);o.P(-1.2,-5.4,'#ff8a7a');o.D(-1,-9.5,1.4,S);auge(o,-1.5,-9.8);o.L(-2.2,-9.5,-5,-9,'#8a8a8a',.4);o.P(-5,-8.6,'#8a8a8a')}
function klippenkrabbe(o,b){const R='#e04a2a',D='#a02a1a',G='#f0a030',B='#5ab0d0';const s=b?-.6:0;
  o.E(0,-2.6,3.6,2.2,R);o.E(-.4,-3,2.4,1.2,G);o.P(-1.4,-3.4,B);o.P(1.2,-3.2,B);
  for(const k of [-1,1])for(let i=0;i<3;i++)o.L(k*2.5,-2+i*.4,k*(5+i*.6),-.6+i*.3,D,.4);
  o.L(-2.6,-3.6,-4.6,-5.4+s,R,.6);o.E(-5,-5.8+s,1,.8,R);o.L(2.6,-3.6,4.6,-5.4-s,R,.6);o.E(5,-5.8-s,1,.8,R);o.P(-.8,-4.6,'#2a2a2a');o.P(.8,-4.6,'#2a2a2a')}
function sanderling(o,b){const W='#f4f2ee',G='#b8b4ac',D='#5a5650';const s=b?1:0;
  o.L(-.5,0,-.5+s,-2,D,.3);o.L(1,0,1-s,-2,D,.3);o.E(.5,-3.6,3,2,W);o.E(1.2,-4.2,2.2,1.2,G);for(let x=-.5;x<3.5;x+=1)o.P(x,-4.6,D);
  o.D(-2,-5.2,1.4,W);o.P(-2,-6,G);auge(o,-2.4,-5.4);o.L(-3.2,-5.2,-5,-4.8,'#2a2a2a',.3)}
function basstoelpel(o,b){const W='#f6f4ee',G='#e8d8a0',S='#2a2a2e',GR='#9aa0a8';
  o.R(-.6,-1.5,1,1.5,GR);o.R(1,-1.5,1,1.5,GR);o.E(.5,-5,3.4,3.6,W);
  if(b){o.L(1,-6,-8,-9,W,1);o.L(1,-6,10,-9,W,1);o.L(-8,-9,-10,-8.4,S,.8);o.L(10,-9,12,-8.4,S,.8)}else{o.L(2.5,-6,5,-2.5,W,.8);o.L(4,-3,5.5,-2,S,.6)}
  o.D(-1.4,-9,1.8,G);o.D(-1,-8.4,1.4,W);auge(o,-2,-9.4);o.L(-3,-9,-6,-8.2,'#a8b0b8',.6);o.L(-3,-9.4,-1.4,-10.4,S,.2)}
const T={
  'Blaufußtölpel':{spur:schwimmfuss,heim:'nest',fig:blaufusstoelpel},
  'Fregattvogel':{spur:schwimmfuss,heim:klippennest,fig:fregattvogel},
  'Rote Klippenkrabbe':{spur:krabbelspur,heim:felsspalt,fig:klippenkrabbe,schatten:4},
  'Sanderling':{spur:'vogel',heim:'nest',fig:sanderling,schatten:3},
  'Basstölpel':{spur:schwimmfuss,heim:klippennest,fig:basstoelpel}
};
const VULKAN_TIERE=Object.fromEntries(Object.entries(T).map(([n,t])=>[n,tierEintrag(n,{...t,fig:(o,b,w)=>schattiere(o,u=>t.fig(u,b,w))})]));

/* ---------- Funde ---------- */
const schatten=(u,r=5)=>u.E(0,0,r,1.4,SCHATTEN);
const glanz=(o,x,y,f='#fff6c8')=>{o.P(x,y,f);o.P(x-.5,y,f);o.P(x+.5,y,f);o.P(x,y-.5,f);o.P(x,y+.5,f)};
const hinweis=f=>(o,u)=>{schatten(u,4);o.E(0,-1,3.5,1.5,'#4a4448');o.E(-.5,-1.3,2.4,.9,'#6a6268');o.P(.5,-1.8,f);glanz(o,2,-4)};
const U={
  'Bimsstein':{farbe:'#d8d0c0',da:(o,u)=>{schatten(u,4);o.E(0,-2,3.6,2.2,'#c8c0b0');o.E(-.6,-2.5,2.6,1.4,'#e0d8c8');for(const [x,y] of [[-1.6,-2.4],[.4,-1.6],[1.6,-2.6],[-.4,-3.2],[2.2,-1.6]])o.P(x,y,'#9a9284')}},
  'Vulkanglas':{farbe:'#3a3448',da:(o,u)=>{schatten(u,4);o.L(-3,-1,0,-5,'#1e1a26',1.2);o.L(0,-5,3,-1.2,'#2a2434',1.2);o.R(-3,-1.6,6,1,'#14121a');o.L(-1.4,-2,0,-4.2,'#8a84a8',.3);glanz(o,.4,-4.4,'#d8d0f8')}},
  'Schwefelkristall':{farbe:'#f0d830',da:(o,u)=>{schatten(u,4);o.E(0,-1,3.6,1.2,'#5a5448');for(const [x,h,f] of [[-1.6,4,'#e8c820'],[.4,5.5,'#f4e050'],[2,3.4,'#d8b818']]){o.R(x-.7,-1-h,1.4,h,f);o.R(x-.7,-1-h,.5,h,'#fff4a0');o.P(x,-1.6-h,'#fff8c8')}}}
};
const VULKAN_FUNDE=Object.fromEntries(Object.entries(U).map(([name,e])=>[name,{mass:{b:32,h:30,fuss:4},stufen:[hinweis(e.farbe),(o,u)=>schattiere(o,v=>e.da(v,u))]}]));

export const VULKAN={bauwerk:{'Hütte aus Lavastein':HUETTE_LAVA,'Dampfbad an der Quelle':DAMPFBAD,'Wetterwarte am Krater':WETTERWARTE},
  pflanze:VULKAN_PFLANZEN,tier:VULKAN_TIERE,ueberraschung:VULKAN_FUNDE};
