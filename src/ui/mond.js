/* Zeichen und Wörter für die Stimmung (0 schwer bis 4 hell). Gemeinsam für Eintragen und Rückblick.
   Seit Paket 20 kommen beide aus dem Stimmungs-Set (src/stimmung.js): ohne eigene Wahl das Set der Welt, sonst die Wahl.
   mondSvg zeichnet weiter die Mondphasen, die anderen Reihen stehen in stimmungszeichen.js. */
import {aktivesSet,aufloesen} from '../stimmung.js';
import {zeichenSvg} from './stimmungszeichen.js';
export const MONDE=[
  {name:'schwer',f:0},{name:'zäh',f:.25},{name:'still',f:.5},{name:'leicht',f:.75},{name:'hell',f:1}
];
/* Die fünf Stufen mit Wort und Zeichenreihe des Sets, das gerade gilt (oder des übergebenen) */
export const stimmungen=(set=aktivesSet())=>{const {zeichen,woerter}=aufloesen(set);return MONDE.map((m,i)=>({...m,name:woerter[i]??m.name,reihe:zeichen}))};
/* Zeichen einer Stufe als SVG */
export function stimmungsZeichen(stufe,set=aktivesSet()){
  const {zeichen}=aufloesen(set);
  return zeichen==='mond'?mondSvg(MONDE[stufe].f):zeichenSvg(zeichen,stufe);
}
const NS='http://www.w3.org/2000/svg';

/* Mondphase als kleines SVG: dunkle Scheibe mit Rand, der helle Teil liegt rechts.
   Die Grenzlinie ist eine halbe Ellipse (Breite 0 beim Halbmond). */
export function mondSvg(f){
  const s=document.createElementNS(NS,'svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.classList.add('mond');
  const scheibe=document.createElementNS(NS,'circle');
  scheibe.setAttribute('cx',12);scheibe.setAttribute('cy',12);scheibe.setAttribute('r',10);scheibe.setAttribute('class','scheibe');
  s.append(scheibe);
  if(f>0){
    const hell=document.createElementNS(NS,'path');hell.setAttribute('class','hell');
    if(f>=1)hell.setAttribute('d','M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20z');
    else{
      const rx=10*Math.abs(1-2*f), sweep=f<.5?0:1;
      hell.setAttribute('d',`M12 2A10 10 0 0 1 12 22A${rx} 10 0 0 ${sweep} 12 2z`);
    }
    s.append(hell);
  }
  return s;
}
