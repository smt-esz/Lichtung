/* Die Welten als kleine Planeten (Wunsch nach der Story, 2026-12-10).
   Jede Welt ist eine Landschaft von oben, rund ausgeschnitten, mit Licht und Lufthülle.
   Die Lichtung ist genau das Bild, bei dem der Zoom am Ende der Story ankommt: Der Planet, der in die Weltwahl fliegt,
   sieht dort also genauso aus. Story (src/ui/geschichte.js) und Weltwahl (src/ui/weltwahl.js) zeichnen beide mit zeichnePlanet. */
import {ZEICHNER,zeichneTier,farbeVon,grafikVon} from '../sprites/zeichner.js';
import {spriteBild,stempel} from '../sprites/pinsel.js';
import {hash} from '../canvas/rauschen.js';
import {erzeugeWald} from '../canvas/boden.js';

/* Größe der Landschaft in Kartenpixeln (viermal die Szene der Story), Mitte und Lage des Leitbaus */
export const LW=960,LH=600,MX=LW/2,MY=LH/2,BAU_X=MX,BAU_Y=MY+44;
/* Wie viel der Landschaft der Planet zeigt: Radius in Kartenpixeln um die Mitte */
export const SICHT=236;
const RUND=196,LICHTUNG_R=150;                                      // Radius der Lichtung (Wiese, Sand) in Kartenpixeln, etwas kleiner als die Sicht

/* Licht auf einer Kugel: heller oben links, dunkler zum Rand hin */
export function kugel(c,cx,cy,r,staerke=1){
  const g=c.createRadialGradient(cx-r*.38,cy-r*.42,r*.05,cx,cy,r);
  g.addColorStop(0,`rgba(255,248,226,${.2*staerke})`);g.addColorStop(.5,'rgba(255,248,226,0)');
  g.addColorStop(.82,`rgba(8,12,34,${.22*staerke})`);g.addColorStop(1,`rgba(8,12,34,${.62*staerke})`);
  c.fillStyle=g;c.beginPath();c.arc(cx,cy,r,0,7);c.fill();
}
/* Ein weicher Schein um die Kugel, wie eine Lufthülle, in der Farbe der Welt */
export const HUELLE=Object.freeze({standard:'196,232,206',fantasy:'206,186,240',urzeit:'244,196,150',meer:'170,214,244'});
export function lufthuelle(c,cx,cy,r,staerke=1,welt='standard'){
  const g=c.createRadialGradient(cx,cy,r*.92,cx,cy,r*1.22),f=HUELLE[welt]??HUELLE.standard;
  g.addColorStop(0,`rgba(${f},${.4*staerke})`);g.addColorStop(1,`rgba(${f},0)`);
  c.fillStyle=g;c.fillRect(cx-r*1.3,cy-r*1.3,r*2.6,r*2.6);
}

/* ---------- Hilfen zum Zeichnen ---------- */
const info=name=>({name,gebietArt:'lichtung',farbe:farbeVon(name)});
const sicher=f=>{try{f()}catch(e){console.warn('Planet:',e.message)}};
const bau=(c,name,x,y)=>sicher(()=>ZEICHNER.bauwerk[3]?.(c,x,y,info(name)));
const pflanze=(c,name,x,y)=>sicher(()=>ZEICHNER.pflanze[2]?.(c,x,y,info(name)));
const ding=(c,name,x,y)=>sicher(()=>ZEICHNER.ueberraschung[1]?.(c,x,y,info(name)));
function tier(c,name,x,y){sicher(()=>{
  const g=grafikVon('tier',name);
  if(g?.nurFigur)stempel(c,spriteBild(`planet|${name}`,(o,u)=>g.nurFigur(o,u,info(name)),g.mass),x,y);
  else zeichneTier(c,x,y,info(name),3);
})}
/* Boden aus Pixeln in vier Tönen, wie auf den Kacheln */
function flaeche(c,P,saat,schritt=2,x0=0,y0=0,w=LW,h=LH){
  for(let y=y0;y<y0+h;y+=schritt)for(let x=x0;x<x0+w;x+=schritt){const n=hash(x,y,saat);
    c.fillStyle=n<.08?P[3]:n>.93?P[2]:n<.5?P[0]:P[1];c.fillRect(x,y,schritt,schritt)}
}
/* Ein Oval mit unruhigem Rand um die Mitte, als Pfad */
function oval(c,rx,ry,saat,unruhe=.1){
  c.beginPath();
  for(let i=0;i<=120;i++){const a=i/120*6.283,n=1+(hash(i%120,3,saat)-.5)*unruhe+Math.sin(a*3+saat)*.04;
    const x=MX+Math.cos(a)*rx*n,y=MY+Math.sin(a)*ry*n;i?c.lineTo(x,y):c.moveTo(x,y)}
}
const imOval=(c,rx,ry,saat,f,unruhe)=>{c.save();oval(c,rx,ry,saat,unruhe);c.clip();f();c.restore()};
const wald=(c,ton)=>{
  try{c.fillStyle=c.createPattern(erzeugeWald(),'repeat');c.fillRect(0,0,LW,LH)}catch{c.fillStyle='#163322';c.fillRect(0,0,LW,LH)}
  if(ton){c.save();c.globalCompositeOperation='color';c.fillStyle=ton;c.fillRect(0,0,LW,LH);c.restore()}
};
/* Dinge um den Leitbau: [art, name, dx, dy] relativ zum Leitbau */
function setze(c,liste){
  for(const [art,name,dx,dy] of liste){const x=BAU_X+dx,y=BAU_Y+dy;
    art==='p'?pflanze(c,name,x,y):art==='b'?bau(c,name,x,y):art==='d'?ding(c,name,x,y):tier(c,name,x,y)}
}

/* ---------- Die vier Landschaften ---------- */
const LANDSCHAFT={
  /* Die Lichtung: Wiese im Wald, die Hütte aus der Story in der Mitte. Was um die Hütte steht, passt zur letzten Szene davor. */
  standard(c){
    wald(c);
    c.save();c.globalCompositeOperation='screen';c.fillStyle='rgba(40,70,30,.55)';c.fillRect(0,0,LW,LH);c.restore();   // Wald heller, damit man Bäume sieht
    imOval(c,LICHTUNG_R,LICHTUNG_R,21,()=>{
      flaeche(c,['#6f9b3d','#5c8833','#88b04c','#4b7329'],11);
      const g=c.createRadialGradient(MX,MY,LICHTUNG_R*.2,MX,MY,LICHTUNG_R*1.05);          // Licht in der Mitte, Schatten der Bäume am Rand
      g.addColorStop(0,'rgba(255,236,170,.16)');g.addColorStop(.62,'rgba(255,236,170,0)');g.addColorStop(.86,'rgba(10,30,14,.18)');g.addColorStop(1,'rgba(10,30,14,.5)');
      c.fillStyle=g;c.fillRect(0,0,LW,LH);
    },.14);
    setze(c,[['p','Holunder',-82,-46],['p','Lavendel',72,-28],['p','Sonnenblumen',90,6],['d','Pilzring',72,-62],
      ['b','Brunnen',-110,-70],['p','Sonnenblumen',-100,-120],['d','Vogelhaus',100,-110],
      ['d','Bienenstock',-110,20],['p','Lavendel',-60,70],['p','Farn',60,60]]);
    bau(c,'Hütte mit Kamin',BAU_X,BAU_Y);
    setze(c,[['t','Reh',-72,-4],['t','Hase',-130,-30],['t','Fuchs',130,-40],['t','Ente',40,80]]);
  },
  /* Das Zauberland: Wiese im violetten Zauberwald, der Feenturm in der Mitte */
  fantasy(c){
    wald(c,'rgba(110,60,190,.85)');c.save();c.globalCompositeOperation='multiply';c.fillStyle='rgba(150,120,210,1)';c.fillRect(0,0,LW,LH);c.restore();
    imOval(c,RUND,RUND,23,()=>flaeche(c,['#4f7a46','#446c3e','#628c52','#3a5c36'],17));
    setze(c,[['p','Mondblumen',-82,-40],['p','Mondblumen',80,-20],['p','Mondblumen',-130,60],['p','Mondblumen',130,80],
      ['p','Mondblumen',-60,110],['p','Mondblumen',40,-120],['p','Mondblumen',-160,-60],['p','Mondblumen',160,-80]]);
    bau(c,'Feenturm',BAU_X,BAU_Y);
    setze(c,[['t','Einhorn',-110,20],['t','Einhorn',140,20]]);
    for(let i=0;i<40;i++){const a=hash(i,5,9)*6.283,r=60+hash(i,6,9)*200;c.fillStyle=i%3?'rgba(255,232,160,.9)':'rgba(220,200,255,.9)';
      c.fillRect(Math.round(BAU_X+Math.cos(a)*r*1.4),Math.round(BAU_Y-40+Math.sin(a)*r*.8),2,2)}
  },
  /* Die Urzeit: Sand zwischen rotem Fels, die Höhle am Hang in der Mitte */
  urzeit(c){
    flaeche(c,['#8a5a3c','#7a4c32','#9b6a46','#6a4028'],31,4);
    imOval(c,RUND,RUND,25,()=>flaeche(c,['#c4a46a','#b8965c','#d2b47a','#a88650'],19),.16);
    setze(c,[['p','Baumfarn',-110,-40],['p','Baumfarn',100,-60],['p','Baumfarn',-160,10],['p','Baumfarn',165,40],['p','Baumfarn',30,90],['p','Baumfarn',-40,-130]]);
    bau(c,'Höhle am Hang',BAU_X,BAU_Y);
    setze(c,[['t','Triceratops',-130,70],['t','Triceratops',140,10]]);
  },
  /* Das Meer: eine Insel im blauen Wasser, das Pfahlhaus in der Mitte, Delfine daneben */
  meer(c){
    flaeche(c,['#3a96b0','#3389a3','#52aec4','#2a7690'],41);
    c.save();oval(c,LW*.17,LH*.2,27,.14);c.lineWidth=10;c.strokeStyle='rgba(232,244,242,.55)';c.stroke();c.restore();   // Schaum am Ufer
    imOval(c,LW*.17,LH*.2,27,()=>flaeche(c,['#e2cf9a','#d3bd84','#efe0b2','#c4ab70'],29),.14);
    setze(c,[['p','Kokospalme',-80,-50],['p','Kokospalme',70,-80],['p','Kokospalme',-50,40],['p','Kokospalme',100,10]]);
    bau(c,'Pfahlhaus',BAU_X,BAU_Y);
    setze(c,[['t','Delfin',-200,20],['t','Delfin',190,-120],['t','Delfin',130,110]]);
  }
};
const cache=new Map();
export function landschaftVon(welt='standard'){
  const id=LANDSCHAFT[welt]?welt:'standard';
  if(cache.has(id))return cache.get(id);
  const cv=document.createElement('canvas');cv.width=LW;cv.height=LH;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  LANDSCHAFT[id](c);
  cache.set(id,cv);return cv;
}

/* Den Planeten zeichnen: Mitte cx, cy, Radius r (in Pixeln der Zielfläche). staerke: Licht und Hülle (0 bis 1). */
export function zeichnePlanet(c,cx,cy,r,welt='standard',{staerke=1,huelle=1}={}){
  if(huelle>0)lufthuelle(c,cx,cy,r,huelle,welt);
  c.save();c.beginPath();c.arc(cx,cy,r,0,7);c.clip();
  c.translate(cx,cy);const s=r/SICHT;c.scale(s,s);c.translate(-MX,-MY);
  c.imageSmoothingEnabled=true;c.drawImage(landschaftVon(welt),0,0);
  c.restore();
  kugel(c,cx,cy,r,staerke);
}
