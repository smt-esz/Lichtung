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
import {gruppeVon,brauchtPlatz} from '../growth/drumherum.js';
import {hash,vn} from './rauschen.js';
import {mulberry32,fnv1a} from '../growth/zufall.js';
import {gelaende,imKern,rohHoehe,KB,KH,kartenKennung,aktuelleKarte} from '../growth/weltkarte.js';
import {ABLEITUNG} from '../sprites/fantasyliste.js';
import {meidetFels,passtOrt,brueckeBei,querBei,fuss,HART} from '../growth/orte.js';

export const PLATZIERUNG=1;
/* Regel 3 (Paket 10d) hat eine eigene Platzierung: Bauplätze mit Platz für ein Feld, ein Wegenetz im Gebiet, lockere Verteilung.
   Welten nach Regel 1 und 2 bleiben bei PLATZIERUNG 1. */
export const PLATZIERUNG_3=1;
/* Paket 25: Mit Orten (Regel 4 der Standardwelt, Regel 2 der anderen Welten) suchen Bauwerke ihren Platz nach ihrem Ort (growth/orte.js) */
export const PLATZIERUNG_ORTE=2;   // 2 seit v159: Häuser meiden Fels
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
/* Dinge der neuen Landschaften (v161) */
const VL={
  wasser:['Moorfrosch','Kranich','Sonnentau','Wollgras','Dattelpalme'],
  waldrand:['Steinpilze','Brombeeren','Hagebutte','Hirsch','Eichhörnchen','Wildschwein','Specht','Kastanien','Holzstoß','Pilzkorb','Hohler Baumstamm','Birkhuhn'],
  feld:['Islandpferd','Weidenröschen','Heidschnucken','Honigkorb','Dromedar','Agave'],
  fels:['Hauswurz','Rentierflechte','Kolkrabe','Turmfalke','Feuersalamander','Basaltsäulen','Geysir','Achat','Warme Steine','Säulenkaktus','Wegekuckuck','Felsbogen','Wüstenfuchs']
};
for(const k in VL)V[k].push(...VL[k]);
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
    'Seeglas','Sanddollar','Treibholz','Glaskugel vom Netz','Anker im Sand','Schiffsglocke','Spiralmuschel','Jakobsmuschel','Buddelschiff',
    'Buckelwal','Walhai','Schwertwal','Mantarochen','Sardinenschwarm','Gemeiner Krake','Langschnäuziges Seepferdchen','Muräne'],   // seit Paket 29
  waldrand:['Strandkiefer','Dünenrose','Kompass im Sand','Ohia-Baum'],
  feld:['Kokospalme','Schraubenpalme','Strandwinde','Strandnelke','Einsiedlerkrebs','Kaurischnecke','Seemannskiste','Sanderling','Blaufußtölpel'],
  fels:['Meerkohl','Pelikan','Papageitaucher','Kormoran','Möwenfeder','Fernrohr','Basstölpel','Fregattvogel','Rote Klippenkrabbe','Silberschwert','Lavakaktus','Vulkanglas','Schwefelkristall','Seehund','Silbermöwe']
};
const VORLIEBE_MEER=Object.fromEntries(Object.entries(VM).flatMap(([k,l])=>l.map(n=>[n,k])));
export const VORLIEBE={...Object.fromEntries(Object.entries(ABLEITUNG).filter(([,[b]])=>VORLIEBE_STANDARD[b]).map(([n,[b]])=>[n,VORLIEBE_STANDARD[b]])),...VORLIEBE_MEER,...VORLIEBE_URZEIT,...VORLIEBE_FANTASY,...VORLIEBE_STANDARD};
/* Diese Tiere schwimmen: Sie bringen ihr Wasser mit und laufen nur auf dem Wasser umher */
export const SCHWIMMT=new Set(['Ente','Schwan',...Object.entries(ABLEITUNG).filter(([,[b]])=>b==='Ente'||b==='Schwan').map(([n])=>n)]);
/* Seit 16b: Diese Tiere leben ganz im Wasser (Meer und Urzeit). Ihr Platz rückt vom Ufer ins nächste offene Wasser
   (Meer, See, Fluss), und sie schwimmen nur dort. Strand und Ufer zählen nicht. Ente und Schwan bleiben wie bisher. */
export const WASSERTIER=new Set(['Wal','Delfin','Meeresschildkröte','Anemonenfisch','Fischschwarm','Rochen','Qualle','Seekuh','Kugelfisch','Seeotter',
  'Buckelwal','Walhai','Schwertwal','Mantarochen','Sardinenschwarm','Gemeiner Krake','Langschnäuziges Seepferdchen','Muräne',   // seit Paket 29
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
function karteGleich(){const k=kartenKennung();if(k!==merkKarte){merkKarte=k;artenMerk.clear();stufeMerk.clear();wegMerk.clear()}}
function artenIn(X,Y){
  karteGleich();
  const k=`${X},${Y}`;let s=artenMerk.get(k);if(s)return s;
  s=new Set();for(const a of [.02,.26,.5,.74,.98])for(const b of [.02,.26,.5,.74,.98])s.add(gelaende(X+a,Y+b).art);
  if(artenMerk.size>200000)artenMerk.clear();
  artenMerk.set(k,s);return s;
}

/* Seit Paket 23: Felsstufen (boden.js zeichnet ab Höhe .64 in Fels und Schnee je .06 Höhe eine Stufe mit 12 px Wand).
   Ein Weg soll sie meiden: er läuft lieber an der Stufe entlang als über sie. Je Kachel die Stufe in der Mitte und
   wie viele Stufen in ihr liegen (größte weniger kleinste an den 5 x 5 Punkten). Unter .64 und außerhalb von Fels und Schnee: 0. */
const stufeMerk=new Map();
function stufeAn(x,y){const a=gelaende(x,y).art;if(a!=='fels'&&a!=='schnee')return 0;const h=rohHoehe(x,y);return h<.64?0:1+Math.floor((h-.64)/.06)}
function stufen(X,Y,s){
  if(!s.has('fels')&&!s.has('schnee'))return NULL_STUFE;
  const k=`${X},${Y}`;let v=stufeMerk.get(k);if(v)return v;
  let lo=99,hi=0;for(const a of [.02,.26,.5,.74,.98])for(const b of [.02,.26,.5,.74,.98]){const t=stufeAn(X+a,Y+b);if(t<lo)lo=t;if(t>hi)hi=t}
  v={mitte:stufeAn(X+.5,Y+.5),spanne:hi-lo};
  if(stufeMerk.size>200000)stufeMerk.clear();
  stufeMerk.set(k,v);return v;
}
const NULL_STUFE={mitte:0,spanne:0},STUFE_KOSTEN=12;

/* Kosten einer Kachel für den Weg. Infinity: nie (Meer).
   Seit Paket 11a: In Welten mit eigener Landschaft (Fantasy mit Feeninseln) darf ein Weg als lange Brücke übers Meer,
   sonst wären Inseln nicht zu erreichen. Teuer, damit er sonst immer außen herum geht. Die Standardwelt bleibt wie vorher. */
function kosten(X,Y){
  const s=artenIn(X,Y);
  if(s.has('meer'))return aktuelleKarte().merkmale?30:Infinity;
  if(s.has('feld'))return 400;
  let k=1;
  if(s.has('wasser'))k=9;else if(s.has('wald'))k=5;else if(s.has('fels'))k=6;else if(s.has('ufer'))k=2;
  if((istMeer2()||aktuelleKarte().lande)&&gelaende(X+.5,Y+.5).merkmal==='lava')k+=60;   // Paket 37: nicht über den Lavastrom, wenn es außen herum geht
  if(aktuelleKarte().lande){const m=gelaende(X+.5,Y+.5).merkmal;if(m==='vulkan')k+=16;else if(m==='quelle')k+=14;else if(m==='rotfels')k-=3;else if(s.has('wasser')&&imKern(X,Y))k+=12}   // v161: um den Kegel und die warmen Quellen herum
  k+=stufen(X,Y,s).spanne*STUFE_KOSTEN;   // seit Paket 23: Wege gehen um Felsstufen herum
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
/* Fels wird umgangen (Nutzer, 2026-12-22: "Der kann doch umgangen werden"). Gesucht wird erst ganz ohne Fels. Nur wenn es so
   keinen Weg gibt oder der Umweg viel länger wäre als der Weg darüber, gilt der Weg über den Fels (dort liegt dann die Treppe). */
const umweg=(ohne,mit)=>ohne<=Math.max(mit*UMWEG_MAL,mit+UMWEG_PLUS);
const UMWEG_MAL=2,UMWEG_PLUS=8,FELS_SPERRE=1000;   // nicht Infinity: ein Ziel darf selbst im Fels liegen
/* Was an Fels gesperrt ist. Seit v161 darf ein Weg über den flachen roten Fels im Canyon, nur nicht über dessen Stufen. */
const felsSperre=(X,Y)=>{const s=artenIn(X,Y);if(!s.has('fels'))return 0;
  return aktuelleKarte().lande&&gelaende(X+.5,Y+.5).merkmal==='rotfels'&&!stufen(X,Y,s).spanne?0:FELS_SPERRE};
const lang=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l};
function sucheWeg(a,b){
  const mit=sucheWegMit(a,b,false),ohne=sucheWegMit(a,b,true);
  const w=ohne&&umweg(lang(ohne),lang(mit))?ohne:mit;
  const preis=w===ohne?(X,Y)=>kosten(X,Y)+felsSperre(X,Y):kosten;
  return schwung(schlaengle(glaette(w)),preis);
}
function sucheWegMit(a,b,ohneFels){
  const x0=Math.min(a.gx,b.gx)*KB,y0=Math.min(a.gy,b.gy)*KH,W=(Math.abs(a.gx-b.gx)+1)*KB,H=(Math.abs(a.gy-b.gy)+1)*KH;
  const K=new Float64Array(W*H),S=new Int8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const arten=artenIn(x0+x,y0+y);
    K[y*W+x]=kosten(x0+x,y0+y)+(ohneFels?felsSperre(x0+x,y0+y):0);S[y*W+x]=stufen(x0+x,y0+y,arten).mitte}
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
      const nd=d+(K[i]+K[j])/2*(dx&&dy?Math.SQRT2:1)+Math.abs(S[i]-S[j])*STUFE_KOSTEN;   // seit Paket 23: von Stufe zu Stufe ist teuer
      if(nd<dist[j]){dist[j]=nd;vor[j]=i;push(nd,j)}}}
  const pfad=[];for(let i=z;i!==-1;i=vor[i])pfad.push([x0+i%W+.5,y0+((i/W)|0)+.5]);
  pfad.reverse();
  if(pfad.length<2||pfad[0][0]!==sx+.5||pfad[0][1]!==sy+.5)return ohneFels?null:[[sx+.5,sy+.5],[zx+.5,zy+.5]];   // kein Weg gefunden
  return pfad;
}
/* Ecken weich machen (Chaikin, einmal). Bleibt in den Kacheln des Pfads. */
function glaette(p){
  const q=[p[0]];
  for(let i=0;i<p.length-1;i++){const [ax,ay]=p[i],[bx,by]=p[i+1];q.push([ax*.75+bx*.25,ay*.75+by*.25],[ax*.25+bx*.75,ay*.25+by*.75])}
  q.push(p[p.length-1]);return q;
}
/* Seit Paket 23 (Nutzer: Wege zu gerade, zu glatt, wie abgesteckt): ein Pfad schlängelt sich ein wenig.
   Die geglättete Linie wird alle 0,2 Kacheln neu abgetastet und quer zur Richtung verschoben, nach einem weichen Rauschen
   entlang des Wegs (bis etwa 0,17 Kacheln, 5 px). An beiden Enden läuft die Verschiebung über eine Kachel auf null aus:
   Anfang und Ende bleiben, wo sie waren, so treffen sich Wege weiter an Türen, Abzweigungen und der Gebietsgrenze.
   Das Rauschen hängt nur vom Anfang des Wegs ab, beide Gebiete rechnen also dieselbe Linie. */
/* Seit Paket 37 (Meer 2): Wege laufen in einem Schwung statt im rechten Winkel um die kleinen Inseln. Jeder Punkt rückt schrittweise
   zur Mitte seiner Nachbarn, aber nie auf Boden, der teurer ist als der, auf dem er schon liegt (Wasser, Fels, Wald, Haus). Die Enden bleiben. */
function schwung(p,preis){
  if(!istMeer2()||p.length<6)return p;
  const q=p.map(([x,y])=>[x,y]),grenze=p.map(([x,y])=>preis(Math.floor(x),Math.floor(y))+.75);
  for(let r=0;r<60;r++)for(let i=1;i<q.length-1;i++){
    const x=q[i][0]*.5+(q[i-1][0]+q[i+1][0])*.25,y=q[i][1]*.5+(q[i-1][1]+q[i+1][1])*.25;
    if(preis(Math.floor(x),Math.floor(y))<=grenze[i])q[i]=[x,y]}
  return q;
}
const SCHLANGE=.17,SCHRITT=.2;
function schlaengle(p){
  if(p.length<2)return p;
  const r=[p[0]];let rest=0;
  for(let i=1;i<p.length;i++){const [ax,ay]=p[i-1],[bx,by]=p[i],l=Math.hypot(bx-ax,by-ay);if(!l)continue;
    let t=SCHRITT-rest;while(t<l){r.push([ax+(bx-ax)*t/l,ay+(by-ay)*t/l]);t+=SCHRITT}rest=l-(t-SCHRITT)}
  const [ex,ey]=p[p.length-1],[lx,ly]=r[r.length-1];if(Math.hypot(ex-lx,ey-ly)>SCHRITT*.4)r.push([ex,ey]);else r[r.length-1]=[ex,ey];
  if(r.length<4)return p;
  const L=(r.length-1)*SCHRITT,saat=hash(Math.round(p[0][0]*4),Math.round(p[0][1]*4),97)*400;
  return r.map(([x,y],i)=>{if(i===0||i===r.length-1)return [x,y];
    const s=i*SCHRITT,aus=Math.min(1,s,L-s),[ax,ay]=r[i-1],[bx,by]=r[i+1],l=Math.hypot(bx-ax,by-ay)||1;
    const v=((vn(s/1.7+saat,saat*.3)-.5)*2*.75+(vn(s/.6+saat+50,saat*.3)-.5)*2*.25)*SCHLANGE*aus*aus*(3-2*aus);
    return [x-(by-ay)/l*v,y+(bx-ax)/l*v]});
}

/* ---------- Meer 2 (Paket 37): Inseln brauchen keinen Steg ----------
   In der Meereswelt ab Meer 2 führt der Weg zwischen zwei Gebieten nicht mehr als langer Steg übers offene Meer
   (Nutzer, 2026-12-20: "Inseln müssen nicht mit einem Steg verbunden sein"). Gezeichnet und geplant werden nur die Teile
   an Land. Wo ein Teil ans Meer stößt, ragt er als kurzer Anleger hinaus. Teiche und Flüsse (wasser) quert er wie vorher. */
const ANLEGER=1.1,LAND_MIN=1.2,STEG_WEIT=5;
function istMeer2(){const K=aktuelleKarte();return K.merkmale==='meer'&&K.flut>=2}
function imOffenenMeer(x,y){return gelaende(x,y).art==='meer'}
/* Nächster Punkt an Land (Mitte einer Kachel im Gebiet, in Kacheln im Gebiet) zu (tx, ty), höchstens weit Kacheln entfernt, oder null */
function naechstesLand(g,tx,ty,gesperrt,weit){
  const x0=g.gx*KB,y0=g.gy*KH;let best=null,bd=weit;
  for(let y=0;y<KH;y++)for(let x=0;x<KB;x++){if(gesperrt(x,y))continue;
    const s=artenIn(x0+x,y0+y);if(s.has('meer')||s.has('wasser'))continue;
    const d=Math.hypot(x+.5-tx,y+.5-ty);if(d<bd){bd=d;best=[x+.5,y+.5]}}
  return best;
}
/* Das nächste Ufer seitlich von einem Haus im Wasser: waagerecht oder leicht schräg, höchstens STEG_WEIT Kacheln. Ein kurzes Stück
   über den Strand hinaus, damit der Steg auf festem Boden endet. */
const STEG_HOEHE=.6,NEIGUNG=[0,.25,-.25,.5,-.5,.8];
function ufer([ax,ay]){
  let best=null,bw=Infinity;
  for(const m of NEIGUNG)for(const s of [-1,1])for(let d=.8;d<=STEG_WEIT;d+=.2){
    const l=Math.hypot(d,m*d),x=ax+s*d,y=ay+m*d;
    if(l>STEG_WEIT||imOffenenMeer(x,y))continue;
    const e=[ax+s*(d+.3),ay+m*(d+.3)],wert=l+Math.abs(m)*2;
    if(!imOffenenMeer(...e)&&wert<bw){bw=wert;best=e}
    break}
  return best;
}
export function landTeile(linie){
  if(!istMeer2()||linie.length<2)return [linie];
  const nass=linie.map(([x,y])=>imOffenenMeer(x,y));
  if(!nass.some(Boolean))return [linie];
  const laenge=(a,b)=>{let l=0;for(let i=a+1;i<=b;i++)l+=Math.hypot(linie[i][0]-linie[i-1][0],linie[i][1]-linie[i-1][1]);return l};
  const teile=[];
  for(let i=0;i<linie.length;){if(nass[i]){i++;continue}
    let j=i;while(j+1<linie.length&&!nass[j+1])j++;
    if(laenge(i,j)>=LAND_MIN){let a=i,b=j;
      /* Anleger: ein Stück ins Meer hinaus, an beiden Enden, die ans Meer stoßen */
      if(a>0)for(let l=0;a>0&&l<ANLEGER;a--)l+=Math.hypot(linie[a][0]-linie[a-1][0],linie[a][1]-linie[a-1][1]);
      if(b<linie.length-1)for(let l=0;b<linie.length-1&&l<ANLEGER;b++)l+=Math.hypot(linie[b+1][0]-linie[b][0],linie[b+1][1]-linie[b][1]);
      teile.push(linie.slice(a,b+1))}
    i=j+1}
  return teile;
}

/* Was davon gezeichnet wird: nur bis kurz vor das Wasser, ohne Steg. Vor dem Ende liegt ein Ruderboot (bootStellen), damit klar ist,
   wie es weitergeht (Nutzer, 2026-12-22: "komisch mit den Stegen die ins nichts gehen"). landTeile oben bleibt länger: es hält den Platz
   des Boots frei. */
function kueste(linie){
  const p=[];for(let i=1;i<linie.length;i++){const [ax,ay]=linie[i-1],[bx,by]=linie[i],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/.1));
    for(let k=0;k<n;k++)p.push([ax+(bx-ax)*k/n,ay+(by-ay)*k/n])}
  p.push(linie.at(-1));const nass=p.map(([x,y])=>imOffenenMeer(x,y)),stuecke=[];
  for(let i=0;i<p.length;){if(nass[i]){i++;continue}let j=i;while(j+1<p.length&&!nass[j+1])j++;if(j-i>=LAND_MIN*10)stuecke.push([i,j]);i=j+1}
  return {p,stuecke};
}
export function wegTeile(linie){
  if(!istMeer2()||linie.length<2||!linie.some(([x,y])=>imOffenenMeer(x,y)))return [linie];
  const {p,stuecke}=kueste(linie);
  return stuecke.map(([i,j])=>p.slice(i>0?i+5:i,(j<p.length-1?j-5:j)+1)).filter(t=>t.length>4);
}
/* Wo an einem Weg ein Boot liegt: gut eine halbe Kachel vor der Küste, nur wo ringsum Meer ist. [x, y] in Kacheln der Welt */
export function bootStellen(linie){
  if(!istMeer2()||linie.length<2)return [];
  const {p,stuecke}=kueste(linie),out=[];
  const frei=([x,y])=>[[-.8,0],[.8,0],[0,-.3],[0,.2]].every(([dx,dy])=>imOffenenMeer(x+dx,y+dy));
  for(const [i,j] of stuecke)for(const [ab,s] of [[i,-1],[j,1]])for(let k=5;k<=13;k++){const q=p[ab+k*s];if(!q)break;if(frei(q)){out.push(q);break}}
  return out;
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
  standard:{lichtung:.18,flusslauf:.15,seeufer:.15,huegel:.2,feld:.1,kueste:.1,berge:.17,feuerberg:.1,heide:.12,altwald:.28,canyon:.16},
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
  /* Neue Landschaften (v161): nach dem Boden, auf dem der Baum steht, damit am Rand nichts Falsches wächst */
  if(G.merkmal==='rotsand')return z<.42?'kaktus':z<.7?'duerr':null;
  if(G.merkmal==='oase')return z<.8?'palme':'busch';
  if(G.merkmal==='asche')return z<.3?'tanne':z<.5?'duerr':null;
  if(G.merkmal==='torf')return z<.4?'birke':null;
  if(G.merkmal==='heide')return z<.6?'birke':z<.8?'busch':'tanne';
  if(G.merkmal==='altwald')return z<.1?'tanne':z<.4?'altrot':z<.7?'altorange':'altgold';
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
export function planeGebiet(g,{sichtbar,wege=[],regel3=false,feldNoetig,geschenk=false,orte=null,namen=null}){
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
  return mitBaeumen(regel3?plane3(g,kacheln,frei,wege,feldNoetig,geschenk,orte,namen):plane12(g,kacheln,frei,wege));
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
/* ---------- Paket 25: Bauplatz nach dem Ort ----------
   orte: der Ort jedes Bauplatzes (growth/orte.js), in derselben Reihenfolge wie die Bauwerke (0 bis 2, dazu 3 für das Geschenk).
   Harte Orte suchen ihre eigenen Stellen (Brücke über dem Wasser, Steg an der Kante, Pfahlhaus im flachen Wasser).
   Weiche Orte nehmen die normalen Hausplätze, nur in anderer Reihenfolge: Hütte zuerst oben, Haus zuerst unten im Tal,
   Baumhaus zuerst am Waldrand, Höhle zuerst am Fels. Gibt es für einen harten Ort keinen Platz mehr (das Wachstum hat ihn
   im Gebiet gesehen, aber Wege oder der Rand zum Unerforschten nehmen ihn weg), steht das Bauwerk an einem normalen Platz,
   und die Karte zeichnet es ohne Wasser (Sicherung, sollte nicht vorkommen). Ergebnis: [tx, ty, seite, {ort, v?, quer?, ohneOrt?}] */
const ORT_STELLEN=new Map();
function hartePlaetze(g,kacheln,ort,minRand,wegF=1){
  const x0=g.gx*KB,y0=g.gy*KH,l=[];
  const k=(tx,ty)=>tx>=0&&ty>=0&&tx<KB&&ty<KH?kacheln[ty*KB+tx]:null;
  for(let ty=2;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){
    let ok=true;
    for(let y=-1;y<=0&&ok;y++)for(let x=-1;x<=1&&ok;x++){const q=k(tx+x,ty+y);ok=!!q&&q.rand>minRand&&q.weg>=(ort==='ueber'?1.6:1.05)*wegF}
    if(!ok)continue;
    const X=x0+tx,Y=y0+ty;
    if(ort==='ueber'){const v=brueckeBei(X,Y);if(v!=null){l.push([tx,ty,0,{ort,v}]);continue}
      const q=querBei(X,Y);if(q!=null){const top=Math.floor(ty+.875-q);let frei=true;for(let y=top;y<=ty;y++){const c=k(tx,y);if(!c||c.rand<minRand||c.weg<1.4*wegF)frei=false}
        if(frei)l.push([tx,ty,0,{ort,quer:q}])}
      continue}
    if(passtOrt(ort,X,Y))l.push([tx,ty,0,{ort}]);
  }
  return l;
}
function platzNachOrt(g,kacheln,orte,feldNoetig,kandHaus,kandFeld,kandNot,luecke,r,namen=null){
  const x0=g.gx*KB,y0=g.gy*KH;
  /* Seit v159: wie viel Fels unter Haus, Tür und dem Streifen davor liegt (Zahl der Proben). Fels hinter dem Dach stört nicht. */
  const felsMerk=new Map();
  const felsUnter=b=>{const s=b[0]+','+b[1];let n=felsMerk.get(s);if(n!=null)return n;n=0;
    for(let y=-.65;y<1.45;y+=.19)for(let x=-.7;x<=1.71;x+=.2)if(gelaende(x0+b[0]+x,y0+b[1]+y).art==='fels')n++;
    felsMerk.set(s,n);return n};
  const meidet=i=>namen?.[i]?meidetFels(namen[i]):orte[i]!=='fels'&&orte[i]!=='ueber';
  /* Beste Stelle aus einer Liste: die erste ohne Fels. Nur wenn es keine gibt (streng: dann gar keine), die mit dem wenigsten. */
  /* v166 (Nutzer, 2026-12-28: "Ein Haus direkt am Vulkan??"): kein Haus auf oder dicht an der Lava, und neben dem Kegel bleibt gut eine Kachel
     Luft. Nur die Vulkanwarte darf an den Hang. Ein harter Ort (Badehaus an der Quelle) weicht lieber vom Wasser als auf die Lava. */
  const glutMerk=new Map();
  const glutNah=b=>{const s=b[0]+','+b[1];let n=glutMerk.get(s);if(n)return n;n=[0,0];
    for(let y=-2.4;y<=1.95;y+=.29)for(let x=-1.7;x<=2.7;x+=.29){const m=gelaende(x0+b[0]+x,y0+b[1]+y).merkmal;if(m==='lava')n[0]++;else if(m==='vulkan')n[1]++}
    glutMerk.set(s,n);return n};
  const vulkanHier=aktuelleKarte().lande&&g.art==='feuerberg';
  const kosten=(i,k)=>{const [lava,kegel]=glutNah(k);return lava*50+(meidet(i)?felsUnter(k):0)+(vulkanHier&&namen?.[i]!=='Vulkanwarte'?kegel:0)};
  const suche=(i,liste,passt,streng,not=false)=>{   // not: letzter Ausweg, auch an der Lava
    let best,wert=Infinity;for(const k of liste){if(!passt(k))continue;const n=kosten(i,k);if(!n)return k;
      if(!streng&&n<wert&&(not||!glutNah(k)[0])){best=k;wert=n}}return best};
  const hoehe=b=>gelaende(...fuss(x0+b[0],y0+b[1])).hoehe;
  const naeheZu=(b,pruef)=>{let m=9;for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const tx=b[0]+x,ty=b[1]+y;
    if(pruef(artenIn(x0+tx,y0+ty),tx,ty))m=Math.min(m,Math.hypot(x,y))}return m};
  const waldNah=b=>Math.min(naeheZu(b,s=>s.has('wald')),Math.max(0,kacheln[b[1]*KB+b[0]].rand));
  const felsNah=b=>naeheZu(b,s=>s.has('fels'))+(1-hoehe(b))*2;
  /* Ein Rang je Ort: kleiner ist besser. Dazu etwas Zufall, damit nicht jede Hütte auf demselben Gipfel steht. */
  const RANG={hoehe:b=>-hoehe(b)*40,tal:b=>hoehe(b)*40,wald:b=>waldNah(b),fels:b=>felsNah(b),offen:()=>0};
  const sortiert=(liste,ort)=>{const f=RANG[ort]??RANG.offen;return liste.map(b=>[b,f(b)+b[3]*1.2]).sort((a,c)=>a[1]-c[1]).map(x=>x[0])};
  const hart=new Map();
  const kandFuer=(i,stufe)=>{const ort=orte[i]??'offen';
    if(HART.has(ort)){const key=`${ort}|${stufe}`;if(!hart.has(key)){const l=hartePlaetze(g,kacheln,ort,stufe<2?1:stufe<3?.6:.2,stufe<2?1:stufe<3?.8:.5);
        hart.set(key,l.map(b=>[b,r()]).sort((a,c)=>a[1]-c[1]).map(x=>x[0]))}
      return hart.get(key)}
    const basis=feldNoetig[i]?kandFeld:kandHaus;
    return sortiert(basis,ort).map(b=>[b[0],b[1],b[2],{ort}])};
  /* Reihenfolge: erst die harten Orte (der mit den wenigsten Stellen zuerst), dann die mit Feld, dann die übrigen.
     Die Liste behält die Reihenfolge der Bauwerke, nur die Wahl geht in dieser Folge. */
  const folge=orte.map((o,i)=>i).sort((a,c)=>{const ha=HART.has(orte[a]),hc=HART.has(orte[c]);
    if(ha!==hc)return ha?-1:1;if(ha)return kandFuer(a,3).length-kandFuer(c,3).length||a-c;return (feldNoetig[c]?1:0)-(feldNoetig[a]?1:0)||a-c});
  let bauplaetze=[],fehlt=[];
  /* Zwei Durchgänge: erst streng ohne Fels unter Häusern, auch mit weniger Abstand, dann mit so wenig Fels wie möglich */
  const STUFEN=[[7,1],[6,1],[5,1],[4,1],[3.2,1],[3,0],[2,-1]].map((x,i)=>[i<3?1:i<5?2:3,x]);
  for(const [streng,stufe,[abstand,frei2]] of [...STUFEN.slice(0,6).map(x=>[true,...x]),...STUFEN.map(x=>[false,...x])]){bauplaetze=[];fehlt=[];
    const gewaehlt=()=>bauplaetze.filter(Boolean);
    for(const i of folge){const passt=k=>gewaehlt().every(b=>Math.hypot(k[0]-b[0],k[1]-b[1])>=abstand&&luecke(k,b)>=frei2);
      let wahl=suche(i,kandFuer(i,stufe),passt,streng);
      if(!wahl&&frei2<1&&!HART.has(orte[i]))wahl=suche(i,kandNot,passt,streng)?.slice(0,3).concat([{ort:orte[i]}]);
      if(wahl)bauplaetze[i]=wahl;else fehlt.push(i)}
    if(!fehlt.length&&bauplaetze.every((b,i)=>!feldNoetig[i]||b[2]))break}
  /* Was keinen Platz nach seinem Ort fand. Ein harter Ort sucht noch einmal, dicht am Weg (ein Steg darf neben dem Pfad stehen).
     Ist auch dort alles belegt, weicht ein Bauwerk mit weichem Ort: es sucht danach einen anderen Platz, wie vor Paket 25. */
  const stoert=(k,b)=>Math.hypot(k[0]-b[0],k[1]-b[1])<2||luecke(k,b)<-1;
  const passt=k=>bauplaetze.every(b=>!b||!stoert(k,b));
  const weich=[];
  if(fehlt.some(i=>HART.has(orte[i]))){
    /* Alle harten Orte noch einmal zusammen, in jeder Reihenfolge, bis alle einen Platz haben (höchstens vier, also wenige Versuche) */
    const hartI=orte.map((o,i)=>i).filter(i=>HART.has(orte[i]));
    const stellen=new Map(hartI.map(i=>[i,[...kandFuer(i,3),...hartePlaetze(g,kacheln,orte[i],.2,.25),...hartePlaetze(g,kacheln,orte[i],.2,0)]]));
    const reihen=l=>l.length<2?[l]:l.flatMap((x,j)=>reihen([...l.slice(0,j),...l.slice(j+1)]).map(r=>[x,...r]));
    let beste=null;
    for(const reihe of reihen(hartI)){const da=new Map();
      for(const i of reihe){const k=suche(i,stellen.get(i),k=>[...da.values()].every(b=>!stoert(k,b)));if(k)da.set(i,k)}
      if(!beste||da.size>beste.size)beste=da;if(da.size===hartI.length)break}
    for(const i of hartI)bauplaetze[i]=beste.get(i);
    /* Weiche Orte, die jetzt im Weg stehen, suchen neu */
    for(let j=0;j<orte.length;j++){if(HART.has(orte[j])||!bauplaetze[j])continue;
      if(hartI.some(i=>bauplaetze[i]&&stoert(bauplaetze[i],bauplaetze[j]))){bauplaetze[j]=undefined;weich.push(j)}}
    for(const i of hartI)if(!bauplaetze[i])weich.push(i);   // sehr selten: Wege nehmen alle Stellen, dann wie vor Paket 25
  }
  for(const i of [...fehlt.filter(i=>!HART.has(orte[i])&&!bauplaetze[i]),...weich]){
    const wahl=(feldNoetig[i]?suche(i,kandFeld,passt):null)??suche(i,kandHaus,passt)??suche(i,kandNot,passt)??suche(i,kandHaus,passt,false,true)??suche(i,kandNot,passt,false,true);
    const ex=HART.has(orte[i])?{ort:orte[i],ohneOrt:true}:{ort:orte[i]};
    bauplaetze[i]=wahl?[wahl[0],wahl[1],wahl[2],ex]:[[5,6,0],[8,10,0],[12,5,0],[10,8,0]][i].concat([ex])}
  return bauplaetze;
}
/* Paket 26: Plätze für das Drumherum je Bauplatz (gleiche Reihenfolge), null ohne Gruppe.
   spalten: [[tx, ty]] Fußkachel einer freien Spalte (die Kachel darüber gehört dazu), erst die Seite mit mehr Luft.
   aussen: [[tx, ty], [tx, ty + 1]] Streifen außen am Feld. wasser: [tx, ty] Wasser nah am Haus. Kacheln im Gebiet. */
function planeHof(kacheln,bauplaetze,namen,kasten,feldGeht){
  const k=(tx,ty)=>tx>=0&&ty>=0&&tx<KB&&ty<KH?kacheln[ty*KB+tx]:null;
  const belegt=new Set();
  const inKasten=(tx,ty)=>bauplaetze.some(b=>{if(!b)return false;const [a0,a1,a2,a3]=kasten(b);return tx>=a0&&tx<a2&&ty>=a1&&ty<a3});
  /* Freies Land auf der Kachel selbst, etwas Abstand zum Weg. Wald, Wasser oder Fels daneben stören nicht (sonst bliebe kaum ein Hof). */
  const land=(tx,ty)=>{const q=k(tx,ty);return !!q&&q.rand>.3&&q.weg>=.9&&(FREI_ART.has(q.art)||q.art==='ufer')};
  const geht=(tx,ty)=>land(tx,ty)&&!belegt.has(tx+','+ty)&&!inKasten(tx,ty);
  return bauplaetze.map((bp,i)=>{
    const name=namen?.[i];if(!bp||!name||!gruppeVon(name))return null;
    const [tx,ty,sd,ex]=bp;if(ex&&(ex.quer!=null||ex.v!=null))return null;   // Brücken haben keinen Hof
    const bedarf=brauchtPlatz(name),h={spalten:[],aussen:null,wasser:null};
    const seiten=sd?[-sd]:[-1,1].sort((a,b)=>luft(b)-luft(a)||a-b);
    function luft(s){let n=0;for(let d=2;d<=4;d++)if(land(tx+s*d,ty)&&land(tx+s*d,ty-1))n++;else break;return n}
    /* Erst direkt neben dem Haus (zwei Kacheln von der Mitte), dann eine Kachel weiter draußen */
    for(const d of [2,3])for(const s of seiten){if(h.spalten.length>=bedarf.spalten)break;const x=tx+s*d;
      if(d===3&&!h.spalten.some(([x2])=>x2===tx+s*2))continue;   // weiter draußen nur, wo die Spalte davor schon zum Hof gehört
      if(geht(x,ty)&&geht(x,ty-1)){h.spalten.push([x,ty]);belegt.add(x+','+ty);belegt.add(x+','+(ty-1))}}
    /* Zur Not schräg vor der Hausecke (eine Kachel tiefer), solange die Tür frei bleibt */
    for(const s of seiten){if(h.spalten.length>=bedarf.spalten)break;const x=tx+s*2;
      if(h.spalten.some(([x2])=>x2===x))continue;
      if(geht(x,ty+1)&&geht(x,ty)){h.spalten.push([x,ty+1]);belegt.add(x+','+(ty+1));belegt.add(x+','+ty)}}
    if(bedarf.aussen&&sd){const x=sd>0?tx+5:tx-5;if(geht(x,ty)&&geht(x,ty-1)){h.aussen=[[x,ty-1],[x,ty]];belegt.add(x+','+ty);belegt.add(x+','+(ty-1))}}
    if(bedarf.wasser){let best=null;
      for(let dy=0;dy<=2;dy++)for(let dx=-3;dx<=3;dx++){const q=k(tx+dx,ty+dy);if(!q||q.art!=='wasser')continue;
        if(Math.abs(dx)<=1&&dy===0)continue;   // nicht unter dem Steg selbst
        const d=Math.abs(dx)+dy*1.5;if(!best||d<best[2])best=[tx+dx,ty+dy,d]}
      if(best)h.wasser=[best[0],best[1]]}
    return h})}
export function feldVon(bp){const [tx,ty,seite]=bp;return {x0:seite>0?tx+2:tx-4,y0:ty-1,b:3,h:2}}
function plane3(g,kacheln,frei,wege,feldNoetig=[false,false,false],geschenk=false,orte=null,namen=null){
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
  if(orte)bauplaetze=platzNachOrt(g,kacheln,orte,feldNoetig,kandHaus,kandFeld,kandNot,luecke,r,namen);
  else{
    /* Erst mit viel Abstand, dann enger. Zuletzt dürfen Häuser aneinanderstoßen (enge Gebiete in Bergen und an der Küste). */
    for(const [abstand,frei2] of [[7,1],[6,1],[5,1],[4,1],[3.2,1],[3,0],[2,-1]]){bauplaetze=[];
      for(let i=0;i<3;i++){const passt=k=>bauplaetze.every(b=>Math.hypot(k[0]-b[0],k[1]-b[1])>=abstand&&luecke(k,b)>=frei2);
        const wahl=(feldNoetig[i]?kandFeld.find(passt):null)??kandHaus.find(passt)??(frei2<1?kandNot.find(passt):null);
        if(wahl)bauplaetze.push(wahl.slice(0,3));else break}
      if(bauplaetze.length===3&&bauplaetze.every((b,i)=>!feldNoetig[i]||b[2]))break}
    while(bauplaetze.length<3)bauplaetze.push([[5,6,0],[8,10,0],[12,5,0]][bauplaetze.length]);
    /* Seit Paket 22: Das Geschenk aus dem Onboarding bekommt einen vierten Bauplatz (Nummer 3), erst nach den drei anderen gewählt.
       So stehen die drei Bauwerke genau dort, wo sie ohne Geschenk stünden. Es braucht kein Feld. */
    if(geschenk&&!orte){let wahl=null;
      for(const [abstand,frei2] of [[6,1],[5,1],[4,1],[3.2,1],[3,0],[2,-1]]){
        const passt=k=>bauplaetze.every(b=>Math.hypot(k[0]-b[0],k[1]-b[1])>=abstand&&luecke(k,b)>=frei2);
        wahl=kandHaus.find(passt)??(frei2<1?kandNot.find(passt):null);if(wahl)break}
      bauplaetze.push(wahl?[wahl[0],wahl[1],0]:[10,8,0])}
  }
  /* Paket 26: Drumherum. Neben Häusern mit einer Gruppe (growth/drumherum.js) bleiben Spalten frei, beim Hof ein Streifen außen am Feld,
     beim Ufer eine Kachel Wasser. Gewählt nur nach dem Gelände, nie nach dem Fortschritt: so muss später nichts weichen. */
  const hof=planeHof(kacheln,bauplaetze,namen,kasten,feldGeht);
  const imHof=(tx,ty)=>hof.some(h=>h&&(h.spalten.some(([x,y])=>x===tx&&(ty===y||ty===y-1))||(h.aussen&&h.aussen.some(([x,y])=>x===tx&&y===ty))));
  const unterHaus=(tx,ty)=>imHof(tx,ty)||bauplaetze.some(b=>{const [x,y,sd]=b;if(Math.abs(x-tx)<=1.5&&ty>=y-2&&ty<=y)return true;
    if(!sd)return false;const f=feldVon(b);return tx>=f.x0-.5&&tx<f.x0+f.b+.5&&ty>=f.y0-1&&ty<f.y0+f.h});

  /* Wegenetz: von jeder Tür ein Trampelpfad zum nächsten Punkt, der schon zum Netz gehört.
     Am Anfang gehört dazu die Mitte des Gebiets (dort beginnen die Wege in die Nachbargebiete) und diese Wege selbst. */
  const meer2=istMeer2();
  let [mx,my]=mitte(g);
  /* Seit Paket 37: Im Meer (Meer 2) liegt die Mitte manchmal im Wasser. Dann beginnt das Netz am Land, das ihr am nächsten liegt. */
  if(meer2&&imOffenenMeer(mx+.5,my+.5)){const l=naechstesLand(g,mx-x0+.5,my-y0+.5,()=>false,KB);if(l)[mx,my]=[x0+l[0],y0+l[1]]}
  const ziel=new Set([`${mx-x0},${my-y0}`]);
  for(const p of wege)for(let i=1;i<p.length;i++){const [ax,ay]=p[i-1],[bx,by]=p[i],n=Math.ceil(Math.hypot(bx-ax,by-ay)*3);
    for(let k=0;k<=n;k++){const tx=Math.floor(ax+(bx-ax)*k/n)-x0,ty=Math.floor(ay+(by-ay)*k/n)-y0;if(tx>=0&&ty>=0&&tx<KB&&ty<KH)ziel.add(`${tx},${ty}`)}}
  const netz=[],netz2=[];
  const kostenNetz=(tx,ty)=>unterHaus(tx,ty)?Infinity:kosten(x0+tx,y0+ty)+(kacheln[ty*KB+tx].rand<1?20:0);
  const zumNetz=(start,anfang)=>{const st=[Math.max(0,Math.min(KB-1,start[0])),Math.max(0,Math.min(KH-1,start[1]))],linie=sucheImGebiet(g,st,ziel,kostenNetz);
    if(anfang)linie[0]=anfang;
    /* Paket 37: das Ende trifft den Weg, an den es anschließt, genau (die Wege liegen nicht mehr auf der Mitte der Kacheln) */
    if(meer2&&linie.length>1){const [ex,ey]=linie.at(-1);let best=null,bd=1.1;
      for(const l of [...wege,...netz,...netz2])if(l)for(const [x,y] of l){const d=Math.hypot(x-ex,y-ey);if(d<bd){bd=d;best=[x,y]}}
      if(best)linie.push(best)}
    for(const [x,y] of linie)ziel.add(`${Math.floor(x)-x0},${Math.floor(y)-y0}`);return linie};
  for(const bp of bauplaetze){const ex=bp[3];
    /* Paket 25: Eine Brücke hat zwei Enden, beide bekommen einen Weg zum Netz. Er beginnt am Widerlager, nicht an einer Tür. */
    if(ex?.quer!=null){const [fx,fy]=fuss(x0+bp[0],y0+bp[1]);
      netz.push(zumNetz([bp[0],Math.min(KH-1,bp[1]+1)],[fx,fy]));
      netz2[netz.length-1]=zumNetz([bp[0],Math.floor(bp[1]+.875-ex.quer-.6)],[fx,fy-ex.quer])}
    else if(ex?.v!=null){const cx=x0+bp[0]+.5+ex.v,y=y0+bp[1]-.28;
      netz.push(zumNetz([Math.floor(cx-1.9)-x0,bp[1]],[cx-1.3,y]));
      netz2[netz.length-1]=zumNetz([Math.floor(cx+1.9)-x0,bp[1]],[cx+1.3,y])}
    else{
      const vorher=new Set(ziel),tuerNass=meer2&&imOffenenMeer(x0+bp[0]+.5,y0+bp[1]+1.5);
      const linie=tuerNass?null:zumNetz([bp[0],Math.min(KH-1,bp[1]+1)]);
      if(!meer2||(linie&&!linie.some(([x,y])=>imOffenenMeer(x,y)))){netz.push(linie);continue}
      /* Ein Haus am oder im Wasser (Pfahlhaus, Boot, Floß) bekommt einen geraden Steg seitlich auf Höhe der Plattform ans Ufer, von
         dort den Pfad zum Netz. Vorher begann der Steg unter der Tür und lief von dort wieder hoch zum Strand, er sah aus wie ein U
         (Screenshot vom iPhone, 2026-12-22). Er beginnt unter dem Haus, dort deckt ihn das Bild ab. Liegt seitlich kein Ufer nah
         (draußen auf See), bekommt das Haus keinen Weg. */
      ziel.clear();for(const z of vorher)ziel.add(z);   // der verworfene Weg gehört nicht zum Netz
      const von=[x0+bp[0]+.5,y0+bp[1]+STEG_HOEHE],land=ufer(von);
      if(!land){netz.push(null);continue}
      const [lx,ly]=[Math.floor(land[0])-x0,Math.floor(land[1])-y0];
      let rest=[];
      if(!ziel.has(`${lx},${ly}`)){const davor=new Set(ziel),weiter=zumNetz([lx,ly]);
        if(!weiter.some(([x,y])=>imOffenenMeer(x,y)))rest=weiter.slice(1);
        else{ziel.clear();for(const z of davor)ziel.add(z)}}     // über Land nicht erreichbar: der Steg endet am Strand
      const n=Math.max(1,Math.ceil(Math.hypot(land[0]-von[0],land[1]-von[1])/.5)),steg=[];
      for(let k=0;k<=n;k++)steg.push([von[0]+(land[0]-von[0])*k/n,von[1]+(land[1]-von[1])*k/n]);
      for(const [x,y] of steg)ziel.add(`${Math.floor(x)-x0},${Math.floor(y)-y0}`);
      netz.push([...steg,...rest])}
  }
  /* Abstand zum Weg jetzt mit dem Netz (auch Teile, die noch nicht gebaut sind: so muss später nichts weichen) */
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){const k=kacheln[ty*KB+tx];
    for(const p of [...netz,...netz2].filter(Boolean))k.weg=Math.min(k.weg,abstandZuLinie(x0+tx+.5,y0+ty+.5,p))}
  /* Paket 26: Wo ein geglätteter Weg doch über eine Kachel des Hofs läuft, bleibt sie leer (hängt nur am Plan, nie am Fortschritt) */
  const wegFrei=(tx,ty)=>kacheln[ty*KB+tx].weg>=.5;
  for(const h of hof){if(!h)continue;
    h.spalten=h.spalten.filter(([x,y])=>wegFrei(x,y)&&wegFrei(x,y-1));
    if(h.aussen&&!h.aussen.every(([x,y])=>wegFrei(x,y)))h.aussen=null}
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
  /* Seit Paket 29: Im Meer ab Regel 4 (Meer 2) gibt es Gebiete ganz aus Wasser. Kleine Dinge stehen dort auf dem Wasser:
     Korallen und Tang wachsen darin, Funde treiben. Diese Plätze kommen nach den Plätzen an Land, mit Abstand zueinander. */
  {const K2=aktuelleKarte();if(K2.merkmale==='meer'&&K2.flut>=2){const r3=mulberry32(fnv1a(`see|${g.gx}|${g.gy}`)),l=[],f=[];
    for(let ty=1;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){const k=kacheln[ty*KB+tx];
      if(k.rand<1||k.weg<ABSTAND_KLEIN||unterHaus(tx,ty)||unterHaus(tx,ty+1)||k.arten.size!==1||!k.arten.has('meer'))continue;l.push([tx,ty,r3()])}
    l.sort((a,c)=>a[2]-c[2]);
    for(const ab of [2.4,1.6,0])for(const e of l){if(f.includes(e))continue;if(f.every(q=>Math.hypot(q[0]-e[0],q[1]-e[1])>=ab)&&plaetze.every(q=>Math.hypot(q.tx-e[0],q.ty-e[1])>=1))f.push(e)}
    for(const [tx,ty] of f)plaetze.push({tx,ty,...kacheln[ty*KB+tx],wasser:true,imMeer:true})}}
  if(plaetze.length<6){const r2=mulberry32(fnv1a(`reserve3|${g.gx}|${g.gy}`)),l=[];
    for(let ty=1;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){const k=kacheln[ty*KB+tx];
      if(k.frei||k.weg<ABSTAND_KLEIN||unterHaus(tx,ty)||k.rand<1.5||k.arten.has('wasser')||k.arten.has('meer')||k.arten.has('wald'))continue;l.push([tx,ty,r2()])}
    l.sort((a,b)=>a[2]-b[2]);for(const [tx,ty] of l)plaetze.push({tx,ty,...kacheln[ty*KB+tx],reserve:true})}
  return {g,kacheln,bauplaetze,plaetze,wege:[...wege,...netz,...netz2].filter(Boolean),netz,netz2,unterHaus,frei,regel3:true,hof};
}

/* Kürzester Weg in einem Gebiet von start (Kachel im Gebiet) zur nächsten Kachel aus ziele ("tx,ty").
   kostenBei(tx, ty): Kosten einer Kachel, Infinity heißt gesperrt (nur der Start darf gesperrt sein). Ergebnis: Linie in Kacheln der Welt. */
function sucheImGebiet(g,start,ziele,kostenBei){
  const x0=g.gx*KB,y0=g.gy*KH,ohneFels=(tx,ty)=>kostenBei(tx,ty)+felsSperre(x0+tx,y0+ty);
  const mit=sucheImGebietMit(g,start,ziele,kostenBei),ohne=sucheImGebietMit(g,start,ziele,ohneFels);
  const [pfad,preis]=ohne&&(!mit||umweg(lang(ohne),lang(mit)))?[ohne,ohneFels]:[mit,kostenBei];
  if(!pfad){const [zx,zy]=[...ziele][0].split(',').map(Number);return [[x0+start[0]+.5,y0+start[1]+.5],[x0+zx+.5,y0+zy+.5]]}
  /* An der Tür beginnt der Pfad ein Stück höher, damit er am Haus ankommt */
  pfad[0]=[pfad[0][0],pfad[0][1]-.35];
  return pfad.length<3?pfad:schwung(schlaengle(glaette(pfad)),(tx,ty)=>tx<x0||ty<y0||tx>=x0+KB||ty>=y0+KH?Infinity:preis(tx-x0,ty-y0));
}
function sucheImGebietMit(g,[sx,sy],ziele,kostenBei){
  const x0=g.gx*KB,y0=g.gy*KH,N=KB*KH,K=new Float64Array(N);
  const S=new Int8Array(N);
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){K[ty*KB+tx]=kostenBei(tx,ty);S[ty*KB+tx]=stufen(x0+tx,y0+ty,artenIn(x0+tx,y0+ty)).mitte}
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
      const nd=m+(K[i]+K[j])/2*(dx&&dy?Math.SQRT2:1)+Math.abs(S[i]-S[j])*STUFE_KOSTEN;if(nd<dist[j]){dist[j]=nd;vor[j]=i}}}
  if(z<0)return null;
  const pfad=[];for(let i=z;i!==-1;i=vor[i])pfad.push([x0+i%KB+.5,y0+((i/KB)|0)+.5]);
  return pfad.reverse();
}

/* ---------- Dinge auf die Plätze stellen ---------- */
const passt=(p,vorliebe)=>!vorliebe||vorliebe==='offen'||!!p[vorliebe];
/* dinge: [{id, art, name, platz}] in fester Reihenfolge (die früheren zuerst). Ergebnis: Map id -> {x, y} in Pixeln im Gebiet.
   Bauwerke: auf ihren Bauplatz. Kleine Dinge: der erste freie Platz, der zur Vorliebe passt und den nötigen Abstand hat.
   Sind alle Plätze belegt, rückt das Ding als kleine Gruppe neben ein früheres, aber nie näher an den Weg. */
export function stelleDinge(plan,dinge,nummer){
  const lage=new Map(),belegt=new Set(),bauplatz=plan.bauplaetze;
  const px=p=>[(p.tx+.5)*KACHEL,(p.ty+.5)*KACHEL];
  const klein=[];let stellen=null,notfall=0;
  for(const d of dinge){
    if(d.platz==='bauwerk'){const bp=bauplatz[nummer(d.id)%4]??bauplatz[0],[tx,ty]=bp;lage.set(d.id,{x:(tx+.5+(bp[3]?.v??0))*KACHEL,y:(ty+1)*KACHEL-4,ort:bp[3]??null});continue}
    const tier=d.art==='tier',v=VORLIEBE[d.name],min=tier?ABSTAND_TIER:ABSTAND_KLEIN;
    /* Seit Paket 29: Plätze draußen im Meer nur für das, was ins Wasser gehört. Möwen, Krebse und Muschelhäuser bleiben an Land. */
    const insMeer=v==='wasser'||WASSERTIER.has(d.name);
    const offen=plan.plaetze.filter((p,i)=>!belegt.has(i)&&p.weg>=min&&(insMeer||!p.imMeer));
    /* Wer keine Vorliebe hat, lässt die Plätze am Wasser frei: davon gibt es wenige */
    let wahl=v?offen.find(p=>passt(p,v)&&!p.reserve)??offen.find(p=>!p.reserve)??offen[0]:offen.find(p=>!p.wasser&&!p.reserve)??offen.find(p=>!p.reserve)??offen[0];
    if(wahl){belegt.add(plan.plaetze.indexOf(wahl));const [x,y]=px(wahl);lage.set(d.id,{x,y,platz:wahl,...(wahl.imMeer?{imMeer:true}:{})});klein.push(d.id);stellen?.dazu({x,y});continue}
    /* Alle Plätze belegt (seit Paket 34 wachsen in einem Gebiet viel mehr kleine Dinge): das Ding kommt an die Stelle im Gebiet,
       die am weitesten von allem entfernt ist, was schon steht. Stellen gibt es auf halben Kacheln, auch auf Kacheln, die für
       einen eigenen Platz zu knapp waren. Was früher stand, bleibt, wo es war, darum rückt nichts, wenn später etwas dazukommt.
       Vorher landeten die übrigen Dinge als Haufen auf zwei, drei Stellen (Foto vom iPhone, 2026-12-19). */
    let gesetzt=null;
    stellen??=freieStellen(plan,lage);
    const s=stellen.liste.filter(q=>q.weg>=min&&(insMeer||!q.meer)).reduce((a,q)=>!a||q.luft>a.luft?q:a,null);
    if(s&&s.luft>=12){gesetzt={x:s.x,y:s.y,...(s.meer?{imMeer:true}:{})}}
    /* Notfalls ein Platz mit kleinerem Abstand (nur in sehr vollen, engen Gebieten) */
    if(!gesetzt){const p=plan.plaetze.filter((p,j)=>!belegt.has(j)&&(insMeer||!p.imMeer)).sort((a,b)=>b.weg-a.weg)[0];
      if(p){belegt.add(plan.plaetze.indexOf(p));const [x,y]=px(p);gesetzt={x,y,platz:p}}}
    /* Seit Paket 29: Ist auch die freieste Stelle schon besetzt (kleine Insel, viele Dinge), legt sich die Spirale um diese Stelle,
       statt alles genau auf einen Punkt zu stellen */
    if(!gesetzt&&s&&s.luft>=6)gesetzt={x:s.x,y:s.y,...(s.meer?{imMeer:true}:{})};
    if(!gesetzt){const p=plan.plaetze.slice().sort((a,b)=>b.weg-a.weg)[0],basis=s&&s.weg>=min+1?{x:s.x,y:s.y}:p?{x:(p.tx+.5)*KACHEL,y:(p.ty+.5)*KACHEL}:{x:KB*KACHEL/2,y:KH*KACHEL/2};
      /* Allerletzter Ausweg: in einer Spirale um den Platz, nie genau aufeinander */
      const n=++notfall,w=n*2.4,r=8+5*Math.sqrt(n);gesetzt={x:Math.round(basis.x+Math.cos(w)*r),y:Math.round(basis.y+Math.sin(w)*r*.6)}}
    stellen.dazu(gesetzt);
    lage.set(d.id,gesetzt);klein.push(d.id);
  }
  return lage;
}
/* Stellen für kleine Dinge, wenn alle Plätze belegt sind: halbe Kacheln auf freiem Boden, nicht unter Häusern, nicht im Hof,
   nicht auf Feld, Wasser oder Wald, mit Abstand zum Weg (weg, in Kacheln) und zum Rand des Gebiets.
   luft: Abstand in Pixeln zum nächsten Ding, das schon steht (Bauwerke zählen mit). dazu(p) rechnet luft nach, wenn etwas dazukommt. */
function freieStellen(plan,lage){
  const {kacheln,unterHaus,hof}=plan,imHof=(tx,ty)=>(hof??[]).some(h=>h&&(h.spalten.some(([x,y])=>x===tx&&(ty===y||ty===y-1))||(h.aussen&&h.aussen.some(([x,y])=>x===tx&&y===ty))));
  const liste=[];
  /* Seit Paket 29: Im Meer 2 sind die Inseln klein. Dort zählen auch Strand und Fels am Wasser, wenn die Stelle selbst Land ist,
     und Stellen draußen im Meer, die nur nehmen darf, was ins Wasser gehört (meer). */
  const K2=aktuelleKarte(),flut=K2.merkmale==='meer'&&K2.flut>=2,X0=plan.g.gx*KB,Y0=plan.g.gy*KH;
  for(let ty=1;ty<KH-1;ty++)for(let tx=1;tx<KB-1;tx++){const k=kacheln[ty*KB+tx];
    if(unterHaus(tx,ty)||unterHaus(tx,ty+1)||imHof(tx,ty))continue;
    const punkte=[[.25,.3],[.75,.3],[.25,.8],[.75,.8]];
    if(flut){if(k.arten.has('feld')||k.arten.has('wald'))continue;
      for(const [a,b] of punkte){const art=gelaende(X0+tx+a,Y0+ty+b).art,meer=k.arten.size===1&&k.arten.has('meer');
        if(!meer&&!FREI_ART.has(art)&&art!=='fels')continue;
        const x=(tx+a)*KACHEL,y=(ty+b)*KACHEL,w=wegAbstandPx(plan,x,y);if(w>=ABSTAND_KLEIN)liste.push({x,y,weg:w,luft:Infinity,meer})}
      continue}
    if(!FREI_ART.has(k.art)||k.rand<.8)continue;
    if(k.arten.has('feld')||k.arten.has('wasser')||k.arten.has('meer')||k.arten.has('wald'))continue;
    for(const [a,b] of punkte){const x=(tx+a)*KACHEL,y=(ty+b)*KACHEL;
      const w=wegAbstandPx(plan,x,y);if(w>=ABSTAND_KLEIN)liste.push({x,y,weg:w,luft:Infinity})}}
  const dazu=p=>{for(const q of liste){const d=Math.hypot(q.x-p.x,(q.y-p.y)*1.4);if(d<q.luft)q.luft=d}};
  for(const p of lage.values())dazu(p);
  return {liste,dazu};
}
/* Abstand eines Pixels im Gebiet zur nächsten Wegmitte, in Kacheln */
export function wegAbstandPx(plan,x,y){
  const X=plan.g.gx*KB+x/KACHEL,Y=plan.g.gy*KH+y/KACHEL;let m=Infinity;
  for(const p of plan.wege)m=Math.min(m,abstandZuLinie(X,Y,p));return m;
}

/* Revier und Bewegung der Tiere stehen seit Paket 16c in bewegung.js: über die ganze offene Karte statt um den eigenen Platz. */
