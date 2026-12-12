/* Vorhaben des Tages (Paket 30): was man sich für einen Tag vornimmt. Reine Funktionen ohne DOM.

   stand.tagesplan = {an?: true, tage: {'JJJJ-MM-TT': [id, ...]}}   freiwillig, Sicherungsformat bleibt 2

   - an: der Modus ist in den Einstellungen eingeschaltet. Ohne Modus bleibt Eintragen so ruhig wie vorher.
   - tage: was für einen Tag vorgemerkt ist. Auch ohne Modus landet hier das "Ja" beim Tagesvorschlag und das
     "Ja, mach ich" bei einer Erinnerung, damit es nur eine Art des Vormerkens gibt.
   - Die Welt liest den Tagesplan nie. Sie wächst nur aus dem, was getan wurde (eintraege).
   - Vorplanen geht höchstens PLAN_VORAUS Tage voraus. Vergangene Tage fallen beim nächsten Schreiben leise weg,
     nichts wird auf einen anderen Tag übertragen. */
import {tagPlus} from './tag.js';

export const PLAN_VORAUS=7;
const istTag=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);

/* Saubere Kopie oder null. Unlesbares fällt still weg, wie beim Stimmungs-Set: ein Plan ist es nicht wert, eine Sicherung abzulehnen. */
export function pruefeTagesplan(p){
  if(!p||typeof p!=='object'||Array.isArray(p))return null;
  const tage={};
  const roh=p.tage&&typeof p.tage==='object'&&!Array.isArray(p.tage)?p.tage:{};
  for(const k of Object.keys(roh).sort()){
    if(!istTag(k)||!Array.isArray(roh[k]))continue;
    const ids=[...new Set(roh[k].filter(x=>typeof x==='string'&&x))];
    if(ids.length)tage[k]=ids;
  }
  const an=p.an===true;
  if(!an&&!Object.keys(tage).length)return null;
  return an?{an:true,tage}:{tage};
}

export const planAn=p=>p?.an===true;
export const geplant=(p,tag)=>Array.isArray(p?.tage?.[tag])?p.tage[tag]:[];

/* Neuer Plan mit eingeschaltetem oder ausgeschaltetem Modus. Das Vorgemerkte bleibt. */
export const mitModus=(p,an)=>pruefeTagesplan({...(p??{}),an,tage:p?.tage??{}});

/* Neuer Plan, in dem id am Tag vorgemerkt ist (an) oder nicht. Tage vor heute fallen dabei weg. */
export function mitGeplant(p,tag,id,an,heute){
  const tage={};
  for(const [k,ids] of Object.entries(p?.tage??{}))if(k>=heute)tage[k]=[...ids];
  const ids=(tage[tag]??[]).filter(x=>x!==id);
  if(an)ids.push(id);
  if(ids.length)tage[tag]=ids;else delete tage[tag];
  return pruefeTagesplan({an:planAn(p),tage});
}

/* Darf an diesem Tag vorgemerkt werden? Heute und bis PLAN_VORAUS Tage voraus. */
export const planbar=(tag,heute)=>tag>=heute&&tag<=tagPlus(heute,PLAN_VORAUS);

/* Die Frage am Morgen auf der Karte: nur mit Modus, nur wenn für heute noch nichts vorgemerkt ist, einmal am Tag,
   und nur, wenn es Vorhaben gibt, aus denen man wählen kann. */
export const MERKER_PLANFRAGE='planFrage';
export function planFrage(stand,tag,meta={}){
  const p=stand?.tagesplan;
  if(!planAn(p)||geplant(p,tag).length||meta?.[MERKER_PLANFRAGE]===tag)return false;
  return (stand?.aktivitaeten??[]).some(a=>a.aktiv&&a.bereich==='aktivitaet');
}
export const merkerPlanFrage=tag=>({[MERKER_PLANFRAGE]:tag});
export const PLANFRAGE_SATZ='Was nimmst du dir heute vor?';
