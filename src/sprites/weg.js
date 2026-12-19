/* Wege (Paket 4, in Paket 5 poliert). Ein Weg gehört zur Verbindung zweier Gebiete, nicht zu einem Gebiet.
   Er wird deshalb auf beiden Seiten mit derselben Funktion und demselben Aussehen gezeichnet und trifft sich genau an der Grenze.
   Vorerst gibt es eine Art (Schotterweg). Weitere Arten (z. B. Pflaster) kommen als Eintrag in WEGARTEN dazu
   und gelten dann für die ganze Verbindung.
   Wo der Weg über Wasser führt, liegt eine Bohlenbrücke mit Geländer (wasserBei sagt, wo Wasser ist). */
import {hash,vn} from '../canvas/rauschen.js';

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

/* Seit Paket 17: Wege eines Gebiets werden zusammen gezeichnet, erst alle Ränder, dann alle Flächen, dann Kies und Brücken.
   So hat eine Abzweigung keine Kontur zwischen den Wegen, die Wege fließen ineinander.
   Ein freies Ende (kein anderer Weg schließt dort an, sagt der Aufrufer) läuft aus: die Kontur löst sich auf, die Fläche
   zerfällt in einzelnen Schotter, und ein paar Steine liegen noch ein Stück weiter im Gras, wie vom Weg gekickt. */
export const AUSLAUF=40;
/* c: Kontext. liste: [{punkte: [[x,y],...] in Pixeln, anteil (0 bis 1, wie weit der Weg schon reicht), nurSpur (erst ein
   paar Steine), art, wasserBei(x,y) (für die Brücke), frei: [Anfang, Ende] laufen aus (Ende: das sichtbare Ende)}] */
export function zeichneWege(c,liste){
  const gitter=v=>Math.round(v/2)*2;
  const W=[];
  for(const w of liste){const A=WEGARTEN[w.art??'schotter'],b=A.breite,h=b/2,punkte=w.punkte;
    const proben=[];
    for(let i=1;i<punkte.length;i++){const [ax,ay]=punkte[i-1],[bx,by]=punkte[i],l=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(l/2));
      for(let k=0;k<n;k++)proben.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n])}
    if(punkte.length===1)proben.push(punkte[0]);
    const bis=Math.round(proben.length*(w.anteil??1));
    if(w.nurSpur){for(let i=0;i<bis;i+=9){const [x,y]=proben[i];c.fillStyle=A.hell;c.fillRect(gitter(x)-2,gitter(y)-2,6,4);c.fillStyle=A.stein;c.fillRect(gitter(x)-2,gitter(y)+2,6,2)}continue}
    const nass=proben.map(([x,y])=>!!w.wasserBei?.(x,y));
    const bruecke=nass.map((_,i)=>{for(let k=-4;k<=4;k++)if(nass[i+k])return true;return false});
    const frei=w.frei??[false,false],L=AUSLAUF/2;
    const voll=i=>Math.max(0,Math.min(1,frei[0]?i/L:1,frei[1]?(bis-1-i)/L:1));
    /* Seit Paket 23: Rand nicht wie abgesteckt. Links (oben) und rechts (unten) wird der Weg je Probe um 2 px breiter oder schmaler,
       langsam wechselnd. Das Rauschen läuft über die Nummer der Probe, so zeichnen beide Gebiete einer Verbindung dasselbe.
       Schmale Pfade werden nur breiter, sonst bliebe von ihrer Fläche nichts. */
    const saat=punkte.length*.37+(punkte.length>1?(punkte[1][0]-punkte[0][0])*.11:0),eng=b<10;
    const seite=(i,o)=>{const e=Math.round((vn(i/11+saat+o,o*.7)-.5)*2.6+(vn(i/3.5+saat+o+40,o)-.5)*.9)*2;return eng?Math.max(0,Math.min(2,e)):Math.max(-2,Math.min(2,e))};
    const eL=proben.map((_,i)=>seite(i,0)),eR=proben.map((_,i)=>seite(i,17));
    W.push({A,b,h,proben,bis,bruecke,voll,frei,wand:w.wand,eL,eR})}
  /* 1. Ränder: im Weg ganz, zum freien Ende hin lückenhaft, im letzten Stück gar nicht mehr */
  for(const {A,b,h,proben,bis,bruecke,voll,eL,eR} of W)for(let i=0;i<bis;i++){if(bruecke[i])continue;const t=voll(i);if(t<=.55)continue;
    const [x,y]=proben[i],gx=gitter(x),gy=gitter(y);if(t<1&&hash(gx,gy,19)>(t-.55)*2.2)continue;
    const r=hash(gx,gy,17),l=t<1?0:eL[i],q=t<1?0:eR[i];c.fillStyle=A.rand;c.fillRect(gx-h-l+(r<.3?2:0),gy-h-l,b+l+q-(r>.7?2:0),b+l+q)}
  /* 2. Flächen: im Weg ganz, zum freien Ende hin in einzelnen Schotter zerfallen, immer lichter */
  for(const {A,b,h,proben,bis,bruecke,voll,eL,eR} of W)for(let i=0;i<bis;i++){if(bruecke[i])continue;const t=voll(i),[x,y]=proben[i];
    if(t>=1){const l=eL[i],q=eR[i];c.fillStyle=A.grund;c.fillRect(gitter(x)-h+2-l,gitter(y)-h+2-l,b-4+l+q,b-4+l+q);continue}
    const gx0=gitter(x)-h+2,gy0=gitter(y)-h+2;
    for(let dy=0;dy<b-4;dy+=2)for(let dx=0;dx<b-4;dx+=2){const gx=gx0+dx,gy=gy0+dy,r=hash(gx,gy,33);
      if(r>t*1.5-.1)continue;const f=hash(gy,gx,34);c.fillStyle=f<.15?A.hell:f>.88?A.stein:A.grund;c.fillRect(gx,gy,2,2)}}
  /* 2b. Ein paar gekickte Steinchen gleich hinter jedem freien Ende */
  for(const {A,b,proben,bis,frei} of W)for(const [an,ende] of [[frei[0],0],[frei[1],bis-1]]){if(!an||bis<3)continue;
    const [ex,ey]=proben[ende],[vx,vy]=proben[ende===0?Math.min(bis-1,4):Math.max(0,bis-5)],l=Math.hypot(ex-vx,ey-vy)||1,dx=(ex-vx)/l,dy=(ey-vy)/l;
    for(let k=0;k<7;k++){const s=hash(ex|0,ey|0,40+k),q=hash(ey|0,ex|0,60+k),weit=1+s*9,quer=(q-.5)*(b+weit);
      const gx=gitter(ex+dx*weit-dy*quer),gy=gitter(ey+dy*weit+dx*quer);c.fillStyle=k%3===0?A.stein:k%2?A.hell:A.grund;c.fillRect(gx,gy,2,2)}}
  /* 3. Fahrspur in der Mitte etwas heller, dazu Kies und einzelne Steine. Dann die Brücken. */
  for(const {A,b,h,proben,bis,bruecke,voll} of W){
    for(let i=0;i<bis;i+=2){if(bruecke[i]||voll(i)<.9)continue;const [x,y]=proben[i],gx=gitter(x),gy=gitter(y),r=hash(gx,gy,13);
      if(r<.5){c.fillStyle=A.hell;c.fillRect(gx-2,gy-2,2,2)}
      if(r>.82){c.fillStyle=A.stein;c.fillRect(gx+2+Math.round(r*2)*2-2,gy+Math.round(r*4)*2-4,2,2)}
      else if(r>.7){c.fillStyle=A.dunkel;c.fillRect(gx-4,gy+2,2,2)}}
    for(let i=0;i<bis;i++){if(!bruecke[i])continue;const [x,y]=proben[i];c.fillStyle=BRUECKE.bohle;c.fillRect(gitter(x)-h,gitter(y)-h,b,b)}
    for(let i=0;i<bis;i++){if(!bruecke[i])continue;
      const [x,y]=proben[i],[ax,ay]=proben[Math.max(0,i-1)],[bx,by]=proben[Math.min(proben.length-1,i+1)],l=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/l,ny=(bx-ax)/l;
      if(i%2===0){c.fillStyle=i%4?BRUECKE.fuge:BRUECKE.bohleL;for(let s=-h+1;s<=h-1;s+=1)c.fillRect(Math.round(x+nx*s),Math.round(y+ny*s),1,1)}
      c.fillStyle=BRUECKE.gelaender;for(const s of [-1,1])c.fillRect(Math.round(x+nx*(h+1)*s)-1,Math.round(y+ny*(h+1)*s)-1,2,2);
      if(i%8===0){c.fillStyle=BRUECKE.pfosten;for(const s of [-1,1])c.fillRect(Math.round(x+nx*(h+1)*s)-1,Math.round(y+ny*(h+1)*s)-5,2,5)}}
  }
  /* 4. Seit Paket 23: Treppe, wo der Weg über eine Felswand geht (wand(x, y): Tiefe unter der Kante in Einheiten, 0 ohne Wand).
     Je drei Einheiten der Wand eine Stufe, an den Seiten Steine. Erst alle Stellen sammeln, dann einmal malen. */
  for(const {A,b,h,proben,bis,bruecke,wand} of W){if(!wand)continue;
    const zellen=new Map();
    for(let i=0;i<bis;i++){if(bruecke[i])continue;const [x,y]=proben[i],gx=gitter(x),gy=gitter(y);
      for(let dy=-h;dy<h;dy+=2)for(let dx=-h;dx<h;dx+=2){const px=gx+dx,py=gy+dy,t=wand(px,py);if(t<=0)continue;
        const rand=dx===-h||dx===h-2,k=py*4096+px,alt=zellen.get(k);
        if(alt===undefined||alt.rand&&!rand)zellen.set(k,{px,py,t,rand})}}
    for(const {px,py,t,rand} of zellen.values()){
      if(rand){c.fillStyle=hash(px,py,71)<.5?A.stein:A.rand;c.fillRect(px,py,2,2);continue}
      const r=(t-1)%3;   // drei Einheiten (6 px) je Stufe: Kante hell, Trittfläche, dunkle Stirn darunter
      if(r===0){c.fillStyle=A.hell;c.fillRect(px,py,2,1);c.fillStyle=A.grund;c.fillRect(px,py+1,2,1)}
      else if(r===1){c.fillStyle=A.grund;c.fillRect(px,py,2,2)}
      else{c.fillStyle=A.dunkel;c.fillRect(px,py,2,1);c.fillStyle=A.rand;c.fillRect(px,py+1,2,1)}}}
}
/* Ein einzelner Weg, wie vor Paket 17 aufgerufen (frei: siehe zeichneWege) */
export function zeichneWeg(c,punkte,anteil=1,nurSpur=false,art='schotter',wasserBei=null,frei=[false,false]){zeichneWege(c,[{punkte,anteil,nurSpur,art,wasserBei,frei}])}
