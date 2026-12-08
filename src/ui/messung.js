/* Messzeile im Fach Sichern (Nachtrag 10d): zeigt, wie groß iOS den Bildschirm, die Seite und die App wirklich macht.
   Gedacht für den Streifen unter der Reiterleiste in der Home-Bildschirm-App: ein Screenshot davon zeigt die echten Zahlen.
   Alle Werte in CSS-Pixeln (Punkten). Nur lesen, nichts wird gespeichert. */
const hoehe=css=>{
  const p=document.createElement('div');
  p.style.cssText='position:fixed;left:0;top:0;width:1px;visibility:hidden;pointer-events:none;'+css;
  document.body.append(p);const h=p.getBoundingClientRect().height;p.remove();return Math.round(h);
};
const r=x=>Math.round(x);
const bereich=s=>{const e=document.querySelector(s);if(!e)return '?';const b=e.getBoundingClientRect();return `${r(b.top)} bis ${r(b.bottom)}`};

export function messText(){
  const vv=window.visualViewport;
  const alleinstehend=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  return [
    `Bildschirm ${screen.width} x ${screen.height}, innen ${innerHeight}, html ${document.documentElement.clientHeight}`,
    `body ${bereich('body')}, App ${bereich('#app')}, Leiste ${bereich('.tabs')}`,
    `vh ${hoehe('height:100vh')}, svh ${hoehe('height:100svh')}, lvh ${hoehe('height:100lvh')}, dvh ${hoehe('height:100dvh')}, fill ${hoehe('height:-webkit-fill-available')}`,
    `Rand oben ${hoehe('height:env(safe-area-inset-top)')}, unten ${hoehe('height:env(safe-area-inset-bottom)')}`,
    `Sichtfeld ${vv?`${r(vv.height)} ab ${r(vv.offsetTop)}`:'?'}, eigenständig ${alleinstehend?'ja':'nein'}, Pixel ${devicePixelRatio}`,
    `CSS ${getComputedStyle(document.documentElement).getPropertyValue('--stand').trim().replace(/['"]/g,'')||'alt'}, Klasse ${document.documentElement.classList.contains('eigenstaendig')?'ja':'nein'}, body Höhe ${getComputedStyle(document.body).height}, tote Zone ${hoehe('height:var(--unten)')}`
  ].join('\n');
}

/* Schreibt die Messung in ein Element und hält sie aktuell, solange es im Dokument ist */
export function zeigeMessung(el){
  const neu=()=>{if(el.isConnected)el.textContent=messText()};
  neu();
  addEventListener('resize',neu);window.visualViewport?.addEventListener('resize',neu);
  return neu;
}
