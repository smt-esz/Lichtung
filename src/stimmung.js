/* Stimmungs-Set (Paket 20). Zeichen und Wörter für die fünf Stufen der Stimmung (0 geht es schlecht, 4 geht es sehr gut),
   getrennt wählbar: fünf Zeichenreihen (src/ui/stimmungszeichen.js) und fünf Wortreihen, eine klassische und eine pro Welt.
   Die Wahl steht als freiwilliges Feld stimmungsSet {zeichen, woerter} im Stand und kommt mit in die Sicherung.
   Fehlt es, gilt das Set der Welt, in der man wohnt (so bleibt alles wie vor Paket 20). In den Einträgen bleibt die Stufe eine Zahl. */
import {WELTEN,weltInfo,aktiveWelt} from './welten.js';
import {ZEICHENREIHEN} from './ui/stimmungszeichen.js';

/* Welche Zeichenreihe zu welcher Welt gehört */
export const ZEICHEN_DER_WELT=Object.freeze({standard:'mond',fantasy:'stern',urzeit:'sonne',meer:'welle'});

/* Auswahl in fester Reihenfolge: zuerst klassisch, dann die Welten */
export const SETS=Object.freeze([
  {id:'klassisch',name:'Klassisch',zeichen:'gesicht',woerter:['mies','naja','okay','gut','super']},
  ...WELTEN.map(w=>({id:w.id,name:w.name,zeichen:ZEICHEN_DER_WELT[w.id]??'mond',woerter:w.stimmung}))
]);
const setVon=id=>SETS.find(s=>s.id===id);

/* Vorschlag für eine Welt: ihre Zeichen und ihre Wörter */
export const vorschlagFuer=welt=>{const w=weltInfo(welt).id;return {zeichen:ZEICHEN_DER_WELT[w]??'mond',woerter:w}};
export const gleichesSet=(a,b)=>!!a&&!!b&&a.zeichen===b.zeichen&&a.woerter===b.woerter;

/* Prüft das Feld aus Stand oder Sicherung. Unbekanntes fällt still weg (null), dann gilt die Welt. */
export function pruefeStimmungsSet(s){
  if(!s||typeof s!=='object'||Array.isArray(s))return null;
  if(!ZEICHENREIHEN.includes(s.zeichen)||!setVon(s.woerter))return null;
  return {zeichen:s.zeichen,woerter:s.woerter};
}

/* Das Set, das gerade gilt. ladeStand() (src/data/speicher.js) merkt es sich bei jedem Laden. */
let gewaehlt=null;
export const merkeStimmungsSet=s=>{gewaehlt=pruefeStimmungsSet(s)};
export const gewaehltesSet=()=>gewaehlt;
export const aktivesSet=(welt=aktiveWelt())=>gewaehlt??vorschlagFuer(welt);

/* Zeichenreihe und die fünf Wörter für ein Set */
export function aufloesen(set){
  const s=pruefeStimmungsSet(set)??vorschlagFuer('standard');
  return {zeichen:s.zeichen,woerter:setVon(s.woerter).woerter};
}
