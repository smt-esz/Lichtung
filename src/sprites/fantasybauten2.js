/* Die übrigen Bauwerke der Fantasy-Welt (Paket 11b, vierter Schub). Gleicher Bauplan wie fantasybauten.js (bau):
   Grund, Wände mit Gerüst, Dach mit Gerüst, fertig mit Licht. Bauwerke am Wasser nehmen das Wasser ihrer Vorlage
   (unterer Pinsel), damit Steg, Brücke und Mühle dort stehen, wo die Karte Wasser erwartet. */
import {mauer as steinmauer,kuppel as lichtkuppel,quer,heller,dunkler,flaeche} from './neustil.js';
import {HOLZ as H,STEIN as S,WASSER as Wa,SCHATTEN,LAUB,O,SCHNEE,SCHNEED} from './farben.js';
import {sockel,stapel,steinhaufen,schilf} from './bauwerke.js';
import {BAUWERKE} from './bauwerke.js';
import {BAUWERKE2} from './bauwerke2.js';
import {bau,mauer,zinnen,kegel,fenster,rundfenster,bogentuer,fahne,stern,sichel,kuppel,
  BURGSTEIN,NACHTSTEIN,DUNKELSTEIN,FELS,EIS,MARMOR,SCHIEFER,VIOLETT,NACHTDACH,EISDACH,RIED,GOLD,GOLDD,GOLDL,ROT,ROTD,GLUT,GLUTL,DUNKEL} from './fantasybauten.js';
import {drache,ROTDRACHE} from './fantasytiere.js';
import {ABLEITUNG} from './fantasyliste.js';

const FUNKE='#fff6c8';
const ROSA={roof:'#d8789a',roofD:'#b0587a',roofL:'#f0a0bc'};
const TUERKIS={roof:'#3a9a9a',roofD:'#2a7070',roofL:'#6ac8c0'};
const LILA={m:'#8a7aaa',d:'#6a5a8a',l:'#a898c8',ll:'#c8b8e8'};
const SAND={m:'#d8c49a',d:'#b8a074',l:'#e8d8b4',ll:'#f4ead0'};
const ROSASTEIN={m:'#e8c8d0',d:'#c8a0ac',l:'#f4dce2',ll:'#ffffff'};
const BRETT=['#5a4a3a','#4a3a2c','#7a6a54'];
const efeu=(o,x,y,h,n=6)=>{for(let i=0;i<n;i++){const xx=x+((i*37)%7)-3,yy=y+((i*53)%h);o.D(xx,yy,1.2,i%2?LAUB[1]:LAUB[0]);o.P(xx-.5,yy-.5,LAUB[3])}};
const blueten=(o,pts,f=['#e87ca0','#f6b8cc'])=>pts.forEach(([x,y],i)=>{o.D(x,y,.8,f[i%2]);o.P(x,y,'#fff0f6')});
/* runder Turmschaft mit Schattierung */
function schaft(o,x,y,w,h,P){steinmauer(o,x,y,w,h,P,{rund:true,seed:Math.round(x*5+h)})}
function felsHuegel(o,cx,y0,rx,ry,P,schnee){lichtkuppel(o,cx,y0,rx,ry,P.m);
  for(let i=0;i<8;i++){const x=cx-rx+2+((i*29)%(rx*2-4)),y=y0-2-((i*17)%Math.max(2,ry*.7));o.R(x,y,1.5,.5,P.d)}
  if(schnee)kuppel(o,cx,y0-ry+2,rx*.55,2.5,SCHNEE)}
/* Unterer Pinsel der Vorlage ohne den oberen: nur Wasser und Ufer */
const STUMM={R(){},P(){},E(){},D(){},L(){}};
const versetzt=(o,dy)=>({...o,R:(x,y,a,b,f)=>o.R(x,y+dy,a,b,f),P:(x,y,f)=>o.P(x,y+dy,f),E:(x,y,a,b,f)=>o.E(x,y+dy,a,b,f),D:(x,y,r,f)=>o.D(x,y+dy,r,f),L:(a,b,c,d,f,w)=>o.L(a,b+dy,c,d+dy,f,w)});
function mitWasser(vorlage,g,dy=0){const v={...BAUWERKE,...BAUWERKE2}[vorlage];
  return {...g,stufen:g.stufen.map((f,i)=>(o,u,info)=>{v.stufen[i](STUMM,u,info);f(dy?versetzt(o,dy):o,dy?versetzt(u,dy):u,info)})}}
const SEE=u=>{u.E(0,-2,18,4.5,Wa.ufer);u.E(0,-2.3,17,3.9,Wa.m);u.E(1,-2.6,12,2.2,Wa.d);u.R(-12,-3,3,.5,Wa.l)};
const amSee=g=>({...g,stufen:g.stufen.map(f=>(o,u,info)=>{SEE(u);f(o,u,info)})});

/* ---------- Türme ---------- */
function turm({P,dach,glas,breite=10,hoehe=34,w=10,zier,fuss}){
  return bau({breite,hoehe,mass:{b:64,h:64,fuss:8},lichter:[[0,-hoehe+6,6,glas[1]],[0,-12,5,glas[1]]],geruestX:[-w/2-2,w/2+1],
    koerper(o,u,licht){fuss?.(o);schaft(o,-w/2,-hoehe,w,hoehe-1,P);sockel(o,-w/2-1.5,-2,w+3,2);
      bogentuer(o,-2,-8,4,6.5);fenster(o,-1.5,-hoehe+4,3,5,licht,{glas:glas[0]});fenster(o,-1.5,-hoehe*.55,3,4,licht,{glas:glas[0]});
      o.R(-w/2-1,-hoehe-1,w+2,1.5,P.d);o.R(-w/2-1,-hoehe-1,w+2,.5,P.l)},
    dach(o){kegel(o,0,-hoehe-1,w/2+2,14,dach,{sterne:glas[0]===GLUT?null:FUNKE});zier?.(o,hoehe)}});
}
const FEENTURM=turm({P:MARMOR,dach:ROSA,glas:['#f8c8e0','255,200,230'],zier:(o,h)=>{blueten(o,[[-5,-10],[-4.5,-16],[5,-20],[4.5,-8],[-5,-24]]);stern(o,0,-h-17,FUNKE);fahne(o,0,-h-15,'#e87ca0',2.5)}});
const EFEUTURM=turm({P:BURGSTEIN,dach:SCHIEFER,glas:[GLUT,'255,205,130'],zier:(o,h)=>{efeu(o,-4,-h+2,h-4,10);efeu(o,4,-h*.5,h*.4,5);blueten(o,[[-3,-14],[3,-9]],['#f2f2f2','#f6e27a'])}});
const HEXENTURM=bau({breite:10,hoehe:32,mass:{b:64,h:64,fuss:8},lichter:[[0,-27,6,'150,240,110']],
  koerper(o,u,licht){for(let y=-32,i=0;y<-1;y+=2,i++){const dx=Math.sin(i*.35)*1.2;for(let k=0;k<9;k+=.5)o.R(-4.5+dx+k,y,.5,2,quer(DUNKELSTEIN.m,(k+.25)/9,true));o.R(-4.5+dx,y,9,.5,heller(DUNKELSTEIN.m,.1));if(i%2)o.R(-4.5+dx,y+1.5,9,.5,DUNKELSTEIN.d);o.R(-1+dx+(i%2)*3,y,.5,2,DUNKELSTEIN.d)}
    sockel(o,-6,-2,12,2);bogentuer(o,-2,-8,4,6.5,'#3a2a20');fenster(o,-1.5,-29,3,5,licht,{glas:'#9ae86a'});fenster(o,0,-18,2.5,4,licht,{glas:'#9ae86a'});
    o.L(5,-14,8,-15,'#5a4a3a',.5);o.R(7,-16,2,2,'#2e2a34')},
  dach(o){for(let i=0;i<28;i++){const t=i/28,yy=-33-i*.5,w=6.5*(1-t)+.3,dx=t*t*4;for(let k=0;k<w*2;k+=.5)o.R(-w+dx+k,yy,.5,.5,i%3===2?'#1c1a30':quer('#2c2a48',(k+.25)/(w*2),true))}
    o.R(-7,-33.5,14,1,'#1c1a30');sichel(o,6,-46,2,'#e8f0a0');o.L(-6,-6,-9,-3,'#6a4a30',.5);for(let i=0;i<4;i++)o.L(-9,-3,-10.5+i*.6,-.5,'#a88a48',.3)}});
const INSELTURM=turm({P:SAND,dach:ROSA,glas:[GLUT,'255,205,130'],fuss:o=>{o.E(0,-1,10,2.5,'#7a8590');o.E(-1,-2,7,1.5,'#9aa4ae')},zier:(o,h)=>{fahne(o,0,-h-15,'#3a9ad0',3);o.R(-5.5,-14,11,1,'#e87ca0');o.R(-5.5,-22,11,1,'#e87ca0')}});

/* ---------- Leuchttürme ---------- */
function leuchtturm({P,streifen,dach,glas,zier}){
  return bau({breite:10,hoehe:42,mass:{b:64,h:72,fuss:8},lichter:[[0,-46,22,glas]],geruestX:[-7,6],
    koerper(o,u,licht){o.E(0,-1,11,2.5,'#7a8590');o.E(-2,-2,7,1.5,'#9aa4ae');
      for(let y=-40;y<-1;y+=.5){const t=(y+40)/39,w=3.5+t*2.5,band=Math.floor((y+40)/6)%2,f=band?streifen:P.m;for(let k=0;k<w*2;k+=.5)o.R(-w+k,y,.5,.5,quer(f,(k+.25)/(w*2),true))}
      bogentuer(o,-2,-8,4,6.5);fenster(o,-1,-28,2,3,licht);
      o.R(-6,-41,12,1.5,'#3a3440');o.R(-4.5,-46,9,5,licht?'#fff0c0':'#4a5060');for(const x of [-4.5,-1.5,1.5,4])o.R(x,-46,.5,5,'#3a3440');if(licht){o.R(-3.5,-45,3,3,'#ffffff');o.D(0,-43.5,1.5,glas==='255,226,150'?GLUTL:'#f0d8ff')}},
    dach(o){lichtkuppel(o,0,-46,5.5,4.5,dach.roof);o.R(-.25,-53,.5,3,'#3a3440');zier?.(o)}});
}
const FEENLEUCHTTURM=leuchtturm({P:MARMOR,streifen:'#e87ca0',dach:ROSA,glas:'255,190,230',zier:o=>{stern(o,0,-54,FUNKE);blueten(o,[[-6,-6],[5,-8],[-4,-20]])}});
const MAGIERLEUCHTTURM=leuchtturm({P:NACHTSTEIN,streifen:'#5e3e90',dach:VIOLETT,glas:'200,170,255',zier:o=>{for(const [x,y] of [[-3,-12],[2,-20],[-1,-30],[3,-35]])stern(o,x,y,FUNKE);sichel(o,0,-55,1.8,GOLDL)}});

/* ---------- Sternwarten ---------- */
function sternwarte({P,kuppelF,wasser,hoch}){
  const h=hoch?30:16;
  return bau({breite:13,hoehe:h+8,mass:{b:64,h:64,fuss:8},lichter:[[3,-h+4,8,'180,190,255']],
    koerper(o,u,licht){if(wasser){for(const x of [-10,-4,4,10]){o.R(x-.5,-3,1.5,4,H.postD)}o.R(-12,-4,24,1.5,H.plank);o.R(-12,-4,24,.5,H.plankL)}else sockel(o,-12,-2,24,2);
      const y0=wasser?-4:-2;mauer(o,-9,-h+y0+2,18,h-2,P);bogentuer(o,-2,y0-7,4,7);fenster(o,-7,-h+y0+5,3,4,licht,{glas:'#c8d0ff'});fenster(o,4,-h+y0+5,3,4,licht,{glas:'#c8d0ff'})},
    dach(o){const y=(wasser?-4:-2)-h+2;lichtkuppel(o,0,y,10,8,kuppelF[0]);for(let i=-8;i<9;i+=4)o.R(i,y-.5,.5,.5,dunkler(kuppelF[0],.3));o.R(-1,y-8,2,8,'#2a2a3a');
      o.L(1,y-6,7,y-12,'#8a8a9a',1.2);o.R(6.5,y-13,2,2,'#b8b8c8');for(const [x,yy] of [[-8,y-12],[10,y-4],[-4,y-14]])stern(o,x,yy,FUNKE)}});
}
const STERNWARTE_WASSER=amSee(sternwarte({P:MARMOR,kuppelF:['#5d74ac','#8aa0d0'],wasser:true}));
const STERNWARTE_MAGIER=sternwarte({P:NACHTSTEIN,kuppelF:['#5e3e90','#8062b6'],hoch:true});

/* ---------- Häuser ---------- */
const PILZHAUS=bau({breite:13,hoehe:20,mass:{b:64,h:56,fuss:8},lichter:[[5,-10,7]],
  koerper(o,u,licht){flaeche(o,-8,-16,16,15,'#efe4cc',true);o.R(-9,-2,18,2,'#d8c8a8');
    o.D(-2,-6,3,'#5a3a20');o.R(-5,-6,6,5,'#5a3a20');o.D(-2,-6,2.3,'#8a5a30');o.R(-4.3,-6,4.6,4.5,'#8a5a30');o.P(0,-4,GOLD);rundfenster(o,4,-10,1.8,licht)},
  dach(o){lichtkuppel(o,0,-14,14,12,'#c8382c');o.R(-13,-15,26,1.5,'#8a2a22');o.R(-13,-15,26,.5,'#e8c8b0');
    for(const [x,y,r] of [[-8,-19,1.6],[-2,-23,2],[5,-21,1.8],[10,-17,1.2],[1,-17,1.2]]){o.E(x,y,r,r*.7,x>3?'#e8ddd4':'#fff8f0');o.P(x-r*.4,y-r*.3,'#ffffff')}
    o.R(6,-27,2,4,'#efe4cc');o.R(5.5,-28,3,1,'#c8382c')}});
const MUSCHELPALAST=bau({breite:20,hoehe:26,mass:{b:64,h:60,fuss:8},lichter:[[0,-12,6,'255,200,220'],[-11,-18,5,'255,200,220'],[11,-18,5,'255,200,220']],
  koerper(o,u,licht){sockel(o,-20,-2,40,2);mauer(o,-9,-22,18,20,ROSASTEIN);for(const x of [-17,11])mauer(o,x,-24,6,22,ROSASTEIN);
    bogentuer(o,-2.5,-10,5,8,'#c8889a');rundfenster(o,0,-16,2,licht,{glas:'#ffd8e8',rahmen:'#b07888'});for(const x of [-14,14])fenster(o,x-1,-20,2,4,licht,{glas:'#ffd8e8'})},
  dach(o){for(const [x,r,h] of [[0,9,9],[-14,4,7],[14,4,7]]){lichtkuppel(o,x,-22-(x?2:0),r+1,h,'#f0a0bc',{rand:false});for(let i=-2;i<=2;i++)o.L(x,-22-(x?2:0),x+i*r*.45,-22-(x?2:0)-h*.85,'#d8789a',.4);o.D(x,-22-(x?2:0)-h,.8,'#ffffff')}
    fahne(o,0,-32,'#3a9ad0',3);for(const [x,y] of [[-6,-4],[6,-5],[-18,-3]])o.E(x,y,1.2,.8,'#fff0e8')}});
const ZAUBERWERKSTATT=bau({breite:16,hoehe:22,mass:{b:64,h:56,fuss:8},lichter:[[-6,-9,6,'200,160,255'],[6,-9,6,'200,160,255']],rauch:[8,-34],
  koerper(o,u,licht){sockel(o,-15,-2,30,2);o.R(-13,-16,26,14,'#d9c9a8');for(const x of [-13,-1,12])o.R(x,-16,1,14,'#5a3a4a');o.R(-13,-10,26,1,'#5a3a4a');
    bogentuer(o,-3,-11,5,9,'#5a3a6a');for(const x of [-10,5])fenster(o,x,-14,5,4,licht,{glas:'#d8b8ff'});
    o.R(9,-30,3,14,'#6a5a6a');o.R(8.5,-31,4,1.5,'#4a3a4a')},
  dach(o){for(let i=0;i<16;i++){const w=16-i*.95;o.R(-w,-16-i*.6,w*2,.6,i%3?VIOLETT.roof:VIOLETT.roofD);o.R(-w,-16-i*.6,1,.6,VIOLETT.roofL)}
    for(const [x,y] of [[-7,-20],[2,-23],[-2,-19]])stern(o,x,y,'#f6e27a');sichel(o,-10,-28,1.5,GOLDL);o.L(10.5,-31,11.5,-35,'#c8a8ff',.5)}});
const KRAEUTERHUETTE=bau({breite:13,hoehe:18,mass:{b:64,h:56,fuss:8},lichter:[[5,-12,7,'150,240,110']],rauch:[-6,-32],
  koerper(o,u,licht){sockel(o,-12,-2,24,2);for(let x=-10;x<10;x+=2)o.R(x,-15,2,13,x%4?BRETT[0]:BRETT[1]);o.R(-10,-15,20,.5,BRETT[2]);
    bogentuer(o,-8,-10,5,8,'#3a2a20');fenster(o,3,-12,5,4,licht,{glas:'#b8f080'});o.R(-7,-28,2.5,13,'#5a5456');
    for(let i=0;i<5;i++){o.L(-9+i*4,-15,-9+i*4,-12.5,'#6a5a3a',.3);o.D(-9+i*4,-12,.9,i%2?'#7aa04a':'#a86a8a')}},
  dach(o){for(let i=0;i<14;i++){const w=14-i;o.R(-w,-15-i*.7,w*2,.7,i%2?RIED.roof:RIED.roofD);o.R(-w,-15-i*.7,1,.7,RIED.roofL)}o.R(-14,-15.5,28,1,'#4a5a34');
    efeu(o,-10,-19,4,4);for(const x of [-12,11]){o.R(x,-3,2,3,'#6a4a2a');o.D(x+1,-4,1.4,LAUB[1])}}});
const NIXENHAUS=bau({breite:14,hoehe:18,mass:{b:64,h:56,fuss:8},lichter:[[6,-12,7,'150,230,255']],
  koerper(o,u,licht){for(const x of [-11,-4,4,11])o.R(x-.5,-5,1.5,5,H.postD);o.R(-13,-6,26,1.5,H.plank);o.R(-13,-6,26,.5,H.plankL);
    o.R(-10,-18,20,12,'#d8ece8');o.R(-10,-18,20,.5,'#ffffff');o.R(8,-18,2,12,'#a8c8c4');bogentuer(o,-7,-15,5,9,'#3a7a8a');fenster(o,3,-15,4,4,licht,{glas:'#b8ecff'});
    for(const [x,y] of [[-1,-9],[0,-14],[8,-9]]){o.E(x,y,1,.7,'#f4b8c8');o.P(x,y-.3,'#ffffff')}},
  dach(o){kegel(o,0,-18,13,9,TUERKIS);o.R(-.25,-31,.5,4,'#3a3430');o.E(0,-31,1.4,1,'#f4b8c8');for(let i=0;i<5;i++)o.L(-12+i*6,-18,-12+i*6+1,-16,'#6a8a5a',.4)}});

/* ---------- Höhlen und Hallen ---------- */
function hoehle({P,schnee,tor,inneres,zier,lichter,breite=16}){
  return bau({breite,hoehe:20,mass:{b:64,h:56,fuss:8},lichter,
    grund(o){felsHuegel(o,0,0,breite+2,8,P,schnee);steinhaufen(o,-14,-1)},
    koerper(o,u,licht,stufe){felsHuegel(o,0,0,breite+2,stufe===1?12:20,P,schnee&&stufe>1);
      o.R(-5,-11,10,11,'#1e1a18');kuppel(o,0,-11,5,3,'#1e1a18');inneres?.(o,licht);tor?.(o)},
    dach(o){zier?.(o)}});
}
const ZWERGENSTOLLEN=hoehle({P:FELS,lichter:[[0,-6,7]],
  inneres:(o,l)=>{if(l){o.R(-3,-8,6,6,'#f2a050');o.R(-2,-7,4,4,'#ffd080')}},
  tor:o=>{o.R(-6,-13,2,13,H.post);o.R(4,-13,2,13,H.post);o.R(-7,-15,14,2,H.plank);o.R(-7,-15,14,.5,H.plankL);for(const x of [-9,-4,2,8])o.R(x,0,.5,1,'#6a6a72');o.R(-12,0,24,.5,'#8a8a92')},
  zier:o=>{o.R(8,-4,6,3,'#6a4a2a');o.R(8,-4,6,.5,'#8a6a40');o.D(9.5,-1,1,'#3a3430');o.D(12.5,-1,1,'#3a3430');o.E(11,-4.5,2.5,1,'#7a7a82');o.P(10,-5,GOLD)}});
const ZWERGENHALLE=hoehle({P:FELS,schnee:true,breite:20,lichter:[[0,-7,8],[-12,-6,5],[12,-6,5]],
  inneres:(o,l)=>{o.R(-4.5,-10,9,10,l?'#6a4a2a':'#3a2a20');for(const x of [-2.5,0,2.5])o.R(x-.25,-10,.5,10,'#3a2618');o.R(-4.5,-6,9,.5,GOLDD)},
  tor:o=>{for(const x of [-8,6]){o.R(x,-16,2,16,BURGSTEIN.m);o.R(x,-16,.5,16,BURGSTEIN.l)}o.R(-9,-18,18,2.5,BURGSTEIN.m);o.R(-9,-18,18,.5,BURGSTEIN.ll);
    for(let x=-7;x<7;x+=3){o.R(x,-17,.5,1.5,'#9ad0ff');o.P(x+.5,-16.5,'#9ad0ff')}},
  zier:o=>{for(const x of [-13,13]){o.R(x-.5,-6,1,6,'#4a3a2a');o.R(x-1,-8,2,2,'#f2a050');o.P(x-.5,-7.5,'#ffe0a0')}}});
const SCHATZHOEHLE=hoehle({P:FELS,lichter:[[0,-5,7,'255,220,120']],
  inneres:(o,l)=>{if(l){for(const [x,y] of [[-2,-1.5],[1,-2],[3,-1],[-3.5,-.5],[0,-3.5]]){o.E(x,y,1.5,.8,GOLD);o.P(x-.3,y-.3,GOLDL)}o.R(-1,-7,3,2.5,'#7a4a24');o.R(-1,-7,3,.5,GOLD)}},
  zier:o=>{for(const [x,y] of [[-12,-8],[10,-12],[-6,-16]])stern(o,x,y,FUNKE);o.R(12,-3,1,3,'#6a4a2a');o.R(11,-4,5,1.5,'#d8c8a0');o.P(13,-3.8,'#3a3430')}});
const DRACHENHORT=hoehle({P:{m:'#6a5a58',d:'#4a3e3c',l:'#8a7a76',ll:'#a8988e'},breite:18,lichter:[[0,-5,8,'255,170,90']],
  inneres:(o,l)=>{if(l){o.E(0,-1.5,5,1.8,GOLD);o.E(-1,-2,3,1,GOLDL);o.D(-2,-6,1.8,'#b8403a');o.P(-2.5,-6.5,'#ffd860');o.L(0,-5,4,-3,'#8a2a26',1)}},
  zier:o=>{o.L(5,-1,10,-2,'#b8403a',1.2);o.L(10,-2,14,0,'#b8403a',.8);o.P(14.5,0,'#7a2a26');for(const x of [6,9,12])o.P(x,-2.5,'#7a2a26');
    for(const [x,y] of [[-14,-3],[-10,-1.5],[14,-6]]){o.E(x,y,1.3,.6,GOLD)}o.L(-4,-21,-6,-26,'#8a8a8a',.4);o.L(2,-20,3,-25,'#8a8a8a',.4)}});
const KRISTALLHOEHLE=bau({breite:13,hoehe:16,mass:{b:64,h:56,fuss:8},lichter:[[0,-5,8,'200,180,255'],[-8,-14,5,'170,230,255']],
  grund(o){kuppel(o,0,0,14,6,SCHNEE);steinhaufen(o,-8,-1)},
  koerper(o,u,licht,stufe){lichtkuppel(o,0,0,14,stufe===1?8:13,EIS.l);kuppel(o,0,0,4.5,7,'#2a3a5a');
    if(licht){kuppel(o,0,0,3.5,5.5,'#8a6ad0');o.D(0,-3,1.5,'#e8d8ff')}for(const x of [-12,-6,6,12])o.R(x,-3,.5,1.5,EIS.ll)},
  dach(o){const K=[['#c8b0ff','#8a6ad0','#ffffff'],['#a8d8f0','#5a8eb8','#f2fbff']];
    for(const [x,h,k] of [[-8,8,0],[-5,12,1],[4,10,0],[8,7,1],[0,6,1]]){const c=K[k];o.R(x-1,-10-h,2,h,c[0]);o.R(x-1,-10-h,.5,h,c[2]);o.R(x+.5,-10-h+1,.5,h-1,c[1]);o.P(x-.5,-10.5-h,c[2])}
    kuppel(o,0,-11,9,2,SCHNEE)}});

/* ---------- Lauben, Tore, Brunnen ---------- */
function bogen(o,f,dicke=2){for(let a=0;a<=Math.PI;a+=.06){const x=Math.cos(a)*11,y=-14-Math.sin(a)*8;o.R(x-dicke/2,y,dicke,dicke,f)}for(const x of [-11,10])o.R(x-1+(x<0?0:1),-14,2,14,f)}
const ROSENLAUBE=bau({breite:14,hoehe:22,mass:{b:64,h:56,fuss:8},
  grund(o){o.R(-12,-1,24,1,H.plank);o.R(-11,-3,2,3,H.post);o.R(9,-3,2,3,H.post)},
  koerper(o,u,licht,stufe){bogen(o,H.postD,1.2);for(let x=-7;x<8;x+=4)o.R(x,-4,1,4,H.post);o.R(-8,-5,16,1.5,H.plank);o.R(-8,-5,16,.5,H.plankL)},
  dach(o){for(let a=0;a<=Math.PI;a+=.25){const x=Math.cos(a)*11,y=-14-Math.sin(a)*8;o.D(x,y,1.8,a%.5<.25?LAUB[1]:LAUB[0])}
    for(const x of [-11,11])for(let y=-12;y<-1;y+=3)o.D(x,y,1.3,LAUB[1]);
    blueten(o,[[-10,-15],[-6,-20],[0,-22],[6,-20],[10,-15],[-11,-8],[11,-6],[-3,-21],[3,-21]],['#e05a7a','#f6a0b8'])}});
const ELFENTOR=bau({breite:14,hoehe:24,mass:{b:64,h:56,fuss:8},lichter:[[0,-12,9,'200,170,255']],
  grund(o){sockel(o,-13,-2,26,2);steinhaufen(o,-10,-3)},
  koerper(o,u,licht){for(const x of [-12,9]){mauer(o,x,-16,3,14,MARMOR)}sockel(o,-13,-2,26,2);
    for(let y=-21;y<-2;y+=.5){const dy=Math.max(0,-16-y),w=Math.sqrt(Math.max(0,49-dy*dy*1.9));if(w>.2)o.R(-w,y,w*2,.5,licht?(y<-12?'#b8a0f0':'#9a80e0'):'#4a4060')}
    if(licht){for(const [x,y] of [[-3,-14],[2,-9],[-1,-5],[4,-16]])o.P(x,y,'#ffffff');o.R(-4,-11,8,.5,'#d8c8ff')}},
  dach(o){for(let a=0;a<=Math.PI;a+=.05){const x=Math.cos(a)*10.5,y=-16-Math.sin(a)*7;o.R(x-1.5,y-1,3,2.5,MARMOR.m);o.R(x-1.5,y-1,3,.5,MARMOR.ll)}
    for(let i=0;i<5;i++){const a=.3+i*.62;o.R(Math.cos(a)*10.5-.25,-16-Math.sin(a)*7-.5,.5,1.5,'#9ad0ff')}stern(o,0,-24.5,FUNKE);efeu(o,-11,-14,12,5)}});
const LICHTERLAUBE=bau({breite:14,hoehe:22,mass:{b:64,h:56,fuss:8},lichter:[[-8,-15,5,'255,230,150'],[0,-21,5,'255,230,150'],[8,-15,5,'255,230,150']],
  grund(o){o.E(0,-1,12,2,'#6a8a4a')},
  koerper(o,u,licht){bogen(o,'#6a4a30',1.5);o.E(0,-1,9,1.8,'#7a9a5a')},
  dach(o){for(let a=0;a<=Math.PI;a+=.2){const x=Math.cos(a)*11,y=-14-Math.sin(a)*8;o.D(x,y,1.2,'#5a8a3a')}
    for(const [x,y] of [[-8,-17],[-4,-21],[0,-22],[4,-21],[8,-17]]){o.L(x,y,x,y+2,'#3a3430',.25);o.D(x,y+2.8,1,'#fff0a0');o.P(x-.3,y+2.5,'#ffffff')}}});
const ELFENPAVILLON=mitWasser('Pavillon am Wasser',bau({breite:14,hoehe:20,mass:{b:64,h:56,fuss:8},lichter:[[0,-10,7,'220,230,255']],
  grund(o){o.E(-2,-4,10,3.5,MARMOR.d);o.E(-2,-4.4,9,2.8,MARMOR.l)},
  koerper(o){o.E(-2,-4,10,3.5,MARMOR.d);o.E(-2,-4.4,9,2.8,MARMOR.l);for(const x of [-10,-5,1,6]){o.R(x,-18,1.5,14,MARMOR.m);o.R(x,-18,.5,14,MARMOR.ll)}},
  dach(o){kuppel(o,-2,-18,10,7,'#c8d4e4');kuppel(o,-5,-19,4,4,'#e8f0f8');o.R(-12,-18.5,20,1,MARMOR.d);o.R(-2.25,-28,.5,3,GOLDD);sichel(o,-2,-29.5,1.3,GOLDL);
    for(const [x,y] of [[-12,-22],[8,-24]])stern(o,x,y,FUNKE)}}));
const MONDBRUNNEN=bau({breite:11,hoehe:16,mass:{b:64,h:56,fuss:8},lichter:[[0,-8,7,'220,230,255']],
  koerper(o,u,licht){o.E(0,-3,10,3.5,MARMOR.d);o.E(0,-4,9,3,MARMOR.m);o.E(0,-4.3,7.5,2.2,'#3e7ca5');o.E(1,-4.6,5,1.2,licht?'#a8d8f0':'#5a8eb8');
    flaeche(o,-1,-14,2,10,MARMOR.m,true);o.E(0,-14,3,1,MARMOR.d);o.E(-.3,-14.2,2.5,.6,MARMOR.ll)},
  dach(o){sichel(o,0,-19,4,'#f4f0d0');sichel(o,-.3,-19.2,3.4,'#fffbe8');for(let i=0;i<3;i++)o.R(-.25+i*.3,-14+i,.5,9-i,'rgba(200,236,255,.7)');stern(o,6,-20,FUNKE);stern(o,-6,-16,FUNKE)}});

/* ---------- Stege und Brücke ---------- */
function steg({brett,pfosten,laterne,zier}){
  const pf=o=>{for(const y of [-6,-11,-16]){o.R(-5,y-1,1.5,3,pfosten);o.R(3.5,y-1,1.5,3,pfosten)}};
  const br=(o,bis)=>{for(let yy=-2.5,i=0;yy>=bis;yy-=2,i++){const dx=brett.krumm?((i*7)%3-1)*.5:0;o.R(-4.5+dx,yy,9,1.7,brett.f[i%2]);o.R(-4.5+dx,yy,9,.4,brett.f[2])}};
  return mitWasser('Steg am Fluss',{breite:8,lichter:[[-5.5,-24.5,9,laterne[1]]],stufen:[
    o=>{pf(o);br(o,-4.5);stapel(o,8,1)},o=>{pf(o);br(o,-10.5)},o=>{pf(o);br(o,-17)},
    o=>{pf(o);br(o,-17);o.R(3.5,-20,1.5,4,pfosten);o.R(-6,-24,1,7,pfosten);o.R(-7,-26.5,3,3,'#3a3440');o.R(-6.5,-26,2,2,laterne[0]);o.R(-7.5,-27.5,4,1,'#3a3440');zier?.(o)}]});
}
const MOORSTEG=steg({brett:{f:BRETT,krumm:true},pfosten:'#3a2e2a',laterne:['#9ae86a','150,240,110'],zier:o=>{schilf(o,-14,-6);schilf(o,16,-12);o.E(12,-8,2,.8,'#3a5a3a');o.D(-10,-14,1,'rgba(200,255,200,.5)')}});
const GEISTERSTEG=steg({brett:{f:['#4a9a9a','#3a8080','#8ad0c8']},pfosten:'#2a6a6a',laterne:['#a8fff0','150,255,230'],
  zier:o=>{for(const [x,y] of [[-9,-10],[9,-14],[12,-6]]){o.D(x,y,.9,'#c8fff4');o.P(x,y,'#ffffff')}for(const y of [-6,-11,-16]){o.P(-4.5,y-1.5,'#c8fff4');o.P(4,y-1.5,'#c8fff4')}}});
const MONDSTEG=steg({brett:{f:['#b8c0cc','#a0a8b8','#e0e6ee']},pfosten:'#6a7080',laterne:['#fff6d8','230,236,255'],zier:o=>{sichel(o,-5.5,-30,1.6,GOLDL);o.E(12,-10,2.5,1,'rgba(255,250,220,.6)')}});
const TROLLBRUECKE=mitWasser('Holzbrücke',bau({breite:18,hoehe:20,mass:{b:64,h:56,fuss:8},
  grund(o){for(const x of [-20,15]){o.R(x,-18,5,10,FELS.m);o.R(x,-18,5,.5,FELS.l)}steinhaufen(o,-22,-2)},
  koerper(o,u,licht,stufe){for(let x=-20;x<20;x+=.5){const a=2.5*(1-(x/20)**2);o.R(x,-19-a,.5,10+a*.5,FELS.m);if((x*2)%6===0)o.R(x,-19-a,.5,10,FELS.d)}
    for(let x=-20;x<20;x+=.5){const a=2.5*(1-(x/20)**2);o.R(x,-19.5-a,.5,.8,FELS.l)}
    for(let x=-8;x<=8;x+=.5){const t=Math.sqrt(1-(x/8)**2)*5;o.R(x,-9-t,.5,t,'#1e1a18')}},
  dach(o){o.D(-1,-11,1.6,'#7a8060');o.P(-1.6,-11.5,'#e8d040');o.P(-.4,-11.5,'#e8d040');o.R(-2,-10,2,.5,'#3a3a20');
    for(const x of [-18,-10,10,18])o.R(x,-24-2.5*(1-(x/20)**2),1.5,3,FELS.d);efeu(o,-17,-15,6,3);efeu(o,16,-14,6,3)}}));
const FELSEN_MEERJUNGFRAU=mitWasser('Hafensteg',bau({breite:12,hoehe:16,mass:{b:64,h:56,fuss:8},lichter:[[4,-16,5,'190,240,255']],
  grund(o){o.E(0,-2,10,3,'#7a8590')},
  koerper(o,u,licht,stufe){o.E(0,-2,12,3.5,'#6a7580');kuppel(o,-2,-2,10,stufe===1?6:12,'#7a8590');kuppel(o,-4,-4,5,8,'#9aa4ae');kuppel(o,6,-2,5,7,'#6a7580');
    o.R(-12,-2,24,1,'#d8f0fb');o.R(-10,-1,6,.5,'#d8f0fb')},
  dach(o){o.L(0,-14,7,-12,'#4a9a9a',1.5);o.L(7,-12,9,-14,'#7ad0c8',.7);o.L(7,-12,9.5,-10.5,'#7ad0c8',.7);o.R(-1,-18,2.5,4,'#f0c8a8');o.D(-.5,-19.5,1.5,'#f0c8a8');o.R(-.5,-21.5,2.5,1.5,'#d8603a');o.R(1,-21,1.5,5,'#d8603a');
    for(const [x,y] of [[-7,-8],[3,-6],[-4,-12]]){o.E(x,y,.9,.6,'#f4b8c8')}stern(o,5,-20,FUNKE)}}),-7);

/* ---------- Einzelstücke ---------- */
const BAUMHAUS=bau({breite:14,hoehe:36,mass:{b:64,h:72,fuss:8},lichter:[[-4,-24,6,'255,214,170'],[6,-34,5,'255,214,170']],geruestX:[-10,9],
  grund(o){o.R(-2,-6,4,6,'#6e4a2e');o.R(-6,-1,12,1,'#5a3a24');o.D(0,-8,4,LAUB[1])},
  koerper(o,u,licht){o.R(-3,-38,6,38,'#8a6a52');o.R(-3,-38,1.5,38,'#a88a6a');o.R(1.5,-38,1.5,38,'#6a4a38');for(const x of [-7,4])o.L(x<0?-2:2,-1,x,0,'#6a4a38',1.5);
    o.R(-12,-20,24,1.5,H.plank);o.R(-12,-20,24,.5,H.plankL);mauer(o,-10,-28,9,8,{m:'#c8b890',d:'#a8986e',l:'#e0d4b0',ll:'#f0e8d0'});rundfenster(o,-5.5,-24,1.8,licht,{glas:'#ffe0b0'});
    o.R(1,-36,10,1.5,H.plank);mauer(o,3,-42,7,6,{m:'#c8b890',d:'#a8986e',l:'#e0d4b0',ll:'#f0e8d0'});fenster(o,5,-41,3,3,licht,{glas:'#ffe0b0'});
    for(let y=-19;y<-2;y+=2)o.R(3,y,3,.5,H.plankD);o.R(3,-19,.5,17,H.postD);o.R(5.5,-19,.5,17,H.postD)},
  dach(o){for(const [x,y,r] of [[0,-46,10],[-9,-40,6],[9,-44,7],[-3,-52,7]]){o.D(x,y,r,'#3c7a3a');o.D(x-r*.3,y-r*.3,r*.6,'#5aa04a')}
    kegel(o,-5.5,-28,6,5,ROSA);kegel(o,6.5,-42,5,4,ROSA);for(const [x,y] of [[-12,-30],[12,-38],[0,-56]])stern(o,x,y,FUNKE);
    for(const x of [-10,-4,8])o.L(x,-20,x,-17,'#3a3430',.25),o.D(x,-16.5,.8,'#fff0a0')}});
const RUNENMUEHLE=mitWasser('Wassermühle',bau({breite:22,hoehe:28,mass:{b:64,h:64,fuss:8},lichter:[[2,-9,8,'150,200,255'],[19,-9,6,'150,200,255']],
  koerper(o,u,licht,stufe){sockel(o,-16,-2,32,2);mauer(o,-15,-14,30,12,BURGSTEIN);bogentuer(o,-11,-11,6,9);fenster(o,-2,-12,6,5,licht,{glas:'#c8e0ff'});
    if(stufe>=2){o.D(19,-9,7,'#3a3440');o.D(19,-9,6,'#4f92b8');for(let k=0;k<8;k++){const a=k*.785;o.L(19,-9,19+Math.cos(a)*7,-9+Math.sin(a)*7,'#5a5468',.7)}
      if(licht)for(let k=0;k<8;k++){const a=k*.785+.39;o.P(19+Math.cos(a)*5,-9+Math.sin(a)*5,'#9ad0ff')}o.D(19,-9,1.5,licht?'#c8e8ff':'#5a5468')}},
  dach(o){for(let i=0;i<14;i++){const w=17-i*1.1;o.R(-w,-14-i*.8,w*2,.8,i%2?SCHIEFER.roof:SCHIEFER.roofD);o.R(-w,-14-i*.8,1,.8,SCHIEFER.roofL)}
    for(let x=-12;x<12;x+=4){o.R(x,-16-((x+12)%8)/2,.5,1.5,'#9ad0ff');o.P(x+.5,-15.5-((x+12)%8)/2,'#9ad0ff')}}}));
const SEESCHLOESSCHEN=amSee(bau({breite:16,hoehe:26,mass:{b:64,h:60,fuss:8},lichter:[[-10,-16,5],[10,-16,5],[0,-12,5]],
  koerper(o,u,licht){o.E(0,-1,17,3,'#7a8590');sockel(o,-15,-3,30,2);mauer(o,-7,-18,14,15,BURGSTEIN);zinnen(o,-7,-18,14,BURGSTEIN);
    for(const x of [-14,8]){mauer(o,x,-24,6,21,BURGSTEIN);fenster(o,x+1.5,-19,3,4,licht)}bogentuer(o,-2,-10,4,7);fenster(o,-1.5,-16,3,4,licht)},
  dach(o){kegel(o,-11,-24,4,9,SCHIEFER);kegel(o,11,-24,4,9,SCHIEFER);fahne(o,-11,-33,ROT,2.5);fahne(o,11,-33,'#3a9ad0',2.5);o.R(-16,-1.5,32,.5,'#d8f0fb')}}));
const PIRATENWRACK=bau({breite:16,hoehe:26,mass:{b:64,h:60,fuss:8},lichter:[[2,-9,6,'255,200,120']],
  grund(o,u){u.E(0,-2,16,4,'#c4ab70');u.E(0,-2.4,15,3.4,'#4f92b8');u.E(1,-2.8,11,2,'#2f6f93');o.R(-6,-4,12,1.5,'#4a3a2c')},
  koerper(o,u,licht,stufe){u.E(0,-2,16,4,'#c4ab70');u.E(0,-2.4,15,3.4,'#4f92b8');u.E(1,-2.8,11,2,'#2f6f93');
    for(let i=0;i<12;i++){const y=-3-i*.8,w=14-Math.abs(i-4)*.9,dx=i*.6;o.R(-w+dx-2,y,w*2-4,.8,i%3?'#5a4232':'#4a3426');if(i%3===0)o.R(-w+dx-2,y,w*2-4,.3,'#7a5a42')}
    o.R(-14,-4,28,1,'#d8f0fb');fenster(o,0,-9,3,2.5,licht,{glas:'#f2b060'});rundfenster(o,-6,-8,1.2,false)},
  dach(o){o.L(2,-12,4,-34,'#4a3426',1);o.L(-6,-28,12,-30,'#4a3426',.6);for(let y=-28;y<-16;y+=.5){const t=(y+28)/12,w=6+t*2;o.R(4-w*.5+t*2,y,w,.5,(y*2)%5<1?'#d8ccb0':'#e8dcc0')}
    o.R(7,-22,1.5,3,'#4f92b8');o.R(4,-36,3,2,'#2a2628');o.P(5,-35.5,'#f0f0f0');o.D(-12,-5,1.5,'#7a5a3a');o.R(-13,-6.5,2,.5,GOLD)}});

const B={
  'Baumhaus der Elfen':BAUMHAUS,'Pilzhaus':PILZHAUS,'Mondbrunnen':MONDBRUNNEN,'Feenturm':FEENTURM,'Rosenlaube':ROSENLAUBE,'Zauberwerkstatt':ZAUBERWERKSTATT,
  'Elfentor':ELFENTOR,'Turm im Efeu':EFEUTURM,'Lichterlaube':LICHTERLAUBE,'Turm der Hexe':HEXENTURM,'Moorsteg':MOORSTEG,'Kräuterhütte':KRAEUTERHUETTE,
  'Inselturm':INSELTURM,'Leuchtturm der Feen':FEENLEUCHTTURM,'Schatzhöhle':SCHATZHOEHLE,'Trollbrücke':TROLLBRUECKE,'Nixenhaus':NIXENHAUS,
  'Mühle mit Runenrad':RUNENMUEHLE,'Steg der Wassergeister':GEISTERSTEG,'Elfenpavillon':ELFENPAVILLON,'Mondsteg':MONDSTEG,'Seeschlösschen':SEESCHLOESSCHEN,
  'Sternwarte am Wasser':STERNWARTE_WASSER,'Drachenhort':DRACHENHORT,'Zwergenstollen':ZWERGENSTOLLEN,'Leuchtturm der Magier':MAGIERLEUCHTTURM,
  'Muschelpalast':MUSCHELPALAST,'Piratenwrack':PIRATENWRACK,'Felsen der Meerjungfrau':FELSEN_MEERJUNGFRAU,'Zwergenhalle':ZWERGENHALLE,
  'Kristallhöhle':KRISTALLHOEHLE,'Sternwarte der Magier':STERNWARTE_MAGIER
};
export const FANTASY_BAUWERKE2=B;
