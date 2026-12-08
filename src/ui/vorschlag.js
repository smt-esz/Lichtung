/* Symbol-Vorschlag aus dem Namen einer Aktivität, und Suche in der Bibliothek. Reine Funktionen ohne DOM.
   Es wird nie alles treffen. Ohne Treffer kommt eine leere Liste, dann bleibt die Auswahl von Hand oder der Anfangsbuchstabe. */
import {SYMBOLE,KATEGORIEN} from './symbolliste.js';

/* Zwei Faltungen: "ae/oe/ue" (Gitarrenuebung) und "a/o/u" (Läufe wird laufe). Verglichen wird in beiden. */
const klein=s=>String(s??'').toLocaleLowerCase('de-DE');
const reinige=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export const normalisiere=s=>reinige(klein(s).replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss'));
const normalisiere2=s=>reinige(klein(s).replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss'));
const faltungen=s=>{const a=normalisiere(s),b=normalisiere2(s);return a===b?[a]:[a,b]};

/* einfache Endungen weg: laufen, laufe, läufe -> lauf */
const ENDUNGEN=['ungen','en','er','es','e','n','s'];
export const stamm=w=>{
  for(const e of ENDUNGEN)if(w.length-e.length>=3&&w.endsWith(e))return w.slice(0,-e.length);
  return w;
};

/* Allgemeine Wörter, die zu vielen Namen gehören ("Spanisch lernen", "Tagebuch schreiben"): Sie zählen etwas weniger als das besondere Wort daneben */
const GENERISCH=new Set(['lernen','ueben','machen','gehen','fahren','spielen','schreiben','arbeit','pause','zeit','training','sport']);

/* Stichwörter einmal vorbereiten */
const VORRAT=SYMBOLE.map((s,reihe)=>({k:s.k,kat:s.kat,reihe,
  woerter:['de','en'].flatMap(sprache=>s[sprache].map((text,i)=>({sprache,erstes:i===0,generisch:GENERISCH.has(normalisiere(text)),
    f:faltungen(text).map(p=>({phrase:p,teile:p.split(' '),stamm:p.split(' ').map(stamm).join(' ')}))})))}));

/* Wie gut passt ein Stichwort (in einer Faltung) auf den Namen? 0 = gar nicht */
function passt(name,kw){
  const N=name.phrase,Wn=name.teile;
  const K=kw.phrase,Wk=kw.teile;
  if(N===K)return 100;
  if(Wk.length>1){
    if((' '+N+' ').includes(' '+K+' '))return 90;
    if(Wk.every(t=>Wn.some(w=>w===t||stamm(w)===stamm(t))))return 78;
    return 0;
  }
  let beste=0;
  for(const w of Wn){
    if(w===K&&K.length>=3)beste=Math.max(beste,85);
    else if(w.length>=3&&K.length>=3&&stamm(w)===stamm(K))beste=Math.max(beste,75);
    else if(w.length>=4&&K.startsWith(w)&&K.length-w.length<=2)beste=Math.max(beste,70);   // "lauf" -> laufen
    else if(K.length>=5&&w.startsWith(K))beste=Math.max(beste,65);                          // Gitarrenuebung -> gitarre
  }
  return beste;
}

function bewerte(name,sprache,schwelle){
  const faltN=faltungen(name).map(p=>({phrase:p,teile:p.split(' ')}));
  if(!faltN[0].phrase)return [];
  const ergebnis=[];
  for(const s of VORRAT){
    let punkte=0,treffer=0;
    for(const kw of s.woerter){
      const gewicht=(kw.sprache===sprache?1:.85)*(kw.erstes?1:.97)*(kw.generisch?.9:1);
      let b=0;
      for(const f of kw.f)for(const n of faltN)b=Math.max(b,passt(n,f));
      if(b>=schwelle){treffer++;punkte=Math.max(punkte,b*gewicht)}
    }
    if(treffer)ergebnis.push({k:s.k,punkte:punkte+Math.min(treffer-1,2)*2,reihe:s.reihe});
  }
  return ergebnis.sort((a,b)=>b.punkte-a.punkte||a.reihe-b.reihe);
}

/* Bis zu drei Schlüssel, bestes zuerst. Sprache bestimmt, welche Stichwörter etwas stärker zählen ('de' oder 'en'). */
export function schlageVor(name,sprache='de'){
  return bewerte(name,sprache,60).slice(0,3).map(e=>e.k);
}

/* Suchfeld im Auswahlfenster: Eingabe tippt sich zusammen, deshalb zählt auch der Wortanfang und Enthaltenes.
   Leere Eingabe ergibt alle Symbole in der Reihenfolge der Liste. */
export function suche(text,sprache='de'){
  const q=faltungen(text);
  if(!q[0])return SYMBOLE.map(s=>s.k);
  const ergebnis=[];
  for(const s of VORRAT){
    let punkte=0;
    for(const kw of s.woerter){
      const gewicht=(kw.sprache===sprache?1:.85)*(kw.erstes?1:.97);
      for(const f of kw.f){
        for(const p of q){
          let b=0;
          if(f.phrase===p)b=100;
          else if(f.teile.some(t=>t===p))b=90;
          else if(p.length>=2&&f.teile.some(t=>t.startsWith(p)))b=75;
          else if(p.length>=3&&f.phrase.includes(p))b=55;
          punkte=Math.max(punkte,b*gewicht);
        }
      }
    }
    if(s.k.includes(q[0].replace(/ /g,'-'))&&punkte<50)punkte=50;
    if(punkte>=50)ergebnis.push({k:s.k,punkte,reihe:s.reihe});
  }
  return ergebnis.sort((a,b)=>b.punkte-a.punkte||a.reihe-b.reihe).map(e=>e.k);
}

export const kategorieVon=k=>{const s=SYMBOLE.find(x=>x.k===k);return s?KATEGORIEN.find(c=>c[0]===s.kat)?.[1]??null:null};
