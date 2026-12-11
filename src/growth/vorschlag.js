/* Tagesvorschlag (Paket 8, Reihenfolge seit 10d): ruhige Fragen auf der Karte, reine Funktionen ohne DOM.

   Regel:
   - Zuerst kommt "Nicht vergessen": jede aktive Erinnerung, die am gewählten Tag noch nicht abgehakt ist, in Listenreihenfolge.
     "Heute nicht" bei einer Erinnerung legt nur diese für den Tag weg (erinnerungAus), dann kommt die nächste.
   - Danach genau eine Aktivität am Tag. Gewählt wird die, die am längsten her ist und heute noch nicht eingetragen wurde.
     Aktivitäten ohne je einen Eintrag kommen nach denen mit Eintrag. Bei gleichem Abstand gilt die Listenreihenfolge.
   - Die einmal gezeigte Aktivität merkt sich die Meta (vorschlagHeute). Ist sie abgehakt, kommt an dem Tag nichts mehr,
     es rückt also kein zweiter Kandidat nach.
   - Solange es noch gar keinen eingetragenen Haken gibt, wird keine Aktivität vorgeschlagen (kein Drängen am ersten Tag).
   - "Heute nicht" bei der Aktivität merkt sich den nächsten logischen Tag (vorschlagAusBis). Davor bleibt alles still.
   - "Ja" bei der Aktivität (seit 16b) bleibt auf der Karte: der Merker vorschlagHeute bekommt ja:true, die Frage verschwindet
     für den Tag, und Eintragen hebt die Aktivität den ganzen Tag hervor, bis sie abgehakt ist (vorgemerkt).
   - proWoche wirkt nicht auf den Vorschlag.
   - Seit v114 (Wunsch des Nutzers) hat eine Erinnerung drei Knöpfe: Heute nicht (X), Später (zZz, ruht SPAETER_MINUTEN,
     erinnerungSpaeter {id: bis in ms}) und Ja, mach ich (Haken). Ja hakt nicht ab: die Erinnerung ruht für den Tag
     (erinnerungJa {tag, ids}), und Eintragen hebt sie hervor, bis man sie dort selbst abhakt. */
import {zahlAus} from './zufall.js';
import {naechsterTag} from './tag.js';

export const MERKER='vorschlagAusBis';
export const MERKER_HEUTE='vorschlagHeute';
export const MERKER_ERINNERUNG='erinnerungAus';
export const MERKER_SPAETER='erinnerungSpaeter';
export const MERKER_ERINNERUNG_JA='erinnerungJa';
export const SPAETER_MINUTEN=90;
const idsAmTag=(m,tag)=>m?.tag===tag&&Array.isArray(m.ids)?m.ids:[];

export const istErinnerung=a=>a?.bereich==='nicht-vergessen';

export function tagesvorschlag(stand,tag,meta={},jetzt=Date.now()){
  const bis=meta?.[MERKER];
  if(typeof bis==='string'&&tag<bis)return null;
  const eintraege=stand?.eintraege??{};
  const heute=eintraege[tag]?.erledigt??[];
  const aktive=(stand?.aktivitaeten??[]).filter(a=>a.aktiv);
  const aus=meta?.[MERKER_ERINNERUNG];
  const weg=[...(aus?.tag===tag&&Array.isArray(aus.ids)?aus.ids:[]),...idsAmTag(meta?.[MERKER_ERINNERUNG_JA],tag)];
  const spaeter=meta?.[MERKER_SPAETER]??{};
  const erinnerung=aktive.find(a=>istErinnerung(a)&&!heute.includes(a.id)&&!weg.includes(a.id)&&!(spaeter[a.id]>jetzt));
  if(erinnerung)return erinnerung;
  const kandidaten=aktive.filter(a=>a.bereich==='aktivitaet');
  if(!kandidaten.length)return null;
  const gemerkt=meta?.[MERKER_HEUTE];
  if(gemerkt?.tag===tag){
    const a=kandidaten.find(x=>x.id===gemerkt.id);
    if(a)return heute.includes(a.id)||gemerkt.ja?null:a;
  }
  const tage=Object.keys(eintraege).filter(k=>k<=tag).sort();
  if(!tage.some(k=>eintraege[k].erledigt?.length))return null;
  const zuletzt=id=>{for(let i=tage.length-1;i>=0;i--)if(eintraege[tage[i]].erledigt?.includes(id))return tage[i];return null};
  const offen=kandidaten.map((a,i)=>({a,i,z:zuletzt(a.id)})).filter(x=>!heute.includes(x.a.id));
  if(!offen.length)return null;
  offen.sort((x,y)=>{
    if(x.z===y.z)return x.i-y.i;
    if(x.z===null)return 1;
    if(y.z===null)return -1;
    return x.z<y.z?-1:1;
  });
  return offen[0].a;
}

/* Meta, wenn eine Aktivität gezeigt wird: sie bleibt für den Tag die einzige */
export const merkerVorschlagHeute=(tag,id)=>({[MERKER_HEUTE]:{tag,id}});
/* Meta, wenn bei der Aktivität "Ja" getippt wird: die Frage ist für den Tag beantwortet */
export const merkerVorschlagJa=(tag,id)=>({[MERKER_HEUTE]:{tag,id,ja:true}});
/* Die Aktivität, zu der heute "Ja" gesagt wurde (für die Hervorhebung in Eintragen), sonst null */
export const vorgemerkt=(meta,tag)=>{const g=meta?.[MERKER_HEUTE];return g?.tag===tag&&g.ja&&typeof g.id==='string'?g.id:null};
/* Meta, wenn bei einer Erinnerung "Heute nicht" getippt wird: nur diese ruht bis morgen */
export function merkerErinnerungWeg(tag,id,meta={}){
  const aus=meta?.[MERKER_ERINNERUNG];
  const ids=aus?.tag===tag&&Array.isArray(aus.ids)?aus.ids:[];
  return {[MERKER_ERINNERUNG]:{tag,ids:ids.includes(id)?ids:[...ids,id]}};
}
/* Meta, wenn bei einer Erinnerung "Später" (zZz) getippt wird: sie ruht SPAETER_MINUTEN. Abgelaufene Merker fallen weg. */
export function merkerErinnerungSpaeter(id,jetzt=Date.now(),meta={}){
  const alt=Object.fromEntries(Object.entries(meta?.[MERKER_SPAETER]??{}).filter(([,bis])=>bis>jetzt));
  return {[MERKER_SPAETER]:{...alt,[id]:jetzt+SPAETER_MINUTEN*60000}};
}
/* Wann die nächste ruhende Erinnerung wieder dran ist (ms), sonst null. Die Karte stellt sich darauf einen Wecker. */
export function naechstesSpaeter(meta,jetzt=Date.now()){
  const z=Object.values(meta?.[MERKER_SPAETER]??{}).filter(bis=>bis>jetzt);
  return z.length?Math.min(...z):null;
}
/* Meta, wenn bei einer Erinnerung "Ja, mach ich" getippt wird: nicht abgehakt, nur für heute vorgemerkt */
export function merkerErinnerungJa(tag,id,meta={}){
  const ids=idsAmTag(meta?.[MERKER_ERINNERUNG_JA],tag);
  return {[MERKER_ERINNERUNG_JA]:{tag,ids:ids.includes(id)?ids:[...ids,id]}};
}
/* Alles, was heute in Eintragen leuchten soll: die Aktivität mit "Ja" und die Erinnerungen mit "Ja, mach ich" */
export const alleVorgemerkt=(meta,tag)=>[...new Set([vorgemerkt(meta,tag),...idsAmTag(meta?.[MERKER_ERINNERUNG_JA],tag)].filter(Boolean))];
/* Satz bei einer Erinnerung: wie die Überschrift in Eintragen, der Name wird nicht gebeugt */
export const erinnerungSatz=name=>`Nicht vergessen: ${name}`;

/* Beschriftung des Knopfes, der den Vorschlag annimmt: wechselt nach Datum wie die Sätze */
export const JA_WOERTER=['Ja','Gern','Mach ich'];
export const jaWort=tag=>JA_WOERTER[Math.floor(zahlAus('ja|'+tag)*JA_WOERTER.length)];

/* Wert für die Meta, wenn jemand "Heute nicht" tippt */
export const merkerFuerHeuteNicht=tag=>({[MERKER]:naechsterTag(tag)});

/* Kurze Fragen, ohne Zahl, ohne Bedingung, ohne Vorwurf. {name} ist die Aktivität, der Name wird nie gebeugt. */
export const SAETZE=[
  'Heute {name}?',
  'Wie wäre es mit {name}?',
  'Lust auf {name}?',
  'Magst du heute {name}?',
  'Passt heute {name}?',
  'Willst du heute noch {name}?',
  'Hättest du heute Lust auf {name}?',
  'Heute mal {name}?'
];

/* Der Satz für einen Tag: fester Zufall nach Datum, bleibt den ganzen Tag gleich */
export const vorschlagSatz=(tag,name)=>SAETZE[Math.floor(zahlAus('vorschlag|'+tag)*SAETZE.length)].replace('{name}',name);
