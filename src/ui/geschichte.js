/* Story im Onboarding (Paket 22). Die Begrüßung kommt Absatz für Absatz, jeder Absatz mit einer kleinen Szene
   aus den echten Grafiken der App: Nebel lichtet sich, eine Baustelle wächst, Tag und Nacht, angetippte Vorhaben,
   ein Reh mit Schild und Sprechblase, ein Blick über die Wiese, zum Schluss die vier Welten.
   Über die Absätze wächst dabei eine Hütte. Sie ist das Geschenk, das danach in der gewählten Welt steht (GESCHENK in src/growth/welt.js).
   erstelleSzene(id) gibt {el} zurück. Die Szene läuft, solange ihr Bild im Dokument hängt, und hört dann von selbst auf.
   Bei reduzierter Bewegung steht ein ruhiges Standbild da. */
import {ZEICHNER,zeichneTier,farbeVon,lichterVon,rauchVon} from '../sprites/zeichner.js';
import {hash} from '../canvas/rauschen.js';
import {symbol} from './symbole.js';
import {schlageVor} from './vorschlag.js';
import {weltBild} from './weltwahl.js';
import {WELTEN} from '../welten.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};

/* Die Absätze. welt: nur, wenn danach die Weltwahl kommt. */
export const TEILE=Object.freeze([
  {id:'nebel',titel:'Herzlich willkommen in der Lichtung',text:'Schön, dass du da bist.'},
  {id:'wachsen',text:'Hier erschaffst du deine Landschaft aus dem, was du tust.'},
  {id:'tagnacht',text:'Hier geht nichts verloren, alles ist immer da.'},
  {id:'antippen',text:'Tipp an, was du heute gemacht hast, und über Nacht tut sich etwas auf der Karte.'},
  {id:'ueberraschung',text:'Überall warten kleine Überraschungen auf dich.'},
  {id:'umschauen',text:'Schau dich um und sieh, was wächst.'},
  {id:'welten',text:'Wähle zuerst deine Welt.',welt:true}
]);

const W=240,H=150;                                   // Kartenpixel wie auf der Karte, eine Hütte ist etwa 96 breit und 91 hoch
const BODEN=['#6f9b3d','#5c8833','#88b04c','#4b7329'];
const info=name=>({name,gebietArt:'lichtung',farbe:farbeVon(name)});
const ruhig=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const klemme=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));

/* Wiese als Kachel, einmal gezeichnet */
const bodenCache=new Map();
function boden(breite){
  if(bodenCache.has(breite))return bodenCache.get(breite);
  const cv=document.createElement('canvas');cv.width=breite;cv.height=H;const c=cv.getContext('2d');
  for(let y=0;y<H;y+=2)for(let x=0;x<breite;x+=2){const n=hash(x,y,11);c.fillStyle=n<.08?BODEN[3]:n>.93?BODEN[2]:n<.5?BODEN[0]:BODEN[1];c.fillRect(x,y,2,2)}
  bodenCache.set(breite,cv);return cv;
}
const sicher=f=>{try{f()}catch(e){console.warn('Szene:',e.message)}};
const bau=(c,stufe,name,x,y)=>sicher(()=>ZEICHNER.bauwerk[stufe]?.(c,x,y,info(name)));
const pflanze=(c,stufe,name,x,y)=>sicher(()=>ZEICHNER.pflanze[stufe]?.(c,x,y,info(name)));
const tier=(c,name,x,y,regung=0)=>sicher(()=>zeichneTier(c,x,y,info(name),3,regung));
const ding=(c,name,x,y)=>sicher(()=>ZEICHNER.ueberraschung[1]?.(c,x,y,info(name)));

/* Nacht über allem, mit warmem Licht aus den Fenstern */
function nacht(c,d,lichter=[]){
  if(d<=0)return;
  c.fillStyle=`rgba(18,22,58,${.62*d})`;c.fillRect(0,0,c.canvas.width,H);
  for(const l of lichter){const g=c.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r*.7);
    g.addColorStop(0,`rgba(${l.farbe},${.85*d})`);g.addColorStop(1,`rgba(${l.farbe},0)`);c.fillStyle=g;c.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2)}
}
function himmelskoerper(c,d,hoehe=18){                      // Sonne bei Tag, Mond bei Nacht, oben rechts
  const x=222,y=hoehe;
  if(d<.5){c.fillStyle=`rgba(255,226,140,${1-d*2})`;c.beginPath();c.arc(x,y,6,0,7);c.fill()}
  else{c.fillStyle=`rgba(240,236,214,${d*2-1})`;c.beginPath();c.arc(x,y,5,0,7);c.fill();c.fillStyle=`rgba(18,22,58,${(d*2-1)*.9})`;c.beginPath();c.arc(x+2.5,y-1.5,4.2,0,7);c.fill()}
}
function rauch(c,t,p){
  if(!p)return;
  for(let i=0;i<4;i++){const f=((t*.35+i/4)%1);c.fillStyle=`rgba(225,225,220,${.55*(1-f)})`;
    c.beginPath();c.arc(p.x+Math.sin(f*5+i)*2.5,p.y-f*22,1.5+f*3,0,7);c.fill()}
}
function funkeln(c,t,x,y,r0=18,staerke=1){       // kleine Sterne rund um etwas, das gerade gewachsen ist (x, y: Mitte)
  for(let i=0;i<8;i++){const w=i/8*6.28+t*.8,r=r0+Math.sin(t*3+i)*3;
    c.fillStyle=`rgba(255,236,170,${staerke*(.5+.5*Math.sin(t*6+i*2))})`;c.fillRect(Math.round(x+Math.cos(w)*r*1.3),Math.round(y+Math.sin(w)*r*.8),2,2)}
}

/* ---------- Die Szenen. bild(c, t) zeichnet den Zeitpunkt t in Sekunden. Orte sind Fußpunkte ----------
   Seit dem Wunsch nach dem ersten Blick (Paket 22): Über die Absätze wächst eine Hütte, immer an derselben Stelle.
   Nebel lichtet sich über der leeren Wiese, ein Tipp legt das Fundament, über Nacht kommt das Gerüst,
   die drei Vorhaben machen sie fertig. Diese Hütte steht danach als Geschenk in der gewählten Welt. */
const HUETTE='Hütte mit Kamin',HX=124,HY=132;
const huette=(c,stufe)=>bau(c,stufe,HUETTE,HX,HY);
const huettenRauch=(c,t)=>rauch(c,t,rauchVon('bauwerk',3,HUETTE,HX,HY,3));
const huettenLicht=()=>lichterVon('bauwerk',3,HUETTE,HX,HY,3);
const MITTE=[HX,HY-40];
const SZENEN={
  nebel:{standbild:4,bild(c,t){
    c.drawImage(boden(W),0,0);
    pflanze(c,2,'Holunder',42,86);pflanze(c,1,'Lavendel',196,104);
    tier(c,'Reh',206,140,Math.floor(t/.7)%2);
    const offen=klemme((t-.4)/2.8);                  // der Nebel lichtet sich und bleibt weg
    if(offen<1)for(let i=0;i<54;i++){const x=hash(i,1,3)*W,y=hash(i,2,3)*H,r=24+hash(i,3,3)*30;
      const a=(1-offen)*(.55+.35*hash(i,4,3)),dx=Math.sin(t*.4+i)*4+offen*(x<W/2?-40:40);
      const g=c.createRadialGradient(x+dx,y,0,x+dx,y,r);g.addColorStop(0,`rgba(226,232,236,${a})`);g.addColorStop(1,'rgba(226,232,236,0)');
      c.fillStyle=g;c.fillRect(x+dx-r,y-r,r*2,r*2)}
    if(offen>=1){
      for(let i=0;i<9;i++){const a=.5+.5*Math.sin(t*2.2+i*1.7);c.fillStyle=`rgba(255,240,150,${a})`;
        c.fillRect(Math.round(16+hash(i,7,5)*206+Math.sin(t*.7+i)*5),Math.round(16+hash(i,8,5)*90+Math.cos(t*.6+i)*4),2,2)}
      funkeln(c,t,HX,HY-10,14,.35+.25*Math.sin(t*1.5))}   // hier wird gleich etwas entstehen
  }},
  wachsen:{standbild:4,chips:['Spazieren'],bild(c,t,teile){
    c.drawImage(boden(W),0,0);
    pflanze(c,2,'Holunder',42,86);pflanze(c,1,'Lavendel',196,104);pflanze(c,1,'Farn',30,140);
    const stufe=t<1?null:t<2.6?0:1;
    if(stufe!=null)huette(c,stufe);
    for(const ab of [1,2.6])if(t>=ab&&t<ab+1)funkeln(c,t,MITTE[0],stufe?MITTE[1]:HY-14,stufe?40:26,1-(t-ab));
    teile.tippe(0,(t>.7&&t<1.1)||(t>2.3&&t<2.7));
  }},
  tagnacht:{standbild:7,bild(c,t){
    const d=t<6?(1-Math.cos(t/6*6.283))/2:0;       // einmal Abend, Nacht und Morgen
    c.drawImage(boden(W),0,0);
    pflanze(c,2,'Holunder',42,86);pflanze(c,2,'Lavendel',196,104);pflanze(c,1,'Farn',30,140);tier(c,'Igel',58,146,Math.floor(t/.9)%2);
    const stufe=t<3?1:2;huette(c,stufe);
    if(t>=3&&t<4.6)funkeln(c,t,MITTE[0],MITTE[1],40,1-(t-3)/1.6);
    nacht(c,d);
    himmelskoerper(c,d);
  }},
  antippen:{standbild:7,chips:['Lesen','Spazieren','Gitarre'],bild(c,t,teile){
    const d=klemme((t-2.4)/.8)-klemme((t-4.4)/.8);  // Abend, Nacht, Morgen
    const fertig=t>=3.4;
    c.drawImage(boden(W),0,0);
    pflanze(c,2,'Holunder',42,86);pflanze(c,fertig?2:1,'Lavendel',196,104);pflanze(c,fertig?2:1,'Farn',30,140);pflanze(c,fertig?2:0,'Sonnenblumen',214,138);
    huette(c,fertig?3:2);
    if(fertig)huettenRauch(c,t);
    if(fertig&&t<5.8)funkeln(c,t,MITTE[0],MITTE[1],44,1-(t-3.4)/2.4);
    nacht(c,d,fertig?huettenLicht():[]);
    himmelskoerper(c,d,52);
    for(let i=0;i<3;i++)teile.tippe(i,t>=.5+i*.6);
  }},
  ueberraschung:{standbild:2.2,bild(c,t,teile){
    const takt=t%6.5;
    c.drawImage(boden(W),0,0);
    pflanze(c,2,'Holunder',42,86);pflanze(c,2,'Lavendel',196,104);pflanze(c,2,'Sonnenblumen',214,138);ding(c,'Pilzring',196,70);
    huette(c,3);huettenRauch(c,t);
    const hopp=takt>1&&takt<1.6?Math.sin((takt-1)/.6*Math.PI)*7:0;
    tier(c,'Reh',52,140-hopp,Math.floor(t/.7)%2);
    if(takt>.6&&takt<1.3){const f=(takt-.6)/.7;c.strokeStyle=`rgba(255,255,255,${1-f})`;c.lineWidth=1;c.beginPath();c.ellipse(46,124,8+f*18,5+f*11,0,0,7);c.stroke()}
    teile.sage(takt>1.1&&takt<5.6,46/W,96/H,144/H);
  }},
  umschauen:{breite:W*2,standbild:0,bild(c,t){
    const x0=Math.round((1-Math.cos(t/14*6.283))/2*W);     // langsam hin und zurück
    c.save();c.translate(-x0,0);
    c.drawImage(boden(W*2),0,0);
    pflanze(c,2,'Holunder',42,86);huette(c,3);huettenRauch(c,t);pflanze(c,2,'Lavendel',196,104);tier(c,'Hase',40,140,Math.floor(t/.6)%2);
    bau(c,3,'Brunnen',262,128);pflanze(c,2,'Sonnenblumen',300,80);ding(c,'Vogelhaus',318,140);tier(c,'Ente',226,146,Math.floor(t/.5)%2);
    tier(c,'Fuchs',366,104,Math.floor(t/.8)%2);bau(c,3,'Laube',424,128);pflanze(c,2,'Holunder',462,76);ding(c,'Bienenstock',466,144);
    c.restore();
  }}
};

/* Die vier Welten: kein Zeichenlauf, nur die Kacheln der Weltwahl, die nacheinander auftauchen */
function weltenBild(){
  const fig=el_('figure','obbild obwelten');fig.setAttribute('aria-hidden','true');fig.dataset.szene='welten';
  WELTEN.forEach((w,i)=>{const k=el_('div','obwelt');k.style.setProperty('--i',i);k.dataset.welt=w.id;k.append(weltBild(w.id),el_('span','kachelname',w.name));fig.append(k)});
  return fig;
}

export function erstelleSzene(id){
  if(id==='welten')return {el:weltenBild()};
  const sz=SZENEN[id];
  const fig=el_('figure','obbild');fig.setAttribute('aria-hidden','true');fig.dataset.szene=id;
  const cv=el_('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  const breite=sz.breite??W;
  const flaeche=breite>W?Object.assign(document.createElement('canvas'),{width:breite,height:H}):null;
  fig.append(cv);

  /* Was über dem Bild liegt: angetippte Vorhaben wie unter "Heute", Schild und Sprechblase wie auf der Karte */
  let chips=[],blase=null,schild=null;
  if(sz.chips){const reihe=el_('div','obchips');
    chips=sz.chips.map(name=>{const b=el_('span','obchip');b.append(symbol(name.toLowerCase(),name,schlageVor(name)[0]),el_('span','text',name));reihe.append(b);return b});
    fig.append(reihe)}
  if(id==='ueberraschung'){schild=el_('span','obschild','Reh');blase=el_('span','obblase','Tapp. Tapp.');fig.append(schild,blase)}
  const teile={
    tippe:(i,an)=>chips[i]?.classList.toggle('an',!!an),
    sage:(an,x,yBlase,ySchild)=>{for(const e of [schild,blase]){e.classList.toggle('da',!!an);e.style.left=`${x*100}%`}
      blase.style.top=`${yBlase*100}%`;schild.style.top=`${ySchild*100}%`}
  };
  const male=t=>{
    if(flaeche){const f=flaeche.getContext('2d');f.imageSmoothingEnabled=false;f.clearRect(0,0,breite,H);sz.bild(f,t,teile);c.clearRect(0,0,W,H);c.drawImage(flaeche,0,0)}
    else{c.clearRect(0,0,W,H);sz.bild(c,t,teile)}
  };
  if(ruhig()){male(sz.standbild);return {el:fig}}
  const start=performance.now();
  const lauf=jetzt=>{if(!fig.isConnected&&performance.now()-start>500)return;male((jetzt-start)/1000);requestAnimationFrame(lauf)};
  male(0);requestAnimationFrame(lauf);
  return {el:fig};
}
