/* Pflanzen (Paket 5), in drei Stufen: Keim, jung, blüht. Meist eine kleine Gruppe, Bäume einzeln.
   Jeder Eintrag: jung(o, u, w) und blueht(o, u, w), optional keim und wasser (steht auf einem kleinen Teich).
   Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln. */
import {WASSER as Wa,SCHATTEN,LAUB,O,SCHNEE} from './farben.js';
import {spriteBild} from './pinsel.js';
import {hash} from '../canvas/rauschen.js';
import {pixel,figur,heller,flaeche} from './neustil.js';
import {baum as krBaum,groesseVon} from './krone.js';

const G=[[0,0],[-4.5,-1],[4.5,-1],[-2,-3.5],[2.5,-4]];
const GR=LAUB[0],GR2=LAUB[1],GRL=LAUB[3];
const zufall=s=>()=>(s=(s*1103515245+12345)>>>0,(s>>>8)/16777216);
const teich=u=>{u.E(0,-2,8.5,3.5,Wa.ufer);u.E(0,-2.2,7.8,3,Wa.m);u.E(.5,-2.5,5,1.6,Wa.d);u.R(-5,-3,2,.5,Wa.l);u.R(3,-1.2,2,.5,Wa.l)};
const nass=u=>{u.E(0,-1.5,8,3,'#c4ab70');u.E(0,-1.7,6.5,2.2,'#b8a066')};
const schatten=(u,r=7)=>u.E(0,0,r,1.6,SCHATTEN);

function stiel(o,x,y,h,f=GR,blatt=true){o.R(x,y-h,.5,h,f);if(blatt){o.R(x-1.5,y-h*.45,1.5,.7,GR2);o.R(x+.5,y-h*.6,1.5,.7,GR2)}}
function gruppe(o,n,fn){G.slice(0,n).forEach(([x,y],i)=>fn(x,y,i))}
/* Seit 21f: Kronen in Schichten wie im Stiltest (sprites/krone.js). krone: vier Töne [Mitte, dunkel, hell, Licht],
   daraus werden sechs: zwei dunklere für Rand und Unterseite. Rückgabe: Mitte der Krone, für Früchte und Zweige darauf. */
const dunkler=(h,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-t)).toString(16).padStart(2,'0')).join('');
const sechs=k=>k.length===6?k:[dunkler(k[1],.5),dunkler(k[1],.22),k[1],k[0],k[2],k[3]??k[2]];
const setzer=o=>(x,y,f)=>o.R(x,y,1,1,f);
/* 28: Kronen der Pflanzen in halben Einheiten, also doppelt so fein wie der Wald im Boden. krBaum rechnet dann doppelt so groß. */
const fein=o=>(x,y,f)=>o.R(x/2,y/2,.5,.5,f);
const feinBaum=(o,x,fy,r,art,s,opt)=>krBaum(fein(o),x*2,fy*2,r*2,art,s,opt);
/* Stamm rund mit Rinde, unten breiter */
function stammRund(o,h,f,fl){
  flaeche(o,-1,-h,2,h,j=>(j*7%5<1?fl:f),true);
  flaeche(o,-2,-1.5,4,1.5,f,true);o.R(-2.5,-.5,1,.5,f);o.R(1.5,-.5,1,.5,f);
}
function baum(o,u,{stamm='#6e4a2e',stammL='#8e6440',h=10,r=6,krone=LAUB,dx=0}){
  u.E(1,0,r+2,2,SCHATTEN);stammRund(o,h,stamm,stammL);
  const cy=-h-r*.6;
  feinBaum(o,dx,cy+r*1.15,r,'laub',Math.round(h*7+r*3+dx),{P:sechs(krone),stamm:false});
  return cy;
}
function busch(o,u,r,f=[GR,GR2,LAUB[2],GRL]){u.E(1,0,r+1.5,1.6,SCHATTEN);feinBaum(o,0,-.4*r+.5,r,'busch',Math.round(r*13),{P:sechs(f)})}
function halme(o,x,y,n,h,f,f2){for(let i=0;i<n;i++){const xx=x+i*.9-n*.45;o.L(xx,y,xx+(i%2?.6:-.6)*(h/6),y-h+(i%3),i%2?f:f2,.5)}}
function stern(o,x,y,f,m){o.P(x-.5,y,f);o.P(x+.5,y,f);o.P(x,y-.5,f);o.P(x,y+.5,f);o.P(x,y,m)}

/* Seit 28: Palme fein gezeichnet. Gebogener Stamm mit Ringen, Wedel als Bögen mit Fiedern, Licht von oben links. */
const PALMF=['#1e4422','#2c5e2a','#3f7a34','#5a9a40','#86b85a'],PALMSTAMM=['#5a4028','#7a5a36','#9a7a4a','#b8955a'];
function palmeFein(o,h,l,stufe,saat){
  const z=zufall(saat),lehne=1.5+z()*1.5,P=(t)=>[lehne*t*t,-h*t];
  /* Stamm aus Halbeinheiten, unten breiter, Ringe dunkel */
  for(let j=0;j<=h*2;j++){const t=j/(h*2),[x,y]=P(t),w=1.6-t*.5;
    for(let i=0;i<w*2;i++){const k=i/(w*2-1||1);o.R(x-w/2+i/2,y,.5,.5,j%3===0?PALMSTAMM[0]:k<.3?PALMSTAMM[3]:k>.7?PALMSTAMM[0]:PALMSTAMM[2-(j%3===1?0:1)])}}
  const [tx,ty]=P(1),n=stufe>2?9:6;
  /* Wedel: hintere zuerst (dunkler), dann vordere */
  const ws=[];for(let k=0;k<n;k++){const a=Math.PI*(.04+.92*k/(n-1))+(z()-.5)*.2;ws.push([a,k%2])}
  ws.sort((a,b)=>a[1]-b[1]);
  for(const [a,vorn] of ws){const dx=-Math.cos(a),hoch=Math.sin(a),L=l*(.8+z()*.35);
    for(let i=0;i<=L*2;i++){const t=i/(L*2),x=tx+dx*L*t*(1-hoch*.35),y=ty-hoch*L*t*1.05+L*t*t*(.55+.3*(1-hoch));
      const f=vorn?(dx<0?PALMF[4]:PALMF[3]):PALMF[1];o.R(x,y,.5,.5,f);
      if(t>.12&&t<.92&&i%1===0){const fl=Math.max(1,Math.round((1-t)*3.5));
        for(let q=1;q<=fl;q++){o.R(x-q*.35,y+q*.5,.5,.5,vorn?PALMF[2]:PALMF[0]);o.R(x+q*.35,y+q*.5,.5,.5,vorn?PALMF[1]:PALMF[0])}
        if(vorn&&i%2)o.R(x,y-.5,.5,.5,PALMF[3])}}}
  if(stufe>2)for(const [ox,oy] of [[-1,1],[.5,1],[-.25,1.75]]){o.R(tx+ox,ty+oy,1,1,'#6a4a2a');o.R(tx+ox,ty+oy,.5,.5,'#9a7448')}
}
const PALME={
  jung:(o,u)=>{u.E(0,0,3,1,SCHATTEN);palmeFein(o,4,4,1,7)},
  blueht:(o,u)=>{u.E(3,0,6,1.6,SCHATTEN);palmeFein(o,13,9.5,3,11)}};
export {PALME};

/* Paket 28: Sonnenblume im neuen Stil, Kopf als Zeichenbild, Licht von oben links */
const SB_PAL={G:'#ffe07a',Y:'#f6c83a',y:'#d4981e',z:'#a8701a',K:'#8a5a2a',k:'#4a2c16',m:'#6a4020',S:'#4f7f30',s:'#3a6224',B:'#6a9a3a',b:'#41702a'};
const SB_KOPF=[
'....GYY....',
'..GGYYYyY..',
'.GYYyyyYyy.',
'.YyKKkkKyy.',
'GYKKkmkkkyz',
'YyKkmkkmkyz',
'YYKkkkmkkyz',
'.yykkmkkkz.',
'.yyykkkyzz.',
'..yzyyyzz..',
'....zzz....'];
const SB_BLATT_L=['..BB','.BBBb','BBbb.','.b...'],SB_BLATT_R=['bB..','bBBB.','.bbBB','...b.'];
function sonnenblume(o,x,y,h,i){
  o.R(x,y-h+2,.5,h-2,SB_PAL.S);o.R(x+.5,y-h+2,.5,h-2,SB_PAL.s);
  pixel(o,x-2,y-h*.5-1,SB_BLATT_L,SB_PAL);pixel(o,x+1,y-h*.7-1,SB_BLATT_R,SB_PAL);
  pixel(o,x-2.5+(i===1?-.5:0),y-h-3,SB_KOPF,SB_PAL);
}

/* Paket 28d: Blüten und Blätter als kleine Zeichenbilder, Licht oben links (figur tönt die Kanten).
   bei: Bild mit der Mitte seiner Unterkante auf x, y stellen */
const bei=(o,x,y,m,pal,opt)=>figur(o,x-Math.max(...m.map(z=>z.length))/4,y-m.length/2,m,pal,opt);
const halm=(o,x,y,h,f=GR2,biege=0)=>{for(let j=0;j<h;j+=.5){const dx=Math.round(biege*(j/h)**2*2)/2;o.R(x+dx,y-j-.5,.5,.5,j>h*.6?heller(f,.15):f)}};
const LAV_AEHRE=['.p.','pPp','PpP','pPp','PpP','.p.'];
const LAV_BUSCH=['....gGg.gGg....','..gGGgGGGgGGg..','.gGGGGgGGGGGgg.','gGGgGGGGgGGGGgg','.ggGGGGGGGGGgg.'];
const SEEROSE_BLATT=['..GGGG.GG','.GGgGGGGGG','GGGGGgGGGGG','.GGGGGGGGG.','..GGGGGGG..'];
const SEEROSE_BLUETE=['..W.W..','.WwWwW.','WWwYwWW','.wWWWw.'];
const FINGERHUT_GLOCKE=['.PP.','PppP','PpwP','.PP.'];
const SCHILF_RISPE=['.b.','bBb','BbB','bBb','.B.'];
const KOLBEN=['.g.','KK.','KKK','KkK','KKK','KkK','KKK','.K.'];
const IRIS=['..P..','.PpP.','P.Y.P','pPPPp','..p..'];
const DOTTER=['.Y.Y.','YYyYY','.YoY.','YYyYY','.Y.Y.'];
const DOTTER_BLATT=['.GG.GG.','GGGgGGG','GGGGGGG','.GGGGG.'];
const HEIDE=['..p.P..p.','.PpPpPpP.','gGgGgGgGg','GGgGGGgGG','.gGGgGGg.'];
const MOHN=['.RRR.','RRrRR','RrKrR','.RRR.'];
const KORNBLUME=['B.B.B','.BbB.','BbKbB','.BbB.','B.B.B'];
const AEHRE=['.Y.','YyY','yYy','YyY','yYy','YyY','.y.'];
const KUERBIS_GROSS=['....s....','..OOsOO..','.OoOOOoO.','OoOOoOOoO','OoOOoOOoO','OoOOoOOoO','.OoOOOoO.','..OOOOO..'];
const KUERBIS_KLEIN=['..s..','.OsO.','OoOoO','OoOoO','.OOO.'];
const HAFER_RISPE=['.c.','cCc','.c.','cCc','.c.'];
const FLIEDER=['.p.P.','PpPpP','pPpPp','.P.p.'];
const EDELWEISS=['..W..','.WwW.','WwYwW','.WwW.','..W..'];
const ENZIAN=['B...B','BB.BB','BbBbB','.BBB.','.bBb.','..g..'];
const WACHOLDER=(()=>{const m=[];for(let r=0;r<24;r++){const t=r/23,w=Math.round(1+Math.sin(Math.min(1,t*1.25)*Math.PI*.62)*4.5),z=[];
  for(let i=0;i<13;i++){const d=Math.abs(i-6);z.push(d>w?'.':(i*3+r*5)%7===0?'g':i<6-w*.35?'L':i>6+w*.4?'g':'G')}m.push(z.join(''))}m.push('.....bbb.....');return m})();
const LATSCHE=['.......gGg.gGg.....','....gGgGGGgGGGgGg..','..gGGGGGgGGGGGGGGg.','.gGGgGGGGGGGgGGGGGg','gGGGGGGbGGGGGGbGGGg','.ggGGGbbbGGGGbbGGg.','...bbb....bbbb.....'];
const PFLANZEN={
  'Sonnenblumen':{
    jung:(o,u)=>{schatten(u,6);gruppe(o,3,(x,y)=>{stiel(o,x,y,7);o.D(x,y-7.5,1,'#6a8a30')})},
    blueht:(o,u)=>{schatten(u,6);gruppe(o,3,(x,y,i)=>sonnenblume(o,x,y,11+i*1.5,i))}},
  'Lavendel':{
    jung:(o,u)=>{schatten(u);gruppe(o,4,(x,y)=>{o.E(x,y-1.5,2,1.6,'#7a9a6a');o.E(x-.3,y-2,1.3,1,'#9ab48a')})},
    blueht:(o,u)=>{schatten(u);gruppe(o,4,(x,y,i)=>{bei(o,x,y,LAV_BUSCH,{G:'#8aa67a',g:'#6a865c'});for(let k=-1;k<=1;k++){const h=4.5+((i+k+3)%3)*.8;halm(o,x+k*1.5,y-1.5,h-2.5,'#6a8a5a',k*.5);bei(o,x+k*1.5+k*.5+.25,y-h,LAV_AEHRE,{P:'#9a7ad0',p:'#7a5ab0'})}})}},
  'Farn':{
    jung:(o,u)=>{schatten(u,5);for(const a of [-2.2,-1.6,-1])o.L(0,0,Math.cos(a)*4,Math.sin(a)*4,GR,.5);o.R(-.5,-4,1,1,GRL)},
    blueht:(o,u)=>{schatten(u,8);for(const a of [-2.8,-2.3,-1.9,-1.5,-1.2,-.8,-.35]){const ex=Math.cos(a)*8,ey=Math.sin(a)*6;o.L(0,0,ex,ey,GR2,.5);
      for(let t=.25;t<1;t+=.18){const px=ex*t,py=ey*t;o.R(px-.75,py-.5,1.5,.5,t>.6?GRL:GR)}}o.R(-.25,-7,.5,1.5,GRL);o.P(.5,-7,GRL)}},
  'Seerosen':{wasser:true,
    keim:(o,u)=>{teich(u);o.E(-1,-2,1.5,.8,'#3f7a2a')},
    jung:(o,u)=>{teich(u);for(const [x,y] of [[-3,-2],[2,-3],[1,-1]])o.E(x,y,2,1,'#3f7a2a'),o.R(x,y-.25,1,.5,'#2e5a1e')},
    blueht:(o,u)=>{teich(u);for(const [x,y] of [[-3,-2],[2.5,-3],[1,-1],[-5,-3.5]])bei(o,x,y+1,SEEROSE_BLATT,{G:'#3f7a2a',g:'#2e5a1e'});for(const [x,y] of [[-3,-2.6],[2.5,-3.6]])bei(o,x,y+.5,SEEROSE_BLUETE,{W:'#fbe4ee',w:'#f2a0c0',Y:'#f2d030'},{flach:'Y'})}},
  'Fingerhut':{
    jung:(o,u)=>{schatten(u);gruppe(o,3,(x,y)=>{o.E(x,y-1,2,1.2,GR);o.R(x-.25,y-3,.5,2,GR)})},
    blueht:(o,u)=>{schatten(u);gruppe(o,3,(x,y,i)=>{const h=9+i*1.5;bei(o,x,y,DOTTER_BLATT,{G:GR,g:GR2});halm(o,x,y-1.5,h-1.5,GR2);for(let k=0;k<4;k++){const s=k%2?1:-1;bei(o,x+.25+s*.9,y-h+3.5+k*1.6,FINGERHUT_GLOCKE,{P:k<2?'#d070b0':'#c060a0',p:'#a04888',w:'#f8d8ec'},{flach:'w'})}bei(o,x+.25,y-h+.5,['.g.','gGg'],{G:GR,g:GR2})})}},
  'Holunder':{
    jung:(o,u)=>busch(o,u,3.5),
    blueht:(o,u)=>{busch(o,u,5.5);const z=zufall(4);for(let i=0;i<9;i++){const x=-4+z()*8,y=-9.5+z()*6;o.R(x,y,1,.5,'#f4ecd0');o.P(x+.5,y-.5,'#ffffff');o.P(x-.5,y+.5,'#e8dcb8')}for(let i=0;i<4;i++)o.R(-3+z()*6,-4+z()*2,1,1,'#4a2a5a')}},
  'Schilf':{
    jung:(o,u)=>{nass(u);halme(o,0,0,6,5,'#5d8a38','#7aa84e')},
    blueht:(o,u)=>{nass(u);halme(o,-2,0,6,10,'#5d8a38','#7aa84e');halme(o,3,-1,5,8,'#5d8a38','#a08a4a');for(const [x,h] of [[-3.5,10],[-1,11],[2,9],[4,8]])bei(o,x+.25,-h+1,SCHILF_RISPE,{B:'#b09a5a',b:'#8a7440'})}},
  'Rohrkolben':{wasser:true,
    jung:(o,u)=>{teich(u);halme(o,-1,-1,5,6,'#5d8a38','#7aa84e')},
    blueht:(o,u)=>{teich(u);halme(o,-1,-1,7,11,'#5d8a38','#7aa84e');for(const [x,h] of [[-3,10],[0,12],[2.5,9.5]])bei(o,x+.25,-h+2,KOLBEN,{K:'#7a5030',k:'#5a3a20',g:'#5d8a38'})}},
  'Schwertlilien':{
    jung:(o,u)=>{schatten(u);halme(o,0,0,6,6,'#4f7f40','#5f9a48')},
    blueht:(o,u)=>{schatten(u);halme(o,-1,0,7,8,'#4f7f40','#5f9a48');for(const [x,y] of [[-3,-8],[1,-9.5],[3.5,-7.5]])bei(o,x+.25,y+2,IRIS,{P:'#7a6ae0',p:'#5040b0',Y:'#f2d488'},{flach:'Y'})}},
  'Sumpfdotterblumen':{
    jung:(o,u)=>{nass(u);gruppe(o,4,(x,y)=>o.E(x,y-1,1.8,1.1,GR))},
    blueht:(o,u)=>{nass(u);gruppe(o,5,(x,y)=>{bei(o,x,y,DOTTER_BLATT,{G:GR,g:GR2});halm(o,x,y-1.5,1.5,GR);bei(o,x+.25,y-2.5,DOTTER,{Y:'#f2d030',y:'#f8e870',o:'#c89a10'},{flach:'o'})})}},
  'Trauerweide':{
    jung:(o,u)=>{u.E(0,0,3,1,SCHATTEN);o.R(-.5,-6,1,6,'#6e4a2e');for(let k=-2;k<=2;k++)o.L(0,-6,k*1.5,-3,'#8cc05a',.5)},
    blueht:(o,u)=>{const cy=baum(o,u,{h:8,r:8,krone:['#8cc05a','#6a9a40','#a8d070','#c0e080']});const z=zufall(9);
      for(let i=0;i<16;i++){const x=-8+i*1.05,l=5+z()*5;o.R(x,cy+2,.5,l,i%2?'#6a9a40':'#8cc05a')}}},
  'Birke':{
    jung:(o,u)=>{u.E(0,0,3,1,SCHATTEN);o.R(-.5,-7,1,7,'#f0ece0');o.P(-.5,-4,O);o.D(0,-8,2.2,'#8cc05a')},
    blueht:(o,u)=>{baum(o,u,{stamm:'#f0ece0',stammL:'#ffffff',h:11,r:5.5,krone:['#8cc05a','#6aa444','#a8d070','#d0f090']});for(let k=0;k<4;k++)o.R(-1+(k%2),-10+k*2.5,1,.5,'#2a2320')}},
  'Heidekraut':{
    jung:(o,u)=>{gruppe(o,4,(x,y)=>o.E(x,y-.8,2,1,'#5a7a4a'))},
    blueht:(o,u)=>{gruppe(o,5,(x,y)=>bei(o,x,y,HEIDE,{G:'#5a7a4a',g:'#4a6a3c',P:'#e0a0e0',p:'#b070b8'}))}},
  'Mohn':{
    jung:(o,u)=>{gruppe(o,4,(x,y)=>{o.R(x,y-3,.5,3,'#6a9a48');o.E(x+.25,y-3.5,.6,.9,'#7aa858')})},
    blueht:(o,u)=>{gruppe(o,5,(x,y,i)=>{const h=4+(i%3);halm(o,x,y,h,'#6a9a48',(i%2?.5:-.5));bei(o,x+.25+(i%2?.5:-.5),y-h+.5,MOHN,{R:'#e03a2c',r:'#f86a50',K:'#2a2320'},{flach:'K'})})}},
  'Wacholder':{
    jung:(o,u)=>{u.E(0,0,2.5,1,SCHATTEN);o.E(0,-3,1.6,3,'#2f6a4a');o.P(-.5,-4,'#4a8a64')},
    blueht:(o,u)=>{u.E(1,0,4,1.4,SCHATTEN);bei(o,0,0,WACHOLDER,{G:'#2f6a4a',g:'#24563a',L:'#44805c',b:'#5a3a24'});for(let i=0;i<6;i++)o.P(-1.5+(i%3)*1.5,-6+i*.9,'#6a9ab8')}},
  'Apfelbaum':{
    jung:(o,u)=>{u.E(0,0,3,1,SCHATTEN);o.R(-.5,-6,1,6,'#6e4a2e');o.D(0,-7.5,2.5,GR)},
    blueht:(o,u)=>{const cy=baum(o,u,{h:7,r:6.5});const z=zufall(3);for(let i=0;i<8;i++)o.R(-5+z()*10,cy-4+z()*7,1,1,'#d84a3a');o.R(3,-1,1,1,'#d84a3a')}},
  'Kornblumen':{
    jung:(o,u)=>{gruppe(o,4,(x,y)=>{o.R(x,y-3,.5,3,'#7a9a6a');o.P(x+.5,y-2,'#7a9a6a')})},
    blueht:(o,u)=>{gruppe(o,5,(x,y,i)=>{const h=4+(i%2);halm(o,x,y,h,'#7a9a6a');bei(o,x+.25,y-h+1,KORNBLUME,{B:'#4a6ad8',b:'#7a9af0',K:'#2a3a8a'},{flach:'K'})})}},
  'Weizen':{
    jung:(o,u)=>{for(let r=0;r<3;r++)halme(o,-4+r*4,-r,5,4,'#6a9a40','#8cc05a')},
    blueht:(o,u)=>{const z=zufall(5);for(let r=0;r<3;r++)for(let i=0;i<4;i++){const x=-6.5+i*4+r*1.3+z(),y=-r*1.5,h=5+z()*3;halm(o,x,y,h,'#b08f38',.5);bei(o,x+.75,y-h+.5,AEHRE,{Y:'#e8c860',y:'#c8a040'})}}},
  'Kürbisse':{
    jung:(o,u)=>{o.L(-6,-1,6,-2,GR,.5);gruppe(o,4,(x,y)=>{o.E(x,y-1,1.6,1,GR);o.P(x,y-1,GRL)});o.D(1,-2,1,'#7a9a3a')},
    blueht:(o,u)=>{u.E(0,0,7,1.5,SCHATTEN);o.L(-7,-1,7,-2.5,GR,.5);gruppe(o,4,(x,y)=>bei(o,x,y-.5,DOTTER_BLATT,{G:GR,g:GR2}));bei(o,-3,-.5,KUERBIS_GROSS,{O:'#e07a2a',o:'#c05a1a',s:'#4f7f30'});bei(o,3,-1.5,KUERBIS_KLEIN,{O:'#e88a30',o:'#c06a1a',s:'#4f7f30'});bei(o,0,-3,KUERBIS_KLEIN,{O:'#f0a040',o:'#d07a20',s:'#4f7f30'})}},
  'Strandhafer':{
    jung:(o,u)=>{gruppe(o,3,(x,y)=>halme(o,x,y,4,4,'#8a9a5a','#a8b070'))},
    blueht:(o,u)=>{gruppe(o,4,(x,y)=>{halme(o,x,y,6,7,'#8a9a5a','#a8b070');bei(o,x,y-6,HAFER_RISPE,{C:'#d8d090',c:'#b0a860'})})}},
  'Strandflieder':{
    jung:(o,u)=>{gruppe(o,4,(x,y)=>o.E(x,y-.8,1.6,1,'#6a8a5a'))},
    blueht:(o,u)=>{gruppe(o,4,(x,y)=>{bei(o,x,y,['.gGg.','gGGGg'],{G:'#6a8a5a',g:'#4f6e44'});o.L(x,y-1,x-1,y-4,'#6a8a5a',.5);o.L(x,y-1,x+1.2,y-3.5,'#6a8a5a',.5);bei(o,x,y-4,FLIEDER,{P:'#c8b4f0',p:'#9a80d0'})})}},
  'Palme':PALME,
  'Seegras':{
    jung:(o,u)=>{nass(u);halme(o,0,-1,5,3,'#3a7a5a','#6ab08a')},
    blueht:(o,u)=>{nass(u);for(let i=0;i<7;i++){const x=-4.5+i*1.5;o.L(x,-1,x+(i%2?1.5:-1.5),-6-(i%3),i%2?'#3a7a5a':'#6ab08a',.7)}}},
  'Edelweiß':{
    jung:(o,u)=>{gruppe(o,4,(x,y)=>o.E(x,y-.6,1.4,.8,'#a8b0a0'))},
    blueht:(o,u)=>{gruppe(o,5,(x,y)=>{bei(o,x,y,['.gGg.','gGGGg'],{G:'#a8b0a0',g:'#8a9284'});halm(o,x,y-1,1.5,'#a8b0a0');bei(o,x+.25,y-2,EDELWEISS,{W:'#f7f9fb',w:'#dfe4e0',Y:'#e0d060'},{flach:'Y'})})}},
  'Latschenkiefer':{
    jung:(o,u)=>{u.E(0,0,3,1,SCHATTEN);o.E(0,-1.5,3,1.6,'#2f5a3c');o.P(-1,-2.5,'#5a7a4a')},
    blueht:(o,u,w)=>{u.E(1,0,8,1.8,SCHATTEN);bei(o,-.5,0,LATSCHE,{G:'#2f5a3c',g:'#24483a',b:'#6a4a2a'});for(let i=0;i<7;i++)o.P(-5+i*1.6,-3+(i%2)*.5,'#5a8a5a');if(w){o.E(2,-3.8,3,.7,SCHNEE);o.E(-3,-3.2,2,.6,SCHNEE)}}},
  'Enzian':{
    jung:(o,u)=>{gruppe(o,4,(x,y)=>{o.E(x,y-.6,1.3,.7,'#4f7a3a');o.R(x,y-2,.5,1.5,'#4f7a3a')})},
    blueht:(o,u)=>{gruppe(o,5,(x,y)=>{bei(o,x,y,['.gGg.','gGGGg'],{G:'#4f7a3a',g:'#3a5e2a'});bei(o,x+.25,y-1,ENZIAN,{B:'#3a5ae0',b:'#1a2a8a',g:'#4f7a3a'})})}},
  'Eisblumen':{
    keim:(o,u)=>{gruppe(o,3,(x,y)=>stern(o,x,y-.5,'#cfe6f2','#ffffff'))},
    jung:(o,u)=>{gruppe(o,3,(x,y)=>{for(const [dx,dy] of [[1,0],[0,1],[.7,.7],[-.7,.7]])o.L(x-dx*2,y-1-dy*2,x+dx*2,y-1+dy*2,'#b9d4e2',.5);o.P(x,y-1,'#ffffff')})},
    blueht:(o,u)=>{gruppe(o,4,(x,y)=>{for(const [dx,dy] of [[1,0],[0,1],[.7,.7],[-.7,.7]]){o.L(x-dx*3,y-2-dy*2.5,x+dx*3,y-2+dy*2.5,'#9fc0d2',.5);o.P(x+dx*3,y-2+dy*2.5,'#ffffff');o.P(x-dx*3,y-2-dy*2.5,'#ffffff')}o.D(x,y-2,.8,'#ffffff')})}}
};

function keim(o,u){gruppe(o,3,(x,y)=>{u.E(x,y,1.3,.6,'#6a5236');o.R(x,y-1.2,.5,1.2,GR);o.R(x-1,y-1.7,1,.6,GRL);o.R(x+.5,y-1.7,1,.6,LAUB[2])})}

export const PFLANZEN_GRAFIK=Object.fromEntries(Object.entries(PFLANZEN).map(([name,p])=>{
  const w=info=>info.gebietArt==='berge';
  return [name,{mass:{b:32,h:30,fuss:4},stufen:[
    (o,u,info)=>p.keim?p.keim(o,u,w(info)):p.wasser?(teich(u),keim(o,u)):keim(o,u),
    (o,u,info)=>p.jung(o,u,w(info)),
    (o,u,info)=>p.blueht(o,u,w(info))
  ]}];
}));
export {G,zufall,teich,nass,schatten,stiel,gruppe,baum,busch,halme,keim};

/* Seit 21f: ein Baum, der frei auf der Lichtung steht (nicht antippbar). Darunter etwas Laub und Moos.
   art und stufe wie in krone.js, saat macht jeden Baum etwas anders. */
const MOOS=['#3e6a2e','#4f7a34','#5a5230','#6a5a32'];
export function baumBild(art,stufe,saat){
  return spriteBild(`baum|${art}|${stufe}|${saat%64}`,(o,u)=>{
    const r=groesseVon(art,stufe,saat);
    if(stufe>=2&&art!=='palme'){const n=Math.round(r*(art==='busch'?1.5:2.4));for(let i=0;i<n;i++){
      const a=hash(i,saat,61)*6.283,d=Math.sqrt(hash(i,saat,62))*r*1.15;u.R(Math.round(Math.cos(a)*d),Math.round(Math.sin(a)*d*.45),1,.5,MOOS[i%4])}}
    krBaum(setzer(o),0,0,r,art,saat%64,{stufe});
  },{b:60,h:56,fuss:6});
}
