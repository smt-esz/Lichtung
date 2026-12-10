/* Welten (Paket 11a). Eine Welt ist ein Thema über demselben Gerüst: Symbole, Eintragen, Rückblick und Ablauf bleiben gleich.
   Eine Welt bringt mit: eigenen Katalog (src/growth/katalog.js, KATALOGE), eigene Farben für Knöpfe und Pillen
   (styles/app.css, [data-welt="..."]), eigene Wörter für die fünf Stimmungen, eine kurze Erzählung und acht Merkmale
   (Bauwerke, Pflanzen, Tiere, Funde, Gegenden) für die Weltkarte in der Weltwahl.
   Die Stimmung bleibt in den Einträgen eine Zahl von 0 bis 4. Nur die Wörter (und später die Zeichen) wechseln.

   nurWerkstatt: Die Welt ist noch nicht fertig und nur in der Werkstatt wählbar. Fantasy ist seit Paket 11b für alle wählbar,
   die Urzeit seit Paket 13 und das Meer seit Paket 14 (auf dem Arbeitsbranch). */

import {STANDARDWELT} from './growth/katalog.js';

export const WELTEN=Object.freeze([
  {
    id:'standard',
    name:'Die Lichtung',
    imName:'in der Lichtung',insName:'in die Lichtung',          // für Sätze: "Zuletzt warst du in der Lichtung", "Zurück in die Lichtung"
    erzaehlung:'Eine Wiese mitten im alten Wald, wo das Licht durch die Kronen fällt. Aus dem Kamin steigt Rauch, und in der Dämmerung tritt ein Reh aus dem Unterholz.',
    zeigen:[['bauwerk','Hütte mit Kamin'],['pflanze','Holunder'],['tier','Reh'],['tier','Fuchs'],['ding','Pilzring'],['bauwerk','Leuchtturm']],
    gebiete:['Lichtung','Flusslauf','Seeufer','Hügel','Küste','Schneeberge'],
    besonderes:'Weiter draußen warten ein Leuchtturm mit Robben und Berge mit Iglu und Yeti.',
    stimmung:['schwer','zäh','im Lot','leicht','hell']
  },
  {
    id:'fantasy',
    name:'Das Zauberland',
    imName:'im Zauberland',insName:'ins Zauberland',          // für Sätze: "Zuletzt warst du im Zauberland", "Zurück ins Zauberland"
    erzaehlung:'Unter einer Schicht aus Glitzerstaub schläft ein Elfenhain mit Pilzhäusern und Mondblumen. Wenn es dunkel wird, fängt der Wald von selbst an zu leuchten.',
    zeigen:[['bauwerk','Feenturm'],['bauwerk','Pilzhaus'],['pflanze','Mondblumen'],['tier','Einhorn'],['tier','Fee'],['ding','Feenring']],
    gebiete:['Elfenhain','Zauberwald','Hexenmoor','Wichtelwiese','Feeninsel','Drachenhügel','Kristallberge','Mondsee','Feenbach','Sirenenküste'],
    besonderes:'Auf den Drachenhügeln wachsen Burg und Festung der Drachenreiter, und ab und zu zieht ein Drache als Schatten über das Land. Am Mondsee steht ein Palast für die Nacht, und hoch in den Kristallbergen hält ein Eiswall die Kälte zusammen.',
    stimmung:['trüb','neblig','klar','funkelnd','strahlend']
  },
  {
    id:'urzeit',
    name:'Die Urzeit',
    imName:'in der Urzeit',insName:'in die Urzeit',          // für Sätze: "Zuletzt warst du in der Urzeit", "Zurück in die Urzeit"
    erzaehlung:'Ein warmes Land aus der Zeit vor aller Zeit. Riesen stapfen durch die Farne, Nester liegen in den Höhlen, und hinten rauchen die Feuerberge.',
    zeigen:[['bauwerk','Höhle am Hang'],['pflanze','Baumfarn'],['tier','Triceratops'],['tier','Brachiosaurus'],['ding','Dinosaurier-Ei'],['ding','Bernstein']],
    gebiete:['Steppenlichtung','Farnwald','Urwaldsumpf','Teergruben','Urstrom','Schachtelhalmsee','Rote Felsen','Sandebene','Urmeerküste','Feuerberge'],
    besonderes:'In den Feuerbergen fließt Lava zwischen dunklem Gestein, und an der Urmeerküste taucht ab und zu ein Plesiosaurus auf. Die Tiere stammen aus verschiedenen Zeitaltern, vom Devon bis zur Kreide. Das Schild sagt, aus welchem.',
    stimmung:['düster','bewölkt','mild','sonnig','glühend']
  },
  {
    id:'meer',
    name:'Das Meer',
    imName:'im Meer',insName:'ins Meer',          // für Sätze: "Zuletzt warst du im Meer", "Zurück ins Meer"
    erzaehlung:'Salz in der Luft und Wasser bis zum Horizont. Zwischen den Inseln stehen Pfahlhäuser, und unter der türkisen Lagune schimmert ein altes Riff.',
    zeigen:[['bauwerk','Pfahlhaus'],['bauwerk','Leuchtturm auf der Klippe','Leuchtturm'],['pflanze','Kokospalme'],['tier','Delfin'],['tier','Seestern'],['bauwerk','Schiffswrack']],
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
  /* v110: Die Leiste des Browsers (theme-color) bekommt den Grund der Welt, vorher war sie für alle Welten waldgrün */
  try{const farbe=getComputedStyle(h).getPropertyValue('--bg').trim(),m=document.querySelector('meta[name="theme-color"]');if(m&&farbe)m.setAttribute('content',farbe)}catch{}
}

/* Die fünf Stimmungswörter der Welt (Stufe 0 bis 4). Was in Eintragen und Rückblick steht, kommt seit Paket 20 aus src/stimmung.js. */
export const stimmungsWoerter=(id=aktiv)=>weltInfo(id).stimmung;
