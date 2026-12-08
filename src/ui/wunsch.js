/* Übergabe zwischen Ansichten: Der Rückblick sagt Eintragen, auf welchen Tag es springen soll.
   Bewusst keine Adresse wie #eintragen/2026-12-03: In Vorschauen (Artefakt) geht nur ein einfaches #name durch. */
let tag=null;
export const wuensche=t=>{tag=t};
export const nimmWunsch=()=>{const t=tag;tag=null;return t};

/* Der Tagesvorschlag sagt Eintragen, welche Aktivität er hervorheben soll (nur hervorheben, nicht abhaken) */
let aktivitaet=null;
export const merkeAktivitaet=id=>{aktivitaet=id};
export const nimmAktivitaet=()=>{const a=aktivitaet;aktivitaet=null;return a};
