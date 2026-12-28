/* Auswahlfenster für das Symbol einer Aktivität (Glas wie die übrige Oberfläche).
   waehleSymbol(name, aktuell) gibt ein Versprechen zurück:
     Schlüssel (String)  das gewählte Symbol
     null                "Kein Symbol", die Aktivität zeigt dann ihren Anfangsbuchstaben
     undefined           Fenster ohne Wahl geschlossen, nichts ändern
   Mit pruefeName (v165) steht oben der Name zum Ändern. Dann kommt {symbol, name} zurück: symbol wie oben, name ist geprüft.
   pruefeName(name) gibt null oder einen Satz zurück, was nicht geht. Escape verwirft beides.
   Oben stehen die Vorschläge aus dem Namen, darunter Suche und alle Kategorien. Auch das Onboarding kann es benutzen. */
import {SYMBOLE,KATEGORIEN} from './symbolliste.js';
import {symbol} from './symbole.js';
import {schlageVor,suche} from './vorschlag.js';
import {kuerzHilfe} from './kuerzen.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};
const NACH_KEY=new Map(SYMBOLE.map(s=>[s.k,s]));

export function waehleSymbol(name='',aktuell=null,{sprache='de',wurzel=document.body,pruefeName=null}={}){
  return new Promise(fertig=>{
    const davor=document.activeElement;
    const hinten=el_('div','symbolwahl');
    hinten.setAttribute('role','dialog');hinten.setAttribute('aria-modal','true');hinten.setAttribute('aria-label',pruefeName?'Name und Symbol ändern':'Symbol wählen');
    const blatt=el_('div','swblatt');hinten.append(blatt);

    const kopf=el_('div','swkopf');
    const titel=el_('div','swtitel');
    const zu=el_('button','leise klein swzu',pruefeName?'Fertig':'Schließen');zu.type='button';
    const namensfeld=pruefeName?el_('input','swnamensfeld'):null;
    const hinweis=el_('p','swnamenshinweis');hinweis.setAttribute('aria-live','polite');hinweis.hidden=true;
    if(namensfeld){
      const label=el_('label','swtitel');titel.replaceWith(label);
      namensfeld.type='text';namensfeld.maxLength=60;namensfeld.value=name;namensfeld.setAttribute('autocomplete','off');namensfeld.setAttribute('autocapitalize','sentences');namensfeld.setAttribute('enterkeyhint','done');
      label.append(el_('span','swklein','Name'),namensfeld);kopf.append(label,zu);
    }else{
      titel.append(el_('span','swklein','Symbol für'),el_('span','swname',name||'diese Aktivität'));
      kopf.append(titel,zu);
    }
    const neuerName=()=>namensfeld.value.replace(/\s+/g,' ').trim();
    const zeigeHinweis=(text,istFehler=false)=>{hinweis.replaceChildren(...(text?[text]:[]));hinweis.hidden=!text;hinweis.classList.toggle('fehler',istFehler);namensfeld.setAttribute('aria-invalid',String(istFehler))};
    /* Prüft den Namen. Geht er nicht, steht da warum, und das Fenster bleibt offen. */
    const nameGeht=()=>{if(!namensfeld)return true;const f=neuerName()===name.trim()?null:pruefeName(neuerName());if(f){zeigeHinweis(f,true);namensfeld.focus()}return !f};

    const vorschlagBox=el_('section','swgruppe swvorschlag');
    const feld=el_('input','swsuche');feld.type='search';feld.placeholder='Suchen, zum Beispiel Musik';feld.setAttribute('aria-label','Symbole suchen');
    feld.setAttribute('autocomplete','off');feld.setAttribute('autocapitalize','off');feld.setAttribute('enterkeyhint','search');
    const inhalt=el_('div','swinhalt');
    const fuss=el_('div','swfuss');
    const kein=el_('button','leise swkein','Kein Symbol');kein.type='button';
    fuss.append(kein,el_('span','swhinweis','Dann steht der Anfangsbuchstabe.'));
    blatt.append(kopf,...(namensfeld?[hinweis]:[]),vorschlagBox,feld,inhalt,fuss);

    const zelle=k=>{
      const s=NACH_KEY.get(k);
      const b=el_('button','swzelle');b.type='button';b.dataset.k=k;
      b.setAttribute('aria-label',s[sprache][0]);if(k===aktuell){b.classList.add('gewaehlt');b.setAttribute('aria-pressed','true')}
      b.append(symbol(null,'',k),el_('span','swbeschr',s[sprache][0]));
      return b;
    };
    const gruppe=(titelText,schluessel)=>{
      const g=el_('section','swgruppe');
      if(titelText)g.append(el_('h4',null,titelText));
      const raster=el_('div','swraster');raster.append(...schluessel.map(zelle));g.append(raster);return g;
    };

    let vorschlaege=[];
    const zeichneVorschlaege=n=>{
      vorschlaege=schlageVor(n,sprache);vorschlagBox.replaceChildren();vorschlagBox.hidden=!vorschlaege.length;
      if(vorschlaege.length){vorschlagBox.append(el_('h4',null,'Vorschläge'));const r=el_('div','swraster');r.append(...vorschlaege.map(zelle));vorschlagBox.append(r)}
    };
    zeichneVorschlaege(name);
    namensfeld?.addEventListener('input',()=>{
      const h=kuerzHilfe(neuerName());zeigeHinweis(h?'Kürzer passt besser in die Fläche.':'');
      if(h?.vorschlag){const k=el_('button','leise klein','Kürzen');k.type='button';k.setAttribute('aria-label',`Kürzen zu ${h.vorschlag}`);
        k.addEventListener('click',()=>{namensfeld.value=h.vorschlag;namensfeld.dispatchEvent(new Event('input'));namensfeld.focus()});hinweis.append(' ',k)}
      zeichneVorschlaege(neuerName())});
    namensfeld?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ende(undefined)}});

    function zeichne(){
      inhalt.replaceChildren();
      const q=feld.value.trim();
      if(q){
        const treffer=suche(q,sprache);
        if(treffer.length)inhalt.append(gruppe(null,treffer));
        else inhalt.append(el_('p','swleer','Dazu gibt es kein Symbol. Anderes Wort probieren oder unten "Kein Symbol" wählen.'));
        return;
      }
      for(const [id,n] of KATEGORIEN){
        const k=SYMBOLE.filter(s=>s.kat===id).map(s=>s.k);
        if(k.length)inhalt.append(gruppe(n,k));
      }
    }
    zeichne();
    feld.addEventListener('input',zeichne);

    let offen=true;
    const schliesse=ergebnis=>{
      if(!offen)return;offen=false;
      document.removeEventListener('keydown',taste,true);
      hinten.classList.add('zu');
      setTimeout(()=>hinten.remove(),160);
      try{davor?.focus?.({preventScroll:true})}catch{}
      fertig(ergebnis);
    };
    /* Fertig, Symbol gewählt oder daneben getippt: der Name kommt mit, sofern er geht */
    const ende=wahl=>{if(nameGeht())schliesse(namensfeld?{symbol:wahl,name:neuerName()}:wahl)};
    const taste=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();schliesse(undefined)}
      else if(e.key==='Tab'){                                   // Fokus bleibt im Fenster
        const f=[...hinten.querySelectorAll('button,input')].filter(x=>!x.closest('[hidden]'));
        if(!f.length)return;const a=f[0],z=f[f.length-1];
        if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
        else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
      }
    };
    hinten.addEventListener('click',e=>{
      if(e.target===hinten||e.target===zu)return ende(undefined);
      if(e.target.closest('.swkein'))return ende(null);
      const z=e.target.closest('.swzelle');if(z)ende(z.dataset.k);
    });
    document.addEventListener('keydown',taste,true);
    wurzel.append(hinten);
    (vorschlaege.length?hinten.querySelector('.swvorschlag .swzelle'):zu)?.focus({preventScroll:true});
  });
}
