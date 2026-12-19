/* Tiere der Urzeit (Paket 13, seit Paket 18 mit echten Namen und neu gezeichnet).
   Seit Paket 18 deutlich naturnäher: echte Körperform und Merkmale (Hals, Nackenschild, Platten, Keule, Kamm, Segel),
   gedämpfte Erdfarben, Licht von oben links, kleine dunkle Augen, Hautstruktur aus Tupfen. Größen nach der Wirklichkeit,
   aber gestaucht: kleine Tiere sind größer als echt (sonst sähe man sie nicht), Sauropoden sind riesig.
   Grober Maßstab bis etwa 10 Meter: 1 Einheit (2 Pixel) gleich 25 Zentimeter, darüber wächst es langsamer.
   Format wie tiere.js (tierEintrag): Spuren, Unterschlupf, scheu, bleibt.
   Tiere schauen nach links, Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln. */
import {SCHATTEN,O,WASSER as Wa,STEIN as S} from './farben.js';
import {tierEintrag} from './tiere.js';
import {schattiere} from './neustil.js';

const AUGE='#fff6e0';
/* Seit 21e: weiche Wasserlinie ohne Umriss (halb durchsichtig, darum zieht pinsel.js keinen Rand), vorher ein harter weißer Balken */
const wellen=(o,x,w)=>{o.E(x,-1.2,w*.85,1.3,'rgba(232,246,252,.22)');o.R(x-w*.7,-1.5,w*.45,.5,'rgba(232,246,252,.5)');o.R(x+w*.2,-.9,w*.35,.5,'rgba(232,246,252,.4)')};
const beine=(o,xs,y,h,w,f)=>xs.forEach(x=>o.R(x,y,w,h,f));
/* Flecken auf dem Rücken, fest gestreut */
const flecken=(o,pts,f)=>pts.forEach(([x,y])=>o.P(x,y,f));

/* ---------- Spuren und Unterschlupf ---------- */
/* Dreizehige Spuren, groß oder klein */
const dreizeh=(gross=false)=>(u,info)=>{
  const f=info.gebietArt==='vulkan'?'#2a2224':info.gebietArt==='kueste'?'#8a6a3a':'#3a2a16';
  const k=gross?1.6:1;
  for(let i=0;i<(gross?5:8);i++){const x=-11+i*(gross?5:3),y=-.5-i*(gross?1.6:1.1)+(i%2?1.6:-.6);
    u.L(x,y,x-1.2*k,y-1.6*k,f,.5*k);u.L(x,y,x,y-2*k,f,.5*k);u.L(x,y,x+1.2*k,y-1.6*k,f,.5*k);u.E(x,y,.7*k,.5*k,f)}
};
const schleifspur=u=>{for(let i=0;i<9;i++){const x=-12+i*3;u.R(x,-1-i*.6,2.5,.8,'#5a4a32');if(i%2)u.R(x+1,-2.2-i*.6,.6,.6,'#5a4a32')}};
/* Nest mit Eiern im Sand */
const nest=(eier=['#e8dcc0','#d8c8a0','#f0e6d0'],tupfen='#8a7a5a')=>(o,u)=>{u.E(0,0,8,2,SCHATTEN);
  o.E(0,-2,7.5,2.8,'#8a6a40');o.E(0,-2.5,6,2,'#6a4e2c');for(let i=0;i<10;i++)o.R(-7+i*1.5,-3.2+(i%2)*.6,1.4,.5,'#a07a48');
  eier.forEach((f,i)=>{const x=-2.5+i*2.5;o.E(x,-4,1.3,1.8,f);o.P(x-.5,-5,'#ffffff');o.P(x+.3,-3.5,tupfen)})};
const farnversteck=(o,u)=>{u.E(0,0,8,2,SCHATTEN);for(let i=0;i<7;i++){const a=-1.3+i*.43,l=7+(i%2)*2;o.L(0,-1,Math.sin(a)*l,-1-Math.cos(a)*l*.8,i%2?'#4a8a34':'#5a9a3a',.8);
  for(let k=2;k<l;k+=1.5){const x=Math.sin(a)*k,y=-1-Math.cos(a)*k*.8;o.P(x-.7,y,'#6aaa44');o.P(x+.7,y,'#3a7a2a')}}};
const tuempel=(o,u)=>{u.E(0,-1.5,7,3,Wa.ufer);u.E(0,-1.8,6.2,2.5,Wa.m);u.R(-3,-2.5,2,.5,Wa.l);for(let i=0;i<4;i++)o.L(4.5+i*.8,-1,5+i*.8,-6-i,'#5a8a38',.5)};
const felsspalt=(o,u)=>{u.E(0,0,8,2,SCHATTEN);o.E(0,-4,7,4.5,'#5a5250');o.E(-1,-4.5,6,3.8,'#6e6664');o.E(-2.5,-6.5,2.5,1.2,'#8a8280');o.E(.5,-3,1.6,2.6,'#1e1a1a')};
const loch=(o,u)=>{u.E(0,0,7,2,SCHATTEN);o.E(0,-1.5,6,2.4,'#7a6040');o.E(0,-1.8,4.5,1.6,'#8f7450');o.E(-.5,-1.5,2.2,1.2,'#2a2018')};
const lavaspalt=(o,u)=>{u.E(0,0,8,2,SCHATTEN);o.E(0,-2,7,2.4,'#3a3234');o.L(-5,-2,5,-2.5,'#f08030',1);o.L(-3,-2,-1,-1,'#ffd070',.5);o.P(2,-2.5,'#ffe0a0')};

/* ---------- Werkzeug für naturnahe Formen (seit Paket 18) ---------- */
/* Fester Zufall für Hauttupfen, damit jede Grafik immer gleich aussieht */
const zz=(a,b)=>{const t=Math.sin(a*127.1+b*311.7)*43758.5453;return t-Math.floor(t)};
/* Röhre entlang Punkten [x, y, r]: für Hälse, Schwänze, Beine und Rümpfe. Drei Lagen: Schattenseite unten,
   Grundton, Licht oben links. c: {d, m, l} */
function rohr(o,pts,c,{licht=true,schritt=.35}={}){
  const lagen=[[c.d,0,0,1],[c.m,-.1,-.28,.86]];if(licht&&c.l)lagen.push([c.l,-.22,-.62,.4]);
  for(const [f,ox,oy,k] of lagen)for(let i=0;i<pts.length-1;i++){
    const [x1,y1,r1]=pts[i],[x2,y2,r2]=pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)/schritt));
    for(let j=0;j<=n;j++){const t=j/n,r=(r1+(r2-r1)*t)*k;if(r<.3&&k<1)continue;
      o.E(x1+(x2-x1)*t+ox*r1,y1+(y2-y1)*t+oy*r1,Math.max(.5,r),Math.max(.5,r),f)}
  }
}
/* Rumpf als Ellipse mit Schattenseite und Licht */
function rumpf(o,cx,cy,rx,ry,c){
  o.E(cx,cy,rx,ry,c.d);o.E(cx-rx*.04,cy-ry*.16,rx*.95,ry*.8,c.m);
  if(c.l)o.E(cx-rx*.2,cy-ry*.52,rx*.58,ry*.32,c.l);
  if(c.b)o.E(cx+rx*.05,cy+ry*.55,rx*.7,ry*.22,c.b);
}
/* Hauttupfen in einer Ellipse */
function tupfen(o,cx,cy,rx,ry,f,n,saat=1){
  for(let i=0;i<n;i++){const a=zz(i,saat)*Math.PI*2,e=Math.sqrt(zz(saat,i+7)),x=cx+Math.cos(a)*rx*e*.9,y=cy+Math.sin(a)*ry*e*.9;o.P(x,y,f)}
}
/* Kleines Auge: dunkler Punkt, darüber eine helle Braue */
const auge=(o,x,y,braue)=>{o.P(x,y,'#140e08');o.P(x+.5,y,'#140e08');if(braue)o.R(x-.5,y-.5,1.5,.5,braue)};
/* Bein als Röhre mit Fuß */
function bein(o,x,y,h,w,c,fuss=0){rohr(o,[[x,y,w],[x+fuss*.3,y+h*.55,w*.85],[x,y+h-w*.5,w*.75]],c,{licht:false});o.E(x-.3,y+h-.3,w*1.05,.6,c.d)}
const dunkler=(c,k=.75)=>({d:mische(c.d,'#000000',.25),m:mische(c.m,'#000000',1-k),l:c.m});
function mische(a,b,k){const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const x=h(a),y=h(b);
  return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')}

/* ---------- Figuren (b: zweites Bild) ---------- */
/* Brachiosaurus: Vorderbeine länger als die Hinterbeine, der Rücken steigt nach vorn an, Hals steil nach oben,
   kleiner Kopf mit Höcker über der Nase. Im zweiten Bild senkt er den Hals. Jura, etwa 22 Meter. */
function brachiosaurus(o,b,_w,c={d:'#5a5a46',m:'#7c7a5e',l:'#a09c7a',b:'#8a866a'}){
  const f=dunkler(c);
  bein(o,10,-14,14,2.4,f);bein(o,-8,-20,20,2.6,f);
  rohr(o,[[12,-17,3.6],[20,-13,2.6],[28,-8,1.6],[34,-5,.8]],c);
  rumpf(o,2,-22,13,7.5,c);
  tupfen(o,2,-24,11,5,'#5e5c48',22,3);
  bein(o,13,-14,14,2.6,c);bein(o,-5,-19,19,2.8,c);
  const hx=b?-28:-16,hy=b?-26:-56;
  rohr(o,b?[[-8,-24,4],[-14,-30,3],[-22,-28,2.2],[hx+1,hy+1.5,1.6]]:[[-8,-24,4],[-11,-34,2.8],[-14,-46,2.2],[hx+1,hy+1.5,1.6]],c);
  o.E(hx,hy,2.6,1.6,c.m);o.E(hx+.2,hy-.6,2.2,.8,c.l);o.R(hx-3.4,hy-.3,1.6,1.6,c.m);o.E(hx+.4,hy-1.6,1.4,1,c.m);
  auge(o,hx-.6,hy-.7,c.l);o.R(hx-3.4,hy+.9,2.4,.5,c.d);
}
/* Argentinosaurus: einer der größten Sauropoden, Kreide, etwa 35 Meter. Massig, Hals nach vorn, langer Schwanz. */
function argentinosaurus(o,b,_w,c={d:'#5e5244',m:'#80725c',l:'#a4967a',b:'#8c7e66'}){
  const f=dunkler(c),s=b?1.5:0;
  bein(o,14+s,-19,19,3.4,f);bein(o,-12-s,-21,21,3.4,f);
  rohr(o,[[18,-24,5],[30,-18,3.6],[42,-10,2],[50,-5,.9]],c);
  rumpf(o,2,-28,20,10,c);
  for(let i=0;i<7;i++)o.R(-14+i*5,-38+Math.abs(i-3)*.6,3,.5,'#958870');
  tupfen(o,2,-29,17,7,'#605444',40,9);
  bein(o,18-s,-19,19,3.6,c);bein(o,-8+s,-21,21,3.6,c);
  const hx=b?-44:-40,hy=b?-30:-44;
  rohr(o,[[-14,-31,5.4],[-24,-38,3.6],[-33,-42,2.6],[hx+2,hy+1,1.9]],c);
  o.E(hx,hy,3,1.8,c.m);o.E(hx+.3,hy-.7,2.4,.8,c.l);o.R(hx-3.6,hy-.4,1.8,1.8,c.m);auge(o,hx-.6,hy-.8,c.l);o.R(hx-3.6,hy+1,2.6,.5,c.d);
}
/* Lessemsaurus: früher großer Sauropodomorph aus der Trias, mit hohen Dornfortsätzen auf dem Rücken. Etwa 9 Meter. */
function lessemsaurus(o,b,_w,c={d:'#6a4a34',m:'#8c6648',l:'#ae8a68',b:'#9a7656'}){
  const f=dunkler(c);
  bein(o,4,-10,10,1.9,f);bein(o,-6,-9,9,1.5,f);
  rohr(o,[[7,-13,3],[14,-10,2],[21,-6,1.1],[25,-4,.5]],c);
  rumpf(o,1,-13,8,4.8,c);
  for(let i=0;i<9;i++){const x=-6+i*1.6,h=1.4+Math.sin(i/8*Math.PI)*1.6;o.R(x,-17.6-h+Math.abs(i-4)*.2,.9,h,c.d);o.R(x,-17.6-h+Math.abs(i-4)*.2,.5,h,c.m)}
  tupfen(o,1,-14,7,3,'#6a4a34',14,5);
  bein(o,6,-10,10,2,c);bein(o,-4,-9,9,1.6,c);
  const hx=b?-18:-15,hy=b?-10:-21;
  rohr(o,[[-6,-14,2.8],[-10,-17,2],[hx+1.5,hy+.5,1.3]],c);
  o.E(hx,hy,2,1.3,c.m);o.R(hx-2.6,hy-.3,1.2,1.2,c.m);auge(o,hx-.4,hy-.5,c.l);o.R(hx-2.6,hy+.7,2,.5,c.d);
}
/* Triceratops: großer knöcherner Nackenschild mit Zacken, zwei lange Hörner über den Augen, ein kurzes auf der Nase,
   Hornschnabel. Kreide, etwa 9 Meter. */
function triceratops(o,b,_w,c={d:'#5c4a34',m:'#7e6648',l:'#a08664',schild:'#8a6a48',rand:'#5a3e28',horn:'#e6dcc4'}){
  const f=dunkler(c),y=b?1:0;
  bein(o,7,-6,6,1.8,f);bein(o,-6,-6,6,1.8,f);
  rohr(o,[[9,-8,2.6],[15,-6,1.4],[18,-5,.6]],c);
  rumpf(o,2,-9,9,5,c);tupfen(o,2,-10,7,3,c.d,16,4);
  bein(o,9,-6,6,2,c);bein(o,-4,-6,6,2,c);
  /* Nackenschild hinter dem Kopf */
  o.E(-7,-14+y,4.6,6,c.rand);o.E(-7.2,-14.3+y,3.9,5.3,c.schild);o.E(-7.6,-16+y,2.4,2.6,mische(c.schild,'#ffffff',.18));
  for(let a=0;a<9;a++){const w=-2.7+a*.6;o.P(-7+Math.cos(w)*4.8,-14+y+Math.sin(w)*6.2,c.horn)}
  /* Kopf */
  rumpf(o,-10,-9+y,4,3,c);o.E(-13.6,-8+y,1.6,1.6,c.m);o.R(-15.6,-8.4+y,1.6,1.6,c.d);
  auge(o,-10.5,-10.5+y,c.l);
  o.L(-10.5,-11.5+y,-16.5,-15+y,c.horn,.8);o.L(-12,-11+y,-17.2,-13.5+y,mische(c.horn,'#000000',.2),.6);o.L(-14,-9.6+y,-15.2,-11.4+y,c.horn,.6);
}
/* Stegosaurus: kleiner Kopf tief am Boden, Rücken über der Hüfte am höchsten, zwei Reihen versetzter Platten,
   vier Stacheln am Schwanzende. Hinterbeine länger. Jura, etwa 9 Meter. */
function stegosaurus(o,b,_w,c={d:'#4e5236',m:'#6e7450',l:'#92986e',platte:'#9a6a3e',platteD:'#6a4428',platteL:'#c08a58'}){
  const f=dunkler(c);
  bein(o,5,-9,9,2,f);bein(o,-6,-6,6,1.6,f);
  rohr(o,[[8,-11,2.8],[14,-8,1.6],[19,-6,.8]],c);
  for(const [a,bb] of [[17,-6.5],[18.5,-6]]){o.L(a,bb,a+1.6,bb-3.6,c.platteL,.5);o.L(a+.4,bb,a+2.4,bb-2.2,'#e0d6bc',.5)}
  /* Platten: hintere Reihe dunkler, vordere heller, rautenförmig */
  const reihe=(dx,f1,f2,k)=>{for(let i=0;i<8;i++){const x=-6+i*2.2+dx,t=i/7,h=(2.2+Math.sin(t*Math.PI)*4.2)*k,y=-12.5-Math.sin(t*Math.PI)*2.4;
    o.E(x,y-h*.5,1.1+h*.18,h*.55,f1);o.E(x-.3,y-h*.58,.6+h*.1,h*.36,f2)}};
  reihe(1,c.platteD,c.platte,.9);
  rumpf(o,1,-10,8.5,4.6,c);tupfen(o,1,-11,7,3,c.d,14,6);
  reihe(0,c.platte,c.platteL,1);
  bein(o,7,-9,9,2.2,c);bein(o,-4,-6,6,1.8,c);
  const hy=b?-2.5:-4;rohr(o,[[-6,-8,2.2],[-9,-5.5,1.4],[-11.5,hy,1.1]],c);
  o.E(-12.5,hy,1.6,1,c.m);auge(o,-12.6,hy-.5);o.P(-14,hy+.3,c.d);
}
/* Ankylosaurus: breit und flach, Rücken mit Knochenplatten in Reihen, Stacheln an der Seite, große Knochenkeule am
   Schwanz, kleine Hörner hinten am Kopf. Kreide, etwa 7 Meter. */
function ankylosaurus(o,b,_w,c={d:'#4a4234',m:'#6c6248',l:'#908462',platte:'#a89a76',dorn:'#d8ccae'}){
  const f=dunkler(c),sw=b?-1.5:0;
  bein(o,6,-4,4,1.7,f);bein(o,-6,-4,4,1.7,f);
  rohr(o,[[8,-5,2],[14,-4+sw*.5,1.2],[17,-3.5+sw,.8]],c,{licht:false});
  o.E(18.5,-3.5+sw,2.4,1.8,c.d);o.E(18.3,-3.9+sw,2,1.4,c.platte);o.P(17.5,-4.6+sw,c.dorn);
  rumpf(o,1,-6.5,9.5,4,c);
  for(let r=0;r<3;r++)for(let i=0;i<7;i++){const x=-6.5+i*2.2+(r%2)*1.1,y=-9.6+r*1.5;o.E(x,y,.8,.5,c.platte);o.P(x-.3,y-.3,c.dorn)}
  for(let i=0;i<6;i++){const x=-6+i*2.6;o.L(x,-4.8,x-.6,-3.2,c.dorn,.5)}
  bein(o,8,-4,4,1.9,c);bein(o,-4,-4,4,1.9,c);
  rumpf(o,-10,-5.5,3,2.4,c);o.R(-13.4,-5.6,1.4,1.4,c.m);o.L(-8.4,-7.2,-7,-8.4,c.dorn,.5);o.L(-8.6,-4.4,-7.2,-3.6,c.dorn,.5);
  auge(o,-11,-6.5,c.l);
}
/* Parasaurolophus: Entenschnabel und eine lange, nach hinten gebogene Röhre auf dem Kopf. Kreide, etwa 9 Meter. */
function parasaurolophus(o,b,_w,c={d:'#4e5038',m:'#6e7252',l:'#929676',b:'#a8a284',kamm:'#8a5434',kammL:'#b07448',streif:'#555a3c'}){
  const f=dunkler(c);
  /* hinteres Paar: kräftiger Oberschenkel, schräges Schienbein, langer Fuß. Vorne dünne, kürzere Arme. */
  const hinten=(x,k)=>{rohr(o,[[x,-13,3.2],[x+1.4,-7.5,1.9],[x-.4,-2.4,1.2],[x-.8,-.6,1]],k,{licht:false});o.E(x-1.8,-.4,2,.6,k.d)};
  const vorn=(x,k)=>{rohr(o,[[x,-10,1],[x-.6,-5.2,.75],[x-.2,-.8,.65]],k,{licht:false});o.E(x-.7,-.3,1,.5,k.d)};
  hinten(5,f);vorn(-3.4,f);
  rohr(o,[[8,-14,3],[15,-11.5,2],[22,-8.5,1.1],[27,-7,.45]],c);
  rohr(o,[[6,-14,4.4],[1,-12.8,4.4],[-3.5,-11.2,3.4]],c);
  o.E(1,-10,5.5,1.4,c.b);for(let i=0;i<5;i++)o.R(-1.5+i*2.2,-17.2+i*.3,.6,2.6,c.streif);
  tupfen(o,2,-13,5,2.4,c.d,12,21);
  hinten(7,c);vorn(-1.8,c);
  const hy=b?-8:-18,hx=b?-12:-10;
  rohr(o,[[-4,-13,2.4],[-6.5,(hy-13)/2-1,1.7],[hx+1,hy+.5,1.4]],c);
  o.E(hx,hy,2.4,1.6,c.m);o.R(hx-4,hy-.2,2.4,1.4,'#c8ba92');o.R(hx-4,hy+.9,2.4,.5,'#8e8264');auge(o,hx-.3,hy-.6,c.l);
  rohr(o,[[hx+.6,hy-1.4,.9],[hx+4,hy-3.6,.8],[hx+8.5,hy-4.6,.7]],{d:c.kamm,m:c.kammL,l:'#c88c5a'},{licht:false});
}
/* Compsognathus: klein und schlank, Läufer auf zwei Beinen, langer Schwanz, langer Hals. Jura, etwa 1 Meter. */
function compsognathus(o,b,_w,c={d:'#6a5232',m:'#8e744a',l:'#b09468',streif:'#5a4428'}){
  const s=b?1:0;
  o.L(-.5,-3.5,-1.5-s,0,c.d,.5);o.R(-2.5-s,-.5,1.6,.5,c.d);
  rohr(o,[[1.5,-4.5,1],[6,-5,.6],[10,-5.4,.3]],c,{schritt:.25});
  rumpf(o,0,-4.4,2.4,1.5,c);o.R(-1,-5.6,.5,.8,c.streif);o.R(.5,-5.6,.5,.8,c.streif);
  o.L(1,-3.5,2+s,0,c.m,.5);o.R(1.5+s,-.5,1.6,.5,c.m);
  rohr(o,[[-1.6,-5,.8],[-2.8,-7.2,.55]],c,{schritt:.25});
  o.E(-3.4,-7.6,1.1,.7,c.m);o.R(-5,-7.6,1.2,.5,c.m);auge(o,-3.6,-7.9);
}
/* Tyrannosaurus: großer Kopf, waagrechter Körper, kurze Arme mit zwei Fingern, langer Schwanz als Gegengewicht,
   kräftige Hinterbeine. Kreide, etwa 12 Meter. */
function tyrannosaurus(o,b,_w,c={d:'#4a3c2a',m:'#6c5a40',l:'#8e7a5a',b:'#a8987a',ruecken:'#3e3222'}){
  const f=dunkler(c),s=b?1.5:0;
  rohr(o,[[2-s,-13,2.6],[3-s,-7,1.8],[1-s,-1,1.3]],f,{licht:false});o.E(-.5-s,-.4,2.4,.7,f.d);
  rohr(o,[[8,-16,3.8],[16,-14,2.6],[24,-11,1.4],[30,-9,.5]],c);
  rumpf(o,2,-16,8,5,c);for(let i=0;i<7;i++)o.R(-2+i*2.5,-20.6+Math.abs(i-2)*.2,1.4,.6,c.ruecken);
  tupfen(o,3,-16,6,3,c.d,14,8);
  rohr(o,[[4+s,-14,3.4],[5+s,-8,2],[3+s,-1,1.4]],c);o.E(2+s,-.4,2.6,.7,c.d);
  o.L(-4,-14,-6,-12.4,c.d,.6);o.L(-6,-12.4,-6.6,-12.8,c.d,.4);o.L(-6,-12.4,-6.2,-11.8,c.d,.4);
  rohr(o,[[-4,-17,3.4],[-8,-18.5,3]],c);
  /* Kopf: tief und lang, Maul geschlossen */
  rumpf(o,-12,-19,5,3.4,c);o.E(-16,-18.4,2.4,2.4,c.m);o.R(-18.4,-19.4,1.6,2.2,c.m);o.E(-16,-20.6,2.4,.8,c.l);
  o.R(-18.4,-17.2,9,.5,c.ruecken);for(let i=0;i<5;i++)o.P(-17.6+i*1.6,-17.6,'#d8ceb4');
  auge(o,-12.6,-20.4,c.l);o.R(-13.4,-21.4,2.2,.5,c.ruecken);
}
/* Pteranodon: langer zahnloser Schnabel, Kamm nach hinten. Am Boden läuft er auf allen vieren, die Flügel gefaltet.
   Im zweiten Bild breitet er die Flügel aus. Kreide, Spannweite etwa 6 Meter. */
function pteranodon(o,b,_w,c={d:'#7a6a58',m:'#d6cab2',l:'#eee6d4',haut:'#8a6e52',hautD:'#5e4a36',kamm:'#a0482e',schnabel:'#d8bc84'}){
  if(b){for(const sx of [-1,1]){o.L(0,-7,sx*15,-12,c.hautD,1.4);o.L(sx*15,-12,sx*19,-9,c.hautD,.8);
      for(let k=0;k<6;k++)o.L(sx*(2+k*2.2),-7-k*.8,sx*(1+k*2.6),-4.2-k*.2,c.haut,1);o.L(0,-7.2,sx*14,-12.2,c.l,.4)}}
  else{o.L(-1,-6,-4,0,c.hautD,.9);o.L(-1.5,-5.5,-5,-1.2,c.haut,1.2);o.L(1,-6.5,3.5,-1.5,c.haut,1)}
  o.L(1.5,-4,2.5,0,c.d,.5);
  rumpf(o,0,-6,2.6,2.2,c);
  rohr(o,[[-1.2,-7.6,1],[-2.6,-10.6,.8]],c,{schritt:.25});
  o.E(-3.2,-11.2,1.4,1,c.m);
  o.L(-4,-11.2,-12,-10.2,c.schnabel,.8);o.L(-4,-10.8,-11,-9.9,mische(c.schnabel,'#000000',.25),.4);
  o.L(-2.6,-11.8,4,-15.4,c.kamm,.9);o.L(-2,-11.6,3,-14.6,mische(c.kamm,'#ffffff',.2),.4);auge(o,-3.4,-11.5);
}
/* Rhamphorhynchus: kleiner Flugsaurier mit langem Schwanz und rautenförmigem Segel am Ende, nach vorn gerichtete
   Zähne im Schnabel. Jura, Spannweite etwa 1,5 Meter. */
function rhamphorhynchus(o,b,_w,c={d:'#5a4a3a',m:'#8a7660',l:'#ac987e',haut:'#6e5844',segel:'#a8543a'}){
  rohr(o,[[1.5,-4,.6],[5,-3.5,.35],[8,-3,.25]],c,{licht:false,schritt:.2});
  o.E(9,-3,1,.9,c.segel);o.P(9.3,-3.4,mische(c.segel,'#ffffff',.3));
  if(b){for(const sx of [-1,1]){o.L(0,-4.5,sx*7,-7.5,c.haut,.9);o.L(sx*7,-7.5,sx*9,-5.5,c.haut,.5);o.L(sx*1,-4,sx*6,-6,mische(c.haut,'#ffffff',.2),.4)}}
  else{o.L(-.5,-4,-2.2,0,c.haut,.7);o.L(1,-4,2,-1,c.haut,.6)}
  o.L(.5,-2.6,1,0,c.d,.4);
  rumpf(o,0,-4,1.8,1.3,c);
  rohr(o,[[-1,-4.8,.6],[-2,-6.6,.5]],c,{schritt:.2});
  o.E(-2.6,-7,1,.7,c.m);o.L(-3.2,-7,-6.6,-6.4,'#c8b08a',.5);for(const x of [-4,-5,-6])o.P(x,-6.1,'#f0e8d8');auge(o,-2.6,-7.3);
}
/* Quetzalcoatlus: riesiger Flugsaurier, steht hoch auf allen vieren wie eine Giraffe, langer steifer Hals,
   riesiger spitzer Schnabel. Kreide, etwa 5 Meter hoch. */
function quetzalcoatlus(o,b,_w,c={d:'#6a5e50',m:'#d0c6b4',l:'#e8e0d0',haut:'#7a6650',hautD:'#54443a',schnabel:'#c8a46a',kamm:'#a04a30'}){
  const s=b?1:0;
  o.L(-2,-14,-5-s,0,c.hautD,1.1);o.L(-5-s,0,-6.5-s,0,c.hautD,.6);
  o.L(3,-11,4.5,0,c.d,.7);o.L(1.5,-11,2+s,0,c.d,.6);
  o.L(-1,-15,-4+s,0,c.haut,1.3);o.L(-1,-15,1,-9,c.haut,1.4);o.L(-4+s,0,-5.5+s,0,c.haut,.6);
  rumpf(o,1,-13,3.4,2.6,c);
  rohr(o,[[-1,-14.5,1.4],[-4,-22,1],[-6.5,-29,.8]],c,{schritt:.25});
  o.E(-7,-29.8,1.6,1.2,c.m);
  o.L(-8,-29.8,-19,-25.6,c.schnabel,1);o.L(-8,-29.2,-18,-25.2,mische(c.schnabel,'#000000',.25),.5);
  o.L(-6.4,-31,-3.2,-32.4,c.kamm,.8);auge(o,-7.2,-30.3);
}
/* Plesiosaurus: Meeresreptil mit kleinem Kopf, mittellangem Hals und vier großen Flossen. Jura, etwa 3,5 Meter. */
function plesiosaurus(o,b,_w,c={d:'#3a4e54',m:'#56707a',l:'#7e98a0',b:'#a8bcc0'}){
  if(!o.ohneWellen)wellen(o,1,13);
  o.L(-2,-1.6,-6,0,c.d,1.2);o.L(6,-1.6,10,0,c.d,1.2);o.L(-1,-1.2,-4.5,.4,c.m,.8);
  rohr(o,[[5,-1.8,1.6],[10,-1.4,.9],[13,-1.2,.4]],c);
  rumpf(o,2,-2,6,2.4,c);
  const hx=b?-10:-8,hy=b?-8:-11;
  rohr(o,[[-3,-2.6,1.6],[-6,-6,1.1],[hx+.6,hy+.6,.8]],c,{schritt:.25});
  o.E(hx,hy,1.6,1,c.m);o.R(hx-2.4,hy-.2,1.2,.8,c.m);auge(o,hx-.3,hy-.4);
  o.R(-7,-.8,1.5,.5,'rgba(216,240,251,.9)');o.R(12,-.8,1.5,.5,'rgba(216,240,251,.9)');
}
/* Thililua: Plesiosaurier aus der Kreide (Marokko) mit für seine Gruppe langem Hals und längerem Kopf. Etwa 5,5 Meter. */
function thililua(o,b,_w,c={d:'#424438',m:'#62664e',l:'#888c70',b:'#b0b296'}){
  if(!o.ohneWellen)wellen(o,2,15);
  o.L(-1,-1.6,-5,0,c.d,1.2);o.L(8,-1.6,12,0,c.d,1.2);
  rohr(o,[[7,-1.8,1.6],[13,-1.4,.9],[16,-1.2,.4]],c);
  rumpf(o,3,-2,7,2.6,c);tupfen(o,3,-2.6,5,1.4,c.d,8,12);
  const hx=b?-15:-12,hy=b?-10:-15;
  rohr(o,[[-3,-3,1.7],[-6,-8,1.2],[-9,hy+2,1],[hx+1,hy+.4,.8]],c,{schritt:.25});
  o.E(hx,hy,2,1.1,c.m);o.R(hx-3.2,hy-.3,1.6,.9,c.m);auge(o,hx,hy-.4);
  o.R(-6,-.8,1.5,.5,'rgba(216,240,251,.9)');o.R(15,-.8,1.5,.5,'rgba(216,240,251,.9)');
}
/* Deinosuchus: riesiger Verwandter der Alligatoren, breite stumpfe Schnauze, Knochenplatten auf dem Rücken.
   Kreide, etwa 10 Meter. */
function deinosuchus(o,b,_w,c={d:'#34382a',m:'#4e5440',l:'#6e7458',b:'#a29e7c'}){
  const f=dunkler(c);
  bein(o,5,-2.4,2.4,1.1,f);bein(o,-5,-2.4,2.4,1.1,f);
  rohr(o,[[8,-2.6,2],[16,-2,1.2],[24,-1.6,.5]],c);
  for(let i=0;i<9;i++)o.P(9+i*1.6,-3.6+i*.12,c.l);
  rumpf(o,1,-3,8,2.4,c);for(let i=0;i<9;i++){o.P(-6+i*1.7,-5,c.l);o.P(-5.2+i*1.7,-4.4,c.d)}
  bein(o,7,-2.4,2.4,1.2,c);bein(o,-3,-2.4,2.4,1.2,c);
  const m=b?.8:0;rumpf(o,-9,-3,3,1.9,c);o.E(-13,-3,3.2,1.5,c.m);o.R(-16,-2.4-m*.2,6,.5+m,c.d);
  for(let i=0;i<4;i++)o.P(-15.4+i*1.6,-2,'#d8d0b4');auge(o,-9,-4.4,c.l);o.P(-15.6,-3.8,c.d);
}
/* Beelzebufo: sehr großer Frosch aus der Kreide (Madagaskar), breit und flach mit riesigem Maul, verwandt mit den
   heutigen Hornfröschen. Etwa 40 Zentimeter, hier etwas größer gezeichnet. */
function beelzebufo(o,b,_w,c={d:'#4e4a26',m:'#7a7038',l:'#9a9050',b:'#c8bc8a',fleck:'#4a3e1e'}){
  const y=b?-.8:0;
  o.E(-3.4,-.8+y,2.4,.9,c.d);o.E(3.4,-.8+y,2.6,1,c.d);
  rumpf(o,0,-2.8+y,5,2.6,c);tupfen(o,0,-3+y,4,2,c.fleck,16,14);
  o.R(-4.6,-2+y,9,.5,c.d);o.R(-4,-1.6+y,8,.5,c.b);
  for(const x of [-2,2]){o.E(x,-4.8+y,1.1,.7,c.l);o.P(x,-5+y,'#1a1208');o.P(x+.5,-5+y,'#1a1208');o.L(x-.6,-5.6+y,x+.6,-6+y,c.d,.4)}
}
/* Meganeura: Riesenlibelle aus dem Karbon (eigentlich ein Verwandter der Libellen), Spannweite etwa 70 Zentimeter.
   Sitzt an einem Schachtelhalm, die Flügel flach ausgebreitet. */
function meganeura(o,b,_w,c={k:'#5a4a2a',kopf:'#7a6a3a',f:'rgba(210,190,150,.7)',ader:'rgba(110,84,48,.8)'}){
  const y=b?0:-1;b=!b;o.R(-1,-10+y,.6,10-y,'#5a7038');o.R(-1.4,-6+y,1.4,.5,'#4a5a2a');
  if(b){for(const [x,yy] of [[-4,-14],[1.5,-14],[-4,-9],[1.5,-9]]){o.E(x,yy+y,4.4,1.1,c.f);o.L(x-4,yy+y,x+4,yy+y,c.ader,.3)}}
  else{for(const [x,yy,ry] of [[-3.4,-15,3.6],[.8,-15,3.6],[-3.4,-8,3],[.8,-8,3]]){o.E(x,yy+y,1.3,ry,c.f);o.L(x,yy+y-ry,x,yy+y+ry,c.ader,.3)}}
  o.R(-8,-11.8+y,13,.9,c.k);o.R(-8,-11.8+y,13,.4,'#8a7a4a');for(let i=0;i<5;i++)o.P(-1+i*1.4,-11.6+y,'#3a3018');
  o.D(-8.6,-11.4+y,1.1,c.kopf);o.P(-9,-11.9+y,'#2a2410');
}
/* Arthropleura: riesiger Tausendfüßer aus dem Karbon, flach und breit, mit Rückenplatten. Etwa 2,5 Meter. */
function arthropleura(o,b,_w,c={d:'#3e2e1e',m:'#6a5034',l:'#8e7250',rand:'#a8885e'}){
  for(let i=0;i<11;i++){const x=-9+i*1.9,y=-1.8-Math.sin(i*.7+(b?1:0))*.5;
    o.L(x-.4,y+.6,x-1+(b&&i%2?.8:0),0,c.d,.3);o.L(x+.4,y+.6,x+1,0,c.d,.3);
    o.E(x,y,1.3,1.4,c.d);o.E(x,y-.3,1.15,1.1,i%2?c.m:mische(c.m,c.l,.4));o.R(x-1.1,y-1.2,2.2,.4,c.rand)}
  o.E(-11,-1.8,1.4,1.1,c.d);o.L(-11.6,-2.4,-13.4,-3.8,c.d,.3);o.L(-11,-2.6,-12,-4.4,c.d,.3);o.P(-11.6,-2,'#1a1208');
}
/* Dunkleosteus: Panzerfisch aus dem Devon, Kopf und Brust in Knochenplatten, Kiefer mit Schneiden statt Zähnen,
   Schwanzflosse wie bei einem Hai. Etwa 4 Meter, die Größe ist umstritten. */
function dunkleosteus(o,b,_w,c={d:'#2e3438',m:'#4a5258',l:'#6a747a',platte:'#7a7468',platteD:'#4e4a42'}){
  if(!o.ohneWellen)wellen(o,0,12);const y=b?-.6:0;
  o.L(8,-3+y,11,-6.5+y,c.d,1);o.L(8,-2.6+y,10.5,-.4+y,c.d,.8);
  rohr(o,[[1,-3+y,2.2],[6,-2.8+y,1.4],[9,-2.8+y,.7]],c);
  o.L(2,-4.6+y,4,-6.2+y,c.d,.8);
  rumpf(o,-4.5,-3.4+y,4,2.6,{d:c.platteD,m:c.platte,l:mische(c.platte,'#ffffff',.25)});
  o.L(-3,-5.6+y,-2.4,-1.4+y,c.platteD,.4);o.L(-6,-5.4+y,-6.4,-2+y,c.platteD,.3);
  const m=b?1:0;o.R(-8.6,-3+y,3,.5+m,'#1e1a18');o.R(-8.6,-2.4+y+m,2.6,.5,'#c8c0a8');auge(o,-6,-4.4+y,'#9a9484');
}
/* Hybodus: urzeitlicher Hai mit je einem Stachel vor den zwei Rückenflossen. Trias bis Kreide, etwa 2 Meter. */
function hybodus(o,b,_w,c={d:'#3c4038',m:'#5c6254',l:'#7e8474',b:'#b8b8a4'}){
  if(!o.ohneWellen)wellen(o,0,10);const y=b?-.5:0;
  o.L(6,-2.4+y,9,-5.6+y,c.d,.9);o.L(6,-2.2+y,8.4,-.6+y,c.d,.6);
  rohr(o,[[-4,-2.6+y,1.6],[0,-2.8+y,1.8],[4,-2.6+y,1.2],[7,-2.4+y,.6]],c);
  o.R(-5,-1.6+y,8,.5,c.b);
  for(const [x,h] of [[-1,3.4],[3.6,2.4]]){o.L(x,-4+y,x+1.4,-4-h+y,c.m,.9);o.L(x-.2,-4+y,x+.9,-4.4-h+y,'#e0dac4',.4)}
  o.E(-5.6,-2.8+y,1.4,1.2,c.m);auge(o,-5.6,-3.2+y);
}
/* Trilobit: Gliederfüßer mit drei Längsteilen, Kopfschild als Halbmond, viele Segmente. Kambrium bis Perm. */
function trilobit(o,b,_w,c={d:'#4e3e2c',m:'#7a644a',l:'#a08a6a'}){
  const x=b?.8:0;o.E(x,-1.6,3.4,1.8,c.d);o.E(x,-1.9,3,1.5,c.m);
  for(let i=0;i<6;i++)o.R(x-2.4+i*.9,-3,.4,2.4,c.d);o.R(x-2.6,-2.2,5.4,.5,c.l);
  o.E(x-3.4,-1.6,1.6,1.9,c.d);o.E(x-3.5,-1.8,1.3,1.6,c.m);o.P(x-3.8,-2.6,'#1a1208');
  o.L(x-4.6,-.4,x-5.8,.3,c.d,.3);o.L(x+3,-.6,x+4.4,.2,c.d,.3);
}
/* Archelon: riesige Meeresschildkröte aus der Kreide, lederiger Panzer mit Längskielen, große Vorderflossen,
   Hakenschnabel. Etwa 4,5 Meter. */
function archelon(o,b,_w,c={d:'#2e3a36',m:'#4a5a54',l:'#6a7c74',haut:'#6e7a6a',hautD:'#4a5448'}){
  if(!o.ohneWellen)wellen(o,0,14);const y=b?-.5:0;
  o.L(-5,-2,-12,-.2+y,c.hautD,1.6);o.L(-5,-2.4,-11,-1+y,c.haut,1);o.L(6,-2,10,-.4,c.hautD,1.1);
  rumpf(o,0,-3,8,2.8,c);for(const yy of [-4.6,-3.4])o.R(-6,yy,12,.4,c.d);o.R(-1,-5.6,2,.4,c.l);
  rumpf(o,-10,-3.4+y,2,1.5,{d:c.hautD,m:c.haut,l:mische(c.haut,'#ffffff',.2)});o.L(-12,-3.6+y,-12.6,-2.6+y,c.hautD,.6);auge(o,-10.4,-4+y);
}
/* Dimetrodon: kein Dinosaurier, ein früher Verwandter der Säugetiere aus dem Perm. Spreizbeine, großes Segel aus
   Dornfortsätzen auf dem Rücken, hoher Schädel. Etwa 3,5 Meter. */
function dimetrodon(o,b,_w,c={d:'#4a3c2a',m:'#6e5a3e',l:'#8e7856',segel:'#9a5e3a',segelL:'#b87a4e',dorn:'#3a2a1a'}){
  const f=dunkler(c);
  o.L(4,-2,6,0,f.d,.8);o.L(-4,-2,-6,0,f.d,.8);
  rohr(o,[[5,-2.6,1.4],[11,-1.8,.8],[16,-1.2,.3]],c);
  for(let i=0;i<10;i++){const x=-5+i*1.1,h=1+Math.sin((i+.5)/10*Math.PI)*7;o.R(x,-3.8-h,1.2,h,i%2?c.segel:c.segelL);o.R(x+.5,-4-h,.4,h+.4,c.dorn)}
  rumpf(o,0,-2.8,6,2,c);tupfen(o,0,-3,5,1.3,c.d,8,15);
  o.L(5,-2,7,0,c.m,.9);o.L(-3,-2,-5,0,c.m,.9);
  rumpf(o,-7.5,-3.4,2.6,2,c);o.R(-10.4,-3.6,1.6,1.4,c.m);o.R(-10.4,-2.4,3.6,.5,c.d);auge(o,-8,-4.4,c.l);
}

/* ---------- Einträge ---------- */
const T={
  'Brachiosaurus':{spur:dreizeh(true),heim:nest(),fig:brachiosaurus,schatten:22},
  'Argentinosaurus':{spur:dreizeh(true),heim:nest(['#e0d6c0','#d4c8ac','#ece2cc']),fig:argentinosaurus,schatten:32},
  'Lessemsaurus':{spur:dreizeh(true),heim:nest(['#d8c8a8','#ccb894','#e4d8c0']),fig:lessemsaurus,schatten:13},
  'Triceratops':{spur:dreizeh(true),heim:nest(['#e0d0b0','#d8c4a0','#ecdcc0']),fig:triceratops,schatten:12},
  'Stegosaurus':{spur:dreizeh(true),heim:nest(['#d8e0c0','#c8d4ac','#e4ead0'],'#7a8a5a'),fig:stegosaurus,schatten:13},
  'Ankylosaurus':{spur:dreizeh(true),heim:felsspalt,fig:ankylosaurus,schatten:12},
  'Parasaurolophus':{spur:dreizeh(true),heim:nest(['#c8d0b8','#b8c4a4','#dce2cc'],'#7a866a'),fig:parasaurolophus,schatten:12},
  'Compsognathus':{spur:dreizeh(),heim:farnversteck,fig:compsognathus},
  'Tyrannosaurus':{spur:dreizeh(true),heim:nest(['#e8dcc0','#d0c4a0','#f0e6d0'],'#6a5a3a'),fig:tyrannosaurus,schatten:15},
  'Pteranodon':{spur:dreizeh(),heim:felsspalt,fig:pteranodon},
  'Rhamphorhynchus':{spur:dreizeh(),heim:felsspalt,fig:rhamphorhynchus},
  'Quetzalcoatlus':{spur:dreizeh(true),heim:felsspalt,fig:quetzalcoatlus,schatten:8},
  'Plesiosaurus':{spur:schleifspur,heim:tuempel,fig:plesiosaurus,wasser:true},
  'Thililua':{spur:schleifspur,heim:tuempel,fig:thililua,wasser:true},
  'Deinosuchus':{spur:schleifspur,heim:tuempel,fig:deinosuchus,schatten:14},
  'Beelzebufo':{spur:'pfote',heim:tuempel,fig:beelzebufo},
  'Meganeura':{spur:'vogel',heim:tuempel,fig:meganeura},
  'Arthropleura':{spur:schleifspur,heim:loch,fig:arthropleura},
  'Dunkleosteus':{spur:schleifspur,heim:tuempel,fig:dunkleosteus,wasser:true},
  'Hybodus':{spur:schleifspur,heim:tuempel,fig:hybodus,wasser:true},
  'Trilobit':{spur:schleifspur,heim:loch,fig:trilobit},
  'Archelon':{spur:schleifspur,heim:tuempel,fig:archelon,wasser:true},
  'Dimetrodon':{spur:dreizeh(),heim:felsspalt,fig:dimetrodon,schatten:9}
};
/* Bildgröße in Einheiten (b: Breite, h: Höhe über dem Fußpunkt). Sauropoden sind riesig. */
const GROSS={'Brachiosaurus':{b:76,h:62,fuss:4},'Argentinosaurus':{b:104,h:50,fuss:4},'Lessemsaurus':{b:46,h:26,fuss:4},
  'Tyrannosaurus':{b:64,h:28,fuss:4},'Parasaurolophus':{b:58,h:28,fuss:4},'Triceratops':{b:40,h:24,fuss:4},'Stegosaurus':{b:42,h:24,fuss:4},
  'Ankylosaurus':{b:44,h:16,fuss:4},'Deinosuchus':{b:52,h:10,fuss:4},'Quetzalcoatlus':{b:42,h:36,fuss:4},'Pteranodon':{b:42,h:20,fuss:4},
  'Thililua':{b:38,h:20,fuss:4},'Plesiosaurus':{b:32,h:16,fuss:4},'Archelon':{b:32,h:10,fuss:4},'Dimetrodon':{b:36,h:16,fuss:4},
  'Dunkleosteus':{b:28,h:12,fuss:4},'Hybodus':{b:24,h:12,fuss:4},'Meganeura':{b:24,h:20,fuss:4},'Arthropleura':{b:30,h:8,fuss:4},
  'Rhamphorhynchus':{b:24,h:12,fuss:4},'Compsognathus':{b:24,h:12,fuss:4},'Beelzebufo':{b:16,h:10,fuss:4},'Trilobit':{b:16,h:8,fuss:4}};
/* 28f: Licht von oben links */
export const URZEIT_TIERE=Object.fromEntries(Object.entries(T).map(([n,t])=>[n,tierEintrag(n,{...t,fig:(o,b,w)=>schattiere(o,u=>t.fig(u,b,w))},GROSS[n])]));
export {nest,dreizeh,wellen};
