/* Onboarding, Teil Ziele (Paket 7c). Eine Schicht über der App, Schritt für Schritt, ohne Fortschrittsbalken.
   Die Schritte stehen in der Liste SCHRITTE. Seit Paket 11a steht "Welt wählen" vorne (nur wenn es mehr als eine Welt zur Wahl gibt).
   Ziele einrichten auf drei Wegen: von Hand, Text einfügen, Prompt für die eigene KI. */
import {ladeStand,ladeMeta,setzeMeta,speichereAktivitaeten,speichereWachstum} from '../data/speicher.js';
import {wachstumFuerWelt,weltVon} from '../growth/welt.js';
import {waehlbareWelten,merkeWelt} from '../welten.js';
import {mondSvg,MONDE} from '../ui/mond.js';
import {istWerkstatt} from '../data/testhaken.js';
import {wendeZieleAn} from '../data/ziele.js';
import {idAusName} from '../data/modell.js';
import {brauchtOnboarding,brauchtMerker,hatEintraege} from '../data/erststart.js';
import {symbol,KEIN_SYMBOL} from '../ui/symbole.js';
import {waehleSymbol} from '../ui/symbolwahl.js';
import {erstelleZieleingabe} from '../ui/zieleingabe.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};
const EREIGNIS='lichtung-ziele';

/* Nur für Tests: Wer den Merker im Browser setzt, sieht das Onboarding beim Start nicht (die Tests starten mit leerem Speicher). */
const ohneOnboarding=()=>{try{return localStorage.getItem('lichtung-ohne-onboarding')==='1'}catch{return false}};

/* Beim Start: Merker nachtragen, wenn schon Einträge da sind, sonst bei einem ersten Start das Onboarding zeigen */
export async function pruefeErststart(){
  const [stand,meta]=await Promise.all([ladeStand(),ladeMeta()]);
  if(brauchtMerker(stand,meta)){await setzeMeta({onboardingFertig:true});return false}
  if(brauchtOnboarding(stand,meta)&&!ohneOnboarding()){oeffneOnboarding();return true}
  return false;
}

export function oeffneOnboarding({wurzel=document.getElementById('app')||document.body}={}){
  if(wurzel.querySelector(':scope>.onboarding'))return;
  const z={ziele:[],weg:'hand',schritt:0,welt:null,gespeicherteWelt:null};
  const el=el_('section','onboarding');
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Einrichtung');
  el.innerHTML=`<div class="obinhalt"></div>
    <div class="obfuss"><button type="button" class="leise" data-zurueck>Zurück</button><button type="button" class="leise" data-spaeter>Später</button><button type="button" class="primary klein" data-weiter>Weiter</button></div>`;
  const inhalt=el.querySelector('.obinhalt');
  const knopf={zurueck:el.querySelector('[data-zurueck]'),spaeter:el.querySelector('[data-spaeter]'),weiter:el.querySelector('[data-weiter]')};
  const hintergrund=[...wurzel.children].filter(c=>c!==el);

  /* ---------- Ziele-Liste (gemeinsam für alle drei Wege) ---------- */
  function fuegeHinzu(ziel){
    const k=ziel.name.toLowerCase();
    const i=z.ziele.findIndex(x=>x.name.toLowerCase()===k);
    if(i>=0)z.ziele[i]=ziel;else z.ziele.push(ziel);
  }

  /* ---------- Weltwahl (Paket 11a) ----------
     Jede Welt als Karte in ihren eigenen Farben (data-welt an der Karte). Antippen färbt gleich die ganze Einrichtung um.
     Gespeichert wird beim Weiter. Den Schritt gibt es nur, wenn mehr als eine Welt wählbar ist (bis Paket 11b nur in der Werkstatt)
     und in der Welt noch nichts gewachsen ist. */
  const welten=waehlbareWelten(istWerkstatt());
  function weltKarte(w,neuZeichnen){
    const b=el_('button','weltkarte');b.type='button';b.dataset.welt=w.id;b.dataset.weltwahl=w.id;
    b.setAttribute('aria-pressed',String(z.welt===w.id));
    const gebiete=el_('span','weltgebiete');for(const g of w.gebiete)gebiete.append(el_('span','weltgebiet',g));
    const monde=el_('span','weltmonde');monde.setAttribute('aria-hidden','true');
    w.stimmung.forEach((wort,i)=>{const m=el_('span','weltmond');m.append(mondSvg(MONDE[i].f),el_('span',null,wort));monde.append(m)});
    b.append(el_('span','weltname',w.name),el_('span','welterzaehlung',w.erzaehlung),gebiete,el_('span','weltbesonders',w.besonderes),monde);
    b.addEventListener('click',()=>{z.welt=w.id;merkeWelt(w.id);neuZeichnen(true)});
    return b;
  }
  async function speichereWelt(){
    if(z.welt==null||z.welt===z.gespeicherteWelt)return;
    const stand=await ladeStand();
    if(hatEintraege(stand))return;                                   // eine gewachsene Welt wechselt nicht
    await speichereWachstum(wachstumFuerWelt(stand.wachstum,z.welt),stand.wachstum);
    z.gespeicherteWelt=z.welt;
  }

  /* ---------- Schritte ---------- */
  const SCHRITTE=[
    {id:'welt',weiter:'Diese Welt',nurWenn:()=>welten.length>1&&z.weltWaehlbar,vorWeiter:speichereWelt,zeige(neuZeichnen){
      inhalt.append(el_('h2',null,'Deine Welt'),
        el_('p','obtext','Wo soll deine Landschaft wachsen? Such dir die Welt aus, die zu dir passt. Sie bleibt deine, später wechselt sie nicht mehr.'));
      const liste=el_('div','weltliste');liste.setAttribute('role','group');liste.setAttribute('aria-label','Welten');
      const zeichne=()=>liste.replaceChildren(...welten.map(w=>weltKarte(w,zeichne)));
      zeichne();inhalt.append(liste);
    }},
    {id:'willkommen',weiter:'Weiter',zeige(){
      inhalt.append(el_('h2',null,'Lichtung'),
        el_('p','obtext','Hier wächst eine Landschaft mit dem, was du tust. Ohne Druck. Nichts geht verloren, nichts stirbt, auch nach einer langen Pause nicht.'),
        el_('p','obtext','Als Nächstes legst du fest, was du antippen möchtest. Das dauert ein paar Minuten und lässt sich später ändern.'));
    }},
    {id:'ziele',weiter:'Weiter',erlaubt:()=>z.ziele.length>0,zeige(neuZeichnen){
      inhalt.append(el_('h2',null,'Deine Ziele'),
        el_('p','obtext','Was möchtest du tun, oder nicht vergessen? Nimm den Weg, der gerade passt. Du kannst sie mischen.'));
      const liste=el_('ul','zielzeilen');liste.setAttribute('aria-label','Bisherige Ziele');
      const zeichneListe=()=>{
        liste.replaceChildren();
        if(!z.ziele.length){const li=el_('li','leer','Noch nichts drin.');liste.append(li)}
        z.ziele.forEach((ziel,i)=>{
          const li=el_('li','zielzeile');
          const sb=el_('button','zielsymbol');sb.type='button';sb.setAttribute('aria-label',`${ziel.name}, Symbol ändern`);
          sb.append(symbol(idAusName(ziel.name),ziel.name,ziel.symbol));
          sb.addEventListener('click',async()=>{
            const w=await waehleSymbol(ziel.name,ziel.symbol&&ziel.symbol!==KEIN_SYMBOL?ziel.symbol:null);
            if(w===undefined)return;
            z.ziele[i]={...ziel,symbol:w===null?KEIN_SYMBOL:w};zeichneListe();
          });
          const text=el_('span','text',ziel.name);
          const zusatz=[ziel.proWoche?`${ziel.proWoche} pro Woche`:'',ziel.bereich==='nicht-vergessen'?'nicht vergessen':''].filter(Boolean).join(', ');
          const mitte=el_('span','mitte');mitte.append(text);if(zusatz)mitte.append(el_('span','zusatz',zusatz));
          const weg=el_('button','entfernen','×');weg.type='button';weg.setAttribute('aria-label',`${ziel.name} entfernen`);
          weg.addEventListener('click',()=>{z.ziele.splice(i,1);zeichneListe();neuZeichnen()});
          li.append(sb,mitte,weg);liste.append(li);
        });
      };
      zeichneListe();
      inhalt.append(liste);

      const eingabe=erstelleZieleingabe({
        beiNeu:ziel=>{fuegeHinzu(ziel);zeichneListe();neuZeichnen()},
        vorhanden:n=>z.ziele.some(x=>x.name.toLowerCase()===n.toLowerCase()),weg:z.weg});
      inhalt.append(eingabe.el);
    }},
    {id:'fertig',weiter:'Zur Lichtung',zeige(){
      const n=z.ziele.length;
      inhalt.append(el_('h2',null,'Fertig'),
        el_('p','obtext',`${n} ${n===1?'Ziel steht':'Ziele stehen'} bereit. Symbole und Wochenzahlen änderst du später im Rückblick, ganz unten. Neue Ziele spielst du dort unter "Sichern" ein.`),
        el_('p','obtext','Es gibt keine Pflicht. Heute etwas antippen reicht, und auch das nur, wenn du magst.'));
    }}
  ];

  /* ---------- Ablauf ---------- */
  const sichtbar=()=>SCHRITTE.filter(s=>!s.nurWenn||s.nurWenn());
  function zeige(){
    const SCHRITTE=sichtbar();
    const s=SCHRITTE[z.schritt];
    inhalt.replaceChildren();
    s.zeige(aktualisiereKnoepfe);
    el.dataset.schritt=s.id;
    knopf.zurueck.hidden=z.schritt===0;
    knopf.spaeter.hidden=z.schritt===SCHRITTE.length-1;
    knopf.weiter.textContent=s.weiter;
    aktualisiereKnoepfe();
    inhalt.scrollTop=0;
    const h=inhalt.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
  }
  function aktualisiereKnoepfe(){
    const s=sichtbar()[z.schritt];
    knopf.weiter.disabled=!!s.erlaubt&&!s.erlaubt();
  }
  function schliesse(){
    for(const c of hintergrund)c.inert=false;
    el.remove();
    document.dispatchEvent(new CustomEvent(EREIGNIS));
  }
  async function abschliessen(){
    knopf.weiter.disabled=true;
    const stand=await ladeStand();
    const basis=hatEintraege(stand)?stand.aktivitaeten:[];          // wer schon Einträge hat, behält seine Aktivitäten (nur ausgeblendet, nie gelöscht)
    const {aktivitaeten}=wendeZieleAn(basis,z.ziele);
    await speichereAktivitaeten(aktivitaeten);
    await setzeMeta({onboardingFertig:true});
    schliesse();
  }
  async function spaeter(){
    const stand=await ladeStand();
    merkeWelt(weltVon(stand));                                       // eine nur angetippte, nicht gespeicherte Welt gilt nicht
    if(!hatEintraege(stand))await speichereAktivitaeten([]);         // Später: leere Liste, die Karte und Eintragen zeigen einen ruhigen Hinweis
    await setzeMeta({onboardingFertig:true});
    schliesse();
  }
  knopf.weiter.addEventListener('click',async()=>{
    const liste=sichtbar(),s=liste[z.schritt];
    if(s.vorWeiter){knopf.weiter.disabled=true;try{await s.vorWeiter()}catch(f){console.warn('Welt:',f.message)}knopf.weiter.disabled=false}
    if(z.schritt<liste.length-1){z.schritt++;zeige()}else abschliessen().catch(()=>{knopf.weiter.disabled=false});
  });
  knopf.zurueck.addEventListener('click',()=>{if(z.schritt>0){z.schritt--;zeige()}});
  knopf.spaeter.addEventListener('click',()=>{spaeter().catch(()=>{})});

  for(const c of hintergrund)c.inert=true;
  wurzel.append(el);
  /* Die Welt des Stands ist vorgewählt. Wählbar ist sie nur, solange noch nichts gewachsen ist. */
  ladeStand().then(stand=>{z.welt=z.gespeicherteWelt=weltVon(stand);z.weltWaehlbar=!hatEintraege(stand)},()=>{z.welt=z.gespeicherteWelt='standard';z.weltWaehlbar=false})
    .then(zeige);
  return el;
}
