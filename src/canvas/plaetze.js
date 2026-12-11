/* Platzierung (Paket 10c). Reine Rechnung ohne Zeichnen, in Node testbar.

   Hier steht, wo in einem Gebiet etwas liegt: der Weg zwischen zwei Gebieten, die Bauplätze, die kleinen Plätze
   für Pflanzen, Tiere und Überraschungen, und wie ein Tier in seinem Revier umherläuft.
   Die Wachstumslogik (growth/welt.js) sagt nur, WAS in welchem Gebiet entsteht. WO es steht, rechnet diese Datei.
   Deshalb braucht eine Änderung hier keine neue Regelversion: Die Welt bleibt dieselbe, Dinge stehen nur woanders.

   PLATZIERUNG ist die Nummer dieser Rechnung. Ab jetzt eingefroren: Wer daran rechnet, lässt Dinge sichtbar
   an andere Stellen rutschen. Dann die Nummer erhöhen und in PLAN.md notieren.

   Regeln:
   - Wege suchen sich ihren Weg über die Kacheln. Wiese, Sand, Schnee und Hügel sind leicht, Wald und Fels schwer,
     Wasser geht nur als Brücke und kostet viel, Felder sind gesperrt (nur wenn es gar nicht anders geht, sehr teuer).
   - Kleine Dinge halten Abstand zum Weg (Mitte der Linie, in Kacheln): Pflanzen und Überraschungen ABSTAND_KLEIN,
     Tiere ABSTAND_TIER. Bauwerke dürfen näher an den Weg, ein Haus am Weg sieht richtig aus.
   - Jedes Ding hat eine Vorliebe (VORLIEBE): am Wasser, am Waldrand, am Feld, am Fels, sonst offen. Gibt es keinen
     passenden Platz, steht es an einem freien.
   - Tiere (ab Stufe "bleibt") laufen in ihrem Revier: Sie rasten an ihrem Platz und an passenden Stellen in der Nähe,
     nie am Weg. Auf dem Weg zwischen zwei Rastplätzen dürfen sie einen Weg überqueren. Enten und Schwäne schwimmen. */
import {hash,vn} from './rauschen.js';
import {mulberry32,fnv1a} from '../growth/zufall.js';
import {gelaende,KB,KH,kartenKennung,aktuelleKarte} from '../growth/weltkarte.js';
import {ABLEITUNG} from '../sprites/fantasyliste.js';

export const PLATZIERUNG=1;
/* Regel 3 (Paket 10d) hat eine eigene Platzierung: Bauplätze mit Platz für ein Feld, ein Wegenetz im Gebiet, lockere Verteilung.
   Welten nach Regel 1 und 2 bleiben bei PLATZIERUNG 1. */
export const PLATZIERUNG_3=1;
/* Diese Bauwerke bringen ihr Feld mit (Regel 3). Das Feld liegt links oder rechts daneben, 3 x 2 Kacheln, und wächst mit den Stufen. */
export const FELD_AN=Object.freeze({'Scheune':'korn','Kornspeicher':'korn','Bienenhaus':'blumen'});
export const ABSTAND_KLEIN=1.25, ABSTAND_TIER=1.9;
const KACHEL=32;

/* ---------- Vorlieben ---------- */
const V={
  wasser:['Seerosen','Schilf','Rohrkolben','Schwertlilien','Sumpfdotterblumen','Trauerweide','Strandhafer','Strandflieder','Seegras',
    'Ente','Schwan','Biber','Fischotter','Eisvogel','Frosch','Libellen','Reiher','Robbe','Möwen','Krabbe','Schildkröte','Pinguine',
    'Trittsteine','Floß','Flaschenpost','Ruderboot','Laterne am Steg','Nebelinsel','Angel','Sandburg','Strandkorb','Schatztruhe'],
  waldrand:['Farn','Fingerhut','Holunder','Birke','Latschenkiefer','Reh','Fuchs','Igel','Eule','Hase','Dachs','Schneehase','Schneeeule','Yeti',
    'Pilzring','Glühwürmchen','Vogelhaus','Hünengrab'],
  feld:['Kornblumen','Weizen','Kürbisse','Mohn','Kuh','Hühner','Feldhase','Storch','Vogelscheuche','Heuballen','Kornkreis','Brotkorb','Bienenstock'],
  fels:['Steinbock','Murmeltier','Ziege','Edelweiß','Enzian','Eishöhle','Steinkreis']
};
const VORLIEBE_STANDARD=Object.fromEntries(Object.entries(V).flatMap(([k,l])=>l.map(n=>[n,k])));
/* Seit Paket 11b: Die Dinge der Fantasy-Welt erben Vorliebe und Schwimmen von ihrer Vorlage (sprites/fantasyliste.js).
   Für die Standardwelt ändert sich nichts, es kommen nur neue Namen dazu. */
/* Seit Schub 5 von 11b: Für die Fantasy-Welt gezielt gesetzt, weil die Dinge jetzt eigene Grafiken haben
   (die Meerjungfrau sitzt am Wasser, auch wenn ihre Vorlage die Robbe war). Wer hier fehlt, erbt weiter von der Vorlage. */
const VF={
  wasser:['Moorlilien','Silberschilf','Nixenlilien','Weinende Weide','Wasserkristalle','Mondlilien','Kristallschilf','Meeresleuchten','Perlengras','Sternpalme','Korallenbaum',
    'Seedrache','Riesenschildkröte','Meerjungfrau','Nixe','Wasserpferd','Glühlibellen','Froschkönig','Kröte mit Krone','Seeschlange','Schwanenprinz',
    'Leuchtfische','Krake','Seepferdchen','Papagei','Goldene Kugel','Zauberboot','Lichtboot','Zauberspiegel','Wunschmuschel','Perlenmuschel','Muschelhorn'],
  waldrand:['Leuchtpilze','Silberfarn','Sternmoos','Traumrose','Riesenpilze','Leuchtmoos','Sprechender Baum','Krummbaum','Silberbirke','Runenbaum','Nebelkraut',
    'Einhorn','Elfenhirsch','Mondhase','Weise Eule','Waldgeist','Glühfuchs','Baumtroll','Rabe','Schwarzer Kater','Moorgeist','Feenmotten','Fee',
    'Feenring','Irrlichter','Irrlicht','Wunschstein','Zauberstab im Moos','Elfenlaterne','Hexenkessel','Zauberbuch','Verwunschener Brunnen'],
  feld:['Goldklee','Mondblumen','Feenglocken','Lichtglocken','Sternrosen','Goldschaf','Kobold','Besen im Moor','Zaubertrank','Schatzkarte'],
  fels:['Feuerblumen','Drachenwurz','Eisrosen','Kristallblumen','Frostfarn','Schneelilie','Weißer Wächterbaum',
    'Drache','Eisdrache','Kleiner Drache','Greif','Schneegreif','Frostwolf','Schattenwolf','Eisriese','Zwerg',
    'Runenstein','Drachenei','Drachenschuppe','Goldmünzen','Riesenhelm','Schwert im Stein','Sprechender Stein','Eiskrone','Gefrorener Wasserfall','Schneekristall']
};
const VORLIEBE_FANTASY=Object.fromEntries(Object.entries(VF).flatMap(([k,l])=>l.map(n=>[n,k])));
/* Seit Paket 13: Vorlieben der Urzeit-Dinge */
const VU={
  wasser:['Calamites','Archaefructus','Stromatolith','Metasequoia','Schachtelhalme','Parasaurolophus','Deinosuchus','Beelzebufo','Dunkleosteus','Plesiosaurus','Archelon','Thililua','Hybodus','Rhamphorhynchus',
    'Trilobit','Meganeura','Ammonit','Riesenmuschel','Glatter Flussstein','Sumpfgas'],
  waldrand:['Baumfarn','Tempskya','Cooksonia','Lepidodendron','Bärlapp','Weichselia','Compsognathus','Arthropleura','Brachiosaurus','Argentinosaurus','Federfund','Schlafnest','Bernstein'],
  feld:['Palmfarn','Glossopteris','Williamsonia','Ginkgo','Triceratops','Stegosaurus','Lessemsaurus','Quetzalcoatlus','Dinosaurier-Ei','Teerblase','Riesenknochen'],
  fels:['Osmunda','Magnolie','Araukarie','Pteranodon','Ankylosaurus','Dimetrodon','Tyrannosaurus','Feuerstein','Obsidian','Vulkanbombe','Fußabdruck im Stein']
};
const VORLIEBE_URZEIT=Object.fromEntries(Object.entries(VU).flatMap(([k,l])=>l.map(n=>[n,k])));
/* Seit Paket 14: Vorlieben der Meer-Dinge. Fast alles will ans Wasser, die Vögel auf die Felsen. */
const VM={
  wasser:['Mangrove','Riesentang','Seetang','Hirnkoralle','Fächerkoralle','Geweihkoralle','Seeanemone','Lagunenlilie','Queller',
    'Wal','Delfin','Meeresschildkröte','Anemonenfisch','Fischschwarm','Rochen','Qualle','Seekuh','Kugelfisch','Seeotter','Seestern','Hummer',
    'Seeglas','Sanddollar','Treibholz','Glaskugel vom Netz','Anker im Sand','Schiffsglocke','Spiralmuschel','Jakobsmuschel','Buddelschiff'],
  waldrand:['Strandkiefer','Dünenrose','Kompass im Sand','Ohia-Baum'],
  feld:['Kokospalme','Schraubenpalme','Strandwinde','Strandnelke','Einsiedlerkrebs','Kaurischnecke','Seemannskiste','Sanderling','Blaufußtölpel'],
  fels:['Meerkohl','Pelikan','Papageitaucher','Kormoran','Möwenfeder','Fernrohr','Basstölpel','Fregattvogel','Rote Klippenkrabbe','Silberschwert','Lavakaktus','Vulkanglas','Schwefelkristall']
};
const VORLIEBE_MEER=Object.fromEntries(Object.entries(VM).flatMap(([k,l])=>l.map(n=>[n,k])));
export const VORLIEBE={...Object.fromEntries(Object.entries(ABLEITUNG).filter(([,[b]])=>VORLIEBE_STANDARD[b]).map(([n,[b]])=>[n,VORLIEBE_STANDARD[b]])),...VORLIEBE_MEER,...VORLIEBE_URZEIT,...VORLIEBE_FANTASY,...VORLIEBE_STANDARD};
/* Diese Tiere schwimmen: Sie bringen ihr Wasser mit und laufen nur auf dem Wasser umher */
export const SCHWIMMT=new Set(['Ente','Schwan',...Object.entries(ABLEITUNG).filter(([,[b]])=>b==='Ente'||b==='Schwan').map(([n])=>n)]);
/* Seit 16b: Diese Tiere leben ganz im Wasser (Meer und Urzeit). Ihr Platz rückt vom Ufer ins nächste offene Wasser
   (Meer, See, Fluss), und sie schwimmen nur dort. Strand und Ufer zählen nicht. Ente und Schwan bleiben wie bisher. */
export const WASSERTIER=new Set(['Wal','Delfin','Meeresschildkröte','Anemonenfisch','Fischschwarm','Rochen','Qualle','Seekuh','Kugelfisch','Seeotter',
  'Plesiosaurus','Dunkleosteus','Archelon','Thililua','Hybodus']);
const NASS=new Set(['wasser','meer']);
/* Die Mitte der Kachel (drei mal drei Proben, ohne den äußersten Rand) ist Wasser: so passen auch schmale Bäche */
const ganzNass=(X,Y)=>{for(const a of [.25,.5,.75])for(const b of [.3,.5,.7])if(!NASS.has(gelaende(X+a,Y+b).art))return false;return true};
/* Der Platz eines Wassertiers: die nächste Kachel im Gebiet, deren Mitte Wasser ist (auch am Rand des Gebiets, dort ist das Meer offen).
   Gibt es keine, bleibt der Platz am Ufer. Ergebnis in Pixeln im Gebiet. */
export function wasserPlatz(plan,heim,name){
  if(!WASSERTIER.has(name))return heim;
  const x0=plan.g.gx*KB,y0=plan.g.gy*KH,hx=heim.x/KACHEL,hy=heim.y/KACHEL;
  let best=null;
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){
    const cx=tx+.5,cy=ty+.5,d=Math.hypot(cx-hx,cy-hy);if(best&&d>=best.d)continue;
    const k=plan.kacheln[ty*KB+tx];if(k.rand<0||plan.unterHaus(tx,ty))continue;   // nicht hinter dem Rand des Gebiets, nicht unter einem Haus
    if(!ganzNass(x0+tx,y0+ty))continue;
    best={d,x:cx+(hash(tx+x0,ty+y0,63)-.5)*.2,y:cy+(hash(tx+x0,ty+y0,64)-.5)*.2};
  }
  return best?{x:best.x*KACHEL,y:best.y*KACHEL}:heim;
}

/* ---------- Gelände pro Kachel ---------- */
const FREI_ART=new Set(['wiese','strand','schnee','huegel']);
/* Probe in einer Kachel: 5 x 5 Punkte bis an den Rand. Ergebnis: Menge der Arten darin */
const artenMerk=new Map();let merkKarte=-1;
/* Gemerktes gilt nur für eine Karte (Regel 3: jede Welt hat ihre eigene Stelle) */
function karteGleich(){const k=kartenKennung();if(k!==merkKarte){merkKarte=k;artenMerk.clear();wegMerk.clear()}}
function artenIn(X,Y){
  karteGleich();
  const k=`${X},${Y}`;let s=artenMerk.get(k);if(s)return s;
  s=new Set();for(const a of [.02,.26,.5,.74,.98])for(const b of [.02,.26,.5,.74,.98])s.add(gelaende(X+a,Y+b).art);
  if(artenMerk.size>200000)artenMerk.clear();
  artenMerk.set(k,s);return s;
}

/* Kosten einer Kachel für den Weg. Infinity: nie (Meer).
   Seit Paket 11a: In Welten mit eigener Landschaft (Fantasy mit Feeninseln) darf ein Weg als lange Brücke übers Meer,
   sonst wären Inseln nicht zu erreichen. Teuer, damit er sonst immer außen herum geht. Die Standardwelt bleibt wie vorher. */
function kosten(X,Y){
  const s=artenIn(X,Y);
  if(s.has('meer'))return aktuelleKarte().merkmale?30:Infinity;
  if(s.has('feld'))return 400;
  let k=1;
  if(s.has('wasser'))k=9;else if(s.has('wald'))k=5;else if(s.has('fels'))k=3;else if(s.has('ufer'))k=2;
  return k+hash(X,Y,41)*.7;   // ein wenig Zufall, damit der Weg natürlich schlängelt
}

/* Abstand eines Punkts zu einer Linie (alles in Kacheln der Welt) */
export function abstandZuLinie(x,y,pts){let m=Infinity;for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)),ex=ax+dx*t-x,ey=ay+dy*t-y;m=Math.min(m,ex*ex+ey*ey)}return Math.sqrt(m)}

/* Wo ein Weg durch Äcker muss (in Feldgebieten gibt es manchmal keinen Weg außen herum), weicht das Feld zurück:
   Unter dem Weg und FELDRAIN Kacheln links und rechts davon ist Gras. So läuft der Weg als Feldweg zwischen den Äckern. */
export const FELDRAIN=1.05;
export function bodenArt(X,Y,wege){
  const G=gelaende(X,Y);
  if(G.art==='feld')for(const p of wege)if(abstandZuLinie(X,Y,p)<FELDRAIN)return {...G,art:'wiese',rain:true};
  return G;
}

/* ---------- Wege ---------- */
/* Startkachel eines Gebiets: die Kachel nahe der Mitte, die am leichtesten zu begehen ist */
export function mitte(g){
  let best=null,bk=Infinity;
  for(let ty=3;ty<KH-3;ty++)for(let tx=3;tx<KB-3;tx++){const X=g.gx*KB+tx,Y=g.gy*KH+ty,k=kosten(X,Y);
    const w=(k>=2?k*3:0)+Math.hypot(tx+.5-KB/2,ty+.5-KH/2);if(w<bk){bk=w;best=[X,Y]}}
  /* Seit Paket 11a: Liegt die Mitte ganz im Meer (Feeninsel am Rand des Gebiets), zählt das ganze Gebiet.
     In der Standardwelt kommt das nicht vor, dort ist die Mitte immer begehbar. */
  if(bk===Infinity)for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){const X=g.gx*KB+tx,Y=g.gy*KH+ty,k=kosten(X,Y);
    const w=k*3+Math.hypot(tx+.5-KB/2,ty+.5-KH/2);if(w<bk){bk=w;best=[X,Y]}}
  return best??[g.gx*KB+Math.floor(KB/2),g.gy*KH+Math.floor(KH/2)];
}

/* Kürzester Weg über die Kacheln zweier benachbarter Gebiete (Dijkstra, feste Reihenfolge bei Gleichstand) */
function sucheWeg(a,b){
  const x0=Math.min(a.gx,b.gx)*KB,y0=Math.min(a.gy,b.gy)*KH,W=(Math.abs(a.gx-b.gx)+1)*KB,H=(Math.abs(a.gy-b.gy)+1)*KH;
  const K=new Float64Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)K[y*W+x]=kosten(x0+x,y0+y);
  const [sx,sy]=mitte(a),[zx,zy]=mitte(b),s=(sy-y0)*W+(sx-x0),z=(zy-y0)*W+(zx-x0);
  const dist=new Float64Array(W*H).fill(Infinity),vor=new Int32Array(W*H).fill(-1);
  const heap=[];const push=(d,i)=>{heap.push([d,i]);let j=heap.length-1;while(j>0){const p=(j-1)>>1;if(kl(heap[p],heap[j]))break;[heap[p],heap[j]]=[heap[j],heap[p]];j=p}};
  const kl=(u,v)=>u[0]<v[0]||(u[0]===v[0]&&u[1]<v[1]);
  const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let j=0;for(;;){const a=2*j+1,b=a+1;let m=j;
    if(a<heap.length&&kl(heap[a],heap[m]))m=a;if(b<heap.length&&kl(heap[b],heap[m]))m=b;if(m===j)break;[heap[m],heap[j]]=[heap[j],heap[m]];j=m}}return t};
  dist[s]=0;push(0,s);
  const N=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  while(heap.length){const [d,i]=pop();if(d>dist[i])continue;if(i===z)break;
    const x=i%W,y=(i/W)|0;
    for(const [dx,dy] of N){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx;
      if(!isFinite(K[j]))continue;
      /* Schräg nur, wenn beide Nachbarn leicht sind: so schneidet der Weg keine Ecke eines Felds oder Ufers */
      if(dx&&dy&&(K[y*W+nx]>=2||K[ny*W+x]>=2||K[j]>=2))continue;
      const nd=d+(K[i]+K[j])/2*(dx&&dy?Math.SQRT2:1);
      if(nd<dist[j]){dist[j]=nd;vor[j]=i;push(nd,j)}}}
  const pfad=[];for(let i=z;i!==-1;i=vor[i])pfad.push([x0+i%W+.5,y0+((i/W)|0)+.5]);
  pfad.reverse();
  if(pfad.length<2||pfad[0][0]!==sx+.5||pfad[0][1]!==sy+.5)return [[sx+.5,sy+.5],[zx+.5,zy+.5]];   // kein Weg gefunden (sollte nie sein)
  return glaette(pfad);
}
/* Ecken weich machen (Chaikin, einmal). Bleibt in den Kacheln des Pfads. */
function glaette(p){
  const q=[p[0]];
  for(let i=0;i<p.length-1;i++){const [ax,ay]=p[i],[bx,by]=p[i+1];q.push([ax*.75+bx*.25,ay*.75+by*.25],[ax*.25+bx*.75,ay*.25+by*.75])}
  q.push(p[p.length-1]);return q;
}

/* Weg zwischen zwei Gebieten, in Kacheln der Welt. a ist das ältere Gebiet (von), b das neue. Gleiche Rechnung für beide Seiten. */
const wegMerk=new Map();
export function wegZwischen(a,b){
  karteGleich();
  const k=`${a.gx},${a.gy}>${b.gx},${b.gy}`;let w=wegMerk.get(k);
  if(!w){w=sucheWeg(a,b);wegMerk.set(k,w)}
  return w.map(p=>[...p]);
}

/* ---------- Plätze ---------- */
/* Abstand (in Kacheln) zum nächsten nicht entdeckten Nachbarn, wie in boden.js */
export function randAbstand(g,sichtbar){
  const zu=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&!sichtbar(g.gx+dx,g.gy+dy))zu.push([dx,dy]);
  return (tx,ty)=>{let m=Infinity;for(const [dx,dy] of zu){
    const ax=dx<0?tx:dx>0?KB-tx:Infinity,ay=dy<0?ty:dy>0?KH-ty:Infinity;
    m=Math.min(m,dx&&dy?Math.hypot(ax,ay):dx?ax:ay)}return m};
}
/* ---------- Einzelne Bäume (Paket 21f) ----------
   Auf freier Wiese, am Ufer, auf Hügeln stehen ein paar Bäume, je nach Welt und Gebiet andere. Nur Zeichnung (im Boden),
   aber Tiere gehen nicht hindurch (bewegung.js) und Unterschlüpfe rücken nicht darunter. Sie halten Abstand zu Wegen,
   Bauplätzen (mit Feld) und den ersten kleinen Plätzen. vor: wie viele Tage der Baum beim Öffnen des Gebiets schon alt ist
   (negativ: er keimt erst später). Wie alt er ist, rechnet boden.js mit dem Alter des Gebiets. */
const DICHTE={
  standard:{lichtung:.18,flusslauf:.15,seeufer:.15,huegel:.2,feld:.1,kueste:.1,berge:.17},
  fantasy:{zauberwald:.24,hexenmoor:.09,feeninsel:.15,lichtung:.15,huegel:.17,berge:.13},
  urzeit:{farnwald:.24,sumpf:.17,vulkan:0,teergruben:.05},
  meer:{insel:.2,lagune:.15,vulkaninsel:.09,riff:.09,kelpwald:.09,berge:.06}
};
const BAUM_BODEN=new Set(['wiese','huegel','ufer','schnee','strand']);
function baumArt(welt,gebiet,art,X,Y,z){
  const G=gelaende(X+.5,Y+.5);
  if(welt==='meer')return art==='strand'||z<.75?'palme':'busch';
  if(art==='strand')return null;
  if(welt==='urzeit'){if(gebiet==='farnwald')return z<.7?'farn':'urwald';if(gebiet==='sumpf')return z<.5?'urwald':'farn';
    if(G.merkmal==='steppe'||G.merkmal==='wueste'||G.merkmal==='sandstein')return z<.6?'busch':null;return z<.45?'farn':z<.75?'urwald':'busch'}
  if(welt==='fantasy'){if(gebiet==='zauberwald')return z<.8?'zauber':'busch';if(gebiet==='hexenmoor')return 'busch';
    if(gebiet==='berge'||art==='schnee')return 'tanne';return z<.55?'laub':z<.7?'zauber':'busch'}
  if(gebiet==='berge'||art==='schnee'||G.hoehe>.62)return 'tanne';
  if(gebiet==='kueste')return z<.45?'tanne':'busch';
  if(gebiet==='huegel')return z<.5?'laub':z<.75?'tanne':'busch';
  if(gebiet==='feld')return z<.6?'laub':'busch';
  return z<.65?'laub':z<.85?'busch':'tanne';
}
function mitBaeumen(plan){
  const {g,kacheln,bauplaetze,plaetze}=plan,welt=aktuelleKarte().merkmale??'standard',x0=g.gx*KB,y0=g.gy*KH;
  const gebiet=g.art,D=(DICHTE[welt]??DICHTE.standard)[gebiet]??(welt==='urzeit'?.04:.08);
  const r=mulberry32(fnv1a(`baeume|${welt}|${g.gx}|${g.gy}`)),baeume=[];
  for(let ty=2;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){
    const z=r(),z2=r(),z3=r();if(z>=D)continue;
    const k=kacheln[ty*KB+tx];if(!BAUM_BODEN.has(k.art)||k.rand<.5)continue;
    if(k.arten.has('meer')||k.arten.has('feld')||k.arten.has('fels')||(k.arten.has('wasser')&&hash(tx,ty,98)<.5))continue;
    if(plan.wege.some(p=>abstandZuLinie(x0+tx+.5,y0+ty+.5,p)<1.15))continue;
    if(plan.unterHaus(tx,ty)||plan.unterHaus(tx,ty+1)||bauplaetze.some(([x,y])=>plan.regel3?Math.abs(x-tx)<4.4&&ty>y-3.6&&ty<y+2.8:Math.hypot(x-tx,y-ty)<3.6))continue;   // Häuser behalten Luft
    /* Freie Flächen: in großen Flecken über die Welt stehen keine Bäume, dort bleibt offene Wiese */
    if(vn((x0+tx)*.16+31,(y0+ty)*.16)<.42)continue;
    if(baeume.some(b=>Math.hypot(b.tx-tx,b.ty-ty)<2.8))continue;
    const art=baumArt(welt,gebiet,k.art,x0+tx,y0+ty,z2);if(!art)continue;
    baeume.push({tx,ty,art,saat:Math.floor(z3*1e6),vor:Math.round(-150+z3*300)});
  }
  plan.baeume=baeume;
  plan.baumBei=(tx,ty)=>baeume.some(b=>b.tx===tx&&b.ty===ty);
  /* Kleine Dinge stehen nicht unter einer Krone. Auch ein Baum, der noch nicht gekeimt ist, hält seinen Platz frei,
     so rückt nichts, wenn er später wächst. Bleiben zu wenig Plätze, gilt das nicht. */
  const unterKrone=p=>baeume.some(b=>Math.abs(b.tx-p.tx)<=1&&p.ty<=b.ty&&p.ty>=b.ty-2);
  const ohne=plaetze.filter(p=>!unterKrone(p));
  if(ohne.length>=24)plan.plaetze=ohne;
  return plan;
}

export const schwelleBei=(X,Y)=>.8+1.6*vn(X*.35,Y*.35);

/* g: {gx, gy}. sichtbar(gx, gy): ob ein Nachbar offen ist. wege: Linien in Kacheln der Welt.
   Ergebnis (Kacheln im Gebiet): {kacheln, bauplaetze, plaetze, wege, g}.
   kacheln[ty*KB+tx]: {frei, weg (Abstand zur Wegmitte), wasser, wald, feld, fels} */
export function planeGebiet(g,{sichtbar,wege=[],regel3=false,feldNoetig,geschenk=false}){
  const abstandZu=randAbstand(g,sichtbar),x0=g.gx*KB,y0=g.gy*KH;
  const kacheln=[];
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){
    let frei=0,n=0;
    for(const a of [.125,.375,.625,.875])for(const b of [.125,.375,.625,.875]){n++;
      const X=x0+tx+a,Y=y0+ty+b,art=gelaende(X,Y).art;
      if(!FREI_ART.has(art))continue;
      if(abstandZu(tx+a,ty+b)<=schwelleBei(X,Y)+1.2)continue;
      let aufWeg=false;for(const p of wege)if(abstandZuLinie(X,Y,p)<.95){aufWeg=true;break}
      if(!aufWeg)frei++}
    let weg=Infinity;for(const p of wege)weg=Math.min(weg,abstandZuLinie(x0+tx+.5,y0+ty+.5,p));
    const s=artenIn(x0+tx,y0+ty);
    kacheln.push({frei:frei>=n*.8,weg,art:gelaende(x0+tx+.5,y0+ty+.5).art,arten:s,rand:abstandZu(tx+.5,ty+.5)-schwelleBei(x0+tx+.5,y0+ty+.5)});
  }
  /* Nachbarschaft: was liegt in der Nähe (für die Vorlieben) */
  const nah=(tx,ty,r,pruef)=>{for(let y=ty-r;y<=ty+r;y++)for(let x=tx-r;x<=tx+r;x++){const X=x0+x,Y=y0+y;if(pruef(artenIn(X,Y),x,y))return true}return false};
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){const k=kacheln[ty*KB+tx];if(!k.frei)continue;
    k.wasser=nah(tx,ty,1,s=>s.has('wasser')||s.has('meer'));
    k.waldrand=k.rand<2.2||nah(tx,ty,2,s=>s.has("wald"));
    k.feld=nah(tx,ty,1,s=>s.has('feld'));
    k.fels=nah(tx,ty,1,s=>s.has('fels'))||k.art==='huegel'||k.art==='schnee'}
  const frei=(tx,ty)=>tx>=0&&ty>=0&&tx<KB&&ty<KH&&kacheln[ty*KB+tx].frei;
  return mitBaeumen(regel3?plane3(g,kacheln,frei,wege,feldNoetig,geschenk):plane12(g,kacheln,frei,wege));
}
function plane12(g,kacheln,frei,wege){
  const r=mulberry32(fnv1a(`plaetze|${g.gx}|${g.gy}`));
  /* Bauplätze: 3 Kacheln breit und 2 hoch frei (das Dach darf in die Reihe darüber ragen), mit Abstand zueinander */
  const kand=[];for(let ty=2;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){let ok=true;
    for(let y=-1;y<=0&&ok;y++)for(let x=-1;x<=1&&ok;x++)ok=frei(tx+x,ty+y);if(ok)kand.push([tx,ty,r()])}
  kand.sort((a,b)=>a[2]-b[2]);
  let bauplaetze=[];
  for(const abstand of [5,4,3.2,0]){bauplaetze=[];
    for(const [tx,ty] of kand){if(bauplaetze.every(([x,y])=>Math.hypot(x-tx,y-ty)>=abstand))bauplaetze.push([tx,ty]);if(bauplaetze.length===3)break}
    if(bauplaetze.length===3)break}
  while(bauplaetze.length<3)bauplaetze.push([[5,6],[8,10],[12,5]][bauplaetze.length]);
  /* Kleine Plätze: einzelne freie Kacheln mit Abstand zum Weg, nicht zu nah an Bauplätzen */
  const unterHaus=(tx,ty)=>bauplaetze.some(([x,y])=>Math.abs(x-tx)<=1.5&&ty>=y-2&&ty<=y);
  const einzel=[];
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++)if(frei(tx,ty)&&FREI_ART.has(kacheln[ty*KB+tx].art)&&kacheln[ty*KB+tx].weg>=ABSTAND_KLEIN&&!unterHaus(tx,ty))einzel.push([tx,ty,r()]);
  einzel.sort((a,b)=>a[2]-b[2]);
  const plaetze=einzel.map(([tx,ty])=>({tx,ty,...kacheln[ty*KB+tx]}));
  /* Sehr volle Feldgebiete haben kaum freie Wiese: dann dürfen kleine Dinge auch am Rand eines Ackers stehen,
     und wenn auch das nicht reicht, auf jeder Kachel an Land, die nicht am Weg liegt */
  const reserve=(pruef)=>{const r2=mulberry32(fnv1a(`reserve|${g.gx}|${g.gy}`)),l=[];
    for(let ty=1;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){const k=kacheln[ty*KB+tx];
      if(k.frei||k.weg<ABSTAND_KLEIN||unterHaus(tx,ty)||k.rand<1.5||!pruef(k))continue;l.push([tx,ty,r2()])}
    l.sort((a,b)=>a[2]-b[2]);for(const [tx,ty] of l)plaetze.push({tx,ty,...kacheln[ty*KB+tx],feld:true,reserve:true})};
  if(plaetze.length<12)reserve(k=>k.art==='feld');
  if(plaetze.length<6)reserve(k=>['huegel','schnee','strand','wiese','fels','ufer'].includes(k.art)&&!k.arten.has('wasser'));
  return {g,kacheln,bauplaetze,plaetze,wege,unterHaus,frei};
}

/* ---------- Regel 3: Bauplätze mit Feld, Wegenetz, lockere Verteilung ---------- */
/* Bauplatz [tx, ty, seite]: das Haus belegt tx-1 bis tx+1 und ty-1 bis ty, die Tür ist unten in der Mitte (tx, ty+1).
   Das Feld liegt auf der Seite seite (-1 links, 1 rechts): tx+2 bis tx+4 oder tx-4 bis tx-2, dieselben Reihen.
   Der Platz für das Feld wird bei jedem Bauplatz freigehalten, auch wenn dort ein Bauwerk ohne Feld steht.
   So bleibt um jedes Haus etwas Wiese, die Gebiete werden nicht so voll. */
export function feldVon(bp){const [tx,ty,seite]=bp;return {x0:seite>0?tx+2:tx-4,y0:ty-1,b:3,h:2}}
function plane3(g,kacheln,frei,wege,feldNoetig=[false,false,false],geschenk=false){
  const x0=g.gx*KB,y0=g.gy*KH,r=mulberry32(fnv1a(`plaetze3|${g.gx}|${g.gy}`));
  /* Ein Feld ist flach: es darf auch näher an den Waldrand als ein Haus, nur nicht ins Durchsichtige, nicht ans Wasser, nicht auf den Weg */
  const tuerGeht=(tx,ty)=>ty<KH&&!kacheln[ty*KB+tx].arten.has('wasser')&&!kacheln[ty*KB+tx].arten.has('meer')&&kacheln[ty*KB+tx].rand>.3;
  const feldGeht=(tx,ty)=>{if(tx<0||ty<0||tx>=KB||ty>=KH)return false;const k=kacheln[ty*KB+tx];
    return k.rand>.7&&k.weg>=1.2&&[...k.arten].every(a=>FREI_ART.has(a))};
  /* Bauplätze: Haus 3 x 2 mit freier Tür darunter. Kommt ein Bauwerk mit Feld darauf (feldNoetig), auch 3 x 2 für das Feld daneben. */
  const kandHaus=[],kandFeld=[];
  for(let ty=2;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){
    let ok=tuerGeht(tx,ty+1);
    for(let y=-1;y<=0&&ok;y++)for(let x=-1;x<=1&&ok;x++)ok=frei(tx+x,ty+y);
    if(!ok)continue;
    const z=r();kandHaus.push([tx,ty,0,z]);
    const seiten=[1,-1].filter(sd=>{for(let y=-1;y<=0;y++)for(let x=2;x<=4;x++)if(!feldGeht(tx+sd*x,ty+y))return false;return true});
    if(seiten.length)kandFeld.push([tx,ty,seiten[Math.floor(r()*seiten.length)],z]);
  }
  kandHaus.sort((a,b)=>a[3]-b[3]);kandFeld.sort((a,b)=>a[3]-b[3]);
  /* Zur Not: Hausplätze näher am Waldrand oder am Weg (alles darunter begehbar und deckend) */
  const kandNot=[];
  for(let ty=2;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){let ok=tuerGeht(tx,ty+1);
    for(let y=-1;y<=0&&ok;y++)for(let x=-1;x<=1&&ok;x++){const k=kacheln[(ty+y)*KB+tx+x];ok=k.rand>.4&&k.weg>=.8&&!k.arten.has('wasser')&&!k.arten.has('meer')&&!k.arten.has('wald')}
    if(ok)kandNot.push([tx,ty,0,r()])}
  kandNot.sort((a,b)=>a[3]-b[3]);
  /* Belegt: Haus, Tür und Feld als Rechteck in Kacheln */
  const kasten=b=>{const [tx,ty,sd]=b;if(!sd)return [tx-1,ty-1,tx+2,ty+2];const f=feldVon(b);return [Math.min(tx-1,f.x0),ty-1,Math.max(tx+2,f.x0+3),ty+2]};
  const luecke=(a,b)=>{const [a0,a1,a2,a3]=kasten(a),[b0,b1,b2,b3]=kasten(b);return Math.max(0,a0-b2,b0-a2)+Math.max(0,a1-b3,b1-a3)};
  let bauplaetze=[];
  /* Erst mit viel Abstand, dann enger. Zuletzt dürfen Häuser aneinanderstoßen (enge Gebiete in Bergen und an der Küste). */
  for(const [abstand,frei2] of [[7,1],[6,1],[5,1],[4,1],[3.2,1],[3,0],[2,-1]]){bauplaetze=[];
    for(let i=0;i<3;i++){const passt=k=>bauplaetze.every(b=>Math.hypot(k[0]-b[0],k[1]-b[1])>=abstand&&luecke(k,b)>=frei2);
      const wahl=(feldNoetig[i]?kandFeld.find(passt):null)??kandHaus.find(passt)??(frei2<1?kandNot.find(passt):null);
      if(wahl)bauplaetze.push(wahl.slice(0,3));else break}
    if(bauplaetze.length===3&&bauplaetze.every((b,i)=>!feldNoetig[i]||b[2]))break}
  while(bauplaetze.length<3)bauplaetze.push([[5,6,0],[8,10,0],[12,5,0]][bauplaetze.length]);
  /* Seit Paket 22: Das Geschenk aus dem Onboarding bekommt einen vierten Bauplatz (Nummer 3), erst nach den drei anderen gewählt.
     So stehen die drei Bauwerke genau dort, wo sie ohne Geschenk stünden. Es braucht kein Feld. */
  if(geschenk){let wahl=null;
    for(const [abstand,frei2] of [[6,1],[5,1],[4,1],[3.2,1],[3,0],[2,-1]]){
      const passt=k=>bauplaetze.every(b=>Math.hypot(k[0]-b[0],k[1]-b[1])>=abstand&&luecke(k,b)>=frei2);
      wahl=kandHaus.find(passt)??(frei2<1?kandNot.find(passt):null);if(wahl)break}
    bauplaetze.push(wahl?[wahl[0],wahl[1],0]:[10,8,0])}
  const unterHaus=(tx,ty)=>bauplaetze.some(b=>{const [x,y,sd]=b;if(Math.abs(x-tx)<=1.5&&ty>=y-2&&ty<=y)return true;
    if(!sd)return false;const f=feldVon(b);return tx>=f.x0-.5&&tx<f.x0+f.b+.5&&ty>=f.y0-1&&ty<f.y0+f.h});

  /* Wegenetz: von jeder Tür ein Trampelpfad zum nächsten Punkt, der schon zum Netz gehört.
     Am Anfang gehört dazu die Mitte des Gebiets (dort beginnen die Wege in die Nachbargebiete) und diese Wege selbst. */
  const [mx,my]=mitte(g),ziel=new Set([`${mx-x0},${my-y0}`]);
  for(const p of wege)for(let i=1;i<p.length;i++){const [ax,ay]=p[i-1],[bx,by]=p[i],n=Math.ceil(Math.hypot(bx-ax,by-ay)*3);
    for(let k=0;k<=n;k++){const tx=Math.floor(ax+(bx-ax)*k/n)-x0,ty=Math.floor(ay+(by-ay)*k/n)-y0;if(tx>=0&&ty>=0&&tx<KB&&ty<KH)ziel.add(`${tx},${ty}`)}}
  const netz=[];
  for(const bp of bauplaetze){
    const linie=sucheImGebiet(g,[bp[0],Math.min(KH-1,bp[1]+1)],ziel,(tx,ty)=>unterHaus(tx,ty)?Infinity:kosten(x0+tx,y0+ty)+(kacheln[ty*KB+tx].rand<1?20:0));
    netz.push(linie);
    for(const [x,y] of linie)ziel.add(`${Math.floor(x)-x0},${Math.floor(y)-y0}`);
  }
  /* Abstand zum Weg jetzt mit dem Netz (auch Teile, die noch nicht gebaut sind: so muss später nichts weichen) */
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){const k=kacheln[ty*KB+tx];
    for(const p of netz)k.weg=Math.min(k.weg,abstandZuLinie(x0+tx+.5,y0+ty+.5,p))}
  /* Kleine Plätze: locker verteilt. Erst mit großem Abstand zueinander, dann mit kleinerem, dann der Rest. */
  const einzel=[];
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++)if(frei(tx,ty)&&FREI_ART.has(kacheln[ty*KB+tx].art)&&kacheln[ty*KB+tx].weg>=ABSTAND_KLEIN&&!unterHaus(tx,ty))einzel.push([tx,ty,r()]);
  einzel.sort((a,b)=>a[2]-b[2]);
  const folge=[],genommen=new Set();
  for(const ab of [2.9,2.1,1.4,0]){
    for(const e of einzel){if(genommen.has(e))continue;
      if(folge.every(f=>Math.hypot(f[0]-e[0],f[1]-e[1])>=ab)){folge.push(e);genommen.add(e)}}
  }
  const plaetze=folge.map(([tx,ty])=>({tx,ty,...kacheln[ty*KB+tx]}));
  if(plaetze.length<6){const r2=mulberry32(fnv1a(`reserve3|${g.gx}|${g.gy}`)),l=[];
    for(let ty=1;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){const k=kacheln[ty*KB+tx];
      if(k.frei||k.weg<ABSTAND_KLEIN||unterHaus(tx,ty)||k.rand<1.5||k.arten.has('wasser')||k.arten.has('meer')||k.arten.has('wald'))continue;l.push([tx,ty,r2()])}
    l.sort((a,b)=>a[2]-b[2]);for(const [tx,ty] of l)plaetze.push({tx,ty,...kacheln[ty*KB+tx],reserve:true})}
  return {g,kacheln,bauplaetze,plaetze,wege:[...wege,...netz],netz,unterHaus,frei,regel3:true};
}

/* Kürzester Weg in einem Gebiet von start (Kachel im Gebiet) zur nächsten Kachel aus ziele ("tx,ty").
   kostenBei(tx, ty): Kosten einer Kachel, Infinity heißt gesperrt (nur der Start darf gesperrt sein). Ergebnis: Linie in Kacheln der Welt. */
function sucheImGebiet(g,[sx,sy],ziele,kostenBei){
  const x0=g.gx*KB,y0=g.gy*KH,N=KB*KH,K=new Float64Array(N);
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++)K[ty*KB+tx]=kostenBei(tx,ty);
  const s=sy*KB+sx;K[s]=Math.min(K[s],1);
  const dist=new Float64Array(N).fill(Infinity),vor=new Int32Array(N).fill(-1),fertig=new Uint8Array(N);
  dist[s]=0;let z=-1;
  const NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  for(;;){let i=-1,m=Infinity;for(let j=0;j<N;j++)if(!fertig[j]&&dist[j]<m){m=dist[j];i=j}   // klein genug für die einfache Suche
    if(i<0)break;fertig[i]=1;
    const x=i%KB,y=(i/KB)|0;if(i!==s&&ziele.has(`${x},${y}`)){z=i;break}
    for(const [dx,dy] of NB){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=KB||ny>=KH)continue;const j=ny*KB+nx;
      if(!isFinite(K[j])||fertig[j])continue;
      if(dx&&dy&&(K[y*KB+nx]>=2||K[ny*KB+x]>=2||K[j]>=2))continue;
      const nd=m+(K[i]+K[j])/2*(dx&&dy?Math.SQRT2:1);if(nd<dist[j]){dist[j]=nd;vor[j]=i}}}
  if(z<0){const [zx,zy]=[...ziele][0].split(',').map(Number);return [[x0+sx+.5,y0+sy+.5],[x0+zx+.5,y0+zy+.5]]}
  const pfad=[];for(let i=z;i!==-1;i=vor[i])pfad.push([x0+i%KB+.5,y0+((i/KB)|0)+.5]);
  pfad.reverse();
  /* An der Tür beginnt der Pfad ein Stück höher, damit er am Haus ankommt */
  pfad[0]=[pfad[0][0],pfad[0][1]-.35];
  return pfad.length<3?pfad:glaette(pfad);
}

/* ---------- Dinge auf die Plätze stellen ---------- */
const passt=(p,vorliebe)=>!vorliebe||vorliebe==='offen'||!!p[vorliebe];
/* dinge: [{id, art, name, platz}] in fester Reihenfolge (die früheren zuerst). Ergebnis: Map id -> {x, y} in Pixeln im Gebiet.
   Bauwerke: auf ihren Bauplatz. Kleine Dinge: der erste freie Platz, der zur Vorliebe passt und den nötigen Abstand hat.
   Sind alle Plätze belegt, rückt das Ding als kleine Gruppe neben ein früheres, aber nie näher an den Weg. */
export function stelleDinge(plan,dinge,nummer){
  const lage=new Map(),belegt=new Set(),bauplatz=plan.bauplaetze;
  const px=p=>[(p.tx+.5)*KACHEL,(p.ty+.5)*KACHEL];
  const klein=[];
  for(const d of dinge){
    if(d.platz==='bauwerk'){const [tx,ty]=bauplatz[nummer(d.id)%4]??bauplatz[0];lage.set(d.id,{x:(tx+.5)*KACHEL,y:(ty+1)*KACHEL-4});continue}
    const tier=d.art==='tier',v=VORLIEBE[d.name],min=tier?ABSTAND_TIER:ABSTAND_KLEIN;
    const offen=plan.plaetze.filter((p,i)=>!belegt.has(i)&&p.weg>=min);
    /* Wer keine Vorliebe hat, lässt die Plätze am Wasser frei: davon gibt es wenige */
    let wahl=v?offen.find(p=>passt(p,v)&&!p.reserve)??offen.find(p=>!p.reserve)??offen[0]:offen.find(p=>!p.wasser&&!p.reserve)??offen.find(p=>!p.reserve)??offen[0];
    if(wahl){belegt.add(plan.plaetze.indexOf(wahl));const [x,y]=px(wahl);lage.set(d.id,{x,y,platz:wahl});klein.push(d.id);continue}
    /* Alle Plätze belegt: als kleine Gruppe neben ein früheres Ding, nie näher an den Weg als erlaubt */
    const i=klein.length,r=Math.floor(i/Math.max(1,plan.plaetze.length));
    let gesetzt=null;
    for(let b=0;b<klein.length&&!gesetzt;b++){const basis=lage.get(klein[(i+b)%klein.length]);
      if(wegAbstandPx(plan,basis.x,basis.y)<min)continue;
      for(let k=0;k<8&&!gesetzt;k++){const sx=(hash(i,r+k,1)<.5?-1:1)*(8+r*4+k*2),sy=Math.round((hash(i,r+k,2)-.5)*6)*2;
        const x=basis.x+sx,y=basis.y+sy,X=plan.g.gx*KB+x/KACHEL,Y=plan.g.gy*KH+y/KACHEL;
        if(wegAbstandPx(plan,x,y)>=min&&FREI_ART.has(gelaende(X,Y).art))gesetzt={x,y}}}
    /* Notfalls ein Platz mit kleinerem Abstand (nur in sehr vollen, engen Gebieten) */
    if(!gesetzt){const p=plan.plaetze.filter((p,j)=>!belegt.has(j)).sort((a,b)=>b.weg-a.weg)[0];
      if(p){belegt.add(plan.plaetze.indexOf(p));const [x,y]=px(p);gesetzt={x,y,platz:p}}}
    if(!gesetzt){const p=plan.plaetze.slice().sort((a,b)=>b.weg-a.weg)[0],basis=klein.length?lage.get(klein[i%klein.length]):p?{x:(p.tx+.5)*KACHEL,y:(p.ty+.5)*KACHEL}:{x:KB*KACHEL/2,y:KH*KACHEL/2};gesetzt={x:basis.x,y:basis.y}}
    lage.set(d.id,gesetzt);klein.push(d.id);
  }
  return lage;
}
/* Abstand eines Pixels im Gebiet zur nächsten Wegmitte, in Kacheln */
export function wegAbstandPx(plan,x,y){
  const X=plan.g.gx*KB+x/KACHEL,Y=plan.g.gy*KH+y/KACHEL;let m=Infinity;
  for(const p of plan.wege)m=Math.min(m,abstandZuLinie(X,Y,p));return m;
}

/* Revier und Bewegung der Tiere stehen seit Paket 16c in bewegung.js: über die ganze offene Karte statt um den eigenen Platz. */
