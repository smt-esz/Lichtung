/* Boden eines Gebiets (Paket 4): Wiese, Wasser, Sand, Schnee, Fels und der Waldrand mit Nebel.
   Jede Gebietsart bringt eigene Landschaftszüge mit. Gezeichnet wird in Einheiten von 2 Pixeln (16 Einheiten pro Kachel),
   wie im Stiltest bei 32-px-Kacheln. Das Ergebnis wird einmal berechnet und als Bild gemerkt.

   Liefert außerdem, wo gebaut werden kann: drei Bauplätze für Bauwerke, eine Reihe kleiner Plätze für Pflanzen,
   Tiere und Überraschungen, und Punkte für die Feinheiten (Glitzern auf dem Wasser, Gras im Wind, Glühwürmchen). */
import {hash,vn} from './rauschen.js';
import {mulberry32,fnv1a} from '../growth/zufall.js';
import {GEBIET_B,GEBIET_H,KACHELN_B,KACHELN_H,KACHEL} from './lage.js';
import {zeichneWeg} from '../sprites/weg.js';

const UB=GEBIET_B/2, UH=GEBIET_H/2;   // 288 x 240 Einheiten
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const PAL=Object.fromEntries(Object.entries({
  wiese:['#6f9b3d','#5c8833','#88b04c','#4b7329','#a9a752'],
  wald:['#1d3d27','#16301f','#244a2e','#102418','#2f5a2c'],
  waldSchnee:['#1f3a30','#18302a','#2a4a3c','#e8eef2','#c6d3de'],
  wasser:['#3e7ca5','#2e638b','#6fa9cb','#e2f4ff'],
  meer:['#2f6f93','#255a7c','#4f92b8','#d8f0fb'],
  ufer:['#9d8656','#87714a'],
  sand:['#e2cf9a','#d3bd84','#efe0b2','#c4ab70'],
  erde:['#b89d6b','#a3895c','#cbb282'],
  schnee:['#e8eef2','#d6e0e8','#f7f9fb','#c6d3de'],
  eis:['#b9d4e2','#dbeaf2','#9fc0d2'],
  fels:['#8d887d','#68645b','#aca79c'],
  feld:['#c9a94a','#b08f38','#d8bd62','#7a8a3a'],
  nebel:['#c8c4d8']
}).map(([k,v])=>[k,v.map(hx)]));

/* Linie des Pfads von der Mitte zu einer Seite, in Kacheln */
const MITTE=[KACHELN_B/2,KACHELN_H/2];
export function pfadPunkte(seite){
  const ziel={n:[MITTE[0],-1.5],s:[MITTE[0],KACHELN_H+1.5],w:[-1.5,MITTE[1]],o:[KACHELN_B+1.5,MITTE[1]]}[seite];
  const p=[];for(let i=0;i<=24;i++){const t=i/24,x=MITTE[0]+(ziel[0]-MITTE[0])*t,y=MITTE[1]+(ziel[1]-MITTE[1])*t,
    w=Math.sin(t*Math.PI*2+seite.charCodeAt(0))*0.7*Math.sin(t*Math.PI);
    p.push(seite==='n'||seite==='s'?[x+w,y]:[x,y+w])}
  return p;
}
const abstandZuLinie=(x,y,pts)=>{let m=Infinity;for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)),ex=ax+dx*t-x,ey=ay+dy*t-y;m=Math.min(m,ex*ex+ey*ey)}return Math.sqrt(m)};

/* Landschaftszüge je Art. Gibt für einen Punkt (in Kacheln) die Klasse zurück, oder null für "Wiese bzw. Wald wie üblich" */
function landschaft(g){
  const a=g.art;
  if(a==='lichtung'){const rx=ty=>12.8+1.4*Math.sin(ty*.45+.3);
    return (tx,ty)=>{const d=Math.abs(tx-rx(ty)),w=.95+.15*Math.sin(ty*.9+1);return d<w?['wasser',d/w]:d<w+.22?['ufer']:null}}
  if(a==='flusslauf'){const rx=ty=>3+ty*.75+1.6*Math.sin(ty*.55+1);
    return (tx,ty)=>{const d=Math.abs(tx-rx(ty)),w=1.45+.25*Math.sin(ty*.7);
      if(d<w)return ['wasser',d/w];if(d<w+.3)return ['ufer'];if(d<w+.9&&vn(tx*1.5,ty*1.5)>.62)return ['sand'];return null}}
  if(a==='seeufer'){return (tx,ty)=>{const e=((tx-12.3)/4.3)**2+((ty-6)/3.3)**2+(vn(tx*.9,ty*.9)-.5)*.35;
    if(e<1)return ['wasser',Math.sqrt(Math.max(0,e))];if(e<1.28)return ['sand'];return null}}
  if(a==='huegel'){return (tx,ty)=>{const h=vn(tx*.32+3,ty*.32+3)*1.3+vn(tx*.8,ty*.8)*.25;
    if(h>1.12&&vn(tx*2,ty*2)>.45)return ['fels'];
    const f=(h*5)%1;return f<.07?['hang']:null}}
  if(a==='feld'){const r=mulberry32(fnv1a(`feld|${g.nr}`)),felder=[];
    for(let i=0;i<3;i++)felder.push({x:2+r()*11,y:1.5+r()*9,w:3+r()*3,h:2+r()*2.2,quer:r()<.5});
    return (tx,ty)=>{for(const f of felder)if(tx>f.x&&tx<f.x+f.w&&ty>f.y&&ty<f.y+f.h){const k=f.quer?ty:tx;return ((k*4)%1)<.5?['feld',0]:['feld',1]}return null}}
  if(a==='kueste'){const seite=g.meer??'s';
    const tiefe=(tx,ty)=>({n:ty,s:KACHELN_H-ty,w:tx,o:KACHELN_B-tx})[seite];
    return (tx,ty)=>{const e=tiefe(tx,ty)-(vn(tx*.5,ty*.5)-.5)*1.4;
      if(e<4)return ['meer',e/4];if(e<5.4)return ['sand'];return null}}
  if(a==='berge'){return (tx,ty)=>{const h=vn(tx*.4+7,ty*.4+1);
    if(h>.7&&vn(tx*1.7,ty*1.7)>.35)return ['fels'];
    const e=((tx-5)/2.2)**2+((ty-10.5)/1.4)**2;if(e<1)return ['eis'];
    return null}}
  return ()=>null;
}

/* g: Eintrag aus lageDerGebiete. Ergebnis: {bild, bauplaetze, plaetze, wasser, gras, licht, rand} */
export function erzeugeBoden(g){
  const cv=document.createElement('canvas');cv.width=UB;cv.height=UH;
  const c=cv.getContext('2d'),img=c.createImageData(UB,UH),d=img.data;
  const zug=landschaft(g),winter=g.art==='berge';
  const grund=winter?PAL.schnee:PAL.wiese;
  const pfade=[g.eingang,g.ausgang,...(g.ausgaengeSpaeter??[])].filter(Boolean).map(pfadPunkte);
  const meerSeite=g.art==='kueste'?(g.meer??'s'):null,eingang=g.eingang?pfadPunkte(g.eingang):null;
  /* Wie weit ein Punkt im Wald liegt: unter 1 Lichtung, darüber Wald */
  const waldMass=(tx,ty)=>{let dx=(tx-9)/7.7,dy=(ty-7.5)/6.4;
    if(meerSeite==='n'&&dy<0||meerSeite==='s'&&dy>0)dy*=.55;if(meerSeite==='w'&&dx<0||meerSeite==='o'&&dx>0)dx*=.55;
    return dx*dx+dy*dy+(vn(tx*.7+g.nr*13,ty*.7)-.5)*.45};
  const nebel=new Float32Array(UB*UH),kronenPunkte=[];
  const klasse=new Array(KACHELN_B*KACHELN_H).fill(0).map(()=>({frei:0,n:0}));
  const wasser=[],gras=[];
  for(let uy=0;uy<UH;uy++)for(let ux=0;ux<UB;ux++){
    const tx=ux/16,ty=uy/16,n=hash(ux+g.nr*977,uy,1),n2=hash(ux,uy+g.nr*331,2);
    const z=zug(tx,ty),wm=waldMass(tx,ty),wald=wm>=1;
    let col,frei=false;
    if(z&&(z[0]==='wasser'||z[0]==='meer')){const P=PAL[z[0]],e=z[1];
      col=e>.88?P[2]:e<.45?P[1]:P[0];if(n<.012||(Math.sin(ux*.21+uy*.9+vn(tx,ty)*6)>.985&&e>.3))col=P[2];
      if(!wald&&n2<.02)wasser.push([ux*2,uy*2]);}
    else if(wald){const P=winter?PAL.waldSchnee:PAL.wald,q=vn(tx*1.6,ty*1.6),q2=vn(tx*3.3+5,ty*3.3);
      col=q>.62?P[2]:q<.36?P[1]:P[0];if(q2>.7)col=P[4];if(n<.04)col=P[3];
}
    else if(z&&z[0]==='ufer')col=PAL.ufer[n<.55?0:1];
    else if(z&&z[0]==='sand'){col=PAL.sand[n<.6?0:n<.9?1:2];frei=!!meerSeite}
    else if(z&&z[0]==='fels'){const q=vn(tx*3,ty*3);col=q>.6?PAL.fels[2]:q<.35?PAL.fels[1]:PAL.fels[0];if(winter&&vn(tx*2.5+1,ty*2.5)>.55)col=PAL.schnee[0]}
    else if(z&&z[0]==='eis')col=PAL.eis[n<.15?1:n>.9?2:0];
    else if(z&&z[0]==='feld'){col=z[1]?PAL.feld[1]:PAL.feld[0];if(n<.05)col=PAL.feld[2];if(n2<.01)col=PAL.feld[3]}
    else{const v=vn(tx*.9+g.nr*3,ty*.9);col=v>.66?grund[2]:v<.3?grund[1]:grund[0];
      if(!winter){if(n<.05)col=grund[3];else if(n>.965)col=grund[2];if(n2<.012)col=grund[4]}
      else if(n<.03)col=grund[3];
      if(z&&z[0]==='hang')col=winter?grund[3]:grund[1];
      frei=true;
      if(!winter&&n2>.9985&&wm<.8)gras.push([ux*2,uy*2]);}
    /* Pfade (Eingang immer, Ausgang zeichnet die Baustelle selbst, deshalb hier nur freihalten) */
    let aufPfad=false;
    for(const p of pfade){if(abstandZuLinie(tx,ty,p)<.95){aufPfad=true;break}}
    /* Nebel am Waldrand */
    const fk=Math.min(1,Math.max(0,(wm-.62)*1.5))*(1-Math.min(.7,Math.max(0,(wm-1.25)*1.1)))*(.35+.65*vn(tx*.45+5,ty*.45))*.38;
    /* Wald ist durchsichtig: darunter liegt der durchgehende Wald der ganzen Karte. So gibt es keine Kanten zwischen den Gebieten.
       Nur ein schmaler Gürtel Baumkronen am Lichtungsrand gehört zum Gebiet (im Schnee verschneit). */
    const i=(uy*UB+ux)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=wald?0:255;nebel[uy*UB+ux]=wald||z&&z[0]==='meer'?0:fk;
    if(wald&&!aufPfad&&n<.035&&wm<1.32)kronenPunkte.push([ux,uy]);
    const k=klasse[Math.floor(ty)*KACHELN_B+Math.floor(tx)];k.n++;if(frei&&!aufPfad&&wm<.86)k.frei++;
  }
  c.putImageData(img,0,0);
  kronen(c,kronenPunkte,winter,false);
  vernebeln(c,nebel);
  const bild=document.createElement('canvas');bild.width=GEBIET_B;bild.height=GEBIET_H;
  const b=bild.getContext('2d');b.imageSmoothingEnabled=false;b.drawImage(cv,0,0,GEBIET_B,GEBIET_H);
  if(eingang)zeichneWeg(b,eingang.map(([x,y])=>[x*KACHEL,y*KACHEL]));

  const frei=(tx,ty)=>tx>=0&&ty>=0&&tx<KACHELN_B&&ty<KACHELN_H&&klasse[ty*KACHELN_B+tx].frei>=klasse[ty*KACHELN_B+tx].n*.8;
  const r=mulberry32(fnv1a(`plaetze|${g.nr}|${g.art}`));
  /* Bauplätze: 3 Kacheln breit und 2 hoch frei (das Dach darf in die Reihe darüber ragen), mit Abstand zueinander */
  const kand=[];for(let ty=2;ty<KACHELN_H-1;ty++)for(let tx=1;tx<KACHELN_B-1;tx++){let ok=true;
    for(let y=-1;y<=0&&ok;y++)for(let x=-1;x<=1&&ok;x++)ok=frei(tx+x,ty+y);if(ok)kand.push([tx,ty,r()])}
  kand.sort((a,b)=>a[2]-b[2]);
  let bauplaetze=[];
  for(const abstand of [5,4,3.2,0]){bauplaetze=[];
    for(const [tx,ty] of kand){if(bauplaetze.every(([x,y])=>Math.hypot(x-tx,y-ty)>=abstand))bauplaetze.push([tx,ty]);if(bauplaetze.length===3)break}
    if(bauplaetze.length===3)break}
  while(bauplaetze.length<3)bauplaetze.push([[5,6],[8,10],[11,5]][bauplaetze.length]);
  /* Kleine Plätze: einzelne freie Kacheln, nicht zu nah an Bauplätzen und aneinander */
  const plaetze=[],einzel=[];
  for(let ty=0;ty<KACHELN_H;ty++)for(let tx=0;tx<KACHELN_B;tx++)if(frei(tx,ty)&&bauplaetze.every(([x,y])=>Math.abs(x-tx)>1.5||ty<y-2||ty>y))einzel.push([tx,ty,r()]);
  einzel.sort((a,b)=>a[2]-b[2]);
  for(const [tx,ty] of einzel)if(plaetze.every(([x,y])=>Math.hypot(x-tx,y-ty)>=1))plaetze.push([tx,ty]);
  const px=([tx,ty])=>[(tx+.5)*KACHEL,(ty+.5)*KACHEL];
  return {bild,bauplaetze:bauplaetze.map(([tx,ty])=>[(tx+.5)*KACHEL,(ty+1)*KACHEL-4]),plaetze:plaetze.map(px),wasser,gras,
    fluege:einzel.slice(0,24).map(px)};
}

/* Baumkronen von oben: dunkler Rand, Fläche, Licht oben links. Punkte in Einheiten, von oben nach unten gezeichnet.
   kacheln=true: am Rand wiederholen, damit das Stück nahtlos gekachelt werden kann. */
function kronen(c,punkte,winter,kacheln){
  const P=winter?['#16302a','#22403a','#3a5a54','#dfe8ee']:['#0f2416','#1b3a24','#2a5230','#3f6e3a'];
  punkte.sort((a,b)=>a[1]-b[1]);
  for(const [x0,y0] of punkte){
    const r=4+Math.floor(hash(x0,y0,3)*4);
    const lagen=kacheln?[[0,0],[UB,0],[-UB,0],[0,UH],[0,-UH],[UB,UH],[-UB,-UH],[UB,-UH],[-UB,UH]]:[[0,0]];
    for(const [dx,dy] of lagen){const x=x0+dx,y=y0+dy;
      if(x<-r||y<-r||x>UB+r||y>UH+r)continue;
      c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x-r+1,y+r-1,r*2,2);
      for(let yy=-r;yy<=r;yy++){const w=Math.round(Math.sqrt(r*r-yy*yy));c.fillStyle=P[0];c.fillRect(x-w,y+yy,w*2+1,1);
        if(w>1){c.fillStyle=P[1];c.fillRect(x-w+1,y+yy,w*2-1,1)}}
      for(let yy=-r+1;yy<=0;yy++){const w=Math.round(Math.sqrt((r-2)**2-(yy+1)**2)||0);if(w>0){c.fillStyle=P[2];c.fillRect(x-w-1,y+yy-1,w+1,1)}}
      c.fillStyle=P[3];c.fillRect(x-Math.ceil(r/2),y-Math.ceil(r/2),2,1);
    }
  }
}

/* Nebel über das fertige Bild legen (nebel: Deckkraft je Einheit) */
function vernebeln(c,nebel,farbe=PAL.nebel[0]){
  const img=c.getImageData(0,0,UB,UH),d=img.data;
  for(let i=0;i<nebel.length;i++){const k=nebel[i];if(k<=0)continue;const j=i*4;
    d[j]+=(farbe[0]-d[j])*k;d[j+1]+=(farbe[1]-d[j+1])*k;d[j+2]+=(farbe[2]-d[j+2])*k}
  c.putImageData(img,0,0);
}

const alsBild=cv=>{const bild=document.createElement('canvas');bild.width=GEBIET_B;bild.height=GEBIET_H;
  const b=bild.getContext('2d');b.imageSmoothingEnabled=false;b.drawImage(cv,0,0,GEBIET_B,GEBIET_H);return bild};

/* Wald unter der ganzen Karte: ein nahtlos kachelbares Stück aus Baumkronen mit leichtem Nebel */
export function erzeugeWald(){
  const cv=document.createElement('canvas');cv.width=UB;cv.height=UH;
  const c=cv.getContext('2d');
  c.fillStyle='#102418';c.fillRect(0,0,UB,UH);
  const punkte=[],r=mulberry32(fnv1a('wald'));
  for(let i=0;i<900;i++)punkte.push([Math.floor(r()*UB),Math.floor(r()*UH)]);
  kronen(c,punkte,false,true);
  const nebel=new Float32Array(UB*UH);
  for(let y=0;y<UH;y++)for(let x=0;x<UB;x++){const a=x/UB*Math.PI*2,b=y/UH*Math.PI*2;
    nebel[y*UB+x]=.1+vn(Math.cos(a)*2+5,Math.sin(a)*2+Math.cos(b)*2)*.06}
  vernebeln(c,nebel);
  return alsBild(cv);
}

/* Nebelschicht für die ganze Karte: weiche Schwaden, nahtlos kachelbar, mit Deckkraft. Wird langsam darübergeschoben. */
export function erzeugeNebel(){
  const W=144,H=120,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const c=cv.getContext('2d'),img=c.createImageData(W,H),d=img.data,f=PAL.nebel[0];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=x/W*Math.PI*2,b=y/H*Math.PI*2;
    const v=Math.sin(a+Math.sin(b)*1.3)*.5+Math.sin(b*2+Math.cos(a*2)*.9)*.35+Math.sin(a*3-b)*.15;
    const i=(y*W+x)*4;d[i]=f[0];d[i+1]=f[1];d[i+2]=f[2];d[i+3]=Math.max(0,v-.05)*120}
  c.putImageData(img,0,0);
  return cv;   // klein, wird weich auf 4-fache Größe gestreckt
}

/* Meer jenseits einer Küste. seite: wo die Küste liegt (von dieser Zelle aus gesehen).
   Das Meer schließt dort an und läuft zu den anderen Seiten weich in den Wald aus (dort durchsichtig). */
export function erzeugeMeer(seite){
  const cv=document.createElement('canvas');cv.width=UB;cv.height=UH;
  const c=cv.getContext('2d'),img=c.createImageData(UB,UH),d=img.data,P=PAL.meer;
  for(let uy=0;uy<UH;uy++)for(let ux=0;ux<UB;ux++){const tx=ux/16,ty=uy/16,n=hash(ux,uy,9);
    const tiefe={n:ty,s:KACHELN_H-ty,w:tx,o:KACHELN_B-tx}[seite],breit=1+tiefe*.09,quer=seite==='n'||seite==='s'?(tx-9)/(4.8*breit):(ty-7.5)/(4.8*breit);
    const m=quer*quer+(tiefe/11)**2+(vn(tx*.6,ty*.6)-.5)*.5*Math.min(1,tiefe/3);
    let col=P[1];if(n<.006)col=P[2];else if(hash(ux>>3,uy>>2,4)<.04&&n<.5)col=P[0];
    const i=(uy*UB+ux)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=m<1?255:0}
  c.putImageData(img,0,0);
  return alsBild(cv);
}
