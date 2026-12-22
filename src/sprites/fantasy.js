/* Grafiken der Fantasy-Welt (Paket 11b, erster Schub).
   Jedes Ding aus fantasyliste.js zeichnet seine Vorlage mit umgefärbtem Pinsel und setzt einen kleinen Zusatz obendrauf
   (Horn, Krone, Fahne, Flügel, Funkeln ...). Neu gezeichnete Grafiken in NEU gehen vor.
   Nur der obere Pinsel wird umgefärbt. Schatten, Spuren und Wasser (unterer Pinsel) bleiben wie in der Standardwelt. */
import {ABLEITUNG} from './fantasyliste.js';
import {FANTASY_BAUWERKE} from './fantasybauten.js';
import {FANTASY_BAUWERKE2} from './fantasybauten2.js';
import {FANTASY_PFLANZEN} from './fantasypflanzen.js';
import {FANTASY_TIERE} from './fantasytiere.js';
import {FANTASY_WESEN} from './fantasywesen.js';
import {FANTASY_FUNDE} from './fantasyfunde.js';

/* Eigene Grafiken, gehen vor jeder Ableitung */
export const NEU={bauwerk:{...FANTASY_BAUWERKE,...FANTASY_BAUWERKE2},pflanze:FANTASY_PFLANZEN,tier:{...FANTASY_TIERE,...FANTASY_WESEN},ueberraschung:FANTASY_FUNDE};

/* ---------- Farben umrechnen ---------- */
const hsl=([r,g,b])=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;if(M===m)return [0,0,l];
  const d=M-m,s=l>.5?d/(2-M-m):d/(M+m);let h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;return [h*60,s,l]};
const rgb=([h,s,l])=>{const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return [f(0),f(8),f(4)].map(v=>Math.round(Math.max(0,Math.min(1,v))*255))};
const zu=(h,ziel,k)=>{const d=((ziel-h+540)%360)-180;return (h+d*k+360)%360};
const c01=v=>Math.max(0,Math.min(1,v));
export const TOENE={
  magie:([h,s,l])=>[zu(h,275,.6),c01(s*1.1+.08),l],
  laub:([h,s,l])=>[zu(h,115,.5),c01(s*1.05),l*.95],
  rosa:([h,s,l])=>[zu(h,335,.7),c01(s*.9+.12),c01(l*1.04+.02)],
  silber:([h,s,l])=>[zu(h,215,.5),s*.22,c01(l*.85+.14)],
  tuerkis:([h,s,l])=>[zu(h,178,.7),c01(s*1.05+.05),l],
  gold:([h,s,l])=>[zu(h,44,.7),c01(s*1.2+.1),c01(l*1.03)],
  weiss:([h,s,l])=>[zu(h,40,.3),s*.15,c01(.58+l*.42)],
  pilz:([h,s,l])=>[zu(h,2,.8),c01(s*1.3+.15),l],
  licht:([h,s,l])=>[zu(h,52,.35),s,c01(l*1.12+.06)],
  dunkel:([h,s,l])=>[zu(h,95,.45),s*.5,l*.68],
  schwarz:([h,s,l])=>[zu(h,260,.3),s*.2,l*.36],
  geist:([h,s,l])=>[zu(h,185,.8),s*.45,c01(l*.55+.38)],
  feuer:([h,s,l])=>[zu(h,8,.7),c01(s*1.3+.1),l],
  koralle:([h,s,l])=>[zu(h,14,.6),c01(s*1.2+.1),c01(l*1.05)],
  eis:([h,s,l])=>[zu(h,202,.8),s*.6,c01(l*.78+.22)],
  stein:([h,s,l])=>[zu(h,222,.5),s*.3,l*.95]
};
const merk=new Map();
function umfaerben(f,ton,zusatz){
  if(typeof f!=='string')return f;
  const k=`${ton}|${zusatz}|${f}`;if(merk.has(k))return merk.get(k);
  let r=f,m;
  if((m=f.match(/^#([0-9a-f]{6})$/i))){const n=parseInt(m[1],16),c=[n>>16,(n>>8)&255,n&255];r=fertig(c,1)}
  else if((m=f.match(/^#([0-9a-f]{3})$/i))){const c=[...m[1]].map(x=>parseInt(x+x,16));r=fertig(c,1)}
  else if((m=f.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\)$/))){r=fertig([+m[1],+m[2],+m[3]],m[4]==null?1:+m[4])}
  function fertig(c,a){
    let x=hsl(c);
    /* Fenster der Hexe leuchten grün statt gelb */
    if(zusatz==='fenstergruen'&&x[0]>25&&x[0]<70&&x[2]>.55&&x[1]>.4)x=[115,.7,x[2]];
    else x=TOENE[ton](x);
    const [R,G,B]=rgb(x);return a>=1?`rgb(${R},${G},${B})`:`rgba(${R},${G},${B},${a})`;
  }
  merk.set(k,r);return r;
}
function gefaerbt(o,ton,zusatz){
  const f=x=>umfaerben(x,ton,zusatz);
  return {...o,R:(x,y,w,h,c)=>o.R(x,y,w,h,f(c)),P:(x,y,c)=>o.P(x,y,f(c)),E:(x,y,a,b,c)=>o.E(x,y,a,b,f(c)),D:(x,y,r,c)=>o.D(x,y,r,f(c)),L:(a,b,c,d,col,w)=>o.L(a,b,c,d,f(col),w)};
}

/* ---------- Zusätze ---------- */
/* Oberkante der bisher gezeichneten Grafik in Einheiten relativ zum Fußpunkt: {x, y} (Mitte der obersten Reihe) */
let hilfe=null;
function oberkante(o){
  const c=o.flaeche,W=c.canvas.width,H=c.canvas.height;
  /* über eine eigene Fläche lesen, die fürs Lesen gedacht ist (sonst warnt der Browser bei vielen Abfragen) */
  hilfe??=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  if(hilfe.canvas.width<W||hilfe.canvas.height<H){hilfe.canvas.width=Math.max(W,hilfe.canvas.width);hilfe.canvas.height=Math.max(H,hilfe.canvas.height)}
  hilfe.clearRect(0,0,W,H);hilfe.drawImage(c.canvas,0,0);const d=hilfe.getImageData(0,0,W,H).data;
  for(let y=0;y<H;y++){let s=0,n=0;for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>160){s+=x;n++}
    if(n)return {x:(s/n-o.fx)/2/(o.k??1),y:(y-o.fy)/2/(o.k??1)}}
  return {x:0,y:-8};
}
const GOLD='#f2c94c',GOLDD='#b8862a',FUNKE='#fff6c8';
const stern=(o,x,y,f=FUNKE)=>{o.P(x,y,f);o.P(x-.5,y,f);o.P(x+.5,y,f);o.P(x,y-.5,f);o.P(x,y+.5,f)};
const ZUSATZ={
  funkeln(o,art){const t=oberkante(o),b=art==='bauwerk'?14:6;stern(o,t.x-b*.6,t.y+b*.3);stern(o,t.x+b*.7,t.y+b*.7);o.P(t.x+b*.2,t.y-1.5,FUNKE)},
  punkte(o,art){const t=oberkante(o),b=art==='bauwerk'?10:3;for(const [dx,dy] of [[-.6,.5],[.3,.3],[.7,.9],[-.1,1.1],[-.8,1.4]])o.D(t.x+dx*b,t.y+dy*b*.6+1,art==='bauwerk'?.9:.5,'#f4efe4')},
  fahne(o){const t=oberkante(o);o.R(t.x-.25,t.y-6,.5,6,'#5a4630');o.R(t.x+.25,t.y-6,3.5,1.5,'#c84a5a');o.R(t.x+.25,t.y-4.5,2,1,'#c84a5a');o.P(t.x+3.5,t.y-6,'#e8707a')},
  bluete(o,art){const t=oberkante(o),b=art==='bauwerk'?16:5;for(let i=0;i<6;i++)o.D(t.x+(i/5-.5)*b*1.4,t.y+2+((i*7)%3),.7,i%2?'#e87ca0':'#f6b8cc')},
  horn(o){const t=oberkante(o);o.L(t.x,t.y,t.x+1.5,t.y-3.5,GOLD,.5);o.P(t.x+1.5,t.y-4,FUNKE);stern(o,t.x-3,t.y-1)},
  krone(o){const t=oberkante(o);o.R(t.x-1.5,t.y-1.5,3,1,GOLD);o.P(t.x-1.5,t.y-2,GOLD);o.P(t.x,t.y-2.5,GOLD);o.P(t.x+1,t.y-2,GOLD);o.P(t.x,t.y-1.5,'#d84a5a')},
  muetze(o){const t=oberkante(o);o.R(t.x-1.5,t.y-1,3,1,'#b8343e');o.R(t.x-1,t.y-2,2,1,'#b8343e');o.R(t.x-.5,t.y-3,1,1,'#b8343e');o.P(t.x,t.y-3.5,'#f0e6d0')},
  fluegel(o){const t=oberkante(o),y=t.y+3;for(const s of [-1,1]){o.L(t.x+s*1,y,t.x+s*6,y-3.5,'#3a2a3a',.5);o.L(t.x+s*6,y-3.5,t.x+s*4,y+1,'#3a2a3a',.5);o.E(t.x+s*3.8,y-.8,2,1.2,s<0?'#7a3a48':'#8a4452')}},
  blasen(o){const t=oberkante(o);for(const [dx,dy,r] of [[-1,-1.5,.8],[1,-3,.6],[0,-4.5,.5]])o.D(t.x+dx,t.y+dy,r,'#7fdc6a')},
  schwert(o){const t=oberkante(o);o.R(t.x-.25,t.y-6,.5,6,'#d8dde4');o.R(t.x-1.25,t.y-1,2.5,.5,GOLDD);o.R(t.x-.25,t.y-.5,.5,1.5,'#6a4a2a');o.P(t.x,t.y-6.5,FUNKE)},
  fenstergruen(){}
};

/* ---------- Grafiken ---------- */
/* vorlage: {art: {Name: grafik}} aus zeichner.js. Ergebnis: {art: {FantasyName: grafik}} */
export function fantasyGrafiken(vorlage){
  const aus={bauwerk:{},pflanze:{},tier:{},ueberraschung:{}};
  for(const [name,[basis,ton,zusatz]] of Object.entries(ABLEITUNG)){
    const art=Object.keys(vorlage).find(a=>vorlage[a][basis]);if(!art)continue;
    const g=vorlage[art][basis],z=zusatz?ZUSATZ[zusatz]:null;
    const mal=f=>(o,u,info,...rest)=>{f(gefaerbt(o,ton,zusatz),u,info,...rest);if(z)z(o,art)};
    const neu={...g,stufen:g.stufen.map((f,i)=>(o,u,info)=>{f(gefaerbt(o,ton,zusatz),u,info);
      /* Zusatz erst ab der Stufe, in der das Ding zu sehen ist (Tiere: scheu und bleibt, Pflanzen: blüht, Bauwerke: fertig, Überraschung: da) */
      const ab=art==='tier'?2:g.stufen.length-1;if(z&&i>=ab)z(o,art)})};
    if(g.figur)neu.figur=mal(g.figur);
    aus[art][name]=neu;
  }
  for(const art of Object.keys(aus))Object.assign(aus[art],NEU[art]);
  return aus;
}
