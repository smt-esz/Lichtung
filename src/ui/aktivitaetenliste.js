/* "Aktivitäten und Symbole": ruhige Liste im Fach unten im Rückblick. Antippen öffnet das Fenster für Name und Symbol, die Wahl wird sofort gespeichert.
   Ausgeblendete Aktivitäten stehen darunter und behalten ihr Symbol. Dazu der Knopf, der alle Symbolschlüssel zum Kopieren ausgibt. */
import {passeSpaeter} from './passeein.js';
import {ladeStand,speichereAktivitaeten} from '../data/speicher.js';
import {namensFehler} from '../data/ziele.js';
import {symbol,symbolVon,KEIN_SYMBOL} from './symbole.js';
import {waehleSymbol} from './symbolwahl.js';
import {schluesselText} from './symbolliste.js';
import {kopiere} from './kopieren.js';
import {oeffneZielFenster} from './zielfenster.js';
import {oeffneOnboarding} from '../views/onboarding.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};


export function erstelleAktivitaetenListe({beiAenderung=null}={}){
  const el=el_('section','aktliste');el.setAttribute('aria-label','Aktivitäten und Symbole');
  el.innerHTML=`<div class="akttitel"><h3>Aktivitäten und Symbole</h3><button type="button" class="plus" data-neu aria-label="Vorhaben hinzufügen"><span aria-hidden="true">+</span></button></div>
    <div class="aktleer" hidden><p>Noch keine Vorhaben. Mit dem Plus legst du eins an, oder du richtest gleich mehrere ein.</p><button type="button" class="leise" data-einrichten>Vorhaben einrichten</button></div>
    <p class="akthinweis">Auf den Namen tippen, um Namen oder Symbol zu ändern. Rechts: wie oft pro Woche, freiwillig, nur im Rückblick sichtbar.</p>
    <ul class="aktzeilen"></ul>
    <p class="ausgeblendet-titel" hidden>Ausgeblendet</p>
    <ul class="aktzeilen aus" hidden></ul>
    <div class="knoepfe"><button type="button" class="leise" data-kopieren>Symbolschlüssel kopieren</button></div>
    <p class="aktmeldung" aria-live="polite"></p>
    <textarea class="schluesseltext" rows="6" readonly hidden aria-label="Symbolschlüssel"></textarea>`;
  const q=s=>el.querySelector(s);
  let stand=null;

  const zeile=a=>{
    const li=el_('li');
    const b=el_('button','aktzeile');b.type='button';b.dataset.id=a.id;
    b.setAttribute('aria-label',`${a.name}, Name und Symbol ändern`);
    b.append(symbol(a.id,a.name,a.symbol),el_('span','text passe',a.name));
    /* Wochenzahl: freiwillig, wirkt nur auf die Anzeige im Rückblick ("2 von 3") */
    const w=el_('label','wochenziel');
    const sel=document.createElement('select');sel.dataset.id=a.id;sel.setAttribute('aria-label',`${a.name}, Zahl pro Woche`);
    sel.innerHTML=`<option value="">Ohne Zahl</option>${[1,2,3,4,5,6,7].map(n=>`<option value="${n}">${n}× pro Woche</option>`).join('')}`;
    sel.value=a.proWoche!=null?String(a.proWoche):'';
    w.append(sel);
    li.append(b,w);return li;
  };

  async function auffrischen(){
    stand=await ladeStand();
    const aktiv=stand.aktivitaeten.filter(a=>a.aktiv),aus=stand.aktivitaeten.filter(a=>!a.aktiv);
    q('.aktzeilen:not(.aus)').replaceChildren(...aktiv.map(zeile));
    q('.aktzeilen.aus').replaceChildren(...aus.map(zeile));
    q('.aktzeilen.aus').hidden=q('.ausgeblendet-titel').hidden=!aus.length;
    /* v118 (Wunsch des Nutzers): auch ohne Vorhaben bleibt das Fach da, mit Plus und Einrichten (vorher war es leer) */
    const leer=!stand.aktivitaeten.length;
    q('.aktleer').hidden=!leer;q('.akthinweis').hidden=leer;q('.knoepfe').hidden=leer;q('.aktzeilen').hidden=leer;
    passeSpaeter();
  }

  el.addEventListener('change',async e=>{
    const sel=e.target.closest('.wochenziel select');if(!sel||!stand)return;
    const n=sel.value===''?null:+sel.value;
    const neu=stand.aktivitaeten.map(x=>{
      if(x.id!==sel.dataset.id)return x;
      const {proWoche:_alt,...rest}=x;
      return n==null?rest:{...rest,proWoche:n};
    });
    await speichereAktivitaeten(neu);
    await auffrischen();
    beiAenderung?.();
  });

  el.addEventListener('click',async e=>{
    const melde=t=>{q('.aktmeldung').textContent=t};
    if(e.target.closest('[data-einrichten]')){oeffneOnboarding();return}
    if(e.target.closest('[data-neu]')){oeffneZielFenster({beiAenderung:async()=>{await auffrischen();beiAenderung?.()}});return}
    if(e.target.closest('[data-kopieren]')){
      const text=schluesselText(),feld=q('.schluesseltext');
      if(await kopiere(text)){feld.hidden=true;melde('Kopiert. Du kannst die Liste Claude beim Einsprechen mitgeben.')}
      else{feld.value=text;feld.hidden=false;feld.focus();feld.select();melde('Zum Kopieren markiert. Auf dem iPhone: lange tippen, Kopieren.')}
      return;
    }
    const b=e.target.closest('.aktzeile');if(!b)return;
    const a=stand.aktivitaeten.find(x=>x.id===b.dataset.id);if(!a)return;
    const erg=await waehleSymbol(a.name,symbolVon(a),{pruefeName:n=>namensFehler(stand.aktivitaeten,stand.aktivitaeten.find(x=>x.id===a.id),n)});
    if(!erg||(erg.symbol===undefined&&erg.name===a.name))return;
    const neu=stand.aktivitaeten.map(x=>x.id!==a.id?x:{...x,name:erg.name,...(erg.symbol===undefined?{}:{symbol:erg.symbol??KEIN_SYMBOL})});
    await speichereAktivitaeten(neu);
    melde('');
    await auffrischen();
    beiAenderung?.();
  });
  return {el,auffrischen};
}
