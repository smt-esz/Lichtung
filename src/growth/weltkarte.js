/* Die feste Weltkarte (Regel 2, Paket 4). Reine Rechnung, ohne Zeichnen, in Node testbar.

   Die Welt ist eine große Karte ohne Rand, die immer gleich aussieht. Sie wird Gebiet für Gebiet aufgedeckt.
   Alle Landschaftszüge (Hauptfluss, Nebenflüsse, Seen, Meer, Hügel, Schneeberge, Felder, Waldstücke) kommen aus
   Rechnungen über die ganze Welt. Deshalb läuft ein Fluss über die Grenze zweier Gebiete einfach weiter.

   Koordinaten in Kacheln. Ein Gebiet ist 18 x 15 Kacheln groß (wie die Stiltest-Szene), Gebiet (gx, gy) beginnt bei (gx*18, gy*15).
   Das erste Gebiet (0, 0) ist immer die Lichtung am Fluss.

   Achtung: Diese Rechnung ist Teil von Regel 2. Wer sie ändert, ordnet bestehende Welten um. Änderungen nur als neue Regelversion. */
import {hash,vn} from '../canvas/rauschen.js';
import {zahlAus} from './zufall.js';

export const KB=18, KH=15;

/* Hauptfluss: läuft von Norden nach Süden durch die ganze Welt und im ersten Gebiet wie im Stiltest */
export const hauptfluss=y=>12.8+1.4*Math.sin(y*.45+.3)+9*Math.sin(y/41)+5*Math.sin(y/17+1);
const flussBreite=y=>.95+.15*Math.sin(y*.9+1);

/* Was an einem Punkt liegt. Ergebnis: {art, tiefe?} mit art aus
   meer, strand, wasser (Fluss/See), ufer, schnee, fels, huegel, feld, wald, wiese. Dazu hoehe (0..1). */
export function gelaende(x,y){
  const nahStart=Math.max(0,1-Math.hypot(x-9,y-7.5)/45);
  const hoehe=Math.min(1,vn(x/40+100,y/40+100)*.72+vn(x/13+20,y/13)*.28-nahStart*.25);
  const meer=vn(x/60+300,y/60+300)+nahStart*.6;
  if(meer<.3)return {art:'meer',tiefe:Math.min(1,(.3-meer)*12),hoehe};
  if(meer<.33)return {art:'strand',hoehe};
  /* Hauptfluss und Nebenflüsse */
  const d=Math.abs(x-hauptfluss(y)),b=flussBreite(y);
  if(hoehe<.7){
    if(d<b)return {art:'wasser',fluss:true,tiefe:1-d/b,hoehe};
    if(d<b+.22)return {art:'ufer',hoehe};
    const r=vn(x/26+900,y/26+900),rd=Math.abs(r-.5)*26;   // grob in Kacheln vom Nebenfluss
    if(rd<.7&&hoehe<.62&&!(Math.hypot(x-9,y-7.5)<14))return {art:'wasser',fluss:true,tiefe:1-rd/.7,hoehe};
    if(rd<.9&&hoehe<.62&&!(Math.hypot(x-9,y-7.5)<14))return {art:'ufer',hoehe};
  }
  /* Seen */
  const see=vn(x/12+700,y/12+700)-(nahStart>.7?.4:0);
  if(see>.79&&hoehe<.56)return {art:'wasser',tiefe:Math.min(1,(see-.79)*8),hoehe};
  if(see>.765&&hoehe<.56)return {art:'strand',hoehe};
  if(hoehe>.7)return {art:vn(x/2.5,y/2.5)>.62?'fels':'schnee',hoehe};
  if(hoehe>.6)return {art:vn(x/2.2+5,y/2.2)>.78?'fels':'huegel',hoehe};
  /* Felder in Parzellen von 4 x 3 Kacheln */
  if(vn(x/22+50,y/22)>.64&&hoehe<.55){const px=Math.floor(x/4),py=Math.floor(y/3);if(hash(px,py,21)<.75)return {art:'feld',reihe:(hash(px,py,22)<.5?x:y),hoehe}}
  /* Waldstücke, im ersten Gebiet nur am Rand */
  const w=vn(x/9+400,y/9+400)+(Math.hypot((x-9)/7.7,(y-7.5)/6.4)<1?-.5:0);
  if(w>.66)return {art:'wald',hoehe};
  return {art:'wiese',hoehe};
}

/* Art eines Gebiets nach dem, was darin liegt. null: fast nur Meer, wird nie ein Gebiet. */
const artMerk=new Map();
export function zellenArt(gx,gy){
  const k=`${gx},${gy}`;if(artMerk.has(k))return artMerk.get(k);
  let a;
  if(gx===0&&gy===0)a='lichtung';
  else{
    const n={};let fluss=0,see=0;
    for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){const x=gx*KB+tx+.5,y=gy*KH+ty+.5,g=gelaende(x,y);n[g.art]=(n[g.art]??0)+1;
      if(g.art==='wasser'){if(g.fluss)fluss++;else see++}}
    const anteil=k=>(n[k]??0)/(KB*KH);
    if(anteil('meer')>.6)a=null;
    else if(anteil('meer')>.08)a='kueste';
    else if(anteil('schnee')+anteil('fels')>.3)a='berge';
    else if(anteil('huegel')>.3)a='huegel';
    else if(see/(KB*KH)>.1)a='seeufer';
    else if(anteil('feld')>.15)a='feld';
    else if(fluss/(KB*KH)>.03)a='flusslauf';
    else a='lichtung';
  }
  artMerk.set(k,a);return a;
}

/* Wo die Gebiete 0 bis n-1 liegen. Jedes neue schließt an das vorige an, auf einer freien Seite, die der feste Zufall wählt.
   Nie im offenen Meer. Hat das vorige keine freie Seite mehr, schließt es an das jüngste Gebiet mit freier Seite an.
   Ergebnis: [{nr, gx, gy, art, von}] */
const SEITEN=[[0,-1],[1,0],[0,1],[-1,0]];
const lageMerk=[{nr:0,gx:0,gy:0,art:'lichtung',von:null}];
export function lageDerWelt(n){
  while(lageMerk.length<n){
    const nr=lageMerk.length,belegt=new Set(lageMerk.map(g=>`${g.gx},${g.gy}`));
    let von=null,frei=[];
    for(let k=nr-1;k>=0&&!frei.length;k--){von=lageMerk[k];
      frei=SEITEN.map(([dx,dy])=>[von.gx+dx,von.gy+dy]).filter(([x,y])=>!belegt.has(`${x},${y}`)&&zellenArt(x,y)!=null)}
    const [gx,gy]=frei[Math.floor(zahlAus(`lage|${nr}`)*frei.length)];
    lageMerk.push({nr,gx,gy,art:zellenArt(gx,gy),von:von.nr});
  }
  return lageMerk.slice(0,n).map(g=>({...g}));
}
