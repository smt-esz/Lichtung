/* Eigene Tiere der Fantasy-Welt (Paket 11b, Leitfiguren). Wie tiere.js: Tiere schauen nach links, Fußpunkt (0,0) unten
   in der Mitte, Einheiten zu 2 Pixeln. fig(o, bild, winter): bild 1 ist eine leise Bewegung (Kopf runter, Flügel anders).
   Große Tiere bringen ein größeres Bild mit (mass). */
import {tierEintrag,HEIM} from './tiere.js';
import {O,SCHATTEN,SCHNEE,SCHNEED,LAUB,STEIN as S} from './farben.js';
import {stern} from './fantasybauten.js';
import {schattiere} from './neustil.js';

/* ---------- Drachen ---------- */
function drache(o,b,c){
  /* Schwanz */
  o.L(8,-7,14,-4,c.base,2);o.L(14,-4,19,-4,c.base,1.5);o.L(19,-4,21,-7,c.base,1);
  o.R(20.5,-9,2,2,c.dark);o.P(22.5,-8,c.dark);o.R(21,-8.5,1,1,c.light);
  /* Flügel hinten */
  const fy=b?4:0;
  o.L(1,-12,-1,-25+fy,c.dark,.7);o.L(-1,-25+fy,7,-22+fy,c.dark,.5);o.L(7,-22+fy,12,-16+fy*.5,c.dark,.5);
  for(let yy=-24+fy;yy<-12;yy+=.5){const t=(yy-(-24+fy))/(12-fy),a=-1+t*2,e=3+t*9;o.R(a+.5,yy,Math.max(0,e-a-.5),.5,c.haut)}
  o.L(1,-12,3,-22+fy,c.dark,.5);o.L(1,-12,7,-20+fy,c.dark,.5);
  o.R(2,-20+fy,2,1,c.hautL);o.R(5,-18+fy*.7,3,1,c.hautL);
  /* Beine und Körper */
  for(const x of [-5,-2,4,7]){o.R(x,-5,2,5,c.dark);o.R(x-.5,-.5,2.5,.5,c.kralle)}
  o.E(1.5,-8.5,8.5,4.5,c.base);o.E(1,-6.5,6.5,2.3,c.bauch);for(let x=-4;x<7;x+=2)o.R(x,-7,.5,1.5,c.dark);
  for(let x=-3;x<10;x+=2.5)o.R(x,-13.5,1,1,c.dark);
  o.R(-4,-11,4,2,c.light);
  /* Hals und Kopf */
  if(b){o.L(-5,-9,-10,-7,c.base,2.5);o.R(-16,-8,6,3.5,c.base);o.R(-18.5,-6.5,3,2,c.base);o.R(-16,-5,5,.7,c.bauch);
    o.P(-13,-7.5,c.auge);o.L(-12,-8,-9,-10.5,c.horn,.5);o.P(-18.5,-6,O);o.P(-19,-4.5,'#fff8e0')}
  else{o.L(-5,-10,-9,-16,c.base,2.5);o.R(-15,-20,6,4,c.base);o.R(-18,-18.5,3.5,2.5,c.base);o.R(-15,-16.5,5,.7,c.bauch);
    o.P(-12.5,-19,c.auge);o.L(-11,-20,-7,-23.5,c.horn,.5);o.L(-12.5,-20,-10,-24,c.horn,.5);o.P(-18,-18,O);
    for(let i=0;i<3;i++)o.R(-8.5+i*-.5,-14+i*1.5,1,1,c.dark)}
}
const ROTDRACHE={base:'#b8403a',dark:'#7a2a26',light:'#de6a52',bauch:'#e8b070',haut:'#8e3a3a',hautL:'#c45a4e',horn:'#f0e0c0',auge:'#ffd040',kralle:'#f0e0c0'};
const EISDRACHE={base:'#9cc8e4',dark:'#5a86ac',light:'#d6eef8',bauch:'#eef8ff',haut:'#7aa6c8',hautL:'#c4e4f4',horn:'#ffffff',auge:'#5ae0ff',kralle:'#ffffff'};

function kleinerDrache(o,b){
  const G='#5aa050',GD='#3a7038',GL='#8ccc6a',B='#ecd890';
  o.L(4,-3,8,-2,G,1);o.L(8,-2,9.5,-4.5,G,.7);o.R(9,-6,1.5,1.5,GD);
  for(const x of [-3,-1,2,4])o.R(x,-2,1,2,GD);
  o.E(.5,-4,4.5,2.7,G);o.E(0,-3,3,1.2,B);
  const fy=b?-3:0;o.L(1,-6,-1,-10+fy,GD,.5);o.L(-1,-10+fy,4,-9+fy,GD,.5);o.E(1.5,-8+fy*.5,2,1.5+(b?1:0),'#3a8a6a');
  o.D(-4.5,-7,2.8,G);o.R(-8,-6.5,2.5,2,G);o.R(-7.5,-5,2,.5,B);o.D(-5,-7.5,.8,'#ffffff');o.P(-5.25,-7.5,O);
  o.R(-4,-10,.7,1.5,'#f0e0c0');o.R(-2.5,-9.5,.7,1.5,'#f0e0c0');
  if(b){o.D(-9.5,-6,.6,'#ffb040');o.D(-10.5,-6.3,.4,'#ffe080')}
}

/* ---------- Einhorn ---------- */
/* 28e: Pferdekörper aus runden Formen (auch für das Wasserpferd). c: W Fell, D Schatten, H Huf, A Auge.
   Gibt Hals und Kopf zurück, damit Mähne und Horn ansetzen können. */
function pferd(o,b,c){
  const {W,D,H}=c;
  /* Beine: hinten mit Schenkel, vorn mit Brust */
  for(const [x,f] of [[-5.5,D],[4,D],[-4,W],[5.5,W]]){o.R(x,-7,1.2,6.5,f);o.R(x-.25,-1,1.7,1,H)}
  o.E(4.8,-9.5,3,2.8,W);o.E(-4.8,-9.5,2.8,2.6,W);
  o.E(0,-10.5,7.5,2.7,W);
  if(b){o.L(-6,-11.5,-10,-5,W,2.5);o.E(-11,-4.5,2,1.6,W);o.E(-12.6,-2.8,1.4,1.2,W);
    o.R(-9.5,-7.5,.8,1.2,W);o.P(-11.5,-5,c.A);o.P(-13.5,-2.5,D);return {kopf:[-11,-4.5],hals:[[-5,-13],[-9.5,-6.5]]}}
  o.L(-5.5,-12,-9,-18,W,2.5);o.L(-6.5,-11,-8.5,-15,W,2.5);
  o.E(-10.3,-19,2.2,1.6,W);o.L(-11,-18.5,-13.5,-17.3,W,2);o.P(-14,-17,W);o.R(-9.5,-21.5,.8,1.5,W);o.P(-9.3,-21,D);
  o.P(-11,-19.5,c.A);o.P(-14,-16.8,D);
  return {kopf:[-10.3,-19],hals:[[-4.5,-13],[-8.5,-20]]};
}
function einhorn(o,b){
  const W='#f6f4f8',M=['#f2a8c8','#c8a8f0','#a8d0f4'];
  /* Schweif */
  for(let i=0;i<3;i++){o.L(7.5,-12+i*.5,9.5+i*.4,-8+i*.5,M[i],.7);o.L(9.5+i*.4,-8+i*.5,9+i*.6,-3+i*.4,M[i],.7)}
  const p=pferd(o,b,{W,D:'#d8d4e4',H:'#c8a860',A:O});
  /* Mähne */
  const [[ax,ay],[bx,by]]=p.hals;
  for(let i=0;i<3;i++)o.L(ax+i*.5,ay+i*.4,bx+i*.6,by+i*.5,M[i],.6);
  const [kx,ky]=p.kopf;
  if(b){o.L(kx-.5,ky-1,kx-4,ky-2,'#f2c94c',.5);o.P(kx-4,ky-2,'#fff0a8')}
  else{o.L(kx-1,ky-1.5,kx-3,ky-6.5,'#f2c94c',.5);o.P(kx-2,ky-4,'#b8862a');o.P(kx-3,ky-6.5,'#fff0a8')}
}

/* ---------- Greif ---------- */
const GREIF={L:'#c8a050',LD:'#8e6c32',LL:'#e2c278',F:'#f4f0e8',FD:'#c8c0b0',FL:'#8a5a30',FLL:'#b88a52',K:'#6a4424'};
function greif(o,b,c=GREIF){
  const {L,LD,LL,F,FD,FL,FLL}=c;
  o.L(7,-8,11,-12,L,.7);o.D(11.5,-12.5,1,LD);
  for(const x of [3,6]){o.R(x,-5,1.5,5,LD);o.R(x-.5,-.5,2.5,.5,LD)}
  for(const x of [-5,-3]){o.R(x,-5,1,5,'#e0a030');o.R(x-1,-.5,2.5,.5,'#e0a030')}
  o.E(1.5,-7.5,6.5,3,L);o.E(3,-6.5,4,1.5,LL);
  /* Flügel */
  const fy=b?3:0;
  for(let yy=-20+fy;yy<-8;yy+=.5){const t=(yy-(-20+fy))/(12-fy),a=-1+t*1.5,e=2+t*7-t*t*3;o.R(a,yy,Math.max(.5,e-a),.5,FL);o.R(a,yy,.5,.5,FLL)}
  for(let i=0;i<4;i++)o.L(1+i*1.5,-9,0+i*2,-18+fy+i*2,FLL,.5);
  for(let i=0;i<4;i++)o.R(2+i*1.6,-10.5+i*.2,1,1.5,c.K);
  o.E(-3.5,-9,3,3.5,F);o.E(-3,-8,2,2,FD);
  const hy=b?-8:-13;o.D(-5,hy,2.4,F);o.R(-8.5,hy-.5,2,1.2,'#e0a030');o.P(-8.5,hy+.5,'#b07818');o.P(-5.5,hy-.5,O);o.R(-3.5,hy-2.5,1.5,1,FD);
}

/* ---------- Schattenwolf ---------- */
function wolf(o,b,w,c=null){
  const G=c?.G??(w?'#4a4a58':'#3a3a46'),GD=c?.GD??'#24242e',GL=c?.GL??(w?'#6e6e80':'#5a5a6a'),A=c?.A??'#d8ecff';
  /* buschiger Schwanz */
  o.L(7,-9.5,10,-6.5,G,2);o.L(10,-6.5,11.5,-3,G,1.5);o.P(11.5,-2.5,GL);
  for(const [x,f] of [[-5,GD],[3,GD],[-3.5,G],[4.5,G]]){o.R(x,-6,1.2,6,f);o.R(x-.25,-.5,1.7,.5,GD)}
  o.E(4,-8.5,2.8,2.6,G);o.E(-4.5,-8.5,2.6,2.6,G);
  o.E(0,-9.5,7.5,2.6,G);if(!b)o.E(-5.5,-10.5,2.2,2.2,GL);
  if(b){o.L(-6,-10,-9.5,-6,G,2.5);o.E(-10.5,-5.5,2.2,1.8,G);o.L(-11,-5,-14,-4.5,G,1.2);o.P(-14,-4.5,O);o.P(-11,-6,A);
    o.R(-9.5,-8.5,1,1.5,G);o.P(-9.3,-8,GD)}
  else{o.L(-6,-11,-9,-13.5,G,3);o.E(-10,-13.5,2.4,2,G);o.L(-11.5,-13,-14.5,-12,G,1.4);o.R(-14,-11.5,2.5,.5,GL);
    o.P(-14.5,-12.5,O);o.P(-10.5,-14,A);
    o.R(-10,-17,1.2,2.5,G);o.R(-8.2,-16.5,1.2,2,G);o.P(-9.7,-16,GD)}
  if(!w&&!c)o.D(-10.4,b?-6:-14,1,'rgba(200,225,255,.35)');
}

/* ---------- Eisriese ---------- */
function eisriese(o,b){
  const E='#b8daf0',ED='#7aa8cc',EL='#e4f4fc',K='#4a78a0';
  o.R(-5,-6,4,6,ED);o.R(2,-6,4,6,ED);o.R(-5.5,-1,5,1,K);o.R(1.5,-1,5,1,K);
  o.E(0,-14,8,9,E);o.E(1.5,-13,5.5,6,EL);o.R(-7,-21,14,4,E);
  for(const [x,y] of [[-7,-23],[-4,-25],[5,-24],[7,-22]]){o.L(x,y+3,x+.5,y-1,EL,1);o.P(x+.5,y-1.5,'#ffffff')}
  o.R(-11,-20,4,12,ED);o.R(-11.5,-9,5,3,E);
  if(b){o.R(7,-27,4,9,ED);o.R(6.5,-29,5,3,E)}else{o.R(7,-20,4,12,ED);o.R(6.5,-9,5,3,E)}
  o.D(-1,-25,4,E);o.R(-3,-26,1.5,1,K);o.R(.5,-26,1.5,1,K);o.P(-2.5,-26,'#5ae0ff');o.P(1,-26,'#5ae0ff');
  for(let i=0;i<4;i++)o.R(-3.5+i*1.5,-22.5,1,2+(i%2),EL);
  for(let i=0;i<5;i++)o.L(-5+i*2.5,-16+(i%2)*3,-4+i*2.5,-14+(i%2)*3,K,.5);
}

/* ---------- Fee ---------- */
function fee(o,b){
  const y=b?-1:0;
  for(const [dx,s] of [[-1,1],[1,-1]]){const wy=b?.8:0;
    o.E(dx*2.5,-11.5+y-wy,2.6,1.6,'rgba(210,235,255,.85)');o.E(dx*2,-8.5+y+wy,1.8,1.1,'rgba(240,210,255,.85)');o.P(dx*2.8,-12+y-wy,'#ffffff')}
  o.R(-1,-9+y,2,4,'#e87aa8');o.R(-1.5,-6+y,3,1.5,'#f2a8c8');o.R(-.5,-4.5+y,.5,1.5,'#f0c8a8');o.R(.25,-4.5+y,.5,1.5,'#f0c8a8');
  o.D(0,-10.8+y,1.4,'#f6d8c0');o.R(-1.5,-12.5+y,3,1,'#f2c94c');o.P(-1.5,-11.5+y,'#f2c94c');o.P(-.5,-11+y,O);
  o.R(1,-9+y,1.5,.5,'#f6d8c0');o.P(2.5,-9.5+y,'#fff6c8');
  stern(o,b?3:-3,-3,'#fff6c8');o.P(b?-2:2,-1.5,'#fff0a8');
}
function blumenheim(o,u){u.E(0,0,5,1.4,SCHATTEN);for(let i=0;i<5;i++){const a=i*1.26;o.R(Math.cos(a)*3,-1+Math.sin(a)*1,.5,2,LAUB[1])}
  for(const [x,y,f] of [[-3,-3,'#f2a8c8'],[0,-4,'#c8a8f0'],[3,-3,'#f2a8c8'],[-1.5,-2,'#ffffff'],[1.5,-2.5,'#f6e27a']]){o.D(x,y,1,f);o.P(x,y,'#fff6c8')}
  stern(o,0,-7,'#fff6c8')}
const funkenspur=(u)=>{for(let i=0;i<7;i++){const x=-9+i*3,y=-1-i*.9+(i%2);u.P(x,y,'#fff6c8');u.P(x+.5,y,'rgba(255,240,180,.6)');u.P(x,y-.5,'rgba(255,240,180,.6)')}};

/* ---------- Zwerg ---------- */
function zwerg(o,b){
  const H='#8a5a3a',HD='#5a3a24',BART='#c86a2a',BARTL='#e08a44',M='#8a8c96';
  o.R(-3,-2,2.5,2,'#3a2a20');o.R(.5,-2,2.5,2,'#3a2a20');
  o.R(-3.5,-8,7,6,H);o.R(-3.5,-5,7,1,'#4a3020');o.P(0,-5,'#f2c94c');o.R(-3,-8,1,6,'#a07048');
  o.D(0,-10,2.4,'#f0c8a0');o.R(-2.5,-13,5,2,M);o.R(-2.5,-13,5,.5,'#b8bac4');o.R(-3,-11.5,6,.5,'#6a6c76');o.P(-1,-10.5,O);
  o.R(-2,-9.5,4,5,BART);o.R(-1.5,-5,3,1,BART);o.R(-1,-4,2,1,BARTL);o.R(-1.5,-9.5,1,3,BARTL);o.P(-1.5,-10,'#d88060');
  if(b){o.L(3,-7,6,-14,'#7a5030',.5);o.R(4.5,-15,4,1,M);o.P(4.5,-14.5,'#b8bac4')}
  else{o.L(3,-7,6,-2,'#7a5030',.5);o.R(5,-2.5,1,2.5,M);o.R(4.5,-.5,3,.5,M)}
  o.R(-4.5,-7,1.5,3,H);o.R(3,-7,1.5,2.5,H);
}

/* ---------- Unterschlüpfe ---------- */
function eiNest(o,u,w){
  u.E(0,0,8,2,SCHATTEN);o.E(0,-2,7,2.5,w?'#b8c8d4':S.d);o.E(-3,-3,2.5,1.5,S.m);o.E(3,-2.5,2.5,1.5,S.m);
  for(const [x,f,fl] of [[-2.5,'#c84a4a','#e88070'],[0,'#4a8a5a','#7ac08a'],[2.5,'#5a6ab0','#8a9ad8']]){o.E(x,-4.5,1.4,2,f);o.P(x-.5,-5.5,fl);o.P(x+.3,-4,fl)}
}

const T={
  'Drache':{spur:'gross',heim:eiNest,schatten:10,fig:(o,b)=>drache(o,b,ROTDRACHE)},
  'Eisdrache':{spur:'gross',heim:eiNest,schatten:10,fig:(o,b)=>drache(o,b,EISDRACHE)},
  'Kleiner Drache':{spur:'pfote',heim:eiNest,fig:(o,b)=>kleinerDrache(o,b)},
  'Einhorn':{spur:'huf',heim:'lager',schatten:8,fig:(o,b)=>einhorn(o,b)},
  'Greif':{spur:'vogel',heim:'fels',schatten:8,fig:(o,b)=>greif(o,b)},
  'Schattenwolf':{spur:'pfote',heim:'bau',schatten:8,fig:(o,b,w)=>wolf(o,b,w)},
  'Eisriese':{spur:'gross',heim:'gross',schatten:10,fig:(o,b)=>eisriese(o,b)},
  'Fee':{spur:funkenspur,heim:blumenheim,schatten:2,fig:(o,b)=>fee(o,b)},
  'Zwerg':{spur:'pfote',heim:'hoehle',schatten:4,fig:(o,b)=>zwerg(o,b)}
};
const GROSS={'Drache':{b:48,h:30,fuss:4},'Eisdrache':{b:48,h:30,fuss:4},'Eisriese':{b:32,h:34,fuss:4},'Einhorn':{b:36,h:30,fuss:4}};
/* 28e: die Figuren bekommen Licht von oben links (schattiere) */
export const FANTASY_TIERE=Object.fromEntries(Object.entries(T).map(([n,t])=>[n,tierEintrag(n,{...t,fig:(o,b,w)=>schattiere(o,u=>t.fig(u,b,w))},GROSS[n])]));
export {drache,ROTDRACHE,greif,wolf,einhorn,pferd,fee,eiNest,blumenheim,funkenspur};
