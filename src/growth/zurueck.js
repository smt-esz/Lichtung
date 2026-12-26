/* Zurückspulen (Idee vom 10. Dezember, gebaut mit v158). Reine Rechnung: welche Tage der Regler kennt und welche davon das Abspielen zeigt.
   Die Welt eines Tages ist berechneWelt(stand, tag): sie zählt nur, was vor diesem Tag eingetragen wurde. */
import {tagPlus} from './tag.js';
import {tageZwischen} from './drumherum.js';

/* Der erste Tag mit einem Eintrag vor heute (dort ist die Lichtung noch leer) und wie viele Tage es bis heute sind. null ohne Einträge */
export function spanneVon(stand,heute){
  const tage=Object.keys(stand?.eintraege??{}).filter(k=>k<heute).sort();
  return tage.length?{von:tage[0],bis:heute,tage:tageZwischen(tage[0],heute)}:null;
}
export const tagBei=(sp,i)=>tagPlus(sp.von,Math.max(0,Math.min(sp.tage,Math.round(i))));
/* Abspielen: höchstens so viele Bilder, gleichmäßig über die Zeit, immer mit dem ersten und dem letzten Tag */
export const BILDER=48;   // seit v164, vorher 40
/* So lange dauert der Übergang von einem Bild zum nächsten in ms: die ganze Fahrt etwa eine halbe Minute, kurze Welten kürzer */
export const uebergang=n=>Math.max(650,Math.min(1100,Math.round(30000/Math.max(1,n))));
export function schritte(sp,ab=0,bilder=BILDER){
  const rest=sp.tage-ab,n=Math.max(1,Math.min(rest,Math.ceil(bilder*rest/Math.max(1,sp.tage))));
  if(rest<=0)return [];
  return Array.from({length:n},(_,i)=>ab+Math.round(rest*(i+1)/n));
}
