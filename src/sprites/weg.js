/* Wege (Paket 4, in Paket 5 poliert). Ein Weg gehört zur Verbindung zweier Gebiete, nicht zu einem Gebiet.
   Er wird deshalb auf beiden Seiten mit derselben Funktion und demselben Aussehen gezeichnet und trifft sich genau an der Grenze.
   Vorerst gibt es eine Art (Schotterweg). Weitere Arten (z. B. Pflaster) kommen als Eintrag in WEGARTEN dazu
   und gelten dann für die ganze Verbindung.
   Wo der Weg über Wasser führt, liegt eine Bohlenbrücke mit Geländer (wasserBei sagt, wo Wasser ist). */
import {hash} from '../canvas/rauschen.js';

export const WEGARTEN={
  schotter:{rand:'#8a7250',grund:'#b39868',hell:'#cdb489',stein:'#8f8a80',dunkel:'#9a8058',breite:14},
  pflaster:{rand:'#6a665e',grund:'#a8a294',hell:'#c4bfb2',stein:'#86817a',dunkel:'#8d887d',breite:14},
  /* Seit Paket 10d (Regel 3): schmaler Trampelpfad aus Erde zwischen den Bauwerken eines Gebiets. Wird später zu Schotter. */
  trampel:{rand:'#7d6a44',grund:'#9c8455',hell:'#b39a68',stein:'#6f8a3a',dunkel:'#86704a',breite:8}
};

/* Fußspur (Regel 3): kleine Tritte abwechselnd links und rechts der Linie, wo bald ein Trampelpfad wird.
   Keine Brücke: über Wasser bleibt die Spur weg. */
export function zeichneSpur(c,punkte,wasserBei=null){
  const proben=[];
  for(let i=1;i<punkte.length;i++){const [ax,ay]=punkte[i-1],[bx,by]=punkte[i],l=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(l/2));
    for(let k=0;k<n;k++)proben.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n])}
  for(let i=3,s=1;i<proben.length;i+=5,s=-s){
    const [x,y]=proben[i],[ax,ay]=proben[i-3],l=Math.hypot(x-ax,y-ay)||1,nx=-(y-ay)/l,ny=(x-ax)/l;
    if(wasserBei?.(x,y))continue;
    const px=Math.round((x+nx*3*s)/2)*2,py=Math.round((y+ny*3*s)/2)*2;
    c.fillStyle='#4f6b2c';c.fillRect(px-2,py,4,2);c.fillStyle='#6d5a3a';c.fillRect(px-2,py-2,4,2);
  }
}
const BRUECKE={bohle:'#a77947',bohleL:'#c29262',fuge:'#7e5634',gelaender:'#583720',pfosten:'#7a4e2c'};

/* c: Kontext, punkte: [[x,y],...] in Pixeln, anteil: wie weit der Weg schon reicht (0 bis 1),
   nurSpur: erst ein paar Steine (erste Stufe des Pfads), wasserBei(x,y): ob dort Wasser ist (für die Brücke) */
export function zeichneWeg(c,punkte,anteil=1,nurSpur=false,art='schotter',wasserBei=null){
  const A=WEGARTEN[art],b=A.breite,h=b/2;
  /* Punkte gleichmäßig alle 2 Pixel */
  const proben=[];
  for(let i=1;i<punkte.length;i++){const [ax,ay]=punkte[i-1],[bx,by]=punkte[i],l=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(l/2));
    for(let k=0;k<n;k++)proben.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n])}
  const bis=Math.round(proben.length*anteil),gitter=v=>Math.round(v/2)*2;
  if(nurSpur){for(let i=0;i<bis;i+=9){const [x,y]=proben[i];c.fillStyle=A.hell;c.fillRect(gitter(x)-2,gitter(y)-2,6,4);c.fillStyle=A.stein;c.fillRect(gitter(x)-2,gitter(y)+2,6,2)}return}
  /* Brücke: Wasser unter dem Weg, mit etwas Vorlauf auf beiden Seiten */
  const nass=proben.map(([x,y])=>!!wasserBei?.(x,y));
  const bruecke=nass.map((_,i)=>{for(let k=-4;k<=4;k++)if(nass[i+k])return true;return false});
  /* Weicher Rand: nicht jeder Randpunkt wird gesetzt, so franst der Weg leicht ins Gras aus */
  for(let i=0;i<bis;i++){if(bruecke[i])continue;const [x,y]=proben[i],gx=gitter(x),gy=gitter(y);c.fillStyle=A.rand;
    const r=hash(gx,gy,17);c.fillRect(gx-h+(r<.3?2:0),gy-h,b-(r>.7?2:0),b)}
  for(let i=0;i<bis;i++){if(bruecke[i])continue;const [x,y]=proben[i];c.fillStyle=A.grund;c.fillRect(gitter(x)-h+2,gitter(y)-h+2,b-4,b-4)}
  /* Fahrspur in der Mitte etwas heller, dazu Kies und einzelne Steine */
  for(let i=0;i<bis;i+=2){if(bruecke[i])continue;const [x,y]=proben[i],gx=gitter(x),gy=gitter(y),r=hash(gx,gy,13);
    if(r<.5){c.fillStyle=A.hell;c.fillRect(gx-2,gy-2,2,2)}
    if(r>.82){c.fillStyle=A.stein;c.fillRect(gx+2+Math.round(r*2)*2-2,gy+Math.round(r*4)*2-4,2,2)}
    else if(r>.7){c.fillStyle=A.dunkel;c.fillRect(gx-4,gy+2,2,2)}}
  /* Bohlenbrücke */
  for(let i=0;i<bis;i++){if(!bruecke[i])continue;
    const [x,y]=proben[i];
    c.fillStyle=BRUECKE.bohle;c.fillRect(gitter(x)-h,gitter(y)-h,b,b);
  }
  for(let i=0;i<bis;i++){if(!bruecke[i])continue;
    const [x,y]=proben[i],[ax,ay]=proben[Math.max(0,i-1)],[bx,by]=proben[Math.min(proben.length-1,i+1)],l=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/l,ny=(bx-ax)/l;
    if(i%2===0){c.fillStyle=i%4?BRUECKE.fuge:BRUECKE.bohleL;for(let t=-h+1;t<=h-1;t+=1)c.fillRect(Math.round(x+nx*t),Math.round(y+ny*t),1,1)}
    c.fillStyle=BRUECKE.gelaender;for(const s of [-1,1])c.fillRect(Math.round(x+nx*(h+1)*s)-1,Math.round(y+ny*(h+1)*s)-1,2,2);
    if(i%8===0){c.fillStyle=BRUECKE.pfosten;for(const s of [-1,1])c.fillRect(Math.round(x+nx*(h+1)*s)-1,Math.round(y+ny*(h+1)*s)-5,2,5)}
  }
}
