/* Namen von Zielen bleiben immer in höchstens zwei Zeilen (Paket 10b).
   Ein Wort wird nie mitten im Wort umgebrochen. Passt der Name nicht, wird die Schrift in kleinen Schritten kleiner,
   bis es in zwei Zeilen passt. Sehr lange Wörter schrumpfen so lange, bis sie in die Breite passen, höchstens bis zur Untergrenze.
   Wer sie benutzt: Element mit der Klasse "passe" (optional data-zeilen, data-min), danach passeAlleEin() aufrufen. */
export function passeEin(el,zeilen=2,min=10){
  if(!el||el.offsetParent===null)return;               // nicht sichtbar, kein Maß
  el.style.fontSize='';el.classList.remove('gekuerzt');
  const cs=getComputedStyle(el);
  let px=parseFloat(cs.fontSize);
  const verhaeltnis=(parseFloat(cs.lineHeight)||px*1.2)/px;
  const passt=()=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=px*verhaeltnis*zeilen+1;
  while(!passt()&&px>min){px-=.5;el.style.fontSize=px+'px'}
  /* Letzter Notanker: Auch an der Untergrenze nie mehr als zwei Zeilen zeigen */
  if(!passt())el.classList.add('gekuerzt');
}

export function passeAlleEin(wurzel=document){
  wurzel.querySelectorAll('.passe').forEach(e=>{
    passeEin(e,+(e.dataset.zeilen||2),+(e.dataset.min||10));
    /* v116: data-oder, zweiter Versuch mit mehr Zeilen, wenn es in data-zeilen auch an der Untergrenze nicht passt */
    if(e.classList.contains('gekuerzt')&&e.dataset.oder)passeEin(e,+e.dataset.oder,+(e.dataset.oderMin||10));
  });
}

/* Nach dem Zeichnen und wenn sich Größe oder Schrift ändern */
export function passeSpaeter(){requestAnimationFrame(()=>passeAlleEin())}
addEventListener('resize',passeSpaeter);
document.fonts?.ready?.then(passeSpaeter);
