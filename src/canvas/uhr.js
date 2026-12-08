/* Uhr für Licht und Jahreszeit (Paket 9). Normal ist das die Gerätezeit.
   Nur die Werkstatt stellt sie um (festes Datum, eigene Uhrzeit, Zeitraffer) und den Breitengrad zum Ausprobieren.
   Die Einträge und die Tagesgrenze benutzen diese Uhr nicht, nur das Licht der Landschaft. */
import {BREITENGRAD} from './sonne.js';

let fest=null,raffer=0,start=0,breite=BREITENGRAD;
const hoerer=new Set();
const melde=()=>{for(const f of hoerer)f()};

export function jetzt(){
  if(fest==null)return new Date();
  return new Date(fest+(raffer?(performance.now()-start)*raffer:0));
}
/* datum: Date oder null (Gerätezeit). tempo: Faktor für den Zeitraffer, 0 steht. */
export function stelleUhr(datum,tempo=0){fest=datum==null?null:+datum;raffer=tempo;start=performance.now();melde()}
export const uhrGestellt=()=>fest!=null;
export const zeitraffer=()=>raffer;
export const breitengrad=()=>breite;
export function setzeBreitengrad(b){breite=b;melde()}
export function beiAenderung(f){hoerer.add(f);return ()=>hoerer.delete(f)}
