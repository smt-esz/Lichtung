/* Wege (Paket 4). Ein Weg gehört zur Verbindung zweier Gebiete, nicht zu einem Gebiet.
   Er wird deshalb auf beiden Seiten mit derselben Funktion und demselben Aussehen gezeichnet und trifft sich genau an der Grenze.
   Vorerst gibt es eine Art (Schotterweg). Weitere Arten (z. B. Pflaster) kommen als Eintrag in WEGARTEN dazu
   und gelten dann für die ganze Verbindung. */
import {hash} from '../canvas/rauschen.js';

export const WEGARTEN={
  schotter:{rand:'#8a7250',grund:'#b39868',hell:'#cdb489',stein:'#8f8a80',breite:14}
};

/* c: Kontext, punkte: [[x,y],...] in Pixeln, anteil: wie weit der Weg schon reicht (0 bis 1),
   nurSpur: erst ein paar Steine (erste Stufe des Pfads) */
export function zeichneWeg(c,punkte,anteil=1,nurSpur=false,art='schotter'){
  const A=WEGARTEN[art],b=A.breite,h=b/2;
  /* Punkte gleichmäßig alle 2 Pixel */
  const proben=[];
  for(let i=1;i<punkte.length;i++){const [ax,ay]=punkte[i-1],[bx,by]=punkte[i],l=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(l/2));
    for(let k=0;k<n;k++)proben.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n])}
  const bis=Math.round(proben.length*anteil),gitter=v=>Math.round(v/2)*2;
  if(nurSpur){for(let i=0;i<bis;i+=9){const [x,y]=proben[i];c.fillStyle=A.hell;c.fillRect(gitter(x)-2,gitter(y)-2,6,4);c.fillStyle=A.stein;c.fillRect(gitter(x)-2,gitter(y)+2,6,2)}return}
  for(let i=0;i<bis;i++){const [x,y]=proben[i];c.fillStyle=A.rand;c.fillRect(gitter(x)-h,gitter(y)-h,b,b)}
  for(let i=0;i<bis;i++){const [x,y]=proben[i];c.fillStyle=A.grund;c.fillRect(gitter(x)-h+2,gitter(y)-h+2,b-4,b-4)}
  for(let i=0;i<bis;i+=3){const [x,y]=proben[i],gx=gitter(x),gy=gitter(y),r=hash(gx,gy,13);
    if(r<.35){c.fillStyle=A.hell;c.fillRect(gx-2+Math.round(r*8)*2-4,gy-2,2,2)}
    else if(r>.8){c.fillStyle=A.stein;c.fillRect(gx+2,gy+Math.round(r*4)*2-4,2,2)}}
}
