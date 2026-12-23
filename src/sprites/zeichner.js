/* Alle Zeichner für die Karte (Paket 5). Die Karte fragt nur hier.
   Für jeden Namen gibt es entweder eine fertige Grafik (bauwerke.js und folgende) oder noch den Platzhalter aus Paket 4.
   Schnittstelle wie in Paket 4: ZEICHNER[art][stufe](c, x, y, info), Fußpunkt unten in der Mitte. */
import * as PH from './platzhalter.js';
import {BAUWERKE} from './bauwerke.js';
import {BAUWERKE2} from './bauwerke2.js';
import {TIER_GRAFIK} from './tiere.js';
import {PFLANZEN_GRAFIK} from './pflanzen.js';
import {UEBERRASCHUNG_GRAFIK} from './ueberraschungen.js';
import {spriteBild,stempel,setzeTrocken} from './pinsel.js';
import {fantasyGrafiken} from './fantasy.js';
import {URZEIT} from './urzeit.js';
import {MEER} from './meer.js';
import {LAND_BAUWERK} from './landbauten.js';
import {LAND_NATUR} from './landnatur.js';
import {querStufe} from './bruecken.js';
import {ABLEITUNG} from './fantasyliste.js';
import {massAusbau,maleAusbau,ausbauLicht,baueAus,lichterAusbau,rauchAusbau,platzAusbau} from './ausbau.js';
import {haltung,fange,male,imWasser,KOPF_UNTEN,EIGENE_FLUEGEL,AST} from './haltung.js';

/* Seit v161 mit den Dingen der neuen Landschaften (Vulkan, Heide, Herbstwald, Canyon) */
const STANDARD={bauwerk:{...BAUWERKE,...BAUWERKE2,...LAND_BAUWERK},pflanze:{...PFLANZEN_GRAFIK,...LAND_NATUR.pflanze},tier:{...TIER_GRAFIK,...LAND_NATUR.tier},ueberraschung:{...UEBERRASCHUNG_GRAFIK,...LAND_NATUR.ueberraschung}};
/* Seit Paket 11b: Grafiken der Fantasy-Welt, abgeleitet aus den Standardgrafiken (fantasy.js). Gleiche Namen behalten die Standardgrafik. */
const FANTASY=fantasyGrafiken(STANDARD);
/* Seit Paket 13: Grafiken der Urzeit. Namen sind über alle Welten eindeutig (Test in urzeit.test.mjs), Standard geht vor. */
const GRAFIK=Object.fromEntries(Object.keys(STANDARD).map(a=>[a,{...MEER[a],...URZEIT[a],...FANTASY[a],...STANDARD[a]}]));
const istZauber=name=>!STANDARD.bauwerk[name]&&!!FANTASY.bauwerk?.[name];
const MASS={bauwerk:{b:64,h:56,fuss:8},pflanze:{b:32,h:32,fuss:4},tier:{b:32,h:32,fuss:4},ueberraschung:{b:32,h:32,fuss:4}};

export const grafikVon=(art,name)=>GRAFIK[art]?.[name]??null;
export const hatGrafik=(art,name)=>!!grafikVon(art,name);

const LEER=new Proxy({},{get:()=>()=>{}});   // Pinsel, der nichts zeichnet
/* Seit Paket 21e (Wasser nur mit Herkunft): Steht ein Bauwerk nicht am Wasser, lässt die untere Ebene ihr Wasser weg.
   Erkannt wird Wasser an der Farbe (deutlich blauer als rot, Blau mindestens so hoch wie Grün). Der Uferrand bleibt
   als Kies stehen, so wird aus einem Bach ein trockenes Kiesbett und aus einem Teich eine Kiesmulde. */
const BLAU=new Map([['#e2f4ff',true],['#e0f6fc',true]]);   // die hellen Glanzpunkte zählen mit
function blaeulich(f){if(typeof f!=='string')return false;let b=BLAU.get(f);if(b!==undefined)return b;
  let r,g,bl,m=f.match(/^#([0-9a-f]{6})$/i);
  if(m){const n=parseInt(m[1],16);r=n>>16;g=n>>8&255;bl=n&255}else if((m=f.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/))){r=+m[1];g=+m[2];bl=+m[3]}
  b=r!=null&&bl>r+35&&bl>=g-10;BLAU.set(f,b);return b}
/* Uferränder (grau beim See, sandig beim Meer) werden zu einer leichten Erdmulde, wie nasser Sand bei den Meerbauten */
const RAND=new Set(['#8a8878','#6b6b61','#c4ab70','#d8c48e']),ERDE='rgba(112,92,58,.3)';
const f2=f=>RAND.has(f)?ERDE:f;
const ohneWasser=u=>({...u,R:(x,y,w,h,f)=>blaeulich(f)||u.R(x,y,w,h,f2(f)),P:(x,y,f)=>blaeulich(f)||u.P(x,y,f2(f)),
  E:(x,y,rx,ry,f)=>blaeulich(f)||u.E(x,y,rx,ry,f2(f)),D:(x,y,r,f)=>blaeulich(f)||u.D(x,y,r,f2(f)),L:(a,b,c,d,f,w)=>blaeulich(f)||u.L(a,b,c,d,f2(f),w)});
function bild(art,stufe,info){
  /* Seit Paket 25: Brücke über einen Fluss, der von links nach rechts läuft. Sie führt vom Fußpunkt nach oben. */
  if(art==='bauwerk'&&info.quer!=null){const q=querStufe(info.name,stufe);
    if(q){const L=Math.max(20,Math.round(info.quer*16));return spriteBild(`quer|${info.name}|${stufe}|${L}`,(o,u)=>q(o,u,info),{b:24,h:L+4,fuss:4})}}
  const g=grafikVon(art,info.name);if(!g?.stufen?.[stufe])return null;
  const winter=info.gebietArt==='berge';
  /* Seit Paket 21: trocken, wenn ein Bauwerk, das sein Wasser mitbringt, auf Land steht (dann nasser Sand statt Wasser).
     imWasser, wenn das Ding selbst im Wasser steht: dann fällt die untere Ebene (mitgebrachtes Wasser mit Ufer, Schatten) weg,
     sonst schwämme ein kleiner Teich mit sandigem Rand im Meer. */
  const trocken=!!info.trocken,nass=!!info.imWasser;
  /* Seit v158: ein fertiges Bauwerk wächst weiter (ausbau.js), größer über den Maßstab und mit Kleinigkeiten am Fuß */
  const a=art==='bauwerk'&&stufe===3?info.ausbau??0:0,m=g.mass??MASS[art],w=massAusbau(info.name,a),dazu=platzAusbau(info.name,a);
  return spriteBild(`${art}|${info.name}|${stufe}|${winter?1:0}${trocken?'|t':''}${nass?'|w':''}${a?`|a${a}`:''}`,(o,u)=>{setzeTrocken(trocken);try{g.stufen[stufe](o,nass?LEER:trocken&&art==='bauwerk'?ohneWasser(u):u,info)}finally{setzeTrocken(false)}
    if(a){baueAus(o,info.name,a,v=>g.stufen[stufe](v,LEER,info))}
    if(a&&!nass)maleAusbau(o,info.name,a,(g.breite??13)*w,{zauber:istZauber(info.name)})},
    a?{...m,b:Math.ceil(m.b*w/2)*2+dazu.b,h:Math.ceil(m.h*w)+dazu.h,k:(m.k??1)*w}:m);
}

export const ZEICHNER=Object.fromEntries(Object.entries(PH.ZEICHNER).map(([art,liste])=>[art,
  liste.map((platzhalter,stufe)=>platzhalter&&((c,x,y,info)=>{const b=bild(art,stufe,info);if(b)stempel(c,b,x,y);else platzhalter(c,x,y,info)}))]));

export const TIER_FIGUR=PH.TIER_FIGUR;

/* Vorgezeichnetes Bild zu Art, Stufe und Ding, oder null (Platzhalter). Für die Schatten (Paket 9). */
export const spriteVon=(art,stufe,info)=>bild(art,stufe,info);

/* Tier in der bewegten Ebene: Stufe 2 (scheu) oder 3 (bleibt), bild 0 oder 1 für eine leise Bewegung.
   Mit Grafik als vorgezeichnetes Bild, sonst der Platzhalter aus Paket 4. */
export function zeichneTier(c,x,y,info,stufe,regung=0,h=null){
  const g=grafikVon('tier',info.name);
  if(!g){TIER_FIGUR(c,x,y,info,regung,stufe===2);return}
  stempel(c,tierBild(info,stufe,regung,h),x,y);
}
/* Paket 23: Bild eines Tiers in einer Haltung (haltung.js), einmal vorgezeichnet. h: {art, bild} oder null (steht).
   Fressen und Trinken nehmen das zweite Bild, wenn das Tier darin den Kopf senkt (KOPF_UNTEN), sonst senkt haltung() den Kopf.
   Beim Fliegen fehlen Schatten und Wasser unter dem Tier, den Schatten malt die Karte am Boden. */
const rasterMerk=new Map();
export function tierBild(info,stufe,regung=0,h=null){
  const g=grafikVon('tier',info.name);if(!g)return null;
  const winter=info.gebietArt==='berge';
  if(stufe!==3||(!h&&!regung))return bild('tier',stufe,info);
  if(!h||h.art==='steht')return spriteBild(`tierbild|${info.name}|${winter?1:0}`,(o,u)=>g.figur(o,u,info,1),g.mass);
  const kopf=h.art==='kopf'&&KOPF_UNTEN.has(info.name),art=kopf?'steht':h.art;
  return spriteBild(`tierhaltung|${info.name}|${winter?1:0}|${h.art}|${h.bild??0}${h.art==='wasser'?`|${h.sicht}|${h.kopf??0}|${h.unter?1:0}${h.frei?1:0}${h.starr?1:0}`:''}`,(o,u)=>{
    /* Im Wasser gibt es viele Ansichten: die Grundzeichnung wird je Tier nur einmal abgefangen, danach nur noch umgerechnet */
    if(art==='wasser'){const k=`${info.name}|${winter?1:0}`;let z=rasterMerk.get(k);if(!z){z=fange(o,v=>g.figur(v,LEER,info,0));rasterMerk.set(k,z)}male(o,imWasser(z,h));return}
    const unten=art==='fliegen'?LEER:u;
    haltung(o,v=>g.figur(v,unten,info,kopf?1:0),{...h,art,fluegel:!EIGENE_FLUEGEL.has(info.name),ohne:AST[info.name]??AST[ABLEITUNG[info.name]?.[0]]})},g.mass);
}
export const farbeVon=PH.farbeVon;
export const TIERNAMEN=()=>Object.keys(GRAFIK.tier);

/* Halbe Breite in Pixeln, dort steht die Arbeitsfigur */
export const breiteVon=(art,name)=>(grafikVon(art,name)?.breite??13)*2;

/* Was nachts leuchtet. Liste von {x, y, r, farbe, flackern} in Pixeln */
/* ausbau (seit v158): Stufe des Weiterwachsens, 0 bis 3. Lichter und Rauch rücken mit der Größe mit, die Laterne am Fuß leuchtet auch. */
export function lichterVon(art,stufe,name,x,y,letzte,ausbau=0){
  const g=grafikVon(art,name);
  if(!g)return PH.lichterVon(art,stufe,name,x,y,letzte);
  if(stufe!==letzte)return [];
  const w=massAusbau(name,ausbau),dazu=ausbau?ausbauLicht(name,ausbau,(g.breite??13)*w,{zauber:istZauber(name)}):null;
  const eigene=g.licht?[[...g.licht.slice(0,3),g.licht[3]??'255,214,140',.3]]:(g.lichter??[]).map(([lx,ly,r,farbe='255,205,130'])=>[lx,ly,r,farbe,.12]);
  return [...(ausbau?lichterAusbau(eigene,name,ausbau):eigene),...(dazu?[dazu]:[])].map(([lx,ly,r,farbe,flackern])=>({x:x+lx*2,y:y+ly*2,r:r*2,farbe,flackern}));
}

/* Wo fertig Rauch aufsteigt: {x, y} in Pixeln oder null */
export function rauchVon(art,stufe,name,x,y,letzte,ausbau=0){
  const g=grafikVon(art,name);
  if(!g?.rauch||stufe!==letzte)return null;
  const [rx,ry]=ausbau?rauchAusbau(g.rauch,name,ausbau):g.rauch;return {x:x+rx*2,y:y+ry*2};
}
