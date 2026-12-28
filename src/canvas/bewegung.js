/* Bewegung der Tiere (Paket 16c): Böden in klaren Klassen, jedes Tier mit Eigenschaften, Wege über die ganze offene Karte.

   - Raster: jede Kachel (32 Kartenpixel) der offenen Gebiete und des sichtbaren Meeres bekommt eine Bodenklasse (BODEN).
     Häuser und alles hinter dem Gebietsrand sind gesperrt, nur das offene Meer liegt auch dort frei.
   - Art des Tiers (ARTEN): worüber es geht oder schwimmt (geht), wo es rastet (rast), wo es am liebsten ist (mag),
     wie weit es sich von zu Hause entfernt. Dazu, wann es schläft (tag, nacht oder immer wach).
   - Zuhause: die Kachel am Unterschlupf (oder die nächste, auf der das Tier rasten kann). Nachts (tagaktiv) oder am Tag
     (nachtaktiv) ist es dort und nicht zu sehen.
   - Ablauf: die Zeit ist in Abschnitte geteilt (ABSCHNITT Sekunden, pro Tier versetzt). Jeder Abschnitt hat einen Ort,
     fest aus Uhr und Tier gerechnet: meist in der Nähe des Zuhauses, manchmal weiter weg, selten quer über die Karte.
     Im Abschnitt rastet das Tier erst an seinem Ort und geht dann auf einem gesuchten Weg zum Ort des nächsten Abschnitts.
     Darum steht es nach dem Neuladen an derselben Stelle.
   Alles hier ist ohne DOM, damit es sich in Node prüfen lässt. */
import {gelaende,aktuelleKarte,KB,KH} from '../growth/weltkarte.js';
import {hash} from './rauschen.js';
import {sonnenstand} from './sonne.js';
import {VORLIEBE,SCHWIMMT,WASSERTIER,wasserPlatz} from './plaetze.js';
import {ABLEITUNG} from '../sprites/fantasyliste.js';

const KACHEL=32;
export const BODEN={WIESE:1,WALDRAND:2,FELD:3,WEG:4,SAND:5,UFER:6,FELS:7,SCHNEE:8,FLACH:9,MEER:10,HUEGEL:11,BRUECKE:12};
const {WIESE,WALDRAND,FELD,WEG,SAND,UFER,FELS,SCHNEE,FLACH,MEER,HUEGEL,BRUECKE}=BODEN;
const NASS=new Set(['wasser','meer']),HEISS=new Set(['vulkan','lava','quelle']);

/* ---------- Bodenklasse einer Kachel ---------- */
/* Die Mitte der Kachel (drei mal drei Proben) entscheidet über Wasser, so passen auch schmale Bäche */
function nassMitte(X,Y){let meer=0;for(const a of [.25,.5,.75])for(const b of [.3,.5,.7]){const art=gelaende(X+a,Y+b).art;if(!NASS.has(art))return 0;if(art==='meer')meer++}return meer>4?MEER:FLACH}
/* k: Kachel aus dem Plan des Gebiets (oder null beim sichtbaren Meer), gesperrt: Haus oder hinter dem Rand */
export function bodenKlasse(X,Y,k,gesperrt){
  /* v161: Vulkankegel, Lava und die heißen Quellen betritt niemand */
  if(aktuelleKarte().lande&&HEISS.has(gelaende(X+.5,Y+.5).merkmal)&&!(k&&k.weg<.6))return 0;
  const n=nassMitte(X,Y);
  if(n){if(k&&k.weg<.6)return BRUECKE;return n}
  if(gesperrt)return 0;
  if(k&&k.weg<.6)return WEG;
  const art=gelaende(X+.5,Y+.5).art;
  if(NASS.has(art)||art==='ufer')return UFER;
  if(art==='strand')return SAND;
  if(art==='fels')return FELS;
  if(art==='schnee')return SCHNEE;
  if(art==='huegel')return HUEGEL;
  if(art==='feld')return FELD;
  if(art==='wald')return 0;                     // dichter Wald ist kein Weg
  return k&&k.rand<2.2?WALDRAND:WIESE;
}

/* ---------- Raster der offenen Karte ---------- */
/* v167: stand (aus boden.js) sagt, wo fester Boden ohne Krone ist. Tiere werden über den Boden gezeichnet, also auch über jede Krone darin:
   sie gehen und rasten nur, wo Füße Platz haben. Auf Wegen zählt nur der Boden, dort ist gerodet. */
const PROBE_X=[.1,.5,.9],PROBE_Y=[.35,.6,.9],EB=KB*16;
function betretbar(stand,plan,tx,ty,weg){
  let gut=0;for(const a of PROBE_X)for(const b of PROBE_Y){const v=stand[Math.floor((ty+b)*16)*EB+Math.floor((tx+a)*16)];if(weg?v&1:v===1)gut++}
  return gut>=8&&(weg||!(plan.baeume??[]).some(b=>b.tx===tx&&ty===b.ty||Math.abs(b.tx-tx)<=1&&ty<b.ty&&ty>=b.ty-2));   // auch nicht hinter einem Baum der Lichtung
}
/* teile: [{g, plan, stand?}] für offene Gebiete, [{g, meer:true}] für sichtbares Meer daneben.
   Ergebnis: {klasse(X,Y), kacheln: [[X,Y,klasse], ...]} in Kacheln der Weltkarte. */
const schl=(X,Y)=>(X+40000)*80000+(Y+40000);
export function baueRaster(teile){
  const m=new Map();
  for(const t of teile){const x0=t.g.gx*KB,y0=t.g.gy*KH;
    for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++){const X=x0+tx,Y=y0+ty;
      let c;
      if(t.meer){const n=nassMitte(X,Y);c=n===MEER?MEER:0}
      else if(t.plan.unterHaus(tx,ty))c=0;                       // unter einem Haus, auch einem Pfahlhaus im Wasser
      else if(t.plan.baumBei?.(tx,ty))c=0;                       // seit 21f: Stamm eines Baums auf der Lichtung
      else{const k=t.plan.kacheln[ty*KB+tx];c=bodenKlasse(X,Y,k,k.rand<0);if(k.rand<0&&c!==MEER)c=0;
        if(c&&t.stand&&!betretbar(t.stand,t.plan,tx,ty,c===WEG||c===BRUECKE))c=0}
      if(c)m.set(schl(X,Y),c)}}
  const kacheln=[];for(const [s,c] of m){const X=Math.floor(s/80000)-40000,Y=s%80000-40000;kacheln.push([X,Y,c])}
  kacheln.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  return {klasse:(X,Y)=>m.get(schl(X,Y))??0,kacheln,groesse:m.size,merk:new Map(),tiere:[],fest:[]};
}

/* ---------- Arten von Tieren ---------- */
const LAND=[WIESE,WALDRAND,FELD,WEG,BRUECKE,SAND,UFER,HUEGEL];
export const ARTEN={
  land:   {geht:[...LAND,SCHNEE],rast:[WIESE,WALDRAND,FELD,HUEGEL,SCHNEE],mag:[WALDRAND],weit:[3,9,30]},
  feld:   {geht:[...LAND,SCHNEE],rast:[WIESE,FELD,WALDRAND,HUEGEL],mag:[FELD,WIESE],weit:[3,9,30]},
  berg:   {geht:[...LAND,FELS,SCHNEE],rast:[FELS,HUEGEL,SCHNEE,WIESE],mag:[FELS,SCHNEE],weit:[3,9,30]},
  ufer:   {geht:[WIESE,WALDRAND,WEG,BRUECKE,SAND,UFER,FLACH],rast:[UFER,FLACH,SAND,WIESE],mag:[UFER,FLACH],weit:[3,8,24]},
  strand: {geht:[SAND,UFER,FLACH,WEG,BRUECKE,WIESE,FELS],rast:[SAND,UFER,FLACH,FELS],mag:[SAND,UFER],weit:[3,8,20]},
  robbe:  {geht:[SAND,UFER,FLACH,MEER,FELS,BRUECKE],rast:[SAND,FELS,UFER,FLACH,MEER],mag:[FELS,SAND],weit:[4,14,40],frei:[.4,.75]},
  schwimmt:{geht:[FLACH,UFER,BRUECKE],rast:[FLACH],mag:[FLACH],weit:[3,9,30]},
  /* Seit Paket 37 (Nutzer: "Fische etc. können durch alle Meeresgebiete schwimmen"): das ganze zusammenhängende Wasser ist ihr Revier.
     frei: wie oft sie nah, weiter und irgendwo rasten (sonst .58, .28, .14) */
  wasser: {geht:[FLACH,MEER,BRUECKE],rast:[FLACH,MEER],mag:[MEER,FLACH],weit:[5,16,90],frei:[.2,.55]},
  tief:   {geht:[MEER],rast:[MEER],mag:[MEER],weit:[6,20,90],frei:[.15,.5]},
  flug:   {geht:[...LAND,FELS,SCHNEE,FLACH,MEER],rast:[WIESE,WALDRAND,FELD,HUEGEL,FELS,SAND,UFER],mag:[WALDRAND,UFER],weit:[4,11,34]},
  /* Rastet ein Seevogel auf dem Wasser, sitzt er dort und schwimmt (seit Paket 36, haltungJetzt in karte.js) */
  seevogel:{geht:[SAND,UFER,FELS,FLACH,MEER,WEG,BRUECKE,WIESE],rast:[SAND,FELS,UFER,FLACH,MEER],mag:[FELS,SAND],weit:[5,16,50],frei:[.4,.75]},
  /* Seit Paket 18: die großen Sauropoden stapfen weit, auch durch flaches Wasser, und queren oft die halbe Karte */
  riese:  {geht:[...LAND,FLACH],rast:[WIESE,FELD,WALDRAND,UFER],mag:[FELD,WIESE],weit:[6,18,60]},
  haus:   {geht:LAND,rast:[WIESE,FELD,WALDRAND],mag:[WIESE,FELD],weit:[2,5,5]}
};
/* Welche Art ein Tier ist. Wer hier fehlt, folgt seiner Vorlage (Fantasy) oder seiner Vorliebe beim Platz. */
const ART_VON={
  'Reh':'land','Fuchs':'land','Igel':'land','Hase':'land','Dachs':'land','Eule':'flug','Schneeeule':'flug','Yeti':'berg','Schneehase':'berg',
  'Ente':'schwimmt','Schwan':'schwimmt','Biber':'ufer','Fischotter':'ufer','Eisvogel':'flug','Frosch':'ufer','Reiher':'ufer','Libellen':'flug',
  'Schafe':'haus','Ziege':'haus','Hühner':'haus','Kuh':'haus','Feldhase':'feld','Storch':'feld','Murmeltier':'berg','Steinbock':'berg',
  'Robbe':'robbe','Möwen':'seevogel','Krabbe':'strand','Schildkröte':'strand','Pinguine':'robbe',
  /* Neue Landschaften (v161) */
  'Islandpferd':'feld','Feuersalamander':'land','Kolkrabe':'flug','Turmfalke':'flug','Heidschnucken':'haus','Kranich':'ufer','Birkhuhn':'land','Moorfrosch':'ufer',
  'Hirsch':'land','Eichhörnchen':'land','Wildschwein':'land','Specht':'flug','Wüstenfuchs':'land','Dromedar':'feld','Gürteltier':'land','Wegekuckuck':'land',
  /* Fantasy: was im Wasser lebt, obwohl seine Vorlage an Land geht */
  'Leuchtfische':'wasser','Seepferdchen':'wasser','Krake':'wasser','Seeschlange':'wasser','Seedrache':'wasser','Meerjungfrau':'robbe','Nixe':'ufer',
  'Wasserpferd':'ufer','Papagei':'flug','Fee':'flug','Feenmotten':'flug','Glühlibellen':'flug','Rabe':'flug','Weise Eule':'flug','Greif':'flug','Schneegreif':'flug',
  'Drache':'berg','Eisdrache':'berg','Goldschaf':'haus',
  /* Urzeit */
  'Brachiosaurus':'riese','Triceratops':'feld','Compsognathus':'land','Parasaurolophus':'ufer','Meganeura':'flug','Ankylosaurus':'berg','Arthropleura':'land',
  'Deinosuchus':'ufer','Beelzebufo':'ufer','Dunkleosteus':'wasser','Pteranodon':'flug','Stegosaurus':'feld','Tyrannosaurus':'berg','Plesiosaurus':'wasser',
  'Archelon':'wasser','Trilobit':'strand','Dimetrodon':'berg',
  'Argentinosaurus':'riese','Lessemsaurus':'feld','Rhamphorhynchus':'flug','Quetzalcoatlus':'feld','Thililua':'wasser','Hybodus':'wasser',
  /* Meer */
  'Einsiedlerkrebs':'strand','Pelikan':'seevogel','Seestern':'strand','Kormoran':'seevogel','Papageitaucher':'seevogel','Hummer':'strand',
  'Sanderling':'strand','Basstölpel':'seevogel','Blaufußtölpel':'seevogel','Fregattvogel':'seevogel','Rote Klippenkrabbe':'strand',
  'Wal':'tief','Delfin':'wasser','Meeresschildkröte':'wasser','Kugelfisch':'wasser','Anemonenfisch':'wasser','Rochen':'wasser','Seekuh':'wasser',
  'Qualle':'wasser','Seeotter':'wasser','Fischschwarm':'wasser',
  /* Seit Paket 29: Meer wie Urzeit */
  'Buckelwal':'tief','Walhai':'tief','Schwertwal':'tief','Mantarochen':'wasser','Sardinenschwarm':'wasser','Gemeiner Krake':'wasser',
  'Langschnäuziges Seepferdchen':'wasser','Muräne':'wasser','Seehund':'robbe','Silbermöwe':'seevogel'
};
export function artVon(name){
  if(ART_VON[name])return ART_VON[name];
  if(ABLEITUNG[name]&&ART_VON[ABLEITUNG[name][0]])return ART_VON[ABLEITUNG[name][0]];
  if(WASSERTIER.has(name))return 'wasser';
  if(SCHWIMMT.has(name))return 'schwimmt';
  return {wasser:'ufer',fels:'berg',feld:'feld'}[VORLIEBE[name]]??'land';
}
/* Wann ein Tier wach ist. Fische und Wale sind immer unterwegs. */
const NACHTAKTIV=new Set(['Eule','Schneeeule','Weise Eule','Fuchs','Glühfuchs','Dachs','Igel','Biber','Fischotter','Baumtroll','Waldgeist','Moorgeist',
  'Schwarzer Kater','Frostwolf','Schattenwolf','Mondhase','Feenmotten','Glühlibellen','Leuchtfische','Rabe','Arthropleura','Kröte mit Krone','Feuersalamander','Wüstenfuchs','Gürteltier']);
export function wachVon(name){
  if(NACHTAKTIV.has(name))return 'nacht';
  const a=artVon(name);if((a==='wasser'||a==='tief')&&name!=='Seeotter')return 'immer';
  return 'tag';
}

/* ---------- Schlafen ---------- */
/* Sonnenhöhe in der Mitte eines Abschnitts, gemerkt (alle Tiere teilen sich die Abschnitte bis auf den Versatz) */
const sonneMerk=new Map();
function sonneBei(s,breite){const k=Math.round(s/60)+'|'+breite;let h=sonneMerk.get(k);
  if(h==null){h=sonnenstand(new Date(Math.round(s/60)*60000),breite).hoehe;if(sonneMerk.size>4000)sonneMerk.clear();sonneMerk.set(k,h)}return h}
export function schlaeftBei(wach,s,breite=51){
  if(wach==='immer')return false;
  const h=sonneBei(s,breite);
  return wach==='nacht'?h>4:h<-5;
}

/* ---------- Wege suchen ---------- */
const NB=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function darf(R,geht,X,Y){return geht.has(R.klasse(X,Y))}
/* Abstand in Schritten von einer Kachel aus, über alles, was das Tier gehen darf (Breitensuche) */
function abstaende(R,geht,start,grenze=80){
  const d=new Map([[schl(...start),0]]),q=[start];
  for(let i=0;i<q.length;i++){const [x,y]=q[i],w=d.get(schl(x,y));if(w>=grenze)continue;
    for(const [dx,dy] of NB.slice(0,4)){const X=x+dx,Y=y+dy,s=schl(X,Y);if(d.has(s)||!darf(R,geht,X,Y))continue;d.set(s,w+1);q.push([X,Y])}}
  return d;
}
/* A* mit acht Richtungen, ohne über Ecken zu schneiden. Ergebnis: Kacheln von a nach b, oder null */
function suche(R,geht,a,b,max=9000){
  const ziel=schl(...b),h=(x,y)=>{const dx=Math.abs(x-b[0]),dy=Math.abs(y-b[1]);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
  const g=new Map([[schl(...a),0]]),von=new Map(),offen=[[h(...a),a[0],a[1]]];let n=0;
  while(offen.length&&n++<max){
    let bi=0;for(let i=1;i<offen.length;i++)if(offen[i][0]<offen[bi][0])bi=i;
    const [,x,y]=offen[bi];offen[bi]=offen[offen.length-1];offen.pop();
    const s=schl(x,y);if(s===ziel){const p=[[x,y]];let k=s;while(von.has(k)){k=von.get(k);p.push([Math.floor(k/80000)-40000,k%80000-40000])}return p.reverse()}
    const gx=g.get(s);
    for(const [dx,dy,c] of NB){const X=x+dx,Y=y+dy;if(!darf(R,geht,X,Y))continue;
      if(dx&&dy&&(!darf(R,geht,x+dx,y)||!darf(R,geht,x,y+dy)))continue;
      const t=schl(X,Y),w=gx+c;if(g.has(t)&&g.get(t)<=w)continue;g.set(t,w);von.set(t,s);offen.push([w+h(X,Y),X,Y])}
  }
  return null;
}
/* Gerade Stücke: von jedem Punkt so weit wie möglich geradeaus, solange jede Probe auf erlaubtem Boden liegt */
function glaette(R,geht,p){
  if(p.length<3)return p;
  const aus=[p[0]];let i=0;
  while(i<p.length-1){let j=p.length-1;while(j>i+1&&!freieBahn(R,geht,p[i],p[j]))j--;aus.push(p[j]);i=j}
  return aus;
}
/* Liegt die gerade Linie zwischen zwei Kacheln ganz auf erlaubtem Boden? */
function freieBahn(R,geht,a,b){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*3);for(let i=1;i<n;i++){const x=a[0]+(b[0]-a[0])*i/n+.5,y=a[1]+(b[1]-a[1])*i/n+.5;
    if(!darf(R,geht,Math.floor(x),Math.floor(y))||!darf(R,geht,Math.floor(x+.3),Math.floor(y))||!darf(R,geht,Math.floor(x-.3),Math.floor(y))||!darf(R,geht,Math.floor(x),Math.floor(y+.3))||!darf(R,geht,Math.floor(x),Math.floor(y-.3)))return false}return true;
}

/* ---------- Ein Tier ---------- */
export const ABSCHNITT=150, TEMPO=7;   // Sekunden, Kartenpixel pro Sekunde (eilt auf langen Wegen bis aufs Dreifache)
/* Punkt in einer Kachel: nicht genau in der Mitte, fest für Tier und Kachel */
const punkt=(X,Y,saat)=>({x:(X+.5+(hash(X,Y,saat+81)-.5)*.5)*KACHEL,y:(Y+.6+(hash(X,Y,saat+82)-.5)*.4)*KACHEL});

/* Bahn eines Tiers. heim: Platz des Unterschlupfs in Kartenpixeln der Welt. Gibt null zurück, wenn das Tier nirgends rasten kann
   (dann bleibt es wie bisher an seinem Platz stehen). */
export function bahnFuer(R,name,heim,saat,breit=null,n=1){   // n: wie viele zusammen ziehen
  const k=`${name}|${Math.round(heim.x)}|${Math.round(heim.y)}|${saat}`;if(R.merk.has(k))return R.merk.get(k);
  const art=ARTEN[artVon(name)],geht=new Set(art.geht),rast=new Set(art.rast),mag=new Set(art.mag);
  /* Zuhause: die nächste Kachel, auf der das Tier rasten kann und von der aus es gehen darf */
  const HX=Math.floor(heim.x/KACHEL),HY=Math.floor(heim.y/KACHEL);
  let haus=null,beste=Infinity;
  const radius=radiusVon(name,breit,n);
  /* Seit Paket 37: nicht genau dort, wo schon ein anderes Tier wohnt. Eng heißt bis zu acht Kacheln Umweg. */
  for(const [X,Y,c] of R.kacheln){if(!rast.has(c))continue;let d=Math.hypot(X-HX,Y-HY);if(d>=beste)continue;
    let luft=1;for(const o of R.tiere??[])luft=Math.min(luft,luftZu(X,Y,radius,o.haus[0],o.haus[1],o.radius));
    d+=(1-luft)*8;if(d<beste){beste=d;haus=[X,Y]}}
  if(!haus){R.merk.set(k,null);return null}
  /* Orte nach Abstand vom Zuhause, in drei Ringen; Lieblingsboden und Kacheln neben dem Lieblingsboden zählen dreifach */
  const d=abstaende(R,geht,haus,art.weit[2]);
  const ringe=[[],[],[]];
  for(const [s,w] of d){const X=Math.floor(s/80000)-40000,Y=s%80000-40000,c=R.klasse(X,Y);if(!rast.has(c))continue;
    const r=w<=art.weit[0]?0:w<=art.weit[1]?1:2;
    let g=mag.has(c)?3:1;if(g===1)for(const [dx,dy] of NB.slice(0,4))if(mag.has(R.klasse(X+dx,Y+dy))){g=2;break}
    /* Seit Paket 37: am Gebietsrand liegt schon der Nebel, dort rastet kaum ein Tier (zwei Kacheln weiter ist nichts Offenes mehr) */
    if(NB.slice(0,4).some(([dx,dy])=>!R.klasse(X+dx*2,Y+dy*2)))g*=.12;
    ringe[r].push([X,Y,g])}
  for(const r of ringe)r.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  const summen=ringe.map(r=>{let s=0;return r.map(x=>s+=x[2])});
  const b={name,art:artVon(name),wach:wachVon(name),geht,haus,ringe,summen,saat,versatz:hash(saat,3,83)*ABSCHNITT*.45,wege:new Map(),radius,frei:art.frei,R,nr:R.tiere?.length??0,orte:new Map()};
  R.tiere?.push(b);R.merk.set(k,b);return b;
}
/* ---------- Platz zueinander (Paket 37, Nutzer: "viele Tiere immer wieder auf einem Haufen") ---------- */
/* Wie viel Platz ein Tier oder eine Herde braucht: halbe Breite in Kacheln */
const GROSS=new Set(['tief','riese']);
export function radiusVon(name,breit=null,n=1){if(breit)return Math.max(.7,breit/KACHEL*[.55,.55,1.1,1.6,1.7][Math.min(4,n)]);
  const g=GROSS.has(artVon(name));return n>1?(g?2.9:1.7)+.3*(n-2):g?1.7:.85}
/* 1: genug Platz zwischen zwei Tieren, 0: am selben Fleck. Nach oben und unten reicht weniger, die Bilder sind flacher als breit. */
export const luftZu=(x,y,r,x2,y2,r2)=>Math.min(1,Math.hypot((x-x2)/(r+r2),(y-y2)/((r+r2)*.62)));
/* Ein scheues Tier (Stufe 2) steht an seinem Platz (Kartenpixel der Welt) */
export function festesTier(R,name,p,breit=null,n=1){R.fest?.push([p.x/KACHEL-.5,p.y/KACHEL-.6,radiusVon(name,breit,n)])}
/* Ort eines Abschnitts: [X, Y] in Kacheln. Ein Tier würfelt mehrmals und nimmt den ersten Ort, an dem genug Platz ist zu allen, die vor
   ihm dran sind (nr kleiner, derselbe Abschnitt), sonst den mit der meisten Luft. Hängt nur an Uhr und Reihenfolge: nach dem Neuladen gleich. */
const VERSUCHE=14;
function ortVon(b,n,schlaeft,breite=51){
  if(schlaeft)return b.haus;
  const da=b.orte?.get(n);if(da)return da;
  const andere=[];
  if(b.R){for(let i=0;i<b.nr;i++){const o=b.R.tiere[i],s=schlaeftBei(o.wach,(n+.5)*ABSCHNITT-o.versatz,breite),[x,y]=ortVon(o,n,s,breite);andere.push([x,y,o.radius])}
    andere.push(...b.R.fest)}
  let best=b.haus,bl=-1;
  for(let v=0;v<VERSUCHE&&bl<1;v++){const p=wuerfle(b,n,v);let l=1;for(const [x,y,r] of andere){l=Math.min(l,luftZu(p[0],p[1],b.radius,x,y,r));if(l<=bl)break}
    if(l>bl){bl=l;best=p}}
  if(b.orte){if(b.orte.size>12)b.orte.clear();b.orte.set(n,best)}
  return best;
}
function wuerfle(b,n,v){
  const z=hash(b.saat,n,84+v*20),[nah,mittel]=b.frei??[.58,.86];
  if(z<(b.frei?.05:.14))return b.haus;                       // dösen zu Hause
  let r=z<nah?0:z<mittel?1:2;                                // meist nah, manchmal weiter, selten quer über die Karte
  if(v>7&&r<1)r=1;                                           // nah ist alles voll
  while(r>0&&!b.ringe[r].length)r--;
  const ring=b.ringe[r];if(!ring.length)return b.haus;
  const s=b.summen[r],w=hash(b.saat,n,85+v*20)*s[s.length-1];
  let lo=0,hi=s.length-1;while(lo<hi){const m=(lo+hi)>>1;if(s[m]>w)hi=m;else lo=m+1}
  return ring[lo];
}
function wegVon(R,b,a,z){
  const key=`${a[0]},${a[1]}>${z[0]},${z[1]}`;let w=b.wege.get(key);if(w)return w;
  const roh=(a[0]===z[0]&&a[1]===z[1])?[a]:freieBahn(R,b.geht,a,z)?[a,z]:suche(R,b.geht,a,z)??[a];
  /* Ein Weg, der nicht ans Ziel kommt, endet dort, wo er ist: dann bleibt das Tier stehen */
  const ende=roh[roh.length-1];
  /* Vom Rastpunkt erst zur Mitte der eigenen Kachel, dann über die geglätteten Ecken, am Ende von der Mitte zum Rastpunkt.
     So bleibt jedes Stück auf erlaubtem Boden, auch das kurze vom versetzten Rastpunkt aus. */
  const ecken=glaette(R,b.geht,roh),mitte=([X,Y])=>({x:(X+.5)*KACHEL,y:(Y+.5)*KACHEL});
  const pts=[punkt(a[0],a[1],b.saat),...ecken.map(mitte),punkt(ende[0],ende[1],b.saat)];
  let laenge=0;const abschnitte=[];for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);abschnitte.push(l);laenge+=l}
  w={pts,abschnitte,laenge,an:ende[0]===z[0]&&ende[1]===z[1]};
  if(b.wege.size>24)b.wege.clear();
  b.wege.set(key,w);return w;
}
/* Wo das Tier zur Zeit s ist (Sekunden der Uhr). Ergebnis: {x, y (Kartenpixel der Welt), schaut, laeuft, schlaeft},
   seit Paket 23 dazu: strecke (schon gegangen auf diesem Weg, Pixel), bis (noch zu gehen), laenge (ganzer Weg) und tut (was es in der Rast tut). */
export function tierOrt(R,b,s,breite=51){
  const t=s+b.versatz,n=Math.floor(t/ABSCHNITT),f=t-n*ABSCHNITT;
  const s0=n*ABSCHNITT-b.versatz,sch0=schlaeftBei(b.wach,s0+ABSCHNITT/2,breite),sch1=schlaeftBei(b.wach,s0+ABSCHNITT*1.5,breite);
  const a=ortVon(b,n,sch0,breite),z=ortVon(b,n+1,sch1,breite),pa=punkt(a[0],a[1],b.saat);
  const blick=hash(b.saat,n,86)<.5?-1:1;
  if(sch0&&sch1)return {x:pa.x,y:pa.y,schaut:blick,laeuft:false,schlaeft:true,tut:'schlaeft'};
  const w=wegVon(R,b,a,z);
  const rast=(sch0?4:10)+hash(b.saat,n,87)*(sch0?10:40),dauer=Math.min(ABSCHNITT-rast-2,Math.max(w.laenge/(TEMPO*3),Math.min(w.laenge/TEMPO,ABSCHNITT-rast-6)));   // nie länger als der Abschnitt, sonst spränge es
  if(f<rast||w.laenge<1){const daheim=sch0&&f<rast;
    return {x:pa.x,y:pa.y,schaut:blick,laeuft:false,schlaeft:daheim,tut:daheim?'schlaeft':tunVon(R,b,n,a,f,w.laenge<1?ABSCHNITT:rast)}}
  if(f<rast+dauer){
    let rest=(f-rast)/dauer*w.laenge;const strecke=rest;
    for(let i=0;i<w.abschnitte.length;i++){const l=w.abschnitte[i];if(rest<=l||i===w.abschnitte.length-1){const q=l?Math.min(1,rest/l):1,p=w.pts[i],o=w.pts[i+1];
      return {x:p.x+(o.x-p.x)*q,y:p.y+(o.y-p.y)*q,schaut:o.x>p.x+.5?1:o.x<p.x-.5?-1:blick,laeuft:true,schlaeft:false,strecke,bis:w.laenge-strecke,laenge:w.laenge,tut:'geht'}}rest-=l}
  }
  const e=w.pts[w.pts.length-1],schlaeft=sch1&&w.an;
  return {x:e.x,y:e.y,schaut:hash(b.saat,n,88)<.5?-1:1,laeuft:false,schlaeft,tut:schlaeft?'schlaeft':tunVon(R,b,n+.5,w.an?z:a,f-rast-dauer,ABSCHNITT-rast-dauer)};
}

/* ---------- Was ein Tier in der Rast tut (Paket 23) ---------- */
/* Fest aus Abschnitt und Tier gerechnet, wie der Ort: nach dem Neuladen tut es dasselbe. Die ersten und letzten drei Sekunden
   einer Rast steht es, dazwischen frisst, trinkt (nur neben flachem Wasser) oder liegt es. Fische und Wale schwimmen weiter. */
const FRISST=new Set(['land','feld','berg','ufer','strand','robbe','riese','haus','schwimmt','flug','seevogel']);
const LIEGT=new Set(['land','feld','berg','ufer','robbe','riese','haus','flug','seevogel']);
export function tunVon(R,b,n,[X,Y],f,dauer){
  if(!FRISST.has(b.art)||f<3||f>dauer-3)return 'steht';
  const z=hash(b.saat,Math.round(n*2),89);
  if(z<.3)return 'steht';
  if(z<.68||!LIEGT.has(b.art)){
    const nass=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>R.klasse(X+dx,Y+dy)===FLACH);
    return nass&&b.art!=='schwimmt'&&hash(b.saat,Math.round(n*2),90)<.6?'trinkt':'frisst'}
  return 'liegt';
}
/* Wie ein Tier vorankommt: geht, hoppelt, fliegt, schwimmt (schlängelt) oder wippt. laenge: Länge des Wegs in Pixeln.
   Stelzvögel fliegen auf langen Wegen. */
const HOPPELN=new Set(['Eichhörnchen','Moorfrosch','Hase','Feldhase','Schneehase','Mondhase','Frosch','Beelzebufo','Froschkönig','Kröte mit Krone','Kobold','Murmeltier','Compsognathus']);
const WIPPT=new Set(['Qualle','Fischschwarm','Leuchtfische','Seestern','Seepferdchen','Libellen','Glühlibellen','Feenmotten','Fee','Meganeura']);
const LANG_FLIEGT=new Set(['Kranich','Storch','Reiher','Pelikan','Quetzalcoatlus']);
export function gangVon(name,laenge=0){
  if(WIPPT.has(name))return 'wippt';
  if(HOPPELN.has(name))return 'hoppelt';
  const a=artVon(name);
  if(a==='flug'||a==='seevogel')return 'fliegt';
  if(LANG_FLIEGT.has(name)&&laenge>160)return 'fliegt';
  if(a==='wasser'||a==='tief')return 'schwimmt';
  return 'geht';
}

/* ---------- Unterschlupf am passenden Ort (16c) ---------- */
/* Wo der Unterschlupf hingehört, nach Art des Tiers, mit Ausnahmen für einzelne Tiere.
   'kante': Wasser (flach oder Meer) direkt am Land (Biberdamm, Riffstein). Vorne steht der liebste Boden, weiter hinten der Ersatz. */
const HEIM_ART={land:[WALDRAND],feld:[FELD,WIESE],berg:[FELS,HUEGEL,SCHNEE],ufer:[UFER],strand:[SAND,UFER],robbe:[FELS,SAND],schwimmt:[UFER],
  wasser:['kante',FLACH],tief:[MEER],riese:[FELD,WIESE,WALDRAND],flug:[WALDRAND],seevogel:[FELS,HUEGEL,SAND],haus:[WIESE,FELD]};
const HEIM_TIER={
  'Specht':[WALDRAND],'Kolkrabe':[FELS,HUEGEL],'Turmfalke':[FELS,HUEGEL],'Feuersalamander':[FELS,WALDRAND],'Kranich':[UFER],'Moorfrosch':[UFER],
  'Biber':['kante'],'Fischotter':['kante'],'Nixe':['kante'],'Hase':[WIESE,WALDRAND],'Mondhase':[WIESE,WALDRAND],'Murmeltier':[HUEGEL,FELS],
  'Eisvogel':[UFER],'Schneeeule':[SCHNEE,FELS,HUEGEL],'Libellen':[UFER],'Glühlibellen':[UFER],'Meganeura':[UFER],'Papagei':[UFER],'Seepferdchen':['kante'],'Fee':[WIESE],'Feenmotten':[WALDRAND],
  'Greif':[FELS],'Schneegreif':[FELS,SCHNEE],'Pteranodon':[FELS],'Rhamphorhynchus':[UFER,FELS],'Quetzalcoatlus':[FELD,WIESE],'Möwen':[SAND,FELS,UFER],'Pinguine':[SCHNEE,FELS,SAND],'Krabbe':[SAND,UFER],'Schildkröte':[SAND,UFER],
  'Meeresschildkröte':[SAND,UFER],'Rochen':[SAND,FLACH],'Seestern':['kante'],'Hummer':['kante'],'Einsiedlerkrebs':[SAND,UFER],'Trilobit':[UFER,SAND],
  'Wal':[MEER],'Qualle':[MEER,FLACH],'Seekuh':[FLACH,'kante'],'Seeotter':[FLACH,'kante'],'Deinosuchus':[UFER],'Beelzebufo':[UFER],'Parasaurolophus':[UFER],
  'Frosch':[UFER],'Kröte mit Krone':[UFER],'Froschkönig':[UFER],'Storch':[WIESE,FELD],
  'Buckelwal':[MEER],'Walhai':[MEER],'Schwertwal':[MEER],'Mantarochen':[MEER,FLACH],'Sardinenschwarm':[MEER,FLACH],'Gemeiner Krake':['kante',MEER],
  'Langschnäuziges Seepferdchen':['kante',MEER],'Muräne':['kante',MEER],'Seehund':[FELS,SAND],'Silbermöwe':[FELS,SAND,MEER]
};
export const heimZiel=name=>HEIM_TIER[name]??HEIM_ART[artVon(name)]??[WIESE];
/* Der Platz des Unterschlupfs: bleibt, wo er ist, wenn dort der liebste Boden ist. Sonst die beste Kachel bis 12 Kacheln weit, bei ganz unpassendem Boden im ganzen Gebiet (nah und weit vorn in der Liste),
   nicht unter einem Haus, nicht am Weg, nicht am Rand des Gebiets und nicht zu nah an anderen Dingen (belegt: [[x, y], ...] in Pixeln).
   Gibt es keine, bleibt er am alten Platz. p und Ergebnis in Pixeln im Gebiet. */
export function heimPlatz(plan,p,name,belegt=[],ziel=heimZiel(name)){
  const x0=plan.g.gx*KB,y0=plan.g.gy*KH;
  /* Seit Paket 25: Wiese neben dem Wald oder unter einem Baum der Lichtung zählt als Waldrand. So sitzt die Eule bei Bäumen. */
  const baumNah=(tx,ty)=>(plan.baeume??[]).some(b=>Math.abs(b.tx-tx)<=1.5&&ty-b.ty<=1.5&&ty-b.ty>=-.5);
  const kl=(tx,ty)=>{if(tx<0||ty<0||tx>=KB||ty>=KH)return 0;const k=plan.kacheln[ty*KB+tx],c=bodenKlasse(x0+tx,y0+ty,k,k.rand<0||plan.unterHaus(tx,ty));
    return c===WIESE&&(k.waldrand||baumNah(tx,ty))?WALDRAND:c};
  /* Rang des Bodens in der Liste der Ziele (0 ist der liebste), oder -1 */
  const rang=(tx,ty)=>{const c=kl(tx,ty);let r=ziel.indexOf(c);
    const ki=ziel.indexOf('kante');if(ki>=0&&(r<0||ki<r)&&(c===FLACH||c===MEER))for(const [dx,dy] of NB.slice(0,4)){const n=kl(tx+dx,ty+dy);if(n&&n!==FLACH&&n!==MEER&&n!==BRUECKE){r=ki;break}}
    return r};
  const hx=Math.floor(p.x/KACHEL),hy=Math.floor(p.y/KACHEL),r0=rang(hx,hy);
  if(r0===0)return p;
  /* Passt der Boden gar nicht, darf der Unterschlupf durchs ganze Gebiet rücken, sonst nur in die Nähe */
  const weit=r0<0?KB:12;
  /* Jeder Schritt weiter unten in der Liste zählt wie drei Kacheln Weg */
  let best=r0>0?{w:r0*3,x:p.x,y:p.y}:null;
  for(let ty=Math.max(0,hy-weit);ty<=Math.min(KH-1,hy+weit);ty++)for(let tx=Math.max(0,hx-weit);tx<=Math.min(KB-1,hx+weit);tx++){
    const d=Math.hypot(tx-hx,ty-hy);if(d>weit||(best&&d>=best.w))continue;
    const k=plan.kacheln[ty*KB+tx];if(k.rand<.1||k.weg<1.2||plan.unterHaus(tx,ty)||plan.baumBei?.(tx,ty))continue;
    const r=rang(tx,ty);if(r<0)continue;const w=d+r*3;if(best&&w>=best.w)continue;
    const x=(tx+.5)*KACHEL,y=(ty+.7)*KACHEL;if(belegt.some(([bx,by])=>Math.abs(bx-x)<26&&Math.abs(by-y)<20))continue;
    best={w,x,y};
  }
  return best?{x:best.x,y:best.y}:p;
}

/* Seit Paket 21: Pflanzen und Funde, die gern am Wasser stehen (Seerosen, Mangrove, Schilf ...), bringen ihren kleinen Wasserfleck mit.
   Steht so ein Ding mitten auf Wiese oder Sand, rückt es wie ein Unterschlupf ans nächste Ufer oder flache Wasser des Gebiets.
   Gibt es im Gebiet kein Wasser, bleibt es, wo es ist. */
/* Seit Paket 21e: was im Wasser wächst oder schwimmt, rückt ins flache Wasser direkt am Land (dann ohne eigenen Teich).
   Seit dem Ufer mit Steinen sah ein Teich mit Sandrand neben dem Fluss aus wie Wasser aus dem Nichts. Der Rest bleibt am Ufer. */
export const IM_WASSER=new Set(['Seerosen','Rohrkolben','Floß','Ruderboot','Nebelinsel','Trittsteine','Moorlilien','Silberschilf','Nixenlilien',
  'Wasserkristalle','Goldene Kugel','Zauberboot','Mondlilien','Kristallschilf','Lichtboot','Meeresleuchten','Calamites','Archaefructus',
  'Sumpfgas','Stromatolith','Mangrove','Lagunenlilie','Seeanemone','Hirnkoralle','Fächerkoralle','Geweihkoralle','Riesentang','Seetang']);
export const uferPlatz=(plan,p,name,belegt=[])=>heimPlatz(plan,p,name,belegt,IM_WASSER.has(name)?['kante',UFER]:[UFER,'kante']);

/* ---------- Herden (Paket 35) ---------- */
/* Tiere, die in kleinen Gruppen leben. Seit v166 (Nutzer, 2026-12-28) entsteht jedes einzeln. Gibt es mehrere von einer Art, ziehen sie
   zusammen (herdenBilden). Die Zahlen, kleinste und größte, gelten nur noch für die Herden, die in Urzeit und Meer wie ein Bauwerk
   über zehn Schritte entstehen (herde: true): dort kommt eins nach dem anderen dazu (herdeWaechst). Bei Triceratops und Stegosaurus ist umstritten, ob sie in Herden lebten. */
export const HERDE={Kuh:[2,3],Schafe:[2,3],Heidschnucken:[2,3],Pinguine:[2,3],Ziege:[2,3],Reh:[2,3],Steinbock:[2,3],Hühner:[2,3],
  Einhorn:[2,3],Elfenhirsch:[2,3],Goldschaf:[2,2],Wasserpferd:[2,3],Frostwolf:[2,3],Schattenwolf:[2,3],
  Parasaurolophus:[3,4],Triceratops:[2,3],Brachiosaurus:[2,3],Argentinosaurus:[2,2],Lessemsaurus:[2,3],Stegosaurus:[2,2],
  Delfin:[3,4],Schwertwal:[2,3],Seehund:[2,3]};
/* Wie viele Tiere eine fertige Herde (herde: true) hat, fest aus dem Tier */
export function herdeGroesse(name,saat){const h=HERDE[name];return h?h[0]+Math.floor(hash(saat,7,95)*(h[1]-h[0]+1)):1}
/* Eine Herde, die noch entsteht: erst eins allein, dann eins nach dem anderen, vollzählig erst, wenn sie fertig ist.
   anteil: wie weit der Abschnitt "scheu" ist, 0 bis unter 1 */
export const herdeWaechst=(name,saat,anteil)=>{const n=herdeGroesse(name,saat);return Math.max(1,Math.min(n-1,1+Math.floor(anteil*(n-1))))};
/* Wer mit wem zieht. liste: [{name, gx, gy, n}] in fester Reihenfolge, die ältesten zuerst, nur Tiere, die bleiben. n: wie viele es schon
   selbst sind. Ein Tier schließt sich dem ersten derselben Art an, das im selben Gebiet oder nebenan wohnt und noch Platz hat.
   Ergebnis: je Tier null (führt oder ist allein) oder {vorn: Stelle in der Liste, k: Platz in der Reihe}. */
export const HERDE_MAX=4;
export function herdenBilden(liste){
  const koepfe=[];
  return liste.map((a,i)=>{if(!HERDE[a.name])return null;
    const v=koepfe.find(v=>v.name===a.name&&v.n+a.n<=HERDE_MAX&&a.n===1&&Math.abs(v.gx-a.gx)<=1&&Math.abs(v.gy-a.gy)<=1);
    if(v){v.n++;return {vorn:v.i,k:v.n-1}}
    koepfe.push({...a,i});return null});
}
/* Wohin ein Tier der Herde neben das führende rückt (Pixel): abwechselnd links und rechts, mal davor, mal dahinter. Seit Paket 37 nimmt
   es den ersten Platz auf erlaubtem Boden, an dem weder das führende noch ein früheres Tier der Herde steht. Reicht der Boden nicht
   (schmaler Strand), rückt es enger, zuletzt dicht dahinter. breit: Breite des Bilds. */
export function herdeVersatz(R,name,k,breit,x,y){
  const geht=new Set(ARTEN[artVon(name)].geht),da=[[0,0]],hoch=Math.max(16,breit*.62);
  const darf=([vx,vy])=>!R||geht.has(R.klasse(Math.floor((x+vx)/KACHEL),Math.floor((y+vy)/KACHEL)));
  let v=[0,2];
  for(let j=1;j<=k;j++){const s=j%2?-1:1,d=breit*1.08,h=(j%4<2?1:-1)*breit*.22;v=null;
    for(const eng of [1,.75,.5]){
      for(const [a,b] of [[s*d,h],[-s*d,-h],[s*d*.55,hoch],[-s*d*.55,-hoch],[-s*d*.55,hoch],[s*d*.55,-hoch],[s*d*1.6,-h],[-s*d*1.6,h],[0,hoch*1.3],[0,-hoch*1.3],[s*d*2.1,h],[-s*d*2.1,-h]]){
        const q=[Math.round(a*eng),Math.round(b*eng)];
        if(darf(q)&&!da.some(([ux,uy])=>Math.abs(ux-q[0])<breit*.92*eng&&Math.abs(uy-q[1])<hoch*.92*eng)){v=q;break}}
      if(v)break}
    v??=[0,2];da.push(v)}
  return v;
}

/* ---------- Meerestiere nie an Land (Paket 17) ---------- */
/* Ein Meerestier schwimmt nur (Art wasser oder tief) oder zeigt sich scheu im Wasser (WASSERTIER). */
export const schwimmtNur=name=>{const a=artVon(name);return a==='wasser'||a==='tief'};
export const meerestier=name=>WASSERTIER.has(name)||schwimmtNur(name);
/* Die nächste Kachel der offenen Karte, auf der das Tier im Wasser rasten kann (bis 40 Kacheln weit, keine Brücke).
   x, y in Kartenpixeln der Welt. Ergebnis in Kartenpixeln der Welt oder null. */
export function naechstesWasser(R,name,x,y,weit=40){
  const r=ARTEN[artVon(name)]?.rast.filter(c=>c===FLACH||c===MEER),ok=new Set(r?.length?r:[FLACH,MEER]);
  const hx=Math.floor(x/KACHEL),hy=Math.floor(y/KACHEL);let best=null;
  for(let dy=-weit;dy<=weit;dy++)for(let dx=-weit;dx<=weit;dx++){const d=Math.hypot(dx,dy);if(d>weit||(best&&d>=best.d))continue;
    const X=hx+dx,Y=hy+dy;if(!ok.has(R.klasse(X,Y)))continue;best={d,X,Y}}
  return best?{x:(best.X+.5+(hash(best.X,best.Y,63)-.5)*.2)*KACHEL,y:(best.Y+.6+(hash(best.X,best.Y,64)-.5)*.2)*KACHEL}:null;
}
/* Wo ein Tier auf Stufe 1 bis 3 steht (Stufe 1 und 3: sein Unterschlupf, Stufe 2: die scheue Figur), in Kartenpixeln der Welt.
   p: Platz im Gebiet nach heimPlatz. Für alle Tiere außer Meerestieren bleibt es dabei. Ein Meerestier steht im Wasser:
   scheu in der nächsten nassen Kachel des Gebiets (wasserPlatz), und gibt es im Gebiet kein Wasser, im nächsten Wasser
   der offenen Karte, auch jenseits des Gebietsrands (aussen). Wer nur schwimmt, wohnt auch dort; der Unterschlupf darf
   außerdem auf einem Boden aus heimZiel stehen (das Nest der Meeresschildkröte im Sand). */
export function tierStelle(R,plan,name,stufe,p){
  const ox=plan.g.gx*KB*KACHEL,oy=plan.g.gy*KH*KACHEL,hier={x:ox+p.x,y:oy+p.y,aussen:false};
  if(!meerestier(name)||!R)return hier;
  const kl=q=>R.klasse(Math.floor(q.x/KACHEL),Math.floor(q.y/KACHEL)),nass=q=>{const c=kl(q);return c===FLACH||c===MEER};
  let q=hier;
  if(stufe===2){const w=wasserPlatz(plan,p,name);q={x:ox+w.x,y:oy+w.y,aussen:false};if(nass(q))return q}
  else if(!schwimmtNur(name)||nass(q)||heimZiel(name).includes(kl(q)))return q;
  const w=naechstesWasser(R,name,q.x,q.y);if(!w)return q;
  const tx=Math.floor(w.x/KACHEL)-plan.g.gx*KB,ty=Math.floor(w.y/KACHEL)-plan.g.gy*KH;
  return {...w,aussen:tx<0||ty<0||tx>=KB||ty>=KH};
}
