/* Onboarding, Teil Ziele (Paket 7c). Eine Schicht über der App, Schritt für Schritt, ohne Fortschrittsbalken.
   Die Schritte stehen in der Liste SCHRITTE, damit "Welt wählen" (Paket 11) später vorne eingefügt werden kann.
   Ziele einrichten auf drei Wegen: von Hand, Text einfügen, Prompt für die eigene KI. */
import {ladeStand,ladeMeta,setzeMeta,speichereAktivitaeten} from '../data/speicher.js';
import {leseZiele,wendeZieleAn} from '../data/ziele.js';
import {idAusName} from '../data/modell.js';
import {brauchtOnboarding,brauchtMerker,hatEintraege} from '../data/erststart.js';
import {symbol,HAT_SYMBOL,KEIN_SYMBOL} from '../ui/symbole.js';
import {schlageVor} from '../ui/vorschlag.js';
import {waehleSymbol} from '../ui/symbolwahl.js';
import {erstelleZielfeld} from '../ui/zielfeld.js';
import {zielPrompt} from '../ui/zielprompt.js';
import {kopiere} from '../ui/kopieren.js';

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

/* Die Ziele, die im Onboarding gesammelt werden: {name, bereich, proWoche?, symbol?} */
function symbolFuer(name,gewuenscht){
  if(gewuenscht===KEIN_SYMBOL||(gewuenscht&&HAT_SYMBOL(gewuenscht)))return gewuenscht;
  return schlageVor(name)[0];
}

export function oeffneOnboarding({wurzel=document.getElementById('app')||document.body}={}){
  if(wurzel.querySelector(':scope>.onboarding'))return;
  const z={ziele:[],weg:'hand',schritt:0};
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

  /* ---------- Schritte ---------- */
  const SCHRITTE=[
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

      const wege=el_('div','wege');wege.setAttribute('role','group');wege.setAttribute('aria-label','Weg wählen');
      const WEGE=[['hand','Von Hand'],['text','Text einfügen'],['prompt','Prompt für meine KI']];
      const tafel=el_('div','wegtafel');
      const zeichneWeg=()=>{
        wege.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.weg===z.weg)));
        tafel.replaceChildren(z.weg==='hand'?handWeg():z.weg==='text'?textWeg():promptWeg());
      };
      for(const [id,name] of WEGE){const b=el_('button','weg',name);b.type='button';b.dataset.weg=id;b.addEventListener('click',()=>{z.weg=id;zeichneWeg()});wege.append(b)}
      inhalt.append(wege,tafel);

      /* Weg 1: von Hand */
      function handWeg(){
        const box=el_('div','handweg glas');
        box.innerHTML=`<label class="feldname">Name<input type="text" class="obname" maxlength="60" autocomplete="off" autocapitalize="sentences" placeholder="Zum Beispiel Spazieren"></label>
          <div class="handzeile"><button type="button" class="zielsymbol gross" aria-label="Symbol wählen"></button>
            <label class="feldname klein">Bereich<select class="obbereich"><option value="aktivitaet">Aktivität</option><option value="nicht-vergessen">Nicht vergessen</option></select></label>
            <label class="feldname klein">Pro Woche<select class="obwoche"><option value="">ohne</option>${[1,2,3,4,5,6,7].map(n=>`<option value="${n}">${n} mal</option>`).join('')}</select></label></div>
          <div class="knoepfe"><button type="button" class="primary klein" data-hinzu>Hinzufügen</button></div>
          <p class="obmeldung" aria-live="polite"></p>`;
        const name=box.querySelector('.obname'),sb=box.querySelector('.zielsymbol'),meld=box.querySelector('.obmeldung');
        let gewaehlt;                                          // undefined: Vorschlag, Schlüssel oder KEIN_SYMBOL: bewusst gewählt
        const aktuellesSymbol=()=>gewaehlt!==undefined?gewaehlt:schlageVor(name.value)[0];
        const zeichneSymbol=()=>sb.replaceChildren(symbol(idAusName(name.value||'x'),name.value||'?',aktuellesSymbol()));
        zeichneSymbol();
        name.addEventListener('input',()=>{meld.textContent='';zeichneSymbol()});
        sb.addEventListener('click',async()=>{
          const w=await waehleSymbol(name.value.trim(),aktuellesSymbol()||null);
          if(w===undefined)return;
          gewaehlt=w===null?KEIN_SYMBOL:w;zeichneSymbol();
        });
        const hinzu=()=>{
          const n=name.value.trim();
          if(!n){meld.textContent='Schreib zuerst einen Namen.';name.focus();return}
          if(z.ziele.some(x=>x.name.toLowerCase()===n.toLowerCase())){meld.textContent='Das steht schon in der Liste.';return}
          const pw=+box.querySelector('.obwoche').value;
          const s=aktuellesSymbol();
          fuegeHinzu({name:n,bereich:box.querySelector('.obbereich').value,...(pw?{proWoche:pw}:{}),...(s?{symbol:s}:{})});
          zeichneListe();neuZeichnen();
          name.value='';gewaehlt=undefined;box.querySelector('.obwoche').value='';zeichneSymbol();meld.textContent='';name.focus();
        };
        box.querySelector('[data-hinzu]').addEventListener('click',hinzu);
        name.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();hinzu()}});
        return box;
      }

      /* Weg 2: Text einfügen (dieselbe Logik wie "Ziele einspielen" unter Sichern) */
      function textWeg(){
        const box=el_('div','textweg glas');
        box.append(el_('p','obtext klein','Füge hier den Textblock ein, den deine KI dir gegeben hat.'));
        const feld=erstelleZielfeld({zeilen:5});
        const meld=el_('p','obmeldung');meld.setAttribute('aria-live','polite');
        const b=el_('button','primary klein','Übernehmen');b.type='button';
        b.addEventListener('click',()=>{
          meld.classList.remove('fehler');
          try{
            const ziele=leseZiele(feld.text());
            const fremd=[];
            for(const ziel of ziele){
              if(ziel.symbol&&ziel.symbol!==KEIN_SYMBOL&&!HAT_SYMBOL(ziel.symbol))fremd.push(ziel.name);
              const s=symbolFuer(ziel.name,ziel.symbol);
              fuegeHinzu({name:ziel.name,bereich:ziel.bereich,...(ziel.proWoche?{proWoche:ziel.proWoche}:{}),...(s?{symbol:s}:{})});
            }
            feld.leeren();
            meld.textContent=`${ziele.length} ${ziele.length===1?'Ziel':'Ziele'} übernommen.`+(fremd.length?` Bei ${fremd.join(', ')} kannte die App das Symbol nicht, dort steht ein Vorschlag.`:'');
            zeichneListe();neuZeichnen();
          }catch(f){meld.textContent=f.message;meld.classList.add('fehler')}
        });
        box.append(feld.el,b,meld);
        return box;
      }

      /* Weg 3: Prompt für die eigene KI */
      function promptWeg(){
        const box=el_('div','promptweg glas');
        box.append(el_('p','obtext klein','Das geht mit jeder KI, die du schon benutzt. Kopiere den Prompt, füge ihn dort ein und erzähl in Ruhe, was dir wichtig ist. Am Ende gibt dir die KI einen Textblock. Den kopierst du und fügst ihn bei "Text einfügen" ein.'));
        const b=el_('button','primary klein','Prompt für meine KI kopieren');b.type='button';b.dataset.prompt='';
        const meld=el_('p','obmeldung');meld.setAttribute('aria-live','polite');
        const feld=el_('textarea','schluesseltext');feld.rows=6;feld.readOnly=true;feld.hidden=true;feld.setAttribute('aria-label','Prompt für meine KI');
        b.addEventListener('click',async()=>{
          const text=zielPrompt();
          if(await kopiere(text)){feld.hidden=true;meld.textContent='Kopiert. Jetzt in deiner KI einfügen.'}
          else{feld.value=text;feld.hidden=false;feld.focus();feld.select();meld.textContent='Zum Kopieren markiert. Auf dem iPhone: lange tippen, Kopieren.'}
        });
        box.append(b,meld,feld);
        return box;
      }
      zeichneWeg();
    }},
    {id:'fertig',weiter:'Zur Lichtung',zeige(){
      const n=z.ziele.length;
      inhalt.append(el_('h2',null,'Fertig'),
        el_('p','obtext',`${n} ${n===1?'Ziel steht':'Ziele stehen'} bereit. Symbole und Wochenzahlen änderst du später im Rückblick, ganz unten. Neue Ziele spielst du dort unter "Sichern" ein.`),
        el_('p','obtext','Es gibt keine Pflicht. Heute etwas antippen reicht, und auch das nur, wenn du magst.'));
    }}
  ];

  /* ---------- Ablauf ---------- */
  function zeige(){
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
    const s=SCHRITTE[z.schritt];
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
    if(!hatEintraege(stand))await speichereAktivitaeten([]);         // Später: leere Liste, die Karte und Eintragen zeigen einen ruhigen Hinweis
    await setzeMeta({onboardingFertig:true});
    schliesse();
  }
  knopf.weiter.addEventListener('click',()=>{
    if(z.schritt<SCHRITTE.length-1){z.schritt++;zeige()}else abschliessen().catch(()=>{knopf.weiter.disabled=false});
  });
  knopf.zurueck.addEventListener('click',()=>{if(z.schritt>0){z.schritt--;zeige()}});
  knopf.spaeter.addEventListener('click',()=>{spaeter().catch(()=>{})});

  for(const c of hintergrund)c.inert=true;
  wurzel.append(el);
  zeige();
  return el;
}
