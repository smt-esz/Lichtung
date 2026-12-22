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
let K={ox:0,oy:0,felder:true,frei:false,merkmale:null,flut:1},kennung=0,SCHICHT=null;
/* Welche Karte gerade gilt. start: {x, y} in Kacheln oder null, felder: ob das Gelände Felder hat (nur Regel 1 und 2).
   merkmale (seit Paket 11a): Name einer Welt mit eigener Schicht über dem Gelände (MERKMALE unten), sonst null. */
/* flut (seit Paket 29): welche Fassung der Schicht. Meer 1 ist das Meer bis Regel 3 (Inseln überall, viel Land am Start),
   Meer 2 das Meer ab Regel 4 (kleine Startinsel, sonst fast nur Wasser). Die Welt heißt in beiden Fällen 'meer'. */
export function setzeKarte({start=null,felder=true,merkmale=null,flut=1}={}){
  const ox=start?.x??0,oy=start?.y??0,frei=!felder;
  if(K.ox===ox&&K.oy===oy&&K.felder===felder&&K.merkmale===merkmale&&K.flut===flut)return;
  if(merkmale&&!MERKMALE[merkmale])throw new Error(`Die Landschaft der Welt "${merkmale}" kennt diese Version der App nicht.`);
  const schicht=merkmale==='meer'&&flut>=2?MEER2:merkmale?MERKMALE[merkmale]:null;
  if(merkmale&&flut>1&&schicht===MERKMALE[merkmale])throw new Error(`Die Landschaft der Welt "${merkmale}" in Fassung ${flut} kennt diese Version der App nicht.`);
  K={ox,oy,felder,frei,merkmale,flut};SCHICHT=schicht;kennung++;artMerk.clear();lageMerk.length=0;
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
const MERKMALE={fantasy:FANTASY,urzeit:URZEIT,meer:MEER};

/* Seit Paket 27: die Höhe der großen Karte an einem Punkt (wie in roh), mit dem Verschub der Welt. Nur für die Zeichnung
   (Licht und Schatten an Bergen und Hügeln), die Art eines Punkts ändert sich dadurch nicht. felsig: die Werte, nach denen
   roh in den Bergen zwischen Fels und Schnee und auf den Hügeln zwischen Fels und Gras entscheidet. */
export function rohHoehe(x,y){
  const X=x+K.ox,Y=y+K.oy,nahStart=Math.max(0,1-Math.hypot(X-9,Y-7.5)/45);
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
