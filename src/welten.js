/* Welten (Paket 11a). Eine Welt ist ein Thema über demselben Gerüst: Symbole, Eintragen, Rückblick und Ablauf bleiben gleich.
   Eine Welt bringt mit: eigenen Katalog (src/growth/katalog.js, KATALOGE), eigene Farben für Knöpfe und Pillen
   (styles/app.css, [data-welt="..."]), eigene Wörter für die fünf Stimmungen und eine kurze Erzählung für die Weltwahl.
   Die Stimmung bleibt in den Einträgen eine Zahl von 0 bis 4. Nur die Wörter (und später die Zeichen) wechseln.

   nurWerkstatt: Die Welt ist noch nicht fertig und nur in der Werkstatt wählbar. Fantasy ist seit Paket 11b für alle wählbar,
   die Urzeit seit Paket 13 und das Meer seit Paket 14 (auf dem Arbeitsbranch). */

import {STANDARDWELT} from './growth/katalog.js';

export const WELTEN=Object.freeze([
  {
    id:'standard',
    name:'Die Lichtung',
    erzaehlung:'Eine Wiese am Waldrand, irgendwo zwischen Fluss und Hügeln. Hier wachsen Hütten mit Kamin, Lavendel und Holunder, und am Waldrand steht abends ein Reh.',
    gebiete:['Lichtung','Flusslauf','Seeufer','Hügel','Küste','Schneeberge'],
    besonderes:'Weiter draußen warten ein Leuchtturm mit Robben und Berge mit Iglu und Yeti.',
    stimmung:['schwer','zäh','im Lot','leicht','hell']
  },
  {
    id:'fantasy',
    name:'Das Zauberland',
    erzaehlung:'Hinter dem Nebel liegt ein Elfenhain. Pilzhäuser mit runden Türen, Mondblumen und Feenringe, und zwischen den Bäumen steht manchmal ein Einhorn. Dahinter beginnt ein Wald, der nachts von selbst leuchtet.',
    gebiete:['Elfenhain','Zauberwald','Hexenmoor','Wichtelwiese','Feeninsel','Drachenhügel','Kristallberge','Mondsee','Feenbach','Sirenenküste'],
    besonderes:'Auf den Drachenhügeln wachsen Burg und Festung der Drachenreiter, und ab und zu zieht ein Drache als Schatten über das Land. Am Mondsee steht ein Palast für die Nacht, und hoch in den Kristallbergen hält ein Eiswall die Kälte zusammen.',
    stimmung:['trüb','neblig','klar','funkelnd','strahlend']
  },
  {
    id:'urzeit',
    name:'Die Urzeit',
    erzaehlung:'Ganz am Anfang war es warm, und das Land wurde trockener. Zwischen Palmfarnen und Sand ziehen Riesen vorbei, am Wasserloch wird gedrängelt, und hoch über den Felsen kreisen Flugsaurier. Statt Häusern gibt es hier Höhlen, Nester und riesige Fußspuren im Schlamm.',
    gebiete:['Steppenlichtung','Farnwald','Urwaldsumpf','Teergruben','Urstrom','Schachtelhalmsee','Rote Felsen','Sandebene','Urmeerküste','Feuerberge'],
    besonderes:'In den Feuerbergen fließt Lava zwischen dunklem Gestein, und an der Urmeerküste taucht ab und zu ein Plesiosaurus auf. Die Tiere stammen aus verschiedenen Zeitaltern, vom Devon bis zur Kreide. Das Schild sagt, aus welchem.',
    stimmung:['düster','bewölkt','mild','sonnig','glühend']
  },
  {
    id:'meer',
    name:'Das Meer',
    erzaehlung:'Eine Düne, dahinter Wasser bis zum Horizont. Zwischen den Inseln stehen Pfahlhäuser und Stege, in der Lagune ist das Wasser türkis, und weiter draußen zieht ein Wal vorbei. Ab und zu spült die Flut etwas an den Strand.',
    gebiete:['Dünenlichtung','Inseln','Türkise Lagune','Korallenriff','Kelpwald','Weite Küste','Flussmündung','Dünenhügel','Kreideklippen','Vulkaninsel','Salzsee','Strandwiese'],
    besonderes:'Auf den Kreideklippen wächst ein Leuchtturm, im Kelpwald liegt ein altes Schiffswrack, und auf mancher Insel raucht ein Vulkan. Im Riff leben Anemonenfische und Schildkröten, und der Winter bleibt hier mild.',
    stimmung:['stürmisch','grau','ruhig','glitzernd','strahlend']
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

/* Die fünf Stimmungswörter der Welt (Stufe 0 bis 4). Was in Eintragen und Rückblick steht, kommt seit Paket 20 aus src/stimmung.js. */
export const stimmungsWoerter=(id=aktiv)=>weltInfo(id).stimmung;
