/* Lichtebene (Paket 4, seit Paket 9 fließend, seit Paket 21c nach dem Stiltest Lagerfeuer).
   tod ist entweder einer der vier alten Namen (TAGESZEIT, für Musterbogen und Tests) oder ein Zustand aus
   lichtZustand() in tageszeit.js mit denselben Feldern, berechnet aus dem Sonnenstand.

   Seit Paket 21c: Statt einer Tönung über allem bekommt jedes Gebiet eine Lichtkarte in Kunstpixeln (2 x 2 Kartenpixel).
   Sie wird mit "multiply" über das fertige Bild gelegt. Darin stecken Sonne und Himmel getrennt (lichtFarben),
   Dunkel unter Kronen und am Waldrand (Deckung aus boden.js), Glut von Lava, Pilzen und Kristallen und die Lichtinseln
   um Feuer, Fenster und Laternen in Stufen mit Rasterung (Bayer 4 x 4). Die Karte wird nur neu gerechnet, wenn sich
   das Licht merklich ändert oder neue Lampen dazukommen. Pro Bild bleibt ein drawImage je Gebiet, dazu das Flackern der Feuer. */
import {lichtFarben} from './tageszeit.js';
import {GEBIET_B,GEBIET_H} from './lage.js';

/* Je Tageszeit: Tönung (nur noch für Werkzeuge), Stärke der Lichter, Feinheiten (Glühwürmchen, Glitzern, Tau, Vogel, Nebel) */
export const TAGESZEIT={
  morgen:{toenung:[255,185,140,.14],lichter:.35,fly:.25,glitzern:.9,tau:1,vogel:1,nebel:[225,205,215],nebelK:1.3,licht:lichtFarben(4,true)},
  tag:{toenung:[255,238,190,.05],lichter:0,fly:0,glitzern:1,tau:0,vogel:1,nebel:[190,205,185],nebelK:.5,licht:lichtFarben(30)},
  abend:{toenung:[255,130,60,.2],lichter:.8,fly:.7,glitzern:.6,tau:0,vogel:0,nebel:[205,165,175],nebelK:1,licht:lichtFarben(4)},
  nacht:{toenung:[40,55,140,.42],lichter:1,fly:1,glitzern:.4,tau:0,vogel:0,nebel:[125,120,195],nebelK:1.1,sterne:.8,licht:lichtFarben(-20,false,.5)}
};

/* Zustand zu tod: Objekt bleibt, Name wird nachgeschlagen */
export const zustandVon=tod=>tod&&typeof tod==='object'?tod:TAGESZEIT[tod]??TAGESZEIT.tag;
export const lichtVon=T=>T.licht??TAGESZEIT.tag.licht;

const UB=GEBIET_B/2,UH=GEBIET_H/2,N=UB*UH;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
export const STUFEN=6;
const bay=(u,v)=>BAYER[(v&3)*4+(u&3)];

export const farbeAus=s=>{const f=(s??'255,205,130').split(',').map(Number),m=Math.max(...f)||1;return f.map(v=>v/m)};
/* Reichweite und Stärke einer Lampe. Feuer und offene Flammen (flackern ab .3) reichen weiter. */
export const reichweite=l=>Math.max(30,Math.min(120,l.r*(l.flackern>=.3?5.2:4.2)));
const staerke=l=>l.flackern>=.3?1.1:.85;

/* Weichzeichnen (Kastenfilter, waagrecht und senkrecht), eine Ebene */
function weich(a,w,h,r){
  const t=new Float32Array(a.length),o=new Float32Array(a.length),k=1/(2*r+1);
  for(let y=0;y<h;y++){const z=y*w;let s=0;for(let x=-r;x<=r;x++)s+=a[z+Math.max(0,Math.min(w-1,x))];
    for(let x=0;x<w;x++){t[z+x]=s*k;s+=a[z+Math.min(w-1,x+r+1)]-a[z+Math.max(0,x-r)]}}
  for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.max(0,Math.min(h-1,y))*w+x];
    for(let y=0;y<h;y++){o[y*w+x]=s*k;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}
  return o;
}

/* Einmal je Boden: Deckung weich ausgelaufen (Waldrand wird nach außen dunkler), Glut als Schein um die Quelle */
export function bereite(b){
  if(b.deckW!==undefined)return;
  if(!b.deck){b.deckW=null;b.emitW=null;return}
  const d=new Float32Array(N);for(let i=0;i<N;i++)d[i]=b.deck[i]/255;
  b.deckW=weich(weich(d,UB,UH,4),UB,UH,3);
  for(let i=0;i<N;i++)b.deckW[i]=Math.max(b.deckW[i],d[i]*.85);   // unter der Krone selbst bleibt es dunkel
  if(!b.emit){b.emitW=null;return}
  const e=new Float32Array(N*3);
  for(let k=0;k<3;k++){const a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=b.emit[i*3+k]/255;
    const w=weich(weich(a,UB,UH,5),UB,UH,4);for(let i=0;i<N;i++)e[i*3+k]=Math.min(1.2,w[i]*3+a[i]*.6)}
  b.emitW=e;
}

/* Lampen in der Nähe eines Gebiets (auch die der Nachbarn, damit Licht über die Grenze reicht), in Pixeln relativ zum Gebiet */
export function lampenNah(alle,ox,oy){
  const aus=[];
  for(const l of alle){const R=reichweite(l);
    if(l.x+R<ox||l.y+R<oy||l.x-R>ox+GEBIET_B||l.y-R>oy+GEBIET_H)continue;aus.push({...l,x:l.x-ox,y:l.y-oy})}
  return aus;
}
export const lampenSchluessel=ls=>ls.map(l=>`${Math.round(l.x)},${Math.round(l.y)},${l.r},${l.farbe??''},${l.flackern}`).join(';');
const q2=v=>Math.round(v*40);
export const lichtSchluessel=L=>[...L.offen,...L.deck,L.lampen,L.glut].map(q2).join(',')+`|${LICHTART.fein}${LICHTART.raster?'r':'w'}${LICHTART.stufen}`;
/* Ist das Licht so hell wie am Mittag, braucht es keine Karte (spart auf dem iPhone die ganze Mischung) */
export const mittaghell=L=>L.offen.every(v=>v>.985)&&L.deck.every(v=>v>.97)&&L.lampen<.01;

/* Die Lichtkarte eines Gebiets. alt: die vorige Karte, deren Flächen wiederverwendet werden. */
/* rand: Seiten, an denen Unerforschtes anschließt ({o,u,l,r}), aussen: Licht dort (0 bis 1 je Farbe).
   Zu diesen Seiten läuft die Karte weich in das Licht draußen aus, sonst gibt es an der Gebietsgrenze eine Kante. */
const AUSLAUF=14;
/* Seit v158 (Bruch im Nebel, Zauberland, Zoom 6): Wo unter dem Nebel die Ahnung der Landschaft liegt (Zauberland, Urzeit, Meer), ist es
   draußen hell wie freies Land. Reichte dunkler Wald bis an den Rand des Gebiets, brach das Licht dort auf 28 Kartenpixeln ab, als Rechteck
   im Nebel. Dort läuft das Licht jetzt über gut drei Kacheln aus, so weit wie der Boden selbst durchsichtig wird. */
export const AUSLAUF_AHNUNG=56;
/* Seit 21c (nach dem Blick am iPhone): wie fein das Licht ist. fein 1: ein Lichtpunkt je Kunstpixel (2 x 2 Kartenpixel),
   fein 2: ein Lichtpunkt je Kartenpixel wie Fassung B im Stiltest. raster: Stufen mit Bayer-Rasterung, sonst Stufen ohne Raster. */
export const LICHTART={fein:1,raster:false,stufen:40,weich:true};   // entschieden 2026-12-10: fein und fast weich in allen Welten (Fassung 4)
/* weich: die Karte wird beim Zeichnen weich vergrößert. Ohne Raster sieht das aus wie fein 2, kostet aber ein Viertel. */
const zwischen=(a,w,h,x,y,k,kn)=>{   // weich zwischen den Kunstpixeln gelesen
  const fx=Math.max(0,Math.min(w-1,x)),fy=Math.max(0,Math.min(h-1,y)),x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(w-1,x0+1),y1=Math.min(h-1,y0+1),tx=fx-x0,ty=fy-y0;
  const g=(xx,yy)=>a[(yy*w+xx)*kn+k];
  return (g(x0,y0)*(1-tx)+g(x1,y0)*tx)*(1-ty)+(g(x0,y1)*(1-tx)+g(x1,y1)*tx)*ty};
/* Deckung und Glut in der Auflösung des Lichts, je Boden einmal gerechnet (bei fein 2 weich hochgerechnet) */
function fein(b,F){
  if(F===1)return {D:b.deckW,E:b.emitW,dk:1,ek:1};
  if(b.feinF===F)return b.fein;
  /* in Bytes abgelegt (Deckung mal 255, Glut mal 200), sonst bis zu 4 MB je Gebiet */
  const BW=UB*F,BH=UH*F,D=b.deckW?new Uint8Array(BW*BH):null,E=b.emitW?new Uint8Array(BW*BH*3):null;
  for(let v=0;v<BH;v++){const sy=(v+.5)/F-.5;for(let u=0;u<BW;u++){const sx=(u+.5)/F-.5,i=v*BW+u;
    if(D)D[i]=Math.round(zwischen(b.deckW,UB,UH,sx,sy,0,1)*255);
    if(E)for(let k=0;k<3;k++)E[i*3+k]=Math.round(Math.min(1.2,zwischen(b.emitW,UB,UH,sx,sy,k,3))*200)}}
  b.feinF=F;b.fein={D,E,dk:1/255,ek:1/200};return b.fein;
}
export function lichtKarte(b,lampen,L,alt=null,rand=null,aussen=null,auslauf=AUSLAUF){
  bereite(b);
  const F=LICHTART.fein,BW=UB*F,BH=UH*F,BN=BW*BH,P=2/F;   // P: Kartenpixel je Lichtpunkt
  const passt=cv=>cv&&cv.width===BW&&cv.height===BH?cv:null;
  const mulCv=passt(alt?.mul)??Object.assign(document.createElement('canvas'),{width:BW,height:BH});
  const mc=mulCv.getContext('2d'),img=mc.createImageData(BW,BH),m=img.data;
  const acc=new Float32Array(BN*3),[or,og,ob]=L.offen,[dr,dg,db]=L.deck;
  const {D,E,dk,ek}=fein(b,F),g=L.glut*ek;
  for(let i=0;i<BN;i++){const w=D?D[i]*dk:0;
    acc[i*3]=or+(dr-or)*w;acc[i*3+1]=og+(dg-og)*w;acc[i*3+2]=ob+(db-ob)*w;
    if(E){acc[i*3]+=E[i*3]*g;acc[i*3+1]+=E[i*3+1]*g;acc[i*3+2]+=E[i*3+2]*g}}
  const AL=auslauf*F;
  if(rand&&aussen&&(rand.o||rand.u||rand.l||rand.r))for(let v=0;v<BH;v++)for(let u=0;u<BW;u++){
    const d=Math.min(rand.l?u:1e9,rand.r?BW-1-u:1e9,rand.o?v:1e9,rand.u?BH-1-v:1e9);if(d>=AL)continue;
    const t=1-(d+.5)/AL,w=t*t*(3-2*t),i=(v*BW+u)*3;
    for(let k=0;k<3;k++)acc[i+k]+=(aussen[k]-acc[i+k])*w}
  let ueber=false;const ST=LICHTART.raster?STUFEN:LICHTART.stufen;
  if(L.lampen>.01)for(const l of lampen){
    const R=reichweite(l)/P,cx=l.x/P,cy=l.y/P,I=staerke(l)*L.lampen*(l.flackern>=.3?.9:1),f=farbeAus(l.farbe);
    const u0=Math.max(0,Math.floor(cx-R)),u1=Math.min(BW-1,Math.ceil(cx+R)),v0=Math.max(0,Math.floor(cy-R/1.2)),v1=Math.min(BH-1,Math.ceil(cy+R/1.2));
    for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){const d=Math.hypot(u+.5-cx,(v+.5-cy)*1.2);if(d>=R)continue;
      let q=I*(1-d/R)**2;q=LICHTART.raster?Math.floor(q*ST+bay(u,v))/ST:Math.round(q*ST)/ST;if(q<=0)continue;
      const i=(v*BW+u)*3;acc[i]+=f[0]*q;acc[i+1]+=f[1]*q;acc[i+2]+=f[2]*q;ueber=true}}
  if(E&&L.glut>.3)ueber=true;
  let addCv=null,ad=null;
  if(ueber){addCv=passt(alt?.add)??Object.assign(document.createElement('canvas'),{width:BW,height:BH});ad=addCv.getContext('2d').createImageData(BW,BH)}
  for(let i=0;i<BN;i++){const j=i*4;
    for(let k=0;k<3;k++){const v=acc[i*3+k];m[j+k]=v>=1?255:Math.round(v*255);if(ad&&v>1)ad.data[j+k]=Math.round(Math.min(1,v-1)*120)}
    m[j+3]=255;if(ad)ad.data[j+3]=255}
  mc.putImageData(img,0,0);
  if(addCv)addCv.getContext('2d').putImageData(ad,0,0);
  return {mul:mulCv,add:addCv};
}

/* Flackern eines Feuers: ein Schein in Stufen, der in jedem Bild mit "lighter" dazukommt, je nach Flamme stärker oder schwächer */
const scheine=new Map();
function schein(R,farbe){
  const F=LICHTART.fein,key=`${R}|${farbe}|${F}|${LICHTART.raster}|${LICHTART.stufen}`;let cv=scheine.get(key);if(cv)return cv;
  const r=Math.ceil(R/2*F),w=r*2+1,f=farbeAus(farbe);cv=document.createElement('canvas');cv.width=w;cv.height=w;
  const c=cv.getContext('2d'),img=c.createImageData(w,w);
  for(let v=0;v<w;v++)for(let u=0;u<w;u++){const d=Math.hypot(u-r,(v-r)*1.2);if(d>=r)continue;
    let q=(1-d/r)**2;q=LICHTART.raster?Math.floor(q*STUFEN+bay(u,v))/STUFEN:Math.round(q*LICHTART.stufen)/LICHTART.stufen;if(q<=0)continue;const j=(v*w+u)*4;
    img.data[j]=f[0]*255;img.data[j+1]=f[1]*255;img.data[j+2]=f[2]*255;img.data[j+3]=q*255}
  c.putImageData(img,0,0);scheine.set(key,cv);return cv;
}
/* Seit 21c (Wunsch des Nutzers): Lampen, die kein Feuer sind, leben. Alle 7 bis 13 Sekunden wählt jede Lampe neu,
   wie sie gerade scheint: ruhig, leise glimmen, langsam pulsieren oder kurz flackern. Ergebnis 0 (wie in der Lichtkarte)
   bis 1 (heller). Jede Art beginnt und endet weich bei 0, so springt beim Wechsel nichts. */
const zufall=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};
export function lampenTakt(l,zeit){
  const dauer=7+6*zufall(l.x,l.y,1),t=zeit+dauer*zufall(l.x,l.y,2),abschnitt=Math.floor(t/dauer),im=t-abschnitt*dauer;
  const w=zufall(l.x+abschnitt,l.y,3),p=zufall(l.x,l.y,4)*6.28;
  const ein=Math.max(0,Math.min(1,im/1.5,(dauer-im)/1.5));
  if(w<.4)return 0;                                                                        // ruhig
  if(w<.65)return ein*(.35+.25*Math.sin(im*1.7+p)+.12*Math.sin(im*4.3+p*2));                  // glimmen
  if(w<.85)return ein*.85*(.5-.5*Math.cos(im*2.4));                                          // pulsieren
  if(im<.3||im>2.4)return 0;                                                                  // kurz flackern, dann wieder ruhig
  const k=Math.floor(im*14);return zufall(k,l.x,abschnitt)<.4?0:.5+.5*zufall(l.y,k,5);
}
export function flackern(c,lampen,L,zeit,still){
  if(L.lampen<.05)return;
  const alt=c.globalCompositeOperation;c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=!!LICHTART.weich;
  for(const l of lampen){
    let a,R;
    if(l.flackern>=.3){const t=zeit+l.x*.013+l.y*.007,fl=still?.5:.5+.25*Math.sin(t*11.3)+.15*Math.sin(t*6.1+2)+.1*Math.sin(t*17.7);
      a=Math.max(0,fl)*.22;R=reichweite(l)*.8}
    else{if(still)continue;const m=lampenTakt(l,zeit);if(m<=0)continue;
      a=.16*m;R=reichweite(l)*.6}
    if(a<=0)continue;
    const s=schein(Math.round(R),l.farbe);
    c.globalAlpha=a*L.lampen;
    c.drawImage(s,Math.round((l.x-R)/2)*2,Math.round((l.y-R/1.2)/2)*2,s.width*2/LICHTART.fein,s.height*2/LICHTART.fein)}
  c.globalAlpha=1;c.globalCompositeOperation=alt;
}

/* Kleiner leuchtender Kern einer Lampe (Fenster, Laterne, Flamme), nach der Lichtkarte gezeichnet, damit er nicht mit dunkelt */
export function kerne(c,lampen,L,zeit,still){
  if(L.lampen<.05)return;
  const alt=c.globalCompositeOperation;c.globalCompositeOperation='lighter';
  for(const l of lampen){const f=farbeAus(l.farbe),fl=still?1:l.flackern>=.3?.8+.2*Math.sin(zeit*9+l.x):1+.35*lampenTakt(l,zeit);
    const col=`rgb(${f.map(v=>Math.round(110*v)).join(',')})`,x=Math.round(l.x/2)*2,y=Math.round(l.y/2)*2;
    c.fillStyle=col;c.globalAlpha=.22*L.lampen*fl;c.fillRect(x-4,y-2,8,4);c.fillRect(x-2,y-4,4,8);
    c.globalAlpha=.4*L.lampen*fl;c.fillRect(x-2,y-2,4,4)}
  c.globalAlpha=1;c.globalCompositeOperation=alt;
}
