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
     (erinnerungJa {tag, ids}), und Eintragen hebt sie hervor, bis man sie dort selbst abhakt.
   - Seit v136 (Erinnerungen ruhiger, Nutzer 2026-12-19): Die Karte stellt höchstens eine Frage am Tag (frageDesTages).
     Die erste gezeigte Frage merkt sich frageHeute {tag, id}, id ist 'plan' für die Frage am Morgen (Paket 30).
     Ist sie beantwortet (beantwortet:true), abgehakt oder ausgeblendet, bleibt die Karte bis morgen still. zZz zählt nicht
     als Antwort, dieselbe Erinnerung kommt wieder. "Heute nicht" bei einer Erinnerung lässt sie RUHE_TAGE ruhen
     (erinnerungRuht {id: Tag, ab dem sie wieder kommt}). Ist der Wochenwert (proWoche) von Montag bis heute erreicht,
     wird etwas nicht mehr vorgeschlagen. kartenFragenAus:true stellt alle Fragen ab (Schalter im Fach Vorhaben).
   - Seit v162 (Paket 38): Einmal im Monat geht der Hinweis aufs Sichern vor (sicherungFaellig, id 'sichern'). Er kommt, wenn die
     letzte Sicherung SICHERN_TAGE her ist und seitdem etwas eingetragen wurde, ohne jede Sicherung ab SICHERN_AB Tagen mit Eintrag.
     Sobald er dasteht, ruht er SICHERN_TAGE (sicherungRuht: Tag, ab dem er wieder darf), egal, was man antwortet. */
import {zahlAus} from './zufall.js';
import {logischerTag,naechsterTag,tagPlus} from './tag.js';
import {wochenStart} from './rueckblick.js';
import {planFrage} from './tagesplan.js';

export const MERKER='vorschlagAusBis';
export const MERKER_HEUTE='vorschlagHeute';
export const MERKER_ERINNERUNG='erinnerungAus';
export const MERKER_SPAETER='erinnerungSpaeter';
export const MERKER_ERINNERUNG_JA='erinnerungJa';
export const SPAETER_MINUTEN=90;
export const MERKER_FRAGE='frageHeute';
export const MERKER_RUHT='erinnerungRuht';
export const MERKER_STILL='kartenFragenAus';
export const RUHE_TAGE=3;
export const MERKER_SICHERN='sicherungRuht';
export const SICHERN_TAGE=30;
export const SICHERN_AB=7;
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
  const ruht=meta?.[MERKER_RUHT]??{};
  const genug=wocheErreicht(stand,tag);
  const erinnerung=aktive.find(a=>istErinnerung(a)&&!heute.includes(a.id)&&!weg.includes(a.id)&&!(spaeter[a.id]>jetzt)&&!(typeof ruht[a.id]==='string'&&tag<ruht[a.id])&&!genug.has(a.id));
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
  const offen=kandidaten.map((a,i)=>({a,i,z:zuletzt(a.id)})).filter(x=>!heute.includes(x.a.id)&&!genug.has(x.a.id));
  if(!offen.length)return null;
  offen.sort((x,y)=>{
    if(x.z===y.z)return x.i-y.i;
    if(x.z===null)return 1;
    if(y.z===null)return -1;
    return x.z<y.z?-1:1;
  });
  return offen[0].a;
}

/* Was diese Woche (Montag bis heute) schon so oft eingetragen ist, wie proWoche sagt */
export function wocheErreicht(stand,tag){
  const mit=(stand?.aktivitaeten??[]).filter(a=>Number.isInteger(a.proWoche));
  const r=new Set();if(!mit.length)return r;
  const zahl=new Map();
  for(let t=wochenStart(tag);t<=tag;t=tagPlus(t,1))for(const id of new Set(stand.eintraege?.[t]?.erledigt??[]))zahl.set(id,(zahl.get(id)||0)+1);
  for(const a of mit)if((zahl.get(a.id)||0)>=a.proWoche)r.add(a.id);
  return r;
}

/* Lohnt sich eine Sicherung? Zählt nur, was seit der letzten eingetragen oder geändert wurde. ruhe:false lässt den Merker
   sicherungRuht weg (für den Tag, an dem der Hinweis schon dasteht). */
export function sicherungFaellig(stand,tag,meta={},{ruhe=true}={}){
  const bis=meta?.[MERKER_SICHERN],z=meta?.zuletztExportiert;
  if(ruhe&&typeof bis==='string'&&tag<bis)return false;
  if(z&&tag<tagPlus(logischerTag(new Date(z)),SICHERN_TAGE))return false;
  const neu=Object.values(stand?.eintraege??{}).filter(e=>(e.erledigt?.length||e.stimmung!=null||e.gedanke?.trim())&&(!z||e.geaendert>z)).length;
  return neu>=(z?1:SICHERN_AB);
}
/* Meta, sobald der Hinweis dasteht: einen Monat Ruhe */
export const merkerSichern=tag=>({[MERKER_SICHERN]:tagPlus(tag,SICHERN_TAGE)});
export const sichernSatz=meta=>meta?.zuletztExportiert?'Magst du deine Welt mal wieder sichern?':'Magst du deine Welt einmal sichern?';
/* Kennung einer Frage im Merker frageHeute */
export const frageId=a=>a.sichern?'sichern':a.plan?'plan':a.id;

/* Die eine Frage des Tages auf der Karte: {sichern:true}, {plan:true}, eine Erinnerung oder Aktivität, oder null.
   Hat die Karte heute schon gefragt, kommt nur dieselbe Frage wieder, solange sie offen ist. */
export function frageDesTages(stand,tag,meta={},jetzt=Date.now()){
  if(meta?.[MERKER_STILL])return null;
  const f=meta?.[MERKER_FRAGE];
  if(f?.tag===tag){
    if(f.beantwortet)return null;
    if(f.id==='sichern')return sicherungFaellig(stand,tag,meta,{ruhe:false})?{sichern:true}:null;
    if(f.id==='plan')return planFrage(stand,tag,meta)?{plan:true}:null;
    const a=tagesvorschlag(stand,tag,meta,jetzt);
    return a?.id===f.id?a:null;
  }
  if(sicherungFaellig(stand,tag,meta))return {sichern:true};
  if(planFrage(stand,tag,meta))return {plan:true};
  return tagesvorschlag(stand,tag,meta,jetzt);
}
/* Meta, wenn die Karte eine Frage zeigt, und wenn sie beantwortet ist (alles außer zZz) */
export const merkerFrage=(tag,id)=>({[MERKER_FRAGE]:{tag,id}});
export const merkerFrageBeantwortet=(tag,id)=>({[MERKER_FRAGE]:{tag,id,beantwortet:true}});

/* Meta, wenn eine Aktivität gezeigt wird: sie bleibt für den Tag die einzige */
export const merkerVorschlagHeute=(tag,id)=>({[MERKER_HEUTE]:{tag,id}});
/* Meta, wenn bei der Aktivität "Ja" getippt wird: die Frage ist für den Tag beantwortet */
export const merkerVorschlagJa=(tag,id)=>({[MERKER_HEUTE]:{tag,id,ja:true}});
/* Die Aktivität, zu der heute "Ja" gesagt wurde (für die Hervorhebung in Eintragen), sonst null */
export const vorgemerkt=(meta,tag)=>{const g=meta?.[MERKER_HEUTE];return g?.tag===tag&&g.ja&&typeof g.id==='string'?g.id:null};
/* Meta, wenn bei einer Erinnerung "Heute nicht" getippt wird: diese ruht RUHE_TAGE Tage (seit v136, vorher bis morgen).
   Abgelaufene Merker fallen weg. Der alte Merker erinnerungAus wird weiter gelesen, aber nicht mehr geschrieben. */
export function merkerErinnerungWeg(tag,id,meta={}){
  const alt=Object.fromEntries(Object.entries(meta?.[MERKER_RUHT]??{}).filter(([,bis])=>typeof bis==='string'&&tag<bis));
  return {[MERKER_RUHT]:{...alt,[id]:tagPlus(tag,RUHE_TAGE)}};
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
