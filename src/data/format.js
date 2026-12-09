/* Sicherungsdatei: Stand als JSON, mit Versionsnummer.
   Datei:
   { "app": "lichtung", "art": "sicherung", "formatVersion": 2, "exportiertAm": ISO-Zeit, "daten": { ...Stand ohne formatVersion... } }

   Ändert ein späteres Paket das Format, wird FORMAT_VERSION in modell.js erhöht und unten in UMSTELLUNGEN
   ein Schritt von der alten zur neuen Version ergänzt. Alte Sicherungen bleiben so einspielbar. */
import {FORMAT_VERSION,pruefeStand} from './modell.js';

/* UMSTELLUNGEN[n] macht aus Daten der Version n Daten der Version n+1. */
export const UMSTELLUNGEN={
  /* 1 -> 2 (Paket 3): wachstum war leer. Jetzt steht dort die Regelversion. Alte Sicherungen wachsen nach Regel 1,
     der ersten, die es gibt. So ergibt eine alte Sicherung genau die Welt, die Regel 1 aus ihren Einträgen baut. */
  1: daten=>({...daten,wachstum:{regelVersion:1}}),
};

export function sicherungAlsText(stand,jetzt=new Date()){
  const s=pruefeStand(stand);
  const {formatVersion,...daten}=s;
  return JSON.stringify({app:'lichtung',art:'sicherung',formatVersion,exportiertAm:jetzt.toISOString(),daten},null,1);
}

export function dateiName(jetzt=new Date()){
  const z=n=>String(n).padStart(2,'0');
  return `lichtung-sicherung-${jetzt.getFullYear()}-${z(jetzt.getMonth()+1)}-${z(jetzt.getDate())}.json`;
}

/* Liest eine Sicherung. Gibt {stand, exportiertAm} zurück oder wirft einen Fehler mit ruhiger, lesbarer Meldung. */
export function leseSicherung(text,umstellungen=UMSTELLUNGEN,zielVersion=FORMAT_VERSION){
  let roh;
  try{roh=JSON.parse(text)}catch{throw new Error('Die Datei lässt sich nicht lesen. Ist es die richtige?')}
  if(!roh||roh.app!=='lichtung')throw new Error('Das ist keine Sicherung von Lichtung.');
  if(roh.art==='ziele')throw new Error('Das ist eine Liste mit Vorhaben. Die gehört zu "Vorhaben einspielen".');
  if(roh.art!=='sicherung')throw new Error('Das ist keine Sicherung von Lichtung.');
  let v=roh.formatVersion;
  if(!Number.isInteger(v)||v<1)throw new Error('In der Sicherung fehlt die Versionsnummer.');
  if(v>zielVersion)throw new Error('Diese Sicherung stammt aus einer neueren Version der App. Bitte erst die App neu laden.');
  let daten=roh.daten;
  while(v<zielVersion){
    const schritt=umstellungen[v];
    if(!schritt)throw new Error(`Für Version ${v} fehlt ein Umstellschritt.`);
    daten=schritt(daten);v++;
  }
  return {stand:pruefeStand({...daten,formatVersion:v}),exportiertAm:typeof roh.exportiertAm==='string'?roh.exportiertAm:null};
}
