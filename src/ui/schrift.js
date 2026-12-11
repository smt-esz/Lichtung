/* Seit Paket 33 (ruhiger Start): Warten, bis die Schriften da sind, höchstens kurz.
   Vorher stand zuerst die Ersatzschrift, dann sprang alles auf Cormorant Garamond und Figtree, und die Datumspille wurde schmaler.
   Die Schriften liegen lokal und im Cache des Service Workers, die Wartezeit ist meist nicht zu sehen. Kommen sie nicht in
   HOECHSTENS Millisekunden, geht es trotzdem weiter (dann wie früher mit Ersatzschrift). */
const SCHRIFTEN=['600 1em "Cormorant Garamond"','700 1em "Cormorant Garamond"','400 1em Figtree','600 1em Figtree'];
export const HOECHSTENS=300;
let warten=null;
export function schriftDa(){
  if(warten)return warten;
  const laden=typeof document!=='undefined'&&document.fonts?.load?Promise.all(SCHRIFTEN.map(f=>document.fonts.load(f))).catch(()=>{}):Promise.resolve();
  warten=Promise.race([laden,new Promise(r=>setTimeout(r,HOECHSTENS))]);
  return warten;
}
