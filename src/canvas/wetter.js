/* Seit Paket 21: Jede Welt hat ihren eigenen "Nebel" über dem Unerforschten.
   Zauberland: lila Schimmer mit goldenem Glitzern. Urzeit: Sandsturm mit rötlichen Schlieren und treibenden Körnern.
   Meer: Nebelbänke und Windstreifen. Die Lichtung behält ihren Wald und bekommt hier nichts.

   Zwei Teile:
   - schleierBaender(n, sicht, z, welt): weiche Bänder in die Nebelfläche (niedrige Auflösung, wird über den offenen Gebieten ausgespart).
   - wetterTeilchen(c, sicht, z, welt, nebelBei): scharfe Teilchen auf die Karte, nebelBei(x, y) sagt, wie viel Nebel dort liegt (0 bis 1).
   Alles hängt nur an der Zeit z und am Ort, darum steht es nach dem Neuladen an derselben Stelle. Bei reduzierter Bewegung steht z still. */
import {hash} from './rauschen.js';

let fleck=null;
const fleckBild=()=>{if(fleck)return fleck;const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');
  const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=r;g.fillRect(0,0,64,64);return fleck=cv};
const getoent=new Map();
function fleckIn(farbe){let f=getoent.get(farbe);if(f)return f;f=document.createElement('canvas');f.width=f.height=64;const g=f.getContext('2d');
  g.drawImage(fleckBild(),0,0);g.globalCompositeOperation='source-in';g.fillStyle=farbe;g.fillRect(0,0,64,64);getoent.set(farbe,f);return f}

/* Farbe, zu der die Grundfüllung des Nebels gezogen wird, und wie stark */
export const WETTER_TON={fantasy:[[188,148,236],.68],urzeit:[[214,140,96],.6],meer:[[200,216,226],.35]};

/* Bänder: Feld aus Zellen P mal P, in jeder ein Band an fester Stelle, das ganze Feld treibt mit dem Wind */
const BAND={
  fantasy:{P:800,n:3,b:[300,520],h:[160,300],wind:[4,-1.5],farben:['#a878f0','#f2cc66','#d6b4ff','#f2cc66'],a:.5,puls:true},
  urzeit:{P:700,n:3,b:[700,1100],h:[70,140],wind:[20,3],farben:['#c0603c','#dca064','#eecfa0','#a8482c'],a:.42},
  meer:{P:1000,n:2,b:[900,1400],h:[110,200],wind:[9,2],farben:['#eef4f6','#d8e6ec'],a:.45}
};
export function schleierBaender(n,sicht,z,welt){
  const B=BAND[welt];if(!B)return;
  const {P}=B,ox=z*B.wind[0],oy=z*B.wind[1];
  const x0=Math.floor((sicht.x0-ox)/P)-1,x1=Math.floor((sicht.x1-ox)/P)+1,y0=Math.floor((sicht.y0-oy)/P)-1,y1=Math.floor((sicht.y1-oy)/P)+1;
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++)for(let i=0;i<B.n;i++){
    const h1=hash(cx*7+i,cy,201),h2=hash(cx,cy*7+i,202),h3=hash(cx+i,cy-i,203),h4=hash(cx-i,cy+i,204);
    const w=B.b[0]+(B.b[1]-B.b[0])*h3,h=B.h[0]+(B.h[1]-B.h[0])*h4;
    const x=cx*P+ox+h1*P-w/2,y=cy*P+oy+h2*P-h/2;
    if(x>sicht.x1||y>sicht.y1||x+w<sicht.x0||y+h<sicht.y0)continue;
    let a=B.a*(.6+.4*h3);if(B.puls)a*=.55+.45*Math.sin(z*.35+h1*20);
    n.globalAlpha=Math.max(0,a);n.drawImage(fleckIn(B.farben[Math.floor(hash(cx,cy,205+i)*B.farben.length)]),x,y,w,h)}
  n.globalAlpha=1;
}

/* Teilchen: Feld aus Kacheln T mal T, in jeder N Teilchen, die mit eigener Geschwindigkeit hindurchziehen und am Rand wieder einlaufen */
const T=384;
const TEIL={
  fantasy:{N:70,v:[2,6],farben:['#ffe08a','#fff6dc','#e2c4ff','#f6b8ff']},
  urzeit:{N:40,v:[8,60],farben:['#b8583a','#d89058','#ecc890','#8a4028','#f0dcb0']},
  meer:{N:16,v:[22,46],farben:['#ffffff','#e4f2f8']}
};
export function wetterTeilchen(c,sicht,z,welt,nebelBei){
  const D=TEIL[welt];if(!D)return;
  const kx0=Math.floor(sicht.x0/T),kx1=Math.floor(sicht.x1/T),ky0=Math.floor(sicht.y0/T),ky1=Math.floor(sicht.y1/T);
  for(let ky=ky0;ky<=ky1;ky++)for(let kx=kx0;kx<=kx1;kx++)for(let i=0;i<D.N;i++){
    const a1=hash(kx*131+i,ky,211),a2=hash(kx,ky*131+i,212),a3=hash(kx+i*3,ky,213),a4=hash(kx,ky+i*5,214);
    const v=D.v[0]+(D.v[1]-D.v[0])*(welt==='urzeit'?a3*a3:a3),farbe=D.farben[Math.floor(a4*D.farben.length)];
    let x,y,alpha;
    if(welt==='fantasy'){
      /* Glitzern: steigt langsam auf, wiegt sich, blitzt ab und zu auf */
      x=kx*T+((a1*T+Math.sin(z*.4+a3*9)*10)%T+T)%T;y=ky*T+((a2*T-z*v)%T+T)%T;
      const s=Math.sin(z*(1.2+a3*1.8)+a4*40);alpha=s>0?s*s:0;
      if(alpha<.05)continue;const f=nebelBei(x,y);if(f<.05)continue;alpha*=f;
      c.globalAlpha=alpha;c.fillStyle=farbe;const px=Math.round(x/2)*2,py=Math.round(y/2)*2;
      c.fillRect(px,py,2,2);
      if(alpha>.45){c.globalAlpha=alpha*.6;c.fillRect(px-2,py,2,2);c.fillRect(px+2,py,2,2);c.fillRect(px,py-2,2,2);c.fillRect(px,py+2,2,2)}
      if(alpha>.8){c.globalAlpha=alpha*.3;c.fillRect(px-4,py,2,2);c.fillRect(px+4,py,2,2);c.fillRect(px,py-4,2,2);c.fillRect(px,py+4,2,2)}
    }else if(welt==='urzeit'){
      /* Sandkörner: ziehen schnell mit dem Wind, leicht wellig, schnellere sind länger */
      x=kx*T+((a1*T+z*v)%T+T)%T;y=ky*T+((a2*T+z*v*.15+Math.sin(z*1.3+a3*12)*5)%T+T)%T;
      const f=nebelBei(x,y);if(f<.05)continue;
      c.globalAlpha=(.45+.4*a4)*f;c.fillStyle=farbe;c.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,v>40?6:v>22?4:2,2);
    }else if(a4<.3){
      /* Seit Paket 21: verspielter Wind, eine Linie mit Schlaufe oder eine Welle, die sich beim Ziehen zeichnet und hinten wieder vergeht */
      const leben=6+a3*4,t=((z+a2*leben*5)/leben)%1,L=56+Math.round(a3*48),b=7+a1*5,schlaufe=a4<.15,R=Math.PI*2*(schlaufe?1:1.5);
      x=kx*T+((a1*T+z*v*.7)%T+T)%T;y=ky*T+a2*T;
      const f=nebelBei(x+L/2,y);if(f<.05)continue;
      const kopf=t*1.8,schwanz=kopf-.85;c.fillStyle=farbe;
      for(let u=Math.max(0,schwanz);u<=Math.min(1,kopf);u+=1/(L*3)){const p=u*R;
        const q=Math.max(0,Math.min(1,(u-.35)/.3))*Math.PI*2,rs=L*.3/(Math.PI*2)*1.7;   // Schlaufe: gerade hinein, ein Kringel in der Mitte, gerade hinaus
        const px=schlaufe?u*L-rs*Math.sin(q):u*L,py=schlaufe?-rs*(1-Math.cos(q)):Math.sin(p)*b*.6;
        c.globalAlpha=Math.sin(t*Math.PI)*.55*f*Math.min(1,(u-schwanz)/.2);c.fillRect(Math.round((x+px)/2)*2,Math.round((y+py)/2)*2,2,2)}
    }else{
      /* Windstreifen: helle Linien, die auftauchen, ein Stück ziehen und wieder vergehen */
      const leben=4+a3*3,t=((z+a4*leben*7)/leben)%1;
      x=kx*T+((a1*T+z*v)%T+T)%T;y=ky*T+a2*T;
      const f=nebelBei(x,y);if(f<.05)continue;
      const l=16+Math.round(a3*28);c.globalAlpha=Math.sin(t*Math.PI)*.38*f;c.fillStyle=farbe;
      c.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,l,2);
      if(a4>.6){c.globalAlpha*=.6;c.fillRect(Math.round(x/2)*2+l*.3,Math.round(y/2)*2+6,Math.round(l*.6),2)}
    }
  }
  c.globalAlpha=1;
}
