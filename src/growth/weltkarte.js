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
let K={ox:0,oy:0,felder:true,frei:false,merkmale:null,flut:1,lande:false,alt:0},kennung=0,SCHICHT=null;
/* Welche Karte gerade gilt. start: {x, y} in Kacheln oder null, felder: ob das Gelände Felder hat (nur Regel 1 und 2).
   merkmale (seit Paket 11a): Name einer Welt mit eigener Schicht über dem Gelände (MERKMALE unten), sonst null. */
/* flut (seit Paket 29): welche Fassung der Schicht. Meer 1 ist das Meer bis Regel 3 (Inseln überall, viel Land am Start),
   Meer 2 das Meer ab Regel 4 (kleine Startinsel, sonst fast nur Wasser). Die Welt heißt in beiden Fällen 'meer'. */
/* lande (seit v161): die Standardwelt mit Vulkan, Heide, Herbstwald und Canyon (Regel 6). merkmale bleibt null, es ist weiter die Standardwelt.
   alt: so viele Gebiete ab dem ersten bleiben ohne die neuen Landschaften, Zeichen für Zeichen wie in Regel 5. */
export function setzeKarte({start=null,felder=true,merkmale=null,flut=1,lande=false,alt=0}={}){
  const ox=start?.x??0,oy=start?.y??0,frei=!felder;
  if(K.ox===ox&&K.oy===oy&&K.felder===felder&&K.merkmale===merkmale&&K.flut===flut&&K.lande===lande&&K.alt===alt)return;
  if(merkmale&&!MERKMALE[merkmale])throw new Error(`Die Landschaft der Welt "${merkmale}" kennt diese Version der App nicht.`);
  const schicht=merkmale==='meer'&&flut>=2?MEER2:merkmale?MERKMALE[merkmale]:null;
  if(merkmale&&flut>1&&schicht===MERKMALE[merkmale])throw new Error(`Die Landschaft der Welt "${merkmale}" in Fassung ${flut} kennt diese Version der App nicht.`);
  K={ox,oy,felder,frei,merkmale,flut,lande,alt};SCHICHT=schicht;kennung++;artMerk.clear();lageMerk.length=0;
  ALT.clear();altNah.clear();vulkanMerk.clear();kernMerk.clear();
  if(lande){
    /* Erst ohne Schicht rechnen, wo die alten Gebiete liegen, dann die Schicht darüberlegen. Die Lage hängt nur vom Meer ab,
       und das ändert die Schicht nie: darum liegen auch danach alle Gebiete, wo sie lagen. */
    for(const g of lageDerWelt(alt))ALT.add(zellKey(g.gx,g.gy));
    SCHICHT=LANDE;artMerk.clear();lageMerk.length=0}
}
/* Ändert sich mit jeder neuen Karte. Wer sich etwas zur Karte merkt (Plätze, Wege, Bilder), vergleicht damit. */
export const kartenKennung=()=>kennung;
export const aktuelleKarte=()=>({...K});

export function gelaende(x,y){
  const X=x+K.ox,Y=y+K.oy,g=roh(X,Y,K.felder);
  return SCHICHT?SCHICHT.gelaende(g,X,Y):g;
}

/* ---------- Eigene Landschaft einer Welt (Paket 11a) ----------
   Eine Welt legt eine Schicht über das Gelände der Standardwelt. Das meiste bleibt gleich (Flüsse, Seen, Hügel, Berge),
   dazu kommen Merkmale, die es nur dort gibt. Ein Merkmal ändert die Art meist nicht (darauf baut die Platzierung),
   es steht als merkmal am Punkt und färbt den Boden. Inseln und Tümpel ändern die Art (Meer wird Land, Wiese wird Wasser).
   Die Standardwelt hat hier keine Schicht. Seit v161 legt sie in neuen Gebieten vier Landschaften über das Gelände (LANDE weiter unten).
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
    if(g.hoehe<.55&&(g.art==='wiese'||g.art==='ufer'||g.art==='wald')&&vn(x/38+4700,y/38+4700)>.79){
      if(g.art!=='wald'&&vn(x/3.5+4800,y/3.5+4800)>.72)return {art:'wasser',tiefe:.4,hoehe:g.hoehe,merkmal:'sumpf'};
      return {...g,merkmal:'sumpf'};
    }
    /* Farnwald: dichte Farne und Baumfarne */
    if((g.art==='wiese'||g.art==='wald'||g.art==='huegel')&&vn(x/42+4900,y/42+4900)>.775){
      if(g.art==='wiese'&&vn(x/5+5000,y/5+5000)>.74)return {art:'wald',hoehe:g.hoehe,merkmal:'farn'};
      return {...g,merkmal:'farn'};
    }
    /* Seit Paket 18 ist die Urzeit trockener: Sandstein auf den Hügeln, Urwald nur in feuchten Senken,
       sonst Steppe mit dürrem Gras und offene Sandflächen. Ziel an Land: etwa die Hälfte Sand und Steppe,
       ein Viertel Farn und Wasser, der Rest Feuerberge und Fels (gemessen in tests/urzeit.test.mjs). */
    if(g.art==='huegel'&&vn(x/16+5200,y/16+5200)>.4)return {art:'fels',hoehe:g.hoehe,merkmal:'sandstein'};
    if(g.art==='wald'){
      if(g.hoehe<.33||vn(x/30+5400,y/30+5400)>.75)return {...g,merkmal:'urwald'};
      return {art:'wiese',hoehe:g.hoehe,merkmal:'steppe'};
    }
    if(g.art==='wiese'&&vn(x/26+5600,y/26+5600)>.58)return {...g,merkmal:'wueste'};
    if(g.art==='wiese'||g.art==='huegel')return {...g,merkmal:'steppe'};
    return g;
  },
  art(anteil,merkmal){
    if(anteil('meer')>.6)return null;
    if(merkmal('vulkan')+merkmal('lava')>.3)return 'vulkan';
    if(merkmal('sandstein')>.28||anteil('fels')>.3&&merkmal('sandstein')>merkmal('vulkan'))return 'huegel';
    if(merkmal('wueste')>.35)return 'feld';   // Steppe mit Sand: Thema der Sandebene
    if(merkmal('sumpf')>.3)return 'sumpf';
    if(merkmal('teer')>.06&&anteil('meer')<.08)return 'teergrube';
    if(merkmal('farn')>.35)return 'farnwald';
    return undefined;
  }
};
/* Meer (Paket 14, Nachtschicht 2026-12-09): Das Wasser steigt. Wo die Standardkarte flaches Land nahe am Meer hat, liegt hier
   Meer, nur rund um den Start bleibt das Land wie es war. Im Meer tauchen viele Inseln auf, an flachen Küsten wachsen Riffe,
   weiter draußen Kelpwälder. Seen werden zu türkisen Lagunen, Fels und Schnee zu weißen Kreideklippen. Kein Schnee. */
/* Inselformen eines Gebiets im Meer (Paket 17), fest aus der Lage der Zelle (gx, gy in Gebieten ab dem Start).
   Ergebnis: Ellipsen [{x, y, rx, ry, vulkan?, strom?}] in Kacheln ab dem Start. Anteile: Archipel 30, mittlere Insel 25,
   große Insel in einer Ecke 23, Vulkaninsel 10 Prozent, und 12 Prozent offenes Meer mit nur einem Felsen (wird kein Gebiet).
   Große Inseln reichen über den Rand in die Nachbarzellen. */
const formMerk=new Map();
export function inselFormen(gx,gy){
  const k=`${gx},${gy}`;let f=formMerk.get(k);if(f)return f;
  const h=s=>hash(gx,gy,s),x0=gx*KB,y0=gy*KH,w=h(70);f=[];
  if(w<.3){
    /* Archipel: fünf bis neun kleine Inseln als Gruppe um eine Stelle im Gebiet */
    const n=5+Math.floor(h(71)*5),cx=x0+5+h(89)*(KB-10),cy=y0+4+h(90)*(KH-8);
    for(let i=0;i<n;i++){const r=1.2+hash(gx*31+i,gy,72)*1.3,a=hash(gx,gy*17+i,73)*Math.PI*2,e=Math.sqrt(hash(gx*13+i,gy,74));
      f.push({x:cx+Math.cos(a)*e*6.5,y:cy+Math.sin(a)*e*4.8,rx:r*1.25,ry:r})}
  }else if(w<.55){
    /* Mittlere Insel, irgendwo im Gebiet, mal klein, mal breit */
    const rx=3.2+h(75)*3.4;f.push({x:x0+rx+1+h(76)*Math.max(0,KB-2*rx-2),y:y0+3+h(77)*(KH-6),rx,ry:Math.max(2.6,rx*(.6+h(78)*.3))});
  }else if(w<.78){
    /* Große Insel in einer Ecke, sie reicht weit über den Rand */
    const ex=h(79)<.5?0:1,ey=h(80)<.5?0:1,rx=9+h(81)*5,ry=7+h(82)*4;
    f.push({x:x0+(ex?KB-2-h(83)*3:2+h(83)*3),y:y0+(ey?KH-2-h(84)*2:2+h(84)*2),rx,ry});
  }else if(w<.88){
    /* Vulkaninsel: groß genug für Kegel, Wiese und Strand, nahe der Mitte. strom: Richtung des Lavastroms */
    const rx=6.8+h(85)*1.6;f.push({x:x0+KB/2+(h(86)-.5)*3,y:y0+KH/2+(h(87)-.5)*2,rx,ry:rx*.8,vulkan:true,strom:(h(88)-.5)*Math.PI*2});
  }else{
    /* Offenes Meer: nur ein Fels mit Strand */
    f.push({x:x0+4+h(91)*(KB-8),y:y0+3+h(92)*(KH-6),rx:1.4,ry:1.1});
  }
  if(formMerk.size>4000)formMerk.clear();
  formMerk.set(k,f);return f;
}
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
      /* Seit Paket 17: Jedes Gebiet im Meer würfelt fest seine Inselform (inselFormen): ein Archipel aus kleinen Inseln,
         eine mittlere Insel irgendwo, eine große Insel in einer Ecke oder eine Vulkaninsel. Jede Form bringt genug Land mit,
         dass das Gebiet eine Insel wird, so bleibt die Welt nie im offenen Meer stecken. Große Inseln dürfen in die
         Nachbarzelle reichen, darum zählen auch die Formen der acht Nachbarn. */
      const lx=x-K.ox,ly=y-K.oy,gx=Math.floor(lx/KB),gy=Math.floor(ly/KH),rand=(vn(x/3+6700,y/3+6700)-.5)*.5;
      let d=9,vulkan=null;
      for(let ny=gy-1;ny<=gy+1;ny++)for(let nx=gx-1;nx<=gx+1;nx++)for(const f of inselFormen(nx,ny)){
        const e=Math.hypot((lx-f.x)/f.rx,(ly-f.y)/f.ry)+rand*Math.min(1,2.2/Math.min(f.rx,f.ry));
        if(e<d){d=e;vulkan=f.vulkan?{e,f}:null}}
      if(vulkan&&d<1){
        /* Vulkaninsel: in der Mitte ein Kegel aus dunklem Fels, oben ein glühender Krater, ein Lavastrom läuft zum Meer.
           Darum Wiese mit dunkler Erde und ein schwarzer Strand. */
        const {f}=vulkan,kx=(lx-f.x)/f.rx,ky=(ly-f.y)/f.ry,r=Math.hypot(kx,ky);
        if(r<.16)return {art:'fels',hoehe:.8,merkmal:'lava'};
        const da=Math.abs(((Math.atan2(ky,kx)-f.strom+3*Math.PI)%(2*Math.PI))-Math.PI),strom=da<.16+.05*Math.sin(r*9)&&r<.86;
        if(strom)return {art:'fels',hoehe:.5,merkmal:'lava'};
        if(r<.46+rand*.2)return {art:'fels',hoehe:.7,merkmal:'vulkan'};
        if(d<.8)return {art:vn(x/4+6150,y/4)>.72?'wald':'wiese',hoehe:.35,merkmal:'vulkaninsel'};
        return {art:'strand',hoehe:.3,merkmal:'vulkaninsel'};
      }
      if(d<.78)return {art:vn(x/4+6150,y/4)>.66?'wald':'wiese',hoehe:.3,merkmal:'insel'};
      if(d<1)return {art:'strand',hoehe:.3,merkmal:'insel'};
      /* Ein paar weitere kleine Inseln aus Rauschen, seltener als vorher, damit die Formen zu sehen sind */
      const i=vn(x/13+6100,y/13+6100);
      if(i>.835)return {art:vn(x/4+6150,y/4)>.7?'wald':'wiese',hoehe:.3,merkmal:'insel'};
      if(i>.815)return {art:'strand',hoehe:.3,merkmal:'insel'};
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
    if(merkmal('vulkaninsel')+merkmal('vulkan')+merkmal('lava')>.12&&anteil('meer')>.2)return 'vulkaninsel';
    if(merkmal('insel')>.12&&anteil('meer')>.25)return 'insel';   // auch weit draußen: jedes Gebiet im Meer hat seine Insel
    if(anteil('meer')>.6)return null;
    if(merkmal('lagune')>.15)return 'lagune';
    if(anteil('meer')>.08&&merkmal('riff')>.07)return 'riff';
    if(anteil('meer')>.08&&merkmal('kelp')>.06)return 'kelpwald';
    return undefined;
  }
};

/* ---------- Meer 2 (Paket 29, Nutzer 2026-12-19: "Meer wie Urzeit") ----------
   Das Meer soll sich wie Meer anfühlen: eine kleine Startinsel, etwa ein Drittel des ersten Gebiets, sonst fast nur Wasser.
   Etwa jedes dritte Gebiet hat eine Insel (kleiner als in Meer 1, sie bleibt in ihrem Gebiet), die anderen sind ganz aus Wasser:
   Korallenriff im flachen Wasser, Kelpwald, offene See und Tiefsee. Jedes Gebiet ist ein Gebiet, die Welt bleibt nie stecken.
   Das Gelände der Standardkarte zählt nur auf der Startinsel (Wiese, Wald, Hügel, Fels als Kreide). Kein Fluss, kein See.
   Merkmale: startinsel, insel, vulkaninsel, vulkan, lava, kreide (Land), riff, kelp, tiefsee (Wasser). */
const formMerk2=new Map();
export function inselFormen2(gx,gy){
  const k=`${gx},${gy}`;let f=formMerk2.get(k);if(f)return f;
  const h=s=>hash(gx,gy,s+300),x0=gx*KB,y0=gy*KH,w=h(1);f=[];
  if(gx===0&&gy===0){}   // das erste Gebiet hat seine Startinsel
  else if(w<.08){
    /* Vulkaninsel: Kegel, Krater, ein Lavastrom zum Meer */
    const rx=5.6+h(2)*1;f.push({x:x0+KB/2+(h(3)-.5)*3,y:y0+KH/2+(h(4)-.5)*2,rx,ry:rx*.78,vulkan:true,strom:(h(5)-.5)*Math.PI*2});
  }else if(w<.22){
    /* Eine Insel irgendwo im Gebiet */
    const rx=3.8+h(6)*2,ry=Math.max(2.8,rx*(.62+h(7)*.25));
    f.push({x:x0+rx+2+h(8)*Math.max(0,KB-2*rx-4),y:y0+ry+2+h(9)*Math.max(0,KH-2*ry-4),rx,ry});
  }else if(w<.32){
    /* Vier bis sechs kleine Inseln als Gruppe */
    const n=4+Math.floor(h(10)*3),cx=x0+6+h(11)*(KB-12),cy=y0+5+h(12)*(KH-10);
    for(let i=0;i<n;i++){const r=1.2+hash(gx*31+i,gy,313)*.9,a=hash(gx,gy*17+i,314)*Math.PI*2,e=Math.sqrt(hash(gx*13+i,gy,315));
      f.push({x:cx+Math.cos(a)*e*4.5,y:cy+Math.sin(a)*e*3.4,rx:r*1.25,ry:r})}
  }else if(w<.44){
    /* Ein Felsen im Meer, ohne Strand */
    f.push({x:x0+4+h(13)*(KB-8),y:y0+3+h(14)*(KH-6),rx:.95,ry:.75,fels:true});
  }
  if(formMerk2.size>4000)formMerk2.clear();
  formMerk2.set(k,f);return f;
}
/* Seit Paket 37: die Inselformen der eigenen und der acht Nachbarzellen samt Startinsel, gemerkt je Zelle (für die Farbe des Wassers) */
const START2={x:9,y:7.6,rx:6.4,ry:4.9};
const umMerk2=new Map();
function formenUm2(gx,gy){
  const k=gx*65536+gy;let f=umMerk2.get(k);if(f)return f;
  f=[];for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){f.push(...inselFormen2(gx+ox,gy+oy));if(gx+ox===0&&gy+oy===0)f.push(START2)}
  if(umMerk2.size>4000)umMerk2.clear();
  umMerk2.set(k,f);return f;
}
const weich=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
/* Wie das Wasser aussieht (Paket 37). Jede Insel macht das Wasser um sich flach, je weiter weg, desto weniger. Die Wirkungen werden
   multipliziert: zwischen zwei nahen Inseln fließt das Flachwasser zusammen, ohne Naht in der Mitte. Der Schelf ist mal breiter,
   mal schmaler. riff und kelp (0 bis 1) laufen weich aus. Hängt nur am Ort, nie an der Gebietsgrenze. */
export function meerBild(x,y){
  const X=x+K.ox,Y=y+K.oy,lx=x,ly=y,gx=Math.floor(x/KB),gy=Math.floor(y/KH),stoerung=stoerungBei(X,Y);
  const breite=2.6+vn(X/8+8400,Y/8+8400)*3.2;let rest=1;
  for(const f of formenUm2(gx,gy)){const dx=lx-f.x,dy=ly-f.y,l=Math.hypot(dx,dy);
    if(l>f.rx+15)continue;
    const e=Math.hypot(dx/f.rx,dy/f.ry)+stoerung*Math.min(1,2.2/Math.min(f.rx,f.ry)),weg=e<=1?0:l*(1-1/e),b=f.fels?breite*.5:breite;
    rest*=1-Math.exp(-(weg*weg)/(b*b))}
  const tiefe=Math.max(.04,tiefeDraussen(X,Y)*rest),flach=1-rest;
  const riff=weich(.58,.4,tiefe)*weich(-.04,.1,vn(X/9+6300,Y/9+6300)-(.6-.12*flach));
  const kelp=weich(.3,.42,tiefe)*weich(.86,.74,tiefe)*weich(.57,.7,vn(X/16+6500,Y/16+6500));
  return {tiefe,riff,kelp};
}
/* Tiefe des offenen Wassers (0 flach bis 1 tief), ohne die Nähe zum Land */
const tiefeDraussen=(X,Y)=>Math.max(0,Math.min(1,.15+vn(X/34+8100,Y/34+8100)*1.15-(vn(X/11+8200,Y/11)-.5)*.25));
/* Buchten und Landzungen (Paket 37), vorher waren die Inseln glatte Ovale */
const randBei=(X,Y)=>(vn(X/3+6700,Y/3+6700)-.5)*.5,buchtBei=(X,Y)=>(vn(X/5+6800,Y/5+6800)-.5)*.62+.02;
const stoerungBei=(X,Y)=>randBei(X,Y)*.8+buchtBei(X,Y);
const MEER2={
  gelaende(g,X,Y){
    const lx=X-K.ox,ly=Y-K.oy,rand=randBei(X,Y),bucht=buchtBei(X,Y),stoerung=rand*.8+bucht;
    /* Startinsel: eine Ellipse um die Mitte des ersten Gebiets, gut ein Drittel davon Land */
    const ds=Math.hypot((lx-9)/6.4,(ly-7.6)/4.9)+rand*.35+bucht*.75;
    if(ds<.8){
      if(g.art==='fels'||g.art==='schnee')return {art:'fels',hoehe:g.hoehe,merkmal:'kreide'};
      if(g.art==='wald'||g.art==='huegel')return {art:g.art,hoehe:g.hoehe,merkmal:'startinsel'};
      return {art:'wiese',hoehe:Math.min(g.hoehe,.55),merkmal:'startinsel'};
    }
    if(ds<1)return {art:'strand',hoehe:.3,merkmal:'startinsel'};
    /* Inseln der Gebiete. Sie bleiben in ihrem Gebiet, gesucht wird darum nur in der eigenen Zelle. */
    const gx=Math.floor(lx/KB),gy=Math.floor(ly/KH);
    let d=9,form=null;
    /* Am Rand der Zelle weicht das Land zurück, sonst wäre eine Bucht dort gerade abgeschnitten */
    const zuRand=Math.min(lx-gx*KB,(gx+1)*KB-lx,ly-gy*KH,(gy+1)*KH-ly),zurueck=zuRand<1.6?(1.6-zuRand)*.5:0;
    for(const f of inselFormen2(gx,gy)){const e=Math.hypot((lx-f.x)/f.rx,(ly-f.y)/f.ry)+stoerung*Math.min(1,2.2/Math.min(f.rx,f.ry))+zurueck;if(e<d){d=e;form=f}}
    if(form&&d<1){
      if(form.fels)return {art:'fels',hoehe:.55,merkmal:'kreide'};
      if(form.vulkan){const f=form,kx=(lx-f.x)/f.rx,ky=(ly-f.y)/f.ry,r=Math.hypot(kx,ky);
        if(r<.18)return {art:'fels',hoehe:.8,merkmal:'lava'};
        const da=Math.abs(((Math.atan2(ky,kx)-f.strom+3*Math.PI)%(2*Math.PI))-Math.PI),strom=da<.16+.05*Math.sin(r*9)&&r<.86;
        if(strom)return {art:'fels',hoehe:.5,merkmal:'lava'};
        if(r<.48+rand*.2-bucht*.3)return {art:'fels',hoehe:.7,merkmal:'vulkan'};
        if(d<.8)return {art:vn(X/4+6150,Y/4)>.72?'wald':'wiese',hoehe:.35,merkmal:'vulkaninsel'};
        return {art:'strand',hoehe:.3,merkmal:'vulkaninsel'}}
      if(d<.74)return {art:vn(X/4+6150,Y/4)>.66?'wald':'wiese',hoehe:.3,merkmal:'insel'};
      return {art:'strand',hoehe:.3,merkmal:'insel'};
    }
    /* Wasser: Das Merkmal (Riff, Kelp, Tiefsee, danach richtet sich die Art der Gebiete) kommt aus der Nähe zum Land der eigenen Zelle.
       Wie es aussieht, rechnet seit Paket 37 meerBild (nur beim Zeichnen), über alle Gebietsgrenzen hinweg gleich. */
    const nahLand=Math.min(ds,d),roh=tiefeDraussen(X,Y),t=Math.max(.04,nahLand<2.2?Math.min(roh,(nahLand-1)*.45):roh);
    const m={art:'meer',tiefe:t,hoehe:.2};
    if(t<.5&&vn(X/9+6300,Y/9+6300)>(nahLand<2.6?.48:.6))return {...m,merkmal:'riff'};
    if(t>.35&&t<.8&&vn(X/16+6500,Y/16+6500)>.6)return {...m,merkmal:'kelp'};
    if(t>.82)return {...m,merkmal:'tiefsee'};
    return m;
  },
  art(anteil,merkmal){
    if(merkmal('startinsel')>.05)return 'lichtung';
    if(merkmal('vulkaninsel')+merkmal('vulkan')+merkmal('lava')>.08)return 'vulkaninsel';
    if(merkmal('insel')>.04)return 'insel';
    if(merkmal('riff')>.14)return 'riff';
    if(merkmal('kelp')>.14)return 'kelpwald';
    if(merkmal('tiefsee')>.3)return 'tiefsee';
    return 'hochsee';
  }
};

/* ---------- Neue Landschaften der Standardwelt (v161, Nutzer 2026-12-23) ----------
   Vulkan, Heide mit Moor, Herbstwald und roter Canyon. Sie liegen über dem Gelände der Standardkarte und ändern nie das Meer.
   Was der Nutzer schon freigelegt hat (die ersten alt Gebiete, mindestens das erste), bleibt, wie es ist: dort und in einem
   Streifen von knapp drei Kacheln darum gibt es keine Schicht, danach läuft sie über zwei Kacheln an.
   Merkmale: vulkan, lava (Kegel), asche (schwarze Erde), quelle (warmes Wasser), heide, torf (Tümpel und Rand), herbst,
   rotfels, rotsand, oase. */
const ALT=new Set(),altNah=new Map(),vulkanMerk=new Map();
const zellKey=(gx,gy)=>(gx+30000)*65536+gy+30000;
function alteUm(gx,gy){
  const k=zellKey(gx,gy);let l=altNah.get(k);if(l!==undefined)return l;
  l=null;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(ALT.has(zellKey(gx+dx,gy+dy)))(l??=[]).push([gx+dx,gy+dy]);
  altNah.set(k,l);return l;
}
/* Wie viel von der Schicht an einem Punkt gilt: 0 in alten Gebieten, 1 ab knapp fünf Kacheln davon entfernt. lx, ly: Kacheln ab dem Start. */
function neuland(lx,ly){
  const gx=Math.floor(lx/KB),gy=Math.floor(ly/KH),l=alteUm(gx,gy);if(!l)return 1;
  let m=9;for(const [ax,ay] of l){const dx=Math.max(ax*KB-lx,0,lx-(ax+1)*KB),dy=Math.max(ay*KH-ly,0,ly-(ay+1)*KH);m=Math.min(m,Math.hypot(dx,dy))}
  return m<=2.8?0:Math.min(1,(m-2.8)/2);   // 2,8 Kacheln: so weit ragen Baumkronen und die Suche nach Plätzen über die Grenze
}
/* Der Vulkan eines Gebiets oder null. Er steht, wo sonst Schneeberge wären, etwa bei jedem zweiten Berggebiet, ganz in seiner Zelle. */
function vulkanVon(gx,gy){
  const k=zellKey(gx,gy);let f=vulkanMerk.get(k);if(f!==undefined)return f;
  f=null;const h=s=>hash(gx*KB+K.ox,gy*KH+K.oy,s);
  if(!ALT.has(k)&&h(901)<.55){
    let berg=0,meer=0,n=0;for(let ty=1;ty<KH;ty+=2)for(let tx=1;tx<KB;tx+=2){const a=roh(gx*KB+tx+K.ox,gy*KH+ty+K.oy,false).art;n++;if(a==='fels'||a==='schnee')berg++;else if(a==='meer')meer++}
    if(berg/n>.3&&!meer){
      const seite=h(902)<.5?-1:1;
      f={x:gx*KB+KB/2+seite*(1.2+h(903)*1.4),y:gy*KH+KH/2-.9+(h(904)-.5)*1.4,rx:5.1+h(905)*.8,ry:4.3+h(906)*.5,
        strom:Math.PI/2+seite*(.25+h(907)*.6),quellen:[]};
      /* Neben einem alten Gebiet rückt er so weit weg, dass der Streifen ohne Schicht ihn nicht abschneidet */
      const alt=(dx,dy)=>ALT.has(zellKey(gx+dx,gy+dy)),L=gx*KB+f.rx+3.4,O=gy*KH+f.ry+3.4,U=(gy+1)*KH-f.ry-3.4;
      if(alt(-1,0))f.x=Math.max(f.x,L);if(alt(1,0))f.x=Math.min(f.x,(gx+1)*KB-f.rx-3.4);
      if(alt(0,-1))f.y=Math.max(f.y,O);if(alt(0,1))f.y=Math.min(f.y,U);
      /* zwei warme Quellen auf der Seite, zu der mehr Platz ist */
      f.quellen.push({x:gx*KB+KB/2-seite*6.3,y:gy*KH+4+h(908)*1.5,r:1.05},{x:gx*KB+KB/2-seite*(3.2+h(909)*2),y:gy*KH+KH-3.8,r:1});
    }}
  vulkanMerk.set(k,f);return f;
}
/* Lage auf dem Kegel. Man sieht ihn schräg von vorn: der Krater sitzt höher als die Mitte, der Hang nach unten ist darum länger.
   r: Abstand zur Mitte (1 ist der Fuß), d: Abstand zum Krater, a: Richtung vom Krater aus, s: wie weit den Hang hinunter (0 Krater, 1 Fuß) */
const KRATER=.42;
function kegelLage(f,lx,ly){
  const kx=(lx-f.x)/f.rx,ky=(ly-f.y)/f.ry,vy=ky+KRATER,d=Math.hypot(kx,vy),a=Math.atan2(vy,kx),cu=-KRATER*(d?vy/d:1);
  return {kx,ky,r:Math.hypot(kx,ky),d,a,s:d/(-cu+Math.sqrt(cu*cu+1-KRATER*KRATER))};
}
const LAVASEE=.17;
function imStrom(f,{d,a,s}){
  if(d<LAVASEE||s>1.24)return false;
  const mitte=f.strom+.3*Math.sin(s*4.4+f.x)*Math.min(1,s*2),da=Math.abs(((a-mitte+3*Math.PI)%(2*Math.PI))-Math.PI);
  return da*d<.05+.035*s+.015*Math.sin(s*17+f.y);
}
/* Für die Zeichnung (canvas/boden.js): die Lage eines Punkts auf dem Vulkan seines Gebiets, oder null */
export function vulkanBei(x,y){
  if(!K.lande)return null;
  const f=vulkanVon(Math.floor(x/KB),Math.floor(y/KH));return f?kegelLage(f,x,y):null;
}
/* Die warmen Quellen am Fuß eines Vulkans [{x, y, r}] in Kacheln der Welt */
export const quellenVon=(gx,gy)=>(K.lande?vulkanVon(gx,gy):null)?.quellen??[];
/* Wo der Rauch und die Funken eines Vulkans aufsteigen (Mitte des Kraters, Kacheln der Welt), oder null */
export function kraterVon(gx,gy){const f=K.lande?vulkanVon(gx,gy):null;return f?{x:f.x,y:f.y-KRATER*f.ry,r:f.rx*LAVASEE}:null}
/* Höhe, die Vulkan und Canyon zur Zeichnung beitragen (Licht, Stufen und Wände in canvas/boden.js), oder null */
function landeHoehe(X,Y){
  const lx=X-K.ox,ly=Y-K.oy,w=neuland(lx,ly);if(w<=0)return null;   // alte Gebiete und ihr Rand bleiben
  const f=vulkanVon(Math.floor(lx/KB),Math.floor(ly/KH));
  if(f){const {r}=kegelLage(f,lx,ly);
    if(r<1.1)return .62}   // der Kegel hat sein eigenes Licht (vulkanTon in canvas/boden.js), keine Stufen
  const l=landeWert(X,Y,w);if(l?.i===2&&l.m>.012){const t=tafel(X,Y);if(t>TAFEL)return .67+Math.min(.26,(t-TAFEL)*1.15)}
  return null;
}
/* Heide, Herbstwald und Canyon: Jedes zweite geeignete Gebiet (genug Wiese, Wald, Hügel) ist eins davon. Welches, sagt ein festes Muster,
   in dem direkte Nachbarn nie dieselbe Art haben, sonst lagen in manchen Welten vier Canyons mit denselben Häusern hintereinander.
   kernVon: 0 Heide, 1 Herbstwald, 2 Canyon, null keins */
const kernMerk=new Map(),ANTEIL=.66;
function kernVon(gx,gy){
  const k=zellKey(gx,gy);let e=kernMerk.get(k);if(e!==undefined)return e;
  e=null;
  if(!ALT.has(k)&&hash(gx*KB+K.ox,gy*KH+K.oy,921)<ANTEIL&&!vulkanVon(gx,gy)){
    let n=0,gut=0,meer=0;for(let y=1.5;y<KH;y+=3)for(let x=1.5;x<KB;x+=3){const g=roh(gx*KB+x+K.ox,gy*KH+y+K.oy,false);n++;if(traegt(g))gut++;else if(g.art==='meer')meer++}
    if(gut/n>.74&&meer/n<.1)e=(((gx+2*gy+Math.floor(hash(K.ox,K.oy,922)*3))%3)+3)%3;
  }
  kernMerk.set(k,e);return e;
}
const traegt=g=>g.art==='wiese'||g.art==='wald'||g.art==='huegel'||g.art==='ufer'||(g.art==='fels'&&g.hoehe<=.7);
/* Wie deutlich die Landschaft an einem Punkt gilt (über 0), dazu welche. Zum Rand des Gebiets hin läuft sie unregelmäßig aus, so passt sie zu den Nachbarn. */
function landeWert(X,Y,w){
  const lx=X-K.ox,ly=Y-K.oy,gx=Math.floor(lx/KB),gy=Math.floor(ly/KH),i=kernVon(gx,gy);if(i==null)return null;
  const r=Math.min(lx-gx*KB,(gx+1)*KB-lx,ly-gy*KH,(gy+1)*KH-ly)-vn(X/2.3+9850,Y/2.3)*1.3,t=Math.max(0,Math.min(1,r/1.3));
  return {i,m:.2*w*t*t*(3-2*t)-.04+(vn(X/9+9100,Y/9+9100)-.5)*.05};
}
/* Für die Wege (canvas/plaetze.js): gehört diese Stelle zu einem Gebiet, das eine der drei Landschaften ausfüllt? */
export const imKern=(x,y)=>K.lande&&kernVon(Math.floor(x/KB),Math.floor(y/KH))!=null;
/* Tafelberge im Canyon: wo der Wert über TAFEL liegt, steht Fels, je höher, desto mehr Stufen */
const TAFEL=.57,tafel=(X,Y)=>{
  /* Am Fluss fallen sie ab: dort bleibt ein Streifen Sand, auf dem ein Weg Platz hat */
  const ufer=Math.min(Math.abs(X-hauptfluss(Y))-flussBreite(Y),Math.abs(vn(X/26+900,Y/26+900)-.5)*26-.7);
  return vn(X/7.5+9600,Y/6+9600)*.8+vn(X/2.6+9650,Y/2.6)*.2-Math.max(0,3.4-ufer)*.16};
const LAND_ART=new Set(['wiese','wald','huegel','ufer','fels','schnee']);
const LANDE={
  gelaende(g,X,Y){
    if(g.art==='meer')return g;
    const lx=X-K.ox,ly=Y-K.oy,w=neuland(lx,ly);if(w<=0)return g;
    const f=vulkanVon(Math.floor(lx/KB),Math.floor(ly/KH));
    if(f){
      const lage=kegelLage(f,lx,ly),{r}=lage,rau=(vn(X/2.6+9700,Y/2.6+9700)-.5),rand=r+rau*.16;
      if(lage.d<LAVASEE||imStrom(f,lage))return {art:'fels',hoehe:.9,merkmal:'lava'};
      if(rand<1)return {art:'fels',hoehe:.8,merkmal:'vulkan'};
      if(g.art!=='wasser')for(const q of f.quellen){const d=Math.hypot((lx-q.x)/1.25,ly-q.y)/q.r+rau*.35;
        if(d<1)return {art:'wasser',tiefe:Math.min(1,(1-d)*.8),hoehe:.6,merkmal:'quelle'}}
      /* Schwarze Erde rund um den Kegel, zum Rand des Gebiets hin läuft sie aus */
      if(LAND_ART.has(g.art)&&w+(vn(X/1.8+9760,Y/1.8)-.5)*.9>.45){
        const zuRand=Math.min(lx-Math.floor(lx/KB)*KB,KB-(lx-Math.floor(lx/KB)*KB),ly-Math.floor(ly/KH)*KH,KH-(ly-Math.floor(ly/KH)*KH));
        if(zuRand+(vn(X/3.2+9720,Y/3.2)-.5)*2.2+(vn(X/.7+9725,Y/.7)-.5)*1.3>.7){
          if(g.art==='fels'&&vn(X/2.4+9730,Y/2.4)>.72)return {art:'fels',hoehe:.6,merkmal:'vulkan'};
          return {art:g.art==='wald'&&vn(X/5+9740,Y/5)>.6?'wald':'wiese',hoehe:.6,merkmal:'asche'}}}
      return g;
    }
    if(!traegt(g)&&g.art!=='schnee')return g;
    const l=landeWert(X,Y,w);if(!l||l.m<=0)return g;
    if(g.art==='schnee')g={art:'huegel',hoehe:g.hoehe};   // kein Schneefleck mitten im Canyon
    const {i,m}=l;
    const kraft=Math.min(1,m/.035);
    if(i===2){
      const t=tafel(X,Y);
      if(g.art==='ufer')return {...g,merkmal:'rotsand',kraft};
      if(t>TAFEL&&m>.012)return {art:'fels',hoehe:.66,merkmal:'rotfels',kraft};
      /* Oase: ein stilles Wasser mit Grün darum, tief zwischen den Felsen */
      const o=vn(X/8+9800,Y/8+9800)+(vn(X/1.3+9830,Y/1.3)-.5)*.06;
      if(o>.8&&m>.03&&t<TAFEL-.04)return {art:'wasser',tiefe:Math.min(1,(o-.8)*7),hoehe:.4,merkmal:'oase'};
      if(o>.72&&m>.02)return {art:o<.75&&vn(X/1.6+9820,Y/1.6)>.72?'wald':'wiese',hoehe:.42,merkmal:'oase',kraft:1};
      return {art:'wiese',hoehe:.45,merkmal:'rotsand',kraft};
    }
    if(i===0){
      const t=vn(X/3.6+9200,Y/3.1+9200);
      if(g.art==='ufer')return {...g,merkmal:'torf',kraft};
      if(m>.02&&t>.77)return {art:'wasser',tiefe:Math.min(.9,.3+(t-.77)*5),hoehe:g.hoehe,merkmal:'torf'};
      if(m>.012&&t>.69)return {art:'wiese',hoehe:g.hoehe,merkmal:'torf',kraft};
      /* Vom Wald bleiben nur kleine Birkengruppen */
      if(g.art==='wald'&&!(vn(X/3+9230,Y/3+9230)>.66))return {art:'wiese',hoehe:g.hoehe,merkmal:'heide',kraft};
      return {art:g.art==='fels'?'huegel':g.art,hoehe:g.hoehe,merkmal:'heide',kraft};
    }
    if(g.art==='ufer')return g;
    /* Herbstwald: dichter als sonst, mit Lichtungen dazwischen */
    if(g.art!=='wald'&&vn(X/4.6+9400,Y/4.6+9400)>.66)return {art:'wald',hoehe:g.hoehe,merkmal:'herbst',kraft};
    return {art:g.art==='fels'?'huegel':g.art,hoehe:g.hoehe,merkmal:'herbst',kraft};
  },
  art(anteil,merkmal){
    if(anteil('meer')>.12)return undefined;
    if(merkmal('vulkan')+merkmal('lava')+merkmal('asche')>.3)return 'feuerberg';
    const heide=merkmal('heide')+merkmal('torf'),herbst=merkmal('herbst'),rot=merkmal('rotfels')+merkmal('rotsand')+merkmal('oase');
    const m=Math.max(heide,herbst,rot);if(m<.36)return undefined;
    return m===rot?'canyon':m===heide?'heide':'herbstwald';
  }
};
const MERKMALE={fantasy:FANTASY,urzeit:URZEIT,meer:MEER};

/* Seit Paket 27: die Höhe der großen Karte an einem Punkt (wie in roh), mit dem Verschub der Welt. Nur für die Zeichnung
   (Licht und Schatten an Bergen und Hügeln), die Art eines Punkts ändert sich dadurch nicht. felsig: die Werte, nach denen
   roh in den Bergen zwischen Fels und Schnee und auf den Hügeln zwischen Fels und Gras entscheidet. */
export function rohHoehe(x,y){
  const X=x+K.ox,Y=y+K.oy,nahStart=Math.max(0,1-Math.hypot(X-9,Y-7.5)/45);
  if(K.lande){const h=landeHoehe(X,Y);if(h!=null)return h}
  return Math.min(1,vn(X/40+100,Y/40+100)*.72+vn(X/13+20,Y/13)*.28-nahStart*.25);
}
export const felsig=(x,y)=>{const X=x+K.ox,Y=y+K.oy;return {berg:vn(X/2.5,Y/2.5),huegel:vn(X/2.2+5,Y/2.2)}};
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
    const eigen=SCHICHT?SCHICHT.art(anteil,merkmal):undefined;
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
