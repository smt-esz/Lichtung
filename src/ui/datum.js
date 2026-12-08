/* Datum, bewusst ohne Uhrzeit */
export function datumText(d=new Date()){return d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}
