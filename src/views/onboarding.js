/* Onboarding, Teil Ziele (Paket 7c). Eine Schicht über der App, Schritt für Schritt, ohne Fortschrittsbalken.
   Die Schritte stehen in der Liste SCHRITTE. Seit Paket 22 kommt "Deine Welt" gleich nach der Begrüßung, dann Stimmung und Vorhaben
   (nur wenn es mehr als eine Welt zur Wahl gibt und noch nichts gewachsen ist).
   Ziele einrichten auf drei Wegen: von Hand, Text einfügen, Prompt für die eigene KI. */
import {ladeStand,ladeMeta,setzeMeta,speichereAktivitaeten,speichereWachstum} from '../data/speicher.js';
import {wachstumFuerWelt,weltVon} from '../growth/welt.js';
import {waehlbareWelten,merkeWelt} from '../welten.js';
import {erstelleKacheln,oeffneWeltfenster} from '../ui/weltwahl.js';
import {erstelleStimmungswahl} from '../ui/stimmungswahl.js';
import {speichereStimmungsSet} from '../data/speicher.js';
import {istWerkstatt} from '../data/testhaken.js';
import {wendeZieleAn} from '../data/ziele.js';
import {idAusName} from '../data/modell.js';
import {brauchtOnboarding,brauchtMerker,hatEintraege} from '../data/erststart.js';
import {symbol,KEIN_SYMBOL} from '../ui/symbole.js';
import {waehleSymbol} from '../ui/symbolwahl.js';
import {erstelleZieleingabe} from '../ui/zieleingabe.js';
import {TEILE,erstelleSzene} from '../ui/geschichte.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};
const EREIGNIS='lichtung-ziele';
const ruhig=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Jedes Wort in ein eigenes span, damit sich ein Satz Wort für Wort aufbauen kann (der Text bleibt für Vorleser derselbe) */
function inWoerter(wurzel){
  let i=0;
  for(const knoten of wurzel.querySelectorAll('h2,p')){
    const woerter=knoten.textContent.split(' ');knoten.textContent='';
    woerter.forEach((w,k)=>{const s=document.createElement('span');s.className='obwort';s.style.setProperty('--w',i++);s.textContent=w;knoten.append(s);if(k<woerter.length-1)knoten.append(' ')});
  }
}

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
  const z={ziele:[],weg:'hand',schritt:0,teil:0,welt:null,gespeicherteWelt:null,set:null};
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

  /* ---------- Weltwahl (Paket 11a, seit Paket 16 als Kacheln) ----------
     Vier Kacheln in den Farben ihrer Welt. Antippen öffnet die große Karte als Fenster, "Diese Welt" wählt sie
     und färbt die Einrichtung um. Gespeichert wird beim Weiter (und bei "Später"). */
  const welten=waehlbareWelten(istWerkstatt());
  async function speichereWelt(){
    if(z.welt==null||z.welt===z.gespeicherteWelt)return;
    const stand=await ladeStand();
    if(hatEintraege(stand))return;                                   // eine gewachsene Welt wechselt nicht
    await speichereWachstum(wachstumFuerWelt(stand.wachstum,z.welt),stand.wachstum);
    z.gespeicherteWelt=z.welt;
  }

  /* ---------- Stimmung (Paket 20) ----------
     Vorgeschlagen ist das Set der gewählten Welt. Wer nichts mischt, bekommt es. Gespeichert wird beim Weiter. */
  async function speichereSet(){if(z.set)await speichereStimmungsSet(z.set)}

  /* ---------- Schritte ---------- */
  /* Reihenfolge seit Paket 22: Einführung, Welt, Stimmung, Vorhaben, Fertig */
  const SCHRITTE=[
    /* Paket 22: Die Begrüßung als Story. Weiter und Zurück blättern zuerst durch die Absätze, jeder mit eigener Szene. */
    {id:'willkommen',weiter:'Weiter',
      teile:()=>TEILE.filter(x=>!x.welt||(welten.length>1&&z.weltWaehlbar)),
      vor(){if(z.teil<this.teile().length-1){z.teil++;return true}return false},
      zurueck(){if(z.teil>0){z.teil--;return true}return false},
      kannZurueck(){return z.teil>0},
      /* Einmal aufbauen: ein fester Rahmen für die Szenen, alle Sätze liegen übereinander (die Höhe richtet sich nach dem längsten, nichts springt) */
      zeige(){
        const liste=this.teile();z.teil=Math.min(z.teil,liste.length-1);
        const kasten=el_('div','obstory');
        const buehne=el_('div','obbuehne');
        buehne.addEventListener('click',()=>knopf.weiter.click());     // aufs Bild tippen blättert weiter, wie bei einer Story
        const texte=el_('div','obtexte');
        for(const teil of liste){
          const a=el_('div','obteil');a.dataset.teil=teil.id;a.setAttribute('aria-hidden','true');
          if(teil.titel)a.append(el_('h2',null,teil.titel));
          a.append(el_('p','obtext obsatz',teil.text));
          inWoerter(a);texte.append(a);
        }
        kasten.append(buehne,texte);inhalt.append(kasten);
        this.wechsle(true);
      },
      /* Weiterblättern: die neue Szene blendet über die alte, der alte Satz geht Wort für Wort, der neue baut sich auf */
      wechsle(erst=false){
        const liste=this.teile(),teil=liste[z.teil];
        el.dataset.teil=teil.id;
        const buehne=inhalt.querySelector('.obbuehne'),still=ruhig();
        for(const a of inhalt.querySelectorAll('.obteil')){
          const neu=a.dataset.teil===teil.id,war=a.classList.contains('da');
          a.classList.remove('geht');
          if(neu){a.classList.remove('da');void a.offsetWidth;a.style.setProperty('--v',erst?'.25s':'.32s');a.classList.add('da');a.removeAttribute('aria-hidden')}
          else{a.classList.remove('da');a.setAttribute('aria-hidden','true');
            if(war&&!still){a.classList.add('geht');setTimeout(()=>a.classList.remove('geht'),700)}}
        }
        const alte=[...buehne.children];
        const szene=erstelleSzene(teil.id).el;
        if(!erst&&!still){szene.classList.add('neu');setTimeout(()=>alte.forEach(x=>x.remove()),900)}
        else alte.forEach(x=>x.remove());
        buehne.append(szene);
      }},
    {id:'welt',weiter:'Weiter',nurWenn:()=>welten.length>1&&z.weltWaehlbar,vorWeiter:speichereWelt,zeige(){
      inhalt.append(el_('h2',null,'Deine Welt'),
        el_('p','obtext','Wo soll deine Landschaft wachsen? Tipp eine Welt an, um mehr zu sehen. Umziehen kannst du später im Rückblick, alles kommt mit.'));
      const kacheln=erstelleKacheln({welten,aktuell:z.welt,beiTipp:async w=>{
        if(!await oeffneWeltfenster(w,{knopf:'Diese Welt',wurzel:el}))return;
        z.welt=w.id;merkeWelt(w.id);kacheln.zeichne(w.id);
        z.set=null;                                                   // die Stimmung folgt dem Vorschlag der neuen Welt
      }});
      inhalt.append(kacheln.el);
    }},
    {id:'stimmung',weiter:'Weiter',vorWeiter:speichereSet,zeige(){
      inhalt.append(el_('h2',null,'Deine Stimmung'),
        el_('p','obtext','Jeden Tag kannst du antippen, wie es dir geht, in fünf Stufen. Zeichen und Wörter kannst du mischen, bis es zu dir passt. Ändern geht später im Rückblick.'));
      const wahl=erstelleStimmungswahl({beiWahl:set=>{z.set=set}});
      wahl.setze(z.welt??'standard',z.set);
      if(!z.set)z.set=wahl.wahl();
      inhalt.append(wahl.el);
    }},
    {id:'ziele',weiter:'Weiter',erlaubt:()=>z.ziele.length>0,zeige(neuZeichnen){
      inhalt.append(el_('h2',null,'Deine Vorhaben'),
        el_('p','obtext','Was möchtest du tun, oder nicht vergessen? Nimm den Weg, der gerade passt. Du kannst sie mischen.'));
      const liste=el_('ul','zielzeilen');liste.setAttribute('aria-label','Bisherige Vorhaben');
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
      inhalt.append(el_('h2',null,'Fertig'),
        el_('p','obtext','Es gibt keine Pflicht. Heute etwas antippen reicht, und auch das nur, wenn du magst.'));
    }}
  ];

  /* ---------- Ablauf ---------- */
  const sichtbar=()=>SCHRITTE.filter(s=>!s.nurWenn||s.nurWenn());
  function zeige(){
    const SCHRITTE=sichtbar();
    const s=SCHRITTE[z.schritt];
    const bleibt=s.wechsle&&el.dataset.schritt===s.id&&inhalt.querySelector('.obstory');
    if(bleibt)s.wechsle();
    else{
      const vorher=el.dataset.schritt;
      inhalt.replaceChildren();
      s.zeige(aktualisiereKnoepfe);
      if(vorher&&!ruhig())inhalt.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
    }
    el.dataset.schritt=s.id;
    knopf.zurueck.hidden=z.schritt===0&&!s.kannZurueck?.();
    knopf.spaeter.hidden=z.schritt===SCHRITTE.length-1;
    knopf.weiter.textContent=s.weiter;
    aktualisiereKnoepfe();
    if(!bleibt)inhalt.scrollTop=0;
    const k=inhalt.querySelector('.obteil.da')||inhalt;
    const h=k.querySelector('h2')||k.querySelector('.obsatz');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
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
  /* Paket 22: das erste Haus als Geschenk, für alle, die neu anfangen (auch bei "Später"). Wer schon Einträge hat, behält seine Welt. */
  async function schenke(){
    const stand=await ladeStand();
    if(hatEintraege(stand)||stand.wachstum?.geschenk)return false;
    await speichereWachstum({...stand.wachstum,geschenk:true},stand.wachstum);
    return true;
  }
  async function abschliessen(){
    knopf.weiter.disabled=true;
    let geschenkt=false;try{geschenkt=await schenke()}catch(f){console.warn('Geschenk:',f.message)}
    if(geschenkt)await setzeMeta({geschenkHinweis:true});        // die Karte sagt einmal, dass das Haus schon da ist (für alle, nach Story und nach "Später")
    const stand=await ladeStand();
    const basis=hatEintraege(stand)?stand.aktivitaeten:[];          // wer schon Einträge hat, behält seine Aktivitäten (nur ausgeblendet, nie gelöscht)
    const {aktivitaeten}=wendeZieleAn(basis,z.ziele);
    await speichereAktivitaeten(aktivitaeten);
    await setzeMeta({onboardingFertig:true});
    schliesse();
  }
  async function spaeter(){
    try{await speichereWelt()}catch(f){console.warn('Welt:',f.message)}   // eine gewählte Welt gilt auch bei "Später"
    try{await speichereSet()}catch(f){console.warn('Stimmung:',f.message)}
    let geschenkt=false;try{geschenkt=await schenke()}catch(f){console.warn('Geschenk:',f.message)}
    if(geschenkt)await setzeMeta({geschenkHinweis:true});        // die Karte sagt einmal, dass das Haus schon da ist
    const stand=await ladeStand();
    merkeWelt(weltVon(stand));
    if(!hatEintraege(stand))await speichereAktivitaeten([]);         // Später: leere Liste, die Karte und Eintragen zeigen einen ruhigen Hinweis
    await setzeMeta({onboardingFertig:true});
    schliesse();
  }
  knopf.weiter.addEventListener('click',async()=>{
    const liste=sichtbar(),s=liste[z.schritt];
    if(s.vor?.()){zeige();return}
    if(s.vorWeiter){knopf.weiter.disabled=true;try{await s.vorWeiter()}catch(f){console.warn('Welt:',f.message)}knopf.weiter.disabled=false}
    if(z.schritt<liste.length-1){z.schritt++;zeige()}else abschliessen().catch(()=>{knopf.weiter.disabled=false});
  });
  knopf.zurueck.addEventListener('click',()=>{
    const s=sichtbar()[z.schritt];
    if(s.zurueck?.()){zeige();return}
    if(z.schritt>0){z.schritt--;zeige()}
  });
  knopf.spaeter.addEventListener('click',()=>{spaeter().catch(()=>{})});

  for(const c of hintergrund)c.inert=true;
  wurzel.append(el);
  /* Die Welt des Stands ist vorgewählt. Wählbar ist sie nur, solange noch nichts gewachsen ist. */
  ladeStand().then(stand=>{z.welt=z.gespeicherteWelt=weltVon(stand);z.weltWaehlbar=!hatEintraege(stand);z.set=stand.stimmungsSet??null},()=>{z.welt=z.gespeicherteWelt='standard';z.weltWaehlbar=false})
    .then(zeige);
  return el;
}
