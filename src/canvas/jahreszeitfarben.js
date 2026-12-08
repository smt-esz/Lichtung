/* Farben der Jahreszeit (Paket 9): ein Anstrich über die fertig gezeichneten Bilder eines Gebiets.
   Läuft nur, wenn sich die Jahreszeit merklich ändert (einmal am Tag oder beim Umstellen in der Werkstatt),
   nicht in jedem Bild. Nur Grün wird verändert (Wiese, Laub), Wasser, Holz, Dächer und Wege bleiben, wie sie sind.

   Boden: Frühling frisch mit ein paar Blüten, Sommer satt, Herbst ocker, Winter blass mit leichtem Schnee.
   Dinge (Pflanzen, Bäume, Büsche an Bauwerken): Herbst in Flecken rot, orange und gelb, Winter heller und dünner,
   dazu Schnee oben auf Dächern und Kronen. Frühling mit Blüten. */
import {hash,vn} from './rauschen.js';

const klemme=v=>v<0?0:v>255?255:v;
const lum=(r,g,b)=>.3*r+.59*g+.11*b;
/* Wie grün ein Pixel ist, 0 bis 1 */
const gruen=(r,g,b)=>{const x=(g-Math.max(r,b)-4)/28;return x<0?0:x>1?1:x};
/* Ackerfarben (Feld, Stoppeln): gelblich und nicht grün */
const acker=(r,g,b)=>r>140&&g>110&&b<100&&r>=g&&r-b>70;

export const jahreszeitSchluessel=jz=>jz?['winter','fruehling','sommer','herbst'].map(k=>Math.round(jz[k]*10)).join('')+(jz.schnee>.005?'s'+Math.round(jz.schnee*20):''):'';

const HERBST=[[178,70,42],[212,122,46],[214,176,64]];
const SCHNEE=[[232,238,242],[218,227,234],[246,249,251]];

function bearbeite(quelle,f){
  const cv=document.createElement('canvas');cv.width=quelle.width;cv.height=quelle.height;
  const c=cv.getContext('2d');c.drawImage(quelle,0,0);
  const img=c.getImageData(0,0,cv.width,cv.height);f(img.data,cv.width,cv.height);c.putImageData(img,0,0);
  return cv;
}

/* Farbe so mischen, dass die Helligkeit der Vorlage ungefähr bleibt (Schattierung der Pixel bleibt sichtbar) */
function gleicheHelligkeit(z,L,k=1.1){const lz=lum(z[0],z[1],z[2])||1,s=L/lz*k;return [z[0]*s,z[1]*s,z[2]*s]}

/* ox, oy: Lage des Bilds in der Welt (Pixel), damit Flecken über Gebietsgrenzen weiterlaufen */
export function faerbeBoden(quelle,jz,ox=0,oy=0){
  const {fruehling:wf,sommer:ws,herbst:wh,winter:ww}=jz,sn=jz.schnee??ww;
  /* Schneedecke: wächst mit der Schneemenge, erst einzelne Flecken, auf dem Höhepunkt fast alles weiß */
  const decke=sn>.01?.14+.72*sn:0;
  return bearbeite(quelle,(d,W,H)=>{
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<8)continue;
      const r=d[i],g=d[i+1],b=d[i+2],gw=gruen(r,g,b),ack=acker(r,g,b);if(!gw&&!ack)continue;
      const ux=(ox+x)>>1,uy=(oy+y)>>1,n=hash(ux,uy,41),L=lum(r,g,b);
      let R=r,G=g,B=b;
      /* Dunkles Grün im Boden sind Baumkronen am Waldrand: wie Laub färben, ohne Schnee in Flecken */
      if(gw&&L<78){[R,G,B]=laub(r,g,b,gw,ux,uy,n,jz,.8);
        if(sn>.01&&hash(ux,uy,45)<.25*sn){const s=SCHNEE[0];R=s[0];G=s[1];B=s[2]}
        d[i]=klemme(R);d[i+1]=klemme(G);d[i+2]=klemme(B);continue}
      if(gw){
        let tr=0,tg=0,tb=0;
        /* Frühling */ tr+=wf*(r+8);tg+=wf*(g+14);tb+=wf*(b-2);
        /* Sommer */ tr+=ws*(r-4);tg+=ws*(g+4);tb+=ws*(b-6);
        /* Herbst: ocker, olivgrün */ {const z=gleicheHelligkeit([150,138,72],L,1.02);tr+=wh*misch(r,z[0],.55);tg+=wh*misch(g,z[1],.55);tb+=wh*misch(b,z[2],.55)}
        /* Winter: blass, graugrün */ {tr+=ww*misch(r,L*.9,.55);tg+=ww*misch(g,L*.98,.55);tb+=ww*misch(b,L*1.02,.55)}
        R=misch(r,tr,gw);G=misch(g,tg,gw);B=misch(b,tb,gw);
        /* Blüten im Frühling */
        if(wf>.3&&n<.006*wf){const p=n<.003*wf?[250,246,232]:[244,214,90];R=p[0];G=p[1];B=p[2]}
      }else if(ww>.05){/* Acker im Winter: dunkler, bräunlich */R=misch(r,r*.9,ww);G=misch(g,g*.86,ww);B=misch(b,b*.9,ww)}
      /* Leichter Schnee im Winter: in Flecken, am Rand gestreut */
      if(decke){const v=vn(ux*.07,uy*.07)*.88+n*.12;if(v<decke){const s=SCHNEE[n<.2?1:n>.97?2:0];R=s[0];G=s[1];B=s[2]}}
      d[i]=klemme(R);d[i+1]=klemme(G);d[i+2]=klemme(B);
    }
  });
}
const misch=(a,b,t)=>a+(b-a)*t;

/* Farbe eines Laub-Pixels (Kronen, Büsche, Pflanzen) zur Jahreszeit. gw: wie grün, n: fester Zufall, anteil: Stärke des Herbsts */
function laub(r,g,b,gw,ux,uy,n,jz,anteil){
  const {fruehling:wf,sommer:ws,herbst:wh,winter:ww}=jz,L=lum(r,g,b);
  let tr=0,tg=0,tb=0;
  tr+=wf*(r+8);tg+=wf*(g+16);tb+=wf*(b-2);
  tr+=ws*(r-4);tg+=ws*(g+4);tb+=ws*(b-6);
  /* Herbst: Flecken je nach Lage, ein Teil bleibt grün */
  {const q=vn(ux*.09,uy*.09)*.8+n*.2,k=q<.3?0:q<.52?1:q<.74?2:-1,z=k<0?[r,g,b]:gleicheHelligkeit(HERBST[k],L,L<80?1.5:1.18),t=.85*anteil;
    tr+=wh*misch(r,z[0],t);tg+=wh*misch(g,z[1],t);tb+=wh*misch(b,z[2],t)}
  /* Winter: heller und dünner, ein Teil des Laubs wird zu Zweigen */
  {const zw=n<.22?[96,76,60]:[L*.95+14,L*1.02+14,L*1.06+16];tr+=ww*misch(r,zw[0],.7);tg+=ww*misch(g,zw[1],.7);tb+=ww*misch(b,zw[2],.7)}
  return [misch(r,tr,gw),misch(g,tg,gw),misch(b,tb,gw)];
}

/* Laub der Dinge und des Waldes. schneeOben: Schnee auf den oberen Kanten (Dächer, Kronen). anteil: wie stark der Herbst färbt. */
export function faerbeLaub(quelle,jz,ox=0,oy=0,{schneeOben=true,anteil=1}={}){
  const {fruehling:wf,winter:ww}=jz,sn=jz.schnee??ww;
  return bearbeite(quelle,(d,W,H)=>{
    const deckt=i=>d[i*4+3]>200;
    /* Erst die oberen Kanten merken, bevor sich Farben ändern */
    const oben=new Uint8Array(W*H);
    if(schneeOben&&sn>.01)for(let y=2;y<H-2;y++)for(let x=0;x<W;x++){const i=y*W+x;
      /* Pixel über mir ist der Umriss, darüber ist nichts: ich liege direkt unter der oberen Kante */
      if(deckt(i)&&deckt(i-W)&&!d[(i-2*W)*4+3]&&hash((ox+x)>>1,(oy+y)>>1,43)<.1+.6*sn){oben[i]=1;if(deckt(i+W))oben[i+W]=1}}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<8)continue;
      if(oben[y*W+x]){const s=SCHNEE[hash(x,y,44)<.3?1:0];d[i]=s[0];d[i+1]=s[1];d[i+2]=s[2];continue}
      const r=d[i],g=d[i+1],b=d[i+2],gw=gruen(r,g,b);if(!gw)continue;
      const ux=(ox+x)>>1,uy=(oy+y)>>1,n=hash(ux,uy,42);
      let [R,G,B]=laub(r,g,b,gw,ux,uy,n,jz,anteil);
      if(wf>.3&&gw>.5&&n<.03*wf){const p=n<.015*wf?[248,214,230]:[252,248,240];R=p[0];G=p[1];B=p[2]}
      d[i]=klemme(R);d[i+1]=klemme(G);d[i+2]=klemme(B);
    }
  });
}
