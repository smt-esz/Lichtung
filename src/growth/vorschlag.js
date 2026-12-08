/* Tagesvorschlag (Paket 8): genau eine ruhige Frage pro Tag, reine Funktionen ohne DOM.

   Regel:
   - Es zählen nur aktive Aktivitäten im Bereich "aktivitaet" ("Nicht vergessen" ist Erinnerung, kein Ziel).
   - Vorgeschlagen wird die Aktivität, die am längsten her ist und am gewählten Tag noch nicht eingetragen wurde.
   - Aktivitäten ohne je einen Eintrag kommen erst nach denen mit Eintrag. Bei gleichem Abstand gilt die Listenreihenfolge.
   - Solange es noch gar keinen eingetragenen Haken gibt, wird nichts vorgeschlagen (kein Drängen am ersten Tag).
   - "Heute nicht" merkt sich in der Meta den nächsten logischen Tag (vorschlagAusBis). Davor bleibt es still,
     und es rückt kein zweiter Kandidat nach.
   - proWoche wirkt nicht auf den Vorschlag. */
import {zahlAus} from './zufall.js';
import {naechsterTag} from './tag.js';

export const MERKER='vorschlagAusBis';

export function tagesvorschlag(stand,tag,meta={}){
  const bis=meta?.[MERKER];
  if(typeof bis==='string'&&tag<bis)return null;
  const kandidaten=(stand?.aktivitaeten??[]).filter(a=>a.aktiv&&a.bereich==='aktivitaet');
  if(!kandidaten.length)return null;
  const eintraege=stand.eintraege??{};
  const tage=Object.keys(eintraege).filter(k=>k<=tag).sort();
  if(!tage.some(k=>eintraege[k].erledigt?.length))return null;
  const heute=eintraege[tag]?.erledigt??[];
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
