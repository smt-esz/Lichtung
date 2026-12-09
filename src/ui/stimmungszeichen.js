/* Zeichen für die Stimmung (Paket 20). Fünf Reihen mit je fünf Stufen (0 geht es schlecht, 4 geht es sehr gut).
   Alles als kleine SVGs auf einem 24er Raster, als Text erzeugt, damit es auch ohne DOM (Tests, Vorschau) geht.
   Klassen: scheibe (dunkle Fläche mit Rand, wie beim Mond), hell (helle Fläche), linie (heller Strich),
   zart (blasser Strich), decke (dunkle Fläche mit hellem Strich, verdeckt, was dahinter liegt).
   Die Reihe "mond" ist Zeichen für Zeichen dieselbe wie mondSvg in mond.js (seit Paket 6). */

export const ZEICHENREIHEN=['gesicht','mond','stern','sonne','welle'];

const kreis=(cx,cy,r,k)=>`<circle cx="${cx}" cy="${cy}" r="${r}" class="${k}"/>`;
const pfad=(d,k)=>`<path d="${d}" class="${k}"/>`;
const r1=x=>Math.round(x*100)/100;

/* Fünfzackiger Stern um (cx,cy) */
function sternPfad(cx,cy,R){
  const r=R*.45,p=[];
  for(let i=0;i<10;i++){const w=-Math.PI/2+i*Math.PI/5,l=i%2?r:R;p.push(`${r1(cx+l*Math.cos(w))} ${r1(cy+l*Math.sin(w))}`)}
  return `M${p.join('L')}z`;
}
/* Wolke mit flacher Unterseite, links unten bei (x,y), Breite etwa 15*s */
const wolke=(x,y,s,k='decke')=>`<path transform="translate(${x} ${y}) scale(${s})" d="M2.6 0H12.4A2.9 2.9 0 0 0 12.1-5.6A4.4 4.4 0 0 0 3.8-6.3A3.3 3.3 0 0 0 2.6 0z" class="${k}"/>`;
/* Funkeln: kleines Kreuz */
const funke=(x,y,l)=>pfad(`M${x} ${y-l}V${y+l}M${x-l} ${y}H${x+l}`,'linie');
/* Strahlen um eine Sonne */
function strahlen(cx,cy,r1_,r2,von=0,bis=360,n=8){
  const t=[];
  for(let i=0;i<n;i++){const g=von+(bis-von)*i/(n-(bis-von===360?0:1)),w=g*Math.PI/180;
    t.push(`M${r1(cx+r1_*Math.cos(w))} ${r1(cy+r1_*Math.sin(w))}L${r1(cx+r2*Math.cos(w))} ${r1(cy+r2*Math.sin(w))}`)}
  return pfad(t.join(''),'linie');
}
const welle=(y,a,k='linie',x0=3,x1=21)=>{let d=`M${x0} ${y}`;for(let x=x0;x<x1;x+=4.5)d+=`q1.125 ${-a} 2.25 0t2.25 0`;return pfad(d,k)};

function mond(f){
  let s=kreis(12,12,10,'scheibe');
  if(f>0){
    if(f>=1)s+=pfad('M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20z','hell');
    else{const rx=10*Math.abs(1-2*f),sweep=f<.5?0:1;s+=pfad(`M12 2A10 10 0 0 1 12 22A${rx} 10 0 0 ${sweep} 12 2z`,'hell')}
  }
  return s;
}
const MONDPHASE=[0,.25,.5,.75,1];

const augen=kreis(8.6,10,1,'hell')+kreis(15.4,10,1,'hell');
const INHALT={
  gesicht:[
    kreis(12,12,10,'scheibe')+augen+pfad('M7.8 17.2Q12 13 16.2 17.2','linie'),
    kreis(12,12,10,'scheibe')+augen+pfad('M8.4 16.4Q12 14.6 15.6 15.6','linie'),
    kreis(12,12,10,'scheibe')+augen+pfad('M8.4 15.6H15.6','linie'),
    kreis(12,12,10,'scheibe')+augen+pfad('M7.8 14.4Q12 18.4 16.2 14.4','linie'),
    kreis(12,12,10,'scheibe')+pfad('M7 10.6Q8.6 8.2 10.2 10.6M13.8 10.6Q15.4 8.2 17 10.6','linie')+pfad('M7.8 13.6H16.2Q15.6 17.8 12 17.8Q8.4 17.8 7.8 13.6z','linie')
  ],
  mond:MONDPHASE.map(mond),
  stern:[
    pfad(sternPfad(15,8,5),'zart')+wolke(2,20,1.25),
    pfad(sternPfad(13.5,9.5,7),'linie')+wolke(-1,21.5,1),
    pfad(sternPfad(12,12.5,6),'linie')+kreis(12,12.5,9.6,'zart'),
    pfad(sternPfad(12,13,7.4),'hell')+funke(3.8,4.6,1.7)+funke(20.2,5.2,1.3)+funke(20,19.4,1.5),
    pfad(sternPfad(12,12.4,5.6),'hell')+strahlen(12,12.4,8.2,11.2,-72,288,10)
  ],
  sonne:[
    wolke(1.5,14.5,1.3)+pfad('M7 17.6l-1 2.4M11 17.6l-1 3.4M15 17.6l-1 2.4','zart'),
    wolke(6.5,11,1,'zart')+wolke(1.5,18.5,1.15),
    kreis(15,8.6,4.2,'hell')+strahlen(15,8.6,6,7.8,-150,30,5)+wolke(1,19.6,1.15),
    pfad('M2.5 16H21.5','linie')+pfad('M6.5 16A5.5 5.5 0 0 1 17.5 16z','hell')+strahlen(12,16,7.6,9.8,180,360,5),
    kreis(12,12,5,'hell')+strahlen(12,12,7.4,10.4)
  ],
  welle:[
    pfad('M2.5 20C6 20 5.6 8.4 11.6 7C16 6 19 8.6 18.2 11.8C16.6 10.2 13.6 10.6 13.4 13.4C13.2 16.6 16.4 18.6 21.5 18.4','linie')+pfad('M2.5 21.5H21.5','zart'),
    wolke(4,10,1,'zart')+welle(15.5,2.4)+welle(19.5,2.4,'zart'),
    pfad('M12 4V15.4M12 5.2L17.4 13.4H12M11 7L7.2 13.4H11','linie')+pfad('M6.6 15.6H17.4L15.8 18.2H8.2z','hell')+pfad('M2.5 20.6H21.5','zart'),
    welle(14,1.2)+welle(18,1.2,'zart')+funke(8,8,1.6)+funke(16,6.4,1.2),
    kreis(12,8,4.2,'hell')+strahlen(12,8,6,7.8,200,340,5)+pfad('M2.5 15H21.5','linie')+pfad('M8 18.4H16M10 21H14','zart')
  ]
};

/* SVG als Text. stufe 0 bis 4. Unbekannte Reihe: Mond. */
export function zeichenMarkup(reihe,stufe){
  const inhalt=(INHALT[reihe]??INHALT.mond)[stufe]??'';
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="mond" data-reihe="${INHALT[reihe]?reihe:'mond'}">${inhalt}</svg>`;
}

/* Als DOM-Knoten */
export function zeichenSvg(reihe,stufe){
  const t=document.createElement('template');t.innerHTML=zeichenMarkup(reihe,stufe);
  return t.content.firstElementChild;
}
