/* Fenster "Ziele hinzufügen" im Ziele-Fach (Paket 10b): dieselben drei Wege wie im Onboarding, jedes Ziel wird sofort gespeichert. */
import {ladeStand,speichereAktivitaeten} from '../data/speicher.js';
import {fuegeZielHinzu} from '../data/ziele.js';
import {erstelleZieleingabe} from './zieleingabe.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};

export function oeffneZielFenster({beiAenderung=null}={}){
  if(document.querySelector('.zielfenster'))return;
  const davor=document.activeElement;
  const hinten=el_('div','symbolwahl zielfenster');
  hinten.setAttribute('role','dialog');hinten.setAttribute('aria-modal','true');hinten.setAttribute('aria-label','Vorhaben hinzufügen');
  const blatt=el_('div','swblatt');hinten.append(blatt);
  const kopf=el_('div','swkopf');
  const titel=el_('div','swtitel');titel.append(el_('span','swklein','Vorhaben'),el_('span','swname','Neu hinzufügen'));
  const zu=el_('button','leise klein swzu','Fertig');zu.type='button';
  kopf.append(titel,zu);
  const neu=el_('ul','zielzeilen zfneu');neu.setAttribute('aria-label','Gerade hinzugefügt');
  const meld=el_('p','obmeldung');meld.setAttribute('aria-live','polite');
  let namen=new Set();
  let kette=Promise.resolve();                    // mehrere Ziele auf einmal (Text einfügen) nacheinander speichern, sonst geht eins verloren
  const eingabe=erstelleZieleingabe({
    vorhanden:n=>namen.has(n.toLowerCase()),
    beiNeu:ziel=>{
      namen.add(ziel.name.toLowerCase());
      kette=kette.then(async()=>{
        const stand=await ladeStand();
        const {aktivitaeten}=fuegeZielHinzu(stand.aktivitaeten,ziel);
        await speichereAktivitaeten(aktivitaeten);
        beiAenderung?.();
      }).catch(f=>{meld.textContent='Das hat nicht geklappt: '+f.message});
      zeigeNeu(ziel);
    }
  });
  function zeigeNeu(ziel){
    {
      namen.add(ziel.name.toLowerCase());
      const li=el_('li','zielzeile'),m=el_('span','mitte');
      m.append(el_('span','text',ziel.name));
      const zusatz=[ziel.proWoche?`${ziel.proWoche}× pro Woche`:'',ziel.bereich==='nicht-vergessen'?'nicht vergessen':''].filter(Boolean).join(', ');
      if(zusatz)m.append(el_('span','zusatz',zusatz));
      li.append(m);neu.append(li);
      meld.textContent='Gespeichert.';
    }
  }
  const inhalt=el_('div','swinhalt');inhalt.append(eingabe.el,neu,meld);
  blatt.append(kopf,inhalt);
  /* schon vorhandene aktive Namen abweisen */
  ladeStand().then(s=>{for(const a of s.aktivitaeten)if(a.aktiv)namen.add(a.name.toLowerCase())}).catch(()=>{});
  const schliesse=()=>{hinten.remove();document.removeEventListener('keydown',taste);davor?.focus?.()};
  const taste=e=>{if(e.key==='Escape')schliesse()};
  document.addEventListener('keydown',taste);
  zu.addEventListener('click',schliesse);
  hinten.addEventListener('click',e=>{if(e.target===hinten)schliesse()});
  document.body.append(hinten);
  hinten.querySelector('.obname')?.focus();
}
