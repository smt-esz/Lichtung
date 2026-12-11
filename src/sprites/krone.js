/* Bäume aus Schichten (Paket 21f), nach dem Baustein "Bäume" im Stiltest Lagerfeuer (stiltest/lagerfeuer/index.html, Funktion baum).
   Reine Rechnung ohne Zeichenfläche: setz(x, y, farbe) bekommt ganze Einheiten (16 pro Kachel) und eine Farbe aus der Reihe.
   So zeichnen Boden (Wald, Saum, einzelne Bäume), der Wald unter dem Nebel und die Pflanzen-Grafiken dieselben Bäume.

   Arten: laub (Klumpen um eine Mitte, Licht oben links, dunkler Rand unten rechts), busch (niedrig, ohne Stamm),
   tanne (Stufen von unten nach oben), palme (gebogener Stamm, hängende Wedel), farn (Baumfarn: kurzer Stamm, viele Wedel),
   zauber (wie laub, mit leuchtenden Spitzen), urwald (wie laub, größer und mit mehr Klumpen).
   Stufe 0 bis 3: Setzling, junger Baum, Baum, alter Baum. Die Größe kommt von außen (r), die Stufe bestimmt den Aufbau. */
import {hash,vn} from '../canvas/rauschen.js';

/* Farbreihen, dunkel nach hell */
export const REIHE={
  laub:['#10231d','#183627','#244c30','#356838','#55893f','#88b452'],
  urwald:['#0c2010','#122a16','#1c401f','#2c5a28','#43783a','#6aa448'],
  farn:['#0e2414','#14301a','#1f4a22','#2f6a2c','#4f8e38','#7ab84a'],
  palme:['#13301a','#1e4422','#2c5e2a','#3f7a34','#5a9a40','#86b85a'],
  nadel:['#0d201d','#15302a','#1f4639','#2b5c47','#3e7658','#5e9a72'],
  zauber:['#120f24','#1a1630','#2c2452','#47407e','#6a5aa8','#9fe6d8'],
  trocken:['#2a2416','#3a3020','#5e4c2a','#7e6c3a','#9a8a4a','#b4a464']
};
export const HOLZ=['#2e1d13','#4a2f1d','#6b4529','#8c5e37','#b07d4c'];
const PALMHOLZ=['#4a3420','#6a4c2c','#8a6a3a','#a8844a','#c4a066'];
export const SCHNEE_KRONE=['#c6d3de','#e8eef2'];

const cl=(v,a,b)=>v<a?a:v>b?b:v;
const ton=(P,t)=>P[cl(Math.floor(t),0,P.length-1)];

/* Laub und Busch: eine Mitte und Klumpen darum, jeder mit eigenem Licht. x, fy: Fußpunkt. */
function laub(setz,x,fy,r,P,s,{busch=false,stufe=3,schnee=false,spitzen=false,mehr=0,stamm=true}={}){
  if(!stamm){}
  else if(!busch&&stufe>0){const st=Math.max(1,Math.round(r*.22)),y0=Math.round(fy-r*.7);
    for(let my=y0;my<=fy;my++)for(let mx=Math.floor(x-st/2-1);mx<=Math.ceil(x+st/2+1);mx++){
      const u=(mx-x)/(st/2+1);if(Math.abs(u)>1-(my>fy-2?0:.3))continue;
      setz(mx,my,u<-.3?HOLZ[3]:u>.4?HOLZ[1]:HOLZ[2])}}
  else if(!busch){for(let my=Math.round(fy-2);my<=fy;my++)setz(Math.round(x),my,HOLZ[2])}
  const kreise=[[0,0,1]],m=(busch?Math.min(3,stufe+1):[0,2,4,5][stufe])+mehr;
  for(let k=0;k<m;k++){const an=hash(k,s,90)*6.283,off=r*(.42+hash(k,s,91)*.2);kreise.push([Math.cos(an)*off,Math.sin(an)*off*.75,.5+hash(k,s,92)*.15])}
  kreise.sort((p,q)=>p[1]-q[1]);
  const cy=fy-(busch?r*.6:stufe===0?r*1.2:r*1.15),kl=Math.max(1.2,r*.26);
  for(const [ox,oy,k] of kreise){const rr=r*k,cx=x+ox,ccy=cy+oy;
    for(let my=Math.floor(ccy-rr*1.1);my<=Math.ceil(ccy+rr*1.1);my++)for(let mx=Math.floor(cx-rr*1.1);mx<=Math.ceil(cx+rr*1.1);mx++){
      const u=(mx-cx)/rr,v=(my-ccy)/rr,d=Math.hypot(u,v);if(d>.9+.2*vn(mx/3+s,my/3))continue;
      const klump=vn(mx/kl+s*.37,my/kl);
      let t=(-.6*u-.8*v)*1.7+klump*1.6+(hash(mx,my,s+5)-.5)*.6+2.5;   // etwas heller als im Stiltest, dort hellt die Sonne noch auf
      if(d>.78&&u+v>.2)t=0;
      if(schnee&&t>2.7&&v<.1&&vn(mx/2.5+s,my/2.5)>.4){setz(mx,my,SCHNEE_KRONE[t>3.4?1:0]);continue}
      if(spitzen&&t>3.9&&hash(mx,my,s+6)<.1){setz(mx,my,P[5]);continue}
      setz(mx,my,ton(P,t>4.4&&!spitzen?5:Math.min(t,4)))}}
}

/* Tanne in Stufen: unten breit, oben schmal, jede Stufe mit Licht von links und dunkler Unterkante */
function tanne(setz,x,fy,r,P,s,{stufe=3,schnee=false,stamm=true}={}){
  const hoch=r*2.6,n=[2,3,4,5][stufe];
  if(stamm)for(let my=Math.round(fy-r*.6);my<=fy;my++)for(let mx=Math.round(x)-1;mx<=Math.round(x)+(r>3?1:0);mx++)setz(mx,my,mx<x?HOLZ[2]:HOLZ[1]);
  for(let k=0;k<n;k++){const top=fy-r*.4-hoch+k*hoch*(.88/n),bot=top+hoch*(1.36/n)+1,bw=r*(.36+.64*(k+1)/n);
    for(let my=Math.floor(top);my<=Math.ceil(bot+1);my++)for(let mx=Math.floor(x-bw-1);mx<=Math.ceil(x+bw+1);mx++){
      const q=(my-top)/(bot-top),half=bw*Math.min(1,q*1.15)*(1+(vn(mx/2.5,my/2.5+s)-.5)*.3);if(half<=0)continue;
      const u=(mx-x)/half;if(Math.abs(u)>1||q<0||q>1+.08*Math.sin(mx*.9+s))continue;
      const t=3.3-u*1.3-q*.9+(vn(mx/3+s,my/3)-.5)*.9+(hash(mx,my,s+7)-.5)*.5;
      if(schnee&&q<.42&&u<.5&&vn(mx/2+s,my/2)>.35){setz(mx,my,SCHNEE_KRONE[t>2.4?1:0]);continue}
      setz(mx,my,q>.84?P[0]:ton(P,Math.min(t,4.6)))}}
}

/* Wedel von (tx, ty) in Richtung a, Länge l: hängt zur Spitze hin, Fiedern links und rechts */
function wedel(setz,tx,ty,a,l,P,s,haengen=.5){
  const dx=Math.cos(a),dy=Math.sin(a)*.6;let px=null,py=null;
  for(let i=0;i<=l*2;i++){const t=i/(l*2),x=tx+dx*l*t,y=ty+dy*l*t+haengen*l*t*t;
    const ix=Math.round(x),iy=Math.round(y);if(ix===px&&iy===py)continue;px=ix;py=iy;
    const hell=dy<0||dx<-.3?3:2;setz(ix,iy,P[hell]);
    if(t>.15&&t<.95){const f=Math.round((1-t)*2.2+.6);
      for(let j=1;j<=f;j++){setz(ix-Math.round(dy*j*1.6),iy+j,P[hell-1]);if(hash(ix,iy+j,s)>.3)setz(ix+Math.round(dy*j*1.6),iy+j,P[1])}
      if(hash(ix,iy,s+3)<.25)setz(ix,iy-1,P[4])}}
}
function palme(setz,x,fy,r,P,s,{stufe=3,farn=false}={}){
  const h=farn?[0,3,6,9][stufe]:[0,4,9,14][stufe],lehne=(hash(s,1,93)-.5)*(farn?.3:1.2),H=farn?['#2a1c14','#3a281c','#4a3424','#5e4430','#6e5038']:PALMHOLZ;
  let tx=x,ty=fy;
  for(let i=0;i<h;i++){const t=i/Math.max(1,h),cx=x+lehne*h*t*t,yy=fy-i;
    for(let w=-1;w<=(farn?1:0);w++)setz(Math.round(cx)+w,yy,w<0?H[3]:i%2&&!farn?H[1]:H[2]);
    if(farn&&hash(i,s,94)<.3)setz(Math.round(cx)+(i%2?2:-2),yy,H[0]);
    tx=cx;ty=yy}
  const n=farn?[5,7,9,10][stufe]:[4,6,7,8][stufe];
  /* Wedel nach hinten zuerst, dann nach vorn */
  const ws=[];for(let k=0;k<n;k++){const a=-Math.PI/2+(k-(n-1)/2)*(Math.PI*(farn?1.9:1.8)/n)+(hash(k,s,95)-.5)*.35;ws.push(a)}
  ws.sort((a,b)=>Math.sin(a)-Math.sin(b));
  for(const a of ws)wedel(setz,tx,ty-1,a,r*(.8+hash(Math.round(a*10),s,96)*.35),P,s,farn?.75:.55);
  if(!farn&&stufe===3)for(const [ox,oy] of [[-1,1],[1,1],[0,2]])setz(Math.round(tx+ox),Math.round(ty+oy),'#6a4a2a');
  setz(Math.round(tx),Math.round(ty-1),P[4]);
}

/* Ein Baum. art: siehe oben. P: Farbreihe (sonst die der Art). */
/* stamm:false im dichten Wald, dort sieht man von oben nur Kronen */
export function baum(setz,x,fy,r,art,s=0,{stufe=3,schnee=false,P=null,stamm=true}={}){
  if(art==='tanne')return tanne(setz,x,fy,r,P??REIHE.nadel,s,{stufe,schnee,stamm});
  if(art==='palme')return palme(setz,x,fy,r,P??REIHE.palme,s,{stufe});
  if(art==='farn')return palme(setz,x,fy,r,P??REIHE.farn,s,{stufe,farn:true});
  if(art==='busch')return laub(setz,x,fy,r,P??REIHE.laub,s,{busch:true,stufe,schnee,stamm});
  if(art==='zauber')return laub(setz,x,fy,r,P??REIHE.zauber,s,{stufe,spitzen:true,stamm});
  if(art==='urwald')return laub(setz,x,fy,r,P??REIHE.urwald,s,{stufe,mehr:1,stamm});
  return laub(setz,x,fy,r,P??REIHE.laub,s,{stufe,schnee,stamm});
}

/* Größe nach Art und Stufe, in Einheiten (Kronenradius, bei Tannen die halbe Breite, bei Palmen die Länge der Wedel) */
/* In Einheiten (16 pro Kachel). Ein alter Laubbaum ist wie im Stiltest fast eine Kachel im Halbmesser, ein Busch eine halbe Kachel. */
const GROESSE={laub:[3,6,10,14],urwald:[3.5,7,11.5,16],zauber:[3,6,9.5,13],busch:[2.4,4,5.5,7],tanne:[3,5,7,9.5],palme:[3.5,6,9,11],farn:[3.5,6,8,10]};
export const groesseVon=(art,stufe,s=0)=>(GROESSE[art]??GROESSE.laub)[stufe]*(.88+hash(s,2,97)*.24);

/* Wachsen: eine Stufe etwa einen Monat. tage: wie alt der Baum ist (kann negativ sein, dann steht er noch nicht). */
export const STUFE_TAGE=30;
export const stufeAusTagen=tage=>tage<0?-1:Math.min(3,Math.floor(tage/STUFE_TAGE));

/* Farben als Zahl (r<<16|g<<8|b), damit der Anstrich der Jahreszeit Laub und Nadeln im Boden sicher erkennt */
const zahl=h=>parseInt(h.slice(1),16);
/* Für jahreszeitfarben.js: welche Farben Laub sind (färbt sich im Herbst, wird kahl) und welche Nadeln (bleiben grün, tragen Schnee) */
export const LAUB_ZAHLEN=new Set([...REIHE.laub,...REIHE.urwald,...REIHE.farn,...REIHE.palme].map(zahl));
export const NADEL_ZAHLEN=new Set(REIHE.nadel.map(zahl));
/* Stufe der Helligkeit jeder Baumfarbe (0 dunkel bis 5 hell). Schnee legt sich auf die hellen Stufen, also auf die
   beleuchtete Oberseite jedes Klumpens, so bleibt die Form der Krone im Winter ruhig zu sehen. */
export const TON=new Map();
for(const k of ['laub','urwald','farn','palme','nadel'])REIHE[k].forEach((c,i)=>TON.set(zahl(c),i));
