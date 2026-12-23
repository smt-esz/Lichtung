/* Pflanzen, Tiere und Funde der neuen Landschaften in der Standardwelt (v161): Vulkan, Heide und Moor, Alter Wald, Roter Canyon.
   Formate wie pflanzen.js, tiere.js und ueberraschungen.js. Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln, Tiere schauen nach links.
   Körper aus Flächen bekommen ihr Licht über schattiere(), kleine Dinge als Zeichenbild über figur(). */
import {HOLZ as H,STEIN as S,WASSER as Wa,SCHATTEN,LAUB} from './farben.js';
import {G,schatten,gruppe,baum,busch,halme,keim,zufall,PALME} from './pflanzen.js';
import {tierEintrag} from './tiere.js';
import {REIHE} from './krone.js';
import * as N from './tierbilder.js';
import {figur,schattiere,flaeche,kuppel,heller,dunkler,misch,wuerfel} from './neustil.js';

const bei=(o,x,y,m,pal,opt)=>figur(o,x-Math.max(...m.map(z=>z.length))/4,y-m.length/2,m,pal,opt);
const A='#1a1410';

/* ---------- Pflanzen ---------- */
const polster=(u,f='rgba(40,34,38,.35)')=>u.E(0,-.5,7,2,f);
const PILZ=['...KKKK...','.KKkKKKKK.','KKKKKKKkKK','KKKKKKKKKK','.cccccccc.','...WWWW...','...WWWWw..','..WWWWWw..','...WWWw...'],PILZ_K=['.KKKK.','KKkKKK','KKKKKK','.cWWc.','..WWw.','..WWw.'];
const PILZ_P={K:'#8a5430',k:'#b07a48',c:'#c8b080',W:'#efe4cc',w:'#cbb892'};
const ROSETTE=['..g.g..','.gGgGg.','gGLrLGg','GgLLLgG','gGgLgGg','.gGgGg.'];
const LILIE=['O...O','.OoO.','OoYoO','.OoO.','O...O'];
const HAGE=['.R.','RrR','RRR','.k.'];
/* Säulenkaktus: Säule mit Rippen, runde Spitze */
function saeule(o,x,y,w,h){const F='#4f8a4a';flaeche(o,x-w/2+.5,y-h,w-1,.5,heller(F,.2),true);flaeche(o,x-w/2,y-h+.5,w,h-.5,F,true);
  for(let i=1;i<w;i+=1)o.R(x-w/2+i,y-h+1,.5,h-1,dunkler(F,.22));for(let j=1.5,k=0;j<h;j+=1.5,k++)for(let i=.5;i<w;i+=1)if((k+i*2)%2<1)o.P(x-w/2+i,y-j,'#e8e6c0')}
const ohr=(o,x,y,rx,ry,f='#5f9a50')=>{o.E(x,y,rx,ry,f);for(let j=-ry+1;j<ry-.5;j+=1.5)for(let i=-rx+1;i<rx-.5;i+=1.5)o.P(x+i+((j*2|0)%2?.5:0),y+j,'#f0ecc8')};
const agave=(o,n,l)=>{for(let k=0;k<n;k++){const a=Math.PI*(.02+.96*k/(n-1)),v=k%2,ex=-Math.cos(a)*l,ey=-Math.sin(a)*l*.8-.5;
  for(let t=0;t<=1;t+=.04){const w=(1-t)*2+.4;o.R(ex*t-w/2,ey*t-(1-Math.abs(ex/l))*t*.6,w,.7,v?'#7fa890':'#5f8c78')}o.P(ex,ey-.5,'#7a4a34')}};
const PFLANZEN={
  'Weidenröschen':{jung:(o,u)=>{schatten(u);gruppe(o,4,(x,y)=>{halme(o,x,y,3,4,'#5a7a4a','#7a9a5a')})},
    blueht:(o,u)=>{schatten(u);gruppe(o,5,(x,y,i)=>{const h=9+(i*3)%4;o.L(x,y,x+(i%2?.5:-.5),y-h,'#7a4a44',.5);for(let k=0;k<4;k++){o.R(x-1.5,y-1.5-k*1.1,1.5,.5,'#5f8a4c');o.R(x+.5,y-2-k*1.1,1.5,.5,'#7aa45c')}
      for(let k=0;k<6;k++){const b=(6-k)*.28+.3,yy=y-h+5-k;o.R(x-b,yy,b,.8,'#c84a90');o.R(x,yy-.4,b,.8,'#e880b8');if(k%2)o.P(x-b,yy,'#f8c0dc')}o.P(x,y-h-1.5,'#a83a78')})}},
  'Rentierflechte':{keim:(o,u)=>{polster(u);gruppe(o,3,(x,y)=>o.E(x,y-.6,1,.7,'#c8ccb4'))},jung:(o,u)=>{polster(u);gruppe(o,4,(x,y)=>o.E(x,y-1,1.7,1.2,'#c4cab0'))},
    blueht:(o,u)=>{polster(u);const z=zufall(17);G.forEach(([x,y],i)=>{kuppel(o,x,y,3,2.8,i%2?'#d4d8c4':'#c2c8ae',{rand:false});for(let k=0;k<12;k++){const a=z()*3.14,r=.6+z()*2.2;o.P(x-Math.cos(a)*r,y-.4-Math.sin(a)*r*.9,k%3?'#f0f2e4':'#8f9a80')}});for(const [x,y] of [[-4,-3],[2,-5],[4.5,-3.2]])o.R(x,y,.5,.5,'#c84a3a')}},
  'Hauswurz':{jung:(o,u)=>{polster(u);gruppe(o,3,(x,y)=>o.E(x,y-.8,1.5,1,'#6f9a62'))},
    blueht:(o,u)=>{polster(u);gruppe(o,5,(x,y)=>bei(o,x,y,ROSETTE,{G:'#6f9a62',g:'#a84a4e',L:'#8fba78',r:'#c8646a'}));o.R(2,-8.5,.8,5,'#8a7a5a');for(const [x,y] of [[1,-9],[2.8,-9.6],[4,-8.6]]){o.R(x-.5,y,1.5,1,'#e88aa8');o.P(x,y+.25,'#f8e0a0')}}},
  'Feuerlilie':{jung:(o,u)=>{schatten(u);gruppe(o,3,(x,y)=>halme(o,x,y,4,4.5,'#4f7f40','#6a9a4c'))},
    blueht:(o,u)=>{schatten(u);gruppe(o,3,(x,y,i)=>{const h=9+i*1.5;o.R(x,y-h,.5,h,'#4f7f40');for(let k=0;k<5;k++)o.L(x,y-1-k*1.3,x+(k%2?2.4:-2.2),y-2.6-k*1.3,k%2?'#6a9a4c':'#4f7f40',.5);bei(o,x+.25,y-h+1.5,LILIE,{O:'#e8622a',o:'#f28a3a',Y:'#7a2e1a'},{flach:'Y'});if(i===1)bei(o,x+2.5,y-h+3.6,LILIE,{O:'#d8521e',o:'#f0803a',Y:'#7a2e1a'},{flach:'Y'})})}},
  'Wollgras':{jung:(o,u)=>{gruppe(o,4,(x,y)=>halme(o,x,y,4,4,'#7a8a4a','#94a45c'))},
    blueht:(o,u)=>{gruppe(o,4,(x,y)=>halme(o,x,y,5,5,'#7a8a4a','#94a45c'));for(const [x,h,n] of [[-5,8,.8],[-3,10.5,-.6],[-.5,9,.6],[1.5,12,.8],[4,9.5,-.6],[5.5,7.5,.7]]){o.L(x,-1,x+n,-h,'#8a8a50',.5);kuppel(o,x+n,-h+1.2,1.4,2.2,'#e8e8e0',{rand:false});o.P(x+n+1.4,-h,'#ffffff');o.P(x+n-1.6,-h+.5,'#ffffff')}}},
  'Sonnentau':{keim:(o,u)=>{polster(u,'rgba(60,50,30,.4)');gruppe(o,3,(x,y)=>o.E(x,y-.4,1,.5,'#7f9a4a'))},jung:(o,u)=>{polster(u,'rgba(60,50,30,.4)');gruppe(o,3,(x,y)=>{o.E(x,y-.6,1.6,.8,'#8aa04c');o.P(x-1,y-1,'#d84a4a')})},
    blueht:(o,u)=>{polster(u,'rgba(60,50,30,.4)');for(const [cx,cy] of [[-4,-.5],[3.5,-.8],[0,-3]]){for(let k=0;k<7;k++){const a=Math.PI*(1.05+.9*k/6),x=cx+Math.cos(a)*3.2,y=cy+Math.sin(a)*2.6;o.L(cx,cy,x,y,'#8aa04c',.5);o.D(x+.2,y,.9,'#c83e44');for(const [q,w] of [[-1,-.6],[.9,-.8],[0,-1.3]])o.P(x+q,y+w,'#ffd8d0')}
      o.R(cx,cy-7,.5,6,'#9aa050');o.R(cx-.5,cy-8,1.5,1.2,'#f8f4f0');o.P(cx,cy-7.6,'#f0d060')}}},
  'Steinpilze':{keim:(o,u)=>{gruppe(o,3,(x,y)=>{u.E(x,y,1.2,.5,'#6a4a2a');o.E(x,y-.7,.9,.7,'#8a5430')})},jung:(o,u)=>{schatten(u,5);gruppe(o,3,(x,y)=>bei(o,x,y,PILZ_K,PILZ_P))},
    blueht:(o,u)=>{schatten(u,6);bei(o,3.5,-2,PILZ_K,PILZ_P);bei(o,-1.2,-.5,PILZ,PILZ_P);bei(o,-5,.5,PILZ_K,PILZ_P);bei(o,3.8,1,PILZ_K,PILZ_P);for(const [x,y,f] of [[-3,.6,'#6a8a3c'],[1,1,'#86a44c'],[6,0,'#557334']])o.R(x,y,1.5,.7,f)}},
  'Hagebutte':{jung:(o,u)=>busch(o,u,3.2,['#6a7a3a','#4e5e2c','#8a9a4a','#a8b45c']),
    blueht:(o,u)=>{busch(o,u,5.2,['#5e7e38','#466028','#7c9a46','#9ab45a']);for(const [x,y] of [[-4,-5],[-1.5,-8],[1.5,-5.5],[4,-7],[-2.5,-3],[3,-2.8],[.4,-9.8]])bei(o,x,y+1,HAGE,{R:'#d8302a',r:'#f8806a',k:'#4a2a1a'},{flach:'r'})}},
  'Ahorn':{jung:(o,u)=>{u.E(0,0,3,1,SCHATTEN);o.R(-.5,-7,1,7,'#6e4a2e');o.D(0,-8,2.4,'#4f8a44');o.D(-.8,-8.8,1.2,'#7aae58')},
    blueht:(o,u)=>{baum(o,u,{h:9,r:6.8,krone:REIHE.altrot})}},
  'Brombeeren':{jung:(o,u)=>busch(o,u,3,['#4a6a34','#36502a','#6a8a42','#8aa454']),
    blueht:(o,u)=>{u.E(1,0,8,1.6,SCHATTEN);for(const [a,b,c] of [[-7,-4,-1],[7,-5,1],[-3,-8,0],[4,-8.5,.5]])o.L(c,-1,a,b,'#7a3a3a',.6);busch(o,u,4.4,['#4a6a34','#36502a','#6a8a42','#8aa454']);
      for(const [x,y] of [[-6.4,-3.2],[-3,-5],[0,-3],[2.6,-6.4],[6,-4],[3.4,-2.4],[-1,-7.6]]){o.R(x,y,1.5,1.5,'#3a2450');o.P(x,y,'#9a7ac0');o.P(x+1,y+1,'#1e1230')}for(const [x,y] of [[-4.6,-2],[4.8,-6]])o.R(x,y,1,1,'#c83a4a');o.R(-1.4,-5,1.5,1,'#f4eef4')}},
  'Säulenkaktus':{keim:(o,u)=>{polster(u,'rgba(110,56,30,.35)');saeule(o,0,0,1.5,1.5)},jung:(o,u)=>{polster(u,'rgba(110,56,30,.35)');saeule(o,0,0,3,6)},
    blueht:(o,u)=>{u.E(1,0,7,1.7,SCHATTEN);saeule(o,0,0,4,19);for(const [s,y,h] of [[-1,-7,7],[1,-9.5,6]]){flaeche(o,s<0?-5.5:2,y-2,3.5,2.2,'#4f8a4a',true);saeule(o,s*5,y,2.6,h)}for(const x of [-1,.6])o.R(x,-20,1,1,'#f8f0f0');o.P(-.5,-19.7,'#f2c94c');o.R(-5.4,-14.6,1,.7,'#f8f0f0')}},
  'Feigenkaktus':{keim:(o,u)=>{polster(u,'rgba(110,56,30,.35)');ohr(o,0,-1.2,1.2,1.3)},jung:(o,u)=>{polster(u,'rgba(110,56,30,.35)');ohr(o,0,-2.4,2,2.4);ohr(o,2.2,-5,1.4,1.6)},
    blueht:(o,u)=>{u.E(1,0,7,1.7,SCHATTEN);ohr(o,0,-3,2.6,3.2,'#4f8a4a');ohr(o,-4,-6.4,2.3,2.8);ohr(o,3.8,-6,2.4,2.7,'#578f4c');ohr(o,-.4,-9.4,2.4,2.9,'#68a656');ohr(o,-6.2,-10.6,1.7,2);ohr(o,5.6,-10.4,1.8,2.2);
      for(const [x,y,f] of [[-1.6,-12.8,'#e04a5a'],[.6,-12.9,'#f0b040'],[5,-13,'#e04a5a'],[-7,-13,'#e04a5a'],[-3.4,-9.4,'#f0b040']])o.E(x+.4,y+.4,.8,1,f)}},
  'Agave':{keim:(o,u)=>{polster(u,'rgba(110,56,30,.35)');agave(o,3,2)},jung:(o,u)=>{polster(u,'rgba(110,56,30,.35)');agave(o,7,4.5)},
    blueht:(o,u)=>{u.E(0,0,8,1.8,SCHATTEN);o.R(-.4,-16,1,13,'#9a9a5c');for(const [x,y] of [[-3,-11],[3,-12.5],[-2.4,-14],[2,-15.4],[0,-17]]){o.L(0,y+1,x,y,'#9a9a5c',.5);o.E(x,y-.4,1.7,.9,'#e8c850');o.P(x-.6,y-1,'#fff0a0')}agave(o,11,8.5)}},
  'Dattelpalme':{jung:PALME.jung,blueht:(o,u)=>{PALME.blueht(o,u);for(const [x,y] of [[.6,-11.5],[3.4,-11.2]]){o.L(2,-13,x+.6,y-.5,'#d8a040',.5);for(let k=0;k<6;k++)o.R(x+(k%2)*.8,y+Math.floor(k/2)*.8,.8,.8,k%3?'#a8501e':'#d8823a')}}}
};

/* ---------- Tiere ---------- */
const beine=(o,xs,h,f,dick=1)=>xs.forEach(x=>o.R(x,-h,dick,h,f));
/* Islandpferd: gedrungen, dichte Mähne, langer Schweif */
function islandpferd(o,b){const F='#9a5a32',D='#6e3c20',M='#e8d4a8',m='#c8ac78',Q='#2e2018';
  o.L(10,-13,12.5,-4,m,2);o.L(9.5,-13.5,12,-3,M,1);beine(o,[-4.5,6],7,D,1.7);beine(o,[-7,8.4],7,F,1.7);for(const x of [-7,-4.5,6,8.4])o.R(x,-1,1.7,1,Q);
  o.E(1,-10.5,9.6,4.6,F);o.E(6.5,-11.5,4.2,3.8,F);o.E(-5,-10.5,4,4,F);
  if(b){o.L(-6,-12,-12,-7,F,4);o.L(-11.5,-5,-13.8,-2,F,2.6);o.R(-14.6,-1.6,2.4,1,D);o.P(-11.6,-4.4,A);for(let k=0;k<7;k++)o.R(-5.5-k*1,-14.5+k*1.1,1.6,3,k%2?M:m)}
  else{o.L(-6,-12.5,-10,-18,F,4.4);o.E(-10.5,-18.5,2.8,2.4,F);o.L(-11.5,-18,-14.6,-14.6,F,2.8);o.R(-15.4,-14.8,2,1.6,D);o.P(-12,-18.4,A);o.P(-11.5,-18.4,A);o.L(-9.4,-20,-9,-22.4,F,1.2);for(let k=0;k<9;k++)o.R(-8.6+k*.8,-21+k*1.15,1.8,3.6,k%2?M:m);o.R(-11.6,-21,2.4,2,M)}}
function salamander(o,b){const K='#26222a',Y='#f2c030';const s=b?.8:0;
  for(const [x,d] of [[-3,-1.6],[2.6,-1.4]]){o.L(x,-1.4,x+d+s,0,K,.8);o.L(x+1,-1.4,x+2-s,0,K,.8)}
  for(let i=0;i<=40;i++){const t=i/40,x=-6+t*15,w=t<.12?1.5:t<.6?1.8:1.8*(1-t)/.4+.35;o.E(x,-1.8+Math.sin(t*6+(b?1:0))*.45,.7,w*.75,K)}
  o.E(-6.6,-2.1,1.9,1.3,K);for(const [x,y] of [[-7,-3],[-4,-2.8],[-1.5,-2.4],[1,-3],[3.4,-2.2],[6,-2.3]])o.R(x,y,1.5,.8,Y);o.P(-7.6,-2.6,'#ffffff');o.P(-7.6,-2.2,A)}
const RABE=['....KKKK...........','...KEKKKK..........','SSSKKKKKKK.........','.SSKKKKKKKKK.......','....KKKKKKKKKKK....','....KKKKkkkkkkKKK..','.....KKKKkkkkkkkKKK','......KKKKKkkkkkkKK','........KKKKKK..KKK','.........L..L......','.........L..L......','........LL.LL......'];
const RABE2=['...................','...................','...................','...KKKK............','..KEKKKKKKKKKKK....','SSSKKKKKkkkkkkKKK..','.SSKKKKKKkkkkkkkKKK','......KKKKKkkkkkkKK','........KKKKKK..KKK','.........L..L......','.........L..L......','........LL.LL......'];
const RABE_P={K:'#2c2c3a',k:'#3e4056',E:'#e8e4d8',S:'#5a5a62',L:'#3a3a42'};
const FALKE=['....GGGG....','...GEGGGG...','..YYGGGGG...','...WWGGRRR..','...WWRRRdRR.','...WdWRdRRRR','...WWdRRRdRR','....WdWRRRdR','.....WWWRRRR','......Y.YGRR','......Y.Y.GG','.........GGK'];
const FALKE_P={G:'#8a96a4',R:'#b86a38',d:'#6a3a20',W:'#ecd8b4',Y:'#e8b830',E:A,K:'#2a2622'};
const BIRKHUHN=['..RR...............','.KEKK..............','SKKKKK.........WW..','..KKKKK......WWWWK.','..KKKKKKKKKKWWWWKKK','..KKKKKKKKKKKWWKKKK','...KKKwwkkkkKKKKKKK','...KKKKkkkkkkKKK.KK','....KKKKKKKKKK...KK','......KKKKKK....KK.','.......L..L........','......LL.LL........'];
const BIRK_P={K:'#26283c',k:'#3c4468',R:'#e03a34',W:'#f2f0ec',w:'#e8e4dc',E:'#f0ece0',S:'#6a6458',L:'#8a7a68'};
const HOERNCHEN=['..............TTTT..','.............TTtTTT.','............TTttttTT','....r.......TTt..tTT','...rR.......TTT...T.','..RRRRR......TTT....','.RRERRRR......TTT...','NRRRRRRR......TTTT..','.WRRRRR......TTTTT..','..WWRRRRR...TTTTTT..','...WWRRRRR.TTTTTT...','..RRWWRRRRRTTTTT....','.NRRWWRRRRRTTTT.....','...WWWRRRRRRTT......','...WWWRRRRRR........','..RRRR..RRRRR.......'];
const HOERN_P={R:'#b8502a',r:'#7a2e18',T:'#c8602e',t:'#e08a48',W:'#f4ead6',E:A,N:'#4a2a1a'};
function wildschwein(o,b){const F='#5c4838',D='#3c2e26',L='#7a6450';beine(o,[-3.4,5.4],4.4,D,1.5);beine(o,[-5.6,7.2],4.4,F,1.5);
  o.E(1,-7,8.6,4.4,F);o.E(-3.5,-7.6,5.6,4.8,F);for(let k=0;k<16;k++)o.R(-7.5+k,-12.2+Math.abs(k-4)*.22,.6,1.6,k%2?D:L);
  const y=b?2:0;o.E(-8,-6+y,3.8,3.2,F);o.L(-10,-5+y,-13,-3.6+y,F,2.4);o.R(-14,-4+y,1.4,2.4,'#a88478');o.P(-13.8,-3+y,A);o.P(-9.4,-7+y,A);o.L(-12,-3+y,-12.6,-4.8+y,'#f4eedc',.5);o.L(-7,-8.6+y,-6,-11.4+y,D,1.4);o.L(9.4,-8.5,11,-6,D,.5)}
const SPECHT=['...RRR.....','..RKKKK....','..KEWKK....','SSSWWKKK...','..WWWWKWK..','..WWWKKWWK.','..WWWKWKKK.','...WWKKWKK.','...WWWKKWK.','....RRKKKK.','....RR.KKK.','........KKK','.........KK'];
const SPECHT_P={R:'#d8302a',K:'#26242c',W:'#f0ece0',E:A,S:'#5a5a60'};
function specht(o,b){o.R(1.5,-16,3,16,'#6e4a2e');o.R(1.5,-16,.5,16,'#8e6440');o.R(4,-16,.5,16,'#4e3420');o.E(3,-16,1.6,.6,'#c8a070');o.E(2.4,-8,.6,.9,'#2a1a10');
  figur(o,b?-3:-4,b?-15.5:-16,SPECHT.map(z=>[...z].reverse().join('')).map(z=>z),SPECHT_P)}
function dromedar(o,b){const F='#c89a5e',D='#9a7040',L='#dcb47c';beine(o,[-3.6,6],9.5,D,1.4);beine(o,[-6,8],9.5,F,1.4);for(const x of [-6,-3.6,6,8])o.R(x-.3,-.8,2,.8,D);
  o.E(1.4,-12,9,4,F);o.E(2.4,-16,4,4,F);o.E(2.2,-18,2.4,2.2,L);o.L(10,-13,11,-7.5,D,.7);o.R(10.6,-8,1,1.6,D);
  if(b){o.L(-6,-12,-11,-9,F,3);o.L(-10.6,-9,-12.6,-14,F,2.4)}else{o.L(-6,-12.5,-10,-10.5,F,3.2);o.L(-10,-10.5,-11.6,-20,F,2.6)}
  const y=b?6:0,x=b?-1:0;o.E(-13+x,-21+y,3,1.8,F);o.L(-14+x,-20.8+y,-16.4+x,-20+y,F,1.8);o.R(-17+x,-20.2+y,1.4,1.4,D);o.P(-13.4+x,-21.6+y,A);o.L(-11+x,-22+y,-10+x,-23.6+y,D,.8);
  /* Decke mit Muster */
  o.R(-1.6,-16.6,7.6,7,'#b83a2c');for(let k=0;k<4;k++){o.R(-1.4+k*2,-14,1,1,'#f0c850');o.R(-1+k*2,-11.8,1,1,'#3a8a8c')}o.R(-1.6,-10,7.6,.7,'#f0e2c0')}
function guerteltier(o,b){const F='#b0987c',D='#86705a',L='#cbb698';const s=b?.6:0;for(const x of [-4+s,3.4-s])o.R(x,-1.6,1.8,1.6,D);kuppel(o,0,-1,6,5.6,F,{rand:false});
  for(let k=-4;k<=4;k++){for(let y=1;y<5.4;y+=.5){const x=k*1.05+(k<0?-1:1)*(1-y/6)*.4;if((x/6)**2+(y/5.6)**2<.95)o.R(x,-1-y,.5,.5,k%2?D:L)}}
  o.E(-7,-2.4+s*.5,2.4,1.5,F);o.L(-8.6,-2.2+s*.5,-10.4,-1.2+s*.5,F,.9);o.P(-7.6,-2.9+s*.5,A);o.L(-6,-3.6,-5.6,-5.4,D,1);o.L(5.6,-2,10,-.6,D,.9)}
const KUCKUCK=['....DD...................','...DDDD..................','..DDEDDD.................','SSSDDWWD.................','...WWDWDd................','....WWDWDDDDDD...........','.....WDWDDdDDdDD.........','.....WWDDdDDdDDDDDTTT....','......WWWDDDDDDDDTTTTTTT.','.......WWWWDDDDD....TTTTT','.........L...L...........','.........L...L...........','.........L..L............','........LL.LL............'];
const KUCK_P={D:'#6a5240',d:'#c8b090',W:'#e8dcc4',E:'#f0c850',S:'#4a4a50',T:'#4a3c34',L:'#8a7a68'};
const FENNEK_P={F:'#dcb078',f:'#b88850',L:'#f0cc98',i:'#e8a890',d:'#c89a62',D:'#8a6440',W:'#fbf2de',w:'#e0cca8',E:A,N:A};
const sandkuhle=(o,u)=>{u.E(0,-1,7,2.2,'#a8623a');u.E(0,-1.2,5.6,1.5,'#d89a68');o.L(-5,-1,-6,-5,'#a8984e',.5);o.L(-4.5,-1,-4,-4.5,'#c8b868',.5);o.L(5,-1,6,-4,'#a8984e',.5)};
const T={
  'Islandpferd':[{spur:'huf',heim:'lager',schatten:9,fig:islandpferd},{b:40,h:32,fuss:4},1],
  'Feuersalamander':[{spur:'schleif',heim:'fels',fig:salamander},,1],
  'Kolkrabe':[{spur:'vogel',heim:'nest',fig:(o,b)=>N.stelle(o,b?RABE2:RABE,RABE_P,.5)}],
  'Turmfalke':[{spur:'vogel',heim:'fels',schatten:3,fig:(o,b)=>N.stelle(o,b?FALKE.map((z,i)=>i<3?'.'+z.slice(0,-1):z):FALKE,FALKE_P)}],
  'Heidschnucken':[{spur:'huf',heim:'stall',schatten:8,fig:(o,b)=>{N.schafeNeu(o,b,{W:'#b0aaa2',w:'#8f8a84',K:'#26221f',E:'#e8e0d0'});const h=(x,y)=>{o.R(x,y,1.5,.5,'#c8b088');o.R(x+1.2,y+.5,.5,1,'#a08860')};h(-5.2,b?-4:-6);h(.4,b?-6.4:-4.4)}}],
  'Kranich':[{spur:'vogel',heim:'nest',fig:(o,b)=>{N.stelzNeu(o,b,{bein:'#4a4a50',base:'#a8b0b8',fluegel:'#7e8892',hals:'#e8ecee',schnabel:'#8a8a70',schopf:'#d8302a'});o.E(6.6,-9,1.6,2.4,'#5a626c');o.L(7,-8,8,-5.6,'#4a525c',.7)}}],
  'Birkhuhn':[{spur:'vogel',heim:'nest',fig:(o,b)=>N.stelle(o,b?BIRKHUHN.map((z,i)=>i<2?'.':i<4?'.'+BIRKHUHN[i-2].slice(0,6)+z.slice(7):z):BIRKHUHN,BIRK_P)}],
  /* Moorfrösche werden im Frühling für ein paar Tage blau. Der hier ist es immer. */
  'Moorfrosch':[{spur:'schleif',heim:'teich',fig:(o,b)=>N.froschNeu(o,b,{G:'#6a8fd0',g:'#4a68a8',m:'#4a68a8',C:b?'#dce8f8':'#a8c0e8'})}],
  'Hirsch':[{spur:'huf',heim:'lager',schatten:9,fig:(o,b)=>{const P={B:'#9a5630',b:'#6e3a20',L:'#b87444',C:'#c89a70',W:'#ead8b8',D:'#33241a',E:A,H:'#f2ece2',N:A,i:'#c88a70'};N.rehNeu(o,b,P);
    const y=b?-8:-18.5,x=b?-8.6:-8.4,F='#d8c096',D='#a88a5c';o.L(-9,b?-8:-13,-6.5,-6.5,'#6e3a20',b?.7:1.4);
    for(const [s,f] of [[1,D],[-1,F]]){const w=t=>x+s*(1.2+t*3.4)+(s>0?1.4:0);o.L(x+(s>0?1.6:0),y,w(.4),y-4,f,.8);o.L(w(.4),y-4,w(1),y-9,f,.8);o.L(w(.2),y-2,w(.2)-2.4,y-3.4,f,.6);o.L(w(.5),y-5,w(.5)-2,y-7.4,f,.6);o.L(w(.9),y-7.6,w(.9)+s*2.4,y-9.6,f,.6)}}},{b:40,h:36,fuss:4}],
  'Eichhörnchen':[{spur:'pfote',heim:'hoehle',schatten:4,fig:(o,b)=>N.stelle(o,b?HOERNCHEN.map((z,i)=>i<4?'..'+z.slice(0,11).replace(/T/g,'T')+z.slice(11).slice(0,-2):z):HOERNCHEN,HOERN_P,1)}],
  'Wildschwein':[{spur:'huf',heim:'lager',schatten:8,fig:wildschwein},,1],
  'Specht':[{spur:'vogel',heim:'hoehle',schatten:3,fig:specht}],
  'Wüstenfuchs':[{spur:'pfote',heim:'bau',fig:(o,b)=>{N.fuchsNeu(o,b,FENNEK_P);for(const [x,s] of [[-9.6,-1],[-6,1]]){for(let j=0;j<6;j+=.5){const w=.6+j*.32;o.R(x+s*(1-j/6)*1-w/2+1,-15+j,w,.5,j<1?'#8a6440':'#dcb078');if(j>1.5)o.R(x+s*(1-j/6)-w/4+1,-15+j,w/2,.5,'#eeb09c')}}}}],
  'Dromedar':[{spur:'gross',heim:sandkuhle,schatten:10,fig:dromedar},{b:42,h:34,fuss:4},1],
  'Gürteltier':[{spur:'pfote',heim:'bau',fig:guerteltier},,1],
  'Wegekuckuck':[{spur:'vogel',heim:'nest',fig:(o,b)=>N.stelle(o,b?KUCKUCK.map((z,i)=>i<7&&i>4?z.replace('DDD....','DDDT...'):i>9?z.replace('L...L','.L.L.').replace('L..L.','.LL..'):z):KUCKUCK,KUCK_P,1.5)}]
};
const TIERE=Object.fromEntries(Object.entries(T).map(([n,[t,mass,licht]])=>[n,tierEintrag(n,licht?{...t,fig:(o,b,w)=>schattiere(o,v=>t.fig(v,b,w))}:t,mass)]));

/* ---------- Funde ---------- */
const boden=(u,r=5)=>u.E(0,0,r,1.4,SCHATTEN);
const funkeln=u=>{u.P(-3,-5,'rgba(255,246,216,.9)');u.P(2.5,-7,'rgba(205,187,240,.9)');u.P(4,-3,'rgba(255,246,216,.7)');u.P(-4.5,-2,'rgba(205,187,240,.7)')};
const BL='#5e575c',BLD='#3c363c';
const FUNDE={
  'Geysir':{hinweis:(o,u)=>{funkeln(u);u.E(0,-.8,2.6,1,'#4fb8bc')},da:(o,u)=>{u.E(0,-1,8,2.8,BLD);u.E(0,-1.2,7.2,2.3,'#e0d8c0');u.E(0,-1.4,5.6,1.7,'#5cc4c8');u.E(0,-1.5,3.2,.9,'#2a7a8c');
    for(let y=0;y<14;y+=.5){const w=.8+y*.11+Math.sin(y*1.7)*.3;o.R(-w,-2-y,2*w,.5,y%2<1?'#e4f4f6':'#c8e8ee');o.R(-w*.3,-2-y,w*.5,.5,'#ffffff')}for(const [x,y,r] of [[-1.8,-16,1.8],[1.4,-16.6,2],[0,-18,1.6],[-3.4,-13.6,1.1],[3.4,-14,1.2]])o.D(x,y,r,'#eef8fa');for(const [x,y] of [[-5,-10],[4.6,-9],[-4,-6],[5.6,-5]])o.R(x,y,.7,.9,'#b8e4ec')}},
  'Basaltsäulen':{hinweis:(o,u)=>{funkeln(u);flaeche(o,-1.2,-2,2.5,2,BL,true)},da:(o,u)=>{u.E(1,0,8,1.8,SCHATTEN);for(const [x,h] of [[-3.4,9],[0,13],[3.4,10.5],[-5.4,5.5],[-1.8,7.5],[1.8,8.6],[5.2,6],[-3.6,3],[0,4.6],[3.6,3.6]]){flaeche(o,x-1.6,-h,3.2,h,BL,true);o.R(x-1.1,-h-.5,2.2,.5,'#9a9298');o.R(x-1.6,-h,3.2,.5,'#8a8288');o.R(x+1.1,-h+.5,.5,h-.5,BLD)}}},
  'Achat':{hinweis:(o,u)=>{funkeln(u);o.E(0,-.8,1.6,1,BL);o.P(-.5,-1,'#e8a0a8')},da:(o,u)=>{boden(u);o.E(0,-3.4,5,3.6,BL);o.E(-.2,-3.6,4.4,3,'#f0e4d8');for(const [r,f] of [[3.8,'#c8604a'],[3.2,'#e89a6a'],[2.6,'#f4d8c0'],[2,'#a84a5a'],[1.4,'#e8b0c0'],[.8,'#fff4f0']])o.E(-.2,-3.6,r,r*.68,f);o.R(-3.4,-6,1,.5,'#ffffff')}},
  'Warme Steine':{licht:[0,-2,6,'255,150,80'],hinweis:(o,u)=>{funkeln(u);o.E(0,-.8,1.6,1,BLD);o.P(0,-.8,'#e8702a')},da:(o,u)=>{u.E(0,-.6,7,2.2,'rgba(240,120,50,.28)');for(const [x,y,r] of [[-3.4,-1,2],[0,-2,2.4],[3.4,-1,2.1],[-1.4,.4,1.7],[1.8,.6,1.6]]){kuppel(o,x,y,r,r*1.1,BLD,{rand:false});o.L(x-r*.5,y-r*.2,x+r*.3,y-r*.6,'#f08a30',.5);o.P(x,y-r*.4,'#ffd070')}}},
  'Findling':{hinweis:(o,u)=>{funkeln(u);kuppel(o,0,0,2,1.6,S.m)},da:(o,u)=>{u.E(1,0,8,1.8,SCHATTEN);kuppel(o,0,0,7.4,8.6,'#9a968e');kuppel(o,4.6,0,3,3.4,'#8a867e');for(const [x,y] of [[-3.6,-6.4],[-1,-8],[2,-6.8],[-5,-3]]){o.R(x,y,2,.6,'#7f9a4c');o.R(x+.5,y+.5,1,.5,'#5f7a3a')}o.L(1,-7,3,-3,'#6a665e',.5);for(const [x,y] of [[-2,-4],[0,-2.4],[3,-5]])o.P(x,y,'#d8d4c8')}},
  'Torfstapel':{hinweis:(o,u)=>{funkeln(u);o.R(-1.5,-1.2,3,1.2,'#4a3628')},da:(o,u)=>{boden(u,7);for(let j=0;j<5;j++)for(let i=0;i<5-j;i++){const x=-6+i*2.5+j*1.25,y=-1.7-j*1.7;o.R(x,y,2.3,1.5,wuerfel(i,j)>.5?'#4a3628':'#3e2c22');o.R(x,y,2.3,.5,'#6e5440');o.R(x+.7,y+.8,.8,.5,'#2a1c14')}o.L(7,0,5,-8,H.post,.7);o.R(6.4,-1.6,1.6,1.8,'#7a828c')}},
  'Honigkorb':{hinweis:(o,u)=>{funkeln(u);o.P(0,-5,'#f2c230');o.P(.5,-5,A)},da:(o,u)=>{boden(u,6);o.R(-5,-2.5,10,1,H.plank);for(const x of [-4,3])o.R(x,-1.5,1,1.5,H.postD);kuppel(o,-1.4,-2.5,3.4,6,'#c8a04a');for(let r=1;r<5;r++)o.R(-1.4-3.3*Math.sqrt(1-(r*1.2/6)**2),-2.5-r*1.2,6.6*Math.sqrt(1-(r*1.2/6)**2),.4,'#94742c');o.R(-2.2,-4,1.6,1,'#2a1a10');
    o.R(2.8,-5.5,2.4,3,'#e8a02a');o.R(2.8,-5.5,.5,3,'#ffd880');o.R(2.5,-6.2,3,.8,'#f0e6d0');for(const [x,y] of [[-5,-9],[2,-10],[5,-8]]){o.P(x,y,'#f2c230');o.P(x+.5,y,A);o.P(x,y-.5,'#e8f0f8')}}},
  'Wegweiser im Moor':{hinweis:(o,u)=>{funkeln(u);o.R(-.5,-2.5,1,2.5,H.postD)},da:(o,u)=>{boden(u,4);o.R(-.6,-14,1.4,14,H.postD);o.R(-.6,-14,.5,14,H.post);for(const [y,s,f] of [[-13,-1,H.plank],[-9.5,1,H.plank2]]){flaeche(o,s<0?-6:-.5,y,6.5,2.3,f);o.R(s<0?-6.8:6,y+.6,.8,1,f);o.R(s<0?-6:-.5,y,6.5,.5,H.plankL);for(let i=0;i<4;i++)o.R((s<0?-5:.8)+i*1.2,y+1,.7,.5,H.plankD)}o.R(-1.4,-1.4,2.8,1.4,'#6a7a3a')}},
  'Kastanien':{hinweis:(o,u)=>{funkeln(u);o.E(0,-.8,1.2,.9,'#7a3c1c')},da:(o,u)=>{boden(u,6);for(const [x,y,f] of [[-5,-.4,'#6a8a3c'],[4.6,-.6,'#557334'],[1,.6,'#7c9a46']])o.E(x,y,2.2,.9,f);for(const [x,y] of [[-3,-.6],[2.6,-.2],[-.2,.6],[4.8,-2]]){o.E(x,y-1,1.7,1.4,'#7a3416');o.E(x-.3,y-1.4,.9,.6,'#a85a2c');o.R(x+.3,y-.6,1,.6,'#e0c49a')}o.E(-.4,-4,2.8,2.1,'#8aa04c');for(let k=0;k<9;k++){const a=k*.7;o.R(-.4+Math.cos(a)*3,-4+Math.sin(a)*2.3,.5,.5,'#5f7434')}o.E(-.4,-4,1.6,1.1,'#7a3416');o.R(-1,-4.7,1,.5,'#d8a070')}},
  'Hohler Baumstamm':{hinweis:(o,u)=>{funkeln(u);o.E(0,-1,1.8,1.1,H.post);o.E(-.4,-1,1,.7,'#2a1c14')},da:(o,u)=>{u.E(1,0,11,2,SCHATTEN);
    for(let x=-7;x<9.5;x+=.5)for(let y=-7;y<0;y+=.5){const v=(y+3.6)/3.6;if(Math.abs(v)>1||x>8+wuerfel(Math.round(y*2),3)*1.5)continue;const r=wuerfel(Math.round(x/1.8),Math.round(y*2),5);
      o.R(x,y,.5,.5,v<-.55+wuerfel(Math.round(x),2)*.45?(r<.35?'#94ae5c':r<.75?'#7a9a4a':'#5f7c3a'):v>.62?H.postD:r<.22?H.postD:r>.8?H.postL:H.post)}
    o.E(-7,-3.6,2.5,3.7,H.postL);o.E(-7,-3.6,1.9,3,'#d8b27a');o.E(-6.8,-3.5,1.5,2.5,'#2a1c14');o.P(-7.2,-3.4,'#f2e6a0');o.P(-6.2,-3.4,'#f2e6a0');
    o.L(4,-6.5,6.2,-10,H.post,1);o.R(5.8,-10.4,1,.6,'#d8b27a');for(const [x,y] of [[0,-2.6],[2,-1.8],[5.4,-3]]){o.R(x,y,2.2,.7,'#d8b070');o.R(x+.2,y+.7,1.7,.4,'#8a5c34')}
    for(const [x,h] of [[-10,4],[-9,5.5],[-8.4,3.5],[9,5],[10,3.6]])o.L(x,0,x+(x<0?-1.4:1.4),-h,x%2?'#5f8a3c':'#7aa44c',.5)}},
  'Holzstoß':{hinweis:(o,u)=>{funkeln(u);o.D(0,-1,1.1,H.post);o.D(0,-1,.6,'#d8b27a')},da:(o,u)=>{boden(u,8);for(const x of [-7.4,6.6]){o.R(x,-9,.9,9,H.postD)}for(let j=0;j<4;j++)for(let i=0;i<6-(j%2);i++){const x=-5.4+i*2.2+(j%2)*1.1,y=-1.2-j*1.9;o.D(x,y,1.2,H.postD);o.D(x-.1,y-.1,.85,'#d8b27a');o.D(x,y,.35,'#a8804a')}for(const [x,y] of [[-4,-8.6],[1,-8.9],[4,-8.5]])o.R(x,y,1.6,.6,x<0?'#6a8a3c':'#86a44c')}},
  'Pilzkorb':{hinweis:(o,u)=>{funkeln(u);bei(o,0,0,PILZ_K,PILZ_P)},da:(o,u)=>{boden(u,6);bei(o,-2.4,-3,PILZ_K,PILZ_P);bei(o,2.2,-3,PILZ_K,PILZ_P);bei(o,0,-3.4,PILZ_K,{...PILZ_P,K:'#d8902c',k:'#f0b850'});for(let j=0;j<4.5;j+=.5){const b=4.8-(j)*.28;for(let i=-b;i<b;i+=1)o.R(i,-4.5+j,1,.5,(Math.floor(i+20)+Math.floor(j*2))%2?'#b08040':'#8a5e2c')}o.R(-5.2,-5,10.4,.9,'#c89a58');for(let k=0;k<=18;k++){const a=Math.PI*k/18;o.R(-Math.cos(a)*4.4,-4.6-Math.sin(a)*6,.7,.7,'#a87838')}}},
  'Felsbogen':{hinweis:(o,u)=>{funkeln(u);kuppel(o,0,0,2,1.8,'#b86c42')},da:(o,u)=>{u.E(1,0,10,2,SCHATTEN);for(let y=0;y<17;y+=.5)for(let x=-10;x<10;x+=.5){const aus=(x/(9.6+Math.sin(y)*.4))**2+(y/16.5)**2<1,inn=((x-.5)/5.2)**2+(y/10.6)**2<1;if(!aus||inn)continue;const v=(Math.floor(y+Math.sin(x*.5)))%4,f=v===0?'#8f4a2c':v===2?'#d08a5a':'#b86c42';o.R(x,-y-.5,.5,.5,x>5||((x-.5)/5.8)**2+(y/11.4)**2<1&&x<0?dunkler(f,.25):x<-7?heller(f,.15):f)}}},
  'Tonkrug':{hinweis:(o,u)=>{funkeln(u);o.R(-1,-1,2,.8,'#c87a44')},da:(o,u)=>{boden(u,5);kuppel(o,0,-3,3.6,4.6,'#c87a44',{rand:false});for(let j=0;j<3;j+=.5)flaeche(o,-3.6+j*.55,-3+j,7.2-j*1.1,.5,'#c87a44',true);flaeche(o,-1.5,-9.4,3,2.2,'#c87a44',true);o.R(-2.2,-10,4.4,1,'#e09a64');for(let i=-3;i<3;i+=1.2)o.R(i,-4.8+(i*5%2?.6:0),.9,.6,'#f0e2c0');o.R(-3.3,-3.2,6.6,.5,'#5a2e1c');o.L(3,-6.8,4.8,-4.6,'#a85e34',.8);o.L(-3,-6.8,-4.8,-4.6,'#d88a54',.8);o.L(-4.8,-4.6,-3.4,-3.4,'#d88a54',.8);o.L(4.8,-4.6,3.4,-3.4,'#a85e34',.8)}},
  'Wagenrad':{hinweis:(o,u)=>{funkeln(u);o.L(-1.5,-.6,1.5,-1.2,H.post,.7)},da:(o,u)=>{boden(u,6);const cx=0,cy=-6.4;for(let a=0;a<6.28;a+=.045)for(const [r,f] of [[6.2,'#5a5a60'],[5.6,H.post],[5.1,H.postL]])o.R(cx+Math.cos(a)*r,cy+Math.sin(a)*r,.6,.6,f);for(let k=0;k<4;k++){const a=k*.785;o.L(cx-Math.cos(a)*5,cy-Math.sin(a)*5,cx+Math.cos(a)*5,cy+Math.sin(a)*5,k%2?H.post:H.postL,.8)}o.D(cx,cy,1.5,H.postD);o.D(cx-.2,cy-.2,.8,'#8a8a90');o.D(5.6,-1.2,1.4,'#7a9a4a');o.D(-5.4,-.8,1.1,'#94ae5c')}},
  'Lagerfeuer':{licht:[0,-4,14,'255,180,90'],hinweis:(o,u)=>{funkeln(u);o.L(-1.5,-.4,1.5,-1,'#3a2a20',.7)},da:(o,u)=>{u.E(0,-.8,7,2.4,'rgba(60,30,20,.4)');for(let k=0;k<9;k++){const a=k/9*6.283;o.E(Math.cos(a)*5.4,-.8+Math.sin(a)*2,1.3,1,k%2?'#a8623e':'#8a8078')}o.L(-3,-.6,2.6,-2.6,H.postD,1.1);o.L(3,-.6,-2.6,-2.6,H.post,1.1);
    for(const [h,w,f] of [[8,2.6,'#e0501e'],[6,1.9,'#f28a2e'],[3.8,1.2,'#ffd468']])for(let y=0;y<h;y+=.5){const b=w*Math.sin(Math.PI*Math.min(1,.28+y/h*.72))+.15;o.R(-b+Math.sin(y*.9)*.5,-1.4-y,2*b,.5,f)}o.R(2.4,-9,.5,.5,'#f28a2e');o.R(-2,-10.4,.5,.5,'#ffd468')}}
};

const eintrag=(m,o)=>({mass:m,...o});
export const LAND_NATUR={
  pflanze:Object.fromEntries(Object.entries(PFLANZEN).map(([n,p])=>[n,eintrag({b:32,h:32,fuss:4},{stufen:[(o,u)=>(p.keim??keim)(o,u),(o,u)=>p.jung(o,u),(o,u)=>p.blueht(o,u)]})])),
  tier:TIERE,
  ueberraschung:Object.fromEntries(Object.entries(FUNDE).map(([n,f])=>[n,eintrag({b:32,h:32,fuss:4},{licht:f.licht,stufen:[(o,u)=>f.hinweis(o,u),(o,u)=>schattiere(o,v=>f.da(v,u))]})]))
};
