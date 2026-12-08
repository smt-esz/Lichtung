/* Kleine Symbole für Aktivitäten, als Linienzeichnung im Code (24 x 24, Farbe folgt der Schrift).
   Für Aktivitäten ohne eigenes Symbol steht der Anfangsbuchstabe in einem Ring. */
const NS='http://www.w3.org/2000/svg';

const ZEICHNUNGEN={
  gitarre:'<path d="M9.5 10.6A3.2 3.2 0 1 1 13.4 14.5A5 5 0 1 1 9.5 10.6Z"/><circle cx="9.4" cy="14.6" r="1.1"/><path d="M14.6 9.4L20.5 3.5M19 2.5l2.5 2.5"/>',
  yoga:'<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5v6.5M12 8.5L8 4.5M12 8.5l4-4M12 14l3.5 7M12 14.5L8 15.5l4.5 2.5"/>',
  radfahren:'<circle cx="6" cy="16" r="3.8"/><circle cx="18" cy="16" r="3.8"/><path d="M6 16l4-7h5M12 16l-2-7M12 16l3-7 3 7M9 7.5h2.5M14.5 7.5H17"/>',
  lesen:'<path d="M3 6.5q4.5-2 9 1 4.5-3 9-1v12q-4.5-2-9 1-4.5-3-9-1z"/><path d="M12 7.5v12"/>',
  putzen:'<path d="M19 3l-6.5 9.5"/><path d="M9.5 12.5l6 2.5 2.5 6.5H5.5z"/><path d="M9 17.5l.5 3M12.5 18l.5 3"/>',
  'bad-putzen':'<path d="M3 12.5h18v1.5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M6 12.5V7a2 2 0 0 1 4 0"/><circle cx="15.5" cy="7.5" r="1.6"/><circle cx="19" cy="9.5" r=".9"/><circle cx="13" cy="10" r=".8"/><path d="M7 19.5L6 21M17 19.5l1 1.5"/>',
  'fruehstueck-vorbereiten':'<path d="M4.5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M15.5 11h1.5a2.5 2.5 0 0 1 0 5h-1.8"/><path d="M8 3.5v3M11.5 3.5v3"/>'
};

/* Gezeichnet wird nach Schlüssel (Feld `symbol` der Aktivität), sonst nach id. So bleibt das Symbol, auch wenn der Name sich ändert. */
export function symbol(id,name='',schluessel=null){
  const s=document.createElementNS(NS,'svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.classList.add('symbol');
  s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.6');
  s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');
  const z=ZEICHNUNGEN[schluessel||id]||ZEICHNUNGEN[id];
  if(z){s.innerHTML=z;return s}
  const buchstabe=([...String(name||id).trim()][0]||'?').toLocaleUpperCase('de-DE');
  s.classList.add('ersatz');
  s.innerHTML='<circle cx="12" cy="12" r="9"/>';
  const t=document.createElementNS(NS,'text');
  t.setAttribute('x',12);t.setAttribute('y',16.4);t.setAttribute('text-anchor','middle');
  t.setAttribute('font-size','11.5');t.setAttribute('font-weight','600');t.setAttribute('font-family','Figtree,system-ui,sans-serif');
  t.setAttribute('fill','currentColor');t.setAttribute('stroke','none');
  t.textContent=buchstabe;s.append(t);
  return s;
}
export const HAT_SYMBOL=id=>id in ZEICHNUNGEN;
