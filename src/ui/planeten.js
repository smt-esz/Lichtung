/* Die Welten als kleine Planeten (Wunsch nach der Story, 2026-12-10).
   Jede Welt ist eine Landschaft von oben, rund ausgeschnitten, mit Licht und Lufthülle.
   Die Lichtung ist genau das Bild, bei dem der Zoom am Ende der Story ankommt: Der Planet, der in die Weltwahl fliegt,
   sieht dort also genauso aus. Story (src/ui/geschichte.js) und Weltwahl (src/ui/weltwahl.js) zeichnen beide mit zeichnePlanet. */
import {ZEICHNER,zeichneTier,farbeVon,grafikVon} from '../sprites/zeichner.js';
import {spriteBild,stempel} from '../sprites/pinsel.js';
import {hash} from '../canvas/rauschen.js';
import {erzeugeWald} from '../canvas/boden.js';
import {zeichneWege} from '../sprites/weg.js';

/* Größe der Landschaft in Kartenpixeln (viermal die Szene der Story), Mitte und Lage des Leitbaus */
export const LW=960,LH=600,MX=LW/2,MY=LH/2,BAU_X=MX,BAU_Y=MY+44;
/* Wie viel der Landschaft der Planet zeigt: Radius in Kartenpixeln um die Mitte */
export const SICHT=192;                                              // seit v95 kleiner (vorher 236), damit die Dinge auf dem Planeten größer sind
const RUND=146,LICHTUNG_R=140;                                      // Radius der freien Fläche (Wiese, Sand) in Kartenpixeln, etwas kleiner als die Sicht

/* Licht auf einer Kugel: heller oben links, dunkler zum Rand hin */
export function kugel(c,cx,cy,r,staerke=1){
  const g=c.createRadialGradient(cx-r*.38,cy-r*.42,r*.05,cx,cy,r);
  g.addColorStop(0,`rgba(255,248,226,${.2*staerke})`);g.addColorStop(.5,'rgba(255,248,226,0)');
  g.addColorStop(.82,`rgba(8,12,34,${.22*staerke})`);g.addColorStop(1,`rgba(8,12,34,${.62*staerke})`);
  c.fillStyle=g;c.beginPath();c.arc(cx,cy,r,0,7);c.fill();
}
/* Ein weicher Schein um die Kugel, wie eine Lufthülle, in der Farbe der Welt: dieselbe wie --acc in styles/app.css ([data-welt=...]),
   in der auch die Eingabefelder der Welt leuchten */
export const HUELLE=Object.freeze({standard:'184,214,166',fantasy:'240,212,140',urzeit:'236,142,94',meer:'108,148,240'});
export function lufthuelle(c,cx,cy,r,staerke=1,welt='standard'){
  const g=c.createRadialGradient(cx,cy,r*.92,cx,cy,r*1.22),f=HUELLE[welt]??HUELLE.standard;
  g.addColorStop(0,`rgba(${f},${.5*staerke})`);g.addColorStop(1,`rgba(${f},0)`);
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
/* Ein einzelnes Ding, so wie es auf dem Planeten steht (für die Probe der Weltkarte mit Bildern, v108). art: bauwerk, pflanze, tier, ding */
export function zeichneEinzeln(c,art,name,x,y){({bauwerk:bau,pflanze,tier,ding})[art]?.(c,name,x,y)}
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
/* Dinge um den Leitbau: [art, name, dx, dy] relativ zum Leitbau, von hinten nach vorn gezeichnet */
function setze(c,liste){
  for(const [art,name,dx,dy] of [...liste].sort((a,b)=>a[3]-b[3])){const x=BAU_X+dx,y=BAU_Y+dy;
    art==='p'?pflanze(c,name,x,y):art==='b'?bau(c,name,x,y):art==='d'?ding(c,name,x,y):tier(c,name,x,y)}
}
/* Jede Welt hat gleich viel, seit v98 etwas weniger (Wunsch des Nutzers): den Leitbau, sechs Pflanzen aus drei Arten, ein Fundstück,
   drei Tiere, auf denselben Plätzen. Bei der Lichtung ist alles, was in der letzten Szene der Story zu sehen ist, genau das,
   was beim Zoom in der Mitte steht (Holunder, Lavendel, Sonnenblumen, Farn, Pilzring, Reh). Der Igel, der in der Story
   links hinausläuft, sitzt am linken Waldrand. Die übrigen Plätze liegen außerhalb des Bildes der Story. */
const PLAETZE={p:[[-82,-46],[72,-28],[90,6],[-94,8],[-70,74],[50,70]],d:[[72,-62]],t:[[-72,-4],[-148,14],[136,-30]]};
function welt(c,leitbau,{p,d,t},tierPlaetze=PLAETZE.t){
  const liste=[['b',leitbau,0,0]];
  p.forEach((n,i)=>liste.push(['p',n,...PLAETZE.p[i]]));
  d.forEach((n,i)=>liste.push(['d',n,...PLAETZE.d[i]]));
  t.forEach((n,i)=>liste.push(['t',n,...tierPlaetze[i]]));
  setze(c,liste);
}

/* Der Trampelpfad durch die Lichtung (Wunsch des Nutzers nach v95): kommt unten links aus dem Wald, führt zur Tür der Hütte
   und geht rechts wieder in den Wald. Zwei Wege, die beide an der Tür beginnen, so wächst er in der Story von der Tür aus.
   Am Waldrand verschwindet er unter den Bäumen. anteil: wie weit er schon reicht (0 bis 1). Gezeichnet in Kartenpixeln der Landschaft. */
const TUER=[-24,6];
const PFAD=[[TUER,[-20,40],[-50,100],[-110,150],[-200,210]],[TUER,[20,24],[100,36],[160,20],[240,-10]]];
export function lichtungsPfad(c,anteil=1){
  if(anteil<=0)return;
  c.save();oval(c,LICHTUNG_R*1.06,LICHTUNG_R*1.06,21,.14);c.clip();
  zeichneWege(c,PFAD.map(w=>({punkte:w.map(([dx,dy])=>[BAU_X+dx,BAU_Y+dy]),anteil,art:'trampel',frei:[false,anteil<1]})));
  c.restore();
}

/* ---------- Die vier Landschaften ---------- */
const LANDSCHAFT={
  /* Die Lichtung: Wiese im Wald, die Hütte aus der Story in der Mitte */
  standard(c){
    wald(c);
    c.save();c.globalCompositeOperation='screen';c.fillStyle='rgba(40,70,30,.55)';c.fillRect(0,0,LW,LH);c.restore();   // Wald heller, damit man Bäume sieht
    imOval(c,LICHTUNG_R,LICHTUNG_R,21,()=>{
      flaeche(c,['#6f9b3d','#5c8833','#88b04c','#4b7329'],11);
      const g=c.createRadialGradient(MX,MY,LICHTUNG_R*.2,MX,MY,LICHTUNG_R*1.05);          // Licht in der Mitte, Schatten der Bäume am Rand
      g.addColorStop(0,'rgba(255,236,170,.16)');g.addColorStop(.62,'rgba(255,236,170,0)');g.addColorStop(.86,'rgba(10,30,14,.18)');g.addColorStop(1,'rgba(10,30,14,.5)');
      c.fillStyle=g;c.fillRect(0,0,LW,LH);
    },.14);
    lichtungsPfad(c);
    welt(c,'Hütte mit Kamin',{p:['Holunder','Lavendel','Sonnenblumen','Farn','Lavendel','Sonnenblumen'],d:['Pilzring'],t:['Reh','Igel','Fuchs']});
  },
  /* Das Zauberland: Wiese im violetten Zauberwald, der Feenturm in der Mitte */
  fantasy(c){
    wald(c,'rgba(120,70,200,.8)');c.save();c.globalCompositeOperation='screen';c.fillStyle='rgba(50,30,80,.5)';c.fillRect(0,0,LW,LH);c.restore();   // violett, aber hell genug für Bäume
    imOval(c,RUND,RUND,23,()=>flaeche(c,['#4f7a46','#446c3e','#628c52','#3a5c36'],17),.14);
    welt(c,'Feenturm',{p:['Mondblumen','Feenglocken','Leuchtpilze','Mondblumen','Feenglocken','Leuchtpilze'],d:['Feenring'],t:['Einhorn','Mondhase','Elfenhirsch']});
    for(let i=0;i<18;i++){const a=hash(i,5,9)*6.283,r=40+hash(i,6,9)*110;c.fillStyle=i%3?'rgba(255,232,160,.9)':'rgba(220,200,255,.9)';
      c.fillRect(Math.round(MX+Math.cos(a)*r),Math.round(MY+Math.sin(a)*r),2,2)}
  },
  /* Die Urzeit: Sand zwischen rotem Fels, die Höhle am Hang in der Mitte */
  urzeit(c){
    flaeche(c,['#8a5a3c','#7a4c32','#9b6a46','#6a4028'],31,4);
    imOval(c,RUND,RUND,25,()=>flaeche(c,['#c4a46a','#b8965c','#d2b47a','#a88650'],19),.16);
    welt(c,'Höhle am Hang',{p:['Baumfarn','Palmfarn','Schachtelhalme','Baumfarn','Palmfarn','Schachtelhalme'],d:['Dinosaurier-Ei'],t:['Compsognathus','Ankylosaurus','Triceratops']});
  },
  /* Das Meer: eine Insel im blauen Wasser, das Pfahlhaus in der Mitte, Delfine im Wasser.
     Seit Paket 29 ist die Insel kleiner, mehr Wasser drumherum, und unter der Oberfläche zieht der Schatten eines Wals. */
  meer(c){
    flaeche(c,['#3a96b0','#3389a3','#52aec4','#2a7690'],41);
    /* Der Wal als dunkler Schatten im Wasser */
    sicher(()=>{const cv=document.createElement('canvas');cv.width=LW;cv.height=LH;const w=cv.getContext('2d');w.imageSmoothingEnabled=false;
      zeichneTier(w,BAU_X+40,BAU_Y-150,info('Buckelwal'),3);w.globalCompositeOperation='source-in';w.fillStyle='#0c2a30';w.fillRect(0,0,LW,LH);
      c.save();c.globalAlpha=.5;c.drawImage(cv,0,0);c.restore()});
    c.save();c.translate(0,34);
    c.save();oval(c,104,80,27,.14);c.lineWidth=10;c.strokeStyle='rgba(232,244,242,.55)';c.stroke();c.restore();   // Schaum am Ufer
    imOval(c,104,80,27,()=>flaeche(c,['#e2cf9a','#d3bd84','#efe0b2','#c4ab70'],29),.14);
    c.restore();
    setze(c,[['b','Pfahlhaus',0,0],['p','Kokospalme',-62,-28],['p','Dünenrose',58,-22],['p','Strandnelke',70,12],['p','Kokospalme',-74,14],
      ['p','Dünenrose',-38,48],['p','Strandnelke',34,50],['d','Jakobsmuschel',48,-44],
      ['t','Einsiedlerkrebs',-46,2],['t','Delfin',-165,-100],['t','Delfin',172,-10]]);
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
