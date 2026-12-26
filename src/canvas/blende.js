/* Überblendung (v164, Nutzer 2026-12-26: Zurückspulen weicher und langsamer): Über der Karte liegt kurz ihr voriges Bild und verblasst.
   Das Verblassen läuft als Animation im Browser weiter, auch wenn die Karte gerade die nächste Welt baut und nicht zeichnen kann. */
export function erstelleBlende(canvas){
  let bild=null,lauf=null;
  const weg=()=>{lauf?.cancel();lauf=null;bild?.remove();bild=null};
  return {
    weg,laeuft:()=>!!bild,
    /* Merkt, was gerade zu sehen ist (auch mitten in einer Überblendung). Danach darf die Karte neu gezeichnet werden. */
    nimm(){
      const neu=document.createElement('canvas');neu.width=canvas.width;neu.height=canvas.height;neu.className='blende';neu.setAttribute('aria-hidden','true');
      neu.style.width=canvas.style.width;neu.style.height=canvas.style.height;
      const c=neu.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;c.drawImage(canvas,0,0);
      if(bild&&bild.width===neu.width&&bild.height===neu.height){c.globalAlpha=+getComputedStyle(bild).opacity;c.drawImage(bild,0,0)}
      weg();bild=neu;canvas.after(neu);
    },
    /* Lässt es in ms verblassen. Fertig, wenn es weg ist oder jemand die Karte anfasst. */
    los(ms){
      const b=bild;if(!b)return Promise.resolve();
      if(!b.animate){weg();return Promise.resolve()}
      const l=lauf=b.animate([{opacity:1},{opacity:0}],{duration:ms,easing:'linear',fill:'forwards'});
      return l.finished.then(()=>{if(bild===b)weg()},()=>{});
    }
  };
}
