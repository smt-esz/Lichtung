/* Speicher auf dem Gerät: IndexedDB.
   Zwei Ablagen: "eintraege" (ein Datensatz pro Tag, Schlüssel = Datum) und "werte" (Aktivitäten, Wachstum, Meta).
   Ein Eintrag wird einzeln geschrieben, das geht schnell, auch wenn sich über Jahre viel ansammelt.
   Gibt es kein IndexedDB (z. B. in manchen Vorschauen), läuft alles im Arbeitsspeicher und ist nach dem Schließen weg.
   Das meldet speicherArt() als 'fluechtig'. */
import {merkeWelt} from '../welten.js';
import {merkeStimmungsSet,pruefeStimmungsSet} from '../stimmung.js';
import {pruefeTagesplan} from '../growth/tagesplan.js';
import {leererStand,pruefeEintrag,pruefeStand,pruefeAktivitaet,pruefeWachstum} from './modell.js';

const DB_NAME='lichtung',DB_VERSION=1;
let dbVersprechen=null,art=null,fluechtig=null;

function oeffne(){
  if(dbVersprechen)return dbVersprechen;
  dbVersprechen=new Promise(res=>{
    let anfrage;
    try{anfrage=globalThis.indexedDB?.open(DB_NAME,DB_VERSION)}catch{anfrage=null}
    if(!anfrage){art='fluechtig';return res(null)}
    anfrage.onupgradeneeded=()=>{
      const db=anfrage.result;
      if(!db.objectStoreNames.contains('eintraege'))db.createObjectStore('eintraege',{keyPath:'datum'});
      if(!db.objectStoreNames.contains('werte'))db.createObjectStore('werte');
    };
    anfrage.onsuccess=()=>{art='geraet';res(anfrage.result)};
    anfrage.onerror=()=>{art='fluechtig';res(null)};
    anfrage.onblocked=()=>{/* alte Version noch offen in anderem Fenster, wartet */};
  });
  return dbVersprechen;
}

const fertig=tx=>new Promise((res,rej)=>{tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('Speichern abgebrochen'))});
const ergebnis=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});

function speicherFluechtig(){
  if(!fluechtig){const s=leererStand();fluechtig={eintraege:{},werte:{aktivitaeten:s.aktivitaeten,wachstum:null,meta:{}}}}
  return fluechtig;
}

export async function speicherArt(){await oeffne();return art}

/* Bittet den Browser, die Daten nicht von selbst zu löschen. Ob er zustimmt, entscheidet er. Gibt true/false/null (unbekannt) zurück. */
export async function bitteUmDauerhaft(){
  try{
    if(!navigator.storage?.persist)return null;
    if(await navigator.storage.persisted())return true;
    return await navigator.storage.persist();
  }catch{return null}
}

/* Jedes Laden merkt sich die Welt des Stands (Paket 11a): Farben am <html> folgen ihr. Seit Paket 20 auch das Stimmungs-Set. */
export async function ladeStand(){const s=await ladeStandRoh();merkeWelt(s.wachstum.welt);merkeStimmungsSet(s.stimmungsSet);return s}
async function ladeStandRoh(){
  const db=await oeffne();
  if(!db){const f=speicherFluechtig();return pruefeStand({aktivitaeten:f.werte.aktivitaeten,eintraege:structuredClone(f.eintraege),wachstum:f.werte.wachstum,stimmungsSet:f.werte.stimmungsSet,tagesplan:structuredClone(f.werte.tagesplan??null)})}
  const tx=db.transaction(['eintraege','werte'],'readonly');
  const [liste,aktivitaeten,wachstum,stimmungsSet,tagesplan]=await Promise.all([
    ergebnis(tx.objectStore('eintraege').getAll()),
    ergebnis(tx.objectStore('werte').get('aktivitaeten')),
    ergebnis(tx.objectStore('werte').get('wachstum')),
    ergebnis(tx.objectStore('werte').get('stimmungsSet')),
    ergebnis(tx.objectStore('werte').get('tagesplan'))
  ]);
  const eintraege={};for(const e of liste)eintraege[e.datum]=e;
  return pruefeStand({aktivitaeten:aktivitaeten??leererStand().aktivitaeten,eintraege,wachstum:wachstum??null,stimmungsSet,tagesplan});
}

export async function speichereEintrag(e){
  const sauber=pruefeEintrag({...e,geaendert:new Date().toISOString()},e.datum);
  const db=await oeffne();
  if(!db){speicherFluechtig().eintraege[sauber.datum]=structuredClone(sauber);return sauber}
  const tx=db.transaction('eintraege','readwrite');
  tx.objectStore('eintraege').put(sauber);
  await fertig(tx);return sauber;
}

export async function speichereAktivitaeten(liste){
  const sauber=liste.map(pruefeAktivitaet);
  const db=await oeffne();
  if(!db){speicherFluechtig().werte.aktivitaeten=structuredClone(sauber);return}
  const tx=db.transaction('werte','readwrite');
  tx.objectStore('werte').put(sauber,'aktivitaeten');
  await fertig(tx);
}

/* Stimmungs-Set (Paket 20): {zeichen, woerter}, oder null (dann gilt wieder das Set der Welt) */
export async function speichereStimmungsSet(set){
  const sauber=set==null?null:pruefeStimmungsSet(set);
  if(set!=null&&!sauber)throw new Error('Dieses Stimmungs-Set kennt die App nicht.');
  const db=await oeffne();
  if(!db){speicherFluechtig().werte.stimmungsSet=sauber}
  else{
    const tx=db.transaction('werte','readwrite');
    if(sauber)tx.objectStore('werte').put(sauber,'stimmungsSet');else tx.objectStore('werte').delete('stimmungsSet');
    await fertig(tx);
  }
  merkeStimmungsSet(sauber);
  return sauber;
}

/* Vorhaben des Tages (Paket 30): ändert den Tagesplan in einem Schritt. f bekommt den alten Plan (oder null) und gibt den neuen zurück.
   Lesen und Schreiben in einer Transaktion, damit sich Karte und Eintragen nicht gegenseitig überschreiben. Gibt den neuen Plan zurück. */
export async function aendereTagesplan(f){
  const db=await oeffne();
  if(!db){const w=speicherFluechtig().werte;w.tagesplan=pruefeTagesplan(f(structuredClone(w.tagesplan??null)));return structuredClone(w.tagesplan)}
  const tx=db.transaction('werte','readwrite'),st=tx.objectStore('werte');
  let neu=null;
  const r=st.get('tagesplan');
  r.onsuccess=()=>{neu=pruefeTagesplan(f(pruefeTagesplan(r.result)));if(neu)st.put(neu,'tagesplan');else st.delete('tagesplan')};
  await fertig(tx);
  return neu;
}

/* Nur die Angabe zum Wachstum (seit Paket 4: Wechsel von Regel 1 auf Regel 2, solange die Welt im ersten Gebiet ist).
   vorher (freiwillig, seit Paket 10d): nur schreiben, wenn im Speicher noch dieser Wert steht (oder gar keiner).
   Prüfen und Schreiben in einem Schritt. So überschreibt der beim ersten Öffnen gezogene Start keine Sicherung,
   die währenddessen eingespielt wurde. Gibt zurück, ob geschrieben wurde. */
const gleichesWachstum=(a,b)=>a==null||(a.regelVersion===b.regelVersion&&(a.welt??null)===(b.welt??null)&&(a.altGebiete??1)===(b.altGebiete??1)&&JSON.stringify(a.start??null)===JSON.stringify(b.start??null));
export async function speichereWachstum(w,vorher=null){
  const neu=pruefeWachstum(w);
  const db=await oeffne();
  if(!db){const f=speicherFluechtig();if(vorher&&!gleichesWachstum(f.werte.wachstum,vorher))return false;f.werte.wachstum=neu;return true}
  const tx=db.transaction('werte','readwrite'),ablage=tx.objectStore('werte');
  let geschrieben=true;
  if(vorher){const alt=await ergebnis(ablage.get('wachstum'));if(!gleichesWachstum(alt,vorher))geschrieben=false}
  if(geschrieben)ablage.put(neu,'wachstum');
  await fertig(tx);
  return geschrieben;
}

/* Ersetzt alles auf einmal. Entweder klappt alles, oder es bleibt der alte Stand (eine Transaktion). */
export async function ersetzeStand(stand){
  const s=pruefeStand(stand);
  const db=await oeffne();
  if(!db){const f=speicherFluechtig();f.eintraege=structuredClone(s.eintraege);f.werte.aktivitaeten=structuredClone(s.aktivitaeten);f.werte.wachstum=structuredClone(s.wachstum);f.werte.stimmungsSet=s.stimmungsSet??null;f.werte.tagesplan=structuredClone(s.tagesplan??null);delete f.werte.meta?.aufbau;return}
  const tx=db.transaction(['eintraege','werte'],'readwrite');
  const ein=tx.objectStore('eintraege'),werte=tx.objectStore('werte');
  ein.clear();
  for(const e of Object.values(s.eintraege))ein.put(e);
  werte.put(s.aktivitaeten,'aktivitaeten');
  werte.put(s.wachstum,'wachstum');
  if(s.stimmungsSet)werte.put(s.stimmungsSet,'stimmungsSet');else werte.delete('stimmungsSet');
  if(s.tagesplan)werte.put(s.tagesplan,'tagesplan');else werte.delete('tagesplan');
  /* Paket 34: Ein ganz neuer Stand (Einspielen, Beispieldaten) steht gleich da. Nacheinander entsteht nur, was nach und nach dazukommt. */
  const m=werte.get('meta');m.onsuccess=()=>{if(m.result?.aufbau){const {aufbau:_,...rest}=m.result;werte.put(rest,'meta')}};
  await fertig(tx);
}

/* Löscht Einträge, Aktivitäten, Wachstum, das Stimmungs-Set und den Tagesplan. Meta (z. B. letzte Sicherung) bleibt. Danach gilt wieder die Standardliste. */
export async function loescheAlles(){
  const db=await oeffne();
  if(!db){const f=speicherFluechtig();f.eintraege={};f.werte.aktivitaeten=leererStand().aktivitaeten;f.werte.wachstum=null;f.werte.stimmungsSet=null;f.werte.tagesplan=null;return}
  const tx=db.transaction(['eintraege','werte'],'readwrite');
  tx.objectStore('eintraege').clear();
  tx.objectStore('werte').delete('aktivitaeten');
  tx.objectStore('werte').delete('wachstum');
  tx.objectStore('werte').delete('stimmungsSet');
  tx.objectStore('werte').delete('tagesplan');
  await fertig(tx);
}

export async function ladeMeta(){
  const db=await oeffne();
  if(!db)return {...speicherFluechtig().werte.meta};
  const tx=db.transaction('werte','readonly');
  return (await ergebnis(tx.objectStore('werte').get('meta')))??{};
}
export async function setzeMeta(teil){
  const db=await oeffne();
  if(!db){Object.assign(speicherFluechtig().werte.meta,teil);return}
  const tx=db.transaction('werte','readwrite');
  const st=tx.objectStore('werte');
  /* Lesen und Schreiben im selben Rückruf, damit die Transaktion dazwischen nicht schließt */
  const r=st.get('meta');
  r.onsuccess=()=>st.put({...(r.result??{}),...teil},'meta');
  await fertig(tx);
}
