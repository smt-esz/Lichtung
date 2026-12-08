/* Maße der Gebiete und die Zoomgrenze (Paket 4). Wo die Gebiete liegen, rechnet growth/weltkarte.js (lageDerWelt).
   Ein Gebiet ist so groß wie die Stiltest-Szene: 18 x 15 Kacheln zu 32 Pixeln, also 576 x 480 Pixel. */
export const KACHEL=32, KACHELN_B=18, KACHELN_H=15;
export const GEBIET_B=KACHEL*KACHELN_B, GEBIET_H=KACHEL*KACHELN_H;
export const RAND=0.25;   // Zoomgrenze: erschlossene Fläche plus 25 Prozent Rand auf jeder Seite

/* Fläche der offenen Gebiete in Pixeln: {x0,y0,x1,y1}. Mit rand=RAND kommen 25 Prozent der Breite und Höhe auf jeder Seite dazu. */
export function flaeche(lage,offen=lage.length,rand=0){
  let gx0=Infinity,gy0=Infinity,gx1=-Infinity,gy1=-Infinity;
  for(const g of lage.slice(0,offen)){gx0=Math.min(gx0,g.gx);gy0=Math.min(gy0,g.gy);gx1=Math.max(gx1,g.gx);gy1=Math.max(gy1,g.gy)}
  const x0=gx0*GEBIET_B,y0=gy0*GEBIET_H,x1=(gx1+1)*GEBIET_B,y1=(gy1+1)*GEBIET_H,w=x1-x0,h=y1-y0;
  return {x0:x0-w*rand,y0:y0-h*rand,x1:x1+w*rand,y1:y1+h*rand};
}
