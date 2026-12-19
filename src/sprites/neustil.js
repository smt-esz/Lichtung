/* Paket 28: Werkzeuge für Grafiken im neuen Stil (Licht von oben links, mehrere Töne je Fläche, wie Boden, Bäume und Fels).
   misch: zwei Hex-Farben mischen, Ergebnis wieder Hex (so rechnet fantasy.js die Farben weiter um).
   pixel: ein Bild aus Zeichen, ein Zeichen ist ein Bildpunkt (eine halbe Einheit). Punkt heißt leer. */
const hexZu=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const zuHex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const merk=new Map();
export function misch(a,b,k){const s=a+b+k;let r=merk.get(s);if(!r){const x=hexZu(a),y=hexZu(b);r=zuHex(x.map((v,i)=>v+(y[i]-v)*k));merk.set(s,r)}return r}
export const heller=(a,k)=>misch(a,'#fff4dc',k);
export const dunkler=(a,k)=>misch(a,'#1a1428',k);
/* Zeichenbild: x, y ist die linke obere Ecke in Einheiten, gespiegelt: von rechts nach links lesen */
export function pixel(o,x,y,zeilen,pal,{gespiegelt=false}={}){
  for(let r=0;r<zeilen.length;r++){const z=zeilen[r];
    for(let i=0;i<z.length;i++){const ch=z[i];if(ch==='.'||ch===' ')continue;const f=pal[ch];if(!f)continue;
      const q=gespiegelt?z.length-1-i:i;o.P(x+q/2,y+r/2,f)}}
}
/* Fester kleiner Zufall aus zwei Zahlen, 0 bis 1 */
export const wuerfel=(a,b,s=0)=>{let h=(a*374761393+b*668265263+s*362437)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
