/* Farben der Jahreszeit (Paket 9): ein Anstrich über die fertig gezeichneten Bilder eines Gebiets.
   Läuft nur, wenn sich die Jahreszeit merklich ändert (einmal am Tag oder beim Umstellen in der Werkstatt),
   nicht in jedem Bild. Nur Grün wird verändert (Wiese, Laub), Wasser, Holz, Dächer und Wege bleiben, wie sie sind.

   Alles folgt den langsamen Kurven aus naturVon() und schneemenge() in tageszeit.js, nicht den vier Jahreszeiten:
   Wiese treibt im Frühling aus und blüht, wird im Spätsommer trockener, im Herbst ocker und ruht im Winter.
   Laub (Pflanzen, Bäume, Büsche, Waldrand): färbt sich ab September Fleck für Fleck rot, orange und gelb,
   wird ab Ende Oktober nach und nach kahl und treibt im Frühling wieder aus. Schnee wächst über den Winter. */
import {hash,vn} from './rauschen.js';
import {BLUETEN_IM_BODEN,FELS_OBEN,WALDSTREU} from './boden.js';
import {LAUB_ZAHLEN,NADEL_ZAHLEN,HERBSTZIEL,TON} from '../sprites/krone.js';
/* Seit 21f: Schnee auf einer Baumkrone nach der Helligkeit ihrer Farbe (Stufe 0 bis 5): erst die hellsten Stellen, mit mehr Schnee auch die mittleren */
const schneeAufKrone=(t,ux,uy,sn)=>t>=5?sn>.04:t===4?vn(ux*.2+7,uy*.2)<.08+.5*sn:false;
const zahlVon=(d,i)=>d[i]<<16|d[i+1]<<8|d[i+2];

const klemme=v=>v<0?0:v>255?255:v;
const lum=(r,g,b)=>.3*r+.59*g+.11*b;
/* Wie grün ein Pixel ist, 0 bis 1 */
const gruen=(r,g,b)=>{const x=(g-Math.max(r,b)-4)/28;return x<0?0:x>1?1:x};
/* Ackerfarben (Feld, Stoppeln): gelblich und nicht grün */
const acker=(r,g,b)=>r>140&&g>110&&b<100&&r>=g&&r-b>70;

export const jahreszeitSchluessel=jz=>jz?['winter','fruehling','sommer','herbst'].map(k=>Math.round(jz[k]*10)).join('')+'|'+Object.values(jz.natur).map(v=>Math.round(v*20)).join('.')+'|'+Math.round(jz.schnee*20):'';

const HERBST=[[178,70,42],[212,122,46],[214,176,64]];
const KAHL=[[30,28,24],[42,38,32],[60,54,44],[82,74,60],[106,96,78],[132,120,98]];
const SCHNEE=[[232,238,242],[218,227,234],[246,249,251]];

function bearbeite(quelle,f){
  const cv=document.createElement('canvas');cv.width=quelle.width;cv.height=quelle.height;
  const c=cv.getContext('2d');c.drawImage(quelle,0,0);
  const img=c.getImageData(0,0,cv.width,cv.height);f(img.data,cv.width,cv.height);c.putImageData(img,0,0);
  return cv;
}

/* Farbe so mischen, dass die Helligkeit der Vorlage ungefähr bleibt (Schattierung der Pixel bleibt sichtbar) */
function gleicheHelligkeit(z,L,k=1.1){const lz=lum(z[0],z[1],z[2])||1,s=L/lz*k;return [z[0]*s,z[1]*s,z[2]*s]}

/* Jeder Pixel wechselt zu seiner eigenen Zeit: bei Fortschritt p beginnt er, wenn p seinen Zufallswert z erreicht.
   So färbt sich nicht alles gleichmäßig, sondern Fleck für Fleck. */
const stufe=(p,z)=>{const t=(p-z*.7)/.3;return t<=0?0:t>=1?1:t*t*(3-2*t)};

/* ox, oy: Lage des Bilds in der Welt (Pixel), damit Flecken über Gebietsgrenzen weiterlaufen */
export function faerbeBoden(quelle,jz,ox=0,oy=0){
  const N=jz.natur,sn=jz.schnee??0;
  /* Schneedecke: wächst mit der Schneemenge, erst einzelne Flecken, auf dem Höhepunkt fast alles weiß */
  const decke=sn>.01?.14+.72*sn:0;
  return bearbeite(quelle,(d,W,H)=>{
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<8)continue;
      /* Seit 21d: Blumengruppen im Boden ruhen im Winter (unter Schnee oder in der Winterruhe): dort steht dann, was links daneben liegt */
      if(x>0&&(sn>.15||N.matt>.4)&&BLUETEN_IM_BODEN.has(d[i]+','+d[i+1]+','+d[i+2])){d[i]=d[i-4];d[i+1]=d[i-3];d[i+2]=d[i-2];continue}
      const r=d[i],g=d[i+1],b=d[i+2],ux=(ox+x)>>1,uy=(oy+y)>>1;
      /* Seit 21f: Bäume im Boden (Wald, Waldsaum) an ihren Farben erkannt. Nadeln bleiben grün und tragen nur Schnee,
         Laub färbt sich und wird kahl, wie hell es auch ist. */
      const kz=zahlVon(d,i),nadel=NADEL_ZAHLEN.has(kz);
      if(nadel||LAUB_ZAHLEN.has(kz)){const n=hash(ux,uy,41);let [R,G,B]=nadel?[r,g,b]:laub(r,g,b,1,ux,uy,n,N,.8,TON.get(kz),HERBSTZIEL.get(kz));
        if(sn>.01&&schneeAufKrone(TON.get(kz),ux,uy,sn)){const s=SCHNEE[TON.get(kz)>=5||n<.3?1:0];R=s[0];G=s[1];B=s[2]}
        d[i]=klemme(R);d[i+1]=klemme(G);d[i+2]=klemme(B);continue}
      /* v161: Waldboden im Alten Wald. Moos und Farn, ab September liegt immer mehr buntes Laub darauf, im Winter ist es braun */
      const streu=WALDSTREU.get(kz);
      if(streu){const n=hash(ux,uy,41),v=vn(ux*.07,uy*.07)*.88+n*.12;let c;
        if(decke&&v<decke)c=SCHNEE[n<.2?1:0];
        else{const z=vn(ux*.05+11,uy*.05)*.5+n*.5,t=stufe(N.herbst,z)*(1-N.matt),m=.85*N.matt;c=[r+8*N.frisch,g+14*N.frisch,b].map((w,k)=>misch(misch(w,streu.herbst[k],t),streu.winter[k],m))}
        d[i]=klemme(c[0]);d[i+1]=klemme(c[1]);d[i+2]=klemme(c[2]);continue}
      /* Seit Paket 27: im Winter reicht der Schnee am Berg weiter hinunter, auf die hellen, flachen Stellen des Felses */
      if(decke&&FELS_OBEN.has(r+','+g+','+b)){const n=hash(ux,uy,41),v=vn(ux*.09+5,uy*.09)*.85+n*.15;
        if(v<decke*.85){const s=SCHNEE[n<.25?1:0];d[i]=s[0];d[i+1]=s[1];d[i+2]=s[2]}continue}
      if(r===246&&g===140&&b===48)continue;   // v166: glühende Lava ist kein Acker, darauf bleibt kein Schnee liegen
      const gw=gruen(r,g,b),ack=acker(r,g,b);if(!gw&&!ack)continue;
      const n=hash(ux,uy,41),L=lum(r,g,b);
      let R=r,G=g,B=b;
      /* Dunkles Grün im Boden sind Baumkronen am Waldrand: wie Laub färben, ohne Schnee in Flecken */
      if(gw&&L<78){[R,G,B]=laub(r,g,b,gw,ux,uy,n,N,.8);
        if(sn>.01&&(L>56?vn(ux*.11+3,uy*.11)<.12+.5*sn:hash(ux,uy,45)<.015*sn))   /* seit 21d in größeren Flecken und weniger einzelne Punkte, der Wald wirkte im Winter wie Rauschen */{const s=SCHNEE[L>56&&n<.35?1:0];R=s[0];G=s[1];B=s[2]}
        d[i]=klemme(R);d[i+1]=klemme(G);d[i+2]=klemme(B);continue}
      if(gw){
        const z=vn(ux*.05+11,uy*.05)*.7+n*.3;
        /* Frühling: junges Gras */ R+=8*N.frisch;G+=14*N.frisch;B-=2*N.frisch;
        /* Spätsommer: trockener */ {const t=.4*N.trocken*stufe(N.trocken,z),c=gleicheHelligkeit([168,152,80],L,1.04);R=misch(R,c[0],t);G=misch(G,c[1],t);B=misch(B,c[2],t)}
        /* Herbst: ocker, olivgrün */ {const t=.55*stufe(N.herbst,z),c=gleicheHelligkeit([150,138,72],L,1.02);R=misch(R,c[0],t);G=misch(G,c[1],t);B=misch(B,c[2],t)}
        /* Winterruhe: blass, graugrün */ {const t=.55*N.matt;R=misch(R,L*.9,t);G=misch(G,L*.98,t);B=misch(B,L*1.02,t)}
        R=misch(r,R,gw);G=misch(g,G,gw);B=misch(b,B,gw);
        /* Blüten in der Wiese */
        if(n<.006*N.bluete){const p=n<.003*N.bluete?[250,246,232]:[244,214,90];R=p[0];G=p[1];B=p[2]}
      }else if(N.matt>.05){/* Acker in der Winterruhe: etwas dunkler */R=misch(r,r*.9,N.matt);G=misch(g,g*.86,N.matt);B=misch(b,b*.9,N.matt)}
      /* Schnee: in Flecken, am Rand gestreut */
      if(decke){const v=vn(ux*.07,uy*.07)*.88+n*.12;if(v<decke){const s=SCHNEE[n<.2?1:n>.97?2:0];R=s[0];G=s[1];B=s[2]}}
      d[i]=klemme(R);d[i+1]=klemme(G);d[i+2]=klemme(B);
    }
  });
}
const misch=(a,b,t)=>a+(b-a)*t;

/* Farbe eines Laub-Pixels (Kronen, Büsche, Pflanzen) nach dem Stand der Natur. gw: wie grün, n: fester Zufall,
   anteil: wie stark der Herbst färbt (Wald etwas weniger, dort stehen auch Nadelbäume). */
function laub(r,g,b,gw,ux,uy,n,N,anteil,ton=null,ziel=null){
  const L=lum(r,g,b),z=vn(ux*.06+5,uy*.06)*.6+hash(ux,uy,46)*.4;
  let R=r+8*N.frisch,G=g+16*N.frisch,B=b-2*N.frisch;
  R=misch(R,r*.96+6,N.trocken*.3);
  /* Herbst: Flecken je nach Lage, ein Teil bleibt grün. Jeder Fleck färbt sich zu seiner Zeit. */
  /* v161: im Alten Wald färbt sich jeder Baum ganz, in seiner eigenen Farbe */
  if(ziel){const t=stufe(N.herbst,z)*(1-.6*N.kahl);R=misch(R,ziel[0],t);G=misch(G,ziel[1],t);B=misch(B,ziel[2],t)}
  else{const q=vn(ux*.09,uy*.09)*.8+n*.2,k=q<.3?0:q<.52?1:q<.74?2:-1;
    if(k>=0){const c=gleicheHelligkeit(HERBST[k],L,L<80?1.5:1.18),t=.85*anteil*stufe(N.herbst,z);R=misch(R,c[0],t);G=misch(G,c[1],t);B=misch(B,c[2],t)}}
  /* Kahl: nach und nach werden Blätter zu Zweigen, der Rest wird heller und dünner */
  /* Seit 21f: Bäume aus Schichten werden stufenweise kahl (grau-braun nach ihrer Helligkeit), ohne einzelne Zweigpunkte. So bleibt die Krone ruhig. */
  if(ton!=null){if(N.kahl>.01){const c=KAHL[ton],t=.8*stufe(N.kahl,z);R=misch(R,c[0],t);G=misch(G,c[1],t);B=misch(B,c[2],t)}
    return [R,G,B]}
  if(N.kahl>.01){const zweig=n<.3*stufe(N.kahl,z),c=zweig?[96,76,60]:[L*.95+14,L*1.02+14,L*1.06+16],t=zweig?.85:.7*N.kahl;
    R=misch(R,c[0],t);G=misch(G,c[1],t);B=misch(B,c[2],t)}
  return [misch(r,R,gw),misch(g,G,gw),misch(b,B,gw)];
}

/* Laub der Dinge und des Waldes. schneeOben: Schnee auf den oberen Kanten (Dächer, Kronen). anteil: wie stark der Herbst färbt. */
export function faerbeLaub(quelle,jz,ox=0,oy=0,{schneeOben=true,anteil=1,kronenSchnee=false}={}){
  const N=jz.natur,sn=jz.schnee??0;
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
      const ux=(ox+x)>>1,uy=(oy+y)>>1,n=hash(ux,uy,42),kz=zahlVon(d,i),nadel=NADEL_ZAHLEN.has(kz),ton=TON.get(kz);   // seit 21f: Nadeln färben sich nicht
      if(ton!=null&&sn>.01&&schneeAufKrone(ton,ux,uy,sn)){const s=SCHNEE[ton>=5||n<.3?1:0];d[i]=s[0];d[i+1]=s[1];d[i+2]=s[2];continue}
      /* Wald (eine geschlossene Fläche): Schnee liegt auf der beleuchteten Seite der Kronen, mehr, je mehr Schnee liegt */
      if(kronenSchnee&&ton==null&&sn>.01&&lum(r,g,b)>56&&vn(ux*.11+3,uy*.11)<.12+.5*sn){const s=SCHNEE[hash(x,y,44)<.35?1:0];d[i]=s[0];d[i+1]=s[1];d[i+2]=s[2];continue}
      if(nadel)continue;
      let [R,G,B]=laub(r,g,b,ton==null?gw:1,ux,uy,n,N,anteil,ton??null,HERBSTZIEL.get(kz));
      /* Blüten an Büschen und Bäumen */
      if(gw>.5&&n<.03*N.bluete){const p=n<.015*N.bluete?[248,214,230]:[252,248,240];R=p[0];G=p[1];B=p[2]}
      d[i]=klemme(R);d[i+1]=klemme(G);d[i+2]=klemme(B);
    }
  });
}
