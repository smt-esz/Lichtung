/* Ziele eingeben auf drei Wegen: von Hand, Text einfügen, Prompt für die eigene KI.
   Wird im Onboarding und im Ziele-Fach (Plus-Knopf) benutzt. Jedes neue Ziel geht an beiNeu({name, bereich, proWoche?, symbol?}).
   vorhanden(name) sagt, ob es den Namen schon gibt (dann wird das Ziel von Hand abgewiesen). */
import {leseZiele} from '../data/ziele.js';
import {istSicherung} from './einspielen.js';
import {idAusName} from '../data/modell.js';
import {symbol,HAT_SYMBOL,KEIN_SYMBOL} from './symbole.js';
import {schlageVor} from './vorschlag.js';
import {waehleSymbol} from './symbolwahl.js';
import {erstelleZielfeld} from './zielfeld.js';
import {zielPrompt} from './zielprompt.js';
import {kopiere} from './kopieren.js';
import {kuerzHilfe} from './kuerzen.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};

export function symbolFuer(name,gewuenscht){
  if(gewuenscht===KEIN_SYMBOL||(gewuenscht&&HAT_SYMBOL(gewuenscht)))return gewuenscht;
  return schlageVor(name)[0];
}

export function erstelleZieleingabe({beiNeu,vorhanden=()=>false,weg='hand',beiSicherung=null}={}){
  const el=el_('div','zieleingabe');
  const wege=el_('div','wege');wege.setAttribute('role','group');wege.setAttribute('aria-label','Weg wählen');
  const WEGE=[['hand','Von Hand'],['text','Text einfügen'],['prompt','Prompt für meine KI']];
  const tafel=el_('div','wegtafel');
  const zeichneWeg=()=>{
    wege.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.weg===weg)));
    tafel.replaceChildren(weg==='hand'?handWeg():weg==='text'?textWeg():promptWeg());
  };
  for(const [id,name] of WEGE){const b=el_('button','weg',name);b.type='button';b.dataset.weg=id;b.addEventListener('click',()=>{weg=id;zeichneWeg()});wege.append(b)}
  el.append(wege,tafel);

  /* Weg 1: von Hand */
  function handWeg(){
    const box=el_('div','handweg glas');
    box.innerHTML=`<label class="feldname">Name<input type="text" class="obname" maxlength="60" autocomplete="off" autocapitalize="sentences" placeholder="Zum Beispiel Spazieren"></label>
      <p class="kuerzhilfe" hidden><span class="kuerztext">Kürzer passt besser in die Fläche.</span> <button type="button" class="leise klein" data-kuerzen hidden>Kürzen</button></p>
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
    const hilfe=box.querySelector('.kuerzhilfe'),kuerzKnopf=box.querySelector('[data-kuerzen]');
    let vorschlag=null;
    const pruefeLaenge=()=>{
      const h=kuerzHilfe(name.value);
      hilfe.hidden=!h;vorschlag=h?h.vorschlag:null;
      kuerzKnopf.hidden=!vorschlag;
      if(vorschlag)kuerzKnopf.setAttribute('aria-label',`Kürzen zu ${vorschlag}`);
    };
    kuerzKnopf.addEventListener('click',()=>{if(!vorschlag)return;name.value=vorschlag;zeichneSymbol();pruefeLaenge();name.focus()});
    name.addEventListener('input',()=>{meld.textContent='';zeichneSymbol();pruefeLaenge()});
    sb.addEventListener('click',async()=>{
      const w=await waehleSymbol(name.value.trim(),aktuellesSymbol()||null);
      if(w===undefined)return;
      gewaehlt=w===null?KEIN_SYMBOL:w;zeichneSymbol();
    });
    const hinzu=()=>{
      const n=name.value.trim();
      if(!n){meld.textContent='Schreib zuerst einen Namen.';name.focus();return}
      if(vorhanden(n)){meld.textContent='Das steht schon in der Liste.';return}
      const pw=+box.querySelector('.obwoche').value;
      const s=aktuellesSymbol();
      beiNeu({name:n,bereich:box.querySelector('.obbereich').value,...(pw?{proWoche:pw}:{}),...(s?{symbol:s}:{})});
      
      name.value='';pruefeLaenge();gewaehlt=undefined;box.querySelector('.obwoche').value='';zeichneSymbol();meld.textContent='';name.focus();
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
          beiNeu({name:ziel.name,bereich:ziel.bereich,...(ziel.proWoche?{proWoche:ziel.proWoche}:{}),...(s?{symbol:s}:{})});
        }
        feld.leeren();
        meld.textContent=`${ziele.length} Vorhaben übernommen.`+(fremd.length?` Bei ${fremd.join(', ')} kannte die App das Symbol nicht, dort steht ein Vorschlag.`:'');
        
      }catch(f){
        /* v110: Eine Sicherung hier eingefügt (etwa im Onboarding nach einem Neustart): gleich anbieten, sie einzuspielen */
        if(beiSicherung&&istSicherung(feld.text())){
          meld.textContent='Das ist eine ganze Sicherung, keine Liste mit Vorhaben.';
          const ein=el_('button','leise klein','Sicherung einspielen');ein.type='button';ein.dataset.sicherungEin='';
          ein.addEventListener('click',async()=>{try{if(await beiSicherung(feld.text()))feld.leeren()}catch(f2){meld.textContent=f2.message;meld.classList.add('fehler')}});
          meld.append(' ',ein);
        }else{meld.textContent=f.message;meld.classList.add('fehler')}
      }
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
  return {el};
}
