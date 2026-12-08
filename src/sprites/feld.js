/* Felder an Bauwerken (Regel 3, Paket 10d). Ein Feld liegt flach neben seinem Bauwerk und wächst mit dessen Stufen:
   Grund: ein Streifen umgegrabene Erde. Wände: ganzes Feld umgegraben, erste Keime. Dach: grüne Reihen. Fertig: reif.
   art 'korn' (Scheune, Kornspeicher): goldene Ähren. art 'blumen' (Bienenhaus): bunte Blühreihen.
   Gezeichnet wird in den Boden des Gebiets (vor dem Jahreszeit-Anstrich), in 2-px-Einheiten wie die Landschaft. */
import {hash} from '../canvas/rauschen.js';

const ERDE=['#7b5a3a','#68492e','#8e6a45'];
const KEIM=['#7fae48','#5c8833'];
const KORN=['#d8b24a','#c39a35','#e8cc6c','#a8842c'];
const BLUMEN=['#c86fa8','#e8d65a','#8f7ad0','#f2f0e6','#e07a5a'];

/* c: Kontext, x, y, b, h: Rechteck in Pixeln, stufe 0 bis 3, art, saat: fester Zufall */
export function zeichneFeld(c,x,y,b,h,stufe,art='korn',saat=0){
  const rand=4,X=x+rand,Y=y+rand,B=b-rand*2,H=h-rand*2;
  const reihen=Math.floor(H/6);
  const bis=stufe===0?Math.ceil(reihen*.45):reihen;
  for(let r=0;r<bis;r++){
    const ry=Y+r*6;
    /* Furche und Damm */
    c.fillStyle=ERDE[1];c.fillRect(X,ry,B,2);
    c.fillStyle=ERDE[0];c.fillRect(X,ry+2,B,4);
    for(let k=0;k<B;k+=2){const n=hash(k+saat,r,31);if(n<.18){c.fillStyle=ERDE[2];c.fillRect(X+k,ry+2,2,2)}}
    if(stufe===0){const ende=X+Math.round(B*.7);c.fillStyle='#5c8833';c.fillRect(ende,ry,X+B-ende,6);continue}
    for(let k=2;k<B-2;k+=4){const n=hash(k+saat,r,32);
      if(stufe===1){if(n<.55){c.fillStyle=KEIM[n<.3?0:1];c.fillRect(X+k,ry+2,2,2)}continue}
      if(stufe===2){c.fillStyle=KEIM[n<.5?0:1];c.fillRect(X+k,ry,2,4);if(n<.4){c.fillStyle=KEIM[0];c.fillRect(X+k+2,ry+2,2,2)}continue}
      if(art==='blumen'){c.fillStyle=KEIM[1];c.fillRect(X+k,ry+2,2,4);c.fillStyle=BLUMEN[Math.floor(hash(r,saat,33)*BLUMEN.length+n*1.5)%BLUMEN.length];c.fillRect(X+k,ry,2,2);if(n<.5)c.fillRect(X+k+2,ry+2,2,2)}
      else{c.fillStyle=KORN[n<.5?0:1];c.fillRect(X+k,ry-2,2,6);c.fillStyle=n<.3?KORN[2]:KORN[3];c.fillRect(X+k,ry-2,2,2)}
    }
  }
  /* Feldrand: ein paar Halme in der Wiese, damit das Feld nicht ausgeschnitten wirkt */
  for(let k=0;k<b;k+=2){const n=hash(k,saat,34);if(n<.25){c.fillStyle='#4b7329';c.fillRect(x+k,y+rand-2,2,2)}if(n>.8){c.fillStyle='#4b7329';c.fillRect(x+k,y+h-rand,2,2)}}
}
