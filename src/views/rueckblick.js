/* Leere Seite aus Paket 1. Die Wochenansichten kommen in Paket 7. */
export function erstelleRueckblick(){
  const el=document.createElement('section');
  el.id='rueckblick';el.className='view';el.setAttribute('aria-label','Rückblick');
  el.innerHTML=`<header class="top"><h2>Diese Woche</h2><p class="sub">Ein Blick zurück, ohne Druck.</p></header>
    <div class="leer"><p>Hier siehst du bald, was die Woche gebracht hat.</p></div>`;
  return {el,zeigen(){},verbergen(){}};
}
