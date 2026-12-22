/* Postkarte (Idee vom 10. Dezember, gebaut mit v158): der Ausschnitt der Karte, der gerade zu sehen ist, mit hellem Rand und Datum als Bild.
   Das Bild entsteht im Gerät und verlässt es nur, wenn man es selbst teilt. Es steht nichts darauf als das Datum, keine Einträge. */
import {gibBildHeraus} from '../data/teilen.js';
import {schriftDa} from './schrift.js';

const BREIT=1200,RAND=52,FUSS=132,PAPIER='#f6f0e2',TINTE='#3c4438';
/* Ausschnitt im Seitenverhältnis 4 zu 5 aus der Mitte (etwas über der Mitte, unten liegen die Knöpfe). Reine Rechnung. */
export function ausschnitt(W,H){
  const b=Math.min(W,Math.floor(H*.8)),h=Math.min(H,Math.round(b*1.25));
  return {x:Math.floor((W-b)/2),y:Math.max(0,Math.min(H-h,Math.round((H-h)*.42))),b,h};
}
export function malePostkarte(quelle,text){
  const a=ausschnitt(quelle.width,quelle.height),innen=BREIT-2*RAND,k=Math.max(1,Math.round(innen/a.b)),b=a.b*k,h=a.h*k;   // ganze Vielfache, damit die Pixel scharf bleiben
  const cv=document.createElement('canvas');cv.width=b+2*RAND;cv.height=h+RAND+FUSS;
  const c=cv.getContext('2d');c.fillStyle=PAPIER;c.fillRect(0,0,cv.width,cv.height);
  c.imageSmoothingEnabled=false;c.drawImage(quelle,a.x,a.y,a.b,a.h,RAND,RAND,b,h);
  c.strokeStyle='rgba(60,68,56,.35)';c.lineWidth=2;c.strokeRect(RAND-1,RAND-1,b+2,h+2);
  c.fillStyle=TINTE;c.textAlign='center';c.textBaseline='middle';
  let g=60;do{c.font=`600 ${g}px "Cormorant Garamond", Georgia, serif`;g-=2}while(g>24&&c.measureText(text).width>b*.94);
  c.fillText(text,cv.width/2,RAND+h+FUSS/2-4);
  return cv;
}
const alsBlob=cv=>new Promise((ok,nein)=>cv.toBlob(b=>b?ok(b):nein(new Error('Das Bild ließ sich nicht erzeugen')),'image/png'));

/* Fenster mit Vorschau. Das Bild ist fertig, bevor man auf Sichern tippt: Teilen geht auf dem iPhone nur direkt nach einer Berührung. */
export async function oeffnePostkarte(quelle,text,name){
  const vorher=document.activeElement;
  /* Die Fläche der Karte ändert sich weiter, darum gleich eine Kopie */
  const kopie=document.createElement('canvas');kopie.width=quelle.width;kopie.height=quelle.height;kopie.getContext('2d').drawImage(quelle,0,0);
  await schriftDa();
  const blob=await alsBlob(malePostkarte(kopie,text)),url=URL.createObjectURL(blob);
  const f=document.createElement('div');f.className='postkarte';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label','Postkarte');
  f.innerHTML='<div class="pkinnen"><img alt=""><p class="pkstatus" role="status"></p><div class="pkknoepfe"><button type="button" class="leise" data-zu>Zurück zur Karte</button><button type="button" class="primary" data-sichern>Sichern oder teilen</button></div></div>';
  const bild=f.querySelector('img');bild.alt=`Postkarte mit deiner Karte, ${text}`;bild.src=url;
  const zu=()=>{document.removeEventListener('keydown',taste,true);f.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);vorher?.focus?.({preventScroll:true})};
  const knoepfe=[...f.querySelectorAll('button')];
  const taste=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zu()}
    else if(e.key==='Tab'){const i=knoepfe.indexOf(document.activeElement),n=(i+(e.shiftKey?-1:1)+knoepfe.length)%knoepfe.length;e.preventDefault();knoepfe[n].focus()}};
  document.addEventListener('keydown',taste,true);
  f.addEventListener('click',e=>{if(e.target===f||e.target.closest('[data-zu]'))zu()});
  f.querySelector('[data-sichern]').addEventListener('click',async()=>{
    const s=f.querySelector('.pkstatus');
    try{const wie=await gibBildHeraus(blob,name);s.textContent=wie==='heruntergeladen'?'Das Bild liegt bei deinen Downloads.':''}
    catch(e){console.warn('Postkarte:',e.message);s.textContent='Das hat gerade nicht geklappt. Versuch es noch einmal.'}
  });
  document.body.append(f);f.querySelector('[data-sichern]').focus({preventScroll:true});
  return f;
}
