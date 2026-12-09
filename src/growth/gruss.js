/* Kleine Texte auf der Karte (Paket 22). Einmal am Tag, beim ersten Öffnen der Karte, höchstens ein Gruß.
   Reine Funktion, damit sie ohne Browser testbar ist.
   - Rückkehr: Der letzte Tag mit Einträgen liegt mindestens PAUSE_TAGE zurück.
   - Morgen: Gestern wurde etwas angetippt (über Nacht ist also etwas gewachsen), und es ist zwischen 4 und 12 Uhr (vor 4 Uhr gilt noch der Vortag).
   - Leerer Tag: Gestern wurde nichts angetippt und heute noch nicht.
   Wer noch nie etwas eingetragen hat, bekommt keinen Gruß (dann spricht der Hinweis "Noch keine Vorhaben" oder das Lichten). */
export const PAUSE_TAGE=14;
export const GRUSS=Object.freeze({
  morgen:'Guten Morgen. Ist über Nacht was Neues passiert?',
  leer:'Heute passiert nicht viel. Die Landschaft döst.',
  rueckkehr:'Hey, herzlich willkommen zurück. Zieh mal eine Runde durch deine Ländereien.',
  geschenk:'Zum Start bekommst du dein erstes Zuhause geschenkt. Viel Spaß in deiner Lichtung.'
});

const alsZahl=k=>{const [j,m,t]=k.split('-').map(Number);return Date.UTC(j,m-1,t)/864e5};
const getippt=e=>!!e&&Array.isArray(e.erledigt)&&e.erledigt.length>0;
const hatInhalt=e=>getippt(e)||(e&&e.stimmung!=null)||!!(e&&e.gedanke&&e.gedanke.trim());

/* eintraege: {'JJJJ-MM-TT': eintrag}, tag: logischer Tag, stunde: 0 bis 23, schonGegruesst: der Tag des letzten Grußes */
export function tagesgruss(eintraege,tag,stunde,schonGegruesst=null){
  if(schonGegruesst===tag)return null;
  const frueher=Object.keys(eintraege??{}).filter(k=>k<tag&&hatInhalt(eintraege[k])).sort();
  if(!frueher.length)return null;
  const heute=alsZahl(tag);
  if(heute-alsZahl(frueher.at(-1))>=PAUSE_TAGE)return {art:'rueckkehr',text:GRUSS.rueckkehr};
  const gestern=frueher.find(k=>alsZahl(k)===heute-1);
  if(gestern&&getippt(eintraege[gestern]))return stunde>=4&&stunde<12?{art:'morgen',text:GRUSS.morgen}:null;
  if(getippt(eintraege[tag]))return null;
  return {art:'leer',text:GRUSS.leer};
}
