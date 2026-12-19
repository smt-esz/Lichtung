/* Überraschungen der Fantasy-Welt (Paket 11b, vierter Schub), jede mit eigener Grafik.
   Der Hinweis (die kleine Spur vorher) kommt von der Vorlage aus fantasyliste.js, das Ding selbst ist neu gezeichnet. */
import {HOLZ as H,STEIN as S,WASSER as Wa,SCHATTEN,LAUB,O,SCHNEE,SCHNEED} from './farben.js';
import {UEBERRASCHUNG_GRAFIK,schatten,teich,meer,stein,pilz} from './ueberraschungen.js';
import {stern,sichel,GOLD,GOLDD,GOLDL} from './fantasybauten.js';
import {ABLEITUNG} from './fantasyliste.js';
import {schattiere} from './neustil.js';

const FUNKE='#fff6c8';
const glanz=(u,x,y,r,f)=>{u.D(x,y,r,`rgba(${f},.22)`);u.D(x,y,r*.55,`rgba(${f},.3)`)};
const moos=(o,u)=>{u.E(0,-1,6,1.8,SCHATTEN);o.E(0,-1.3,5.5,1.6,'#3e7a36');o.E(-1,-1.8,3.5,1,'#5a9a4a');o.P(-3,-2,'#7ab05a');o.P(2.5,-1.8,'#7ab05a')};
const runen=(o,x,y,f,n=3)=>{for(let i=0;i<n;i++){const yy=y+i*2;o.R(x,yy,.5,1.5,f);o.P(x+(i%2?-.5:.5),yy+(i%2?.5:0),f)}};
function boot(o,u,holz,segel){
  teich(u,10);o.E(0,-3,6.5,2.2,holz[0]);o.E(0,-3.4,5.2,1.4,holz[1]);o.R(-5,-3.6,10,.5,holz[2]);
  o.L(-6,-3.5,-8,-6,holz[0],.8);o.D(-8.3,-6.5,1,holz[2]);
  if(segel){o.R(-.25,-12,.5,9,'#5a4030');o.R(.25,-11.5,4,6,segel[0]);o.R(.25,-11.5,4,.5,segel[1]);o.R(.25,-6,4,.5,segel[1])}
}
const kristall=(o,x,y,h,f)=>{o.R(x-.75,y-h,1.5,h,f[0]);o.R(x-.75,y-h,.5,h,f[2]);o.R(x+.25,y-h+1,.5,h-1,f[1]);o.P(x-.25,y-h-.5,f[2])};
const EISF=['#a8d8f0','#5a8eb8','#f2fbff'];

const F={
  'Feenring':{licht:[0,-3,7,'240,200,240'],da:(o,u)=>{u.E(0,-2,7.5,3,'rgba(255,220,250,.25)');for(let k=0;k<8;k++){const a=k/8*6.283+.2,x=Math.cos(a)*6.5,y=-2+Math.sin(a)*2.7+1.5;
    o.R(x-.25,y-1.2,.7,1.2,'#f4ecf4');o.E(x,y-1.4,1.1,.7,k%2?'#e87ca0':'#c8a0f0');o.P(x-.3,y-1.7,'#ffffff')}
    stern(o,-2,-6,FUNKE);stern(o,3,-8,'#f8d8f0');o.P(0,-4,FUNKE)}},
  'Irrlichter':{licht:[0,-6,9,'120,240,220'],da:(o,u)=>{for(const [x,y,r] of [[-4,-6,1.2],[0,-10,1.5],[4,-5,1],[2,-13,.8]]){glanz(u,x,y,r*2.6,'120,240,220');o.D(x,y,r,'#c8fff4');o.P(x,y,'#ffffff')}
    for(let i=0;i<5;i++)o.L(-5+i*2.5,0,-5.3+i*2.5,-2-(i%2),LAUB[1],.5)}},
  'Irrlicht':{licht:[0,-6,8,'150,240,180'],da:(o,u)=>{glanz(u,0,-7,4,'150,240,180');o.D(0,-7,1.6,'#d8ffe0');o.P(-.5,-7.5,'#ffffff');o.L(.5,-6,2,-3,'rgba(200,255,220,.6)',.5);
    for(let i=0;i<6;i++)o.L(-4+i*1.6,0,-4.3+i*1.6,-3-(i%3),i%2?'#5a6a3a':'#6a7a48',.5)}},
  'Wunschstein':{licht:[0,-5,6,'200,170,255'],da:(o,u,w)=>{u.E(0,0,5,1.4,SCHATTEN);o.E(0,-3.5,4,3.5,'#6a5a8a');o.E(-.8,-4.2,2.8,2.4,'#8a7aaa');o.P(-2,-6,'#b8a8e0');
    stern(o,0,-4,'#e8d8ff');o.P(0,-4,'#ffffff');if(w)o.E(0,-6.5,2.5,.6,SCHNEE);stern(o,3,-9,FUNKE)}},
  'Elfenlaterne':{licht:[0,-11,8,'255,200,230'],da:(o,u)=>{u.E(0,0,3,1,SCHATTEN);o.L(0,0,0,-9,'#6a8a5a',.7);o.L(0,-9,2,-11,'#6a8a5a',.5);o.R(-1,-5,1.5,.6,LAUB[1]);
    o.E(2,-9,1.8,2.2,'#f8c8e0');o.E(1.6,-9.5,1,1.2,'#fff0f8');o.R(1.5,-11.5,1,.7,'#6a8a5a');stern(o,-2.5,-11,FUNKE)}},
  'Zauberstab im Moos':{licht:[3,-7,5],da:(o,u)=>{moos(o,u);o.L(-3,-1.5,3,-6,'#5a3a2a',.6);o.L(-3,-1.5,0,-3.8,'#7a5a40',.3);stern(o,3.5,-6.5,GOLDL);o.P(3.5,-6.5,'#ffffff');o.P(5,-8,FUNKE);o.P(1,-8.5,FUNKE)}},
  'Zaubertrank':{licht:[0,-3,5,'200,150,255'],da:(o,u)=>{schatten(u,3.5);o.D(0,-2.5,2.4,'#9ac0d8');o.D(0,-2.3,2,'#9a5ac8');o.E(-.6,-3,.8,.6,'#d8a8ff');o.R(-.75,-6.5,1.5,2,'#9ac0d8');o.R(-1,-7,2,.7,'#8a6040');
    for(const [x,y] of [[1.5,-8],[-1,-9.5],[.5,-11]])o.P(x,y,'#d8b8ff')}},
  'Verwunschener Brunnen':{licht:[0,-4,7,'170,140,240'],da:(o,u,w)=>{u.E(0,0,7,1.8,SCHATTEN);o.E(0,-2.5,6,2.5,'#5a5668');o.E(0,-3,5,1.8,'#3a2a5a');o.E(0,-3,3.5,1,'#7a5ac8');o.P(-1,-3,'#c8b0ff');
    for(const x of [-6,5])o.R(x,-9,1,6.5,'#4a4458');o.R(-6.5,-10,13,1,'#3e3a4a');for(let i=0;i<5;i++)o.L(-5.5+i*2.5,-9,-5+i*2.5,-6.5,'#3e7236',.5);
    o.L(0,-9,0,-5.5,'#8a7a5a',.25);o.R(-.5,-5.5,1,1,'#6a5040');if(w)o.R(-6.5,-10.5,13,.6,SCHNEE)}},
  'Hexenkessel':{licht:[0,-6,6,'150,240,110'],da:(o,u)=>{schatten(u,5);for(const x of [-3,3])o.R(x-.25,-1.5,.5,1.5,'#2a2628');o.E(0,-3.5,4.5,3,'#2e2a34');o.E(-1,-4,2.5,1.5,'#4a4654');
    o.E(0,-6,4,1,'#6ad040');o.E(0,-6.2,3,.6,'#a8f070');for(const [x,y,r] of [[-1,-7.5,.8],[1.5,-9,.6],[0,-11,.5]])o.D(x,y,r,'#8ae060');
    for(const x of [-2,0,2])o.R(x-.5,-.5,1,.5,'#e86a2a')}},
  'Besen im Moor':{da:(o,u)=>{u.E(0,0,6,1.4,SCHATTEN);o.L(-6,-11,3,-2,'#6a4a30',.7);o.L(-6,-11,-1,-6,'#8a6a48',.3);
    for(let i=0;i<6;i++)o.L(2.5,-2.5,5.5+i*.4,1-i*.6,i%2?'#c8a860':'#a88a48',.5);o.R(2,-3.5,1.5,1.5,'#5a3a24');o.P(-4,-12,'#9ae86a')}},
  'Zauberbuch':{licht:[0,-5,6,'200,170,255'],da:(o,u)=>{schatten(u,5);o.R(-5,-2.5,10,2,'#e8dcc0');o.R(-5,-1,10,1,'#5a2a6a');o.R(-5,-3,4.8,1,'#f4ecd8');o.R(.2,-3,4.8,1,'#f4ecd8');o.R(-.2,-3,.4,2,'#5a2a6a');
    for(const x of [-4,-3,1,2.5])o.R(x,-2.7,1,.3,'#8a7a9a');for(const [x,y] of [[-2,-6],[1,-8],[3,-5.5],[0,-10]])stern(o,x,y,'#e8d8ff')}},
  'Schatzkarte':{da:(o,u)=>{u.E(0,-.5,6,1.4,SCHATTEN);o.R(-5,-4,10,4,'#e8d4a0');o.R(-5,-4,10,.5,'#f4e8c0');o.R(-5.5,-4.2,1,4.4,'#c8a868');o.R(4.5,-4.2,1,4.4,'#c8a868');
    for(let i=0;i<5;i++)o.P(-3+i*1.2,-2+(i%2)*.8,'#8a5a30');o.L(2,-3,3,-1.5,'#c8382c',.3);o.L(3,-3,2,-1.5,'#c8382c',.3);o.E(-3,-3,1,.5,'#6a9a5a')}},
  'Wunschmuschel':{licht:[0,-3,5,'255,210,230'],da:(o,u)=>{meer(u,7);o.E(0,-3.5,3.5,2.5,'#f4b8c8');for(let i=-2;i<=2;i++)o.L(0,-1.5,i*1.3,-5.5,'#d88898',.3);o.E(0,-1.5,1.5,.6,'#e8a0b0');
    o.D(1.5,-2,.8,'#ffffff');o.P(1.3,-2.3,'#fff0f8');stern(o,-3,-7,FUNKE)}},
  'Goldene Kugel':{licht:[0,-3,6,'255,220,120'],da:(o,u)=>{teich(u,6);o.D(0,-3.5,2.2,GOLD);o.D(-.6,-4.2,1,GOLDL);o.R(-2,-2,4,.5,GOLDD);o.P(-1,-4.8,'#ffffff');stern(o,3,-7,FUNKE)}},
  'Zauberboot':{licht:[2,-9,5,'200,170,255'],da:(o,u)=>{boot(o,u,['#5a3a7a','#3a2450','#8a6aaa'],['#e8dcf8','#c8b8e8']);stern(o,2,-9,'#e8d8ff');o.P(-8.3,-7.5,FUNKE)}},
  'Lichtboot':{licht:[0,-6,7,'255,230,150'],da:(o,u)=>{boot(o,u,['#e8dcc0','#b8a880','#fff6e0'],null);o.R(-.25,-9,.5,5,'#8a7a5a');o.D(0,-9.5,1.3,'#fff0a0');o.P(-.3,-9.8,'#ffffff');glanz(u,0,-3,6,'255,230,150')}},
  'Sprechender Stein':{da:(o,u,w)=>{u.E(0,0,6,1.6,SCHATTEN);o.E(0,-4,5,4.5,S.m);o.E(-1,-5,3.5,3,S.l);o.E(1,-1.5,4.5,1.5,S.d);
    o.R(-2,-5.5,1,1,O);o.R(1,-5.5,1,1,O);o.R(-1.5,-3,3,.6,'#4a4640');o.R(-2.5,-6.5,1.5,.5,'#5a5650');o.R(1,-6.5,1.5,.5,'#5a5650');
    if(w)o.E(0,-8,3.5,.8,SCHNEE);else{o.E(-2,-8,2,.6,'#4f8a34');o.P(2,-7.5,'#6aa444')}}},
  'Schwert im Stein':{licht:[0,-12,5,'220,230,255'],da:(o,u,w)=>{u.E(0,0,6.5,1.6,SCHATTEN);o.E(0,-2.5,6,2.8,S.d);o.E(-.5,-3,5,2.2,S.m);o.P(-3,-4,S.l);
    o.R(-.5,-10,1,6.5,'#d8dde4');o.R(-.5,-10,.4,6.5,'#ffffff');o.R(-2.5,-10.5,5,1,GOLDD);o.R(-.5,-13,1,2.5,'#6a3a2a');o.D(0,-13.5,.7,GOLD);if(w)o.E(1,-5,3,.6,SCHNEE);o.P(1.5,-12,FUNKE)}},
  'Zauberspiegel':{licht:[0,-7,6,'220,230,255'],da:(o,u)=>{teich(u,7);o.R(-.5,-4,1,3,'#8a8a9a');o.E(0,-8,3,4,'#c8c8d8');o.E(0,-8,2.4,3.4,'#a8c8e8');o.E(-.8,-9,1,1.6,'#e8f4ff');o.P(1,-6.5,'#ffffff');stern(o,3,-11,FUNKE)}},
  'Runenstein':{licht:[0,-6,5,'150,200,255'],da:(o,u,w)=>{u.E(0,0,4,1.2,SCHATTEN);o.R(-2,-10,4,10,S.m);o.R(-2,-10,1,10,S.l);o.R(1.5,-10,.5,10,S.d);o.E(0,-10,2,.8,S.m);
    runen(o,-.5,-8.5,'#9ad0ff',3);if(w)o.E(0,-10.5,2,.5,SCHNEE);else o.E(-1.5,-.5,1.5,.6,'#4f8a34')}},
  'Drachenei':{licht:[0,-4,6,'255,150,90'],da:(o,u,w)=>{u.E(0,0,6,1.6,SCHATTEN);o.E(0,-1,5.5,1.5,w?SCHNEED:'#6a5a4a');for(let i=0;i<6;i++)o.L(-5+i*2,-1,-4+i*2,-2.5,'#8a6a40',.5);
    o.E(0,-5,2.6,3.6,'#b8403a');o.E(-.8,-5.8,1.2,2,'#de6a52');for(const [x,y] of [[-1,-4],[1,-5.5],[0,-7],[1.2,-3.5]])o.R(x,y,1,.5,'#7a2a26');o.P(-1,-7.5,'#ffd8a0')}},
  'Goldmünzen':{licht:[0,-3,6,'255,220,120'],da:(o,u)=>{schatten(u,5);for(const [x,y] of [[-3,-1],[0,-1.2],[3,-1],[-1.5,-2],[1.5,-2.2],[0,-3.2]]){o.E(x,y,1.5,.7,GOLD);o.R(x-.5,y-.3,1,.3,GOLDL);o.R(x-1.5,y+.3,3,.3,GOLDD)}
    o.D(4.5,-3,1,GOLD);o.R(4.3,-3.5,.4,1,GOLDD);stern(o,-2,-6,FUNKE)}},
  'Riesenhelm':{da:(o,u,w)=>{u.E(0,0,8,1.8,SCHATTEN);const M='#7a8090',ML='#a0a8b8',MD='#4a505e';
    for(let y=-8;y<-1;y+=.5){const t=(y+8)/7,hw=7*Math.sqrt(Math.min(1,t*1.3));o.R(-hw,y,hw*2,.5,M)}
    o.E(-2,-6,2.5,1.5,ML);o.R(-7,-2,14,1,MD);o.R(-.5,-8,1,6,MD);o.R(-.5,-8,.4,6,ML);
    o.L(-5,-6,-9,-11,'#d8d0b8',1);o.L(5,-6,9,-11,'#d8d0b8',1);if(w){o.E(1,-7.8,4,.8,SCHNEE);o.E(-3,-.5,4,.8,SCHNEE)}else o.E(4,-1,2.5,.7,'#4f8a34')}},
  'Perlenmuschel':{licht:[0,-3,5,'230,240,255'],da:(o,u)=>{meer(u,7);o.E(0,-2,4,1.6,'#9aa4b8');o.E(0,-4.5,4,2.4,'#b8c0d0');o.E(0,-4.8,3,1.5,'#8a6a88');
    o.D(0,-3,1.2,'#f8f8ff');o.P(-.3,-3.4,'#ffffff');for(let i=-2;i<=2;i++)o.L(0,-2.5,i*1.4,-6.5,'#d0d8e4',.3);stern(o,3,-7,FUNKE)}},
  'Muschelhorn':{da:(o,u)=>{schatten(u,5);o.E(-1,-2.5,3.5,2.2,'#f0c8a8');o.E(-1.5,-3,2,1.2,'#fff0e0');for(let i=0;i<4;i++)o.L(-3+i*1.5,-4.5,-2.5+i*1.5,-.5,'#c89878',.3);
    o.L(2,-2.5,5,-1.5,'#f0c8a8',1);o.E(5.5,-1.5,1,1.2,'#e8a888');o.E(5.5,-1.5,.5,.7,'#8a5a48')}},
  'Eiskrone':{licht:[0,-6,6,'170,230,255'],da:(o,u)=>{u.E(0,0,6,1.6,'rgba(80,110,140,.3)');o.E(0,-1.5,6,1.8,SCHNEED);o.E(0,-2,5,1.2,SCHNEE);
    o.R(-4.5,-4.5,9,2.5,EISF[0]);o.R(-4.5,-4.5,9,.5,EISF[2]);for(const [x,h] of [[-4,4],[-2,6],[0,8],[2,6],[4,4]])kristall(o,x,-4,h,EISF);o.D(0,-6,.7,'#5ae0ff')}},
  'Gefrorener Wasserfall':{licht:[0,-6,6,'170,230,255'],da:(o,u)=>{u.E(0,0,8,2,'rgba(80,110,140,.3)');o.R(-7,-14,3,14,S.d);o.R(4,-14,3,14,S.d);o.R(-7,-14,3,.5,SCHNEE);o.R(4,-14,3,.5,SCHNEE);
    for(let x=-4;x<4;x+=1){const h=13-((x*7+20)%4);o.R(x,-14,1,h,x%2?EISF[0]:'#c8e8f8');o.R(x,-14,.3,h,EISF[2]);o.P(x+.3,-14+h,EISF[1])}
    o.E(0,-1,5,1.5,'#cfeaf7');o.E(0,-1.2,3.5,.8,'#f2fbff')}},
  'Schneekristall':{licht:[0,-6,6,'200,230,255'],da:(o,u)=>{u.E(0,0,3,1,'rgba(80,110,140,.3)');const y=-6;
    for(const [dx,dy] of [[0,1],[.87,.5],[.87,-.5]]){o.L(-dx*4,y-dy*4,dx*4,y+dy*4,'#e8f6ff',.5);for(const s of [-1,1]){const x=s*dx*2.5,yy=y+s*dy*2.5;o.P(x+dy,yy-dx,'#c8e8f8');o.P(x-dy,yy+dx,'#c8e8f8')}}
    o.D(0,y,.8,'#ffffff')}},
  'Drachenschuppe':{licht:[0,-3,5,'255,150,90'],da:(o,u,w)=>{schatten(u,4);o.E(0,-2.5,3,2.5,'#b8403a');o.E(-.5,-3,2,1.5,'#de6a52');o.L(-2.5,-1,2.5,-1,'#7a2a26',.5);o.P(-1,-4,'#ffd8a0');
    if(w)o.E(3,-.5,2,.5,SCHNEE);stern(o,3,-6,FUNKE)}}
};

export const FANTASY_FUNDE=Object.fromEntries(Object.entries(F).map(([name,e])=>{
  const v=UEBERRASCHUNG_GRAFIK[ABLEITUNG[name][0]];
  const w=info=>info.gebietArt==='berge';
  return [name,{mass:{b:32,h:30,fuss:4},licht:e.licht,stufen:[v.stufen[0],(o,u,info)=>schattiere(o,x=>e.da(x,u,w(info)))]}];
}));
