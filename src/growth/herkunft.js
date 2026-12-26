/* Woher ein Ding kommt (Idee vom 10. Dezember, gebaut mit v158). Reine Rechnung ohne DOM, in Node testbar.
   Beim Antippen steht auf dem Schild, wann etwas begonnen hat und fertig wurde. Ab und zu kommt dazu der eigene Gedanke von diesem Tag. */
import {tagText,tagKnapp,spanneText} from '../ui/datum.js';

/* id: wie auf der Karte ("tier-3", ein Zuhause heißt "tier-3~heim", Tiere einer Herde "tier-3~h2"). null, wenn es nichts zu sagen gibt */
export function herkunftVon(welt,id){
  if(!welt||typeof id!=='string')return null;
  const kern=id.split('~')[0];
  const f=welt.fertig?.find(x=>x.id===kern&&x.aufbau==null);
  if(f)return {fertig:true,art:f.art,begonnenAm:f.begonnenAm??null,fertigAm:f.fertigAm??null,geschenk:!!f.geschenk};
  const b=welt.baustellen?.find(x=>x.id===kern);
  return b&&b.begonnenAm?{fertig:false,art:b.art,begonnenAm:b.begonnenAm,fertigAm:null,geschenk:false}:null;
}
/* "am 9. November", "3. bis 9. November", ein Tier ist "da seit 9. November". heute: für das Jahr, das nur dasteht, wenn es ein anderes ist */
export function herkunftText(h,heute){
  if(!h)return '';
  if(h.geschenk)return 'von Anfang an da';
  if(!h.fertig)return `entsteht seit ${tagText(h.begonnenAm,heute)}`;
  if(!h.fertigAm)return '';
  if(h.art==='tier')return `da seit ${tagText(h.fertigAm,heute)}`;
  if(!h.begonnenAm||h.begonnenAm===h.fertigAm)return `am ${tagText(h.fertigAm,heute)}`;
  const j=k=>k.slice(0,4);
  if(j(h.begonnenAm)!==j(h.fertigAm))return `${tagText(h.begonnenAm,heute)} bis ${tagText(h.fertigAm,heute)}`;
  return spanneText(h.begonnenAm,h.fertigAm)+(j(h.fertigAm)!==j(heute)?` ${j(h.fertigAm)}`:'');
}
/* Der eigene Gedanke von dem Tag, an dem es fertig wurde, sonst von dem Tag, an dem es begann. {datum, text} oder null */
export function gedankeZu(stand,h){
  if(!h||!h.fertig||h.geschenk)return null;
  for(const tag of [h.fertigAm,h.begonnenAm]){const t=tag&&stand?.eintraege?.[tag]?.gedanke;if(typeof t==='string'&&t.trim())return {datum:tag,text:t.trim()}}
  return null;
}
/* Seit v163 (Nutzer, 2026-12-26): Der Gedanke kommt nur noch bei Besonderem. Das sind alle Funde, dazu seltene Tiere und große Bauten.
   Gewöhnliche Häuser, Stege, Pflanzen und Tiere sagen weiter ihre Sprüche. tests/ideen.test.mjs prüft, dass es jeden Namen gibt. */
export const BESONDERS=Object.freeze({
  standard:['Laternenturm','Windmühle','Aussichtsturm','Kapelle','Leuchtturm','Sternwarte','Vulkanwarte','Haus in der Felswand','Yeti','Schwan','Eisvogel','Schneeeule','Hirsch','Kranich','Feuersalamander'],
  fantasy:['Feenturm','Baumschloss','Elfentor','Seeschlösschen','Nachtpalast','Burg','Drachenreiter-Festung','Zauberturm','Drachenhort','Leuchtturm der Magier','Muschelpalast','Eispalast','Sternwarte der Magier','Einhorn','Drache','Greif','Seedrache','Eisdrache','Schneegreif','Meerjungfrau','Weise Eule'],
  urzeit:['Steinkreis der Urzeit','Wand mit Felsbildern','Riesenknochen-Bogen','Felsentor am Meer','Vulkankegel','Tyrannosaurus','Argentinosaurus','Quetzalcoatlus','Plesiosaurus'],
  meer:['Muschelturm','Schiffswrack','Wrack im Riff','Korallenbogen','Leuchtturm auf der Klippe','Kapelle am Meer','Feuerschiff','Wal','Buckelwal','Walhai','Schwertwal','Mantarochen','Seekuh']
});
export const istBesonders=(ding,welt='standard')=>ding?.art==='ueberraschung'||((ding?.art==='bauwerk'||ding?.art==='tier')&&!!BESONDERS[welt]?.includes(ding.name));
/* Etwa jeder dritte Tipp auf ein Ding mit Gedanken zeigt ihn. Fest nach Ding und Zahl der Tipps, damit es sich nicht häuft. */
const ANTEIL=.36;
export function zeigtGedanken(id,mal){
  let h=2166136261;for(const c of `${id}|${mal}`){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
  h^=h>>>13;h=Math.imul(h,1274126177);return ((h^h>>>16)>>>0)/4294967296<ANTEIL;
}
export const gedankenSatz=g=>`Am ${tagKnapp(g.datum)} schriebst du:`;
