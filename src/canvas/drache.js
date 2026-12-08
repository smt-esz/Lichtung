/* Ein Drache fliegt ab und zu über die Karte (Paket 11b, nur in der Fantasy-Welt).
   Wie die Vogelschatten sieht man nur seinen Schatten, der über die offenen Gebiete zieht. Selten: etwa alle drei Minuten
   einmal für gut 20 Sekunden, fest aus der Uhr gerechnet. Meist gleitet er, ab und zu ein kurzer Flügelschlag. */
import {hash} from './rauschen.js';

export const DRACHE_TAKT=180,DRACHE_DAUER=22;

/* z: Zeit in Sekunden. rahmen: {x0,y0,x1,y1} der offenen Fläche in Pixeln. Ergebnis {x, y, winkel, spanne} oder null. */
export function drachenFlug(z,rahmen){
  const k=Math.floor(z/DRACHE_TAKT),t=(z-k*DRACHE_TAKT)/DRACHE_DAUER;
  if(t<0||t>=1||!rahmen)return null;
  const w=rahmen.x1-rahmen.x0,h=rahmen.y1-rahmen.y0,rand=140;
  const a=hash(k,3,91)*Math.PI*2,cx=rahmen.x0+w*(.3+hash(k,4,91)*.4),cy=rahmen.y0+h*(.3+hash(k,5,91)*.4);
  const halb=Math.hypot(w,h)/2+rand,dx=Math.cos(a),dy=Math.sin(a);
  const x=cx+dx*halb*(t*2-1)+Math.sin(t*5+k)*20*-dy,y=cy+dy*halb*(t*2-1)+Math.sin(t*5+k)*20*dx;
  const ts=z-k*DRACHE_TAKT,schlag=(ts%6)<1.2?.55+.45*Math.abs(Math.cos(ts*Math.PI*2.5)):1;
  return {x,y,winkel:a,spanne:schlag};
}

/* Schattenform, Kopf in Flugrichtung. Größe etwa zwei Kacheln Spannweite. */
export function zeichneDrachenschatten(c,f,deckung=.24){
  c.save();c.translate(Math.round(f.x),Math.round(f.y));c.rotate(f.winkel);c.globalAlpha*=deckung;c.fillStyle='#000';
  c.fillRect(-12,-3,24,6);c.fillRect(-10,-4,16,8);c.fillRect(12,-2,8,4);c.fillRect(19,-3,5,6);
  c.fillRect(-28,-1,16,2);c.fillRect(-32,-2,5,4);
  const s=f.spanne;
  for(const r of [-1,1]){for(let i=0;i<8;i++){const l=(30-i*2.6)*s,b=4;c.fillRect(-2-i*2.2,r>0?2:-2-l,b,l)}}
  c.restore();
}
