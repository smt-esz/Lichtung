/* Welten (Paket 11a). Eine Welt ist ein Thema über demselben Gerüst: Symbole, Eintragen, Rückblick und Ablauf bleiben gleich.
   Eine Welt bringt mit: eigenen Katalog (src/growth/katalog.js, KATALOGE), eigene Farben für Knöpfe und Pillen
   (styles/app.css, [data-welt="..."]), eigene Wörter für die fünf Stimmungen und eine kurze Erzählung für die Weltwahl.
   Die Stimmung bleibt in den Einträgen eine Zahl von 0 bis 4. Nur die Wörter (und später die Zeichen) wechseln.

   nurWerkstatt: Die Welt ist noch nicht fertig (Fantasy hat bis Paket 11b keine eigenen Grafiken) und nur in der Werkstatt wählbar. */

import {STANDARDWELT} from './growth/katalog.js';

export const WELTEN=Object.freeze([
  {
    id:'standard',
    name:'Die Lichtung',
    erzaehlung:'Eine Wiese am Waldrand, irgendwo zwischen Fluss und Hügeln. Hier wachsen Hütten mit Kamin, Lavendel und Holunder, und am Waldrand steht abends ein Reh.',
    gebiete:['Lichtung','Flusslauf','Seeufer','Hügel','Küste','Schneeberge'],
    besonderes:'Weiter draußen warten ein Leuchtturm mit Robben und Berge mit Iglu und Yeti.',
    stimmung:['schwer','zäh','still','leicht','hell']
  },
  {
    id:'fantasy',
    name:'Das Zauberland',
    erzaehlung:'Hinter dem Nebel liegt ein Elfenhain. Pilzhäuser, Mondblumen und Feenringe, und manchmal steht ein Einhorn zwischen den Bäumen.',
    gebiete:['Elfenhain','Zauberwald','Hexenmoor','Feeninsel','Drachenhügel','Kristallberge','Mondsee','Feenbach','Sirenenküste'],
    besonderes:'Auf den Hügeln wachsen Burg und Zauberturm, im Moor wohnt eine Hexe, und draußen im Meer liegen Inseln, die nur über lange Brücken zu erreichen sind.',
    stimmung:['trüb','neblig','still','funkelnd','strahlend'],
    nurWerkstatt:true
  }
]);

export const weltInfo=id=>WELTEN.find(w=>w.id===id)??WELTEN[0];
export const waehlbareWelten=(werkstatt=false)=>WELTEN.filter(w=>werkstatt||!w.nurWerkstatt);

/* Die Welt, die gerade gilt. ladeStand() (src/data/speicher.js) setzt sie bei jedem Laden.
   Am <html> steht dann data-welt, die Farben kommen aus styles/app.css. Für die Standardwelt fehlt das Attribut. */
let aktiv=STANDARDWELT;
export const aktiveWelt=()=>aktiv;
export function merkeWelt(id=STANDARDWELT){
  aktiv=WELTEN.some(w=>w.id===id)?id:STANDARDWELT;
  if(typeof document==='undefined')return;
  const h=document.documentElement;
  if(aktiv===STANDARDWELT)delete h.dataset.welt;else h.dataset.welt=aktiv;
}

/* Die fünf Stimmungswörter der Welt, die gerade gilt (Stufe 0 bis 4) */
export const stimmungsWoerter=(id=aktiv)=>weltInfo(id).stimmung;
