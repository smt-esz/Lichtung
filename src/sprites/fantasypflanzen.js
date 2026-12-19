/* Eigene Pflanzen der Fantasy-Welt (Paket 11b). Drei Stufen wie in pflanzen.js: Keim, jung, blüht.
   Gebaut aus wenigen Formen (Blüte als Kelch, Glocke, Stern, Rose, Flamme, Kristall, Lilie; Pilze, Farne, Bäume),
   jede Pflanze mit eigener Form, Farbe und Zugabe, damit keine wie eine umgefärbte Standardpflanze aussieht. */
import {WASSER as Wa,SCHATTEN,LAUB,O,SCHNEE} from './farben.js';
import {gruppe,baum,busch,halme,keim as keimStd,teich,schatten} from './pflanzen.js';
import {stern} from './fantasybauten.js';
import {schattiere} from './neustil.js';

const GR=LAUB[0],GR2=LAUB[1],GRL=LAUB[3];
const SILBER=['#b8c8c8','#8aa0a4','#e0ecec'];

/* ---------- Blütenformen. x, y: Spitze des Stiels ---------- */
const BLUETE={
  kelch(o,x,y,f){o.R(x-1,y-1.5,2,1.5,f[0]);o.P(x-1,y-2,f[0]);o.P(x+.5,y-2,f[0]);o.P(x-.5,y-1.5,f[1])},
  glocke(o,x,y,f){o.L(x,y,x+1.5,y-.5,GR,.5);o.R(x+1,y,1.5,1.5,f[0]);o.P(x+1,y+1.5,f[1]);o.P(x+2,y+1.5,f[1]);o.P(x+1,y,f[2]??f[1])},
  stern(o,x,y,f){o.P(x,y-1,f[0]);o.P(x-1,y-.5,f[0]);o.P(x+1,y-.5,f[0]);o.P(x-.5,y+.5,f[0]);o.P(x+.5,y+.5,f[0]);o.P(x-.5,y-.5,f[0]);o.P(x+.5,y-.5,f[0]);o.P(x,y,f[0]);o.P(x,y-.5,f[1])},
  rose(o,x,y,f){o.D(x,y-1,1.3,f[0]);o.P(x-.5,y-1.5,f[1]);o.P(x+.5,y-1,f[2]??f[1]);o.P(x,y-.5,f[1])},
  flamme(o,x,y,f){o.R(x-1,y-1.5,2,1.5,f[0]);o.R(x-.5,y-2.5,1,1,f[0]);o.P(x,y-3,f[1]);o.R(x-.5,y-1.5,1,1,f[1]);o.P(x,y-1,f[2]??'#fff2a0')},
  kristall(o,x,y,f){o.R(x-.5,y-3,1,3,f[0]);o.P(x-.5,y-3,f[2]??'#ffffff');o.R(x+.5,y-2,.5,2,f[1]);o.R(x-1,y-1.5,.5,1.5,f[1])},
  lilie(o,x,y,f){o.L(x,y,x-1.5,y-2,f[0],.5);o.L(x,y,x+1.5,y-2,f[0],.5);o.R(x-.5,y-2.5,1,2.5,f[0]);o.P(x,y-1,f[1]);o.P(x-1.5,y-2.5,f[1])}
};
function blume(o,x,y,h,form,f,{stielF=GR,blatt=GR2,neigung=0}={}){
  o.L(x,y,x+neigung,y-h,stielF,.5);if(h>3){o.R(x-1.5,y-h*.4,1.5,.6,blatt);o.R(x+.5,y-h*.6,1.5,.6,blatt)}
  BLUETE[form](o,x+neigung,y-h,f);
}
function knospen(o,h,f,stielF=GR){gruppe(o,5,(x,y,i)=>{const hh=h*.6+(i%3);o.L(x,y,x,y-hh,stielF,.5);o.R(x-1,y-hh*.4,1,.6,GR2);o.R(x-.25,y-hh-1,1,1,f)})}
function strauss(form,f,{h=5,n=5,stielF,blatt,neig=0}={}){return o=>gruppe(o,n,(x,y,i)=>blume(o,x,y,h+(i%3)*1.2,form,f,{stielF,blatt,neigung:neig*(i%2?1:-1)}))}

/* ---------- Pilze, Moos, Farn ---------- */
function pilzhut(o,x,y,s,hut,punkt,stiel='#efe4cc'){o.R(x-s*.35,y-s*1.4,s*.7,s*1.4,stiel);o.R(x-s*.35,y-s*1.4,s*.2,s*1.4,'#fff8e8');
  o.E(x,y-s*1.5,s*1.2,s*.75,hut);o.R(x-s*1.1,y-s*1.35,s*2.2,s*.25,'#00000033');if(punkt){o.P(x-s*.5,y-s*1.8,punkt);o.P(x+s*.4,y-s*1.6,punkt);o.P(x,y-s*2,punkt)}}
function moos(o,u,f,funkel){u.E(0,-1,7.5,2.2,SCHATTEN);for(const [x,y,r] of [[-3,-1.5,3],[2,-1.8,3.5],[0,-3,2.5],[-5,-1,1.8],[5,-1,2]])o.E(x,y,r,r*.6,f[1]);
  for(const [x,y,r] of [[-3,-2,2.2],[2,-2.4,2.6],[0,-3.4,1.8]])o.E(x,y,r,r*.5,f[0]);for(let i=0;i<7;i++)o.P(-5+i*1.6,-2-((i*3)%3),funkel[i%funkel.length])}
function farn(o,x,y,h,f,f2){for(const s of [-1,1]){o.L(x,y,x+s*h*.7,y-h*.8,f,.5);for(let i=1;i<5;i++){const t=i/5,bx=x+s*h*.7*t,by=y-h*.8*t;o.R(bx-.5,by-1,1,.5,f2);o.R(bx+s*.3,by+.2,1,.5,f)}}
  o.L(x,y,x,y-h,f,.5);for(let i=1;i<5;i++){o.R(x-1,y-h*i/5,.8,.5,f2);o.R(x+.2,y-h*i/5-.4,.8,.5,f)}}

/* ---------- Bäume ---------- */
function palme(o,u,f,frucht){u.E(2,0,6,1.6,SCHATTEN);for(let i=0;i<7;i++){o.R(-1+i*.3,-2-i*2,2,2,i%2?'#a07a4a':'#8a6438')}const tx=1,ty=-15;
  for(const [dx,dy] of [[-7,2],[-6,-2],[6,2],[5,-2.5],[0,-4]]){o.L(tx,ty,tx+dx,ty+dy,f[1],1);o.L(tx,ty,tx+dx*.8,ty+dy*.8-1,f[0],.5)}
  for(const [x,y] of [[0,-13.5],[2,-13]])frucht(o,x,y)}
function krummbaum(o,u){u.E(1,0,6,1.6,SCHATTEN);o.L(0,0,-1,-6,'#3a2e2a',1.5);o.L(-1,-6,2,-10,'#3a2e2a',1.2);o.L(2,-10,0,-14,'#3a2e2a',1);
  o.L(-1,-6,-6,-9,'#3a2e2a',.7);o.L(-6,-9,-7,-12,'#3a2e2a',.5);o.L(2,-10,6,-12,'#3a2e2a',.7);o.L(6,-12,7.5,-11,'#3a2e2a',.5);o.L(0,-14,-2,-16,'#3a2e2a',.5);
  for(const [x,y] of [[-7,-12],[7.5,-11],[-2,-16],[3,-13]])o.D(x,y,1,'#4a5a34');o.P(-.5,-4,'#9ae86a');o.P(.5,-4,'#9ae86a')}
function weide(o,u,f){u.E(1,0,8,2,SCHATTEN);o.R(-1,-10,2,10,'#8a8a8a');o.R(-1,-10,.5,10,'#b0b0b0');o.D(0,-13,6,f[1]);o.D(0,-14,5,f[0]);
  for(let i=0;i<10;i++){const x=-6+i*1.35;o.L(x,-12,x+(i%2?.3:-.3),-4-(i%3),i%2?f[1]:f[0],.5)}for(const [x,y] of [[-4,-5],[3,-4],[0,-6]])o.P(x,y,'#d8f0ff')}

/* ---------- Die Pflanzen. jung/blueht(o, u, w); wasser: steht auf einem kleinen Teich; licht: [x, y, r, farbe] ---------- */
const P={
  'Leuchtpilze':{licht:[0,-4,7,'120,240,220'],jung:(o,u)=>{schatten(u,6);for(const [x,s] of [[-3,1.2],[2,1.6],[4.5,1]])pilzhut(o,x,0,s,'#4a9a9a',null)},
    blueht:(o,u)=>{schatten(u,6);for(const [x,s] of [[-3,1.8],[1.5,2.6],[4.5,1.4],[-5.5,1]])pilzhut(o,x,0,s,'#6ae8d8','#e8fffa');stern(o,-1,-8,'#c8fff4')}},
  'Mondblumen':{jung:(o,u)=>{schatten(u);knospen(o,6,'#e8eef0',SILBER[1])},blueht:(o,u)=>{schatten(u);strauss('kelch',['#f4f8fa','#c8d8e8'],{h:7,stielF:SILBER[1],blatt:SILBER[0]})(o);stern(o,0,-12,'#f4f8ff')}},
  'Feenglocken':{jung:(o,u)=>{schatten(u);knospen(o,5,'#e8a8c8')},blueht:(o,u)=>{schatten(u);gruppe(o,4,(x,y,i)=>{o.L(x,y,x,y-6,GR,.5);o.L(x,y-6,x+2,y-7,GR,.5);BLUETE.glocke(o,x+1,y-6.5,['#f2a8c8','#c85a90','#ffe0f0']);BLUETE.glocke(o,x-1.5,y-4.5,['#d8a8f0','#9a5ac8'])});stern(o,4,-9,'#fff0f8')}},
  'Silberfarn':{jung:(o,u)=>{schatten(u);farn(o,0,0,5,SILBER[1],SILBER[0])},blueht:(o,u)=>{schatten(u,8);farn(o,-2,0,8,SILBER[1],SILBER[2]);farn(o,3,0,6,SILBER[1],SILBER[0])}},
  'Sternmoos':{jung:(o,u)=>moos(o,u,['#5a9a4a','#3e7a36'],['#7ab05a']),blueht:(o,u)=>{moos(o,u,['#5a9a4a','#3e7a36'],['#f6e27a']);for(const [x,y] of [[-3,-3],[2,-3.6],[4.5,-2]])BLUETE.stern(o,x,y,['#f6e27a','#fff8c0'])}},
  'Traumrose':{jung:(o,u)=>busch(o,u,4),blueht:(o,u)=>{busch(o,u,5,['#3e6a3a','#2e5230','#4f7a40','#6a9a50']);for(const [x,y] of [[-3,-6],[2,-8],[3.5,-4],[-1,-9.5],[-4.5,-3.5]])BLUETE.rose(o,x,y+1,['#8a6ae0','#c8b8ff','#5a40a8'])}},
  'Lichtglocken':{licht:[0,-6,7,'255,230,140'],jung:(o,u)=>{schatten(u);knospen(o,6,'#e8d890')},blueht:(o,u)=>{schatten(u);gruppe(o,4,(x,y)=>{o.L(x,y,x,y-7,GR,.5);o.L(x,y-7,x+2,y-8,GR,.5);BLUETE.glocke(o,x+1,y-7.5,['#ffe880','#f0b840','#ffffff'])})}},
  'Riesenpilze':{jung:(o,u)=>{schatten(u,6);pilzhut(o,-2,0,1.6,'#c84a3a','#fff');pilzhut(o,3,0,1.2,'#c84a3a','#fff')},
    blueht:(o,u)=>{schatten(u,9);pilzhut(o,-3.5,0,3.6,'#c84a3a','#fff4ea');pilzhut(o,4,0,2.4,'#a83a5a','#fff4ea');pilzhut(o,0.5,0,1.2,'#c84a3a','#fff')}},
  'Leuchtmoos':{licht:[0,-2,6,'120,240,220'],jung:(o,u)=>moos(o,u,['#3e8a6a','#2e6a54'],['#5aa080']),blueht:(o,u)=>moos(o,u,['#3e9a7a','#2e6a54'],['#8affea','#c8fff4','#6ae8d8'])},
  'Sprechender Baum':{jung:(o,u)=>{baum(o,u,{h:6,r:4.5,krone:['#5a8a3a','#3e6a2e','#7aa04a','#9ac060']})},
    blueht:(o,u)=>{baum(o,u,{h:11,r:7,stamm:'#6a4a38',stammL:'#8a6a52',krone:['#4a7a3a','#36602e','#6a9a4a','#8ab860']});o.R(-1.5,-11,3,11,'#6a4a38');o.R(-1.5,-11,.5,11,'#8a6a52');
      o.R(-1,-9,.7,.7,O);o.R(.5,-9,.7,.7,O);o.R(-1,-6.5,2,.6,'#3a2a20');o.P(-1,-9,'#f2d488');o.P(.5,-9,'#f2d488');o.R(-1.5,-10,1,.5,'#4a3424');o.R(.5,-10,1,.5,'#4a3424')}},
  'Schnappblume':{jung:(o,u)=>{schatten(u);knospen(o,4,'#8ac04a')},blueht:(o,u)=>{schatten(u);gruppe(o,3,(x,y,i)=>{o.L(x,y,x,y-5-i,GR,.5);const yy=y-5-i;
    o.R(x-1.5,yy-1.5,3,1,'#c8404a');o.R(x-1.5,yy-.5,3,1,'#9a2a36');o.R(x-1.5,yy-2,3,.5,'#7ab04a');o.R(x-1.5,yy+.5,3,.5,'#7ab04a');o.P(x-1.5,yy-2.5,'#e0f0c0');o.P(x+1,yy-2.5,'#e0f0c0')})}},
  'Moorlilien':{wasser:true,jung:(o,u)=>{teich(u);gruppe(o,3,(x,y)=>o.E(x,y-1.5,1.8,.8,'#3a5a3a'))},blueht:(o,u)=>{teich(u);gruppe(o,3,(x,y)=>{o.E(x,y-1.5,2,.9,'#3a5a3a');BLUETE.lilie(o,x,y-1.5,['#9a6ad0','#e8d0ff'])})}},
  'Nebelkraut':{jung:(o,u)=>{schatten(u);halme(o,0,0,6,5,'#9aa8a0','#7a8a80')},blueht:(o,u)=>{schatten(u);halme(o,-1,0,9,8,'#b0bcb4','#8a9890');for(const [x,y] of [[-3,-8],[0,-9],[3,-7.5]]){o.D(x,y,1,'#e8eeea');o.P(x,y,'#ffffff')}u.E(0,-3,8,2,'rgba(230,240,235,.35)')}},
  'Krummbaum':{jung:(o,u)=>{u.E(0,0,3,1,SCHATTEN);o.L(0,0,-.5,-4,'#3a2e2a',1);o.L(-.5,-4,1.5,-6,'#3a2e2a',.5)},blueht:(o,u)=>krummbaum(o,u)},
  'Sternpalme':{jung:(o,u)=>{schatten(u,4);for(const [dx,dy] of [[-3,-3],[3,-3],[0,-5]])o.L(0,0,dx,dy,LAUB[1],.7)},blueht:(o,u)=>palme(o,u,['#5a9a40','#3e7a30'],(o,x,y)=>BLUETE.stern(o,x,y,['#f6d24a','#fff2a0']))},
  'Perlenblumen':{jung:(o,u)=>{schatten(u);knospen(o,4,'#e8e4dc')},blueht:(o,u)=>{schatten(u);strauss('kelch',['#f4f0f4','#d0c8d8'],{h:5})(o);for(const [x,y] of [[-4,-1],[3,-.5],[0,-1.2]]){o.D(x,y,.7,'#f8f4fa');o.P(x-.25,y-.25,'#ffffff')}}},
  'Korallenfarn':{jung:(o,u)=>{schatten(u);farn(o,0,0,4,'#e0704a','#f0905a')},blueht:(o,u)=>{schatten(u,7);for(const [x,h] of [[-3,7],[2,9],[4.5,5]]){o.L(x,0,x,-h,'#e0604a',.7);o.L(x,-h*.5,x-2,-h*.8,'#e0604a',.5);o.L(x,-h*.6,x+2,-h*.9,'#f08060',.5);o.P(x,-h,'#ffb0a0');o.P(x-2,-h*.8,'#ffb0a0')}}},
  'Muschelbaum':{jung:(o,u)=>baum(o,u,{h:5,r:3,stamm:'#a08070',stammL:'#c0a090',krone:['#f0b0b8','#d88890','#ffd8d8','#ffffff']}),blueht:(o,u)=>{baum(o,u,{h:8,r:6,stamm:'#a08070',stammL:'#c0a090',krone:['#f0b0b8','#d88890','#ffd8d8','#ffffff']});for(const [x,y] of [[-3,-15],[2,-17],[4,-13]]){o.E(x,y,1.2,.8,'#fff0e8');o.R(x-.5,y-.25,1,.5,'#e8a0a0')}}},
  'Silberschilf':{wasser:true,jung:(o,u)=>{teich(u);halme(o,0,-1,5,5,SILBER[1],SILBER[0])},blueht:(o,u)=>{teich(u);halme(o,-1,-1,9,10,SILBER[2],SILBER[1]);for(const x of [-4,-1,2,4])o.R(x,-11+(x%2),.7,2.5,'#e8f0f4')}},
  'Nixenlilien':{wasser:true,jung:(o,u)=>{teich(u);for(const [x,y] of [[-3,-2],[2,-2.5]])o.E(x,y,2,.9,'#4f8a5a')},blueht:(o,u)=>{teich(u);for(const [x,y] of [[-3,-2],[2.5,-2.5],[0,-1]]){o.E(x,y,2.2,1,'#4f8a5a');o.R(x-.25,y-.5,.5,.5,'#3a6a44')}
    for(const [x,y] of [[-3,-2.5],[2.5,-3]]){o.D(x,y-.8,1.2,'#f2a8d0');o.P(x-.5,y-1.3,'#ffe0f0');o.P(x,y-.7,'#f6e27a')}}},
  'Weinende Weide':{jung:(o,u)=>baum(o,u,{h:5,r:3,stamm:'#8a8a8a',stammL:'#b0b0b0',krone:['#a8c8d0','#7a9aa4','#c8dce0','#e8f4f8']}),blueht:(o,u)=>weide(o,u,['#a8c8d0','#7a9aa4'])},
  'Wasserkristalle':{wasser:true,licht:[0,-4,6,'170,230,255'],jung:(o,u)=>{teich(u);BLUETE.kristall(o,0,-1,['#a8d8f0','#78aed0'])},blueht:(o,u)=>{teich(u);for(const [x,s] of [[-3,1],[1,1.5],[3.5,.8]]){o.R(x-.5*s,-1-4*s,1*s+.5,4*s,'#a8d8f0');o.R(x-.5*s,-1-4*s,.5,4*s,'#f2fbff');o.R(x+.5*s,-1-3*s,.5,3*s,'#5a8eb8');o.P(x,-1.5-4*s,'#ffffff')}}},
  'Mondlilien':{wasser:true,licht:[0,-3,6,'230,240,255'],jung:(o,u)=>{teich(u);for(const [x,y] of [[-3,-2],[2,-2.5]])o.E(x,y,2,.9,'#4a7a6a')},blueht:(o,u)=>{teich(u);for(const [x,y] of [[-3,-2],[2.5,-2.5]]){o.E(x,y,2.2,1,'#4a7a6a');BLUETE.lilie(o,x,y-.5,['#f4f8ff','#c8d8f0'])}stern(o,0,-7,'#f4f8ff')}},
  'Kristallschilf':{wasser:true,jung:(o,u)=>{teich(u);halme(o,0,-1,4,5,'#a8c8e0','#7aa0c0')},blueht:(o,u)=>{teich(u);for(const [x,h] of [[-4,7],[-2,9],[0,6],[2,10],[4,7.5]]){o.R(x,-1-h,.7,h,'#b8dcf4');o.R(x,-1-h,.3,h,'#ffffff');o.P(x,-1.5-h,'#e8f8ff')}}},
  'Sternrosen':{jung:(o,u)=>busch(o,u,4),blueht:(o,u)=>{busch(o,u,5);for(const [x,y] of [[-3,-6],[2,-8],[3.5,-4],[-1,-9.5]])BLUETE.stern(o,x,y,['#f6d24a','#fff6c0'])}},
  'Silberbirke':{jung:(o,u)=>baum(o,u,{h:5,r:3,stamm:'#f0f0f0',stammL:'#ffffff',krone:['#c8d8dc','#98acb4','#e8f4f8','#ffffff']}),blueht:(o,u)=>{baum(o,u,{h:11,r:6,stamm:'#f0f0f0',stammL:'#ffffff',krone:['#c8d8dc','#98acb4','#e8f4f8','#ffffff']});for(let i=0;i<4;i++)o.R(-1,-10+i*2.5,1.2,.5,'#3a3a3a')}},
  'Feuerblumen':{licht:[0,-6,6,'255,170,90'],jung:(o,u)=>{schatten(u);knospen(o,5,'#e8803a')},blueht:strauss('flamme',['#e8502a','#ffb040','#fff2a0'],{h:6})},
  'Drachenwurz':{jung:(o,u)=>busch(o,u,3.5,['#a84a3a','#7a2e26','#c86a50','#e89070']),blueht:(o,u)=>{busch(o,u,5,['#a84a3a','#7a2e26','#c86a50','#e89070']);for(const [x,y] of [[-4,-8],[0,-10.5],[4,-8],[-2,-6],[3,-5]]){o.L(x,y+2,x,y-1,'#5a1a16',.5);o.P(x,y-1.5,'#ffb040')}}},
  'Goldklee':{jung:(o,u)=>{schatten(u);gruppe(o,5,(x,y)=>{o.D(x-.5,y-1,.7,GR);o.D(x+.5,y-1,.7,GR);o.D(x,y-1.7,.7,GR2)})},blueht:(o,u)=>{schatten(u);gruppe(o,5,(x,y)=>{o.D(x-.6,y-1,.8,GR);o.D(x+.6,y-1,.8,GR);o.D(x,y-1.8,.8,GR2);o.L(x,y-1,x+.5,y-4,GR,.5);o.D(x+.5,y-4.5,.9,'#f2c94c');o.P(x+.25,y-4.75,'#fff0a8')})}},
  'Runenbaum':{licht:[0,-7,5,'150,200,255'],jung:(o,u)=>baum(o,u,{h:5,r:4}),blueht:(o,u)=>{baum(o,u,{h:12,r:7,stamm:'#5a4a5a',stammL:'#7a6a7a',krone:['#4a7a5a','#36604a','#6a9a6a','#8ab88a']});o.R(-1.5,-12,3,12,'#5a4a5a');
    for(const [x,y] of [[-.5,-10],[.5,-7],[-.5,-4]]){o.R(x,y,.5,1.5,'#9ad0ff');o.P(x+.5,y+.5,'#9ad0ff')}}},
  'Perlengras':{jung:(o,u)=>{schatten(u);halme(o,0,0,6,5,'#c8c080','#a8a060')},blueht:(o,u)=>{schatten(u);halme(o,-1,0,10,8,'#d0c888','#a8a060');for(const [x,y] of [[-4,-8],[0,-9],[3,-8.5],[-2,-6]]){o.D(x,y,.6,'#f8f4fa');o.P(x,y,'#ffffff')}}},
  'Korallenbaum':{jung:(o,u)=>{schatten(u);o.L(0,0,0,-4,'#e07090',.7);o.L(0,-2,-2,-4,'#e07090',.5)},blueht:(o,u)=>{u.E(1,0,6,1.6,SCHATTEN);
    const ast=(x,y,dx,dy,d)=>{if(d>3)return;o.L(x,y,x+dx,y+dy,d<2?'#d85a80':'#f080a0',1.2-d*.25);ast(x+dx,y+dy,dx*.6-1.5,dy*.7,d+1);ast(x+dx,y+dy,dx*.6+1.5,dy*.7,d+1)};ast(0,0,0,-5,0);
    for(const [x,y] of [[-4.5,-11],[4.5,-11],[0,-12]])o.P(x,y,'#ffd0e0')}},
  'Meeresleuchten':{wasser:true,licht:[0,-3,7,'120,240,220'],jung:(o,u)=>{teich(u);halme(o,0,-1,5,4,'#3a8a6a','#2a6a54')},blueht:(o,u)=>{teich(u);halme(o,0,-1,8,6,'#3a8a6a','#2a6a54');for(const [x,y] of [[-3,-5],[0,-7],[3,-5.5],[-1,-3]])o.P(x,y,'#8affea');u.E(0,-2,6,1.6,'rgba(120,240,220,.35)')}},
  'Eisrosen':{jung:(o,u)=>busch(o,u,4,['#6a9aa8','#4a7a88','#8ab8c4','#c8e8f0']),blueht:(o,u)=>{busch(o,u,5,['#3e6a76','#2e5260','#4f8090','#6a9aa8']);for(const [x,y] of [[-3,-6],[2,-8],[3.5,-4],[-1,-9.5],[-4.5,-3.5]])BLUETE.rose(o,x,y+1,['#d8f0ff','#ffffff','#8ac0e0'])}},
  'Kristallblumen':{licht:[0,-5,5,'200,180,255'],jung:(o,u)=>{schatten(u);knospen(o,4,'#c8b8f0','#8aa0b0')},blueht:strauss('kristall',['#c8b0ff','#8a6ad0','#ffffff'],{h:5,stielF:'#8aa0b0',blatt:'#a8c0cc'})},
  'Frostfarn':{jung:(o,u)=>{schatten(u);farn(o,0,0,5,'#8ab0c0','#c8e0ea')},blueht:(o,u)=>{schatten(u,8);farn(o,-2,0,8,'#8ab0c0','#e8f8ff');farn(o,3,0,6,'#8ab0c0','#c8e0ea');stern(o,3,-8,'#ffffff')}},
  'Schneelilie':{jung:(o,u)=>{schatten(u);knospen(o,5,'#f4f8fa')},blueht:(o,u)=>{schatten(u);gruppe(o,4,(x,y,i)=>{o.L(x,y,x,y-5-(i%2),GR,.5);BLUETE.lilie(o,x,y-5-(i%2),['#ffffff','#f2d488'])})}},
  'Weißer Wächterbaum':{jung:(o,u)=>{u.E(0,0,3,1,SCHATTEN);o.R(-.5,-5,1,5,'#f0ece4');o.D(0,-6,2.5,'#c83a3a')},blueht:(o,u)=>{
    baum(o,u,{h:12,r:7,stamm:'#ece8e0',stammL:'#ffffff',krone:['#c83a3a','#962a2a','#e05a4a','#f08a6a']});o.R(-1.5,-12,3,12,'#ece8e0');o.R(-1.5,-12,.5,12,'#ffffff');o.R(1,-12,.5,12,'#c8c0b4');
    for(const [x,y] of [[-2.5,-1],[2,-1]])o.R(x,y,1.5,1,'#ece8e0');o.P(-.5,-6,'#c83a3a');o.P(.5,-5.5,'#c83a3a')}}
};

export const FANTASY_PFLANZEN=Object.fromEntries(Object.entries(P).map(([name,p])=>{
  const w=info=>info.gebietArt==='berge';
  return [name,{mass:{b:32,h:30,fuss:4},lichter:p.licht?[p.licht]:undefined,stufen:[
    (o,u)=>p.wasser?(teich(u),keimStd(o,u)):keimStd(o,u),
    (o,u,info)=>schattiere(o,v=>p.jung(v,u,w(info))),   // 28e: Licht von oben links
    (o,u,info)=>schattiere(o,v=>p.blueht(v,u,w(info)))
  ]}];
}));
