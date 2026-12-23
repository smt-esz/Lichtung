import {erstelleOrt} from './views/ort.js';
import {erstelleEintragen} from './views/eintragen.js';
import {erstelleRueckblick} from './views/rueckblick.js';
import {bitteUmDauerhaft} from './data/speicher.js';
import {passeSpaeter} from './ui/passeein.js';
import {pruefeErststart} from './views/onboarding.js';
import {schriftDa} from './ui/schrift.js';

/* Paket 33: Die Schriften gleich anfordern (sie sind in index.html vorgeladen), die Karte wartet kurz auf sie */
schriftDa();

/* Home-Bildschirm-App: Merker am <html> (Klasse eigenstaendig), falls das CSS dort etwas anders machen muss (Nachtrag 10d) */
if(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches)document.documentElement.classList.add('eigenstaendig');
/* Seit v124: Reicht die Seite in der Home-App bis an den unteren Bildschirmrand, bekommt die Reiterleiste unten Luft (styles/app.css,
   volle-hoehe). Früher fehlten der Seite unten 50 px, dort zeichnete iOS nichts, und die Leiste stand von selbst darüber. */
function pruefeHoehe(){
  const h=document.documentElement,hoch=innerHeight>innerWidth,bildschirm=Math.max(screen.height,screen.width);
  h.classList.toggle('volle-hoehe',h.classList.contains('eigenstaendig')&&hoch&&bildschirm-innerHeight<8);
}
pruefeHoehe();addEventListener('resize',pruefeHoehe);

/* v160: Der Rahmen der App bleibt stehen, auch wo der Browser overflow:clip nicht kennt (siehe #app in styles/app.css) */
{const app=document.getElementById('app');app.addEventListener('scroll',()=>{if(app.scrollTop||app.scrollLeft)app.scrollTo(0,0)},{passive:true})}

const ANSICHTEN={ort:erstelleOrt(),eintragen:erstelleEintragen(),rueckblick:erstelleRueckblick()};
const box=document.getElementById('views');
for(const [name,a] of Object.entries(ANSICHTEN)){a.el.hidden=true;box.append(a.el)}
let aktuell=null;

function zeige(name){
  if(!ANSICHTEN[name])name='ort';
  if(aktuell===name)return;
  if(aktuell){ANSICHTEN[aktuell].verbergen();ANSICHTEN[aktuell].el.hidden=true}
  aktuell=name;
  ANSICHTEN[name].el.hidden=false;ANSICHTEN[name].zeigen();passeSpaeter();
  /* Die Karte blendet sich selbst ein (ort.js), die anderen Ansichten stehen sofort */
  if(name!=='ort')schriftDa().then(()=>document.documentElement.classList.add('gestartet'));
  document.querySelectorAll('.tabs a').forEach(a=>a.setAttribute('aria-current',a.dataset.view===name?'page':'false'));
}
const ausHash=()=>zeige(location.hash.slice(1));
addEventListener('hashchange',ausHash);
ausHash();
/* Beim Zurückkehren in die App (z. B. vom Home-Bildschirm) Datum und Licht auffrischen */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&aktuell){ANSICHTEN[aktuell].zeigen()}else if(aktuell){ANSICHTEN[aktuell].verbergen()}});

if('serviceWorker' in navigator){
  addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{/* z. B. in Vorschauen ohne Service Worker, die App läuft trotzdem */})});
}

/* Den Browser einmal bitten, die Daten nicht von selbst zu löschen. Ob er zustimmt, entscheidet er. */
bitteUmDauerhaft();

/* Erster Start: Onboarding nur ohne Merker und ohne Einträge (siehe src/data/erststart.js). Nach dem Onboarding die Ansicht auffrischen. */
document.addEventListener('lichtung-ziele',()=>{if(aktuell)ANSICHTEN[aktuell].zeigen()});
pruefeErststart().catch(f=>console.warn('Erster Start:',f.message));
