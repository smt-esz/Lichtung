/* Neu im Meer ab Regel 4 (Paket 29, "Meer wie Urzeit"): Tiere der offenen See und des Riffs, Bauwerke auf offenem Wasser.
   Tiere wie in meertiere.js: schauen nach links, Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln, Licht von oben links
   über schattiere (neustil.js). Wale, Walhai und Mantarochen zeigen sich auf der Karte meist nur als Schatten unter Wasser
   (UNTER_WASSER, gezeichnet in karte.js) und tauchen ab und zu auf. Bauwerke wie in meerbauten.js (meerbau), ihre fertigen Stufen
   bekommen Licht von oben links. Was auf offenem Wasser steht, bringt sein Wasser mit.
   Die Tiere sind echte Arten. Wie sie aussehen, ist aus dem Gedächtnis gezeichnet und nicht an Bildern geprüft:
   Buckelwal mit langen weißen Brustflossen und Knoten am Kopf, Walhai mit hellen Punkten, Mantarochen mit Kopflappen,
   Schwertwal mit hoher Rückenflosse und weißem Fleck hinter dem Auge, Langschnäuziges Seepferdchen mit weißen Tupfen. */
import {SCHATTEN,O} from './farben.js';
import {tierEintrag} from './tiere.js';
import {schattiere} from './neustil.js';
import {wellen,riffstein,klippennest,ringe,schwimmfuss,auge} from './meertiere.js';
import {meerbau,laterne,moewe} from './meerbauten.js';
import {istTrocken} from './pinsel.js';

const GISCHT='#e8f6fc';

/* ---------- Unterschlupf ---------- */
const tiefwasser=(o,u)=>{u.E(0,-1.5,9,2.8,'#2a6a88');u.E(0,-1.7,8,2.2,'#1e5674');u.E(-2,-2,3.5,.8,'rgba(120,190,220,.5)');u.R(3,-1.2,3,.5,'rgba(232,246,252,.4)')};
const sandgrund=(o,u)=>{u.E(0,-1.5,8,2.6,'#3a90b0');u.E(0,-1.6,6.4,1.8,'#c8b07a');u.E(-1,-1.8,3,.8,'#e0cc98');o.P(2,-1.6,'#f4e8d0');o.P(-3,-1.4,'#a88c58')};
const felsplatte=(o,u)=>{u.E(0,0,8,2,SCHATTEN);o.E(0,-2.5,7.5,3,'#8a857c');o.E(-1,-3.2,5.5,2,'#a8a398');o.R(-6,-1.2,12,.5,'#66625a');o.P(-3,-4,'#c4bfb2')};

/* ---------- Figuren (b: zweites Bild) ---------- */
function buckelwal(o,b){
  const R='#3e566e',D='#2c4054',L='#5a748c',W='#e8eef0';
  if(b){for(const [dx,h] of [[-1,6],[0,8],[1,6]])o.L(-11,-10,-11+dx*2.5,-10-h,GISCHT,.8);o.D(-11,-17,1.4,'rgba(232,246,252,.7)')}
  o.L(15,-4,20,-5,R,1.6);o.L(20,-5,24,-8.5,R,1.1);o.L(20,-5,24,-1.5,R,1.1);o.L(23,-8.5,24,-7,W,.4);
  o.E(0,-4,17,4.6,R);o.E(-1,-5.8,13,2.4,L);o.E(-2,-1.8,12,1.4,'#b8c4cc');for(let x=-13;x<4;x+=2)o.R(x,-2.2,.5,1.4,D);
  /* lange weiße Brustflosse */
  o.L(-6,-2.5,2,2,W,1.2);o.L(2,2,4,2.6,W,.8);o.L(-6,-3,1,1,'#c8d0d4',.4);
  for(const [x,y] of [[-15,-5],[-13,-6.2],[-11,-6.6],[-14,-3.6]])o.D(x,y,.6,D);
  o.R(4,-8.6,3,1.2,R);o.L(5,-9,7,-8,D,.5);
  auge(o,-10,-4.2);o.R(-17,-3.5,4,.5,D);
  wellen(o,0,17);
}
function walhai(o,b){
  const R='#4a6274',D='#34485a',L='#6a8296',B='#d8e0e4';const f=b?1:0;
  o.L(14,-4,18,-9-f,R,1.4);o.L(14,-4,17,-1+f,R,1.1);
  o.E(0,-4,15,4,R);o.E(-.5,-5.4,11,2,L);o.E(-1,-1.8,11,1.2,B);
  o.L(2,-7,5,-11,D,1);o.L(5,-11,6,-7,D,.6);o.L(9,-6.5,10.5,-8,D,.5);
  /* breiter flacher Kopf, Maul vorn quer */
  o.E(-12.5,-3.6,3.4,3,R);o.R(-16,-2.8,4,.6,D);
  /* helle Punkte und Streifen */
  for(let i=0;i<14;i++){const x=-11+((i*7)%22),y=-6.4+((i*3)%4)*.9;o.P(x,y,'#e8eef2')}
  for(const x of [-6,-2,2,6])o.L(x,-7.2,x+.6,-3,'rgba(232,238,242,.55)',.3);
  for(let i=0;i<4;i++)o.R(-9+i*1.2,-4,.3,1.8,D);
  auge(o,-14,-4.2);
  wellen(o,0,15);
}
function mantarochen(o,b){
  const R='#2e3440',D='#1e2228',L='#4a5260',W='#e8ecf0';const f=b?1.4:0;
  /* von oben: breite Flügel, Kopflappen vorn, dünner Schwanz hinten */
  o.L(0,-4,-4,-10-f,R,2.2);o.L(-4,-10-f,-2,-13-f,R,1);o.L(0,-4,-4,2+f,R,2.2);o.L(-4,2+f,-2,4+f,R,1);
  o.E(1,-4,5,3,R);o.E(.5,-4.8,3.6,1.6,L);o.L(-2,-6,-3,-10-f,L,.4);
  o.L(-3.5,-5.2,-6.5,-6,R,.6);o.L(-3.5,-2.8,-6.5,-2,R,.6);o.P(-6.5,-6.2,D);o.P(-6.5,-1.8,D);
  o.L(5,-4,13,-3.5,D,.3);o.P(-4.5,-4.5,W);o.P(-4.5,-3.5,W);
  o.L(-4,-10.5-f,-2.2,-13-f,W,.3);o.L(-4,2.5+f,-2.2,4.5+f,W,.3);
  wellen(o,0,8);
}
function schwertwal(o,b){
  const S='#1e2228',L='#3a4048',W='#f2f2ee';const y=b?-1:0;
  o.E(0,-3.5+y,11,3.2,S);o.E(-.5,-4.8+y,8,1.4,L);o.E(-2,-1.8+y,7,1,W);
  /* hohe Rückenflosse */
  o.L(1,-6+y,1.5,-14+y,S,1.2);o.L(1.5,-14+y,3.5,-6+y,S,1);o.P(1.4,-13+y,L);
  o.E(3.5,-5.6+y,2.4,.8,'#8a9098');
  o.E(-7,-4.4+y,2,1,W);auge(o,-8.5,-4.2+y);o.R(-11,-3+y,3,.5,L);
  o.L(10,-3.5+y,13,-5+y,S,.9);o.L(13,-5+y,14.5,-2.5+y,S,.7);
  if(b){o.P(-10,-7,GISCHT);o.P(-9,-8,GISCHT)}
  wellen(o,0,11);
}
function sardinenschwarm(o,b){
  const F=['#c8d4e0','#a8b8cc','#e4ecf4','#8aa0b8'];
  /* eine dichte silberne Wolke, die sich im zweiten Bild dreht */
  o.E(0,-4,11,4,'rgba(60,110,150,.35)');
  for(let i=0;i<22;i++){const a=i*2.4,r=Math.sqrt(i/22),x=Math.cos(a)*r*10+(b?Math.sin(i)*1.2:0),y=-4+Math.sin(a)*r*3.6;
    const s=(b&&i%3===0)?-1:1;o.L(x-1.2*s,y,x+1.2*s,y,F[i%4],.6);o.P(x+1.4*s,y-.3,F[1]);if(i%4===0)o.P(x-.8*s,y-.2,'#ffffff')}
  wellen(o,0,12);
}
function krake(o,b){
  const R='#b0583e',D='#864030',L='#d08060',S='#f0c0a8';
  for(let i=0;i<8;i++){const a=Math.PI*.15+i*Math.PI*.1,x0=Math.cos(a)*2.4,ex=Math.cos(a)*(7+(i%2)*2)+(b&&i%2?1:0),ey=-1+Math.sin(a)*.6;
    o.L(x0,-2.5,ex,ey,i%2?R:D,.9);o.L(ex,ey,ex+(i<4?-1.2:1.2),ey-1.2,R,.6);o.P(ex*.6,-1.4,S)}
  for(let i=0;i<8;i++){const x=-7+i*2;o.L(x,-1,x+(i%2?.8:-.8),.6,i%2?R:D,.8)}
  o.E(0,-6,4,4.2,R);o.E(-.8,-7.4,2.6,2.2,L);o.P(-1.6,-8.6,S);for(const [x,y] of [[1.5,-5],[-.5,-4],[2,-7.5]])o.P(x,y,D);
  auge(o,-2.6,-3.4);auge(o,1.8,-3.4);
}
function seepferdchen(o,b){
  const R='#a8783a',D='#7a5428',L='#d0a060',W='#f8f0dc';const y=b?-.6:0;
  /* aufrecht, Schwanz unten eingerollt, langer Rüssel nach links */
  o.L(1,-2+y,1.5,-7+y,R,1.6);o.E(.5,-7.5+y,2,2.4,R);o.E(0,-8+y,1.2,1.4,L);
  o.L(1.5,-2+y,1,0,R,.9);o.D(0,.3,1,R);o.D(.2,.2,.4,'rgba(0,0,0,0)');o.P(-.6,.6,D);
  o.D(-.5,-11+y,1.6,R);o.L(-1.6,-11+y,-4.6,-10.4+y,R,.6);o.R(-5,-10.8+y,.8,.8,D);
  for(let i=0;i<4;i++)o.R(.4,-11.5+y+i*1.8,1.4,.4,D);
  o.L(-.5,-12.4+y,.2,-13.6+y,D,.4);o.L(.6,-12+y,1.4,-13+y,D,.4);
  for(const [x,yy] of [[2,-6],[.2,-8.6],[1.8,-4],[-.6,-10.4],[1.2,-9.6]])o.P(x,yy+y,W);
  o.L(2.6,-8+y,3.6,-6+y,'rgba(240,220,170,.7)',.4);
  auge(o,-1,-11.4+y);
  wellen(o,0,4);
}
function muraene(o,b){
  const R='#5a6a32',D='#3e4a20',L='#8a9a4a',F='#8a857c';
  /* schaut aus einer Felsspalte, der Körper verschwindet darin */
  o.E(3,-3.5,7,4,F);o.E(2,-4.4,5.6,2.6,'#a8a398');o.E(1,-3,2.6,2.4,'#3a3630');
  const h=b?1:0;
  o.L(1,-3,-3,-6-h,R,1.6);o.E(-4.5,-6.6-h,2.6,1.5,R);o.E(-4.8,-7.2-h,1.8,.7,L);
  for(const [x,y] of [[-1,-4.6],[-2.6,-5.8],[-4,-6.2]])o.P(x,y-h,D);
  o.L(-7,-6.2-h,-4.5,-5.4-h,D,.4);if(b)o.R(-6.8,-5.9-h,1.6,.6,'#c86a5a');
  auge(o,-5.6,-7.4-h);
  o.L(6,-6.5,7,-9,'#c86aa8',.5);o.D(8,-4,.9,'#f0a050');o.P(-2,-1,'#e86a8a');
}
function seehund(o,b){
  const R='#8a8478',D='#5e5a50',L='#b0aa9c',P='#4a463e';
  /* liegt auf der Seite, hebt im zweiten Bild Kopf und Schwanz */
  o.E(1,-3,8,2.8,R);o.E(.5,-4.2,6,1.4,L);o.L(8,-3,11,-4-(b?1:0),R,1);o.L(11,-4-(b?1:0),12.5,-5-(b?1.5:0),D,.6);o.L(11,-4-(b?1:0),12.5,-2.6,D,.6);
  for(const [x,y] of [[-2,-4],[2,-3.6],[4,-4.4],[0,-2.4],[5,-2.6],[-3,-2.6]])o.P(x,y,P);
  const k=b?-1:0;o.D(-7,-4.6+k,2.6,R);o.E(-7.6,-5.4+k,1.6,1,L);o.E(-9.2,-3.8+k,1.2,.9,L);
  auge(o,-7.8,-5+k);o.P(-10.2,-4+k,O);o.P(-9.4,-3.2+k,D);o.L(-3,-1.6,-5,-.4,D,.6);
}
function silbermoewe(o,b){
  const W='#f6f6f2',G='#a8b0b8',GD='#7a828a',S='#2a2a2a';
  o.R(-1,-3,.8,3,'#e8a8a0');o.R(1,-3,.8,3,'#e8a8a0');
  o.E(.5,-5.5,3.6,2.4,W);
  if(b){o.L(0,-6.5,-5,-10,G,1);o.L(-5,-10,-6.5,-8,G,.6);o.L(1,-6.5,6,-10.5,G,1);o.L(6,-10.5,7.5,-8.5,S,.6)}
  else{o.E(1.5,-6.2,3,1.4,G);o.L(3.5,-6.2,6,-5.6,S,.7);o.P(5,-5,W)}
  o.D(-2.5,-8.2,1.8,W);auge(o,-3,-8.6);o.L(-4.2,-8,-6.4,-7.6,'#e8c040',.6);o.P(-5.6,-7.4,'#d8402a');
}

const T={
  'Buckelwal':{spur:ringe,heim:tiefwasser,fig:buckelwal,wasser:true},
  'Walhai':{spur:ringe,heim:tiefwasser,fig:walhai,wasser:true},
  'Mantarochen':{spur:ringe,heim:sandgrund,fig:mantarochen,wasser:true},
  'Schwertwal':{spur:ringe,heim:tiefwasser,fig:schwertwal,wasser:true},
  'Sardinenschwarm':{spur:ringe,heim:tiefwasser,fig:sardinenschwarm,wasser:true},
  'Gemeiner Krake':{spur:ringe,heim:riffstein,fig:krake,wasser:true},
  'Langschnäuziges Seepferdchen':{spur:ringe,heim:riffstein,fig:seepferdchen,wasser:true},
  'Muräne':{spur:ringe,heim:riffstein,fig:muraene,wasser:true},
  'Seehund':{spur:schwimmfuss,heim:felsplatte,fig:seehund},
  'Silbermöwe':{spur:schwimmfuss,heim:klippennest,fig:silbermoewe}
};
const GROSS={'Buckelwal':{b:64,h:44,fuss:4},'Walhai':{b:56,h:36,fuss:4},'Schwertwal':{b:40,h:40,fuss:4},'Sardinenschwarm':{b:40,h:30,fuss:4}};
export const MEER_TIERE_NEU=Object.fromEntries(Object.entries(T).map(([n,t])=>[n,tierEintrag(n,{...t,fig:(o,b,w)=>schattiere(o,u=>t.fig(u,b,w))},GROSS[n])]));
/* Diese Tiere zeigen sich meist als Schatten unter der Oberfläche (karte.js) */
export const UNTER_WASSER=new Set(['Buckelwal','Walhai','Mantarochen','Wal']);

/* ---------- Bauwerke auf offenem Wasser ---------- */
const MW={rand:'#7ac8dc',m:'#2e86aa',d:'#226e90',l:'#6abcd4',ll:'#e0f6fc'};
const HOLZ={m:'#9a7448',d:'#6e5030',l:'#c09a68'},ROT={m:'#b0483a',d:'#86342a',l:'#d06a52'},WEISS={m:'#ece8e0',d:'#c4beb4',l:'#faf8f2'};
const PFAHL='#5a3e28';
function see(u,rx,ry=3.4,y=-1.5){if(istTrocken()){u.E(0,y,rx+1,ry+.8,'rgba(120,96,52,.28)');return}
  u.E(0,y,rx+1.2,ry+1,'rgba(232,246,252,.35)');u.E(0,y,rx,ry,MW.m);u.E(1.5,y-.3,rx*.6,ry*.5,MW.d);u.R(-rx*.7,y-1,3,.5,MW.l);u.R(rx*.35,y+.8,3,.5,MW.l);u.R(-rx*.15,y+1.4,2,.5,MW.ll)}
/* Wasserlinie am Rumpf: halb durchsichtig, darum ohne Rand */
const linie=(o,x,w,y=-1.2)=>{o.R(x-w,y,w*2,.6,'rgba(232,246,252,.55)');o.R(x-w*.6,y+.6,w*1.2,.4,'rgba(232,246,252,.3)')};
const mitLicht=bau=>({...bau,stufen:bau.stufen.map((f,i)=>i<2?f:(o,u)=>schattiere(o,v=>f(v,u)))});

const TAUCHERFLOSS=mitLicht(meerbau({breite:14,hoehe:12,bett:u=>see(u,15,3.4),
  grund:o=>{for(let i=0;i<4;i++)o.R(-12+i*6,-3,4,2,i%2?HOLZ.d:HOLZ.m)},
  koerper(o,u,stufe){for(const x of [-11,9])o.E(x,-1.6,2.6,1.4,'#d8d0c0');
    for(let i=0;i<8;i++){o.R(-12+i*3,-4,2.8,2,i%2?HOLZ.d:HOLZ.m);o.R(-12+i*3,-4,2.8,.4,HOLZ.l)}
    if(stufe>=2){o.R(-8,-11,.6,7,PFAHL);o.R(5,-11,.6,7,PFAHL);o.R(-8.6,-11.6,14.6,1,'#e8603a');o.R(-8.6,-11.6,14.6,.4,'#f08a5a');
      o.R(-6,-7,3,3,'#3a4a5a');o.R(-5.6,-6.6,2.2,.8,'#5a7a8a')}
    linie(o,0,13)},
  zier:o=>{o.L(10,-4,12,-1,'#c8b890',.3);o.D(12,-1,1,'#e84a3a');o.R(1,-6,2.4,2,'#f0c040');o.R(-2,-5.4,2,1.4,'#2a3a4a');o.L(-1,-5.4,-1,-7.4,'#2a3a4a',.3)}}));
const TAUCHERGLOCKE=mitLicht(meerbau({breite:12,hoehe:18,bett:u=>see(u,13,3.4),
  grund:o=>{o.E(0,-1.6,6,1.6,'#5a6a72');o.L(0,-2,0,-6,'#4a4a4a',.3)},
  koerper(o,u,stufe){/* Floß mit Galgen, daran hängt die Glocke halb im Wasser */
    for(let i=0;i<6;i++){o.R(-10+i*3.4,-3.4,3.2,1.8,i%2?HOLZ.d:HOLZ.m);o.R(-10+i*3.4,-3.4,3.2,.4,HOLZ.l)}
    o.L(-6,-3.4,-4,-16,PFAHL,.8);o.L(-4,-16,4,-16,PFAHL,.8);o.L(4,-16,4,-11,'#4a4a4a',.3);
    if(stufe>=2){o.E(4,-7,3.4,3.8,'#b08a40');o.E(3,-8.4,2,1.8,'#d8b060');o.R(.6,-4,6.8,1,'#8a6a2a');
      o.D(4,-7.4,1.2,'#3a5a6a');o.D(3.6,-7.8,.5,'#a8d8e8')}
    linie(o,4,4.5,-3.2);linie(o,0,11)},
  zier:o=>{o.L(-9,-3.4,-12,-8,'#c8b890',.3);o.D(-8,-6,1.3,'#e84a3a');for(const [x,y] of [[7,-11],[8,-13],[6.5,-14.5]])o.P(x,y,'#e0f6fc')},
  lichter:[[4,-8,4,'255,220,150']]}));
const FISCHERBOOT=mitLicht(meerbau({breite:16,hoehe:22,bett:u=>see(u,16,3.4),
  grund:o=>{o.E(0,-1.8,4,1.2,'#5a5a5a');o.L(0,-2,-6,-1,'#6a6a6a',.3)},
  koerper(o,u,stufe){/* Rumpf mit Bug nach links, Kajüte hinten */
    o.R(-11,-5,20,3.6,'#2e5a7a');o.L(-11,-5,-14,-6.6,'#2e5a7a',1);o.R(-11,-5,20,.8,'#4a7aa0');o.R(-10,-2.2,19,.8,'#1e3e5a');o.R(-12,-6.6,22,1,WEISS.m);
    if(stufe>=2){o.R(2,-11,7,5,WEISS.m);o.R(2,-11,7,.6,WEISS.l);o.R(3,-9.6,2,2,'#3a5a6a');o.R(6,-9.6,2,2,'#3a5a6a');o.R(1.4,-12,8.2,1,ROT.m);
      o.R(-4,-20,.7,14,PFAHL);o.L(-4,-19,-12,-7,'#8a7a68',.25);o.L(-3.4,-19,8,-12,'#8a7a68',.25)}
    linie(o,0,14)},
  zier:o=>{for(let i=0;i<4;i++)o.L(-10+i*1.6,-6.6,-11+i*2,-9,'#5a6a6a',.25);o.R(-11,-9.6,5,1,'#5a6a6a');o.D(-13,-1,1,'#e8603a');laterne(o,9,-12,true);moewe(o,-8,-22)},
  lichter:[[9,-16.5,3]]}));
const FAHRWASSERTONNE=mitLicht(meerbau({breite:7,hoehe:14,bett:u=>see(u,8,2.8),licht:[0,-14,6,'120,220,120'],
  grund:o=>{o.E(0,-1.6,3.5,1.2,'#4a4a4a');o.L(0,-1.6,-4,-.6,'#6a6a6a',.3)},
  koerper(o,u,stufe){o.E(0,-2.2,4.2,1.8,'#2a7a4a');o.E(0,-2.8,3.6,1,'#3a9a5a');
    o.L(-2.6,-3,-1,-11,'#2a7a4a',1.2);o.L(2.6,-3,1,-11,'#2a7a4a',1.2);o.R(-2,-9,4,6,'#2a7a4a');o.R(-1.6,-7,3.2,1.4,WEISS.m);o.R(-2,-9,.6,6,'#4aaa6a');
    linie(o,0,5)},
  zier:o=>{o.R(-1,-13.6,2,2,'#2a2a2a');o.R(-.6,-13.2,1.2,1.2,'#9aff9a');o.R(-1.4,-14,2.8,.5,'#2a2a2a');o.L(0,-11,0,-12,'#2a2a2a',.3)}}));
const MUSCHELFARM=mitLicht(meerbau({breite:18,hoehe:10,bett:u=>see(u,18,3.8),
  grund:o=>{for(const x of [-14,-5,4,13])o.R(x,-5,.8,4,PFAHL)},
  koerper(o,u,stufe){/* Pfähle mit Leinen, daran hängen Muscheltrauben, dazwischen Bojen */
    for(const x of [-14,-5,4,13]){o.R(x,-8,1,7,PFAHL);o.R(x,-8,.4,7,'#8a6a48');o.R(x-.2,-1.6,1.4,.6,'#3a5a6a')}
    o.L(-14,-7.6,14,-7.6,'#c8b890',.25);if(stufe>=2)o.L(-14,-5.6,14,-5.6,'#c8b890',.25);
    for(let i=0;i<9;i++){const x=-12+i*3;o.L(x,-7.6,x,-4.6,'#c8b890',.2);o.E(x,-3.8,.8,1.2,'#2a2a3a');o.P(x-.3,-4.2,'#5a5a7a')}
    for(const x of [-9.5,-.5,8.5])o.D(x,-2,1,'#e8803a');linie(o,0,16)},
  zier:o=>{moewe(o,-3,-14);o.E(13.5,-9,1.4,1,WEISS.m);o.P(12.6,-9.4,'#2a2a2a');o.P(12,-9,'#e8c040')}}));
const FEUERSCHIFF=mitLicht(meerbau({breite:18,hoehe:26,bett:u=>see(u,19,3.8),licht:[1,-24,9,'255,220,140'],
  grund:o=>{o.R(-12,-3.6,24,2,ROT.d);o.L(-12,-3,-15,-4,ROT.d,1)},
  koerper(o,u,stufe){/* roter Rumpf, weiße Schrift weggelassen, Laternenmast in der Mitte */
    o.R(-13,-6,26,4.4,ROT.m);o.L(-13,-6,-16,-7.6,ROT.m,1.2);o.R(-13,-6,26,.8,ROT.l);o.R(-12,-2.2,25,.8,ROT.d);o.R(-14,-7.6,28,1,WEISS.m);
    for(let x=-9;x<12;x+=4)o.D(x,-4,.6,'#f8e8c8');
    if(stufe>=2){o.R(6,-12,6,4.4,WEISS.m);o.R(6,-12,6,.6,WEISS.l);o.R(7,-10.6,1.6,1.6,'#3a5a6a');o.R(9.6,-10.6,1.6,1.6,'#3a5a6a');
      o.R(.4,-22,1.2,14.4,'#4a4a4a');o.R(.8,-22,.4,14.4,'#7a7a7a');o.L(1,-21,-12,-8,'#6a6a6a',.25);o.L(1,-21,13,-8,'#6a6a6a',.25)}
    linie(o,0,16)},
  zier:o=>{o.R(-1.4,-25.4,4.8,3.6,'#2a2a2a');o.R(-.8,-24.8,3.6,2.4,'#ffe08a');o.R(-1.8,-26,5.6,.8,'#2a2a2a');o.R(.2,-27,1.6,1,'#2a2a2a');
    o.R(-10,-10,.6,3,'#4a4a4a');o.R(-10.6,-10.6,1.8,.8,'#e8603a');o.L(-13,-6,-17,-1,'#6a6a6a',.3)},
  lichter:[[9,-11,3]]}));
export const MEER_BAUWERKE_NEU={'Taucherfloß':TAUCHERFLOSS,'Taucherglocke':TAUCHERGLOCKE,'Fischerboot vor Anker':FISCHERBOOT,
  'Fahrwassertonne':FAHRWASSERTONNE,'Muschelfarm':MUSCHELFARM,'Feuerschiff':FEUERSCHIFF};
