import {datumText} from '../ui/datum.js';

/* Leere Seite aus Paket 1. Stimmung, Aktivitäten, Nicht vergessen und Gedanke kommen in Paket 6. */
export function erstelleEintragen(){
  const el=document.createElement('section');
  el.id='eintragen';el.className='view';el.setAttribute('aria-label','Eintragen');
  el.innerHTML=`<header class="top"><h2></h2><p class="sub">Was davon passt zu heute?</p></header>
    <div class="leer"><p>Hier trägst du bald ein, was heute war.</p></div>`;
  return {el,zeigen(){el.querySelector('h2').textContent=datumText()},verbergen(){}};
}
