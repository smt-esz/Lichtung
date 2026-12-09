/* Alle Zeichner für die Karte (Paket 5). Die Karte fragt nur hier.
   Für jeden Namen gibt es entweder eine fertige Grafik (bauwerke.js und folgende) oder noch den Platzhalter aus Paket 4.
   Schnittstelle wie in Paket 4: ZEICHNER[art][stufe](c, x, y, info), Fußpunkt unten in der Mitte. */
import * as PH from './platzhalter.js';
import {BAUWERKE} from './bauwerke.js';
import {BAUWERKE2} from './bauwerke2.js';
import {TIER_GRAFIK} from './tiere.js';
import {PFLANZEN_GRAFIK} from './pflanzen.js';
import {UEBERRASCHUNG_GRAFIK} from './ueberraschungen.js';
import {spriteBild,stempel} from './pinsel.js';
import {fantasyGrafiken} from './fantasy.js';
import {URZEIT} from './urzeit.js';
import {MEER} from './meer.js';
import {setzeTrocken} from './meerbauten.js';

const STANDARD={bauwerk:{...BAUWERKE,...BAUWERKE2},pflanze:PFLANZEN_GRAFIK,tier:TIER_GRAFIK,ueberraschung:UEBERRASCHUNG_GRAFIK};
/* Seit Paket 11b: Grafiken der Fantasy-Welt, abgeleitet aus den Standardgrafiken (fantasy.js). Gleiche Namen behalten die Standardgrafik. */
const FANTASY=fantasyGrafiken(STANDARD);
/* Seit Paket 13: Grafiken der Urzeit. Namen sind über alle Welten eindeutig (Test in urzeit.test.mjs), Standard geht vor. */
const GRAFIK=Object.fromEntries(Object.keys(STANDARD).map(a=>[a,{...MEER[a],...URZEIT[a],...FANTASY[a],...STANDARD[a]}]));
const MASS={bauwerk:{b:64,h:56,fuss:8},pflanze:{b:32,h:32,fuss:4},tier:{b:32,h:32,fuss:4},ueberraschung:{b:32,h:32,fuss:4}};

export const grafikVon=(art,name)=>GRAFIK[art]?.[name]??null;
export const hatGrafik=(art,name)=>!!grafikVon(art,name);

const LEER=new Proxy({},{get:()=>()=>{}});   // Pinsel, der nichts zeichnet
function bild(art,stufe,info){
  const g=grafikVon(art,info.name);if(!g?.stufen?.[stufe])return null;
  const winter=info.gebietArt==='berge';
  /* Seit Paket 21: trocken, wenn ein Bauwerk, das sein Wasser mitbringt, auf Land steht (dann nasser Sand statt Wasser).
     imWasser, wenn das Ding selbst im Wasser steht: dann fällt die untere Ebene (mitgebrachtes Wasser mit Ufer, Schatten) weg,
     sonst schwämme ein kleiner Teich mit sandigem Rand im Meer. */
  const trocken=!!info.trocken,nass=!!info.imWasser;
  return spriteBild(`${art}|${info.name}|${stufe}|${winter?1:0}${trocken?'|t':''}${nass?'|w':''}`,(o,u)=>{setzeTrocken(trocken);try{g.stufen[stufe](o,nass?LEER:u,info)}finally{setzeTrocken(false)}},g.mass??MASS[art]);
}

export const ZEICHNER=Object.fromEntries(Object.entries(PH.ZEICHNER).map(([art,liste])=>[art,
  liste.map((platzhalter,stufe)=>platzhalter&&((c,x,y,info)=>{const b=bild(art,stufe,info);if(b)stempel(c,b,x,y);else platzhalter(c,x,y,info)}))]));

export const TIER_FIGUR=PH.TIER_FIGUR;

/* Vorgezeichnetes Bild zu Art, Stufe und Ding, oder null (Platzhalter). Für die Schatten (Paket 9). */
export const spriteVon=(art,stufe,info)=>bild(art,stufe,info);

/* Tier in der bewegten Ebene: Stufe 2 (scheu) oder 3 (bleibt), bild 0 oder 1 für eine leise Bewegung.
   Mit Grafik als vorgezeichnetes Bild, sonst der Platzhalter aus Paket 4. */
export function zeichneTier(c,x,y,info,stufe,regung=0){
  const g=grafikVon('tier',info.name);
  if(!g){TIER_FIGUR(c,x,y,info,regung,stufe===2);return}
  const winter=info.gebietArt==='berge';
  const b=stufe===3&&regung?spriteBild(`tierbild|${info.name}|${winter?1:0}`,(o,u)=>g.figur(o,u,info,1),g.mass):bild('tier',stufe,info);
  stempel(c,b,x,y);
}
export const farbeVon=PH.farbeVon;

/* Halbe Breite in Pixeln, dort steht die Arbeitsfigur */
export const breiteVon=(art,name)=>(grafikVon(art,name)?.breite??13)*2;

/* Was nachts leuchtet. Liste von {x, y, r, farbe, flackern} in Pixeln */
export function lichterVon(art,stufe,name,x,y,letzte){
  const g=grafikVon(art,name);
  if(!g)return PH.lichterVon(art,stufe,name,x,y,letzte);
  if(stufe!==letzte)return [];
  if(g.licht){const [lx,ly,r,farbe='255,214,140']=g.licht;return [{x:x+lx*2,y:y+ly*2,r:r*2,farbe,flackern:.3}]}
  return (g.lichter??[]).map(([lx,ly,r,farbe='255,205,130'])=>({x:x+lx*2,y:y+ly*2,r:r*2,farbe,flackern:.12}));
}

/* Wo fertig Rauch aufsteigt: {x, y} in Pixeln oder null */
export function rauchVon(art,stufe,name,x,y,letzte){
  const g=grafikVon(art,name);
  return g?.rauch&&stufe===letzte?{x:x+g.rauch[0]*2,y:y+g.rauch[1]*2}:null;
}
