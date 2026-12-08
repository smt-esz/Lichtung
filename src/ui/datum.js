/* Datum, bewusst ohne Uhrzeit */
import {logischerTag} from '../growth/tag.js';
export function datumText(d=new Date()){return d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}
/* Der Tag, der gerade gilt (Tagesgrenze 4 Uhr): um 0:30 noch der Vortag, wie beim Eintragen. */
export function logischesDatumText(){const [j,m,t]=logischerTag().split('-').map(Number);return datumText(new Date(j,m-1,t,12))}
