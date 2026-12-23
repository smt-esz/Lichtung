/* Sinn der Orte (Paket 25). Reine Rechnung ohne Zeichnen, in Node testbar.

   Jedes Bauwerk hat einen Grund für seinen Ort (ORT). Der genaue Punkt bleibt frei, der Ort nicht.
   Harte Orte gibt es nicht in jedem Gebiet: ueber (Brücke über schmales Wasser), ufer (das Wasser berührt),
   kueste (am Meer), imwasser (steht im flachen Wasser, nah am Land), teer (Steg an der Teergrube).
   Weiche Orte gibt es überall, nur der Punkt ändert sich: hoehe (höchster freier Platz im Gebiet), tal (tiefster),
   wald (am Waldrand), fels (am Fels, sonst in der Höhe), offen (irgendwo frei).

   Beides nutzt dieselben Prüfungen: das Wachstum (welt.js) wählt in einem Gebiet nur Bauwerke, deren Ort es dort gibt,
   und die Platzierung (canvas/plaetze.js) sucht den Bauplatz nach demselben Ort. Die Karte (canvas/karte.js) fragt mit amWasser,
   ob ein Bauwerk sein Wasser zeigen darf. Alle Koordinaten in Kacheln der Welt. */
import {gelaende,KB,KH,kartenKennung} from './weltkarte.js';

const O=(ort,namen)=>namen.map(n=>[n,ort]);
export const ORT=Object.freeze(Object.fromEntries([
  /* Standardwelt */
  ...O('hoehe',['Hütte mit Kamin','Laternenturm','Windmühle','Schäferhütte','Aussichtsturm','Kapelle','Iglu','Berghütte','Sternwarte']),
  ...O('tal',['Scheune','Brunnen','Bienenhaus','Gewächshaus','Kornspeicher']),
  ...O('offen',['Laube']),
  ...O('ufer',['Wassermühle','Fischerhütte','Steg am Fluss','Bootshaus','Pavillon am Wasser','Steg','Badehaus']),
  ...O('ueber',['Holzbrücke']),
  ...O('kueste',['Leuchtturm','Hafensteg','Muschelhaus']),
  ...O('fels',['Seilbrücke']),
  /* Standardwelt, neue Landschaften (v161) */
  ...O('ufer',['Badehaus an der Quelle','Bohlensteg im Moor']),
  ...O('hoehe',['Vulkanwarte','Haus aus schwarzem Stein']),
  ...O('tal',['Schmiede','Heidehof','Waldschänke','Handelsposten','Windrad am Brunnen']),
  ...O('offen',['Moorkate','Schafstall in der Heide','Lehmhaus']),
  ...O('wald',['Forsthaus','Hochsitz','Köhlerhütte']),
  ...O('fels',['Haus in der Felswand']),
  /* Zauberland */
  ...O('wald',['Baumhaus der Elfen','Pilzhaus','Baumschloss','Elfentor','Turm im Efeu','Lichterlaube','Hexenhaus','Kräuterhütte']),
  ...O('hoehe',['Hügelhaus mit runder Tür','Feenturm','Turm der Hexe','Inselturm','Burg','Drachenreiter-Festung','Zauberturm','Eispalast','Wachturm am Eiswall','Sternwarte der Magier']),
  ...O('tal',['Mondbrunnen','Gasthaus am Hügel','Zauberwerkstatt','Nachtpalast']),
  ...O('offen',['Rosenlaube','Sternenhof']),
  ...O('ufer',['Moorsteg','Elfenhaus am Wasserfall','Nixenhaus','Mühle mit Runenrad','Steg der Wassergeister','Elfenpavillon','Mondsteg','Seeschlösschen','Sternwarte am Wasser']),
  ...O('ueber',['Trollbrücke']),
  ...O('kueste',['Leuchtturm der Feen','Leuchtturm der Magier','Muschelpalast','Piratenwrack','Felsen der Meerjungfrau']),
  ...O('fels',['Schatzhöhle','Drachenhort','Zwergenstollen','Eiswall','Zwergenhalle','Kristallhöhle']),
  /* Urzeit */
  ...O('fels',['Felsdach','Wand mit Felsbildern','Steinbogen','Dampfquelle','Lavahöhle','Obsidianfelsen']),
  ...O('hoehe',['Höhle am Hang','Steinmal','Felsnadel mit Zeichen','Ausguck der Flugsaurier','Vulkankegel']),
  ...O('offen',['Steinkreis der Urzeit','Großes Nest','Riesenknochen-Bogen','Knochenhügel']),
  ...O('wald',['Höhle unter Wurzeln','Felsenturm im Farn','Moosgrotte']),
  ...O('ufer',['Pfahlnest im Sumpf','Sumpfgrotte','Höhle hinter dem Wasserfall','Nest am Ufer','Steinsteg','Felsenhöhle am See','Nistfelsen','Steinkreis am Wasser']),
  ...O('ueber',['Steinpfad im Sumpf','Steinbrücke','Furt aus Steinen']),
  ...O('teer',['Teergrube mit Steg']),
  ...O('kueste',['Klippenhöhle','Felsentor am Meer','Muschelbank']),
  /* Meer */
  ...O('ufer',['Strandhütte','Holzsteg ins Meer','Leuchtfeuer am Hafen','Taucherhütte','Gezeitenbecken','Hafenmauer','Wellenbrecher','Werft am Strand','Segelboot am Steg','Bootssteg mit Kahn','Fischräucherei']),
  ...O('imwasser',['Pfahlhaus','Leuchtboje','Lagunenhaus','Floßhaus','Haus auf Stelzen','Wrack im Riff','Korallenbogen']),
  ...O('ueber',['Hängebrücke zur Insel']),
  ...O('tal',['Netzschuppen','Hütte aus Treibholz','Inselhaus']),
  ...O('hoehe',['Muschelturm','Ausguck auf Stelzen','Hütte aus Lavastein','Wetterwarte am Krater']),
  ...O('kueste',['Schiffswrack','Leuchtturm auf der Klippe','Kapelle am Meer','Klippenhaus']),
  ...O('fels',['Vogelfelsen','Kreidehöhle','Dampfbad an der Quelle']),
  /* Meer ab Regel 4 (Paket 29): auf offenem Wasser, auch weit vom Land */
  ...O('see',['Taucherfloß','Taucherglocke','Fischerboot vor Anker','Fahrwassertonne','Muschelfarm','Feuerschiff'])
]));
/* Seit v159: Häuser meiden Fels ("Das ist ein Haus auf dem Fels, das ergibt keinen Sinn", Nutzer, 2026-12-22). Auf Fels stehen
   darf, was selbst aus Fels ist oder dorthin gehört. Tiere auf einem Bauplatz (Herden) haben keinen Ort und laufen, wo sie wollen. */
const AUF_FELS=new Set(['Höhle am Hang','Steinmal','Felsnadel mit Zeichen','Ausguck der Flugsaurier','Vulkankegel','Höhle unter Wurzeln','Felsenturm im Farn',
  'Moosgrotte','Sumpfgrotte','Höhle hinter dem Wasserfall','Felsenhöhle am See','Nistfelsen','Klippenhöhle','Felsentor am Meer','Felsen der Meerjungfrau','Wetterwarte am Krater']);
export const meidetFels=name=>!!ORT[name]&&ORT[name]!=='fels'&&ORT[name]!=='ueber'&&!AUF_FELS.has(name);
export const HART=new Set(['ueber','ufer','kueste','imwasser','teer','see']);
export const ortVon=name=>ORT[name]??'offen';
export const istHart=name=>HART.has(ortVon(name));

/* ---------- Prüfungen an einem Punkt ---------- */
const nassArt=a=>a==='wasser'||a==='meer';
const nass=(x,y)=>nassArt(gelaende(x,y).art);
/* Land, auf dem ein Haus stehen kann: kein Wasser, kein dichter Wald, keine Teergrube */
const land=(x,y)=>{const g=gelaende(x,y);return !nassArt(g.art)&&g.art!=='wald'&&g.merkmal!=='teer'};
/* Berührt das Wasser einen Fußpunkt? Gesucht wird seitlich gut eine Kachel, nach oben (hinter dem Bauwerk) knapp zwei,
   nach unten eine halbe. So sieht es auch die Karte, bevor sie das mitgebrachte Wasser eines Bauwerks zeichnet. */
export function amWasser(fx,fy){
  for(let dy=-1.75;dy<=.5;dy+=.25)for(let dx=-1.25;dx<=1.25;dx+=.25)if(nass(fx+dx,fy+dy))return true;
  return false;
}
function amMeer(fx,fy){
  for(let dy=-2.5;dy<=1;dy+=.5)for(let dx=-2;dx<=2;dx+=.5)if(gelaende(fx+dx,fy+dy).art==='meer')return true;
  return false;
}
function amTeer(fx,fy){
  for(let dy=-1.75;dy<=.5;dy+=.25)for(let dx=-1.25;dx<=1.25;dx+=.25)if(gelaende(fx+dx,fy+dy).merkmal==='teer')return true;
  return false;
}
/* Bauplatz (X, Y): die Kachel des Hauses, in der unten die Tür ist. Der Fußpunkt liegt fast am unteren Rand der Kachel. */
export const fuss=(X,Y)=>[X+.5,Y+.875];
const anLand=(X,Y)=>{const [fx,fy]=fuss(X,Y);return land(fx,fy)&&land(X+.5,Y+.45)&&land(X+.5,Y+1.5)};
const PRUEF={
  ufer:(X,Y)=>anLand(X,Y)&&amWasser(...fuss(X,Y)),
  kueste:(X,Y)=>anLand(X,Y)&&amMeer(...fuss(X,Y)),
  teer:(X,Y)=>anLand(X,Y)&&amTeer(...fuss(X,Y)),
  /* Im flachen Wasser: Fuß und Mitte im Wasser, Land nicht weit (dorthin führt ein Steg) */
  imwasser:(X,Y)=>{const [fx,fy]=fuss(X,Y);if(!nass(fx,fy)||!nass(X+.5,Y+.4))return false;
    for(let dy=-1;dy<=2.5;dy+=.5)for(let dx=-2.5;dx<=2.5;dx+=.5)if(land(fx+dx,fy+dy))return true;return false},
  /* Brücke: das Wasser läuft unter der Mitte durch (von oben nach unten), links und rechts liegt Land für die Widerlager.
     Die Brücke ist gut zwei Kacheln breit, das Wasser darf also höchstens zwei Kacheln breit sein. */
  ueber:(X,Y)=>brueckeBei(X,Y)!=null||querBei(X,Y)!=null,
  /* Seit Paket 29: auf offenem Meer. Das ganze Bauwerk (drei Kacheln breit, zwei hoch) und eine halbe Kachel ringsum liegen im Meer. */
  see:(X,Y)=>{for(let dy=-1.5;dy<=1.5;dy+=.5)for(let dx=-1.5;dx<=2.5;dx+=.5)if(gelaende(X+dx,Y+dy).art!=='meer')return false;return true}
};
/* Brücke: das Wasser läuft unter der Mitte durch (von oben nach unten), links und rechts liegt Land für die Widerlager.
   Die Brücke ist gut zwei Kacheln breit, das Wasser darf also höchstens gut zwei Kacheln breit sein. Weil ein Fluss nicht
   auf die Kacheln achtet, darf die Brücke bis zu einer halben Kachel zur Seite rücken. Ergebnis: Versatz in Kacheln oder null. */
export function brueckeBei(X,Y){
  for(const v of [0,-.25,.25,-.5,.5]){const cx=X+.5+v;let ok=true;
    for(const y of [Y-.6,Y-.2,Y+.2]){if(!nass(cx,y)||!land(cx-1.35,y)||!land(cx+1.35,y)){ok=false;break}}
    if(ok&&land(cx-1.9,Y-.2)&&land(cx+1.9,Y-.2))return v}
  return null;
}
/* Brücke quer (Paket 25): das Wasser läuft von links nach rechts, die Brücke führt vom Fußpunkt nach oben über das Wasser.
   Ergebnis: Länge in Kacheln vom Fußpunkt bis zum Land am anderen Ufer, oder null. */
export function querBei(X,Y){
  const [fx,fy]=fuss(X,Y);if(!land(fx,fy)||!land(fx,fy+.6))return null;
  let lang=0;
  for(const x of [X+.15,X+.5,X+.85]){let d=.3;
    while(d<3.2&&land(x,fy-d))d+=.1;
    if(d<.3||d>.9)return null;                     // das Wasser beginnt knapp über dem Fuß
    if(!nass(x,fy-d))return null;
    while(d<3.2&&nass(x,fy-d))d+=.1;
    if(d>=3.1||d<1.3||!land(x,fy-d-.3))return null;  // Land am anderen Ufer, höchstens gut drei Kacheln weit
    lang=Math.max(lang,d)}
  return Math.round(lang*4)/4;
}
export const passtOrt=(ort,X,Y)=>PRUEF[ort]?PRUEF[ort](X,Y):true;

/* ---------- Was es in einem Gebiet gibt ----------
   Gesucht wird nur im Inneren (drei Kacheln Abstand zum Rand), denn am Rand zum Unerforschten wird nicht gebaut.
   Ergebnis: {ueber, ufer, kueste, imwasser, teer, wasser} als Wahrheitswerte. wasser: irgendwo im Gebiet Fluss, See oder Meer. */
const RAND=3,ABSTAND=4.5;
const merk=new Map();let merkKarte=-1;
export function orteImGebiet(gx,gy){
  if(kartenKennung()!==merkKarte){merkKarte=kartenKennung();merk.clear()}
  const k=`${gx},${gy}`;let r=merk.get(k);if(r)return r;
  r={wasser:false,anzahl:{}};const stellen={};for(const o of HART){r[o]=false;stellen[o]=[]}
  for(let ty=0;ty<KH;ty++)for(let tx=0;tx<KB;tx++)if(nass(gx*KB+tx+.5,gy*KH+ty+.5)){r.wasser=true;break}
  for(let ty=RAND;ty<KH-RAND;ty++)for(let tx=RAND;tx<KB-RAND;tx++){const X=gx*KB+tx,Y=gy*KH+ty;
    for(const o of HART)if(PRUEF[o](X,Y))stellen[o].push([tx,ty])}
  /* anzahl: wie viele Bauwerke mit diesem Ort im Gebiet Platz haben, mit Abstand zueinander (gierig gezählt) */
  for(const o of HART){const l=[];for(const p of stellen[o])if(l.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=ABSTAND))l.push(p);
    r[o]=l.length>0;r.anzahl[o]=l.length}
  /* Die Stellen überlappen (ein Platz am Meer ist auch ein Platz am Ufer): zusammen gezählt, wie viele harte Bauwerke Platz haben */
  {const l=[];for(const o of HART)for(const p of stellen[o])if(l.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=ABSTAND))l.push(p);r.anzahl.alle=l.length}
  merk.set(k,r);return r;
}
/* Das Geschenk aus dem Onboarding steht fest. Gibt es seinen Ort im ersten Gebiet nicht, nimmt es den nächstbesten:
   ein Pfahlhaus ohne flaches Wasser steht am Ufer, ohne Ufer an der Küste, sonst unten im Tal. */
const ERSATZ={see:['imwasser','ufer'],imwasser:['ufer','kueste'],ufer:['kueste','imwasser'],kueste:['ufer'],ueber:['ufer'],teer:['ufer']};
export function ortImGebiet(gx,gy,name){const o=ortVon(name);if(!HART.has(o))return o;const r=orteImGebiet(gx,gy);
  if(r[o])return o;for(const e of ERSATZ[o]??[])if(r[e])return e;return 'tal'}
export const gibtOrt=(gx,gy,name)=>!istHart(name)||orteImGebiet(gx,gy)[ortVon(name)];
