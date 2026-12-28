/* Service Worker: legt die App beim ersten Besuch komplett ab, danach startet sie offline.
   Bei jeder Änderung an Dateien die Versionsnummer VERSION erhöhen, sonst bleibt der alte Stand im Cache. */
const VERSION='v166';
const CACHE='lichtung-'+VERSION;
const DATEIEN=[
  './','index.html','manifest.webmanifest',
  'styles/app.css','styles/fonts.css',
  'fonts/cormorant-garamond-latin-600-normal.woff2','fonts/cormorant-garamond-latin-700-normal.woff2',
  'fonts/figtree-latin-400-normal.woff2','fonts/figtree-latin-600-normal.woff2',
  'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png',
  'src/main.js','src/ui/datum.js','src/ui/schrift.js',
  'src/views/ort.js','src/views/eintragen.js','src/views/rueckblick.js','src/views/musterbogen.js',
  'src/canvas/karte.js','src/canvas/blende.js','src/canvas/landwirkung.js','src/canvas/wetter.js','src/canvas/wetterlage.js','src/canvas/wetterbild.js','src/canvas/plaetze.js','src/canvas/bewegung.js','src/canvas/regung.js','src/canvas/rodung.js','src/canvas/lage.js','src/canvas/kamera.js','src/canvas/boden.js','src/canvas/gesten.js','src/canvas/licht.js',
  'src/canvas/rauschen.js','src/canvas/tageszeit.js','src/canvas/sonne.js','src/canvas/uhr.js','src/canvas/jahreszeitfarben.js',
  'src/sprites/himmel.js','src/sprites/platzhalter.js','src/sprites/weg.js','src/sprites/feld.js','src/sprites/pinsel.js','src/sprites/farben.js','src/sprites/bauwerke.js','src/sprites/arbeit.js','src/sprites/zeichner.js','src/sprites/tiere.js','src/sprites/pflanzen.js','src/sprites/krone.js','src/sprites/ueberraschungen.js','src/sprites/bauwerke2.js','src/sprites/landbauten.js','src/sprites/landnatur.js','src/sprites/neustil.js','src/sprites/tierbilder.js','src/sprites/haltung.js','src/ui/sichern.js','src/ui/mond.js','src/ui/stimmungszeichen.js','src/ui/stimmungswahl.js','src/ui/wunsch.js','src/ui/symbole.js','src/ui/bibliothek.js','src/ui/symbolliste.js','src/ui/vorschlag.js','src/ui/symbolwahl.js','src/ui/aktivitaetenliste.js','src/ui/zielprompt.js','src/ui/zielfeld.js','src/ui/kopieren.js','src/views/onboarding.js','src/data/erststart.js','src/data/testhaken.js','src/ui/aktualisieren.js','src/ui/passeein.js','src/ui/zieleingabe.js','src/ui/kuerzen.js','src/growth/rueckschau.js','src/growth/schreibanlaesse.js','src/ui/zielfenster.js','src/welten.js','src/stimmung.js','src/sprites/fantasy.js','src/sprites/fantasybauten.js','src/sprites/fantasytiere.js','src/sprites/fantasypflanzen.js','src/sprites/fantasywesen.js','src/sprites/fantasyfunde.js','src/sprites/fantasybauten2.js','src/canvas/drache.js','src/sprites/fantasyliste.js','src/sprites/urzeit.js','src/sprites/urzeitbauten.js','src/sprites/urzeittiere.js','src/sprites/urzeitpflanzen.js','src/sprites/urzeitfunde.js','src/sprites/meer.js','src/sprites/meerbauten.js','src/sprites/meertiere.js','src/sprites/meerpflanzen.js','src/sprites/meerfunde.js','src/sprites/meerneu.js','src/sprites/vulkaninsel.js','src/ui/weltwahl.js','src/ui/geschichte.js','src/ui/planeten.js','src/ui/weltfach.js','src/ui/einspielen.js',
  'src/data/modell.js','src/data/format.js','src/data/ziele.js','src/data/speicher.js','src/data/teilen.js','src/data/beispiel.js',
  'src/growth/zufall.js','src/growth/vorschlag.js','src/growth/gruss.js','src/growth/sprechen.js','src/growth/zeitalter.js','src/growth/rueckblick.js','src/growth/tag.js','src/growth/tagesplan.js','src/growth/aufbau.js','src/growth/katalog.js','src/growth/welt.js','src/growth/weltkarte.js','src/growth/orte.js','src/sprites/bruecken.js','src/growth/drumherum.js','src/sprites/drumherum.js',
  'src/growth/herkunft.js','src/growth/zurueck.js','src/growth/viele.js','src/ui/zurueckspulen.js','src/ui/ton.js','src/ui/postkarte.js','src/sprites/ausbau.js','src/sprites/ausbauplan.js','src/sprites/ausbauteile.js'
];
/* cache:'reload' (seit v49): beim Ablegen immer frisch vom Server holen, nicht aus dem Browser-Cache.
   GitHub Pages erlaubt etwa 10 Minuten Browser-Cache, sonst kann eine neue Version alte Dateien unter neuem Namen ablegen. */
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(DATEIEN.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lichtung-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('message',e=>{if(e.data==='version'&&e.source)e.source.postMessage({version:VERSION})});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(
    caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).catch(()=>r.mode==='navigate'?caches.match('index.html'):Response.error()))
  );
});
