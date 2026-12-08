/* Auswahlfenster für das Symbol einer Aktivität (Glas wie die übrige Oberfläche).
   waehleSymbol(name, aktuell) gibt ein Versprechen zurück:
     Schlüssel (String)  das gewählte Symbol
     null                "Kein Symbol", die Aktivität zeigt dann ihren Anfangsbuchstaben
     undefined           Fenster ohne Wahl geschlossen, nichts ändern
   Oben stehen die Vorschläge aus dem Namen, darunter Suche und alle Kategorien. Auch das Onboarding kann es benutzen. */
import {SYMBOLE,KATEGORIEN} from './symbolliste.js';
import {symbol} from './symbole.js';
import {schlageVor,suche} from './vorschlag.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};
const NACH_KEY=new Map(SYMBOLE.map(s=>[s.k,s]));

export function waehleSymbol(name='',aktuell=null,{sprache='de',wurzel=document.body}={}){
  return new Promise(fertig=>{
    const davor=document.activeElement;
    const hinten=el_('div','symbolwahl');
    hinten.setAttribute('role','dialog');hinten.setAttribute('aria-modal','true');hinten.setAttribute('aria-label','Symbol wählen');
    const blatt=el_('div','swblatt');hinten.append(blatt);

    const kopf=el_('div','swkopf');
    const titel=el_('div','swtitel');
    titel.append(el_('span','swklein','Symbol für'),el_('span','swname',name||'diese Aktivität'));
    const zu=el_('button','leise klein swzu','Schließen');zu.type='button';
    kopf.append(titel,zu);

    const vorschlagBox=el_('section','swgruppe swvorschlag');
    const feld=el_('input','swsuche');feld.type='search';feld.placeholder='Suchen, zum Beispiel Musik';feld.setAttribute('aria-label','Symbole suchen');
    feld.setAttribute('autocomplete','off');feld.setAttribute('autocapitalize','off');feld.setAttribute('enterkeyhint','search');
    const inhalt=el_('div','swinhalt');
    const fuss=el_('div','swfuss');
    const kein=el_('button','leise swkein','Kein Symbol');kein.type='button';
    fuss.append(kein,el_('span','swhinweis','Dann steht der Anfangsbuchstabe.'));
    blatt.append(kopf,vorschlagBox,feld,inhalt,fuss);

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

    const vorschlaege=schlageVor(name,sprache);
    if(vorschlaege.length){vorschlagBox.append(el_('h4',null,'Vorschläge'));const r=el_('div','swraster');r.append(...vorschlaege.map(zelle));vorschlagBox.append(r)}
    else vorschlagBox.hidden=true;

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
      if(e.target===hinten||e.target===zu)return schliesse(undefined);
      if(e.target.closest('.swkein'))return schliesse(null);
      const z=e.target.closest('.swzelle');if(z)schliesse(z.dataset.k);
    });
    document.addEventListener('keydown',taste,true);
    wurzel.append(hinten);
    (vorschlaege.length?hinten.querySelector('.swvorschlag .swzelle'):zu)?.focus({preventScroll:true});
  });
}
