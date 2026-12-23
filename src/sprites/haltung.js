/* Paket 23: Haltungen der Tiere. Gehen mit Beinen, Liegen, Kopf senken, Fliegen mit Flügelschlag, Schwimmen.
   Statt jedes Tier in jeder Haltung neu zu zeichnen, fängt haltung() die fertige Zeichnung als Raster aus halben Einheiten ab
   (wie schattiere in neustil.js) und verändert das Raster: Beine werden gefunden und geschwungen, der Kopf sinkt, die Beine
   verschwinden beim Liegen und Fliegen, ein Fisch schlängelt. Danach wird das Raster auf den echten Pinsel gemalt.
   So bekommt jedes Tier aller Welten die Haltungen, auch die älteren Zeichnungen. Ohne DOM, in Node prüfbar.
   Tiere schauen nach links: vorn ist links (kleineres x). */

import {hash} from '../canvas/rauschen.js';
const r2=v=>Math.round(v*2);
const HEX=/^#[0-9a-f]{6}$/i;
const deckt=f=>typeof f==='string'&&(HEX.test(f)||/^#[0-9a-f]{3}$/i.test(f)||/^rgb\(/.test(f));

/* Zeichnung abfangen: Zellen {x, y, f, ue} in halben Einheiten, die zuletzt gemalte deckende Farbe gilt, halbdurchsichtige liegen obenauf */
export function fange(o,zeichne){
  const zell=new Map();
  const setze=(x,y,f)=>{const k=x+','+y;let z=zell.get(k);if(!z){z={x,y,f:null,ue:[]};zell.set(k,z)}if(deckt(f)){z.f=f;z.ue=[]}else z.ue.push(f)};
  const R=(x,y,w,h,f)=>{const a=r2(x),b=r2(y),w2=Math.max(1,r2(x+w)-a),h2=Math.max(1,r2(y+h)-b);for(let j=0;j<h2;j++)for(let i=0;i<w2;i++)setze(a+i,b+j,f)};
  const P=(x,y,f)=>setze(r2(x),r2(y),f);
  const E=(cx,cy,rx,ry,f)=>{const a=Math.floor((cy-ry)*2),b=Math.ceil((cy+ry)*2);
    for(let py=a;py<b;py++){const dy=((py+.5)/2-cy)/ry;if(dy*dy>1)continue;const hw=rx*Math.sqrt(1-dy*dy),l=Math.round((cx-hw)*2),r=Math.round((cx+hw)*2);for(let i=l;i<r;i++)setze(i,py,f)}};
  const D=(cx,cy,r,f)=>E(cx,cy,r,r,f);
  const L=(xa,ya,xb,yb,f,w=1)=>{let a=r2(xa),b=r2(ya);const e=r2(xb),g=r2(yb),s=Math.max(1,r2(w)),dx=Math.abs(e-a),dy=-Math.abs(g-b),sx=a<e?1:-1,sy=b<g?1:-1;let err=dx+dy;
    for(let n=0;n<600;n++){for(let j=0;j<s;j++)for(let i=0;i<s;i++)setze(a+i,b+j,f);if(a===e&&b===g)break;const e2=2*err;if(e2>=dy){err+=dy;a+=sx}if(e2<=dx){err+=dx;b+=sy}}};
  zeichne(Object.assign(Object.create(o),{R,P,E,D,L}));
  return [...zell.values()].filter(z=>z.f||z.ue.length);
}
/* Raster auf den echten Pinsel malen */
export function male(o,zellen){for(const z of zellen){if(z.f)o.R(z.x/2,z.y/2,.5,.5,z.f);for(const u of z.ue)o.R(z.x/2,z.y/2,.5,.5,u)}}

/* ---------- Beine finden ---------- */
/* Von unten nach oben: eine Zeile gehört zu den Beinen, wenn sie aus mindestens zwei schmalen Stücken besteht.
   Ergebnis: {oben (erste Zeile der Beine), unten, beine: [Set von Schlüsseln je Bein, von vorn nach hinten]} oder null */
export function beineVon(zellen){
  const voll=zellen.filter(z=>z.f);if(!voll.length)return null;
  const zeilen=new Map();for(const z of voll){let r=zeilen.get(z.y);if(!r){r=[];zeilen.set(z.y,r)}r.push(z.x)}
  let x0=Infinity,x1=-Infinity;for(const z of voll){x0=Math.min(x0,z.x);x1=Math.max(x1,z.x)}
  const schmal=Math.max(3,Math.round((x1-x0+1)*.16));
  const stuecke=y=>{const xs=(zeilen.get(y)??[]).slice().sort((a,b)=>a-b),s=[];for(const x of xs){const l=s[s.length-1];if(l&&x===l[1]+1)l[1]=x;else if(!l||x>l[1])s.push([x,x])}return s};
  const unten=Math.max(...zeilen.keys());
  let oben=unten+1;
  for(let y=unten;zeilen.has(y);y--){const s=stuecke(y);if(s.length<2||s.some(([a,b])=>b-a+1>schmal))break;oben=y}
  if(unten-oben+1<2)return null;
  /* Beine: zusammenhängende Stücke über die Zeilen der Beine */
  const im=new Map();for(const z of voll)if(z.y>=oben)im.set(z.x+','+z.y,z);
  const gesehen=new Set(),beine=[];
  for(const [k,z] of im){if(gesehen.has(k))continue;const bein=new Set([k]),q=[z];gesehen.add(k);
    for(let i=0;i<q.length;i++){const p=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=(p.x+dx)+','+(p.y+dy);if(gesehen.has(n)||!im.has(n))continue;gesehen.add(n);bein.add(n);q.push(im.get(n))}}
    let mx=0;for(const s of bein)mx+=+s.split(',')[0];beine.push({schl:bein,mitte:mx/bein.size})}
  if(beine.length<2)return null;
  beine.sort((a,b)=>a.mitte-b.mitte);
  return {oben,unten,beine:beine.map(b=>b.schl)};
}

/* ---------- Haltungen ---------- */
const verschoben=(z,dx,dy)=>({...z,x:z.x+dx,y:z.y+dy});
/* Zellen später in der Liste gewinnen, wie beim Malen */
const ordne=zellen=>{const m=new Map();for(const z of zellen){const k=z.x+','+z.y,a=m.get(k);m.set(k,a&&!z.f?{...a,ue:[...a.ue,...z.ue]}:z)}return [...m.values()]};

/* Gehen, Bild 0 bis 3: Beine im Kreuzgang vor und zurück (unten weiter als oben), dazu sinkt der Körper im weiten Schritt.
   Ohne Beine wippt das Tier nur. */
export function gehen(zellen,bild){
  const B=beineVon(zellen),schwung=[0,1,0,-1][bild&3];
  if(!B)return schwung?zellen.map(z=>verschoben(z,0,-1)):zellen;
  const h=B.unten-B.oben+1,weit=h>=7?2:1,n=B.beine.length;
  /* Vier Beine: vorne fern und hinten nah zusammen (Kreuzgang), sonst abwechselnd */
  const gruppe=i=>n===4?(i===0||i===3?1:-1):(i%2?-1:1);
  const bein=new Map();B.beine.forEach((s,i)=>{for(const k of s)bein.set(k,gruppe(i))});
  const out=[];
  for(const z of zellen){const g=bein.get(z.x+','+z.y);
    if(g==null){out.push(schwung&&z.y<B.oben?verschoben(z,0,1):z);continue}
    if(schwung&&z.y===B.oben)continue;                                   // der Körper sinkt auf die oberste Beinzeile
    const j=z.y-B.oben+1;out.push(verschoben(z,Math.round(schwung*g*weit*j/h),0))}
  return schwung?ordne(out):out;
}
/* Liegen (auch Sitzen und Schlafen): Beine weg, der Körper sinkt auf den Boden */
export function liegen(zellen){
  const B=beineVon(zellen);if(!B)return zellen;
  const h=B.unten-B.oben+1;
  return zellen.filter(z=>z.y<B.oben).map(z=>verschoben(z,0,h));
}
/* Kopf senken (Fressen, Trinken): das vordere Viertel über den Beinen sinkt als Ganzes, bis der Kopf knapp über dem Boden ist */
export function kopfRunter(zellen){
  const voll=zellen.filter(z=>z.f);if(!voll.length)return zellen;
  const B=beineVon(zellen);
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const z of voll){x0=Math.min(x0,z.x);x1=Math.max(x1,z.x);y0=Math.min(y0,z.y);y1=Math.max(y1,z.y)}
  const grenze=x0+Math.max(3,Math.round((x1-x0+1)*.28)),boden=B?B.oben:y1+1;
  const kopf=voll.filter(z=>z.x<grenze&&z.y<boden);if(!kopf.length)return zellen;
  const unten=Math.max(...kopf.map(z=>z.y)),ziel=B?Math.min(y1-1,B.oben+Math.round((B.unten-B.oben)*.6)):y1;
  const tief=Math.max(2,Math.min(12,ziel-unten));
  /* Was vorn über dem Boden steht, sinkt um tief; das Stück dahinter (Hals) sinkt zur Hälfte, damit kein Loch bleibt */
  const hals=grenze+Math.max(2,Math.round((x1-x0+1)*.08));
  return ordne(zellen.map(z=>z.y>=boden?z:z.x<grenze?verschoben(z,0,tief):z.x<hals&&z.y<y0+(boden-y0)*.5?verschoben(z,0,Math.round(tief/2)):z));
}
/* Fliegen, Bild 0 bis 3: Beine eingezogen, ein Flügel schlägt (oben, Mitte, unten, Mitte) */
export function fliegen(zellen,bild,{fluegel=true,ohne=null}={}){
  if(ohne)zellen=zellen.filter(z=>!z.f||!ohne(z));
  const B=beineVon(zellen),koerper=B?zellen.filter(z=>z.y<B.oben):zellen;
  const voll=koerper.filter(z=>z.f);if(!voll.length)return koerper;
  if(!fluegel)return (bild&1)?koerper.map(z=>verschoben(z,0,-1)):koerper;
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const z of voll){x0=Math.min(x0,z.x);x1=Math.max(x1,z.x);y0=Math.min(y0,z.y);y1=Math.max(y1,z.y)}
  /* Farbe des Flügels: die häufigste nicht ganz dunkle Farbe in der Mitte des Rumpfs, etwas dunkler, damit er sich abhebt */
  const zahl=new Map(),xm=(x0+x1)/2;for(const z of voll)if(z.x>=xm-1&&z.y>=y0+(y1-y0)*.35&&z.y<=y0+(y1-y0)*.8&&HEX.test(z.f)&&hell(z.f)>45)zahl.set(z.f,(zahl.get(z.f)??0)+1);
  const farbe=mische([...zahl].sort((a,b)=>b[1]-a[1])[0]?.[0]??voll[0].f,-.14);
  /* Flügel als Fläche: Ansatz am Rücken, Spitze oben, seitlich oder unten. Oberkante hell, Spitze dunkel. */
  const w=x1-x0+1,h=y1-y0+1,ax=Math.round(x0+w*.55),ay=Math.round(y0+h*.4),L=Math.max(7,Math.round(Math.min(w*.45,h*.7))),basis=Math.max(4,Math.round(w*.3));
  const lage=[[.35,-1],[.75,-.15],[.3,.75],[.75,-.15]][bild&3];
  const tx=ax+lage[0]*L,ty=ay+lage[1]*L,ecken=[[ax-basis/2,ay],[ax+basis/2,ay],[tx,ty]];
  const out=koerper.slice(),dunkel=mische(farbe,-.3),licht=mische(farbe,.25);
  const seite=(px,py,p,q)=>(px-q[0])*(p[1]-q[1])-(p[0]-q[0])*(py-q[1]);
  const innen=(px,py)=>{const [A,B,C]=ecken,d=[seite(px,py,A,B),seite(px,py,B,C),seite(px,py,C,A)];return d.every(v=>v>=0)||d.every(v=>v<=0)};
  const xa=Math.floor(Math.min(...ecken.map(e=>e[0]))),xb=Math.ceil(Math.max(...ecken.map(e=>e[0]))),ya=Math.floor(Math.min(...ecken.map(e=>e[1]))),yb=Math.ceil(Math.max(...ecken.map(e=>e[1])));
  const flaeche=new Set();for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++)if(innen(x+.5,y+.5)||(Math.abs(x-tx)<1&&Math.abs(y-ty)<1))flaeche.add(x+','+y);
  for(const k of flaeche){const [x,y]=k.split(',').map(Number),oben=!flaeche.has(x+','+(y-1)),spitze=Math.hypot(x-tx,y-ty)<L*.3;
    const rand=!flaeche.has(x+','+(y+1))||!flaeche.has((x+1)+','+y);
    out.push({x,y,f:oben?licht:spitze||rand?dunkel:farbe,ue:[]})}
  return ordne(out);
}
/* Schwimmen, Bild 0 bis 3: der Körper hinter dem Kopf schlängelt auf und ab */
export function schlaengeln(zellen,bild){
  const voll=zellen.filter(z=>z.f);if(!voll.length)return zellen;
  let x0=Infinity,x1=-Infinity;for(const z of voll){x0=Math.min(x0,z.x);x1=Math.max(x1,z.x)}
  const w=x1-x0+1,kopf=x0+w*.3,ph=(bild&3)*Math.PI/2;
  return ordne(zellen.map(z=>{if(z.x<kopf)return z;const t=(z.x-kopf)/(x1-kopf+1);return verschoben(z,0,Math.round(Math.sin(t*Math.PI*1.5-ph)*Math.min(2,1+t)))}));
}

function hell(f){const n=parseInt(f.slice(1),16);return ((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000}
function mische(f,k){const n=parseInt(f.slice(1),16),c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(k<0?v*(1+k):v+(255-v)*k));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}

/* ---------- Im Wasser (seit v155, Nutzer: "Die Tiere liegen immer noch auf dem Wasser") ---------- */
/* Eine Wasserlinie schneidet das Tier: was darüber liegt, ist ganz zu sehen, was darunter liegt, nur als dunkler Schimmer, der nach unten
   vergeht. An der Linie liegt etwas Schaum. sicht: wie viel herausschaut, in Sechsteln der Höhe (0: ganz getaucht, nur ein Schatten).
   kopf 1: nur der Kopf schaut heraus, 2: nur die Schwanzflosse. unter: ein Fisch, ganz unter der Oberfläche. frei: in der Luft (Sprung). */
export const WASSERLINIE=-2;
export function imWasser(zellen,{sicht=4,kopf=0,bild=0,unter=false,frei=false,starr=false}={}){
  zellen=zellen.filter(z=>z.f||z.ue.some(u=>!/^rgba\((232,246,252|120,170,200|216,240,251)/.test(u)));   // die alte Wasserlinie aus der Zeichnung fällt weg
  const voll=zellen.filter(z=>z.f);if(!voll.length)return zellen;
  if(frei)return zellen;
  /* Halbdurchsichtige Zugaben (Glanz, Schatten) fallen weg, außer das Tier besteht daraus (Qualle), die wird blasser */
  if(unter){const glas=voll.length<zellen.length*.5;
    return schlaengeln(glas?zellen:voll,bild).map(z=>({...z,f:null,ue:z.f?HEX.test(z.f)?[truebe(z.f)]:[]:z.ue.slice(-1).map(u=>u.replace(/,\s*[\d.]+\)$/,',.55)'))}))}
  const lauf=kopf||starr?zellen:schlaengeln(zellen,bild);
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const z of voll){x0=Math.min(x0,z.x);x1=Math.max(x1,z.x);y0=Math.min(y0,z.y);y1=Math.max(y1,z.y)}
  const w=x1-x0+1,h=y1-y0+1,W=WASSERLINIE,teil=z=>kopf===1?z.x<x0+w*.3:z.x>x1-w*.22;
  let ky=y0,kh=h;if(kopf){const T=voll.filter(teil);if(T.length){ky=Math.min(...T.map(z=>z.y));kh=Math.max(...T.map(z=>z.y))-ky+1}}
  /* Schaut nur ein Ende heraus, fällt der Körper dahinter schräg ins Wasser ab. Ganz getaucht liegt der Schatten so tief, wie das Bild Platz hat. */
  const dyK=sicht?W-(ky+Math.round(kh*sicht/6)):7-y1,knick=kopf===1?x0+w*.2:x1-w*.14;
  const fall=z=>!kopf||!sicht?0:Math.round(Math.max(0,kopf===1?z.x-knick:knick-z.x)*(kopf===1?.75:.95));
  const nass=[],trocken=[],saum=new Set();
  for(const z of lauf){const y=z.y+dyK+fall(z);
    if(y<W&&sicht){trocken.push({...z,y});if(z.f&&y>=W-2)saum.add(z.x);continue}
    if(!z.f)continue;const t=sicht?Math.max(0,y-W)/11:.25;if(t<1)nass.push({x:z.x,y,f:null,ue:[`rgba(14,52,78,${(.42*(1-t)).toFixed(2)})`]})}
  const m=new Map();for(const z of nass)m.set(z.x+','+z.y,z);
  /* Schaum an der Wasserlinie, läuft mit dem Bild mit */
  const mal=(x,y,f)=>{const k=x+','+y,a=m.get(k);m.set(k,{x,y,f:null,ue:[...(a?.ue??[]),f]})};
  if(saum.size){const a=Math.min(...saum),b=Math.max(...saum);
    for(let x=a-3;x<=b+3;x++){const auf=saum.has(x),r=(((x+bild*2)%6)+6)%6;
      if(auf)mal(x,W,r<4?'rgba(238,249,255,.85)':'rgba(238,249,255,.4)');else if(r<3)mal(x,W,'rgba(238,249,255,.5)');
      if(auf&&r===1)mal(x,W+1,'rgba(238,249,255,.4)')}}
  return [...m.values(),...trocken];
}
/* Farbe eines Fischs unter Wasser: zum Blau gezogen und durchscheinend, ohne harten Umriss */
function truebe(f){const n=parseInt(f.slice(1),16),c=[[n>>16,40],[(n>>8)&255,116],[n&255,150]].map(([v,w])=>Math.round(v+(w-v)*.34));return `rgba(${c.join(',')},.6)`}

/* Was ein Tier im Wasser gerade zeigt. Alle paar Sekunden wechselt die Ansicht, dazwischen taucht es kurz ab. */
const LAGE={schwimmt:{sicht:4},treibt:{sicht:5},finne:{sicht:2},hoheFinne:{sicht:3},ruecken:{sicht:2},kopf:{sicht:5,kopf:1},fluke:{sicht:6,kopf:2},blas:{sicht:2,blas:true},blasHoch:{sicht:4,blas:true},tauch:{sicht:0},sprung:{sicht:2,sprung:true}};
const FISCH=new Set(['Anemonenfisch','Fischschwarm','Rochen','Qualle','Kugelfisch','Sardinenschwarm','Gemeiner Krake','Langschnäuziges Seepferdchen','Muräne','Mantarochen','Walhai',
  'Leuchtfische','Seepferdchen','Dunkleosteus']);
const LAGEN={
  'Delfin':['finne','schwimmt','sprung','finne','tauch','schwimmt','sprung'],
  'Schwertwal':['schwimmt','hoheFinne','tauch','treibt','blasHoch','hoheFinne','tauch'],
  'Wal':['tauch','blas','ruecken','fluke','tauch'],'Buckelwal':['tauch','blas','ruecken','fluke','tauch'],
  'Seehund':['kopf','schwimmt','kopf','tauch','ruecken'],'Robbe':['kopf','schwimmt','kopf','tauch','ruecken'],
  'Seekuh':['ruecken','kopf','tauch','ruecken'],'Seeotter':['treibt'],'Meeresschildkröte':['schwimmt','kopf','treibt','tauch'],
  'Archelon':['schwimmt','kopf','treibt','tauch'],'Hybodus':['finne','tauch','finne'],'Pinguine':['schwimmt'],'Meerjungfrau':['schwimmt']
};
const DAUER=7,WECHSEL=.6,SPRUNG=1.5;
export function wasserLage(name,art,t,phase,{scheu=false,schlaeft=false,laeuft=false,still=false}={}){
  const zyk=v=>((Math.floor(v)%4)+4)%4,bild=still?0:zyk(t*(laeuft?5:2)+phase);
  /* Ein Seevogel sitzt auf dem Wasser (seit Paket 36), die Füße sind darunter, und er schaukelt leicht */
  if(art==='seevogel')return {h:{art:'wasser',sicht:4,starr:true,bild:still?0:zyk(t*.8+phase)},hoch:Math.round(still?0:Math.sin(t*1.3+phase)*.6)};
  if(FISCH.has(name))return {h:{art:'wasser',unter:true,sicht:0,bild}};
  if(schlaeft)return {h:{art:'wasser',sicht:3,bild:still?0:zyk(t*.7+phase)}};
  /* Wer noch scheu ist, zeigt nur Kopf, Rücken oder seinen Schatten */
  const liste=scheu?['tauch','kopf','tauch','ruecken']:LAGEN[name]??['schwimmt','kopf','schwimmt','tauch'];
  const u=t/DAUER+phase*3.7,n=Math.floor(u),f=(u-n)*DAUER,ab=Math.floor(hash(Math.round(phase*1000),7,311)*liste.length),wahl=i=>liste[(((i+ab)%liste.length)+liste.length)%liste.length];   // der Reihe nach, jedes Tier fängt woanders an
  const jetzt=wahl(n),L=LAGE[jetzt];
  if(still)return {h:{art:'wasser',sicht:L.sicht,kopf:L.kopf??0,bild:0}};
  const ein=wahl(n-1)===jetzt?1:Math.min(1,f/WECHSEL),aus=wahl(n+1)===jetzt?1:Math.min(1,(DAUER-f)/WECHSEL),sicht=Math.round(L.sicht*Math.min(ein,aus));
  const out={h:{art:'wasser',sicht,kopf:sicht?L.kopf??0:0,bild:sicht&&!L.kopf?bild:bild&1}};
  if(L.blas&&f>1&&f<5.4){const q=((f-1)%2.2)/1.5;if(q<1)out.blas=q}
  if(L.sprung){const q=(f-2.4)/SPRUNG;
    if(q>=0&&q<1){out.h={art:'wasser',frei:true,sicht:6,bild:0};out.hoch=Math.round(Math.sin(q*Math.PI)*24-3);out.dreh=(.5-q)*1.5}
    const p=q<.35?q/.35:(q-.92)/.45;if(p>=0&&p<1){out.platsch=p;out.platschX=q<.35?.5:-.5}}
  return out;
}

/* Haltung anwenden: zeichne(o) malt das Tier, h ist {art, bild}. art: gehen, liegen, kopf, fliegen, schwimmen, steht */
export function haltung(o,zeichne,h){
  if(!h||h.art==='steht'){zeichne(o);return}
  const z=fange(o,zeichne);
  const neu=h.art==='gehen'?gehen(z,h.bild):h.art==='liegen'?liegen(z):h.art==='kopf'?kopfRunter(z)
    :h.art==='fliegen'?fliegen(z,h.bild,{fluegel:h.fluegel!==false,ohne:h.ohne}):h.art==='schwimmen'?schlaengeln(z,h.bild):h.art==='wasser'?imWasser(z,h):z;
  male(o,neu);
}

/* Tiere, deren zweites Bild schon den Kopf senkt (grasen, picken, gründeln). Die übrigen senken ihn über kopfRunter. */
export const KOPF_UNTEN=new Set(['Islandpferd','Kranich','Hirsch','Dromedar','Wildschwein','Reh','Ziege','Steinbock','Schafe','Ente','Reiher','Storch']);
/* Wer seine Flügel schon im Bild hat, bekommt keinen zweiten */
export const EIGENE_FLUEGEL=new Set(['Libellen','Glühlibellen','Meganeura','Fee','Feenmotten','Greif','Schneegreif']);
/* Was beim Fliegen zurückbleibt: Ast, Pfahl oder Schilf, auf dem der Vogel sitzt. Schlüssel ist der Name oder die Vorlage (Fantasy). */
const rgb=f=>{const n=parseInt(f.slice(1),16);return [n>>16,(n>>8)&255,n&255]};
const holz=f=>{if(!HEX.test(f))return false;const [r,g,b]=rgb(f);return r>=g&&g>=b&&r-b>20&&hell(f)<175};
const libelle=f=>{if(!HEX.test(f))return true;const [r,,b]=rgb(f);return hell(f)>170||b>r+20};
export const AST={
  'Specht':z=>holz(z.f),
  'Eule':z=>z.y>=-3,'Schneeeule':z=>z.y>=-3,'Eisvogel':z=>z.y>=-10,
  'Papagei':z=>z.y>=-9&&holz(z.f),'Libellen':z=>!libelle(z.f)
};
/* Tiere, die von vorn zu sehen sind: sie senken den Kopf nicht und legen sich nicht hin */
export const VON_VORN=new Set(['Moorfrosch','Specht','Eule','Schneeeule','Weise Eule','Waldgeist','Moorgeist','Eisvogel','Papagei','Frosch','Froschkönig','Kröte mit Krone','Qualle','Seestern','Yeti']);
