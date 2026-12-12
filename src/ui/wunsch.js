/* Übergabe zwischen Ansichten: Der Rückblick sagt Eintragen, auf welchen Tag es springen soll.
   Bewusst keine Adresse wie #eintragen/2026-12-03: In Vorschauen (Artefakt) geht nur ein einfaches #name durch. */
let tag=null;
export const wuensche=t=>{tag=t};
export const nimmWunsch=()=>{const t=tag;tag=null;return t};

/* Seit Paket 30: Die Frage am Morgen auf der Karte sagt Eintragen, dass es gleich ans Vormerken geht. */
let planen=false;
export const wuenschePlanen=()=>{planen=true};
export const nimmPlanen=()=>{const p=planen;planen=false;return p};
