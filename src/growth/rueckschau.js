/* Rückschau (Paket 10b): Gedankenblasen, Monatsmosaik, Suche und "Vor einem Monat". Ersetzt das lange Logbuch.
   Reine Funktionen, kein DOM. Tagesschlüssel 'JJJJ-MM-TT' im logischen Tag. Nichts wird gezählt oder bewertet. */
import {tagPlus} from './tag.js';
import {zahlAus} from './zufall.js';
import {kurz} from './rueckblick.js';

const alsDatum=k=>{const [j,m,t]=k.split('-').map(Number);return new Date(j,m-1,t,12)};
const schluessel=(j,m,t)=>`${j}-${String(m).padStart(2,'0')}-${String(t).padStart(2,'0')}`;
const hatText=e=>!!(e&&String(e.gedanke||'').trim());

/* Gedankenblasen: eine Auswahl der Gedanken aus den letzten Wochen. Feste Wahl nach Tag und "salz",
   sie bleibt also den ganzen Tag gleich, bis jemand neu mischt (salz hochzählt). Gibt es zu wenige, wird weiter zurückgegriffen. */
export function gedankenBlasen(stand,heute,{tage=35,max=4,salz=0}={}){
  const alle=Object.keys(stand.eintraege).filter(k=>k<=heute&&hatText(stand.eintraege[k])).sort();
  const grenze=tagPlus(heute,-tage);
  let pool=alle.filter(k=>k>=grenze);
  if(pool.length<max)pool=alle;
  const gemischt=pool.map(k=>({k,z:zahlAus(`blase|${heute}|${salz}|${k}`)})).sort((a,b)=>a.z-b.z).slice(0,max);
  return gemischt.sort((a,b)=>b.k.localeCompare(a.k)).map(({k})=>({datum:k,text:kurz(stand.eintraege[k].gedanke,80),...(stand.eintraege[k].frage?{frage:kurz(stand.eintraege[k].frage,70)}:{})}));
}

/* Ein Monat als Raster, Wochen von Montag bis Sonntag. null steht für Zellen außerhalb des Monats. */
export function monatsRaster(stand,jahr,monat,heute){
  const erster=new Date(jahr,monat-1,1,12);
  const lueckeVorn=(erster.getDay()+6)%7;
  const tageImMonat=new Date(jahr,monat,0).getDate();
  const zellen=[];
  for(let i=0;i<lueckeVorn;i++)zellen.push(null);
  for(let t=1;t<=tageImMonat;t++){
    const k=schluessel(jahr,monat,t),e=stand.eintraege[k];
    zellen.push({datum:k,tag:t,stimmung:e?.stimmung??null,gedanke:hatText(e),
      eintrag:!!e&&(e.stimmung!=null||(e.erledigt?.length>0)||hatText(e)),zukunft:k>heute,heute:k===heute});
  }
  while(zellen.length%7)zellen.push(null);
  const wochen=[];
  for(let i=0;i<zellen.length;i+=7)wochen.push(zellen.slice(i,i+7));
  return wochen;
}

/* Frühester Monat mit Einträgen, sonst der laufende */
export function fruehesterMonat(stand,heute){
  const ks=Object.keys(stand.eintraege).sort();
  const [j,m]=(ks.length?ks[0]:heute).split('-').map(Number);
  return {j,m};
}
export const monatPlus=({j,m},n)=>{const d=new Date(j,m-1+n,1,12);return {j:d.getFullYear(),m:d.getMonth()+1}};
export const monatVon=tag=>{const [j,m]=tag.split('-').map(Number);return {j,m}};

/* Suche im Gedanken und in den Namen der Aktivitäten, neueste zuerst. Groß und klein egal, ä gilt als ä. */
const glatt=t=>String(t||'').toLocaleLowerCase('de');
export function sucheText(stand,text,max=8){
  const q=glatt(text).trim();
  if(q.length<2)return {treffer:[],mehr:0};
  const namen=new Map(stand.aktivitaeten.map(a=>[a.id,a.name]));
  const alle=[];
  for(const k of Object.keys(stand.eintraege).sort().reverse()){
    const e=stand.eintraege[k];
    const gedanke=String(e.gedanke||'').replace(/\s+/g,' ').trim();
    const imGedanke=glatt(gedanke).includes(q);
    const ids=(e.erledigt||[]).filter(id=>glatt(namen.get(id)).includes(q));
    if(!imGedanke&&!ids.length)continue;
    let ausschnitt='';
    if(gedanke){
      const i=imGedanke?glatt(gedanke).indexOf(q):0;
      const von=Math.max(0,i-30);
      ausschnitt=(von>0?'…':'')+kurz(gedanke.slice(von),80);
    }
    alle.push({datum:k,text:ausschnitt,aktivitaeten:ids.map(id=>namen.get(id))});
  }
  return {treffer:alle.slice(0,max),mehr:Math.max(0,alle.length-max)};
}

/* "Vor einem Monat": derselbe Tag eines früheren Monats oder Jahres, wenn es dort einen Gedanken gibt.
   Der nächste Rückblick in dieser Reihenfolge gewinnt: 1 Monat, 3 Monate, 6 Monate, 1 Jahr. */
export const RUECKBLICKE=[[1,'Vor einem Monat'],[3,'Vor drei Monaten'],[6,'Vor einem halben Jahr'],[12,'Vor einem Jahr']];
export function erinnerungsKarte(stand,heute){
  const [j,m,t]=heute.split('-').map(Number);
  for(const [n,label] of RUECKBLICKE){
    const d=new Date(j,m-1-n,1,12);
    const tageDort=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
    if(t>tageDort)continue;
    const k=schluessel(d.getFullYear(),d.getMonth()+1,t);
    const e=stand.eintraege[k];
    if(hatText(e))return {datum:k,label,text:kurz(e.gedanke,110),...(e.frage?{frage:e.frage}:{})};
  }
  return null;
}
