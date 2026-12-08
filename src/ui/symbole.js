/* Kleine Symbole für Aktivitäten. Die Zeichnungen stammen aus der mitgelieferten Bibliothek (bibliothek.js, Phosphor Icons, Weight "light",
   gefüllte Umrisse auf 256 x 256, Farbe folgt der Schrift). Für Aktivitäten ohne Symbol steht der Anfangsbuchstabe in einem Ring. */
import {PFADE} from './bibliothek.js';
import {ALIASE} from './symbolliste.js';
const NS='http://www.w3.org/2000/svg';

/* Der Schlüssel, unter dem ein Symbol wirklich liegt (alte Schlüssel zeigen über ALIASE auf ihr Symbol), oder null */
export const loeseSchluessel=k=>{
  if(typeof k!=='string')return null;
  const s=Object.hasOwn(ALIASE,k)?ALIASE[k]:k;
  return Object.hasOwn(PFADE,s)?s:null;
};
export const HAT_SYMBOL=k=>loeseSchluessel(k)!=null;
/* Reservierter Schlüssel für "Kein Symbol": die Aktivität zeigt bewusst den Anfangsbuchstaben, auch wenn ihre id ein Symbol hätte */
export const KEIN_SYMBOL='keins';

/* Welches Symbol zeigt diese Aktivität gerade (Schlüssel) oder null, wenn der Anfangsbuchstabe steht */
export const symbolVon=a=>a?.symbol===KEIN_SYMBOL?null:loeseSchluessel(a?.symbol)||loeseSchluessel(a?.id);

/* Gezeichnet wird nach Schlüssel (Feld `symbol` der Aktivität), sonst nach id. So bleibt das Symbol, auch wenn der Name sich ändert.
   Ein unbekannter Schlüssel (etwa aus einer Zieldatei) fällt auf die id zurück und dann auf den Anfangsbuchstaben, ohne Fehler. */
export function symbol(id,name='',schluessel=null){
  const s=document.createElementNS(NS,'svg');
  s.setAttribute('aria-hidden','true');s.classList.add('symbol');
  const k=loeseSchluessel(schluessel)||(schluessel===KEIN_SYMBOL?null:loeseSchluessel(id));
  if(k){
    const z=PFADE[k];
    s.setAttribute('viewBox','0 0 256 256');s.setAttribute('fill','currentColor');s.dataset.symbol=k;
    s.innerHTML=z.startsWith('<')?z:`<path d="${z}"/>`;
    return s;
  }
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.6');
  const buchstabe=([...String(name||id||'').trim()][0]||'?').toLocaleUpperCase('de-DE');
  s.classList.add('ersatz');
  s.innerHTML='<circle cx="12" cy="12" r="9"/>';
  const t=document.createElementNS(NS,'text');
  t.setAttribute('x',12);t.setAttribute('y',16.4);t.setAttribute('text-anchor','middle');
  t.setAttribute('font-size','11.5');t.setAttribute('font-weight','600');t.setAttribute('font-family','Figtree,system-ui,sans-serif');
  t.setAttribute('fill','currentColor');t.setAttribute('stroke','none');
  t.textContent=buchstabe;s.append(t);
  return s;
}
