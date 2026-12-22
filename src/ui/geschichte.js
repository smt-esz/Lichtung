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
import {kugel,lufthuelle,landschaftVon,lichtungsPfad,LW,LH,BAU_X as WX,BAU_Y as WY,SICHT} from './planeten.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};

/* Die Absätze. Seit 2026-12-10 endet die Story mit dem Zoom: die Lichtung wird zum Planeten und fliegt in die Weltwahl. */
export const TEILE=Object.freeze([
  {id:'nebel',titel:'Herzlich willkommen in der Lichtung',text:'Schön, dass du da bist.'},
  {id:'wachsen',text:'Hier erschaffst du deine Landschaft aus dem, was du tust.'},
  {id:'tagnacht',text:'Hier geht nichts verloren, alles ist immer da.'},
  {id:'antippen',text:'Tipp an, was du heute gemacht hast, und über Nacht tut sich etwas auf der Karte.'},
  {id:'ueberraschung',text:'Überall warten kleine Überraschungen auf dich.'},
  {id:'umschauen',text:'Schau dich um und sieh, was wächst.'}
]);

const W=240,H=150;                                   // Kartenpixel wie auf der Karte, eine Hütte ist etwa 96 breit und 91 hoch
const BODEN=['#6f9b3d','#5c8833','#88b04c','#4b7329'];
const info=name=>({name,gebietArt:'lichtung',farbe:farbeVon(name)});
const ruhig=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const klemme=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));

/* Wiese als Kachel, einmal gezeichnet */
const bodenCache=new Map();
function boden(breite,hoehe=H){
  const k=breite+'x'+hoehe;if(bodenCache.has(k))return bodenCache.get(k);
  const cv=document.createElement('canvas');cv.width=breite;cv.height=hoehe;const c=cv.getContext('2d');
  for(let y=0;y<hoehe;y+=2)for(let x=0;x<breite;x+=2){const n=hash(x,y,11);c.fillStyle=n<.08?BODEN[3]:n>.93?BODEN[2]:n<.5?BODEN[0]:BODEN[1];c.fillRect(x,y,2,2)}
  bodenCache.set(k,cv);return cv;
}
const sicher=f=>{try{f()}catch(e){console.warn('Szene:',e.message)}};
const bau=(c,stufe,name,x,y)=>sicher(()=>ZEICHNER.bauwerk[stufe]?.(c,x,y,info(name)));
const pflanze=(c,stufe,name,x,y)=>sicher(()=>ZEICHNER.pflanze[stufe]?.(c,x,y,info(name)));
const tier=(c,name,x,y,regung=0,h=null)=>sicher(()=>zeichneTier(c,x,y,info(name),3,regung,h));
/* Ein stehendes Reh schaut die meiste Zeit und äst ab und zu in Ruhe: gut vier Sekunden Kopf oben, gut zwei unten */
const aest=t=>t%6.6>4.2?1:0;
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
const glatt=x=>x*x*(3-2*x);

/* Wachsen statt Springen (Wunsch nach v94): jede Stufe liegt einmal als eigenes Bild vor. Beim Übergang blendet die alte Stufe aus,
   die neue baut sich von unten nach oben auf, an der Wachskante funkelt es. f läuft von 0 bis 1. */
const stufenCache=new Map();
function stufenBild(art,stufe,name,x,y){
  const k=[art,stufe,name,x,y].join('|');if(stufenCache.has(k))return stufenCache.get(k);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  art==='bauwerk'?bau(c,stufe,name,x,y):art==='ding'?ding(c,name,x,y):pflanze(c,stufe,name,x,y);
  stufenCache.set(k,cv);return cv;
}
function wachse(c,art,name,x,y,alt,neu,f,hoch){
  f=klemme(f);
  const altes=alt==null?null:stufenBild(art,alt,name,x,y),neues=stufenBild(art,neu,name,x,y);
  if(f<=0){if(altes)c.drawImage(altes,0,0);return}
  if(f>=1){c.drawImage(neues,0,0);return}
  const g=glatt(f);
  if(altes){c.globalAlpha=1-g;c.drawImage(altes,0,0);c.globalAlpha=1}
  const kante=Math.round(y+2-(hoch+4)*g);             // bis hierher ist die neue Stufe schon da
  c.save();c.beginPath();c.rect(0,kante,W,H-kante);c.clip();c.globalAlpha=Math.min(1,.35+g);c.drawImage(neues,0,0);c.restore();
  const breite=hoch*.6;
  for(let i=0;i<7;i++){const a=(1-g)*(.4+.6*Math.abs(Math.sin(f*14+i*1.9)));
    c.fillStyle=`rgba(255,236,170,${a})`;c.fillRect(Math.round(x-breite+hash(i,9,7)*breite*2),kante-1+Math.round(Math.sin(f*9+i)*2),2,2)}
}
/* Der Trampelpfad aus der Landschaft der Lichtung, an derselben Stelle zur Hütte, damit er beim Zoom weiterläuft */
const pfad=(c,anteil=1)=>{c.save();c.translate(HX-WX,HY-WY);lichtungsPfad(c,anteil);c.restore()};
const wachseHuette=(c,alt,neu,f)=>wachse(c,'bauwerk',HUETTE,HX,HY,alt,neu,f,96);
/* Tiere kommen und gehen zu Fuß, nichts taucht aus dem Nichts auf (Wunsch nach v97). Die Grafiken schauen nach links,
   nach rechts wird gespiegelt. weg(t, von, bis, x0, x1): wo ein Tier zur Zeit t auf seinem Weg ist. */
const weg=(t,a,b,x0,x1)=>x0+(x1-x0)*klemme((t-a)/(b-a));
function laeufer(c,name,x,y,t,{rechts=false,geht=true}={}){
  /* Beim Reh ist das zweite Bild "Kopf unten": es läuft mit den Beinschritten der Karte und hält den Kopf oben */
  const reh=name==='Reh',schritt=geht?Math.floor(t/.16)%2:Math.floor(t/.9)%2,rx=Math.round(x),ry=Math.round(y)-(geht&&!reh?schritt:0);
  c.save();if(rechts){c.translate(rx*2,0);c.scale(-1,1)}
  if(reh)tier(c,name,rx,ry,0,geht?{art:'gehen',bild:Math.floor(t/.18)%4}:null);else tier(c,name,rx,ry,schritt);
  c.restore();
}
const wachsePflanze=(c,name,x,y,alt,neu,f)=>wachse(c,'pflanze',name,x,y,alt,neu,f,34);
/* Für den Zoom: die Lichtung von oben aus src/ui/planeten.js. Der Zoom endet genau bei dem Bild, das die Weltwahl als Planeten zeigt. */
const PLANET_R=59,ZOOM_ENDE=PLANET_R/SICHT;
const SATZ_WEG=3.8;                                 // Sekunden: mitten im Zoom zerfällt der Satz (gut 2 s lang), die Fläche ist frei, bevor der Planet bei 6,2 steht
const NAME_AB=7.6;                                   // Sekunden: Zoom und Rundung fertig bei 6,2, dann gut eine Sekunde Ruhe
const landschaft=()=>landschaftVon('standard');
/* ein paar Sterne um den Planeten */
function sterne(c,t,p){
  for(let i=0;i<22;i++){const x=hash(i,1,41)*W,y=hash(i,2,41)*H,dx=x-W/2,dy=y-H/2;if(dx*dx+dy*dy<76*76)continue;
    const a=p*(.35+.45*(.5+.5*Math.sin(t*1.6+i*2.3)));c.fillStyle=`rgba(255,246,214,${a})`;c.fillRect(Math.round(x),Math.round(y),i%5?1:2,i%5?1:2)}
}
const SZENEN={
  nebel:{standbild:4,bild(c,t){
    c.drawImage(boden(W),0,0);
    pflanze(c,2,'Holunder',42,86);pflanze(c,1,'Lavendel',196,104);pflanze(c,1,'Farn',30,140);
    tier(c,'Reh',206,140,aest(t));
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
  wachsen:{standbild:5,chips:['Spazieren'],bild(c,t,teile){
    c.drawImage(boden(W),0,0);
    pflanze(c,2,'Holunder',42,86);pflanze(c,1,'Lavendel',196,104);pflanze(c,1,'Farn',30,140);
    const rehX=weg(t,1.8,3.6,206,272);                // das Reh schaut sich die Baustelle an und zieht weiter
    if(rehX<268)t<1.8?tier(c,'Reh',206,140):laeufer(c,'Reh',rehX,140,t,{rechts:true});
    if(t<2.6)wachseHuette(c,null,0,(t-1)/1.2);      // erst das Fundament, dann wächst das Gerüst darauf
    else wachseHuette(c,0,1,(t-2.6)/1.6);
    for(const [ab,dauer] of [[1,1.2],[2.6,1.6]])if(t>=ab+dauer&&t<ab+dauer+1)funkeln(c,t,MITTE[0],ab>2?MITTE[1]:HY-14,ab>2?40:26,1-(t-ab-dauer));
    teile.tippe(0,(t>.7&&t<1.1)||(t>2.3&&t<2.7));
  }},
  tagnacht:{standbild:7,bild(c,t){
    const d=t<6?(1-Math.cos(t/6*6.283))/2:0;       // einmal Abend, Nacht und Morgen
    c.drawImage(boden(W),0,0);
    pflanze(c,2,'Holunder',42,86);pflanze(c,1,'Lavendel',196,104);pflanze(c,1,'Farn',30,140);
    laeufer(c,'Igel',weg(t,.6,3,-20,58),146,t,{rechts:true,geht:t>.6&&t<3});   // am Abend kommt ein Igel aus dem Wald
    wachseHuette(c,1,2,(t-2.6)/1.8);                  // wächst in der Nacht
    if(t>=4.4&&t<5.6)funkeln(c,t,MITTE[0],MITTE[1],40,1-(t-4.4)/1.2);
    nacht(c,d);
    himmelskoerper(c,d);
  }},
  antippen:{standbild:7,chips:['Lesen','Spazieren','Gitarre'],bild(c,t,teile){
    const d=klemme((t-2.4)/.8)-klemme((t-4.4)/.8);  // Abend, Nacht, Morgen
    const f=(t-2.8)/1.8,fertig=f>=.7;                 // über Nacht wird alles fertig, sanft und nicht auf einen Schlag
    c.drawImage(boden(W),0,0);
    pfad(c,glatt(klemme(f)));                         // mit der fertigen Hütte entsteht der Pfad zur Tür
    pflanze(c,2,'Holunder',42,86);
    wachsePflanze(c,'Lavendel',196,104,1,2,f+.15);wachsePflanze(c,'Farn',30,140,1,2,f);wachsePflanze(c,'Sonnenblumen',214,138,0,2,f-.1);
    wachse(c,'ding','Pilzring',196,70,null,1,f-.2,16);
    wachseHuette(c,2,3,f);
    const igelX=weg(t,4.8,6.6,58,-24);                // am Morgen läuft der Igel zurück in den Wald
    if(igelX>-20)laeufer(c,'Igel',igelX,146,t,{geht:t>4.8});
    if(fertig)huettenRauch(c,t);
    if(t>=4.6&&t<6.4)funkeln(c,t,MITTE[0],MITTE[1],44,1-(t-4.6)/1.8);
    nacht(c,d,fertig?huettenLicht():[]);
    himmelskoerper(c,d,52);
    for(let i=0;i<3;i++)teile.tippe(i,t>=.5+i*.6);
  }},
  ueberraschung:{standbild:3.4,bild(c,t,teile){
    const da=1.8,takt=t<da?-1:(t-da)%6.5;             // erst kommt das Reh aus dem Wald, dann wird es angetippt
    c.drawImage(boden(W),0,0);
    pfad(c);
    pflanze(c,2,'Holunder',42,86);pflanze(c,2,'Lavendel',196,104);pflanze(c,2,'Sonnenblumen',214,138);ding(c,'Pilzring',196,70);
    huette(c,3);huettenRauch(c,t);
    const hopp=takt>1&&takt<1.6?Math.sin((takt-1)/.6*Math.PI)*7:0;
    if(t<da)laeufer(c,'Reh',weg(t,0,da-.2,-26,52),128,t,{rechts:true,geht:t<da-.2});
    else tier(c,'Reh',52,128-hopp,takt>5.6?1:0);   // angetippt schaut es auf, erst danach äst es kurz
    pflanze(c,2,'Farn',30,140);
    if(takt>.6&&takt<1.3){const f=(takt-.6)/.7;c.strokeStyle=`rgba(255,255,255,${1-f})`;c.lineWidth=1;c.beginPath();c.ellipse(46,112,8+f*18,5+f*11,0,0,7);c.stroke()}
    teile.sage(takt>1.1&&takt<5.6,46/W,84/H,131/H,51.5/W);   // das Schild mittig unter den Beinen (38 bis 64), die Blase beim Kopf
  }},
  /* Zoom: die Kamera zieht von der Hütte zurück, man sieht die Lichtung im Wald. Kommt danach die Weltwahl,
     rundet sich das Bild zu einem kleinen Planeten (planet:true). */
  umschauen:{standbild:9,bild(c,t,teile,opt){
    const L=landschaft();
    const z=glatt(klemme((t-.8)/5.4));                // 0: wie die Szene davor, 1: die ganze Lichtung
    const s=1+(ZOOM_ENDE-1)*z;
    const kx=(WX-HX+W/2)+(LW/2-(WX-HX+W/2))*z,ky=(WY-HY+H/2)+(LH/2-(WY-HY+H/2))*z;   // Blickmitte: erst wie davor, dann die Mitte der Lichtung
    const p=opt?.planet?glatt(klemme((t-2.2)/4)):0;   // 0: Rechteck, 1: Kugel. Läuft mit dem Zoom mit (Wunsch nach v94), beide fertig bei 6,2
    const D=PLANET_R*2,w=W+(D-W)*p,h=H+(D-H)*p,rr=Math.min(w,h)/2*p;
    c.clearRect(0,0,W,H);
    if(p>0){sterne(c,t,p);lufthuelle(c,W/2,H/2,Math.min(w,h)/2,p*(.85+.15*Math.sin(t*1.3)),'standard')}
    c.save();
    c.beginPath();c.roundRect?c.roundRect(W/2-w/2,H/2-h/2,w,h,rr):c.rect(W/2-w/2,H/2-h/2,w,h);c.clip();
    c.translate(W/2,H/2);c.scale(s,s);c.translate(-kx,-ky);
    c.imageSmoothingEnabled=s<.999;
    c.drawImage(L,0,0);
    c.imageSmoothingEnabled=false;
    rauch(c,t,rauchVon('bauwerk',3,HUETTE,WX,WY,3));
    c.restore();
    if(p>0)kugel(c,W/2,H/2,Math.min(w,h)/2,p);
    teile.planet?.(p);
    if(opt?.planet&&t>=SATZ_WEG)teile.satzWeg?.();
    if(opt?.planet&&t>=NAME_AB)teile.name?.();          // kurz innehalten, dann kommt der Name der App
  }}
};

/* opt.planet: am Ende des Zooms wird die Lichtung zum Planeten (nur wenn danach die Weltwahl kommt).
   Das Bild trägt dann data-planet, damit der Rahmen verschwindet und das Onboarding den Planeten weiterfliegen lassen kann. */
export function erstelleSzene(id,opt={}){
  const sz=SZENEN[id];
  const fig=el_('figure','obbild');fig.setAttribute('aria-hidden','true');fig.dataset.szene=id;
  const cv=el_('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  fig.append(cv);

  /* Was über dem Bild liegt: angetippte Vorhaben wie unter "Heute", Schild und Sprechblase wie auf der Karte */
  let chips=[],blase=null,schild=null;
  if(sz.chips){const reihe=el_('div','obchips');
    chips=sz.chips.map(name=>{const b=el_('span','obchip');b.append(symbol(name.toLowerCase(),name,schlageVor(name)[0]),el_('span','text',name));reihe.append(b);return b});
    fig.append(reihe)}
  if(id==='ueberraschung'){schild=el_('span','obschild','Reh');blase=el_('span','obblase','Tapp. Tapp.');fig.append(schild,blase)}
  const teile={
    tippe:(i,an)=>chips[i]?.classList.toggle('an',!!an),
    sage:(an,x,yBlase,ySchild,xSchild=x)=>{for(const e of [schild,blase])e.classList.toggle('da',!!an);
      blase.style.left=`${x*100}%`;schild.style.left=`${xSchild*100}%`;
      blase.style.top=`${yBlase*100}%`;schild.style.top=`${ySchild*100}%`},
    satzWeg:()=>{if(fig.dataset.satzWeg)return;fig.dataset.satzWeg='1';fig.dispatchEvent(new CustomEvent('lichtung-satzweg',{bubbles:true}))},
    name:()=>{if(fig.dataset.name)return;fig.dataset.name='1';fig.dispatchEvent(new CustomEvent('lichtung-name',{bubbles:true}))},
    planet:p=>{const an=p>0,rund=p>=1;if(an!==(fig.dataset.planet==='1'))an?fig.dataset.planet='1':delete fig.dataset.planet;if(rund!==(fig.dataset.rund==='1'))rund?fig.dataset.rund='1':delete fig.dataset.rund}
  };
  if(opt.planet)fig.dataset.mitPlanet='1';
  const male=t=>{c.clearRect(0,0,W,H);sz.bild(c,t,teile,opt)};
  if(ruhig()){male(sz.standbild);return {el:fig}}
  const start=performance.now();
  const lauf=jetzt=>{if(!fig.isConnected&&performance.now()-start>500)return;male((jetzt-start)/1000);requestAnimationFrame(lauf)};
  male(0);requestAnimationFrame(lauf);
  return {el:fig};
}
/* Für den Flug in die Weltwahl: Mitte und Durchmesser des Planeten im Bild, als Anteil der Bildbreite und -höhe */
export const PLANET_D=PLANET_R*2;
