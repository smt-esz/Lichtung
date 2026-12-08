/* Tagesgrenze: Ein Tag in Lichtung beginnt um 4 Uhr morgens, nicht um Mitternacht.
   Wer um 0:30 noch einträgt, meint meist den Vortag. Das Ergebnis der Nacht ist ab 4 Uhr zu sehen. */
import {tagesSchluessel} from '../data/modell.js';

export const TAGESGRENZE_STUNDE=4;

/* Der Tag, der gerade gilt. Rechnet im lokalen Kalender, damit Sommer- und Winterzeit nichts verschieben. */
export function logischerTag(jetzt=new Date(),grenze=TAGESGRENZE_STUNDE){
  const d=new Date(jetzt.getFullYear(),jetzt.getMonth(),jetzt.getDate(),jetzt.getHours()-grenze,jetzt.getMinutes());
  return tagesSchluessel(d);
}

const alsDatum=k=>{const [j,m,t]=k.split('-').map(Number);return new Date(j,m-1,t,12)};
export const naechsterTag=k=>{const d=alsDatum(k);d.setDate(d.getDate()+1);return tagesSchluessel(d)};
export const tagPlus=(k,n)=>{const d=alsDatum(k);d.setDate(d.getDate()+n);return tagesSchluessel(d)};
