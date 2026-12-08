/* Boden eines Gebiets (Paket 4): ein Ausschnitt der festen Weltkarte (growth/weltkarte.js).
   Weil alles aus derselben Rechnung für die ganze Welt kommt, passen benachbarte Gebiete nahtlos aneinander.
   Zu noch nicht entdeckten Gebieten hin wird der Rand weich durchsichtig: darunter liegt der Wald mit Nebel.
   Gezeichnet wird in Einheiten von 2 Pixeln (16 Einheiten pro Kachel), wie im Stiltest bei 32-px-Kacheln.

   Liefert außerdem, wo gebaut werden kann: drei Bauplätze für Bauwerke, eine Reihe kleiner Plätze für Pflanzen,
   Tiere und Überraschungen, und Punkte für die Feinheiten (Glitzern auf dem Wasser, Gras im Wind, Glühwürmchen). */
import {hash,vn} from './rauschen.js';
import {mulberry32,fnv1a} from '../growth/zufall.js';
import {GEBIET_B,GEBIET_H,KACHELN_B,KACHELN_H,KACHEL} from './lage.js';
import {gelaende,KB,KH} from '../growth/weltkarte.js';

const UB=GEBIET_B/2, UH=GEBIET_H/2;
const BLUETEN=[[156,116,200],[244,241,230],[240,201,58],[200,162,224]];   // 288 x 240 Einheiten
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

/* Weg zwischen den Mitten zweier Gebiete, in Kacheln der Welt. Gleiche Rechnung für beide Seiten. */
export function wegZwischen(a,b){
  const ax=a.gx*KB+KB/2,ay=a.gy*KH+KH/2,bx=b.gx*KB+KB/2,by=b.gy*KH+KH/2,nx=-(by-ay),ny=bx-ax,l=Math.hypot(nx,ny);
  const s=hash(Math.min(a.gx,b.gx)*7+Math.max(a.gx,b.gx),Math.min(a.gy,b.gy)*7+Math.max(a.gy,b.gy),31)<.5?1:-1,p=[];
  for(let i=0;i<=30;i++){const t=i/30,w=Math.sin(t*Math.PI*2)*1.1*s;p.push([ax+(bx-ax)*t+nx/l*w,ay+(by-ay)*t+ny/l*w])}
  return p;
}
const abstandZuLinie=(x,y,pts)=>{let m=Infinity;for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)),ex=ax+dx*t-x,ey=ay+dy*t-y;m=Math.min(m,ex*ex+ey*ey)}return Math.sqrt(m)};

/* g: {gx, gy}. sichtbar(gx, gy): ob ein Nachbar offen (oder sichtbares Meer) ist. wege: Linien in Kacheln der Welt, die hier freizuhalten sind.
   Ergebnis: {bild, bauplaetze, plaetze, wasser, gras, fluege} (Pixel im Gebiet) */
export function erzeugeBoden(g,{sichtbar,wege=[]}){
  const RANDU=10,W=UB+RANDU*2,H=UH+RANDU*2;   // mit Rand, damit Baumkronen über die Grenze hinweg gleich aussehen
  const cv=document.createElement('canvas');cv.width=UB;cv.height=UH;
  const c=cv.getContext('2d'),img=c.createImageData(UB,UH),d=img.data;
  const x0=g.gx*KB,y0=g.gy*KH;
  /* Abstand (in Kacheln) zum nächsten nicht entdeckten Nachbarn */
  const zu=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&!sichtbar(g.gx+dx,g.gy+dy))zu.push([dx,dy]);
  const abstandZu=(tx,ty)=>{let m=Infinity;for(const [dx,dy] of zu){
    const ax=dx<0?tx:dx>0?KB-tx:Infinity,ay=dy<0?ty:dy>0?KH-ty:Infinity;
    m=Math.min(m,dx&&dy?Math.hypot(ax,ay):dx?ax:ay)}return m};
  const nebel=new Float32Array(UB*UH),kronenPunkte=[],klasse=Array.from({length:KB*KH},()=>({frei:0,n:0})),wasser=[],gras=[];
  for(let uy=-RANDU;uy<UH+RANDU;uy++)for(let ux=-RANDU;ux<UB+RANDU;ux++){
    const tx=ux/16,ty=uy/16,X=x0+tx,Y=y0+ty,UX=g.gx*UB+ux,UY=g.gy*UH+uy;
    const innen=ux>=0&&uy>=0&&ux<UB&&uy<UH;
    const rand=abstandZu(tx,ty),schwelle=.8+1.6*vn(X*.35,Y*.35);
    const n=hash(UX,UY,1),n2=hash(UX,UY,2);
    if(!innen){/* nur Baumkronen, die in das Gebiet hineinragen */
      if(n<.04){const G=gelaende(X,Y);if(G.art==='wald'?n<.035:rand>=schwelle&&rand<schwelle+.9)kronenPunkte.push([ux,uy,G.hoehe>.68,UX,UY])}continue}
    const G=gelaende(X,Y),a=G.art;
    let col,frei=false;
    if(a==='meer'||a==='wasser'){const P=PAL[a],e=G.tiefe??.5;
      col=e<.12?P[2]:e>.55?P[1]:P[0];if(n<.012||(Math.sin(UX*.21+UY*.9+vn(X,Y)*6)>.985&&e>.3))col=P[2];
      /* Gischt am Strand, heller Rand am Ufer */
      if(a==='meer'&&e<.07)col=n<.5?P[3]:P[2];else if(e<.05&&n<.35)col=P[3];
      if(n2<.02&&rand>schwelle)wasser.push([ux*2,uy*2])}
    else if(a==='ufer'){col=PAL.ufer[n<.55?0:1];if(n2<.06)col=PAL.fels[2];else if(n2>.95)col=PAL.wiese[3]}
    else if(a==='strand'){col=PAL.sand[n<.6?0:n<.9?1:2];frei=true;
      const nah=['meer','wasser'].includes(gelaende(X,Y+.3).art)||['meer','wasser'].includes(gelaende(X+.3,Y).art)||['meer','wasser'].includes(gelaende(X-.3,Y-.2).art);
      if(nah)col=n<.7?PAL.sand[3]:PAL.sand[1];else if(n2<.006)col=PAL.fels[2];else if(n2>.997)col=[242,216,200]}
    else if(a==='fels'){const q=vn(X*3,Y*3);col=q>.6?PAL.fels[2]:q<.35?PAL.fels[1]:PAL.fels[0];if(Math.abs(vn(X*1.3+7,Y*4)-.5)<.025)col=[80,76,68];if(G.hoehe>.72&&vn(X*2.5+1,Y*2.5)>.55)col=PAL.schnee[0]}
    else if(a==='feld'){col=((G.reihe*4)%1)<.5?PAL.feld[0]:PAL.feld[1];if(n<.05)col=PAL.feld[2];if(n2<.01)col=PAL.feld[3];
      /* Rand der Parzelle: ein schmaler Grasstreifen, damit Felder nicht wie ausgeschnitten wirken */
      const fx=((X/4)%1+1)%1,fy=((Y/3)%1+1)%1,rd=Math.min(fx,1-fx)*4,rh=Math.min(fy,1-fy)*3;if(Math.min(rd,rh)<.09)col=n<.5?PAL.wiese[3]:PAL.wiese[1];else if(Math.min(rd,rh)<.16&&n<.5)col=PAL.feld[3]}
    else if(a==='wald'){const P=G.hoehe>.68?PAL.waldSchnee:PAL.wald,q=vn(X*1.6,Y*1.6);col=q>.6?P[2]:q<.36?P[1]:P[0];if(n<.035)kronenPunkte.push([ux,uy,G.hoehe>.68,UX,UY])}
    else{const schnee=a==='schnee',grund=schnee?PAL.schnee:PAL.wiese,v=vn(X*.9,Y*.9);
      col=v>.66?grund[2]:v<.3?grund[1]:grund[0];
      if(!schnee){if(n<.05)col=grund[3];else if(n>.965)col=grund[2];if(n2<.012)col=grund[4];if(n2>.9985)gras.push([ux*2,uy*2]);
        if(a!=='huegel'&&n2>.9935&&n2<.998&&vn(X*.7+3,Y*.7)>.55)col=BLUETEN[Math.floor(n*BLUETEN.length)]}
      else{if(n<.03)col=grund[3];else if(n2>.996)col=[255,255,255];else if(n2<.004)col=[159,192,210]}
      if(a==='huegel'&&((G.hoehe*30)%1)<.12)col=grund[1];
      frei=true}
    /* Zum Unentdeckten hin: weich durchsichtig, davor ein Saum aus Baumkronen und etwas Nebel */
    const durch=rand<schwelle;
    if(a!=='wald'&&rand>=schwelle&&rand<schwelle+.9&&n<.04)kronenPunkte.push([ux,uy,G.hoehe>.68,UX,UY]);
    /* Weicher Übergang zum Wald dahinter: über knapp zwei Kacheln wird der Boden langsam deckend */
    const ueber=Math.min(1,(rand-schwelle)/1.8);
    const fk=0;   // seit Paket 5 kein Schleier mehr im Gebiet, der Nebel darüber blendet weich aus
    let aufWeg=false;for(const p of wege)if(abstandZuLinie(X,Y,p)<.95){aufWeg=true;break}
    const i=(uy*UB+ux)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=durch?0:Math.round(255*ueber*ueber*(3-2*ueber));nebel[uy*UB+ux]=durch||a==='meer'?0:fk;
    const k=klasse[Math.floor(ty)*KB+Math.floor(tx)];k.n++;if(frei&&!aufWeg&&rand>schwelle+1.2)k.frei++;
  }
  c.putImageData(img,0,0);
  kronen(c,kronenPunkte.filter(p=>!p[2]),false,false);
  kronen(c,kronenPunkte.filter(p=>p[2]),true,false);
  vernebeln(c,nebel);
  const bild=alsBild(cv);

  const frei=(tx,ty)=>tx>=0&&ty>=0&&tx<KB&&ty<KH&&klasse[ty*KB+tx].frei>=klasse[ty*KB+tx].n*.8;
  const r=mulberry32(fnv1a(`plaetze|${g.gx}|${g.gy}`));
  /* Bauplätze: 3 Kacheln breit und 2 hoch frei (das Dach darf in die Reihe darüber ragen), mit Abstand zueinander */
  const kand=[];for(let ty=2;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){let ok=true;
    for(let y=-1;y<=0&&ok;y++)for(let x=-1;x<=1&&ok;x++)ok=frei(tx+x,ty+y);if(ok)kand.push([tx,ty,r()])}
  kand.sort((a,b)=>a[2]-b[2]);
  let bauplaetze=[];
  for(const abstand of [5,4,3.2,0]){bauplaetze=[];
    for(const [tx,ty] of kand){if(bauplaetze.every(([x,y])=>Math.hypot(x-tx,y-ty)>=abstand))bauplaetze.push([tx,ty]);if(bauplaetze.length===3)break}
    if(bauplaetze.length===3)break}
  while(bauplaetze.length<3)bauplaetze.push([[5,6],[8,10],[12,5]][bauplaetze.length]);
  /* Kleine Plätze: einzelne freie Kacheln, nicht zu nah an Bauplätzen und aneinander */
  const plaetze=[],einzel=[];
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++)if(frei(tx,ty)&&bauplaetze.every(([x,y])=>Math.abs(x-tx)>1.5||ty<y-2||ty>y))einzel.push([tx,ty,r()]);
  einzel.sort((a,b)=>a[2]-b[2]);
  for(const [tx,ty] of einzel)if(plaetze.every(([x,y])=>Math.hypot(x-tx,y-ty)>=1))plaetze.push([tx,ty]);
  const px=([tx,ty])=>[(tx+.5)*KACHEL,(ty+.5)*KACHEL];
  return {bild,bauplaetze:bauplaetze.map(([tx,ty])=>[(tx+.5)*KACHEL,(ty+1)*KACHEL-4]),plaetze:plaetze.map(px),wasser,gras,fluege:einzel.slice(0,24).map(px)};
}

/* Baumkronen von oben: dunkler Rand, Fläche, Licht oben links. Punkte in Einheiten, von oben nach unten gezeichnet.
   kacheln=true: am Rand wiederholen, damit das Stück nahtlos gekachelt werden kann. */
function kronen(c,punkte,winter,kacheln){
  const P=winter?['#16302a','#22403a','#3a5a54','#dfe8ee']:['#0f2416','#1b3a24','#2a5230','#3f6e3a'];
  punkte.sort((a,b)=>a[1]-b[1]);
  for(const [x0,y0,,wx,wy] of punkte){
    const r=4+Math.floor(hash(wx??x0,wy??y0,3)*4);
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

