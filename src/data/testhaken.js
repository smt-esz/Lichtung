/* Testhaken: Die Werkstatt (Testknöpfe, Uhr, Beispieldaten) gibt es für Benutzer nicht mehr.
   Sie erscheint nur, wenn ein automatischer Test den Merker lichtung-werkstatt setzt und ?werkstatt in der Adresse steht. */
export function istWerkstatt(){
  try{return localStorage.getItem('lichtung-werkstatt')==='1'&&new URLSearchParams(location.search).has('werkstatt')}catch{return false}
}
