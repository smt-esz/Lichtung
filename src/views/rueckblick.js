import {erstelleSichern} from '../ui/sichern.js';

/* Die Wochenansichten kommen in Paket 7. Der Bereich "Sichern" sitzt vorerst hier. */
export function erstelleRueckblick(){
  const el=document.createElement('section');
  el.id='rueckblick';el.className='view';el.setAttribute('aria-label','Rückblick');
  el.innerHTML=`<header class="top"><h2>Diese Woche</h2><p class="sub">Ein Blick zurück, ohne Druck.</p></header>
    <div class="leer"><p>Hier siehst du bald, was die Woche gebracht hat.</p></div>`;
  /* Werkstatt (Testknöpfe): mit ?werkstatt in der Adresse oder data-werkstatt am <html> (so in der Vorschau) */
  const werkstatt=new URLSearchParams(location.search).has('werkstatt')||'werkstatt' in document.documentElement.dataset;
  const sichern=erstelleSichern({werkstatt});
  el.append(sichern.el);
  return {el,zeigen(){sichern.auffrischen()},verbergen(){}};
}
