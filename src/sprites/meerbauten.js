/* Bauwerke des Meeres (Paket 14): Pfahlhäuser, Stege, Hütten aus Treibholz, Leuchttürme, Wracks, eine Werft, eine Kapelle,
   Felsen mit Vögeln und Dinge im Riff. Häuser wachsen mit Gerüst wie in der Standardwelt (bau aus fantasybauten.js),
   Stege, Felsen und Wracks ohne Gerüst: zuerst Pfähle oder Steine, dann halb, dann ganz, fertig mit Licht und Kleinigkeiten.
   Was im Wasser steht, bringt sein Wasser mit, türkis wie das flache Meer. */
import {SCHATTEN,O,STEIN as S} from './farben.js';
import {bau,kegel,fenster,rundfenster,kuppel,RIED,SCHIEFER,GOLD} from './fantasybauten.js';
import {steinhaufen,stapel,boecke} from './bauwerke.js';
import {istTrocken} from './pinsel.js';
import {kuppel as lichtkuppel} from './neustil.js';   // 28g: Felsen mit Licht

const MW={rand:'#d8c48e',m:'#3a90b0',d:'#2a7898',l:'#7ac8dc',ll:'#e0f6fc'};
const TREIB={m:'#a89a88',d:'#7a6e60',l:'#c8bca8'};
const BLAU={m:'#5a8ab0',d:'#3e6a90',l:'#7aaad0'};
const WEISS={m:'#e8e4dc',d:'#c0bab0',l:'#f8f6f0'};
const ROTHOLZ={m:'#b0483a',d:'#86342a',l:'#cc6a58'};
const PFAHL='#6a4a30',PFAHLD='#4a3220',BRETT='#b08a5a',BRETTD='#86663e',BRETTL='#d0aa78';
const ROTDACH={roof:'#b04a3a',roofD:'#86342a',roofL:'#d06a52'};
const BLAUDACH={roof:'#3e6a98',roofD:'#2a4a70',roofL:'#5a8ac0'};
const ROSADACH={roof:'#d88a8a',roofD:'#b06a6a',roofL:'#f0aaa8'};
const KREIDE={m:'#e4e0d6',d:'#b8b2a4',l:'#f4f2ea',ll:'#ffffff'};
const FELSG={m:'#8a857c',d:'#66625a',l:'#a8a398',ll:'#c4bfb2'};
const LICHT_GELB=[0,0,0,'255,214,140'];

const schatten=(u,b)=>u.E(1,0,b+3,3.5,SCHATTEN);
function schneide(o,y){const c=o.flaeche;c.clearRect(0,0,c.canvas.width,o.fy+Math.round(y*2*(o.k??1)))}
/* Flaches türkises Wasser unter dem Bauwerk */
/* Seit Paket 21: Steht ein Bauwerk, das sein Wasser mitbringt, auf trockenem Land, zeichnet es statt des Wassers nur dunkleren Sand.
   Die Karte setzt das über info.trocken, zeichner.js schaltet es um das Zeichnen herum ein. */
export const BRINGT_WASSER=new Set(['Pfahlhaus','Holzsteg ins Meer','Bootssteg mit Kahn','Hafenmauer','Haus auf Stelzen','Lagunenhaus','Floßhaus','Segelboot am Steg','Wellenbrecher','Hängebrücke zur Insel','Leuchtboje','Wrack im Riff','Korallenbogen']);
const nasserSand=(u,rx,ry,y)=>{u.E(0,y,rx+1,ry+.8,'rgba(120,96,52,.28)');u.E(.5,y-.2,rx*.7,ry*.6,'rgba(120,96,52,.18)')};
function wasser(u,rx,ry=3.2,y=-1){if(istTrocken()){nasserSand(u,rx,ry,y);return}u.E(0,y,rx+1,ry+.8,MW.rand);u.E(0,y-.2,rx,ry,MW.m);u.E(1,y-.4,rx*.6,ry*.5,MW.d);u.R(-rx*.7,y-1,3,.5,MW.l);u.R(rx*.3,y+.6,3,.5,MW.l);u.R(-rx*.2,y+1.2,2,.5,MW.ll)}
function pfaehle(o,xs,y0,y1=0){for(const x of xs){o.R(x,y0,1.2,y1-y0,PFAHL);o.R(x,y0,.4,y1-y0,'#8a6a48');o.R(x-.2,y1-.6,1.6,.6,'#3a5a6a')}}
function planken(o,x,y,w,h=1.5){o.R(x,y,w,h,BRETT);for(let i=x+2;i<x+w;i+=2.5)o.R(i,y,.4,h,BRETTD);o.R(x,y,w,.4,BRETTL);o.R(x,y+h-.4,w,.4,BRETTD)}
function holzwand(o,x,y,w,h,P){o.R(x,y,w,h,P.m);for(let yy=y+1.5;yy<y+h;yy+=1.5)o.R(x,yy,w,.4,P.d);o.R(x,y,w,.5,P.l);o.R(x,y,.5,h,P.l);o.R(x+w-.5,y,.5,h,P.d)}
function leiter(o,x,y0,y1){o.R(x,y0,.4,y1-y0,PFAHLD);o.R(x+2,y0,.4,y1-y0,PFAHLD);for(let y=y0+1;y<y1;y+=1.6)o.R(x,y,2.4,.4,PFAHL)}
function netz(o,x,y,w,h){for(let i=0;i<=w;i+=1.5)o.L(x+i,y,x+i+.6,y+h,'#5a6a6a',.2);for(let j=0;j<=h;j+=1.5)o.R(x,y+j,w,.2,'#5a6a6a');o.D(x+w*.3,y+h*.6,.6,'#e8603a');o.D(x+w*.8,y+h*.3,.6,'#f0e0c8')}
function laterne(o,x,y,licht){o.R(x-.25,y-3,.5,3,'#3a2c26');o.R(x-1,y-5,2,2,'#3a2c26');o.R(x-.6,y-4.6,1.2,1.2,licht?'#ffe08a':'#4a4440');o.R(x-1.2,y-5.4,2.4,.5,'#2a2220')}
function muschel(o,x,y,f='#f0c8b0'){o.E(x,y,1,.7,f);o.P(x-.3,y-.3,'#fff4ec')}
function moewe(o,x,y){o.L(x-1.5,y,x,y+.6,'#f4f4f0',.4);o.L(x,y+.6,x+1.5,y,'#f4f4f0',.4);o.P(x,y+.6,'#8a8a8a')}
function koralle(o,x,y,f,h=3){o.L(x,y,x,y-h,f,.6);o.L(x,y-h*.5,x-1.2,y-h*.9,f,.5);o.L(x,y-h*.4,x+1.2,y-h*.8,f,.5);o.P(x,y-h-.3,'#fff0f4')}
function rettungsring(o,x,y){o.D(x,y,1.6,'#e84a3a');o.D(x,y,.8,'rgba(0,0,0,0)');o.P(x-1.4,y,'#f8f4f0');o.P(x+1.4,y,'#f8f4f0');o.P(x,y-1.4,'#f8f4f0');o.P(x,y+1.4,'#f8f4f0');o.D(x,y,.7,BRETTD)}

/* Bauplan ohne Gerüst (Stege, Felsen, Wracks): grund in Stufe 0, koerper halb, ganz, mit zier */
function meerbau({breite,hoehe,mass={b:64,h:56,fuss:8},lichter,licht,rauch,bett,grund,koerper,zier}){
  return {breite,lichter,licht,rauch,mass,stufen:[
    (o,u)=>{schatten(u,breite*.6);bett?.(u);if(grund)grund(o,u);else{steinhaufen(o,-breite*.5,-1);stapel(o,breite*.2,-2)}},
    (o,u)=>{schatten(u,breite);bett?.(u);koerper(o,u,1);schneide(o,-Math.round(hoehe*.5))},
    (o,u)=>{schatten(u,breite);bett?.(u);koerper(o,u,2)},
    (o,u)=>{schatten(u,breite);bett?.(u);koerper(o,u,3);zier?.(o,u)}
  ]};
}

/* ---------- Häuser mit Gerüst ---------- */
const STRANDHUETTE=bau({breite:14,hoehe:13,lichter:[[5,-8,5]],
  grund(o,u){planken(o,-14,-2,28,2);stapel(o,2,-4)},
  koerper(o,u,licht){planken(o,-14,-2,28,2);holzwand(o,-12,-14,24,12,BLAU);for(let x=-12;x<12;x+=3)o.R(x,-14,.4,12,BLAU.d);
    o.R(-8,-11,5,9,'#f4efe4');o.R(-7.5,-10.5,4,8.5,'#3e6a90');o.P(-4.5,-6.5,GOLD);fenster(o,3,-11,5,5,licht)},
  dach(o){kegel(o,0,-14,16,8,RIED);o.R(-16,-14.5,32,1,'#8e6c32');
    /* Sonnenschirm und Handtuch */
    o.L(15,0,15,-9,'#e8e0d0',.3);kuppel(o,15,-9,4,2,'#e8603a');o.R(12,-9.5,1.5,.5,'#f8f0e0');o.R(16.5,-9.5,1.5,.5,'#f8f0e0');o.R(-19,-1,5,1.5,'#f0c040');o.R(-19,-1,5,.5,'#e86a3a')}});
const PFAHLHAUS=bau({breite:13,hoehe:18,lichter:[[4,-14,5]],
  grund(o,u){wasser(u,15);pfaehle(o,[-11,-4,3,10],-6);planken(o,-13,-7,26,1.5)},
  koerper(o,u,licht){wasser(u,15);pfaehle(o,[-11,-4,3,10],-6);planken(o,-13,-7,26,1.5);leiter(o,-15,-7,0);
    holzwand(o,-11,-19,22,12,TREIB);o.R(-6,-16,4,9,PFAHLD);o.R(-5.5,-15.5,3,8.5,'#6a4a30');fenster(o,2,-16,5,4,licht)},
  dach(o){kegel(o,0,-19,15,9,RIED);o.R(-15,-19.5,30,1,'#8e6c32');laterne(o,12,-9,true);netz(o,-12,-6,5,4)}});
const NETZSCHUPPEN=bau({breite:16,hoehe:12,
  koerper(o,u,licht){holzwand(o,-15,-13,30,11,{m:'#5a4a3e',d:'#3e322a',l:'#7a6a5a'});o.R(-15,-2,30,2,S.m);
    o.R(-4,-11,8,9,'#2e2620');o.R(-3.6,-10.6,3.4,8.6,'#5a4a3e');o.R(.2,-10.6,3.4,8.6,'#5a4a3e');netz(o,-14,-11,8,7);netz(o,7,-11,7,6)},
  dach(o){kegel(o,0,-13,17,7,SCHIEFER);for(const [x,f] of [[-10,'#e8603a'],[-7,'#f0e0c8'],[9,'#e8603a']])o.D(x,-1,1,f);o.L(13,-1,18,-1.5,'#c8b890',.3)}});
const HUETTE_TREIBHOLZ=bau({breite:13,hoehe:12,lichter:[[3,-7,4]],
  koerper(o,u,licht){o.R(-12,-2,24,2,TREIB.d);for(let i=0;i<8;i++){const x=-12+i*3,h=10+((i*7)%4);o.R(x,-2-h,3,h,i%2?TREIB.m:TREIB.l);o.R(x,-2-h,.4,h,TREIB.d);o.P(x+1.5,-2-h+3,TREIB.d)}
    o.R(-7,-10,5,8,'#3a3028');fenster(o,2,-10,4,4,licht,{rahmen:'#6a5e52'});for(const [x,y] of [[-10,-6],[8,-5],[10,-9]])muschel(o,x,y)},
  dach(o){for(let i=0;i<9;i++){const x=-14+i*3.4;o.R(x,-15-(i%3)*.5+i*.3,4,1.6,i%2?TREIB.l:TREIB.m);o.R(x,-15-(i%3)*.5+i*.3,4,.4,TREIB.d)}
    o.L(-13,-16,13,-12.5,TREIB.d,.4);o.L(12,-1,15,-6,TREIB.m,.6);o.D(15,-6.5,.8,'#e8603a')}});
const FISCHRAEUCHEREI=bau({breite:13,hoehe:12,rauch:[8,-30],lichter:[[-5,-7,4,'255,170,90']],
  koerper(o,u,licht){o.R(-12,-2,24,2,S.m);holzwand(o,-11,-13,22,11,ROTHOLZ);o.R(-2,-11,5,9,'#3a2018');fenster(o,-8,-10,4,4,licht,{glas:'#f4a858'});
    for(let i=0;i<4;i++){const x=5+i*1.6;o.L(x,-11,x,-9,'#5a4a3a',.2);o.E(x,-7.5,.6,1.6,'#d8a050');o.P(x,-8.6,'#a87030')}},
  dach(o){kegel(o,0,-13,14,8,SCHIEFER);o.R(6,-22,4,7,'#8a5a4a');o.R(6,-22,4,.6,'#a87060');o.R(5.5,-22.5,5,.8,'#5a3a30')}});
const HAUS_STELZEN=bau({breite:12,hoehe:24,lichter:[[0,-15,5],[3,-23,4]],
  grund(o,u){wasser(u,14);pfaehle(o,[-10,-2,6,10],-8);planken(o,-12,-9,24,1.5)},
  koerper(o,u,licht){wasser(u,14);pfaehle(o,[-10,-2,6,10],-8);planken(o,-12,-9,24,1.5);leiter(o,12,-9,0);
    holzwand(o,-10,-20,20,11,ROTHOLZ);holzwand(o,-8,-28,16,8,ROTHOLZ);o.R(-10,-20.5,20,1,WEISS.m);
    fenster(o,-7,-17,4,5,licht);fenster(o,2,-17,4,5,licht);fenster(o,1,-26,4,4,licht);o.R(-4,-16,2,7,'#5a2a20')},
  dach(o){kegel(o,0,-28,11,7,BLAUDACH);rettungsring(o,-7,-11);o.L(-12,-9,-14,-3,'#c8b890',.3)}});
const LAGUNENHAUS=bau({breite:12,hoehe:16,lichter:[[0,-12,5]],
  grund(o,u){wasser(u,14);pfaehle(o,[-8,-2,4,8],-5);planken(o,-11,-6,22,1.5)},
  koerper(o,u,licht){wasser(u,14);pfaehle(o,[-8,-2,4,8],-5);planken(o,-11,-6,22,1.5);
    holzwand(o,-8,-16,16,10,{m:'#d8c49a',d:'#b0a078',l:'#ece0c0'});rundfenster(o,-3,-12,2,licht);o.R(2,-14,4,8,'#6a5034');planken(o,-13,-3,5,1)},
  dach(o){kegel(o,0,-16,12,11,RIED);o.P(0,-27.5,'#e8603a');for(const [x,f] of [[-10,'#e8603a'],[10,'#f0c040']])o.D(x,-17,.8,f)}});
const INSELHAUS=bau({breite:13,hoehe:13,lichter:[[-4,-8,4],[5,-8,4]],
  koerper(o,u,licht){o.R(-12,-2,24,2,'#e0cc98');holzwand(o,-11,-14,22,12,WEISS);
    rundfenster(o,-5,-9,2,licht,{rahmen:'#3e6a90'});rundfenster(o,5,-9,2,licht,{rahmen:'#3e6a90'});o.R(-1.5,-10,3,8,'#3e6a90');o.R(-1.5,-10,3,.5,'#5a8ab0')},
  dach(o){kegel(o,0,-14,14,7,BLAUDACH);/* kleine Palme daneben */o.L(14,0,15,-10,'#8a6a44',.8);for(let i=0;i<5;i++){const a=-1.6+i*.8;o.L(15,-10,15+Math.sin(a)*5,-10-Math.cos(a)*2.5+1,'#4a8a3a',.6)}}});
const TAUCHERHUETTE=bau({breite:12,hoehe:11,lichter:[[3,-7,4]],
  koerper(o,u,licht){planken(o,-12,-2,24,2);holzwand(o,-10,-12,20,10,{m:'#e8d04a',d:'#c0a830',l:'#f8e478'});o.R(-7,-10,4,8,'#3a3028');fenster(o,2,-10,5,4,licht)},
  dach(o){kegel(o,0,-12,12,6,BLAUDACH);/* Taucherhelm aus Messing, Flossen */o.D(14,-3,2.4,'#d8a840');o.D(14,-3,1.4,'#5a8ab0');o.P(13.4,-3.6,'#e0f4ff');o.R(12,-1,4,1,'#9a7428');
    o.R(-17,-1,3,1,'#3a8a5a');o.R(-15.5,-1.5,3,1,'#3a8a5a')}});
const KAPELLE_MEER=bau({breite:11,hoehe:16,lichter:[[0,-10,5]],
  koerper(o,u,licht){o.R(-10,-2,20,2,S.m);holzwand(o,-9,-16,18,14,WEISS);o.R(-9,-16,18,14,'rgba(0,0,0,0)');
    o.R(-2,-10,4,8,'#3e6a90');kuppel(o,0,-10,2,1.5,'#3e6a90');fenster(o,-6.5,-13,2,4,licht);fenster(o,4.5,-13,2,4,licht)},
  dach(o){kegel(o,0,-16,12,7,BLAUDACH);o.R(-2,-29,4,6,WEISS.m);o.R(-1,-28,2,2,'#2a2a3a');o.D(0,-26.6,.7,'#d8a840');kegel(o,0,-29,3,4,BLAUDACH);o.R(-.25,-36,.5,3,'#d8a840');o.R(-1,-35,2,.4,'#d8a840')}});
const MUSCHELTURM=bau({breite:9,hoehe:26,lichter:[[0,-20,4],[0,-12,4]],
  koerper(o,u,licht){o.R(-9,-2,18,2,'#e0cc98');o.R(-7,-28,14,26,'#e8d8c8');o.R(-7,-28,1,26,'#f8ece0');o.R(6,-28,1,26,'#c8b4a0');
    for(let i=0;i<14;i++){const x=-6+((i*5)%12),y=-26+((i*7)%22);muschel(o,x,y,i%3?'#f0b8a0':'#e8d0f0')}
    fenster(o,-1.5,-22,3,4,licht);fenster(o,-1.5,-14,3,4,licht);o.R(-2,-7,4,5,'#6a4a3a');kuppel(o,0,-7,2,1.4,'#6a4a3a')},
  dach(o){kegel(o,0,-28,9,10,ROSADACH);o.D(0,-38.5,1,'#f8e8f0')}});
const WERFT=bau({breite:18,hoehe:14,
  grund(o,u){planken(o,-18,-2,36,2);stapel(o,-6,-4);stapel(o,8,-4)},
  koerper(o,u,licht,stufe){planken(o,-18,-2,36,2);for(const x of [-17,16])o.R(x,-18,1.4,16,PFAHL);o.R(-17,-18,34,1,PFAHLD);
    /* Boot auf dem Helling: erst Spanten, dann Planken */
    for(let i=0;i<7;i++){const x=-10+i*3.2;o.L(x,-3,x-.5,-9,BRETTD,.5)}
    if(stufe>=2){for(let y=-8;y<-3;y+=1.2){const w=11-Math.abs(y+5.5)*1.2;o.R(-w,y,w*2,1,y<-6?ROTHOLZ.m:BRETT);o.R(-w,y,w*2,.3,BRETTD)}}
    o.L(-14,-2,-12,-4,PFAHLD,.6);o.L(14,-2,12,-4,PFAHLD,.6)},
  dach(o){o.R(-19,-20,38,2,'#5a4a3e');o.R(-19,-20,38,.5,'#7a6a5a');o.R(-.25,-17,.5,9,PFAHLD);o.R(10,-9,3,2,'#c8b890');o.P(12,-10,'#e8603a')}});

/* ---------- Ohne Gerüst ---------- */
const HOLZSTEG=meerbau({breite:16,hoehe:6,bett:u=>wasser(u,18,3.6,-2),
  grund:o=>{pfaehle(o,[-12,-4,4,12],-3,-.5)},
  koerper(o,u,stufe){pfaehle(o,[-12,-4,4,12],-4,-.5);planken(o,-16,-5,stufe===1?18:32,1.6);for(const x of [-12,-4,4,12])o.R(x,-7,1,2,PFAHL)},
  zier:o=>{laterne(o,14,-5,true);o.R(-9,-7,2,2,'#7a6a5a');o.L(-14,-5,-15,-1,'#c8b890',.3)},
  lichter:[[14,-9.5,4]]});
const BOOTSSTEG=meerbau({breite:16,hoehe:8,bett:u=>wasser(u,18,3.8,-2),
  grund:o=>{pfaehle(o,[-10,-2,6],-3,-.5)},
  koerper(o,u,stufe){pfaehle(o,[-10,-2,6],-4,-.5);planken(o,-14,-5,stufe===1?14:24,1.6);
    if(stufe>=2){const t=istTrocken()?2.6:0;if(t)boecke(o,[3,9],0,2.2);o.E(6,-1.6-t,6,1.6,'#6a4a30');o.E(6,-2.2-t,5.4,1,'#9a7048');o.R(1,-2.6-t,10,.5,'#c89a68');o.R(5.5,-2.6-t,1,.8,'#6a4a30')}},
  zier:o=>{o.L(3,-2.5,-1,-5,'#c89a68',.4);o.L(9,-2.5,13,-4,'#c89a68',.4);o.L(1,-2,-2,-4.5,'#c8b890',.2);laterne(o,-13,-5,true)},
  lichter:[[-13,-9.5,4]]});
const SEGELBOOT=meerbau({breite:16,hoehe:26,bett:u=>wasser(u,18,3.8,-2),
  grund:o=>{pfaehle(o,[-13,-6],-3,-.5);planken(o,-15,-4,10,1.4)},
  koerper(o,u,stufe){pfaehle(o,[-13,-6],-4,-.5);planken(o,-15,-5,12,1.6);
    const t=istTrocken()?2.6:0;if(t)boecke(o,[2,10],0,2.2);   // Paket 21e: an Land auf Böcken, Segel gerefft
    o.E(6,-2-t,8,1.8,WEISS.m);o.E(6,-1.4-t,8,1,BLAU.m);o.R(-1,-3.2-t,14,.6,WEISS.d);o.R(5.5,-26,.8,24-t,PFAHLD);
    if(t){o.R(4.5,-8-t,3,2,'#e8e2d4');o.R(4.5,-8-t,3,.5,'#f4f0e4')}else{
    for(let y=-24;y<-4;y+=.5){const w=(y+24)*.45;o.R(6.5,y,w,.5,'#f4f0e4')}o.R(6.5,-5,9,.5,'#c8c0b0');
    for(let y=-20;y<-5;y+=.5){const w=(y+20)*.25;o.R(5.5-w,y,w,.5,'#e8e2d4')}}},
  zier:o=>{o.R(6.3,-28,2.4,1.4,'#e8603a');o.L(6,-26,-6,-5,'#8a8a80',.2);rettungsring(o,-10,-8)}});
const LEUCHTFEUER=meerbau({breite:10,hoehe:22,licht:[0,-21,7,'255,220,140'],
  grund:o=>{o.R(-9,-3,18,3,S.m);o.R(-9,-3,18,.5,S.l);steinhaufen(o,4,-4)},
  koerper(o,u,stufe){o.R(-9,-3,18,3,S.m);o.R(-9,-3,18,.5,S.l);for(let x=-8;x<9;x+=3)o.R(x,-2.5,.5,2.5,S.d);
    o.R(-4,-18,8,15,WEISS.m);for(let y=-15;y>-19;y-=6)o.R(-4,y,8,3,ROTHOLZ.m);o.R(-4,-18,.6,15,WEISS.l);o.R(3.4,-18,.6,15,WEISS.d);o.R(-1,-7,2,4,'#3e6a90')},
  zier:o=>{o.R(-3,-22,6,4,'#2a2a2a');o.R(-2.4,-21.5,4.8,3,'#ffe08a');o.P(-1.6,-21,'#ffffff');kuppel(o,0,-22,3.4,2,ROTHOLZ.d);o.R(-.25,-25,.5,1.6,'#2a2a2a');
    for(const x of [-7,7])o.R(x,-5,1.2,2,'#4a4a4a')}});
const HAFENMAUER=meerbau({breite:18,hoehe:10,bett:u=>{if(istTrocken()){nasserSand(u,18,2.4,1);return}u.E(0,1,19,3,MW.rand);u.E(0,1.2,18,2.4,MW.m);u.R(-12,1.5,4,.5,MW.l)},
  koerper(o,u,stufe){for(let r=0;r<4;r++)for(let i=0;i<7;i++){const x=-18+i*5.2+(r%2)*2.6,y=-2-r*2.4;if(x>17)continue;o.R(x,y,5,2.4,r%2?FELSG.m:FELSG.l);o.R(x,y,5,.4,FELSG.ll);o.R(x+4.6,y,.4,2.4,FELSG.d)}
    o.R(-18,-11,36,1.6,FELSG.d);o.R(-18,-11,36,.5,FELSG.ll)},
  zier:o=>{for(const x of [-12,0,12]){o.R(x-1,-14,2,3,'#3a3a3a');o.R(x-1.4,-14.6,2.8,.8,'#2a2a2a')}o.D(-6,-5,1,'#6a6a6a');o.D(-6,-5,.5,FELSG.m);o.L(-12,-12,-14,-6,'#c8b890',.3);moewe(o,6,-16)}});
const WELLENBRECHER=meerbau({breite:16,hoehe:8,bett:u=>wasser(u,18,3.6,-1.5),
  grund:o=>{for(const x of [-10,0,10])o.E(x,-1.5,3,1.6,FELSG.m)},
  koerper(o,u,stufe){for(let i=0;i<9;i++){const x=-14+i*3.5,y=-2-(i%2)*1.5-(stufe>=2&&i%3===1?2.5:0);o.E(x,y,2.8,2,FELSG.m);o.E(x-.6,y-.6,1.8,1.1,FELSG.l);o.P(x-1,y-1.2,FELSG.ll)}},
  zier:o=>{for(const x of [-12,-3,9]){o.R(x,-3,3,.6,MW.ll);o.P(x+1,-4,MW.ll)}moewe(o,-2,-10)}});
const HAENGEBRUECKE=meerbau({breite:18,hoehe:10,bett:u=>wasser(u,16,3.4,-1.5),
  grund:o=>{pfaehle(o,[-17,15],-7,0)},
  koerper(o,u,stufe){pfaehle(o,[-17,-14,13,16],-10,0);
    for(let i=0;i<14;i++){const x=-14+i*2.1,y=-6+Math.sin(i/13*Math.PI)*2.2;if(stufe===1&&i>6)break;o.R(x,y,1.8,.9,i%2?BRETT:BRETTL);o.R(x,y+.6,1.8,.3,BRETTD)}
    o.L(-14,-10,0,-6,'#c8b890',.3);o.L(0,-6,14,-10,'#c8b890',.3)},
  zier:o=>{o.R(-18,-1,5,1,'#e0cc98');o.R(13,-1,5,1,'#e0cc98');laterne(o,-17,-10,true);laterne(o,16,-10,true)},
  lichter:[[-17,-14.5,3],[16,-14.5,3]]});
const LEUCHTBOJE=meerbau({breite:8,hoehe:14,bett:u=>wasser(u,9,2.8,-1.5),licht:[0,-14,6,'255,120,90'],
  grund:o=>{o.E(0,-1.6,4,1.4,'#4a4a4a');o.L(0,-1.6,-4,-.5,'#6a6a6a',.3)},
  koerper(o,u,stufe){o.E(0,-2,4.5,1.8,ROTHOLZ.m);o.E(0,-2.6,4,1,ROTHOLZ.l);o.R(-2.5,-11,5,9,ROTHOLZ.m);o.R(-2.5,-8,5,2,WEISS.m);o.R(-2.5,-11,.6,9,ROTHOLZ.l);o.R(-3,-11.6,6,.8,'#2a2a2a')},
  zier:o=>{o.R(-1.2,-14,2.4,2.4,'#2a2a2a');o.R(-.8,-13.6,1.6,1.6,'#ff8a6a');o.P(-.4,-13.4,'#fff');o.R(-1.4,-14.4,2.8,.5,'#2a2a2a');o.R(-5,-1.4,10,.5,MW.ll)}});
const FLOSSHAUS=meerbau({breite:15,hoehe:14,bett:u=>wasser(u,17,3.6,-1.5),lichter:[[3,-8,4]],
  grund:o=>{for(let i=0;i<9;i++)o.R(-14+i*3.2,-3,3,2,i%2?'#9a7048':'#b08a5a')},
  koerper(o,u,stufe){for(let i=0;i<9;i++){o.R(-14+i*3.2,-3,3,2,i%2?'#9a7048':'#b08a5a');o.R(-14+i*3.2,-3,3,.4,BRETTL)}
    holzwand(o,-8,-13,14,10,TREIB);o.R(-5,-11,4,8,'#3a3028');fenster(o,1,-11,4,4,stufe===3);kegel(o,-1,-13,9,5,RIED)},
  zier:o=>{o.R(10,-12,.6,10,PFAHLD);o.R(10.6,-12,4,2.4,'#e8603a');o.L(12,-3,15,-1,'#c8b890',.3);o.R(-13,-4,2,1,'#e0d0b0')}});
const AUSGUCK=meerbau({breite:10,hoehe:26,
  grund:o=>{pfaehle(o,[-7,6],-4,0);o.R(-8,-1,16,1,'#e0cc98')},
  koerper(o,u,stufe){for(const [x,s] of [[-7,1],[6,-1]]){o.L(x,0,x+s*3,-18,PFAHL,.7)}o.L(-6,-6,5,-12,PFAHLD,.3);o.L(5,-6,-6,-12,PFAHLD,.3);leiter(o,-1,-18,0);
    planken(o,-7,-19,14,1.5);o.R(-7,-23,14,4,WEISS.m);for(let x=-7;x<7;x+=2)o.R(x,-23,.4,4,WEISS.d)},
  zier:o=>{o.R(-8,-30,16,1.4,ROTHOLZ.m);o.R(-7,-29,.6,6,PFAHLD);o.R(6.4,-29,.6,6,PFAHLD);o.R(8,-33,.5,4,PFAHLD);o.R(8.5,-33,3,1.6,'#e8603a');rettungsring(o,0,-21)}});
const GEZEITENBECKEN=meerbau({breite:12,hoehe:6,
  grund:o=>{for(let i=0;i<6;i++){const a=i*1.05;o.E(Math.cos(a)*9,-2+Math.sin(a)*2.4,1.8,1.2,FELSG.m)}},
  koerper(o,u,stufe){u.E(0,-2,9,2.6,MW.m);u.E(1,-2.3,6,1.4,MW.d);for(let i=0;i<12;i++){const a=i*.52;const x=Math.cos(a)*10,y=-2+Math.sin(a)*3;o.E(x,y,2,1.4,FELSG.m);o.E(x-.4,y-.4,1.2,.7,FELSG.l)}},
  zier:o=>{for(let a=0;a<5;a++){const t=-Math.PI/2+a*1.257;o.L(-3,-2.4,-3+Math.cos(t)*1.6,-2.4+Math.sin(t)*1,'#e86a4a',.5)}o.D(3,-2,.9,'#a868c8');o.P(3,-2.6,'#e8b8f0');o.L(1,-1.6,2,-3,'#6a8a3a',.3)}});
const WRACK_RIFF=meerbau({breite:16,hoehe:14,bett:u=>wasser(u,18,3.8,-2),
  grund:o=>{for(let i=0;i<4;i++)o.R(-10+i*6,-2.5,4,1,BRETTD)},
  koerper(o,u,stufe){/* schräger Rumpf, halb versunken */
    for(let i=0;i<10;i++){const x=-12+i*2.6,y=-3-i*.5;o.L(x,-1.5,x+.8,y-3,PFAHLD,.6)}
    if(stufe>=2){for(let y=-6;y<-1.5;y+=1.2)o.L(-13,y+2,12,y-3,y%2?'#7a5a3a':'#6a4a30',1);o.R(2,-14,1,10,PFAHLD);o.L(3,-14,8,-10,'#c8b890',.2)}},
  zier:o=>{koralle(o,-10,-1,'#e86a8a',3);koralle(o,12,-1,'#f0a050',3.5);koralle(o,-4,-1,'#a868c8',2.5);o.D(6,-1.6,.8,'#f0e060');o.P(-1,-8,'#e0f6fc');o.P(-2,-10,'#e0f6fc')}});
const KORALLENBOGEN=meerbau({breite:14,hoehe:16,bett:u=>wasser(u,16,3.6,-1.5),
  grund:o=>{for(const x of [-9,9])koralle(o,x,-1,'#e86a8a',3)},
  koerper(o,u,stufe){for(let a=0;a<=Math.PI;a+=.12){const x=-Math.cos(a)*9,y=-2-Math.sin(a)*12;o.D(x,y,2.2,a%.48<.24?'#e8907a':'#d87a6a');o.P(x-.8,y-.8,'#f8c0b0')}
    o.R(-11,-3,4,2,'#d87a6a');o.R(7,-3,4,2,'#d87a6a')},
  zier:o=>{for(const [x,f] of [[-12,'#a868c8'],[12,'#f0a050'],[-6,'#e86a8a'],[6,'#80d8c8']])koralle(o,x,-1,f,3);
    for(const [x,y,f] of [[0,-8,'#f08030'],[2,-6,'#f0e060']]){o.E(x,y,1.2,.7,f);o.P(x+1.2,y,f);o.P(x-.8,y-.2,O)}}});
const SCHIFFSWRACK=meerbau({breite:18,hoehe:16,
  grund:o=>{for(let i=0;i<5;i++)o.R(-14+i*6,-2-(i%2),4,1,BRETTD);o.E(0,-.5,16,1.4,'#e0cc98')},
  koerper(o,u,stufe){o.E(0,-.5,17,1.6,'#e0cc98');
    for(let i=0;i<11;i++){const x=-14+i*2.8,h=4+Math.sin(i/10*Math.PI)*5;o.L(x,-1,x+.6,-1-h,PFAHLD,.7);o.P(x+.6,-1-h,'#8a6a48')}
    if(stufe>=2){for(let k=0;k<4;k++){const y=-2-k*1.6,w=14-k*1.2;o.R(-w,y,w*1.6,1.2,k%2?'#7a5a3a':'#6a4a30');o.R(-w,y,w*1.6,.3,'#9a7a58')}
      o.L(4,-8,9,-20,PFAHLD,1);o.L(5,-15,12,-14,PFAHLD,.5)}},
  zier:o=>{o.L(9,-20,12,-17,'#e8e0d0',.3);o.R(9.5,-19,3,3,'rgba(240,232,216,.9)');for(let i=0;i<5;i++)o.L(-12+i*5,-1,-12.5+i*5,-3.5,'#5a7a3a',.4);moewe(o,-6,-14);o.D(-3,-6,.6,'#e8603a')}});
const VOGELFELSEN=meerbau({breite:14,hoehe:20,
  grund:o=>{for(let i=0;i<4;i++)o.E(-8+i*5,-1.5,2.4,1.6,FELSG.m)},
  koerper(o,u,stufe){lichtkuppel(o,0,0,14,20,FELSG.m,{rand:false});for(let i=0;i<8;i++)o.R(-10+((i*29)%20),-3-((i*13)%14),3,.5,FELSG.d);
    for(let i=0;i<14;i++)o.P(-9+((i*37)%18),-5-((i*11)%14),'#f4f2ec')},
  zier:o=>{for(const [x,y] of [[-6,-12],[3,-15],[7,-8],[-2,-18]]){o.E(x,y,1.2,1.4,'#f4f4f0');o.P(x-.8,y-.6,'#2a2a2a');o.P(x-1.3,y-.4,'#f0a030')}moewe(o,-10,-24);moewe(o,8,-26)}});
const KREIDEHOEHLE=meerbau({breite:16,hoehe:20,lichter:[[0,-4,5,'255,170,90']],
  grund:o=>{for(let i=0;i<5;i++)o.E(-10+i*5,-1.5,2.4,1.4,KREIDE.m)},
  koerper(o,u,stufe){lichtkuppel(o,0,0,18,stufe===1?12:21,KREIDE.m,{rand:false});for(let i=0;i<7;i++)o.R(-14+((i*31)%28),-4-((i*13)%14),4,.5,KREIDE.d);
    o.R(-5,-11,10,11,'#2a2622');kuppel(o,0,-11,5,3,'#2a2622');for(let x=-14;x<15;x+=4)o.R(x,-1.5,3,.5,'#d8d2c4')},
  zier:o=>{o.R(-2,-1.5,4,.5,'#4a3020');o.R(-1,-3,2,1.5,'#f08030');o.R(-.5,-4,1,1,'#ffd070');for(const [x,y] of [[-12,-14],[10,-16]])o.L(x,y,x+1,y-3,'#6a9a4a',.4);moewe(o,4,-25)}});
const KLIPPENHAUS=meerbau({breite:16,hoehe:30,lichter:[[-3,-20,4],[4,-20,4]],
  grund:o=>{kuppel(o,0,0,16,10,KREIDE.m);lichtkuppel(o,-3,-2,10,7,KREIDE.l)},
  koerper(o,u,stufe){kuppel(o,0,0,16,10,KREIDE.m,{rand:false});for(let i=0;i<5;i++)o.R(-12+i*5,-3-(i%2)*2,3,.5,KREIDE.d);
    holzwand(o,-9,-22,18,12,WEISS);o.R(-9,-22,18,12,'rgba(0,0,0,0)');fenster(o,-5,-19,4,4,stufe===3);fenster(o,2,-19,4,4,stufe===3);o.R(-1,-16,2,6,'#3e6a90');kegel(o,0,-22,11,7,ROTDACH)},
  zier:o=>{o.R(5,-31,2.4,4,'#8a8a8a');o.R(-14,-11,5,.5,'#b8b2a4');o.L(-12,-10,-14,-4,'#6a9a4a',.4);moewe(o,-10,-30)}});
const LEUCHTTURM_KLIPPE=meerbau({breite:14,hoehe:44,mass:{b:64,h:72,fuss:8},licht:[0,-44,9,'255,230,150'],
  grund:o=>{lichtkuppel(o,0,0,14,9,FELSG.m,{rand:false});steinhaufen(o,6,-9)},
  koerper(o,u,stufe){lichtkuppel(o,0,0,14,9,FELSG.m,{rand:false});for(let i=0;i<5;i++)o.R(-11+i*5,-2-(i%2)*2,3,.5,FELSG.d);
    for(let y=-40;y<-8;y+=.5){const w=4.2-(y+40)*-.0+((y+40)/32)*1.6;const streifen=Math.floor((y+40)/5)%2===0;o.R(-w,y,w*2,.5,streifen?ROTHOLZ.m:WEISS.m);o.R(-w,y,.6,.5,streifen?ROTHOLZ.l:WEISS.l);o.R(w-.6,y,.6,.5,streifen?ROTHOLZ.d:WEISS.d)}
    o.R(-1,-13,2,4,'#3e6a90');fenster(o,-.8,-26,1.6,2.4,stufe===3);fenster(o,-.8,-34,1.6,2.4,stufe===3);o.R(-6,-41,12,1.2,'#2a2a2a')},
  zier:o=>{o.R(-3.4,-45,6.8,4,'#2a2a2a');o.R(-2.8,-44.5,5.6,3,'#ffe08a');o.P(-2,-44,'#ffffff');kuppel(o,0,-45,4,2.6,ROTHOLZ.d);o.R(-.25,-49,.5,1.6,'#2a2a2a');
    for(let x=-5.5;x<6;x+=1.5)o.R(x,-42,.3,1,'#2a2a2a');moewe(o,-9,-36)}});

export const MEER_BAUWERKE={
  'Strandhütte':STRANDHUETTE,'Pfahlhaus':PFAHLHAUS,'Netzschuppen':NETZSCHUPPEN,'Holzsteg ins Meer':HOLZSTEG,'Hütte aus Treibholz':HUETTE_TREIBHOLZ,
  'Leuchtfeuer am Hafen':LEUCHTFEUER,'Bootssteg mit Kahn':BOOTSSTEG,'Fischräucherei':FISCHRAEUCHEREI,'Hafenmauer':HAFENMAUER,'Haus auf Stelzen':HAUS_STELZEN,
  'Lagunenhaus':LAGUNENHAUS,'Floßhaus':FLOSSHAUS,'Ausguck auf Stelzen':AUSGUCK,'Kapelle am Meer':KAPELLE_MEER,'Vogelfelsen':VOGELFELSEN,
  'Leuchtturm auf der Klippe':LEUCHTTURM_KLIPPE,'Klippenhaus':KLIPPENHAUS,'Kreidehöhle':KREIDEHOEHLE,'Schiffswrack':SCHIFFSWRACK,'Werft am Strand':WERFT,
  'Segelboot am Steg':SEGELBOOT,'Wellenbrecher':WELLENBRECHER,'Inselhaus':INSELHAUS,'Hängebrücke zur Insel':HAENGEBRUECKE,'Leuchtboje':LEUCHTBOJE,
  'Taucherhütte':TAUCHERHUETTE,'Muschelturm':MUSCHELTURM,'Gezeitenbecken':GEZEITENBECKEN,'Wrack im Riff':WRACK_RIFF,'Korallenbogen':KORALLENBOGEN
};
export {meerbau,schatten as bauSchatten,holzwand,laterne,moewe,FELSG,LICHT_GELB};
