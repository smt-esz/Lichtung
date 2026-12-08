/* Werkstatt (Testknöpfe, Uhr, Beispieldaten): Für Benutzer der App gibt es sie nicht.
   Sie erscheint nur in der Arbeitsstand-Vorschau (data-werkstatt am <html>, steht nur dort in der index.html)
   oder wenn ein automatischer Test den Merker lichtung-werkstatt setzt und ?werkstatt in der Adresse steht. */
export function istWerkstatt(){
  try{
    if('werkstatt' in document.documentElement.dataset)return true;
    return localStorage.getItem('lichtung-werkstatt')==='1'&&new URLSearchParams(location.search).has('werkstatt');
  }catch{return false}
}
