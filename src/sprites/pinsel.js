/* Pinsel für die Grafiken (Paket 5), wie im Stiltest bei 32-px-Kacheln:
   gezeichnet wird in Einheiten zu 2 Pixeln (16 Einheiten pro Kachel), halbe Einheiten ergeben feine 1-Pixel-Details.
   Koordinaten relativ zum Fußpunkt (unten in der Mitte), nach oben negativ.

   Jede Grafik wird einmal in ein kleines Bild vorgezeichnet und danach nur noch kopiert (spriteBild).
   Dabei bekommt alles, was auf dem Boden steht, einen dunklen Umriss. So heben sich Dinge auf Wiese, Sand und Schnee
   gleich gut ab, ohne dass jede Grafik ihren Umriss selbst malen muss. */

/* k (seit Paket 21): Maßstab. Die Formen werden größer, das Raster bleibt bei 1 Pixel (so bleibt die Grafik so fein wie die anderen). */
export function pinsel(c,x0,y0,k=1){
  x0=Math.round(x0);y0=Math.round(y0);
  const p=v=>Math.round(v*2*k);
  const R=(x,y,w,h,f)=>{const a=p(x),b=p(y),w2=Math.max(1,p(x+w)-a),h2=Math.max(1,p(y+h)-b);c.fillStyle=f;c.fillRect(x0+a,y0+b,w2,h2)};
  const P=(x,y,f)=>{c.fillStyle=f;c.fillRect(x0+p(x),y0+p(y),1,1)};
  /* Ellipse in Pixelzeilen */
  const E=(cx,cy,rx,ry,f)=>{c.fillStyle=f;const q=2*k,a=Math.floor((cy-ry)*q),b=Math.ceil((cy+ry)*q);
    for(let py=a;py<b;py++){const dy=((py+.5)/q-cy)/ry;if(dy*dy>1)continue;const hw=rx*Math.sqrt(1-dy*dy),l=Math.round((cx-hw)*q),r=Math.round((cx+hw)*q);if(r>l)c.fillRect(x0+l,y0+py,r-l,1)}};
  const D=(cx,cy,r,f)=>E(cx,cy,r,r,f);
  /* Linie, Breite w in Einheiten */
  const L=(xa,ya,xb,yb,f,w=1)=>{c.fillStyle=f;let a=p(xa),b=p(ya);const e=p(xb),g=p(yb),s=Math.max(1,p(w)),dx=Math.abs(e-a),dy=-Math.abs(g-b),sx=a<e?1:-1,sy=b<g?1:-1;let err=dx+dy;
    for(let n=0;n<600;n++){c.fillRect(x0+a,y0+b,s,s);if(a===e&&b===g)break;const e2=2*err;if(e2>=dy){err+=dy;a+=sx}if(e2<=dx){err+=dx;b+=sy}}};
  /* Seit Paket 11b: Zeichenfläche und Fußpunkt, damit ein Zusatz die Oberkante einer fertigen Grafik findet (fantasy.js) */
  return {R,P,E,D,L,flaeche:c,fx:x0,fy:y0,k};
}

/* Seit Paket 21e: trocken, solange ein Bauwerk fern vom Wasser gezeichnet wird (zeichner.js setzt es). Boote liegen dann auf Böcken. */
let TROCKEN=false;
export function setzeTrocken(v){TROCKEN=!!v}
export const istTrocken=()=>TROCKEN;

const merk=new Map();
const UMRISS=[26,22,18,215];

/* Ein vorgezeichnetes Bild. b: Breite und Höhe in Einheiten, Fußpunkt unten in der Mitte, darunter noch fuss Einheiten Platz.
   zeichne(oben, unten): oben bekommt einen Umriss, unten (Schatten, Wasser, Bodenflecken) nicht. */
export function spriteBild(schluessel,zeichne,{b=64,h=64,fuss=8,k=1}={}){
  let s=merk.get(schluessel);if(s)return s;
  const W=b*2,H=(h+fuss)*2,ax=W/2,ay=h*2;
  const mach=()=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;return cv};
  const unten=mach(),oben=mach();
  zeichne(pinsel(oben.getContext('2d'),ax,ay,k),pinsel(unten.getContext('2d'),ax,ay,Math.min(k,1.3)));   // unten (Schatten, Wasser) wächst weniger mit
  umreissen(oben);
  unten.getContext('2d').drawImage(oben,0,0);
  s={bild:unten,ax,ay,oben};merk.set(schluessel,s);return s;
}
export function stempel(c,s,x,y){c.drawImage(s.bild,Math.round(x)-s.ax,Math.round(y)-s.ay)}

/* Dunkler Umriss außen um alles Deckende */
function umreissen(cv){
  const c=cv.getContext('2d'),W=cv.width,H=cv.height,img=c.getImageData(0,0,W,H),d=img.data,deckt=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++)deckt[i]=d[i*4+3]>160?1:0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(d[i*4+3])continue;
    if((x>0&&deckt[i-1])||(x<W-1&&deckt[i+1])||(y>0&&deckt[i-W])||(y<H-1&&deckt[i+W])){d.set(UMRISS,i*4)}}
  c.putImageData(img,0,0);
  masken.set(cv,{deckt,W,H});   // 28h: für den Glanz, damit die Fläche nicht noch einmal ausgelesen wird
}

/* Glanz (Paket 28h): die Kanten einer Grafik, die zur Sonne zeigen. Oben immer, dazu die Seite, von der die Sonne kommt
   (seite 1: rechts, -1: links, 0: keine). warm: Morgen und Abend golden, sonst fast weiß. Einmal pro Grafik und Lage gerechnet. */
const masken=new WeakMap(),glaenze=new WeakMap();
export function glanzform(s,seite,warm){
  let m=glaenze.get(s);if(!m){m=new Map();glaenze.set(s,m)}
  const k=seite+'|'+warm;let cv=m.get(k);if(cv)return cv;
  const mk=masken.get(s.oben);cv=document.createElement('canvas');cv.width=s.oben.width;cv.height=s.oben.height;m.set(k,cv);if(!mk)return cv;
  const {deckt,W,H}=mk,c=cv.getContext('2d'),img=c.createImageData(W,H),d=img.data,f=warm?[255,200,120]:[255,246,222];
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!deckt[i])continue;
    const oben=!deckt[i-W],oben2=!oben&&y>1&&!deckt[i-2*W],seitlich=seite!==0&&!deckt[i+seite],seitlich2=seite!==0&&!seitlich&&!deckt[i+seite*2];
    const a=oben?(seitlich?255:225):seitlich?(oben2?220:200):oben2?110:seitlich2?95:0;if(!a)continue;
    d[i*4]=f[0];d[i*4+1]=f[1];d[i*4+2]=f[2];d[i*4+3]=a}
  c.putImageData(img,0,0);return cv;
}

/* Schattenbild (Paket 9): die Form des oberen Teils (ohne Schatten und Wasser) in einer Farbe, einmal pro Grafik */
const umrisse=new WeakMap();
export function schattenform(s){
  let cv=umrisse.get(s);if(cv)return cv;
  cv=document.createElement('canvas');cv.width=s.oben.width;cv.height=s.oben.height;
  const c=cv.getContext('2d');c.drawImage(s.oben,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#0c2a30';c.fillRect(0,0,cv.width,cv.height);   // seit 21c blaugrün: Schatten bekommen nur Himmelslicht
  umrisse.set(s,cv);return cv;
}
