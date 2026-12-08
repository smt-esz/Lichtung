/* Alle Zeichner für die Karte (Paket 5). Die Karte fragt nur hier.
   Für jeden Namen gibt es entweder eine fertige Grafik (bauwerke.js und folgende) oder noch den Platzhalter aus Paket 4.
   Schnittstelle wie in Paket 4: ZEICHNER[art][stufe](c, x, y, info), Fußpunkt unten in der Mitte. */
import * as PH from './platzhalter.js';
import {BAUWERKE} from './bauwerke.js';
import {spriteBild,stempel} from './pinsel.js';

const GRAFIK={bauwerk:BAUWERKE,pflanze:{},tier:{},ueberraschung:{}};
const MASS={bauwerk:{b:64,h:56,fuss:8},pflanze:{b:32,h:32,fuss:4},tier:{b:32,h:32,fuss:4},ueberraschung:{b:32,h:32,fuss:4}};

export const grafikVon=(art,name)=>GRAFIK[art]?.[name]??null;
export const hatGrafik=(art,name)=>!!grafikVon(art,name);

function bild(art,stufe,info){
  const g=grafikVon(art,info.name);if(!g?.stufen?.[stufe])return null;
  const winter=info.gebietArt==='berge';
  return spriteBild(`${art}|${info.name}|${stufe}|${winter?1:0}`,(o,u)=>g.stufen[stufe](o,u,info),g.mass??MASS[art]);
}

export const ZEICHNER=Object.fromEntries(Object.entries(PH.ZEICHNER).map(([art,liste])=>[art,
  liste.map((platzhalter,stufe)=>platzhalter&&((c,x,y,info)=>{const b=bild(art,stufe,info);if(b)stempel(c,b,x,y);else platzhalter(c,x,y,info)}))]));

export const TIER_FIGUR=PH.TIER_FIGUR;
export const farbeVon=PH.farbeVon;

/* Halbe Breite in Pixeln, dort steht die Arbeitsfigur */
export const breiteVon=(art,name)=>(grafikVon(art,name)?.breite??13)*2;

/* Was nachts leuchtet. Liste von {x, y, r, farbe, flackern} in Pixeln */
export function lichterVon(art,stufe,name,x,y,letzte){
  const g=grafikVon(art,name);
  if(!g)return PH.lichterVon(art,stufe,name,x,y,letzte);
  if(stufe!==letzte||!g.lichter)return [];
  return g.lichter.map(([lx,ly,r])=>({x:x+lx*2,y:y+ly*2,r:r*2,farbe:'255,205,130',flackern:.12}));
}

/* Wo fertig Rauch aufsteigt: {x, y} in Pixeln oder null */
export function rauchVon(art,stufe,name,x,y,letzte){
  const g=grafikVon(art,name);
  return g?.rauch&&stufe===letzte?{x:x+g.rauch[0]*2,y:y+g.rauch[1]*2}:null;
}
