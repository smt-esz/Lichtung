/* Überraschungen des Meeres (Paket 14): Muscheln und Schnecken, Seeglas, Sanddollar, Treibholz, Dinge aus Schiffen
   (Kompass, Fernrohr, Glocke, Anker, Kiste, Buddelschiff, Glaskugel vom Netz) und eine Möwenfeder.
   Zwei Stufen wie in ueberraschungen.js: ein Hinweis (etwas glänzt im Sand), dann das Ding selbst. */
import {SCHATTEN,O} from './farben.js';
import {schattiere} from './neustil.js';

const schatten=(u,r=5)=>u.E(0,0,r,1.4,SCHATTEN);
const glanz=(o,x,y,f='#fff6c8')=>{o.P(x,y,f);o.P(x-.5,y,f);o.P(x+.5,y,f);o.P(x,y-.5,f);o.P(x,y+.5,f)};
/* Hinweis: eine kleine Sandmulde, darin glänzt etwas */
const hinweis=(f='#f2c94c')=>(o,u)=>{schatten(u,4);o.E(0,-1,3.5,1.5,'#c8b07a');o.E(-.5,-1.3,2.4,.9,'#e0cc98');o.P(.5,-1.8,f);glanz(o,2,-4)};
const MESSING='#d8a840',MESSINGD='#9a7428',MESSINGL='#f4d880',HOLZ='#8a6040',HOLZD='#5e3e26',HOLZL='#b08058';

const U={
  'Jakobsmuschel':{farbe:'#f0c8a8',da:(o,u)=>{schatten(u,5);for(let i=0;i<7;i++){const a=-1.2+i*.4;o.L(0,-.8,Math.sin(a)*4.2,-.8-Math.cos(a)*4,i%2?'#e8b090':'#f4cca8',1)}
    o.R(-1.5,-1.3,3,1,'#d89a78');for(let i=0;i<7;i++){const a=-1.2+i*.4;o.L(0,-.8,Math.sin(a)*3.8,-.8-Math.cos(a)*3.6,'#c88a68',.2)}o.P(-1.5,-4,'#fff4e8')}},
  'Seeglas':{farbe:'#80d0b8',da:(o,u)=>{schatten(u,4);o.E(-1.5,-1.5,1.8,1.1,'rgba(110,200,170,.9)');o.P(-2,-1.9,'#e0fff4');o.E(1.6,-1.2,1.4,.9,'rgba(120,170,220,.9)');o.P(1.2,-1.5,'#e8f4ff');
    o.E(.2,-2.6,1,.7,'rgba(240,240,230,.9)');glanz(o,1,-5,'#e8fff8')}},
  'Sanddollar':{farbe:'#e8dcc4',da:(o,u)=>{schatten(u,4);o.E(0,-1.6,3.4,1.8,'#e8dcc4');o.E(-.4,-1.9,2.6,1.2,'#f4ecdc');
    for(let a=0;a<5;a++){const t=-Math.PI/2+a*Math.PI*2/5;o.L(0,-1.6,Math.cos(t)*1.6,-1.6+Math.sin(t)*.9,'#b8a888',.3)}}},
  'Treibholz':{farbe:'#c8b8a0',da:(o,u)=>{u.E(0,0,8,1.4,SCHATTEN);o.L(-7,-1.5,6,-2.5,'#b8a890',1.2);o.L(-7,-2,6,-3,'#d8ccb8',.4);o.L(2,-2.4,4,-5,'#b8a890',.6);o.P(4,-5.2,'#d8ccb8');
    for(const x of [-4,0,3])o.R(x,-2,.5,.5,'#8a7a64')}},
  'Kaurischnecke':{farbe:'#f0d8b0',da:(o,u)=>{schatten(u,3);o.E(0,-2,2.6,1.8,'#d89a58');o.E(-.4,-2.4,1.8,1.2,'#f0c088');for(const [x,y] of [[-1,-2.8],[.6,-2.2],[1.2,-3]])o.P(x,y,'#fff0d8');
    o.E(3.2,-1.4,1.6,1.1,'#f0e0c8');o.P(3,-1.7,'#ffffff')}},
  'Kompass im Sand':{farbe:MESSING,da:(o,u)=>{schatten(u,4);o.D(0,-2.4,2.8,MESSINGD);o.D(0,-2.4,2.3,MESSING);o.D(0,-2.4,1.8,'#f8f4e8');
    o.L(0,-2.4,-1,-3.8,'#c83a3a',.4);o.L(0,-2.4,1,-1,'#3a3a4a',.4);o.P(0,-2.4,MESSINGD);o.P(-1.4,-3.6,MESSINGL)}},
  'Glaskugel vom Netz':{farbe:'#70b0d0',da:(o,u)=>{schatten(u,4);o.D(0,-3,2.8,'rgba(100,170,210,.9)');o.D(-.8,-3.8,1,'rgba(220,245,255,.9)');
    for(let i=-2;i<=2;i+=2){o.L(i,-.5,i*.6,-5.6,'#8a6a40',.3)}o.L(-2.8,-3,2.8,-3,'#8a6a40',.3);o.R(-.5,-6.2,1,.8,'#8a6a40')}},
  'Fernrohr':{farbe:MESSING,da:(o,u)=>{u.E(0,0,6,1.2,SCHATTEN);o.L(-5,-1.6,4,-2.8,MESSING,1.2);o.L(-5,-2.1,4,-3.3,MESSINGL,.3);
    o.R(-1,-3,1,1.8,MESSINGD);o.R(2.2,-3.4,.8,1.8,MESSINGD);o.D(-5.3,-1.5,.9,'#3a5a7a');o.P(-5.5,-1.8,'#c8e8ff')}},
  'Schiffsglocke':{farbe:MESSING,da:(o,u)=>{schatten(u,4);o.R(-.5,-7,1,1,MESSINGD);o.R(-2,-6.5,4,.6,HOLZ);
    for(let y=-6;y<-1;y+=.5){const w=1.4+(y+6)*.45;o.R(-w,y,w*2,.5,y<-5?MESSINGD:MESSING)}o.R(-3.6,-1.5,7.2,.8,MESSINGD);o.R(-1.6,-5,.6,3,MESSINGL);o.D(0,-.6,.6,MESSINGD)}},
  'Anker im Sand':{farbe:'#5a6070',da:(o,u)=>{schatten(u,5);const A='#4a5060',AL='#7a8090';o.R(-.5,-7,1,6,A);o.D(0,-7.5,.9,A);o.D(0,-7.5,.4,'#d8c8a0');o.R(-2,-6,4,.7,A);
    o.L(0,-1,-3.5,-3,A,.8);o.L(0,-1,3.5,-3,A,.8);o.P(-3.8,-3.6,A);o.P(3.8,-3.6,A);o.R(-.2,-6.8,.4,5,AL);o.E(0,-.6,4,.6,'#d8c48e')}},
  'Seemannskiste':{farbe:'#8a6040',da:(o,u)=>{schatten(u,6);o.R(-5,-5,10,5,HOLZ);o.R(-5,-5,10,.6,HOLZL);o.R(-5,-6.5,10,1.6,HOLZD);for(const x of [-5,4])o.R(x,-6.5,1,6.5,'#3e2a1a');
    o.R(-5,-3,10,.5,HOLZD);o.R(-.8,-4.6,1.6,1.6,MESSING);o.P(0,-3.8,'#3a2a1a');o.L(-4,-6.4,4,-6.4,MESSINGD,.3)}},
  'Buddelschiff':{farbe:'#80c0a8',da:(o,u)=>{u.E(0,0,6,1.2,SCHATTEN);o.E(0,-2.4,5,2.2,'rgba(150,210,190,.55)');o.R(5,-3,1.6,1.2,'#a8784a');
    o.E(-.5,-1.4,3,.6,'#3a7ab0');o.R(-2.2,-2.4,3.4,1,'#8a5a34');o.R(-.6,-5,.4,2.6,'#5a3a20');o.R(-2,-4.6,1.4,1.8,'#f4f0e4');o.R(-.2,-4.6,1.4,1.6,'#f4f0e4');
    o.L(-4,-3.8,4,-4,'rgba(255,255,255,.7)',.3)}},
  'Möwenfeder':{farbe:'#e8ecf0',da:(o,u)=>{schatten(u,3);o.L(-3,-.6,3,-5,'#b8bcc4',.3);for(let k=0;k<5;k++){const x=-2+k*1.1,y=-1.4-k*.85;o.L(x,y,x-1.2,y-1.5,'#f4f6f8',.6);o.L(x,y,x+1.3,y+.4,'#dce0e6',.5)}
    o.L(1.8,-4.2,3,-5,'#5a5e66',.6)}},
  'Spiralmuschel':{farbe:'#f0c0a0',da:(o,u)=>{schatten(u,4);o.E(0,-2.2,2.4,2,'#e8b088');for(let t=0;t<9;t+=.4){const r=.2+t*.22;o.P(Math.cos(t)*r-.3,-2.4+Math.sin(t)*r*.8,t%1.6<.8?'#c8885a':'#f8d8b8')}
    o.L(2,-1,4,-.6,'#e8b088',.8);o.P(4.2,-.8,'#fff0e0')}}
};

export const MEER_FUNDE=Object.fromEntries(Object.entries(U).map(([name,e])=>[name,{mass:{b:32,h:30,fuss:4},licht:e.licht,
  stufen:[hinweis(e.farbe),(o,u)=>schattiere(o,v=>e.da(v,u))]}]));
