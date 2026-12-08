/* Wo die Gebiete liegen (Paket 4). Reine Rechnung, ohne Zeichnen, in Node testbar.

   Ein Gebiet ist so groß wie die Stiltest-Szene: 18 x 15 Kacheln zu 32 Pixeln, also 576 x 480 Pixel.
   Gebiete liegen auf einem Raster. Das erste liegt bei (0, 0). Jedes neue Gebiet schließt an das vorige an
   (dorthin führt der Pfad), auf einer freien Seite, die der feste Zufall wählt. So kann die Welt in jede Richtung wachsen.
   Ist das vorige Gebiet rundum zugebaut, schließt das neue an irgendein anderes Gebiet an.
   An der Meerseite einer Küste schließt nie etwas an.
   Die Lage hängt nur an der Nummer und der Art der Gebiete, also bleibt sie für immer gleich. */
import {zahlAus} from '../growth/zufall.js';

export const KACHEL=32, KACHELN_B=18, KACHELN_H=15;
export const GEBIET_B=KACHEL*KACHELN_B, GEBIET_H=KACHEL*KACHELN_H;
export const RAND=0.25;   // Zoomgrenze: erschlossene Fläche plus 25 Prozent Rand auf jeder Seite

export const SEITEN={n:[0,-1],o:[1,0],s:[0,1],w:[-1,0]};
const GEGEN={n:'s',s:'n',o:'w',w:'o'};
const key=(x,y)=>`${x},${y}`;

/* arten: Liste der Gebietsarten nach Nummer (auch die des nächsten, noch nicht offenen Gebiets).
   Ergebnis: je Gebiet {nr, gx, gy, art, eingang (Seite zum Gebiet davor), ausgang (Seite zum nächsten), meer (nur Küste)} */
export function lageDerGebiete(arten){
  const lage=[],belegt=new Map(),gesperrt=new Set();
  const frei=(x,y)=>!belegt.has(key(x,y))&&!gesperrt.has(key(x,y));
  const freieSeiten=g=>Object.entries(SEITEN).filter(([,[dx,dy]])=>frei(g.gx+dx,g.gy+dy)).map(([s])=>s);
  for(let nr=0;nr<arten.length;nr++){
    let g;
    if(nr===0)g={nr,gx:0,gy:0};
    else{
      let von=lage[nr-1],seiten=freieSeiten(von);
      if(!seiten.length){
        /* rundum belegt: das jüngste Gebiet mit freier Seite */
        for(let k=nr-2;k>=0&&!seiten.length;k--){von=lage[k];seiten=freieSeiten(von)}
      }
      const s=seiten[Math.floor(zahlAus(`lage|${nr}`)*seiten.length)];
      const [dx,dy]=SEITEN[s];
      g={nr,gx:von.gx+dx,gy:von.gy+dy,eingang:GEGEN[s],von:von.nr};
      if(von.nr===nr-1)von.ausgang=s;else von.ausgaengeSpaeter=[...(von.ausgaengeSpaeter??[]),s];
    }
    g.art=arten[nr];
    belegt.set(key(g.gx,g.gy),nr);
    if(g.art==='kueste'){
      /* Meer auf einer freien Seite, nicht am Eingang */
      const moegl=freieSeiten(g).filter(s=>s!==g.eingang);
      if(moegl.length){
        g.meer=moegl[Math.floor(zahlAus(`meer|${nr}`)*moegl.length)];
        const [dx,dy]=SEITEN[g.meer];gesperrt.add(key(g.gx+dx,g.gy+dy));g.meerZelle=[g.gx+dx,g.gy+dy];
      }
    }
    lage.push(g);
  }
  return lage;
}

/* Fläche der offenen Gebiete in Pixeln: {x0,y0,x1,y1}. Mit rand=RAND kommen 25 Prozent der Breite und Höhe auf jeder Seite dazu. */
export function flaeche(lage,offen=lage.length,rand=0){
  let gx0=Infinity,gy0=Infinity,gx1=-Infinity,gy1=-Infinity;
  for(const g of lage.slice(0,offen)){gx0=Math.min(gx0,g.gx);gy0=Math.min(gy0,g.gy);gx1=Math.max(gx1,g.gx);gy1=Math.max(gy1,g.gy)}
  const x0=gx0*GEBIET_B,y0=gy0*GEBIET_H,x1=(gx1+1)*GEBIET_B,y1=(gy1+1)*GEBIET_H,w=x1-x0,h=y1-y0;
  return {x0:x0-w*rand,y0:y0-h*rand,x1:x1+w*rand,y1:y1+h*rand};
}
