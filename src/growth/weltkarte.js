/* Die feste Weltkarte (Regel 2, Paket 4). Reine Rechnung, ohne Zeichnen, in Node testbar.

   Die Welt ist eine große Karte ohne Rand, die immer gleich aussieht. Sie wird Gebiet für Gebiet aufgedeckt.
   Alle Landschaftszüge (Hauptfluss, Nebenflüsse, Seen, Meer, Hügel, Schneeberge, Felder, Waldstücke) kommen aus
   Rechnungen über die ganze Welt. Deshalb läuft ein Fluss über die Grenze zweier Gebiete einfach weiter.

   Koordinaten in Kacheln. Ein Gebiet ist 18 x 15 Kacheln groß (wie die Stiltest-Szene), Gebiet (gx, gy) beginnt bei (gx*18, gy*15).
   Das erste Gebiet (0, 0) ist immer die Lichtung am Fluss.

   Achtung: Diese Rechnung ist Teil von Regel 2. Wer sie ändert, ordnet bestehende Welten um. Änderungen nur als neue Regelversion.

   Regel 3 (Paket 10d): Jede Welt beginnt an einer eigenen Stelle der großen Karte (start, in Kacheln) und das Gelände
   bringt keine Felder mehr mit (Felder gehören dann zu Bauwerken, siehe canvas/plaetze.js). Gebiet (0, 0) liegt dann
   an der Startstelle, seine Art kommt aus dem Gelände dort (auch Schneeberge sind möglich).
   Welche Karte gilt, stellt setzeKarte ein (berechneWelt in welt.js ruft es auf). Regel 1 und 2: Start (0, 0), mit Feldern. */
import {hash,vn} from '../canvas/rauschen.js';
import {zahlAus} from './zufall.js';

export const KB=18, KH=15;

/* Hauptfluss: läuft von Norden nach Süden durch die ganze Welt und im ersten Gebiet wie im Stiltest */
export const hauptfluss=y=>12.8+1.4*Math.sin(y*.45+.3)+9*Math.sin(y/41)+5*Math.sin(y/17+1);
const flussBreite=y=>.95+.15*Math.sin(y*.9+1);

/* Was an einem Punkt liegt. Ergebnis: {art, tiefe?} mit art aus
   meer, strand, wasser (Fluss/See), ufer, schnee, fels, huegel, feld, wald, wiese. Dazu hoehe (0..1). */
let K={ox:0,oy:0,felder:true,frei:false,merkmale:null},kennung=0;
/* Welche Karte gerade gilt. start: {x, y} in Kacheln oder null, felder: ob das Gelände Felder hat (nur Regel 1 und 2).
   merkmale (seit Paket 11a): Name einer Welt mit eigener Schicht über dem Gelände (MERKMALE unten), sonst null. */
export function setzeKarte({start=null,felder=true,merkmale=null}={}){
  const ox=start?.x??0,oy=start?.y??0,frei=!felder;
  if(K.ox===ox&&K.oy===oy&&K.felder===felder&&K.merkmale===merkmale)return;
  if(merkmale&&!MERKMALE[merkmale])throw new Error(`Die Landschaft der Welt "${merkmale}" kennt diese Version der App nicht.`);
  K={ox,oy,felder,frei,merkmale};kennung++;artMerk.clear();lageMerk.length=0;
}
/* Ändert sich mit jeder neuen Karte. Wer sich etwas zur Karte merkt (Plätze, Wege, Bilder), vergleicht damit. */
export const kartenKennung=()=>kennung;
export const aktuelleKarte=()=>({...K});

export function gelaende(x,y){
  const X=x+K.ox,Y=y+K.oy,g=roh(X,Y,K.felder);
  return K.merkmale?MERKMALE[K.merkmale].gelaende(g,X,Y):g;
}

/* ---------- Eigene Landschaft einer Welt (Paket 11a) ----------
   Eine Welt legt eine Schicht über das Gelände der Standardwelt. Das meiste bleibt gleich (Flüsse, Seen, Hügel, Berge),
   dazu kommen Merkmale, die es nur dort gibt. Ein Merkmal ändert die Art meist nicht (darauf baut die Platzierung),
   es steht als merkmal am Punkt und färbt den Boden. Inseln und Tümpel ändern die Art (Meer wird Land, Wiese wird Wasser).
   Die Standardwelt hat keine Schicht, ihr Gelände ist Zeichen für Zeichen wie vorher.
   Achtung: Wie jede Karte ist auch diese Schicht eingefroren, sobald eine Welt damit wächst. Für Fantasy gilt das ab Paket 11b. */
const FANTASY={
  gelaende(g,x,y){
    /* Inseln: im offenen Meer tauchen Inseln auf, mit Strand, Wiese und ein paar Bäumen */
    if(g.art==='meer'){
      const i=vn(x/14+2100,y/14+2100);
      if(i>.74)return {art:vn(x/4+2150,y/4)>.72?'wald':'wiese',hoehe:.3,merkmal:'insel'};
      if(i>.7)return {art:'strand',hoehe:.3,merkmal:'insel'};
      return g;
    }
    /* Kristallberge: Fels und Schnee funkeln. Seit Paket 11b zieht sich ein langer Eiswall hindurch. */
    if(g.art==='fels'||g.art==='schnee'){
      if(g.hoehe>.6&&Math.abs(vn(x/70+3300,y/110+3300)-.5)<.007)return {art:'fels',hoehe:g.hoehe,merkmal:'eiswall'};
      return {...g,merkmal:'kristall'};
    }
    /* Drachenklippen (seit Paket 11b): rötliche Felsen auf den Hügeln, wo die Drachen rasten */
    if(g.art==='huegel'&&vn(x/8+3500,y/8+3500)>.8)return {art:'fels',hoehe:g.hoehe,merkmal:'klippe'};
    /* Hexenmoor: dunkle, nasse Senken mit Tümpeln */
    if(g.hoehe<.56&&(g.art==='wiese'||g.art==='ufer'||g.art==='wald')&&vn(x/40+2500,y/40+2500)>.67){
      if(g.art!=='wald'&&vn(x/3.5+2600,y/3.5+2600)>.74)return {art:'wasser',tiefe:.35,hoehe:g.hoehe,merkmal:'moor'};
      return {...g,merkmal:'moor'};
    }
    /* Zauberwald: leuchtendes Moos, dichtere Bäume mit violetten Kronen */
    if((g.art==='wiese'||g.art==='wald'||g.art==='huegel')&&vn(x/45+1700,y/45+1700)>.65){
      if(g.art==='wiese'&&vn(x/5+1800,y/5+1800)>.76)return {art:'wald',hoehe:g.hoehe,merkmal:'zauber'};
      return {...g,merkmal:'zauber'};
    }
    return g;
  },
  /* Gebietsart nach Anteilen. null: bleibt bei der Rechnung der Standardwelt */
  art(anteil,merkmal){
    if(merkmal('insel')>.12)return 'insel';
    if(anteil('meer')>.6)return null;
    if(merkmal('moor')>.3)return 'hexenmoor';
    if(merkmal('zauber')>.35&&anteil('schnee')+anteil('fels')<.3)return 'zauberwald';
    return undefined;
  }
};
/* Urzeit (Paket 13, Nachtschicht 2026-12-09): Berge werden zu Feuerbergen aus dunklem Basalt, durch die Lavaströme laufen
   (Lava ist Fels mit Merkmal, nicht Wasser: dort wächst und wohnt nichts, was Wasser sucht). Wiesen und Wälder werden
   stellenweise zu Farnwald, nasse Senken zu Urwaldsumpf mit Tümpeln, im Flachland liegen Teergruben. Kein Schnee. */
const URZEIT={
  gelaende(g,x,y){
    if(g.art==='fels'||g.art==='schnee'){
      if(Math.abs(vn(x/30+4100,y/30+4100)-.5)<.03)return {art:'fels',hoehe:g.hoehe,merkmal:'lava'};
      return {art:'fels',hoehe:g.hoehe,merkmal:'vulkan'};
    }
    /* Teergruben: kleine schwarze Becken im Flachland */
    if(g.art==='wiese'&&g.hoehe<.5&&vn(x/22+4500,y/22+4500)>.7&&vn(x/3+4600,y/3+4600)>.7)return {art:'fels',hoehe:g.hoehe,merkmal:'teer'};
    /* Urwaldsumpf: nasse Senken mit Tümpeln */
    if(g.hoehe<.55&&(g.art==='wiese'||g.art==='ufer'||g.art==='wald')&&vn(x/38+4700,y/38+4700)>.745){
      if(g.art!=='wald'&&vn(x/3.5+4800,y/3.5+4800)>.72)return {art:'wasser',tiefe:.4,hoehe:g.hoehe,merkmal:'sumpf'};
      return {...g,merkmal:'sumpf'};
    }
    /* Farnwald: dichte Farne und Baumfarne */
    if((g.art==='wiese'||g.art==='wald'||g.art==='huegel')&&vn(x/42+4900,y/42+4900)>.725){
      if(g.art==='wiese'&&vn(x/5+5000,y/5+5000)>.74)return {art:'wald',hoehe:g.hoehe,merkmal:'farn'};
      return {...g,merkmal:'farn'};
    }
    /* Übriger Wald: Urwald ohne Schnee, auch weit oben */
    if(g.art==='wald')return {...g,merkmal:'urwald'};
    return g;
  },
  art(anteil,merkmal){
    if(anteil('meer')>.6)return null;
    if(merkmal('vulkan')+merkmal('lava')>.3)return 'vulkan';
    if(merkmal('sumpf')>.3)return 'sumpf';
    if(merkmal('teer')>.06&&anteil('meer')<.08)return 'teergrube';
    if(merkmal('farn')>.35)return 'farnwald';
    return undefined;
  }
};
/* Meer (Paket 14, Nachtschicht 2026-12-09): Das Wasser steigt. Wo die Standardkarte flaches Land nahe am Meer hat, liegt hier
   Meer, nur rund um den Start bleibt das Land wie es war. Im Meer tauchen viele Inseln auf, an flachen Küsten wachsen Riffe,
   weiter draußen Kelpwälder. Seen werden zu türkisen Lagunen, Fels und Schnee zu weißen Kreideklippen. Kein Schnee. */
const MEER={
  gelaende(g,x,y){
    /* Das steigende Wasser: dieselbe Rechnung wie das Meer der Standardkarte, nur mit höherem Spiegel */
    if(g.art!=='meer'){
      const nahStart=Math.max(0,1-Math.hypot(x-9,y-7.5)/45);
      const m=vn(x/60+300,y/60+300)+nahStart*.6;
      const hier=Math.max(0,1-Math.hypot((x-K.ox-KB/2)/KB,(y-K.oy-KH/2)/KH)/1.6);   // rund um den Start bleibt Land
      const spiegel=.52-hier*.14;
      if(m<spiegel&&g.art!=='fels'&&g.art!=='schnee')return MEER.gelaende({art:'meer',tiefe:Math.min(1,(spiegel-m)*12),hoehe:g.hoehe},x,y);
      if(m<spiegel+.03&&g.art!=='fels'&&g.art!=='schnee'&&g.art!=='wasser')return {art:'strand',hoehe:g.hoehe};
    }
    if(g.art==='meer'){
      /* In jedem Gebiet, das im Meer liegt, eine Insel nahe der Mitte. So bleibt immer ein Weg weiter, die Welt wächst
         von Insel zu Insel und bleibt nie im offenen Meer stecken. */
      const lx=x-K.ox,ly=y-K.oy,gx=Math.floor(lx/KB),gy=Math.floor(ly/KH);
      const cx=gx*KB+KB/2+(hash(gx,gy,61)-.5)*4,cy=gy*KH+KH/2+(hash(gx,gy,62)-.5)*3;
      const d=Math.hypot((lx-cx)/4.4,(ly-cy)/3.6)+(vn(x/3+6700,y/3+6700)-.5)*.5;
      if(d<.78)return {art:vn(x/4+6150,y/4)>.66?'wald':'wiese',hoehe:.3,merkmal:'insel'};
      if(d<1)return {art:'strand',hoehe:.3,merkmal:'insel'};
      /* Weitere Inseln mit Strand, Wiese und ein paar Bäumen */
      const i=vn(x/13+6100,y/13+6100);
      if(i>.74)return {art:vn(x/4+6150,y/4)>.7?'wald':'wiese',hoehe:.3,merkmal:'insel'};
      if(i>.70)return {art:'strand',hoehe:.3,merkmal:'insel'};
      const t=g.tiefe??.5;
      /* Riff: Korallen im flachen Wasser vor der Küste */
      if(t<.55&&vn(x/9+6300,y/9+6300)>.6)return {...g,merkmal:'riff'};
      /* Kelpwald: lange Tangbänder weiter draußen */
      if(t>.35&&vn(x/16+6500,y/16+6500)>.66)return {...g,merkmal:'kelp'};
      return g;
    }
    /* Lagunen: stille Seen mit türkisem Wasser und weißem Sand */
    if(g.art==='wasser'&&!g.fluss)return {...g,merkmal:'lagune'};
    if(g.art==='strand'&&vn(x/12+700,y/12+700)>.74)return {...g,merkmal:'lagune'};
    /* Kreideklippen statt Schneeberge */
    if(g.art==='fels'||g.art==='schnee')return {art:'fels',hoehe:g.hoehe,merkmal:'kreide'};
    return g;
  },
  art(anteil,merkmal){
    if(merkmal('insel')>.12&&anteil('meer')>.25)return 'insel';   // auch weit draußen: jedes Gebiet im Meer hat seine Insel
    if(anteil('meer')>.6)return null;
    if(merkmal('lagune')>.15)return 'lagune';
    if(anteil('meer')>.08&&merkmal('riff')>.07)return 'riff';
    if(anteil('meer')>.08&&merkmal('kelp')>.06)return 'kelpwald';
    return undefined;
  }
};
const MERKMALE={fantasy:FANTASY,urzeit:URZEIT,meer:MEER};

/* Das Gelände der ganzen großen Karte, ohne Verschub */
function roh(x,y,felder=true){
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
  if(felder&&vn(x/22+50,y/22)>.64&&hoehe<.55){const px=Math.floor(x/4),py=Math.floor(y/3);if(hash(px,py,21)<.75)return {art:'feld',reihe:(hash(px,py,22)<.5?x:y),hoehe}}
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
  if(gx===0&&gy===0&&!K.frei)a='lichtung';
  else{
    const n={},m={};let fluss=0,see=0;
    for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){const x=gx*KB+tx+.5,y=gy*KH+ty+.5,g=gelaende(x,y);n[g.art]=(n[g.art]??0)+1;
      if(g.merkmal)m[g.merkmal]=(m[g.merkmal]??0)+1;
      if(g.art==='wasser'&&!g.merkmal){if(g.fluss)fluss++;else see++}}
    const anteil=k=>(n[k]??0)/(KB*KH),merkmal=k=>(m[k]??0)/(KB*KH);
    const eigen=K.merkmale?MERKMALE[K.merkmale].art(anteil,merkmal):undefined;
    if(eigen!==undefined)a=eigen;
    else if(anteil('meer')>.6)a=null;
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
const lageMerk=[];
export function lageDerWelt(n){
  if(!lageMerk.length)lageMerk.push({nr:0,gx:0,gy:0,art:zellenArt(0,0)??'kueste',von:null});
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

/* Regel 3: eine Startstelle ziehen. zufall: Funktion, die Zahlen von 0 bis 1 liefert (in der App aus crypto.getRandomValues,
   im Test fest). Gesucht wird, bis ein Gebiet an Land liegt und genug Platz zum Bauen hat: höchstens 10 Prozent Meer,
   höchstens 15 Prozent Fluss oder See, höchstens 25 Prozent Wald, mindestens 55 Prozent begehbarer Boden (Wiese, Sand, Hügel, Schnee),
   in der Mitte (ohne 3 Kacheln Rand) mindestens 80 Prozent.
   Es kann also auch in den Bergen, an der Küste oder am Fluss beginnen.
   Ergebnis: {x, y} in ganzen Kacheln. */
const BEGEHBAR=new Set(['wiese','strand','huegel','schnee']);
export function startTaugt(x,y){
  let meer=0,frei=0,wasser=0,wald=0;const n=KB*KH;
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){const a=roh(x+tx+.5,y+ty+.5,false).art;
    if(a==='meer')meer++;else if(a==='wasser'||a==='ufer')wasser++;else if(a==='wald')wald++;else if(BEGEHBAR.has(a))frei++}
  if(!(meer/n<=.1&&wasser/n<=.15&&wald/n<=.25&&frei/n>=.55))return false;
  /* Am Anfang ist ringsum Wald, der Rand des ersten Gebiets ist darum zum Bauen verloren. Die Mitte muss gut sein. */
  let innen=0,m=0;
  for(let ty=3;ty<KH-3;ty++)for(let tx=3;tx<KB-3;tx++){m++;if(BEGEHBAR.has(roh(x+tx+.5,y+ty+.5,false).art))innen++}
  return innen/m>=.8;
}
export function waehleStart(zufall){
  for(let i=0;i<500;i++){
    const x=Math.floor(zufall()*8000)-4000,y=Math.floor(zufall()*8000)-4000;
    if(Math.hypot(x,y)<200)continue;   // weit weg von der alten Lichtung, dort ist das Gelände für Regel 1 und 2 gemacht
    if(startTaugt(x,y))return {x,y};
  }
  return {x:219,y:3848};   // taugt (geprüft im Test), nur falls 500 Versuche nichts finden
}
