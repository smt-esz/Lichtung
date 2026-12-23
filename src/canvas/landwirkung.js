/* Was sich in den neuen Landschaften der Standardwelt bewegt (v161).
   Vulkan: dünner Rauch über dem Krater, dazu ein leises Glühen. Ab und zu wird er kurz munter (Nutzer: "Standard ruhig, darf ab und an aber
   aktiv sein"): Funken und kleine Brocken fliegen, der Rauch wird dichter. Nach einer halben Minute ist wieder Ruhe. Es passiert nichts weiter.
   Warme Quellen dampfen. Über Heide und Moor liegt morgens Nebel. Im Alten Wald fallen im Herbst Blätter, mehr als sonst.
   Alles rechnet sich aus der Uhr z (Sekunden), nichts wird gespeichert. */
import {hash} from './rauschen.js';
import {gelaende,kraterVon,quellenVon,KB,KH} from '../growth/weltkarte.js';

const KACHEL=32;
export const AUSBRUCH={alle:260,dauer:28};   // Sekunden: gut alle vier Minuten für eine knappe halbe Minute
/* Wie munter der Vulkan des Gebiets nr gerade ist, 0 (ruhig) bis 1 */
export function munter(z,nr){
  const t=(z+hash(nr,4,811)*AUSBRUCH.alle)%AUSBRUCH.alle;
  return t<AUSBRUCH.dauer?Math.sin(t/AUSBRUCH.dauer*Math.PI):0;
}
/* Einmal je Gebiet: Krater und Quellen in Kartenpixeln, dazu die Lichter für die Nacht. Ergebnis null, wenn hier nichts davon ist */
export function landVon(g){
  const k=kraterVon(g.gx,g.gy),krater=k?{x:k.x*KACHEL,y:k.y*KACHEL,r:k.r*KACHEL}:null;
  const quellen=quellenVon(g.gx,g.gy).map(q=>({x:q.x*KACHEL,y:q.y*KACHEL,r:q.r*KACHEL}));
  if(!krater&&g.art!=='heide'&&g.art!=='altwald')return null;
  const lichter=[];
  if(krater){lichter.push({x:krater.x,y:krater.y,r:92,farbe:'255,120,50',flackern:.22});
    let n=0;for(let y=.5;y<KH;y+=1)for(let x=.5;x<KB;x+=.5){if(gelaende(g.gx*KB+x,g.gy*KH+y).merkmal!=='lava')continue;
      const px=(g.gx*KB+x)*KACHEL,py=(g.gy*KH+y)*KACHEL;if(Math.hypot(px-krater.x,py-krater.y)<krater.r*1.3||lichter.some(l=>Math.hypot(l.x-px,l.y-py)<30))continue;
      if(n++<9)lichter.push({x:px,y:py,r:44,farbe:'255,120,50',flackern:.16})}}
  return {krater,quellen,lichter};
}

/* Wie dicht der Nebel über der Heide liegt, 0 bis 1: von vor Sonnenaufgang bis in den Vormittag, länger als der Tau. T: Zustand aus tageszeit.js */
export function moorNebel(T){
  const s=T.sonne;if(!s||s.hoehe==null)return T.tau??0;
  if(s.stundenwinkel>=0)return 0;
  const g=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
  return g(-8,-1,s.hoehe)*(1-g(16,34,s.hoehe));
}

/* Eine Wolke aus drei Rechtecken, auf gerade Pixel gesetzt */
function wolke(c,x,y,s){const px=Math.round(x/2)*2,py=Math.round(y/2)*2,h=Math.round(s/2)*2,k=Math.max(2,Math.round(h/8)*2);
  c.fillRect(px-h,py-h+k,2*h,2*h-2*k);c.fillRect(px-h+k,py-h,2*h-2*k,2*h)}

/* Unter dem Licht: Rauch, Dampf, Nebel, Blätter. tau: Morgenfeuchte 0 bis 1 (tageszeit.js), herbst: wie bunt das Laub ist, solange noch welches hängt */
export function maleLand(c,g,L,z,{tau=0,herbst=0}={}){
  const nr=g.nr,ox=g.gx*KB*KACHEL,oy=g.gy*KH*KACHEL,B=KB*KACHEL,H=KH*KACHEL;
  if(L.krater){const m=munter(z,nr),n=9+Math.round(m*9),{x,y}=L.krater;
    for(let i=0;i<n;i++){const a=(z*(.055+m*.03)+i/n+hash(i,nr,812)*.05)%1,s=5+a*(12+m*10);
      c.globalAlpha=(a<.12?a/.12:1-a)*(.3+m*.28);c.fillStyle=a<.18?'#a87868':a<.5?'#8c8688':'#b4b0b0';
      wolke(c,x+Math.sin(a*6+i)*4+a*a*46,y-6-a*(118+m*40),s)}}
  for(const [j,q] of L.quellen.entries())for(let i=0;i<5;i++){const a=(z*.12+i/5+hash(i,nr*7+j,813)*.2)%1;
    c.globalAlpha=(a<.2?a/.2:1-a)*.34;c.fillStyle='#eef6f6';wolke(c,q.x+(hash(i,nr*7+j,814)-.5)*q.r*1.3+Math.sin(a*5+i)*3,q.y-a*30,3+a*5)}
  if(g.art==='heide'){const d=.03+tau*.17;c.fillStyle='#e4e2ea';
    for(let i=0;i<17;i++){const sp=hash(i,nr,815),t=(z/(60+sp*40)+hash(i,nr,816))%1,bx=Math.round((ox+((hash(i,nr,817)+t*.35)%1)*B)/2)*2,by=Math.round((oy+24+hash(i,nr,818)*(H-48))/2)*2,w=44+Math.round(sp*18)*2;
      c.globalAlpha=Math.sin(t*Math.PI)*d;for(const [b,h] of [[1,4],[.84,8],[.62,12],[.4,16],[.2,18]]){const q=Math.round(w*b/2)*2;c.fillRect(bx-q,by-h,2*q,2*h)}}}
  if(g.art==='altwald'&&herbst>.05){const n=Math.round(14*herbst);
    for(let i=0;i<n;i++){const s=hash(i,nr,819),t=(z/(8+s*6)+hash(i,nr,820))%1,px=Math.round(ox+hash(i,nr,821)*B+Math.sin(t*9+s*6)*7+t*14),py=Math.round(oy+hash(i,nr,822)*(H-70)+t*64);
      c.globalAlpha=t<.12?t/.12:t>.85?(1-t)/.15:1;c.fillStyle=['#c8402a','#e09a3a','#e8c048'][i%3];c.fillRect(px,py,2,2);if(Math.sin(t*16+i)>0)c.fillRect(px+2,py+1,1,1)}}
  c.globalAlpha=1;
}
/* Über dem Licht: Funken und kleine Brocken, wenn er munter ist, sonst ab und zu ein einzelner Funke */
export function leuchteLand(c,g,L,z){
  if(!L.krater)return;const m=munter(z,g.nr),n=2+Math.round(m*26),{x,y,r}=L.krater;
  const alt=c.globalCompositeOperation;c.globalCompositeOperation='lighter';
  if(m>.02){const R=r*2.6,v=c.createRadialGradient(x,y,2,x,y,R);v.addColorStop(0,'rgba(255,130,50,.5)');v.addColorStop(1,'rgba(255,110,40,0)');c.globalAlpha=m;c.fillStyle=v;c.fillRect(x-R,y-R,2*R,2*R)}
  for(let i=0;i<n;i++){const T=1.5+hash(i,g.nr,823)*1.2,runde=Math.floor(z/T+hash(i,g.nr,824)),t=(z/T+hash(i,g.nr,824))%1,w=(hash(i,runde,825)-.5)*2,hoch=(m>0?34+m*46:16)*(.5+hash(i,runde,826)*.6);
    const px=Math.round(x+w*(m>0?46:12)*t),py=Math.round(y-4*hoch*t*(1-t)+t*t*14);
    c.globalAlpha=t>.7?(1-t)/.3:1;c.fillStyle=t<.35?'#ffe08a':t<.65?'#ff9a3a':'#d8481e';const s=i%4===0&&m>.3?3:2;c.fillRect(px,py,s,s)}
  c.globalCompositeOperation=alt;c.globalAlpha=1;
}
