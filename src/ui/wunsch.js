/* Übergabe zwischen Ansichten: Der Rückblick sagt Eintragen, auf welchen Tag es springen soll.
   Bewusst keine Adresse wie #eintragen/2026-12-03: In Vorschauen (Artefakt) geht nur ein einfaches #name durch. */
let tag=null;
export const wuensche=t=>{tag=t};
export const nimmWunsch=()=>{const t=tag;tag=null;return t};

