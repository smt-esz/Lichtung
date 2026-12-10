/* Tageszeit und Jahreszeit (Paket 9). Reine Funktionen ohne DOM.

   Tageszeit: fließend aus dem Sonnenstand (sonne.js), nicht mehr in vier Stufen. Die Lichtebene bekommt einen
   Zustand mit denselben Feldern wie die alten Stufen in licht.js (toenung, lichter, fly, glitzern, tau, vogel, nebel, nebelK)
   und dazu Schatten, Mond, Sterne und die Jahreszeit.

   Jahreszeit: folgt dem Kalender, meteorologische Grenzen (1. März, 1. Juni, 1. September, 1. Dezember)
   mit je zwei Wochen Übergang um die Grenze herum. Sie ist nur Anzeige und gehört nicht zur Welt. */
import {sonnenstand,mondphase,mondHelligkeit,BREITENGRAD} from './sonne.js';
import {hash} from './rauschen.js';

const klemme=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const glatt=(a,b,x)=>{const t=klemme((x-a)/(b-a));return t*t*(3-2*t)};
const misch=(a,b,t)=>a+(b-a)*t;

/* Tag im Jahr mit Bruchteil, 0 am 1. Januar um Mitternacht (Ortszeit) */
export function jahrestag(datum){
  const a=new Date(datum.getFullYear(),0,1);
  return (datum-a)/864e5;
}
const schaltjahr=j=>(j%4===0&&j%100!==0)||j%400===0;

/* Gewichte der vier Jahreszeiten (Summe 1), dazu fallende Blätter, Schnee, Schneefall, Glühwürmchen */
export const JAHRESZEITEN=['winter','fruehling','sommer','herbst'];
const UEBERGANG=14;
export function jahreszeit(datum){
  const d=jahrestag(datum),s=schaltjahr(datum.getFullYear())?1:0;
  const grenzen=[59+s,151+s,243+s,334+s];   // 1. März, 1. Juni, 1. September, 1. Dezember
  let p=0;for(const g of grenzen)p+=glatt(g-UEBERGANG/2,g+UEBERGANG/2,d);
  const i=Math.floor(p),f=p-i,w={winter:0,fruehling:0,sommer:0,herbst:0};
  w[JAHRESZEITEN[i%4]]+=1-f;if(f>0)w[JAHRESZEITEN[(i+1)%4]]+=f;
  const natur=naturVon(d-s*(d>=59?1:0));
  /* Blätter fallen, während die Bäume kahl werden: Mitte Oktober bis Ende November */
  const laub=natur.fallend;
  /* Schnee liegt im Winter. Es schneit an manchen Wintertagen, und auch dann nicht durchgehend. */
  const tag=Math.floor(datum.getFullYear()*400+d),stunde=datum.getHours()+datum.getMinutes()/60;
  const schneetag=hash(tag,datum.getFullYear(),77)<.45?1:0;
  const schneefall=w.winter*schneetag*glatt(.15,.55,.5+.5*Math.sin(stunde*.7+tag));
  return {...w,laub,schnee:schneemenge(d,s),schneefall,gluehwuermchen:w.sommer,natur};
}

/* Schneemenge 0 bis 1: wächst langsam über den Winter. Erste Flecken Ende November, am meisten von Ende Januar
   bis Mitte Februar, bis Anfang März getaut. d: Tag im Jahr, s: 1 im Schaltjahr. */
/* Wie weit die Natur ist, jeder Wert 0 bis 1, langsam über Wochen (d: Tag im Jahr ohne Schalttag, 0 am 1. Januar).
   frisch: junges, helles Grün im Frühling. bluete: Blüten, am meisten Ende April. trocken: Wiese im Spätsommer.
   herbst: Laub verfärbt sich, am buntesten um den 20. Oktober. kahl: Bäume verlieren das Laub (Ende Oktober bis Anfang
   Dezember), im Frühling treiben sie wieder aus. matt: Wiese ruht im Winter. fallend: wie viele Blätter gerade fallen. */
export function naturVon(d){
  const herbstlich=d>=200;
  return {
    frisch:glatt(70,110,d)*(1-glatt(150,185,d)),
    bluete:glatt(74,115,d)*(1-glatt(130,156,d)),
    trocken:glatt(200,237,d)*(1-glatt(255,285,d)),
    herbst:herbstlich?glatt(246,293,d):0,
    kahl:herbstlich?glatt(292,336,d):1-glatt(70,135,d),
    matt:herbstlich?glatt(298,342,d):1-glatt(55,105,d),
    fallend:herbstlich?glatt(283,303,d)*(1-glatt(322,338,d)):0
  };
}

export function schneemenge(d,s=0){
  const t=d>=300?d-(334+s):d+31;         // Tage seit dem 1. Dezember (Ende November negativ)
  if(t<-6)return 0;
  if(t<56)return ((t+6)/62)**1.3;        // 25. November bis 26. Januar: wächst Woche für Woche
  if(t<76)return 1;                      // bis Mitte Februar: am meisten
  return 1-glatt(76,98,t);               // taut bis Anfang März
}

/* Stützstellen nach Sonnenhöhe (Grad). Vormittag und Abend haben eigene Farben. */
const H=[-18,-9,-3,2,8,20];
const STUETZEN={
  morgen:{toenung:[[40,55,140,.42],[70,70,150,.36],[200,130,150,.24],[255,170,130,.16],[255,210,160,.09],[255,238,190,.05]],
    nebel:[[125,120,195],[150,135,200],[215,190,205],[225,205,215],[205,210,200],[190,205,185]],nebelK:[1.1,1.1,1.3,1.3,.9,.5]},
  abend:{toenung:[[40,55,140,.42],[80,65,150,.36],[230,110,90,.26],[255,135,60,.2],[255,185,110,.11],[255,238,190,.05]],
    nebel:[[125,120,195],[160,135,195],[210,160,175],[215,170,170],[200,195,180],[190,205,185]],nebelK:[1.1,1.05,1,1,.8,.5]},
  lichter:[1,.95,.7,.35,.05,0],
  glitzern:[.4,.45,.6,.9,1,1]
};
function stuetze(liste,h){
  if(h<=H[0])return liste[0];if(h>=H.at(-1))return liste.at(-1);
  let i=0;while(h>H[i+1])i++;
  const t=(h-H[i])/(H[i+1]-H[i]),a=liste[i],b=liste[i+1];
  return Array.isArray(a)?a.map((v,k)=>misch(v,b[k],t)):misch(a,b,t);
}

/* Seit Paket 21c: Sonne und Himmel getrennt, wie im Stiltest Lagerfeuer. Sonnenlicht warm (am Abend orange), Himmelslicht blaugrün.
   Ergebnis sind Faktoren, mit denen die fertig gemalte Karte multipliziert wird (Mittag ist 1). offen: freies Land,
   deck: unter Kronen und am Waldrand (abends fast schwarzgrün), lampen: wie stark Feuer, Fenster und Laternen leuchten,
   glut: wie stark Lava, Pilze und Kristalle selbst leuchten. */
const HL=[-18,-9,-3,2,7,14];
const LICHT={
  sonne:[0,0,0,.3,.6,.74],
  himmel:[.17,.18,.22,.28,.34,.4],
  farbeAbend:[[1,1,1],[1,1,1],[1,1,1],[1.3,.72,.42],[1.18,.92,.66],[1.07,1,.84]],
  farbeMorgen:[[1,1,1],[1,1,1],[1,1,1],[1.25,.82,.58],[1.12,.96,.74],[1.07,1,.84]],
  himmelFarbe:[[.36,.47,.86],[.38,.48,.84],[.46,.48,.78],[.44,.58,.82],[.56,.76,.9],[.66,.84,.92]]
};
const MITTAG=[1.07*.74+.66*.4,.74+.84*.4,.84*.74+.92*.4];
const NACHTGRUND=[.16,.19,.27],DECKTON=[.3,.46,.34];
function stuetzeL(liste,h){
  if(h<=HL[0])return liste[0];if(h>=HL.at(-1))return liste.at(-1);
  let i=0;while(h>HL[i+1])i++;
  const t=(h-HL[i])/(HL[i+1]-HL[i]),a=liste[i],b=liste[i+1];
  return Array.isArray(a)?a.map((v,k)=>misch(v,b[k],t)):misch(a,b,t);
}
export function lichtFarben(h,vormittag=false,mondHell=0){
  const sonne=stuetzeL(LICHT.sonne,h),himmel=stuetzeL(LICHT.himmel,h);
  const sf=stuetzeL(vormittag?LICHT.farbeMorgen:LICHT.farbeAbend,h),hf=stuetzeL(LICHT.himmelFarbe,h);
  const nacht=1-glatt(-2,4,h),mond=(1-glatt(-12,-4,h))*mondHell;
  const offen=[0,1,2].map(i=>Math.min(1,(sf[i]*sonne+hf[i]*himmel)/MITTAG[i]+NACHTGRUND[i]*nacht+[.08,.09,.12][i]*mond));
  const tief=1-sonne/.74;                       // 0 am Mittag, 1 ohne Sonne
  const dk=.08+.72*tief;                        // wie stark Deckung dunkelt
  const deck=offen.map((v,i)=>v*(1-dk*(1-DECKTON[i])));
  return {offen,deck,lampen:stuetzeL([1,.95,.75,.35,.06,0],h),glut:.15+.85*tief,sonne,himmel};
}

/* Zustand des Lichts zu einem Zeitpunkt. Wird von der Karte (licht.js) und dem Zeichen im Datum benutzt. */
export function lichtZustand(datum,breite=BREITENGRAD){
  const sonne=sonnenstand(datum,breite),h=sonne.hoehe,vormittag=sonne.stundenwinkel<0;
  const seite=STUETZEN[vormittag?'morgen':'abend'];
  const jz=jahreszeit(datum),phase=mondphase(datum),hell=mondHelligkeit(phase);
  const nacht=1-glatt(-12,-4,h);                 // 1 bei voller Nacht
  const dunkel=1-glatt(-3,3,h);                  // dunkel genug für Glühwürmchen und Fenster
  let toenung=stuetze(seite.toenung,h);
  /* Mondlicht: bei Vollmond etwas heller und silbriger, bei Neumond dunkler */
  if(nacht>0){const k=nacht*(hell-.4);toenung=[misch(toenung[0],70,nacht*hell*.5),misch(toenung[1],88,nacht*hell*.5),misch(toenung[2],155,nacht*hell*.3),klemme(toenung[3]-k*.1,.2,.5)]}
  /* Schatten am Tag: Richtung weg von der Sonne, Länge aus der Höhe, kurz nach Aufgang noch blass */
  const az=sonne.richtung*Math.PI/180,laenge=Math.min(2.6,1/Math.tan(Math.max(h,6)*Math.PI/180));
  const schatten={dx:-Math.sin(az),dy:Math.cos(az),laenge,alpha:.3*glatt(.5,10,h)};
  return {
    toenung,
    lichter:stuetze(STUETZEN.lichter,h),
    glitzern:stuetze(STUETZEN.glitzern,h),
    nebel:stuetze(seite.nebel,h),
    nebelK:stuetze(seite.nebelK,h),
    vogel:glatt(2,8,h),
    tau:vormittag?(1-glatt(8,14,h))*glatt(-4,0,h):0,
    fly:jz.gluehwuermchen*dunkel,
    sterne:nacht*(1-hell*.5),
    mond:{phase,hell:hell*nacht},
    schatten,
    licht:lichtFarben(h,vormittag,hell),
    zeichen:h>=10?'tag':h<-6?'nacht':vormittag?'morgen':'abend',
    sonne,jahreszeit:jz
  };
}

/* Grobe Einteilung für das Zeichen im Datum (wie bisher: morgen, tag, abend, nacht) */
export function tageszeitJetzt(datum=new Date(),breite=BREITENGRAD){return lichtZustand(datum,breite).zeichen}
