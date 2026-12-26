/* Postkarte (Idee vom 10. Dezember, gebaut mit v158): der Ausschnitt der Karte, der gerade zu sehen ist, mit hellem Rand und Datum als Bild.
   Seit v163 auf Wunsch auch das ganze Gebiet (karte.ganzesBild).
   Das Bild entsteht im Gerät und verlässt es nur, wenn man es selbst teilt. Es steht nichts darauf als das Datum, keine Einträge. */
import {gibBildHeraus} from '../data/teilen.js';
import {schriftDa} from './schrift.js';

const BREIT=1200,RAND=52,FUSS=132,PAPIER='#f6f0e2',TINTE='#3c4438';
/* Ausschnitt im Seitenverhältnis 4 zu 5 aus der Mitte (etwas über der Mitte, unten liegen die Knöpfe). Reine Rechnung. */
export function ausschnitt(W,H){
  const b=Math.min(W,Math.floor(H*.8)),h=Math.min(H,Math.round(b*1.25));
  return {x:Math.floor((W-b)/2),y:Math.max(0,Math.min(H-h,Math.round((H-h)*.42))),b,h};
}
export function malePostkarte(quelle,text,ganz=false){
  const a=ganz?{x:0,y:0,b:quelle.width,h:quelle.height}:ausschnitt(quelle.width,quelle.height),innen=BREIT-2*RAND,k=Math.max(1,Math.round(innen/a.b)),b=a.b*k,h=a.h*k;   // ganze Vielfache, damit die Pixel scharf bleiben
  const f=ganz?Math.max(1,Math.min(b,h)/innen):1,rand=Math.round(RAND*f),fuss=Math.round(FUSS*f);   // großes Bild, breiterer Rand
  const cv=document.createElement('canvas');cv.width=b+2*rand;cv.height=h+rand+fuss;
  const c=cv.getContext('2d');c.fillStyle=PAPIER;c.fillRect(0,0,cv.width,cv.height);
  c.imageSmoothingEnabled=false;c.drawImage(quelle,a.x,a.y,a.b,a.h,rand,rand,b,h);
  c.strokeStyle='rgba(60,68,56,.35)';c.lineWidth=2;c.strokeRect(rand-1,rand-1,b+2,h+2);
  c.fillStyle=TINTE;c.textAlign='center';c.textBaseline='middle';
  let g=Math.round(60*f);do{c.font=`600 ${g}px "Cormorant Garamond", Georgia, serif`;g-=2}while(g>24&&c.measureText(text).width>b*.94);
  c.fillText(text,cv.width/2,rand+h+fuss/2-4*f);
  return cv;
}
const alsBlob=cv=>new Promise((ok,nein)=>cv.toBlob(b=>b?ok(b):nein(new Error('Das Bild ließ sich nicht erzeugen')),'image/png'));

/* Fenster mit Vorschau. Das Bild ist fertig, bevor man auf Sichern tippt: Teilen geht auf dem iPhone nur direkt nach einer Berührung. */
export async function oeffnePostkarte(quelle,text,name,ganzesBild=null){
  const vorher=document.activeElement;
  /* Die Fläche der Karte ändert sich weiter, darum gleich eine Kopie */
  const kopie=document.createElement('canvas');kopie.width=quelle.width;kopie.height=quelle.height;kopie.getContext('2d').drawImage(quelle,0,0);
  await schriftDa();
  const mache=async(q,ganz)=>{const blob=await alsBlob(malePostkarte(q,text,ganz));return {blob,url:URL.createObjectURL(blob),name:ganz?name.replace(/(\.\w+)$/,'-ganz$1'):name}};
  const karten={ausschnitt:await mache(kopie,false)};let jetzt=karten.ausschnitt;
  const f=document.createElement('div');f.className='postkarte';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label','Postkarte');
  f.innerHTML='<div class="pkinnen"><div class="pkwahl" role="group" aria-label="Was auf die Postkarte kommt"><button type="button" data-bild="ausschnitt" aria-pressed="true">Ausschnitt</button><button type="button" data-bild="ganz" aria-pressed="false">Ganzes Gebiet</button></div><img alt=""><p class="pkstatus" role="status"></p><div class="pkknoepfe"><button type="button" class="leise" data-zu>Zurück zur Karte</button><button type="button" class="primary" data-sichern>Sichern oder teilen</button></div></div>';
  const bild=f.querySelector('img');bild.alt=`Postkarte mit deiner Karte, ${text}`;bild.src=jetzt.url;f.querySelector('.pkwahl').hidden=!ganzesBild;
  const zu=()=>{document.removeEventListener('keydown',taste,true);f.remove();setTimeout(()=>{for(const k of Object.values(karten))URL.revokeObjectURL(k.url)},1000);vorher?.focus?.({preventScroll:true})};
  const knoepfe=[...f.querySelectorAll('button')];
  const taste=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zu()}
    else if(e.key==='Tab'){const i=knoepfe.indexOf(document.activeElement),n=(i+(e.shiftKey?-1:1)+knoepfe.length)%knoepfe.length;e.preventDefault();knoepfe[n].focus()}};
  document.addEventListener('keydown',taste,true);
  f.addEventListener('click',e=>{if(e.target===f||e.target.closest('[data-zu]'))zu()});
  const s=f.querySelector('.pkstatus'),sichern=f.querySelector('[data-sichern]');
  let wahl='ausschnitt';
  f.querySelector('.pkwahl').addEventListener('click',async e=>{
    const w=e.target.closest('[data-bild]')?.dataset.bild;if(!w||w===wahl)return;wahl=w;s.textContent='';
    const zeigeWahl=()=>f.querySelectorAll('[data-bild]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bild===wahl)));zeigeWahl();
    if(!karten[w]){
      bild.classList.add('wartet');sichern.disabled=true;s.textContent='Einen Moment, die ganze Karte wird gemalt.';
      await new Promise(r=>setTimeout(r,60));   // erst den Hinweis zeigen, das Malen hält alles kurz an
      try{const q=ganzesBild();if(!q)throw new Error('Keine Karte');karten[w]=await mache(q,true);q.width=q.height=0;s.textContent='';
        if(!f.isConnected){URL.revokeObjectURL(karten[w].url);return}}
      catch(x){console.warn('Postkarte:',x.message);wahl='ausschnitt';zeigeWahl();s.textContent='Das ganze Gebiet ließ sich gerade nicht malen.'}
      bild.classList.remove('wartet');sichern.disabled=false;
    }
    jetzt=karten[wahl];bild.src=jetzt.url;bild.alt=`Postkarte mit ${wahl==='ganz'?'deinem ganzen Gebiet':'deiner Karte'}, ${text}`;
  });
  sichern.addEventListener('click',async()=>{
    try{const wie=await gibBildHeraus(jetzt.blob,jetzt.name);s.textContent=wie==='heruntergeladen'?'Das Bild liegt bei deinen Downloads.':''}
    catch(e){console.warn('Postkarte:',e.message);s.textContent='Das hat gerade nicht geklappt. Versuch es noch einmal.'}
  });
  document.body.append(f);sichern.focus({preventScroll:true});
  return f;
}
