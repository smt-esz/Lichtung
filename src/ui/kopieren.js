/* Kopieren: Zwischenablage, wenn der Browser sie erlaubt. Sonst false, und der Aufrufer zeigt den Text markiert in einem Feld. */
export async function kopiere(text){
  try{await navigator.clipboard.writeText(text);return true}catch{return false}
}
