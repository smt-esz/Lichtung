/* Überraschungen der Urzeit (Paket 13): Eier, Spuren im Stein, Bernstein, Ammoniten, Knochen, Feuerstein und Obsidian.
   Zwei Stufen wie in ueberraschungen.js: ein Hinweis (etwas glänzt im Boden), dann das Ding selbst. */
import {SCHATTEN,O,WASSER as Wa,STEIN as S} from './farben.js';
import {schattiere} from './neustil.js';

const schatten=(u,r=5)=>u.E(0,0,r,1.4,SCHATTEN);
const glanz=(o,x,y,f='#fff6c8')=>{o.P(x,y,f);o.P(x-.5,y,f);o.P(x+.5,y,f);o.P(x,y-.5,f);o.P(x,y+.5,f)};
/* Hinweis: ein kleiner Erdhaufen, aus dem etwas glänzt */
const hinweis=(f='#f2c94c')=>(o,u)=>{schatten(u,4);o.E(0,-1,3.5,1.6,'#8a6a44');o.E(-.5,-1.4,2.4,1,'#a07a50');o.P(.5,-2,f);glanz(o,2,-4)};
const teich=u=>{u.E(0,-1.5,6,2.6,Wa.ufer);u.E(0,-1.7,5.2,2.1,Wa.m);u.R(-3,-2,2,.5,Wa.l)};

const U={
  'Dinosaurier-Ei':{farbe:'#e8dcc0',da:(o,u)=>{schatten(u);o.E(0,-1.2,4.5,1.6,'#a08058');o.E(0,-1.5,3.5,1,'#7a5a3a');
    o.E(0,-4.5,2.4,3.4,'#ece2c8');o.E(-.6,-5.5,1.2,1.8,'#fbf6e8');for(const [x,y] of [[1,-4],[-.8,-3],[.6,-6.5],[1.4,-2.8]])o.P(x,y,'#9a8a6a');
    o.L(-1.5,-6,-.5,-5,'#a89a7a',.3);o.L(-.5,-5,-1,-4,'#a89a7a',.3)}},
  'Fußabdruck im Stein':{farbe:'#8d887d',da:(o,u)=>{u.E(0,0,7,1.8,SCHATTEN);o.E(0,-2,7,2.6,S.m);o.E(-1,-2.4,6,2,S.l);
    const f='#5a5650';o.E(1,-2,1.6,1.1,f);o.L(1,-2,-2.5,-3.4,f,.8);o.L(1,-2,-1.5,-4.4,f,.8);o.L(1,-2,1.8,-4.6,f,.8)}},
  'Bernstein':{farbe:'#e8a030',licht:[0,-3,5,'255,190,90'],da:(o,u)=>{schatten(u,4);o.E(0,-3,2.8,2.6,'#c8781e');o.E(-.3,-3.3,2.2,2,'#e8a030');o.E(-.8,-4,1,.8,'#ffd890');
    o.L(.4,-3,1.4,-2.3,'#5a3a1a',.3);o.P(.4,-3.2,'#3a2a1a');o.P(1,-3.6,'rgba(255,255,255,.6)');glanz(o,2.5,-6)}},
  'Ammonit':{farbe:'#c8a878',da:(o,u)=>{schatten(u,4);o.D(0,-3,3,'#b8986a');
    for(let t=0;t<11;t+=.35){const r=.3+t*.24,x=Math.cos(t)*r,y=-3+Math.sin(t)*r;o.P(x,y,t%1.4<.7?'#8a6a44':'#d8c098')}o.P(0,-3,'#6a5034')}},
  'Feuerstein':{farbe:'#5a5a6a',da:(o,u)=>{schatten(u,4);o.E(-1.5,-1.5,2.2,1.4,'#4a4a58');o.E(-1.8,-1.8,1.4,.8,'#6a6a7a');o.E(2,-1.2,1.6,1,'#5a5a68');o.P(1.6,-1.6,'#8a8a9a');
    o.L(-3,-1,-1,-3.5,'#d8d4c8',.3);glanz(o,0,-5,'#ffd070');o.P(1,-4,'#ffb040')}},
  'Federfund':{farbe:'#4a9a8a',da:(o,u)=>{schatten(u,3);o.L(-3,-.5,3,-6,'#e8e0c8',.4);for(let k=0;k<6;k++){const x=-2.2+k,y=-1.2-k*.95;o.L(x,y,x-1.3,y-1.6,k%2?'#3aa08a':'#e8c050',.5);o.L(x,y,x+1.4,y+.4,'#2a7a6a',.4)}}},
  'Schlafnest':{farbe:'#6a8a3a',da:(o,u)=>{schatten(u,6);o.E(0,-1.5,6,2.4,'#5a7a2a');o.E(0,-2,4.6,1.6,'#3a5a20');for(let i=0;i<8;i++)o.L(-6+i*1.6,-2,-6.5+i*1.6,-4.5,'#6a9a3a',.4);
    o.E(.5,-2.6,2.6,1.2,'#3aa08a');o.D(-1.8,-3,.9,'#3aa08a');o.P(-2,-3.2,O);o.L(2.5,-2.6,4.5,-2,'#2a7a6a',.5)}},
  'Sumpfgas':{farbe:'#6a8a4a',da:(o,u)=>{teich(u);o.E(0,-2,4,1.4,'#5a7a40');o.D(-1,-4,1.6,'rgba(200,230,180,.55)');o.P(-1.5,-4.6,'#ffffff');
    o.D(2,-3,.9,'rgba(200,230,180,.55)');o.P(1.8,-3.3,'#ffffff');o.D(.5,-7,.6,'rgba(200,230,180,.45)')}},
  'Riesenknochen':{farbe:'#ece4d0',da:(o,u)=>{u.E(0,0,8,1.6,SCHATTEN);o.L(-6,-2,6,-2.5,'#ece4d0',1.4);o.L(-6,-2.6,6,-3.1,'#fbf6e8',.4);
    for(const x of [-6.5,6.5]){o.D(x,-1.6,1.2,'#e0d6c0');o.D(x,-3,1.2,'#ece4d0')}}},
  'Teerblase':{farbe:'#2a2830',da:(o,u)=>{u.E(0,-1.5,5,2.2,'#3a3028');u.E(0,-1.7,4.2,1.7,'#1e1c22');o.D(-.5,-2.6,1.4,'#2a2830');o.P(-1,-3.2,'#8a8a9a');o.D(2,-2,.7,'#2a2830');o.P(1.8,-2.3,'#6a6a7a')}},
  'Glatter Flussstein':{farbe:'#9aa0a8',da:(o,u)=>{schatten(u,4);o.E(0,-1.8,3.4,1.9,'#8a909a');o.E(-.6,-2.3,2.2,1.1,'#b4bac2');o.L(-2.5,-1.6,2.5,-2,'#e8ecf0',.3);o.P(-1.2,-2.8,'#ffffff')}},
  'Riesenmuschel':{farbe:'#e8b8a8',da:(o,u)=>{schatten(u,6);o.E(0,-2.5,5.5,2.8,'#d89a88');for(let i=-4;i<=4;i+=1.6)o.L(0,-.5,i,-4.8,'#b87a6a',.3);
    o.E(0,-1,5,1,'#f0c8b8');o.D(.5,-1.6,.8,'#fbf4f0');o.P(.3,-1.9,'#ffffff')}},
  'Obsidian':{farbe:'#2a2632',licht:[0,-3,3,'200,180,255'],da:(o,u)=>{schatten(u,4);o.R(-2.5,-4,2,4,'#1e1a24');o.R(-.5,-6,2.5,6,'#2a2632');o.R(2,-3,1.5,3,'#1e1a24');
    o.R(0,-5.5,.5,4,'#6a6280');o.P(-2,-3.5,'#8a82a0');glanz(o,1,-7,'#e0d8ff')}},
  'Vulkanbombe':{farbe:'#e86a2a',licht:[0,-2,6,'255,130,60'],da:(o,u)=>{schatten(u,4);o.E(0,-2,3.4,2.2,'#4a3a38');o.E(-.5,-2.3,2.4,1.5,'#6a4a40');
    o.L(-2,-2,1.5,-3,'#f07a2a',.5);o.L(0,-1.2,2,-2,'#ffb040',.4);o.P(-.5,-2.8,'#ffe0a0')}}
};

export const URZEIT_FUNDE=Object.fromEntries(Object.entries(U).map(([name,e])=>[name,{mass:{b:32,h:30,fuss:4},licht:e.licht,
  stufen:[hinweis(e.farbe),(o,u)=>schattiere(o,v=>e.da(v,u))]}]));
