/* Rechenkern des Rückblicks (Paket 7): Woche und Logbuch aus einem Stand.
   Reine Funktionen, kein DOM. Alles rechnet mit Tagesschlüsseln 'JJJJ-MM-TT' im logischen Tag
   (Tagesgrenze 4 Uhr, siehe tag.js): Eingetragen wird schon unter dem logischen Tag, hier wird nur gelesen.
   Keine Ziele, keine Serien, kein Vergleich. Eine leere Woche ist eine leere Woche. */
import {tagPlus} from './tag.js';

const alsDatum=k=>{const [j,m,t]=k.split('-').map(Number);return new Date(j,m-1,t,12)};

/* Montag der Woche, in der der Tag liegt */
export function wochenStart(tag){
  const wt=alsDatum(tag).getDay();            // 0 = Sonntag
  return tagPlus(tag,-((wt+6)%7));
}

/* Die Aktivitäten eines Eintrags: ohne Doppelte, in der Reihenfolge der Liste (nicht der Reihenfolge des Antippens).
   Eine unbekannte id (sollte nicht vorkommen) bleibt sichtbar, statt zu verschwinden. */
function aktivitaetenVon(stand,eintrag){
  const pos=new Map(stand.aktivitaeten.map((a,i)=>[a.id,i]));
  const ids=[...new Set(eintrag?.erledigt||[])];
  ids.sort((a,b)=>(pos.has(a)?pos.get(a):1e9)-(pos.has(b)?pos.get(b):1e9));
  return ids.map(id=>{
    const a=stand.aktivitaeten.find(x=>x.id===id);
    return a?{id,name:a.name,bereich:a.bereich,aktiv:a.aktiv,symbol:a.symbol,proWoche:a.proWoche}:{id,name:id,bereich:'aktivitaet',aktiv:false};
  });
}

/* Eine Woche (Montag bis Sonntag). `heute` ist der logische Tag; Tage danach sind noch nicht dran. */
export function woche(stand,start,heute){
  const tage=[], zaehler=new Map();
  for(let i=0;i<7;i++){
    const datum=tagPlus(start,i), e=stand.eintraege[datum]||null;
    const akt=aktivitaetenVon(stand,e);
    for(const a of akt)zaehler.set(a.id,(zaehler.get(a.id)||0)+1);
    tage.push({datum,zukunft:datum>heute,stimmung:e?e.stimmung:null,aktivitaeten:akt,gedanke:e?e.gedanke:'',hatEintrag:!!e});
  }
  /* Anzahl je Aktivität in Reihenfolge der Liste, nur was in der Woche vorkam */
  const summen=aktivitaetenVon(stand,{erledigt:[...zaehler.keys()]}).map(a=>({...a,anzahl:zaehler.get(a.id)}));
  /* Raster: eine Zeile je aktive Aktivität (auch ohne Eintrag in der Woche, damit die Plätze gleich bleiben)
     und je ausgeblendete, die in der Woche vorkam. Pro Zeile sieben Wahrheitswerte, einer je Tag. */
  const bekannt=new Set(stand.aktivitaeten.map(a=>a.id));
  const ids=[...stand.aktivitaeten.filter(a=>a.aktiv||zaehler.has(a.id)).map(a=>a.id),...[...zaehler.keys()].filter(id=>!bekannt.has(id))];
  const zeilen=ids.map(id=>({...aktivitaetenVon(stand,{erledigt:[id]})[0],anzahl:zaehler.get(id)||0,tage:tage.map(t=>t.aktivitaeten.some(a=>a.id===id))}));
  return {start,ende:tagPlus(start,6),tage,summen,zeilen};
}

/* Früheste Woche, in die man zurückblättern kann: die mit dem ältesten Eintrag, sonst die gerade laufende */
export function fruehesterWochenStart(stand,heute){
  const ks=Object.keys(stand.eintraege).sort();
  return wochenStart(ks.length?ks[0]:heute);
}

/* Logbuch: alle Einträge mit Inhalt, neueste zuerst */
export function logbuch(stand){
  return Object.keys(stand.eintraege).sort().reverse().map(k=>{
    const e=stand.eintraege[k];
    return {datum:k,stimmung:e.stimmung,aktivitaeten:aktivitaetenVon(stand,e),gedanke:e.gedanke||''};
  }).filter(x=>x.stimmung!=null||x.aktivitaeten.length||x.gedanke.trim());
}

/* Gedanke in Kurzform: ein Absatz, am Wortende gekürzt */
export function kurz(text,max=90){
  const t=String(text||'').replace(/\s+/g,' ').trim();
  if(t.length<=max)return t;
  const s=t.slice(0,max), i=s.lastIndexOf(' ');
  return (i>max*.5?s.slice(0,i):s).replace(/[\s,;:.]+$/,'')+'…';
}
