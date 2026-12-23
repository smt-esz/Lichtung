/* Datenmodell von Lichtung.
   Ein "Stand" ist alles, was die App über dich weiß. Er lässt sich komplett exportieren und wieder einspielen.

   stand = {
     formatVersion: 2,
     aktivitaeten: [ {id, name, bereich: 'aktivitaet' | 'nicht-vergessen', aktiv: true|false, proWoche?: Zahl, symbol?: 'schluessel'} ],
     eintraege:    { 'JJJJ-MM-TT': {datum, stimmung: null|0..4, erledigt: [id, ...], gedanke: '', frage?: 'Schreibanlass', geaendert: ISO-Zeit} },
     wachstum:     {regelVersion: 1, start?: {x, y}, welt?: 'fantasy', frueher?: {standard: {regelVersion, start?}}, geschenk?: true},  // nach welcher Regel die Welt wächst (src/growth/katalog.js)
     stimmungsSet?: {zeichen: 'stern', woerter: 'klassisch'},  // seit Paket 20, freiwillig (src/stimmung.js)
     tagesplan?:    {an?: true, tage: {'JJJJ-MM-TT': [id, ...]}} // seit Paket 30, freiwillig (src/growth/tagesplan.js)
   }

   Die Welt selbst wird nicht gespeichert, sondern bei jedem Start aus den Einträgen berechnet (src/growth/welt.js).
   Version 1 hatte wachstum: null, die Umstellung steht in format.js.

   Aktivitäten werden nie gelöscht, nur auf aktiv:false gesetzt. So bleiben alte Einträge lesbar. */

import {AKTUELLE_REGEL_VERSION} from '../growth/katalog.js';
import {pruefeStimmungsSet} from '../stimmung.js';
import {pruefeTagesplan} from '../growth/tagesplan.js';

export const FORMAT_VERSION=2;
export const BEREICHE=['aktivitaet','nicht-vergessen'];

export const STANDARD_AKTIVITAETEN=[
  {id:'gitarre',name:'Gitarre',bereich:'aktivitaet',aktiv:true},
  {id:'yoga',name:'Yoga',bereich:'aktivitaet',aktiv:true},
  {id:'radfahren',name:'Radfahren',bereich:'aktivitaet',aktiv:true},
  {id:'lesen',name:'Lesen',bereich:'aktivitaet',aktiv:true},
  {id:'putzen',name:'Putzen',bereich:'aktivitaet',aktiv:true},
  {id:'bad-putzen',name:'Bad putzen',bereich:'aktivitaet',aktiv:true},
  {id:'fruehstueck-vorbereiten',name:'Frühstück vorbereiten',bereich:'nicht-vergessen',aktiv:true}
];

export function leererStand(){
  return {formatVersion:FORMAT_VERSION,aktivitaeten:STANDARD_AKTIVITAETEN.map(a=>({...a})),eintraege:{},wachstum:{regelVersion:AKTUELLE_REGEL_VERSION}};
}

/* Datum als Schlüssel im lokalen Kalender, nicht in UTC (sonst springt der Tag nachts um eins). */
export function tagesSchluessel(d=new Date()){
  const z=n=>String(n).padStart(2,'0');
  return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`;
}
export const istTagesSchluessel=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s+'T12:00:00'));

/* Aus einem Namen eine stabile, lesbare id machen: "Bad putzen" -> "bad-putzen" */
export function idAusName(name){
  return name.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss')
    .normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'aktivitaet';
}

export function neuerEintrag(datum){
  return {datum,stimmung:null,erledigt:[],gedanke:'',geaendert:new Date().toISOString()};
}

/* Prüft einen Eintrag und gibt eine saubere Kopie zurück. Wirft einen Fehler mit lesbarer Meldung. */
export function pruefeEintrag(e,schluessel){
  if(!e||typeof e!=='object')throw new Error(`Der Eintrag ${schluessel} ist leer oder kaputt.`);
  const datum=e.datum??schluessel;
  if(!istTagesSchluessel(datum))throw new Error(`Ein Eintrag hat kein gültiges Datum (${datum}).`);
  if(schluessel&&datum!==schluessel)throw new Error(`Beim Eintrag ${schluessel} passt das Datum nicht.`);
  const s=e.stimmung??null;
  if(s!==null&&!(Number.isInteger(s)&&s>=0&&s<=4))throw new Error(`Die Stimmung am ${datum} liegt nicht zwischen 0 und 4.`);
  const erledigt=e.erledigt??[];
  if(!Array.isArray(erledigt)||erledigt.some(x=>typeof x!=='string'))throw new Error(`Die Aktivitäten am ${datum} sind nicht lesbar.`);
  const gedanke=e.gedanke??'';
  if(typeof gedanke!=='string')throw new Error(`Der Gedanke am ${datum} ist kein Text.`);
  const r={datum,stimmung:s,erledigt:[...new Set(erledigt)],gedanke,geaendert:typeof e.geaendert==='string'?e.geaendert:new Date().toISOString()};
  /* Freiwillig seit Paket 19b: der Schreibanlass, auf den der Gedanke antwortet. Nur mit Gedanke, sonst fällt er still weg.
     Das Sicherungsformat bleibt 2, ältere Sicherungen gelten unverändert. */
  if(e.frage!=null){
    if(typeof e.frage!=='string'||e.frage.length>300)throw new Error(`Die Frage zum Gedanken am ${datum} ist nicht lesbar.`);
    if(e.frage.trim()&&gedanke.trim())r.frage=e.frage.trim();
  }
  return r;
}

export function pruefeAktivitaet(a){
  if(!a||typeof a.id!=='string'||!a.id||typeof a.name!=='string'||!a.name.trim())throw new Error('Eine Aktivität hat keinen Namen.');
  if(!BEREICHE.includes(a.bereich))throw new Error(`Die Aktivität "${a.name}" hat einen unbekannten Bereich.`);
  const r={id:a.id,name:a.name.trim(),bereich:a.bereich,aktiv:a.aktiv!==false};
  if(a.proWoche!=null){
    if(!(Number.isInteger(a.proWoche)&&a.proWoche>=1&&a.proWoche<=7))throw new Error(`Bei "${a.name}" ist "proWoche" keine Zahl von 1 bis 7.`);
    r.proWoche=a.proWoche;
  }
  /* Freiwillig: Schlüssel des Symbols (Paket 7b bringt die Auswahl). Ohne Schlüssel gilt die id, sonst der Anfangsbuchstabe. */
  if(a.symbol!=null){
    if(!(typeof a.symbol==='string'&&/^[a-z0-9-]{1,40}$/.test(a.symbol)))throw new Error(`Bei "${a.name}" ist "symbol" kein gültiger Schlüssel.`);
    r.symbol=a.symbol;
  }
  return r;
}

/* Prüft einen ganzen Stand. Unbekannte Aktivitäten in Einträgen werden als ausgeblendete Aktivität ergänzt, statt Daten zu verwerfen. */
export function pruefeStand(s){
  if(!s||typeof s!=='object')throw new Error('Die Daten sind leer.');
  if(!Array.isArray(s.aktivitaeten))throw new Error('Die Liste der Aktivitäten fehlt.');
  const aktivitaeten=s.aktivitaeten.map(pruefeAktivitaet);
  const ids=new Set();
  for(const a of aktivitaeten){if(ids.has(a.id))throw new Error(`Die Aktivität "${a.name}" steht doppelt drin.`);ids.add(a.id)}
  if(!s.eintraege||typeof s.eintraege!=='object'||Array.isArray(s.eintraege))throw new Error('Die Einträge fehlen.');
  const eintraege={};
  for(const k of Object.keys(s.eintraege).sort()){
    const e=pruefeEintrag(s.eintraege[k],k);
    for(const id of e.erledigt)if(!ids.has(id)){aktivitaeten.push({id,name:id,bereich:'aktivitaet',aktiv:false});ids.add(id)}
    eintraege[k]=e;
  }
  const stand={formatVersion:FORMAT_VERSION,aktivitaeten,eintraege,wachstum:pruefeWachstum(s.wachstum,Object.keys(eintraege).length>0)};
  /* Freiwillig seit Paket 20. Ein unbekanntes Set fällt still weg, dann gilt das Set der Welt. */
  const set=pruefeStimmungsSet(s.stimmungsSet);
  if(set)stand.stimmungsSet=set;
  /* Freiwillig seit Paket 30: Vorhaben des Tages. Die Welt liest es nie. */
  const plan=pruefeTagesplan(s.tagesplan);
  if(plan)stand.tagesplan=plan;
  return stand;
}

/* Fehlt das Feld: Gibt es schon Einträge, stammen sie aus der Zeit vor Paket 3 und wachsen nach Regel 1.
   Ohne Einträge (frischer oder gelöschter Speicher) gilt die aktuelle Regel. Solange es nur Regel 1 gibt, ist beides gleich. */
export function pruefeWachstum(w,hatEintraege=false){
  if(w==null)return {regelVersion:hatEintraege?1:AKTUELLE_REGEL_VERSION};
  if(typeof w!=='object'||!Number.isInteger(w.regelVersion)||w.regelVersion<1)throw new Error('Die Angaben zum Wachstum sind nicht lesbar.');
  /* Freiwillig seit Paket 11a: welche Welt. Fehlt es, gilt die Standardwelt. Gespeichert wird es nur für andere Welten,
     so bleibt eine Standardwelt Zeichen für Zeichen wie vorher. Eine Welt, die diese App nicht kennt, meldet regel() beim Rechnen. */
  let welt=null;
  if(w.welt!=null&&w.welt!=='standard'){
    if(typeof w.welt!=='string'||!/^[a-z0-9-]{1,40}$/.test(w.welt))throw new Error('Die Welt ist nicht lesbar.');
    welt=w.welt;
  }
  /* Freiwillig seit Paket 16: frueher, wie die anderen Welten zuletzt aussahen (nach einem Umzug).
     Pro Welt die Regelversion und, falls es einen gab, der Start. Das Sicherungsformat bleibt 2. */
  let frueher=null;
  if(w.frueher!=null){
    if(typeof w.frueher!=='object'||Array.isArray(w.frueher))throw new Error('Die früheren Welten sind nicht lesbar.');
    frueher={};
    for(const [id,f] of Object.entries(w.frueher)){
      if(!/^[a-z0-9-]{1,40}$/.test(id)||id===(welt??'standard'))throw new Error('Die früheren Welten sind nicht lesbar.');
      if(!f||typeof f!=='object'||!Number.isInteger(f.regelVersion)||f.regelVersion<1)throw new Error('Die früheren Welten sind nicht lesbar.');
      frueher[id]={regelVersion:f.regelVersion,...(f.start!=null?{start:pruefeStart(f.start)}:{}),...pruefeAlt(f.altGebiete)};
    }
    if(!Object.keys(frueher).length)frueher=null;
  }
  /* Freiwillig seit Paket 22: geschenk, das erste Haus aus dem Onboarding (src/growth/welt.js). Nur true wird gespeichert. */
  if(w.geschenk!=null&&typeof w.geschenk!=='boolean')throw new Error('Die Angaben zum Wachstum sind nicht lesbar.');
  const mitWelt=r=>{const m=welt?{welt,...r}:r,f=frueher?{...m,frueher}:m;return w.geschenk===true?{...f,geschenk:true}:f};
  /* Freiwillig seit Paket 10d (Regel 3): wo die eigene Welt beginnt, ganze Kacheln. Fehlt es, zieht die App den Start beim nächsten Öffnen.
     Das Sicherungsformat bleibt 2: Ältere Sicherungen haben das Feld nicht und gelten unverändert. */
  if(w.start!=null)return mitWelt({regelVersion:w.regelVersion,start:pruefeStart(w.start),...pruefeAlt(w.altGebiete)});
  return mitWelt({regelVersion:w.regelVersion});
}
/* Freiwillig seit v161 (Regel 6 der Standardwelt): wie viele Gebiete ohne die neuen Landschaften bleiben (growth/welt.js) */
function pruefeAlt(n){
  if(n==null)return {};
  if(!Number.isInteger(n)||n<1||n>100000)throw new Error('Die Angaben zum Wachstum sind nicht lesbar.');
  return n>1?{altGebiete:n}:{};
}
function pruefeStart(s){
  const {x,y}=s??{};
  if(!(Number.isInteger(x)&&Number.isInteger(y)&&Math.abs(x)<=100000&&Math.abs(y)<=100000))throw new Error('Der Startpunkt der Welt ist nicht lesbar.');
  return {x,y};
}
