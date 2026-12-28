/* Boden eines Gebiets (Paket 4): ein Ausschnitt der festen Weltkarte (growth/weltkarte.js).
   Weil alles aus derselben Rechnung für die ganze Welt kommt, passen benachbarte Gebiete nahtlos aneinander.
   Zu noch nicht entdeckten Gebieten hin wird der Rand weich durchsichtig: darunter liegt der Wald mit Nebel.
   Gezeichnet wird in Einheiten von 2 Pixeln (16 Einheiten pro Kachel), wie im Stiltest bei 32-px-Kacheln.

   Liefert außerdem, wo gebaut werden kann: drei Bauplätze für Bauwerke, eine Reihe kleiner Plätze für Pflanzen,
   Tiere und Überraschungen, und Punkte für die Feinheiten (Glitzern auf dem Wasser, Gras im Wind, Glühwürmchen). */
import {hash,vn} from './rauschen.js';
import {mulberry32,fnv1a} from '../growth/zufall.js';
import {GEBIET_B,GEBIET_H,KACHELN_B,KACHELN_H,KACHEL} from './lage.js';
import {gelaende,KB,KH,aktuelleKarte,meerBild,rohHoehe,felsig,vulkanBei} from '../growth/weltkarte.js';
const OHNE_WINTER=new Set(['urzeit','meer']);
import {wegZwischen,landTeile,wegTeile,bootStellen,planeGebiet,bodenArt,abstandZuLinie,feldVon} from './plaetze.js';
import {baum as baumZeichnen,groesseVon,stufeAusTagen,REIHE} from '../sprites/krone.js';

const UB=GEBIET_B/2, UH=GEBIET_H/2;
const BLUETEN=[[156,116,200],[244,241,230],[240,201,58],[200,162,224]];   // 288 x 240 Einheiten
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const PAL=Object.fromEntries(Object.entries({
  wiese:['#6f9b3d','#5c8833','#88b04c','#4b7329','#a9a752'],
  wald:['#1d3d27','#16301f','#244a2e','#102418','#2f5a2c'],
  waldSchnee:['#1f3a30','#18302a','#2a4a3c','#e8eef2','#c6d3de'],
  wasser:['#3e7ca5','#2e638b','#6fa9cb','#e2f4ff'],
  meer:['#2f6f93','#255a7c','#4f92b8','#d8f0fb'],
  ufer:['#9d8656','#87714a'],
  sand:['#e2cf9a','#d3bd84','#efe0b2','#c4ab70'],
  erde:['#b89d6b','#a3895c','#cbb282'],
  schnee:['#e8eef2','#d6e0e8','#f7f9fb','#c6d3de'],
  /* Seit Paket 15b: Waldboden in einer Schneise, Moos, Erde und Nadeln */
  waldboden:['#4d6a2e','#43602a','#5a7634','#6b5a36','#7d6a40'],
  /* Seit Paket 18: trockener Waldboden der Urzeit, Laub, Nadeln und Erde in Braun und Ocker */
  waldbodenTrocken:['#8a6e44','#7a603a','#9a7c4e','#5e4a30','#6e7a3a'],
  eis:['#b9d4e2','#dbeaf2','#9fc0d2'],
  fels:['#8d887d','#68645b','#aca79c'],
  feld:['#c9a94a','#b08f38','#d8bd62','#7a8a3a'],
  nebel:['#c8c4d8']
}).map(([k,v])=>[k,v.map(hx)]));

/* Seit Paket 21d (Stiltest Lagerfeuer, Baustein "Dichter Boden" und "Farbtemperatur"): die Wiese als Farbreihe von kühl und dunkel
   nach warm und hell. Die Stufen gehen gerastert ineinander über (Bayer 4 x 4), wie in Pixelspielen. Alle Stufen bleiben heller als
   die Baumkronen am Waldrand (Helligkeit über 78), sonst hielte jahreszeitfarben.js die Wiese für Laub und streute im Winter Schnee darauf. */
const GRAS=['#4b7a4a','#5c8c45','#6f9d43','#86ae47','#a0c052','#bccf66'].map(hx);
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const bay=(x,y)=>BAYER[(y&3)*4+(x&3)];
/* Wie dicht der Boden besetzt ist (1 wie im Stiltest, kleiner ruhiger). Zum Vergleichen in der Werkstatt einstellbar. */
export const BODEN={dichte:(()=>{try{const v=localStorage.getItem('lichtung-boden-dichte');return v==null?1:+v}catch{return 1}})()};   // nur zum Vergleichen, ohne Merker 1
function grasStufe(X,Y,UX,UY,hang=0){
  const t=hang+1.55+vn(X*.3+310,Y*.3+310)*2.3+(vn(X*1.1+320,Y*1.1+320)-.5)*.9+(bay(UX,UY)-.5)*.4;   // Raster nur in einem schmalen Saum an jeder Stufe, sonst wirkt es wie ein Netz
  return GRAS[Math.max(0,Math.min(4,Math.floor(t)))];
}
const heller=(c,k,trocken=false)=>mix(c,k>0?(trocken?[246,232,186]:[220,232,128]):(trocken?[96,70,42]:[34,70,58]),Math.abs(k));
/* Büschel (l hell, m mittel), Fußpunkt unten. Drei Formen wie im Stiltest, eine kleine dazu. */
const BUESCHEL=[['.l.l','lmlm','.mm.'],['l..l','.lm.','.mm.'],['..l.','l.m.','.mml'],['.l.','lml']];
const BLUMENFARBEN=[[242,211,74],[244,241,230],[239,143,180],[154,143,240],[224,83,63],[176,123,224]];
/* Seit 21d: jede Bodenart besetzt anders. typ im Bild ist der Index hier (0 frei lassen).
   rampe: Farbreihe der Wiese als Grund (sonst färbt das Merkmal selbst), kiesel, bueschel, blumen: Anteil der Zellen, farben der Blumen. */
const BESATZ=[null,
  {rampe:true,kiesel:.3,bueschel:.5,blumen:.38,farben:BLUMENFARBEN},                                                  // 1 Wiese
  {rampe:false,kiesel:0,bueschel:0,blumen:0},                                                                          // 2 Höhenlinie (nur Nachbar)
  {rampe:true,kiesel:.12,bueschel:.42,blumen:.3,farben:[[236,120,196],[96,226,214],[200,170,255],[250,240,214]]},     // 3 Zauberwald
  {rampe:false,kiesel:.34,bueschel:.36,blumen:.08,farben:[[230,196,90],[214,120,70],[240,226,190]],trocken:true},     // 4 Steppe
  {rampe:true,kiesel:.18,bueschel:.45,blumen:.42,farben:[[240,150,200],[250,226,120],[250,246,236],[236,96,90]]},     // 5 Insel
  {rampe:false,kiesel:.22,bueschel:.06,blumen:0,trocken:true},                                                         // 6 Wüste
  {rampe:true,kiesel:.14,bueschel:.55,blumen:.06,farben:[[232,206,110],[240,240,220]]},                             // 7 Farn und Urwald
  {rampe:false,kiesel:.55,bueschel:.13,blumen:.16,farben:[[214,84,140],[236,200,96]],trocken:true},                    // 8 Asche am Vulkan (v161)
  {rampe:true,kiesel:.14,bueschel:.4,blumen:.1,farben:[[250,246,236],[240,206,90]]},                                  // 9 Heide
  {rampe:true,kiesel:.12,bueschel:.4,blumen:.22,farben:[[250,246,236],[206,196,240]]},                                // 10 Alter Wald
  {rampe:false,kiesel:.4,bueschel:.1,blumen:.06,farben:[[240,190,80],[232,90,70]],trocken:true},                       // 11 roter Sand
  {rampe:true,kiesel:.1,bueschel:.6,blumen:.4,farben:[[240,120,150],[250,226,120],[250,246,236]]}];                    // 12 Oase
const BESATZ_NACH={zauber:3,steppe:4,insel:5,wueste:6,farn:7,urwald:7,asche:8,heide:9,altwald:10,rotsand:11,oase:12};
/* Farben der Blüten im Boden, damit jahreszeitfarben.js sie im Winter und in der Winterruhe ausblenden kann */
export const BLUETEN_IM_BODEN=new Set();
/* Zweiter Gang über die fertigen Bodenpunkte: Büschel, Blumen in Gruppen und Kiesel. Nur auf Wiese (typ 1), nach Weltpunkten
   gewürfelt, damit Dinge an der Gebietsgrenze im Nachbarn genauso weiterlaufen. */
function dichterBoden(d,dF,typ,gx,gy){
  const k=BODEN.dichte;if(k<=0)return;
  const ox=gx*UB,oy=gy*UH;
  const setz=(ux,uy,col)=>{if(ux<0||uy<0||ux>=UB||uy>=UH)return;const j=uy*UB+ux;if(!typ[j])return;const i=j*4;if(d[i+3]<250)return;
    d[i]=dF[i]=col[0];d[i+1]=dF[i+1]=col[1];d[i+2]=dF[i+2]=col[2]};
  const ton=(ux,uy)=>{ux=Math.max(0,Math.min(UB-1,ux));uy=Math.max(0,Math.min(UH-1,uy));const i=(uy*UB+ux)*4;return [d[i],d[i+1],d[i+2]]};
  const da=(ux,uy)=>ux>=0&&uy>=0&&ux<UB&&uy<UH&&typ[uy*UB+ux]!==2&&typ[uy*UB+ux]>0;
  const pr=(ux,uy)=>BESATZ[typ[Math.max(0,Math.min(UH-1,uy))*UB+Math.max(0,Math.min(UB-1,ux))]]??BESATZ[2];
  /* Kiesel: kleine Steine mit Licht oben links und Schatten darunter */
  {const Z=26;for(let cy=Math.floor((oy-4)/Z);cy<=Math.floor((oy+UH+4)/Z);cy++)for(let cx=Math.floor((ox-4)/Z);cx<=Math.floor((ox+UB+4)/Z);cx++){
    const wx=cx*Z+Math.floor(hash(cx,cy,202)*Z),wy=cy*Z+Math.floor(hash(cx,cy,203)*Z),x=wx-ox,y=wy-oy;if(!da(x,y)||hash(cx,cy,201)>pr(x,y).kiesel*k)continue;
    const gross=hash(cx,cy,204)<.4,rx=gross?2:1,st=PAL.fels;
    for(let v=-1;v<=1;v++)for(let u=-rx;u<=rx;u++){if(Math.abs(u)===rx&&v!==0&&gross)continue;
      setz(x+u,y+v,v<0&&u<=0?st[2]:v>0?st[1]:st[0])}
    for(let u=-rx+1;u<=rx;u++)setz(x+u,y+2,heller(ton(x+u,y+2),-.35,!!pr(x,y).trocken))}}
  /* Büschel */
  {const Z=6;for(let cy=Math.floor((oy-2)/Z);cy<=Math.floor((oy+UH+4)/Z);cy++)for(let cx=Math.floor((ox-5)/Z);cx<=Math.floor((ox+UB+2)/Z);cx++){
    const wx=cx*Z+Math.floor(hash(cx,cy,212)*Z),wy=cy*Z+Math.floor(hash(cx,cy,213)*Z),x=wx-ox,y=wy-oy;if(!da(x,y))continue;
    const P=pr(x,y);if(hash(cx,cy,211)>P.bueschel*k)continue;
    const S=BUESCHEL[Math.floor(hash(cx,cy,214)*BUESCHEL.length)],base=ton(x,y),tr=!!P.trocken;
    for(let r=0;r<S.length;r++)for(let q=0;q<S[r].length;q++){const ch=S[r][q];if(ch==='.')continue;
      setz(x+q,y+r-S.length+1,heller(base,ch==='l'?.42:.18,tr))}
    setz(x+1,y+1,heller(base,-.3,tr));setz(x+2,y+1,heller(base,-.2,tr))}}
  /* Blumen in Gruppen: eine Farbe je Gruppe, Blüte mit Stiel */
  {const Z=44;for(let cy=Math.floor((oy-16)/Z);cy<=Math.floor((oy+UH+16)/Z);cy++)for(let cx=Math.floor((ox-16)/Z);cx<=Math.floor((ox+UB+16)/Z);cx++){
    const mx=cx*Z+hash(cx,cy,222)*Z,my=cy*Z+hash(cx,cy,223)*Z,P=pr(Math.round(mx)-ox,Math.round(my)-oy);
    if(!P.blumen||hash(cx,cy,221)>P.blumen*k)continue;
    const f=P.farben[Math.floor(hash(cx,cy,224)*P.farben.length)];
    const anz=5+Math.floor(hash(cx,cy,225)*7*k),dunkel=mix(f,[60,20,40],.35);
    for(let q=0;q<anz;q++){const w=hash(cx,cy,230+q)*6.283,rr=Math.sqrt(hash(cx,cy,250+q))*9,x=Math.round(mx+Math.cos(w)*rr)-ox,y=Math.round(my+Math.sin(w)*rr*.7)-oy;
      if(!da(x,y))continue;
      setz(x,y,f);setz(x,y+1,heller(ton(x,y+1),-.25));if(q%3===0)setz(x+1,y,dunkel)}
    BLUETEN_IM_BODEN.add(f.join(','));BLUETEN_IM_BODEN.add(dunkel.join(','))}}
}

/* Merkmale eigener Welten (Paket 11a, Fantasy). Vorläufige Färbung, die eigentlichen Grafiken kommen in Paket 11b.
   zauber: Moos mit Türkis und Lichtpunkten, kristall: Fels und Schnee mit Fliederschimmer und Funkeln,
   moor: dunkles Oliv, trübes Wasser, insel: wie das Land der Standardwelt. */
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k].map(Math.round);
/* Neue Landschaften (v161): feste Farben statt Mischungen, damit jahreszeitfarben.js sie erkennt und Schnee darauf legen kann (FELS_OBEN) */
const LANDFARBE=Object.fromEntries(Object.entries({
  asche:['#3a3436','#474042','#554d4d','#655c5a'],
  heide:['#6d4470','#8a568c','#a56ca4','#bf86ba','#7b6a48'],
  torf:['#33271d','#43342a','#554334','#6a5540','#7d8a48'],
  streu:['#3f6632','#527c39','#698f42','#82a44e','#6c5a36'],
  rotsand:['#b4694a','#c67c58','#d59168','#e3a87c','#9c5840']
}).map(([k,v])=>[k,v.map(hx)]));
/* Der Boden im Alten Wald: Farbe im Sommer (streu), dazu dieselbe Stelle im Herbst und im Winter (für jahreszeitfarben.js) */
export const WALDSTREU=new Map();
{const H=['#a8482a','#c96a30','#dc9a3e','#e6bc56','#8a5a30'].map(hx),W=['#54402c','#65502f','#775f3a','#8a7048','#4a3826'].map(hx);
  LANDFARBE.streu.forEach((c,i)=>WALDSTREU.set(c[0]<<16|c[1]<<8|c[2],{herbst:H[i],winter:W[i]}))}
function faerbeMerkmal(col,G,a,n,n2,UX,UY){
  if(G.kraft<1&&bay(UX,UY)*.6+n*.4>G.kraft)return col;   // am Rand einer neuen Landschaft löst sich der Boden gerastert auf
  switch(G.merkmal){
    case 'asche':{
      if(a!=='wiese')return col;
      const P=LANDFARBE.asche,t=1+vn(UX/26+9900,UY/20+9900)*2.6+(bay(UX,UY)-.5)*.5-.6;
      if(n2>.9975)return [226,116,58];
      if(n<.02)return P[0];
      return P[Math.max(0,Math.min(3,Math.floor(t)))];
    }
    case 'quelle':{
      if(n2>.992)return [236,252,248];
      return mix(col,G.tiefe<.25?[190,220,176]:G.tiefe<.5?[104,206,196]:[52,164,178],.72);
    }
    case 'heide':{
      if(a!=='wiese'&&a!=='huegel')return col;
      /* Heidekraut in weichen Polstern: jedes mit Licht oben, dazwischen Gras und sandige Stellen */
      const P=LANDFARBE.heide,d=vn(UX/34+9900,UY/26+9900)*.65+vn(UX/7+9920,UY/5+9920)*.35;
      if(d<.4)return vn(UX/15+9940,UY/11+9940)>.72?P[4]:mix(col,[122,118,66],.35);
      if(d<.435)return P[0];
      const k=vn(UX/3.2+9950,UY/2.4+9950)+(vn(UX/3.2+9950,(UY-2)/2.4+9950)<.45?.12:-.06)+(n-.5)*.25;
      return P[k>.74?3:k>.5?2:k>.3?1:0];
    }
    case 'torf':{
      if(a==='wasser')return n2>.994?[150,166,170]:mix(col,G.tiefe>.5?[34,34,34]:[62,52,42],.66);
      const P=LANDFARBE.torf,t=vn(UX/9+9900,UY/6+9900)*3.4+(bay(UX,UY)-.5)*.5;
      const h=muster(UX,UY,5,95,.2);if(h&&h.dx===0&&h.dy>-3&&h.dy<=0)return P[4];
      return P[Math.max(0,Math.min(3,Math.floor(t)))];
    }
    case 'altwald':{
      if(a==='wald')return mix(col,[52,56,30],.5);
      if(a!=='wiese'&&a!=='huegel')return col;
      /* Moos und Farn: dicht unter den Bäumen und in Mulden, sonst einzelne Flecken. Im Herbst liegt dort Laub (WALDSTREU) */
      const P=LANDFARBE.streu,d=vn(UX/30+9900,UY/24+9900);
      if(hash(UX>>1,UY,96)<(d-.36)*1.25)return P[Math.floor(hash(UX>>1,UY,97)*4.4)];
      return mix(col,[98,128,58],.4);
    }
    case 'rotsand':{
      if(a!=='wiese')return col;
      const P=LANDFARBE.rotsand,w=Math.sin(UX*.22+UY*.8+vn(UX/28+9900,UY/28+9900)*10);
      if(n<.012)return P[4];
      return P[Math.max(0,Math.min(3,Math.floor(1+vn(UX/30+9930,UY/22+9930)*1.9+(w>.9?.7:w<-.93?-.7:0)+(bay(UX,UY)-.5)*.4)))];
    }
    case 'oase':{
      if(a==='wasser'){if(n2>.992)return [236,252,252];return mix(col,[60,180,176],.45)}
      return a==='wiese'?mix(col,[86,150,58],.3):col;
    }
    case 'zauber':{
      if(a==='wald')return mix(col,[40,30,80],.35);
      if(a==='wasser'||a==='meer')return col;
      /* leuchtende Pilze: kleine Gruppen mit Hut und Stiel */
      const pil=muster(UX,UY,7,31,.07);
      if(pil){const {dx,dy,h}=pil,hut=h<.5?[236,120,196]:[96,226,214];
        if(dy===0&&dx===0)return [238,228,206];
        if(dy===-1&&Math.abs(dx)<=1)return dx===-1?mix(hut,[255,255,255],.45):hut;
        if(dy===-2&&dx===0)return mix(hut,[255,255,255],.3);
        if(dy===1&&dx===0)return [44,60,50];
        if(Math.abs(dx)+Math.abs(dy)===2&&dy>=-1)return mix(mix(col,[60,150,140],.38),hut,.35);
      }
      if(n2>.994)return [214,250,240];
      if(n2<.004)return [200,170,255];
      return mix(col,[60,150,140],.38);
    }
    case 'kristall':{
      const kp=kristallPunkt(UX,UY,a,n);if(kp)return kp;
      return mix(col,a==='schnee'?[226,220,252]:[160,148,214],a==='schnee'?.25:.35);
    }
    case 'eiswall':{
      /* Mauerfront: unten drei Reihen dunkler, oben eine helle Kante */
      const unten=kante(UX,UY,'eiswall',1),oben=kante(UX,UY,'eiswall',-1);
      if(unten===1)return [70,110,150];if(unten>0)return [104,150,190];
      if(oben===1)return [246,252,255];
      const r=((UY%5)+5)%5,v=(((UX+(Math.floor(UY/5)%2)*4)%8)+8)%8;
      if(r===0||v===0)return [118,170,206];
      if(r===1)return [214,238,250];
      return n<.08?[236,248,255]:n>.9?[150,196,224]:[176,214,236];
    }
    case 'klippe':{
      const unten=kante(UX,UY,'klippe',1),oben=kante(UX,UY,'klippe',-1);
      if(unten===1)return [52,34,32];if(unten>0)return unten===2?[96,58,48]:[118,72,58];
      if(oben>0&&oben<=2)return [204,146,112];
      if(n<.025)return [58,42,38];
      if(n2>.996)return [236,150,80];
      const sch=((UY%5)+5)%5===0&&n<.6;
      return mix(col,sch?[96,70,66]:[150,104,92],.3);
    }
    case 'moor':{
      if(a==='wasser')return mix(col,[48,66,52],.6);
      const sch=muster(UX,UY,4,51,.12);
      if(sch&&a!=='wald'){const {dx,dy}=sch;if(dx===0&&dy>=-2&&dy<=0)return dy===-2?[116,84,52]:[46,70,40];if(dx===1&&dy===0)return [56,80,44]}
      if(n2>.997)return [190,240,140];
      return mix(col,[66,70,40],.5);
    }
    /* Urzeit (Paket 13): Basalt mit Asche, glühende Lava mit dunkler Kruste, Teer mit Glanz, Sumpf, Farn */
    case 'vulkan':{
      if(n<.02)return [40,34,36];
      if(n2>.995)return [228,120,60];
      const asche=vn(UX/22+4200,UY/22+4200);
      const g=a==='fels'?mix(col,asche>.58?[120,112,110]:[62,56,60],.72):col;
      return ((UY%6)+6)%6===0&&n<.5?mix(g,[34,30,32],.5):g;
    }
    case 'lava':{
      const rd=Math.min(kante(UX,UY,'lava',1)||4,kante(UX,UY,'lava',-1)||4);
      if(rd===1)return [58,40,36];
      if(rd===2)return [170,62,30];
      const t=vn(UX/6+4400,UY/6+4400);
      if(t>.66)return [255,214,120];
      if(n<.06)return [80,40,30];
      return t>.45?[246,140,48]:[214,86,36];
    }
    case 'teer':{
      const rd=Math.min(kante(UX,UY,'teer',1)||4,kante(UX,UY,'teer',-1)||4);
      if(rd===1)return [96,78,52];
      if(n2>.994)return [112,96,78];
      if(n<.05)return [46,38,32];
      return ((UX+UY*3)%11===0)?[40,34,30]:[26,22,22];
    }
    case 'sumpf':{
      if(a==='wasser')return mix(col,[60,84,50],.55);
      const sch=muster(UX,UY,4,61,.13);
      if(sch&&a!=='wald'){const {dx,dy}=sch;if(dx===0&&dy>=-3&&dy<=0)return dy%2?[70,110,48]:[90,130,56];if(dx===0&&dy===-4)return [120,150,70]}
      if(n2>.996)return [220,240,180];
      return mix(col,[70,92,44],.45);
    }
    /* Seit Paket 18: die trockene Urzeit. Steppe mit dürrem Gras in Ocker und Beige, offener Sand mit Rippeln,
       roter Sandstein in Schichten auf den Hügeln. */
    case 'steppe':{
      if(a!=='wiese'&&a!=='huegel')return col;
      const v=vn(UX/40+5700,UY/40+5700);
      let g=v>.62?[206,184,128]:v<.32?[178,152,98]:[193,169,113];
      if(a==='huegel')g=mix(g,[170,138,88],.25);   // seit Paket 27 ohne Höhenlinien, die Höhe zeigt das Licht
      const t=muster(UX,UY,5,81,.11);
      if(t){const {dx,dy,h}=t,f=h<.5?[146,138,70]:[168,150,80];
        if(dy===0&&Math.abs(dx)<=1)return mix(f,[110,96,56],.3);
        if(dy===-1&&Math.abs(dx)===1)return f;if(dy===-2&&dx===0)return mix(f,[220,206,150],.35)}
      if(n<.03)return [150,128,92];
      if(n2>.997)return [228,212,164];
      return g;
    }
    case 'wueste':{
      if(a!=='wiese')return col;
      const r=Math.sin(UX*.32+UY*.95+vn(UX/30+5800,UY/30+5800)*9);
      if(r>.93)return [203,177,121];
      if(r>.86)return [236,218,170];
      if(n<.015)return [176,150,108];
      if(n2>.998)return [244,232,196];
      return vn(UX/18+5900,UY/18+5900)>.55?[226,205,152]:[216,193,138];
    }
    case 'sandstein':{
      /* Roter Sandstein: weiche, wellige Schichten aus Rauschen, ein paar feine Risse, helle und dunkle Flecken.
         Kein Raster, sonst sieht es nach Holz oder Mauer aus. */
      const st=vn(UX/34+6000,UY/7+vn(UX/60+6050,UY/60)*4);
      let f=mix([194,140,94],[156,104,68],st);
      const q=vn(UX/7+6100,UY/7+6100);
      if(q>.72)f=mix(f,[220,172,124],.45);else if(q<.22)f=mix(f,[120,80,54],.35);
      if(Math.abs(vn(UX/14+6200,UY/3+6200)-.5)<.012)return [118,78,52];
      if(n<.02)return [120,80,54];
      if(n2>.996)return [230,190,146];
      return f;
    }
    case 'farn':
    case 'urwald':{
      if(a==='wald')return mix(col,[30,60,20],.25);
      if(a==='wasser'||a==='meer')return col;
      /* Farnwedel: kleine Fächer am Boden */
      const f=muster(UX,UY,6,71,.12);
      if(f){const {dx,dy,h}=f,c=h<.5?[70,130,40]:[96,150,52];
        if(dy===0&&Math.abs(dx)<=2)return mix(c,[30,60,20],.3);
        if(dy===-1&&Math.abs(dx)===1)return c;if(dy===-2&&dx===0)return mix(c,[200,230,140],.3);
        if(dy===-1&&Math.abs(dx)===3)return c}
      return mix(col,[74,120,40],.3);
    }
    /* Meer (Paket 14): Riff mit Korallenflecken im hellen Wasser, Kelp als dunkle Bänder, türkise Lagune, weiße Kreide */
    case 'riff':{
      if(a!=='meer'&&a!=='wasser')return col;
      const k=muster(UX,UY,5,81,.16);
      if(k&&(G.riff==null||k.h*3%1<G.riff*1.1)){const {dx,dy,h}=k,f=h<.33?[232,112,138]:h<.66?[240,160,80]:[168,104,200];
        if(Math.abs(dx)+Math.abs(dy)<=1)return dy===-1?mix(f,[255,255,255],.3):f}
      if(n2>.993)return [224,246,252];
      return G.riff!=null?col:mix(col,[60,170,190],.45);   // Meer 2: die Farbe steckt schon in meerFarbe
    }
    case 'kelp':{
      if(a!=='meer'&&a!=='wasser')return col;
      const band=Math.sin(UX*.5+vn(UX/10+4600,UY/10+4600)*5);
      if(G.kelp!=null){const s=band>.55?.55:band>.35?.3:0;return s?mix(col,[44,100,60],s*G.kelp):col}
      if(band>.55)return mix(col,[40,96,52],.55);
      if(band>.35)return mix(col,[70,120,60],.35);
      return mix(col,[20,60,70],.2);
    }
    case 'lagune':{
      if(a==='wasser'||a==='meer'){if(n2>.992)return [236,252,252];return mix(col,[70,196,200],.6)}
      if(a==='strand'&&n2>.993)return [246,214,226];
      return col;
    }
    case 'kreide':{
      const unten=kante(UX,UY,'kreide',1);
      if(unten===1)return [150,144,132];if(unten===2)return [196,190,178];
      if(n<.02)return [170,164,150];
      if(n2>.996)return [110,150,80];
      return ((UY%5)+5)%5===0&&n<.5?[214,208,196]:mix(col,[236,232,222],.75);
    }
    /* Seit Paket 17: Vulkaninsel. Schwarzer Sand, dunkle Erde mit kräftigem Grün, ab und zu ein Brocken Lava im Gras */
    case 'vulkaninsel':{
      if(a==='strand'){if(n2>.994)return [200,196,190];return mix(col,n<.5?[52,48,52]:[70,66,70],.82)}
      if(a==='wiese'){if(n2>.992)return [62,56,60];if(n2>.986)return [216,64,64];return mix(col,[58,96,40],.4)}
      return col;
    }
    case 'insel':{
      if(a==='strand'&&n2>.992)return n<.5?[246,206,220]:[250,246,236];
      if(a==='wiese'&&n2>.985)return n<.5?[240,150,200]:[250,226,120];
      return col;
    }
    default:return col;
  }
}
function kristallPunkt(UX,UY,a,n){
  const k=muster(UX,UY,6,41,.06);
  if(k&&a!=='wald'){const {dx,dy,h}=k,f=h<.5?[[252,242,255],[196,164,244],[132,100,206]]:[[240,252,255],[160,218,246],[92,150,206]];
    if(dx===0&&dy>=-3&&dy<=0)return f[dy<=-3?0:dy<=-1?1:2];
    if(dx===1&&dy>=-1&&dy<=0)return f[dy===-1?1:2];
    if(dx===-1&&dy===0)return f[1];
    if(dx===-1&&dy>=-2&&dy<=-1)return [70,62,112];
  }
  if(n<.012)return [236,226,255];
  return null;
}
/* Seit Paket 27: auf dem neuen Fels bleiben von den Merkmalen nur die kleinen Dinge (Kristalle, Glut, Grasflecken auf der Kreide) */
function felsDeko(col,G,n,n2,UX,UY){
  switch(G.merkmal){
    case 'kristall':return kristallPunkt(UX,UY,'fels',n)??col;
    case 'vulkan':return n2>.995?[228,120,60]:col;
    case 'klippe':return n2>.996?[236,150,80]:col;
    case 'kreide':return n2>.996?[110,150,80]:col;
    default:return col;
  }
}
/* Wie weit (in Bildpunkten, 1 bis 3) die Kante des Merkmals in Richtung r (1 unten, -1 oben) entfernt ist, sonst 0 */
function kante(UX,UY,m,r){for(let k=1;k<=3;k++)if(gelaende(UX/16,(UY+r*k)/16).merkmal!==m)return k;return 0}
/* Ein kleines Ding pro Zelle (Pilz, Kristall, Schilf): Lage im Bild relativ zu seinem Fußpunkt, oder null */
function muster(UX,UY,z,saat,dichte){
  const cx=Math.floor(UX/z),cy=Math.floor(UY/z);
  if(hash(cx,cy,saat)>=dichte)return null;
  const px=cx*z+1+Math.floor(hash(cx,cy,saat+1)*(z-2)),py=cy*z+2+Math.floor(hash(cx,cy,saat+2)*(z-3));
  return {dx:UX-px,dy:UY-py,h:hash(cx,cy,saat+3)};
}

/* ---------- Ufer und Wasser (Paket 21e, nach dem Baustein "Uferkante" im Stiltest Lagerfeuer) ---------- */
/* Seit 21e: auf Wasser und Sand stehen am Rand zum Unerforschten keine Baumkronen (vorher zog sich eine Baumreihe durchs Meer) */
const OHNE_KRONE=new Set(['meer','wasser','strand']);
/* Farbreihen von flach (hell) nach tief (dunkel). Blau nie schwächer als Grün, sonst hielte jahreszeitfarben.js das Wasser für Wiese. */
const WASSER_REIHE={
  wasser:['#8ccac8','#64b0b0','#46949a','#327a88','#256276','#1b4c62'].map(hx),
  meer:['#92d2dc','#64b6cc','#4498b8','#327ca2','#26648a','#1c5076'].map(hx)};
const istMeer2=()=>{const K=aktuelleKarte();return K.merkmale==='meer'&&K.flut>=2};
/* Seit Paket 37 (Meer 2): die Farbe des Meers an einem Punkt, für offene Gebiete und für das Unerforschte dieselbe. Drei Zwischenstufen je
   Farbe und eine leicht verwackelte Grenze, statt breiter gerasterter Bänder. e: Tiefe 0 bis 1, r: Raster -.5 bis .5 (0 ohne Raster). */
function meerFarbe(G,e,UX,UY,r=0){
  const R=WASSER_REIHE.meer,t=Math.max(0,Math.min(4.999,Math.floor((e*5.2+(vn(UX/9+8600,UY/6+8600)-.5)*.3)*3+r*.7+.5)/3)),k=Math.floor(t);
  let col=mix(R[k],R[k+1],t-k);
  if(G.riff)col=mix(col,[60,170,190],.4*G.riff);
  if(G.kelp)col=mix(col,[24,78,72],.3*G.kelp);
  return col;
}
/* Wellenkämme des offenen Meers, nahtlos je Gebiet (x, y: Einheit im Gebiet) */
const wellenkamm=(x,y)=>{const a=x/UB*Math.PI*2,b=y/UH*Math.PI*2;return Math.sin(y*.9+Math.sin(a*3)*2+Math.cos(b*2)*3)>.93&&hash(x>>2,y,91)>.45};
/* Wie deutlich ein Kamm zu sehen ist: im flachen Wasser gar nicht, nach draußen hin langsam mehr */
const kammTon=e=>Math.min(1,(e-.2)/.25)*(.1+e*.44);
/* Abstand jeder Einheit zur nächsten Einheit, für die ziel() nicht gilt (zwei Durchgänge, gerade 1, schräg 1,4), höchstens 30 */
function abstandFeld(nass,W,H,innen){
  const d=new Float32Array(W*H);for(let i=0;i<d.length;i++)d[i]=innen(nass[i])?30:0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!d[i])continue;let v=d[i];
    if(x>0)v=Math.min(v,d[i-1]+1);if(y>0){v=Math.min(v,d[i-W]+1);if(x>0)v=Math.min(v,d[i-W-1]+1.4);if(x<W-1)v=Math.min(v,d[i-W+1]+1.4)}d[i]=v}
  for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(!d[i])continue;let v=d[i];
    if(x<W-1)v=Math.min(v,d[i+1]+1);if(y<H-1){v=Math.min(v,d[i+W]+1);if(x<W-1)v=Math.min(v,d[i+W+1]+1.4);if(x>0)v=Math.min(v,d[i+W-1]+1.4)}d[i]=v}
  return d;
}
/* Baustoff der Kante: Steine (dunkel bis hell, fünf Töne), Moos (drei Töne), Höhe der Wand in Einheiten */
const KANTE={
  stein:{st:['#2c302d','#4a4c46','#6b6b61','#8d8b7e','#b3b09f'],moos:['#2b4a2e','#3f6a38','#5f8c45'],hoch:6},
  zauber:{st:['#2a2634','#463f56','#655d78','#88809a','#b0a8c0'],moos:['#2a4a3a','#3a6a52','#5c9a7a'],hoch:6},
  urzeit:{st:['#33281e','#54412f','#766046','#9a7e5c','#c0a47c'],moos:['#4a5226','#66702e','#86903c'],hoch:6},
  meer:{st:['#2a3034','#454e52','#67706e','#8e938c','#b8bab0'],moos:['#2e5040','#3e6a4e','#5c8c5a'],hoch:6},
  kreide:{st:['#6a6a62','#9a988c','#c2bfb2','#dcd9cc','#f2efe4'],moos:['#4e7a3a','#6a9644','#8ab456'],hoch:7},
  basalt:{st:['#1e1a1c','#322c2e','#4a4244','#625a5a','#80787a'],moos:['#3c5a2a','#527438','#6e9446'],hoch:6},
  sandstein:{st:['#4e2a1c','#74402a','#9a5c3c','#bc7c54','#d8a07a'],moos:['#5e6a2e','#76843a','#94a04a'],hoch:6},
  torf:{st:['#1c1610','#2e241a','#43352a','#584634','#6e5a42'],moos:['#2c4428','#3e5c32','#5a7a3e'],hoch:4,lagen:true},
  schlamm:{st:['#221c12','#383020','#504630','#685c40','#80744e'],moos:['#3e5426','#52702e','#6e8c3a'],hoch:3,lagen:true},
  teer:{st:['#120e0c','#2a2018','#3e3024','#5a4632','#7a644a'],moos:['#5a4a34','#6e5c40','#8a7652'],hoch:3,lagen:true}
};
for(const K of Object.values(KANTE)){K.st=K.st.map(hx);K.moos=K.moos.map(hx)}
const STANDARDKANTE={fantasy:'zauber',urzeit:'urzeit',meer:'meer'};
/* Welche Kante zwischen Land (oben) und Wasser (unten) liegt, oder null (Sand: dort liegt nasser Sand statt einer Wand) */
function kanteVon(land,wasser,welt){
  if(wasser.merkmal==='teer')return 'teer';
  if(wasser.merkmal==='lagune'||land.art==='strand')return null;
  if(wasser.merkmal==='moor'||land.merkmal==='moor'||wasser.merkmal==='torf')return 'torf';
  if(wasser.merkmal==='quelle')return 'basalt';
  if(wasser.merkmal==='sumpf'||land.merkmal==='sumpf')return 'schlamm';
  if(land.merkmal==='kreide')return 'kreide';
  if(land.merkmal==='vulkan'||land.merkmal==='lava'||land.merkmal==='vulkaninsel'||land.merkmal==='asche')return 'basalt';
  if(land.merkmal==='sandstein'||land.merkmal==='rotfels'||land.merkmal==='rotsand')return 'sandstein';
  return STANDARDKANTE[welt]??'stein';
}
/* Saum am Südufer: helle Kiesel, im Moor und Sumpf dunkler Rand, an der Lagune weißer Sand. null: nichts (Strand hat schon nassen Sand) */
function saumVon(land,wasser,welt){
  if(land.art==='strand'||land.art==='meer'||land.art==='wasser')return null;
  if(wasser.merkmal==='lagune')return [[236,230,206],[246,242,224]];
  const k=KANTE[kanteVon(land,wasser,welt)??'stein'];
  return k.lagen?[k.st[2],k.st[3]]:[k.st[2],k.st[3],k.st[4]];
}
/* Zweiter Gang über das fertige Bild: Uferwand, Saum aus Kieseln, Felsen mit Moos, Kante der Teergruben.
   Wo Land nördlich ans Wasser grenzt, steht unter dem Land eine Wand aus Steinen, oben Moos, unten zum Wasser dunkel (wie im Stiltest).
   Am Südufer liegt ein heller Saum aus Kieseln, an den Seiten eine Reihe Kiesel. Alles nach Weltpunkten, über Gebietsgrenzen gleich. */
function uferKante(d,dF,typ,{GE,nass,bisLand,bisWasser,EW,R,ox,oy,welt,wege,x0,y0}){
  const E=(ux,uy)=>(uy+R)*EW+ux+R;
  const setz=(ux,uy,col)=>{if(ux<0||uy<0||ux>=UB||uy>=UH)return;const j=uy*UB+ux,i=j*4;d[i]=dF[i]=col[0];d[i+1]=dF[i+1]=col[1];d[i+2]=dF[i+2]=col[2];typ[j]=0};
  const ton=(ux,uy)=>{const i=(uy*UB+ux)*4;return [d[i],d[i+1],d[i+2]]};
  const dunkel=[5,15,20];
  for(let uy=0;uy<UH;uy++)for(let ux=0;ux<UB;ux++){const k=E(ux,uy),w=nass[k],UX=ox+ux,UY=oy+uy;
    if(w){
      /* Wie weit nach oben liegt Land? (bis 9 Einheiten) */
      let j=0;for(let q=1;q<=10;q++){const kk=k-q*EW;if(uy-q<-R)break;if(nass[kk]!==w){j=q;break}}
      if(!j)continue;
      const land=GE[k-j*EW],art=kanteVon(land,GE[k],welt);if(!art)continue;
      const K=KANTE[art],fh=K.hoch,st=K.st;
      if(j>fh){if(j<=fh+3&&w===1)setz(ux,uy,mix(ton(ux,uy),dunkel,[.5,.34,.2][j-fh-1]));continue}   // Schatten der Wand auf dem Wasser
      const yy=(j-.5)*2,mx=UX*2+1;
      if(K.lagen){
        /* Torf, Schlamm, Teer: Erde in Lagen, oben Moos oder Kruste, unten dunkel */
        const v=vn(UX/5+77,UY/2),oben=j===1&&hash(UX,UY,301)<.7;
        setz(ux,uy,oben?K.moos[1+(v>.5?1:0)]:j===fh?st[0]:mix(st[j<=2?3:2],st[1],v*.6));continue}
      const row=Math.floor(yy/6),xx=mx+row*5+hash(row,Math.floor(mx/97),4)*3,col=Math.floor(xx/11),u=xx-col*11,v=yy-row*6,sd=hash(col,row,11);
      let f;
      if(j===fh)f=mix(st[0],[0,0,0],.3);   // unterste Reihe: dunkle Unterseite zum Wasser
      else if(u<1||u>10||v<.8||v>5.5||((u<2||u>9)&&(v<1.6||v>4.6)))f=st[1];
      else if(v<1.8)f=row===0&&sd<.55?K.moos[1+(u>5?1:0)]:st[4-(sd<.3?1:0)];
      else if(v>4.3)f=st[1];
      else f=st[2+(sd>.6?1:0)-(u>8?1:0)];
      setz(ux,uy,f);continue}
    /* Land: Saum am Südufer (Wasser direkt darüber) und Kiesel an den Seiten */
    const oben=nass[k-EW]===1?1:nass[k-2*EW]===1&&!nass[k-EW]?2:0;
    if(oben){const P=saumVon(GE[k],GE[k-oben*EW],welt);if(P){const h=hash(UX,UY,12);setz(ux,uy,P[h<.45?0:h<.85?1:P.length-1]);continue}}
    if(GE[k].art!=='strand'&&(nass[k-1]===1||nass[k+1]===1)&&hash(UX,UY,13)<.8){const P=saumVon(GE[k],GE[nass[k-1]===1?k-1:k+1],welt);if(P)setz(ux,uy,P[hash(UX,UY,14)<.5?0:1])}
  }
  /* Felsen mit Moos am Ufer, in einem Raster aus Zellen nach Weltpunkten */
  const Z=18;
  for(let cy=Math.floor((oy-8)/Z);cy<=Math.floor((oy+UH+8)/Z);cy++)for(let cx=Math.floor((ox-8)/Z);cx<=Math.floor((ox+UB+8)/Z);cx++){
    if(hash(cx,cy,311)>.5)continue;
    const wx=cx*Z+Math.floor(hash(cx,cy,312)*Z),wy=cy*Z+Math.floor(hash(cx,cy,313)*Z),ux=wx-ox,uy=wy-oy;
    if(ux<-R+1||uy<-R+1||ux>=UB+R-1||uy>=UH+R-1)continue;
    const k=E(ux,uy);if(nass[k]||bisWasser[k]>2.5)continue;
    const G=GE[k],land=G.art;if(land==='fels'||land==='wald'||G.merkmal==='teer'||G.merkmal==='lava')continue;
    if(land==='strand'&&hash(cx,cy,314)>.35)continue;
    /* nicht auf Wegen */
    const X=x0+ux/16,Y=y0+uy/16;if(wege.some(p=>abstandZuLinie(X,Y,p)<.9))continue;
    const art=kanteVon(G,{art:'wasser'},welt)??STANDARDKANTE[welt]??'stein',K=KANTE[art==='torf'||art==='schlamm'||art==='teer'?STANDARDKANTE[welt]??'stein':art];
    const rx=2+Math.floor(hash(cx,cy,315)*3),ry=Math.max(2,Math.round(rx*.72)),st=K.st;
    for(let v=-ry-1;v<=ry+1;v++)for(let u=-rx-1;u<=rx+1;u++){
      const a=u/rx,b=v/ry,q=a*a+b*b;
      if(q>1){/* Umriss, unten etwas dunkler */
        const a2=u/(rx+1),b2=v/(ry+1);if(a2*a2+b2*b2<=1.08)setz(ux+u,uy+v,v>0?mix(st[0],[0,0,0],.35):st[0]);continue}
      let f=a*.5+b*.85<-.4?st[4]:a*.4+b*.9>.42?st[1]:st[2+(vn((wx+u)/3,(wy+v)/3)>.6?1:0)];
      if(b<-.35&&vn((wx+u)/4+130,(wy+v)/4)>.42)f=K.moos[a<0?2:1];
      setz(ux+u,uy+v,f)}
    setz(ux+rx+1,uy+ry,mix(ton(Math.min(UB-1,Math.max(0,ux+rx+1)),Math.min(UH-1,Math.max(0,uy+ry))),[0,0,0],.3))
  }
}

/* ---------- Berge und Hügel (Paket 27) ----------
   Bis v136 waren Fels und Schnee flache Flächen mit Flecken und Hügel Wiese mit Höhenlinien. Jetzt kommt die Höhe der Karte
   (rohHoehe) ins Bild: Hänge zum Licht (fest von oben links, wie bei Kieseln und Bäumen) werden heller, Hänge davon weg dunkler.
   Fels liegt in Schichten mit Kanten, Berge steigen in Stufen an, unter jeder Stufe steht eine kurze Felswand nach Süden.
   Alles ist nur Zeichnung im Bodenbild: das Gelände, die Art jedes Punkts und damit Plätze und Welt bleiben, wie sie sind.
   Jede Welt hat ihren Fels (fünf Töne von dunkel nach hell). */
const FELS={
  granit:['#4b4a45','#6a6860','#8b877c','#aaa597','#c9c4b4'],
  zauber:['#45405a','#615a77','#81799a','#a299ba','#c4bdd8'],
  basalt:['#211d1d','#353030','#4d4646','#686060','#867d7b'],
  sandstein:['#6e3c27','#94573a','#b6734b','#cc905f','#e0b07e'],
  kreide:['#9c998c','#bfbcae','#d6d3c5','#e8e5d9','#f7f5ec'],
  rotfels:['#54241c','#843c2a','#ac5a3c','#cb7c54','#e8aa7c'],
  klippe:['#5a3330','#7c4a40','#9c6655','#ba846e','#d4a58a']};
for(const k in FELS)FELS[k]=FELS[k].map(hx);
/* Schnee in fünf Tönen, die dunklen bläulich für die Schattenseite */
const SCHNEE5=['#a9bccd','#c4d1de','#d8e1ea','#e9eff4','#f8fafc'].map(hx);
const MOOS_FELS=['#4f6e3a','#66853f'].map(hx);
/* Helle Felstöne, auf die im Winter Schnee fällt (jahreszeitfarben.js), wie die Wiese in Flecken */
export const FELS_OBEN=new Set();
for(const k of ['granit','zauber'])for(const i of [2,3,4])FELS_OBEN.add(FELS[k][i].join(','));
for(const k in LANDFARBE)for(const c of LANDFARBE[k])FELS_OBEN.add(c.join(','));
for(const i of [3,4])FELS_OBEN.add(FELS.rotfels[i].join(','));
const OHNE_NEUFELS=new Set(['lava','teer','eiswall']);
function felsArt(G,welt){
  const m=G.merkmal;
  if(m==='vulkan')return 'basalt';if(m==='sandstein')return 'sandstein';if(m==='kreide')return 'kreide';if(m==='klippe')return 'klippe';if(m==='rotfels')return 'rotfels';
  return welt==='fantasy'?'zauber':welt==='urzeit'?'basalt':welt==='meer'?'kreide':'granit';
}
const glatt=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
const WAND=6;   // Höhe einer Felswand in Einheiten (12 px)
/* Höhe, Licht, Stufen und Wände für alle Einheiten mit Rand. art: 1 Fels, 2 Schnee, 0 sonst. */
export function bergFeld({GE,EW,EH,RANDU,x0,y0,gx,gy,welt}){
  const N=EW*EH,hg=new Float32Array(N),art=new Uint8Array(N),beule=new Float32Array(N),fs=new Float32Array(N);
  let berg=false;
  for(let k=0;k<N;k++){const G=GE[k];
    if(G.art==='fels'&&!OHNE_NEUFELS.has(G.merkmal)){art[k]=1;berg=true}else if(G.art==='schnee'){art[k]=2;berg=true}
    else if(G.art==='huegel')berg=true}
  /* Höhe auf einem groben Raster (alle 4 Einheiten), dazwischen gemittelt. Ohne Hang im Gebiet fällt alles weg. */
  const S=4,GW=Math.ceil(EW/S)+2,GH=Math.ceil(EH/S)+2,grob=new Float32Array(GW*GH);
  let hoch=0;
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const v=rohHoehe(x0+(i*S-RANDU)/16,y0+(j*S-RANDU)/16);grob[j*GW+i]=v;if(v>hoch)hoch=v}
  if(!berg&&hoch<.56)return null;
  for(let uy=0;uy<EH;uy++){const fy=uy/S,j=Math.floor(fy),ty=fy-j;
    for(let ux=0;ux<EW;ux++){const fx=ux/S,i=Math.floor(fx),tx=fx-i,o=j*GW+i;
      hg[uy*EW+ux]=(grob[o]*(1-tx)+grob[o+1]*tx)*(1-ty)+(grob[o+GW]*(1-tx)+grob[o+GW+1]*tx)*ty}}
  /* Beulen: Fels ragt aus Schnee und Gras, nach demselben Wert, nach dem die Karte Fels setzt. fs: wie felsig ein Punkt im Schnee ist. */
  const ox=gx*UB-RANDU,oy=gy*UH-RANDU;
  for(let uy=0;uy<EH;uy++)for(let ux=0;ux<EW;ux++){const k=uy*EW+ux;if(!art[k])continue;
    const X=x0+(ux-RANDU)/16,Y=y0+(uy-RANDU)/16,G=GE[k];
    if(G.merkmal&&G.merkmal!=='kristall'){if(art[k]===1)beule[k]=.012;continue}
    const f=felsig(X,Y);
    if(hg[k]>.7){fs[k]=f.berg;beule[k]=art[k]===1?.012+Math.min(.03,(f.berg-.62)*.25):Math.max(0,f.berg-.45)*.06}   // Schnee wölbt sich über Fels darunter
    else if(art[k]===1)beule[k]=.01+Math.min(.03,(f.huegel-.78)*.3)}
  /* Stufen: je .06 Höhe eine, die Kante leicht gewellt. Nur in Fels und Schnee. */
  const stufe=new Int8Array(N).fill(-1);
  for(let uy=0;uy<EH;uy++)for(let ux=0;ux<EW;ux++){const k=uy*EW+ux;if(!art[k]||hg[k]<.64)continue;
    stufe[k]=Math.max(0,Math.floor((hg[k]-.64)/.06+(vn((ox+ux)/22+880,(oy+uy)/22+880)-.5)*.5))}
  /* Licht: Unterschied der Höhe über 2 Einheiten nach rechts und unten (Licht von oben links) */
  const licht=new Float32Array(N),E=k=>hg[k]+beule[k];
  for(let uy=2;uy<EH-2;uy++)for(let ux=2;ux<EW-2;ux++){const k=uy*EW+ux;
    licht[k]=Math.max(-1.3,Math.min(1.3,((E(k+2)-E(k-2))+(E(k+2*EW)-E(k-2*EW)))*180))}
  /* Wand: wie tief eine Einheit unter einer höheren Stufe liegt (1 bis WAND), Schatten darunter mit negativem Wert */
  const wand=new Int8Array(N);
  for(let uy=0;uy<EH;uy++)for(let ux=0;ux<EW;ux++){const k=uy*EW+ux;if(stufe[k]<0&&!art[k])continue;
    const hier=stufe[k],hoehe=WAND-(hash(Math.floor((ox+ux)/3),hier,871)<.4?1:0);
    for(let q=1;q<=hoehe+2&&uy-q>=0;q++){const s2=stufe[k-q*EW];if(s2>hier){wand[k]=q<=hoehe?q:-(q-hoehe);if(q===hoehe)wand[k]=WAND;break}}}
  return {hg,art,licht,stufe,wand,fs,EW};
}
/* Ton 0 bis 4 aus einer Zahl, an den Grenzen gerastert */
const ton5=(t,UX,UY)=>Math.max(0,Math.min(4,Math.floor(t+(bay(UX,UY)-.5)*.55)));
/* Der Vulkan der Standardwelt (v161): ein Kegel mit Rinnen, die vom Krater zum Fuß laufen. Licht von links, der Kraterrand hell,
   innen dunkel mit rotem Schein. Ergebnis: Farbe oder null (kein Kegel hier). */
function vulkanTon(X,Y,UX,UY){
  const L=vulkanBei(X,Y);if(!L||L.r>1.15)return null;
  const P=FELS.basalt,{d,a,s}=L;
  if(d<.265){const t=Math.max(0,Math.min(1,(d-.17)/.095));   // Innenwand
    if(d<.235)return mix(Math.sin(a)<-.2?[126,48,30]:[74,34,28],P[0],t*.7+(bay(UX,UY)-.5)*.3);
    return P[Math.cos(a)*-.8-Math.sin(a)*.6>.1?4:Math.sin(a)>.5?3:2]}
  /* Rinnen: Grate und Furchen laufen vom Krater zum Fuß, unten breiter. Die Seite eines Grats zum Licht ist hell, die andere dunkel. */
  const w=a/Math.PI*11+20+(vn(s*3+5,a+30)-.5)*1.4,grat=q=>vn(q,7.7)*.7+vn(q*2.3+40,s*1.6)*.3,hang=(grat(w+.22)-grat(w-.22))*(Math.sin(a)>-.2?1:.5);
  let t=2.35-Math.cos(a)*.95-Math.sin(a)*.1+hang*5.2+(grat(w)-.5)*1.1+(vn(UX/3+70,UY/3+70)-.5)*.7-(s>.95?.9:0);
  let c=P[ton5(t,UX,UY)];
  if(d<.5)c=mix(c,[150,60,36],(.5-d)*.75);
  return c;
}
const LAGEN=new Set(['sandstein','kreide','klippe','rotfels']);   // Gestein in waagerechten Lagen
function felsOben(B,k,G,welt,UX,UY,ohneWinter){
  const fa=felsArt(G,welt),P=FELS[fa],h=B.hg[k],s=B.licht[k];
  let t=2.2+s*(s<0?1:1.5)+(vn(UX/5+60,UY/5+60)-.5)*1.1;
  /* Sandstein und Kreide liegen in weichen waagerechten Lagen, Granit und Basalt sind gröber gefleckt */
  if(LAGEN.has(fa))t+=(vn(UX/30+6000,UY/5+vn(UX/50+6050,UY/50)*3)-.5)*1.1;
  else t+=(vn(UX/2.5+70,UY/2.5+70)-.5)*.6;
  if(fa==='kreide')t=1.4+t*.6;
  /* Geröll: kleine Steine mit Licht oben links */
  const sx=Math.floor(UX/7),sy=Math.floor(UY/6);
  if(hash(sx,sy,881)<.11){const px=sx*7+1+Math.floor(hash(sx,sy,882)*4),py=sy*6+1+Math.floor(hash(sx,sy,883)*3),dx=UX-px,dy=UY-py;
    if(dx>=0&&dx<=2&&dy>=0&&dy<=2&&!(dy===0&&dx===2)){t=dy===0?4.2-dx*.8:dy===1?(dx===2?1.2:2.6):1;if(dy===2&&dx===0)t=1.6}}
  const i=ton5(t,UX,UY);
  if(!ohneWinter&&welt!=='meer'&&welt!=='urzeit'&&G.merkmal!=='vulkan'&&G.merkmal!=='rotfels'){
    if(h>.79&&i>=2&&vn(UX/6+20,UY/6+20)>.5-(h-.79)*3)return SCHNEE5[i>=4?4:3];   // Schnee bleibt oben liegen
    if(welt!=='fantasy'&&h<.72&&i>=2&&vn(UX/7+30,UY/7+30)>.72)return MOOS_FELS[i>=3?1:0]}
  return P[i];
}
function schneeOben(B,k,G,welt,UX,UY){
  /* Wo die Karte fast Fels gesetzt hätte, schaut Fels durch, gerastert */
  if(B.fs[k]>.57&&(B.fs[k]-.57)/.05>vn(UX/2.2+150,UY/2.2+150)*.8+.2)return felsOben(B,k,{...G,art:'fels'},welt,UX,UY,false);
  const t=2.8+B.licht[k]*1.9+(vn(UX/8+40,UY/8+40)-.5)*.8;
  return SCHNEE5[ton5(t,UX,UY)];
}
function felsWand(B,k,G,welt,UX,UY,j){
  const fa=felsArt(G,welt),P=FELS[fa];
  if(B.art[k]===2&&B.art[k-j*B.EW]===2){   // Stufe im Schnee: Schneewand, oben eine helle Kante, unten ein blauer Schatten
    if(j===1)return SCHNEE5[4];return SCHNEE5[j>=WAND-1?0:j===2?2:1]}
  if(j===1){const oben=B.art[k-B.EW]===2||B.hg[k]>.8&&welt!=='meer'&&welt!=='urzeit'&&G.merkmal!=='vulkan'&&G.merkmal!=='rotfels';return oben?SCHNEE5[hash(UX,UY,874)<.5?3:4]:P[4]}
  if(j===WAND)return mix(P[0],[0,0,0],.25);
  /* Wand: oben hell, nach unten dunkler. Lagengestein mit waagerechten Fugen, Granit und Basalt in senkrechten Pfeilern. */
  let t=3.1-(j/WAND)*2;
  if(LAGEN.has(fa)){if((UY+Math.floor(hash(UX>>3,0,876)*3))%3===0)t-=.9}
  else{const c=Math.floor((UX+Math.floor(hash(UY>>4,0,873)*4))/4),u=UX+Math.floor(hash(UY>>4,0,873)*4)-c*4;
    if(u===0)t-=1;else t+=(hash(c,B.stufe[k],875)-.5)*.9}
  if(fa==='kreide')t+=.8;
  return P[ton5(t,UX,UY)];
}
/* Wege und Plätze rechnet seit Paket 10c plaetze.js (ohne Zeichnen, in Node testbar) */
export {wegZwischen,landTeile,wegTeile,bootStellen};

/* g: {gx, gy}. sichtbar(gx, gy): ob ein Nachbar offen (oder sichtbares Meer) ist. wege: Linien in Kacheln der Welt, die hier freizuhalten sind.
   Ergebnis: {bild, plan, wasser, gras, fluege} (Pixel im Gebiet). plan: Bauplätze und kleine Plätze aus plaetze.js */
export function erzeugeBoden(g,{sichtbar,wege=[],regel3=false,feldNoetig,geschenk=false,orte=null,namen=null,alterBei=()=>400}){
  const RANDU=10,W=UB+RANDU*2,H=UH+RANDU*2;   // mit Rand, damit Baumkronen über die Grenze hinweg gleich aussehen
  const cv=document.createElement('canvas');cv.width=UB;cv.height=UH;
  const c=cv.getContext('2d'),img=c.createImageData(UB,UH),d=img.data;
  /* Seit Paket 15b: zweite Fassung ohne Wald (Waldboden statt Kronen). Aus ihr schneidet rodung.js die Schneise eines Wegs. */
  const cvF=document.createElement('canvas');cvF.width=UB;cvF.height=UH;
  const cF=cvF.getContext('2d'),imgF=cF.createImageData(UB,UH),dF=imgF.data;
  const x0=g.gx*KB,y0=g.gy*KH;
  /* Abstand (in Kacheln) zum nächsten nicht entdeckten Nachbarn */
  const zu=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&!sichtbar(g.gx+dx,g.gy+dy))zu.push([dx,dy]);
  const abstandZu=(tx,ty)=>{let m=Infinity;for(const [dx,dy] of zu){
    const ax=dx<0?tx:dx>0?KB-tx:Infinity,ay=dy<0?ty:dy>0?KH-ty:Infinity;
    m=Math.min(m,dx&&dy?Math.hypot(ax,ay):dx?ax:ay)}return m};
  const nebel=new Float32Array(UB*UH),wasser=[],gras=[];
  /* Seit Paket 21c: Deckung (Wald, Waldsaum, Rand zum Unerforschten) und Glut (Lava, leuchtende Pilze, Kristalle) je Einheit, für die Lichtkarte */
  const deck=new Uint8Array(UB*UH);let emit=null;
  const typ=new Uint8Array(UB*UH);   // seit 21d: 1 Wiese, auf der Büschel, Blumen und Kiesel liegen dürfen
  const randDeck={meer:0,urzeit:0,fantasy:0}[aktuelleKarte().merkmale]??1;   // seit 21c: wo eine Ahnung der Landschaft liegt, ist der Rand kein Wald
  const ohneWinter=OHNE_WINTER.has(aktuelleKarte().merkmale);   // seit Paket 13: Urzeit und Meer ohne Schnee
  const saum=!['meer','urzeit','fantasy'].includes(aktuelleKarte().merkmale);   // seit Paket 14: im Meer kein Saum aus Baumkronen, seit Paket 21 auch in Urzeit und Fantasy nicht (der Rand läuft weich in die Ahnung aus)
  const urzeit=aktuelleKarte().merkmale==='urzeit';              // seit Paket 18: trockener Waldboden, Büsche statt Kronen am Saum
  /* Seit Paket 21e: das Gelände jeder Einheit einmal vorab, mit Rand. Daraus kommen der Abstand des Wassers zum Land
     (Farbreihe nach Tiefe) und die Uferkante (uferKante), auch über die Gebietsgrenze hinweg gleich. */
  const meer2=istMeer2();
  const EW=UB+RANDU*2,EH=UH+RANDU*2,GE=new Array(EW*EH),nass=new Uint8Array(EW*EH);
  for(let uy=-RANDU;uy<UH+RANDU;uy++)for(let ux=-RANDU;ux<UB+RANDU;ux++){const X=x0+ux/16,Y=y0+uy/16,innen=ux>=0&&uy>=0&&ux<UB&&uy<UH,k=(uy+RANDU)*EW+ux+RANDU;
    const G=innen?bodenArt(X,Y,wege):gelaende(X,Y);GE[k]=innen&&meer2&&G.art==='meer'?{...G,...meerBild(X,Y)}:G;nass[k]=G.art==='wasser'||G.art==='meer'?1:G.merkmal==='teer'?2:0}
  const bisLand=abstandFeld(nass,EW,EH,v=>v===1),bisWasser=abstandFeld(nass,EW,EH,v=>v!==1);
  /* Seit 21e: Sand am See (nicht am Meer) wird Ufer, so bekommt auch der See eine Kante aus Steinen. Nur Zeichnung, das Gelände bleibt. */
  {const meer=new Uint8Array(EW*EH);for(let k=0;k<meer.length;k++)meer[k]=GE[k].art==='meer'?1:0;
    const bisMeer=abstandFeld(meer,EW,EH,v=>v!==1);
    for(let k=0;k<GE.length;k++){const G=GE[k];if(G.art==='strand'&&!G.merkmal&&bisMeer[k]>=30&&bisWasser[k]<30)GE[k]={...G,art:'ufer'}}}
  const welt=aktuelleKarte().merkmale;
  const B=bergFeld({GE,EW,EH,RANDU,x0,y0,gx:g.gx,gy:g.gy,welt});   // Paket 27, null ohne Berge und Hügel
  for(let uy=-RANDU;uy<UH+RANDU;uy++)for(let ux=-RANDU;ux<UB+RANDU;ux++){
    const tx=ux/16,ty=uy/16,X=x0+tx,Y=y0+ty,UX=g.gx*UB+ux,UY=g.gy*UH+uy,ke=(uy+RANDU)*EW+ux+RANDU;
    const innen=ux>=0&&uy>=0&&ux<UB&&uy<UH;
    if(!innen)continue;   // seit 21f kommen die Bäume am Rand aus waldBaeume
    const rand=abstandZu(tx,ty),schwelle=.8+1.6*vn(X*.35,Y*.35);
    const n=hash(UX,UY,1),n2=hash(UX,UY,2);
    const G=GE[ke],a=G.art;
    let col,frei=false,vulkan=null;
    if(a==='meer'||a==='wasser'){
      /* Seit Paket 21e: Farbreihe nach Tiefe wie im Stiltest, ruhiger als vorher. Flach am Ufer hell, tief dunkel. Die Tiefe ist die
         der Karte, am Ufer aber nie mehr als der Abstand zum Land erlaubt (so hat auch eine Insel mitten im tiefen Meer flaches Wasser). */
      const R=WASSER_REIHE[a],dl=bisLand[ke],e=Math.min(G.tiefe??.5,dl/12);
      const t=e*5.4+(bay(UX,UY)-.5)*.3;let k=Math.max(0,Math.min(5,Math.floor(t)));
      if(e>.18&&vn(UX/14+UY/40,UY/2.6)>.8)k=Math.max(0,k-1);   // lange, ruhige Lichtstreifen statt einzelner Punkte
      col=R[k];
      if(G.riff!=null){col=meerFarbe(G,e,UX,UY,bay(UX,UY)-.5);if(e>.2&&wellenkamm(ux,uy))col=mix(col,PAL.meer[2],kammTon(e))}
      /* Gischt: ein schmaler Saum vor dem Strand */
      if(a==='meer'&&dl<=1.5&&(n<.6||dl<1))col=PAL.meer[3];
      if(n2<.02&&rand>schwelle)wasser.push([ux*2,uy*2])}
    else if(a==='strand'){col=PAL.sand[n<.6?0:n<.9?1:2];frei=true;
      const nah=['meer','wasser'].includes(gelaende(X,Y+.3).art)||['meer','wasser'].includes(gelaende(X+.3,Y).art)||['meer','wasser'].includes(gelaende(X-.3,Y-.2).art);
      if(nah)col=n<.7?PAL.sand[3]:PAL.sand[1];else if(n2<.006)col=PAL.fels[2];else if(n2>.997)col=[242,216,200]}
    else if(a==='fels'&&G.merkmal==='vulkan'&&!welt&&(vulkan=vulkanTon(X,Y,UX,UY)))col=vulkan;
    else if(a==='fels'&&B?.art[ke]===1)col=felsOben(B,ke,G,welt,UX,UY,ohneWinter);
    else if(a==='fels'){const q=vn(X*3,Y*3);col=q>.6?PAL.fels[2]:q<.35?PAL.fels[1]:PAL.fels[0];if(Math.abs(vn(X*1.3+7,Y*4)-.5)<.025)col=[80,76,68];if(G.hoehe>.72&&vn(X*2.5+1,Y*2.5)>.55&&!ohneWinter)col=PAL.schnee[0]}
    else if(a==='feld'){col=((G.reihe*4)%1)<.5?PAL.feld[0]:PAL.feld[1];if(n<.05)col=PAL.feld[2];if(n2<.01)col=PAL.feld[3];
      /* Rand der Parzelle: ein schmaler Grasstreifen, damit Felder nicht wie ausgeschnitten wirken */
      const fx=((X/4)%1+1)%1,fy=((Y/3)%1+1)%1,rd=Math.min(fx,1-fx)*4,rh=Math.min(fy,1-fy)*3;if(Math.min(rd,rh)<.09)col=n<.5?PAL.wiese[3]:PAL.wiese[1];else if(Math.min(rd,rh)<.16&&n<.5)col=PAL.feld[3]}
    else if(a==='wald'){const hoch=G.hoehe>.68&&!ohneWinter,P=hoch?PAL.waldSchnee:PAL.wald,q=vn(X*1.6,Y*1.6);col=q>.6?P[2]:q<.36?P[1]:P[0]}
    else if(a==='schnee'&&B?.art[ke]===2){col=schneeOben(B,ke,G,welt,UX,UY);if(n2>.996)col=[255,255,255];frei=true}
    else{const schnee=a==='schnee',grund=schnee?PAL.schnee:PAL.wiese,v=vn(X*.9,Y*.9);
      col=v>.66?grund[2]:v<.3?grund[1]:grund[0];
      if(!schnee){
        /* Seit 21d: Farbreihe mit gerasterten Übergängen statt drei Flächen. Wo die Wiese besetzt wird, kommen Büschel, Blumen
           und Kiesel im zweiten Gang (dichterBoden). Ohne ihn (Dichte 0) bleiben die alten Punkte und Blüten. */
        const bs=BODEN.dichte>0?(G.merkmal?BESATZ_NACH[G.merkmal]??0:1):0;
        if(bs){typ[uy*UB+ux]=bs;if(BESATZ[bs].rampe){col=grasStufe(X,Y,UX,UY,B?Math.max(-1.4,Math.min(1.4,B.licht[ke]*3.2*glatt(.5,.62,B.hg[ke]))):0);if(n<.02)col=heller(col,-.18);else if(n>.985)col=heller(col,.22)}}
        if(!bs||!BESATZ[bs].rampe){if(n<.05)col=grund[3];else if(n>.965)col=grund[2];if(n2<.012)col=grund[4];
          if(a!=='huegel'&&n2>.9935&&n2<.998&&vn(X*.7+3,Y*.7)>.55)col=BLUETEN[Math.floor(n*BLUETEN.length)]}
        if(n2>.9985)gras.push([ux*2,uy*2])}
      else{if(n<.03)col=grund[3];else if(n2>.996)col=[255,255,255];else if(n2<.004)col=[159,192,210]}
      frei=true}
    if(G.riff!=null){   // Meer 2 (Paket 37): Korallen und Kelp nach ihrer Stärke, nicht nach dem Merkmal, das an einer Schwelle endet
      if(G.riff>.05)col=faerbeMerkmal(col,{...G,merkmal:'riff'},a,n,n2,UX,UY);if(G.kelp>.05)col=faerbeMerkmal(col,{...G,merkmal:'kelp'},a,n,n2,UX,UY)}
    else if(G.merkmal){const roh=col;if(G.kraft<1&&typ[uy*UB+ux]>1&&!BESATZ[typ[uy*UB+ux]].rampe&&G.kraft<.5)col=grasStufe(X,Y,UX,UY);col=B?.art[ke]===1?felsDeko(col,G,n,n2,UX,UY):faerbeMerkmal(col,G,a,n,n2,UX,UY);
      /* Seit Paket 21: das Hexenmoor beginnt weich. Vorher wurde der Boden an der Schwelle sofort dunkel, das gab gerade Kanten. */
      if(G.merkmal==='moor'&&a!=='wasser'){const t=moorKante(X,Y);if(t<1&&n>t)col=mix(roh,col,t*.6)}}
    /* Paket 27: Hang auf Böden ohne Farbreihe (Steppe), Felswände unter höheren Stufen, Schatten darunter, dunkler Fuß am Fels */
    if(B&&a!=='meer'&&a!=='wasser'){const w=B.wand[ke],ba=B.art[ke];
      if(vulkan||G.merkmal==='asche'&&!B.art[ke-EW]){}   // Kegel und schwarze Erde haben ihr eigenes Licht
      else if(ba&&w>0)col=felsWand(B,ke,G,welt,UX,UY,w);
      else if(ba&&w<0)col=mix(col,[24,28,46],w===-1?.24:.12);
      else if(ba===1&&!B.art[ke+EW]&&GE[ke+EW].art!=='wasser'&&GE[ke+EW].art!=='meer')col=mix(FELS[felsArt(G,welt)][0],[0,0,0],.2);
      else if(!ba&&B.art[ke-EW]===1)col=mix(col,[24,28,46],.2);
      else if(!ba&&(a==='huegel'||a==='wiese')&&!(typ[uy*UB+ux]&&BESATZ[typ[uy*UB+ux]].rampe)){const L=B.licht[ke]*glatt(.5,.62,B.hg[ke]);if(Math.abs(L)>.02)col=heller(col,Math.max(-.22,Math.min(.22,L*.25)),true)}}
    if(G.merkmal){const k=glut(G.merkmal,col);if(k>0){emit??=new Uint8Array(UB*UH*3);const j=(uy*UB+ux)*3;emit[j]=col[0]*k;emit[j+1]=col[1]*k;emit[j+2]=col[2]*k}}
    /* Zum Unentdeckten hin: weich durchsichtig, davor ein Saum aus Baumkronen und etwas Nebel */
    /* Seit v155: im Meer 2 endet jede Insel in ihrem Gebiet, ihr Land bleibt darum bis zuletzt scharf. Vorher lag am Gebietsrand ein brauner Schleier auf der Küste. */
    const festland=meer2&&(a!=='meer'||bisLand[ke]<=1.5),durch=!festland&&rand<schwelle;
    /* Weicher Übergang zum Wald dahinter: über knapp zwei Kacheln wird der Boden langsam deckend */
    const ueber=festland?1:Math.min(1,(rand-schwelle)/1.8);
    const fk=0;   // seit Paket 5 kein Schleier mehr im Gebiet, der Nebel darüber blendet weich aus
    const i=(uy*UB+ux)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=durch?0:Math.round(255*ueber*ueber*(3-2*ueber));
    {let f=col;if(a==='wald'){const hoch=G.hoehe>.68&&!ohneWinter,q=vn(X*2.2+5,Y*2.2);
      const WB=urzeit?PAL.waldbodenTrocken:PAL.waldboden;
      f=hoch?(n<.5?PAL.schnee[1]:PAL.schnee[0]):q>.62?WB[2]:q<.3?WB[1]:WB[0];
      if(!hoch&&n2<.05)f=WB[n2<.02?4:3]}
     dF[i]=f[0];dF[i+1]=f[1];dF[i+2]=f[2];dF[i+3]=d[i+3]}nebel[uy*UB+ux]=durch||a==='meer'?0:fk;
    deck[uy*UB+ux]=a==='wald'?255:Math.round((255-d[i+3])*randDeck);
  }
  uferKante(d,dF,typ,{GE,nass,bisLand,bisWasser,EW,R:RANDU,ox:g.gx*UB,oy:g.gy*UH,welt,wege,x0,y0});
  dichterBoden(d,dF,typ,g.gx,g.gy);
  /* Seit 21f: Wald und Waldsaum aus Bäumen in Schichten (sprites/krone.js), mit Alter nach dem Alter des Gebiets */
  /* Seit Paket 33: der Plan (Bauplätze) vor den Bäumen, damit kein Baum aus Wald oder Saum vor einem Bauwerk steht, das ihn verdeckt */
  const plan=planeGebiet(g,{sichtbar,wege,regel3,feldNoetig,geschenk,orte,namen});
  if(regel3)bodenUnterBauten(plan,abstandZu,(k,a)=>{const i=k*4+3;if(a<=d[i])return;if(deck[k]&&GE[(((k/UB)|0)+RANDU)*EW+k%UB+RANDU].art!=='wald')deck[k]=Math.round((255-a)*randDeck);d[i]=dF[i]=a});
  const bodenAlpha=new Uint8Array(UB*UH);for(let k=0;k<UB*UH;k++)bodenAlpha[k]=d[k*4+3];
  const kuenftig=[],steht=b=>!vorBauplatz(b,plan.bauplaetze,plan.hof);
  const baeume=waldBaeume(g,{GE,EW,RANDU,alterBei,saum,ohneWinter,abstandZu,kuenftig}).filter(steht);
  /* v167 (Bild des Nutzers: ein Steintisch auf einer Baumkrone): wo man stehen kann. 1: fester Boden, der nicht schon ins Unerforschte ausläuft
     (Wasser zählt immer, es fließt dort weiter), 2: darüber liegt eine Krone, oder es ist dichter Wald (auf Wegen ist beides gerodet). Bäume zählen voll gewachsen, auch die, die noch keimen:
     so rückt später nichts, nur weil ein Baum größer wird. */
  const stand=new Uint8Array(UB*UH),FEST=saum||meer2?165:222;   // Urzeit und Fantasy blenden den Rand unten noch einmal und schneller aus
  for(let k=0;k<UB*UH;k++){const e=(((k/UB)|0)+RANDU)*EW+k%UB+RANDU;stand[k]=(nass[e]===1||bodenAlpha[k]>=FEST?1:0)|(GE[e].art==='wald'?2:0)}
  for(const b of [...baeume,...kuenftig.filter(steht)]){const r=groesseVon(b.art,3,b.s);
    baumZeichnen((ix,iy)=>{if(ix>=0&&iy>=0&&ix<UB&&iy<UH)stand[iy*UB+ix]|=2},b.x,b.y,r,b.art,b.s,{stufe:3,stamm:b.stamm??true})}
  const krone=meer2?new Uint8Array(UB*UH):null,obenZu=meer2&&!sichtbar(g.gx,g.gy-1);let jetzt=null;
  {const setz=(ix,iy,f)=>{if(obenZu&&iy<0&&ix>=0&&ix<UB)(jetzt.oben??=[]).push([ix,iy,f]);if(ix<0||iy<0||ix>=UB||iy>=UH)return;const c3=rgbVon(f),i=(iy*UB+ix)*4;d[i]=c3[0];d[i+1]=c3[1];d[i+2]=c3[2];d[i+3]=255;deck[iy*UB+ix]=255;if(krone)krone[iy*UB+ix]=1};
    /* v161: besondere Kronen (Alter Wald, Birken, Palmen) laufen zum Unerforschten hin weich aus. Grüne gehen dort ohne Naht in den Wald über. */
    const weich=(ix,iy,f)=>{if(ix<0||iy<0||ix>=UB||iy>=UH)return;const j=iy*UB+ix,t=Math.max(0,(bodenAlpha[j]/255-.3)/.7),q=t*t*(3-2*t);if(q>=1){setz(ix,iy,f);return}if(q<=0)return;
      const c3=rgbVon(f),i=j*4,alt=d[i+3]/255,neu=q+alt*(1-q);for(let k=0;k<3;k++)d[i+k]=(c3[k]*q+d[i+k]*alt*(1-q))/neu;d[i+3]=neu*255;deck[j]=Math.max(deck[j],neu*255)};
    for(const b of baeume){jetzt=b;baumZeichnen(saum&&BUNT.has(b.art)?weich:setz,b.x,b.y,b.r,b.art,b.s,{stufe:b.stufe,schnee:b.schnee,stamm:b.stamm??true})}}
  c.putImageData(img,0,0);cF.putImageData(imgF,0,0);
  /* Seit Paket 21: wo unter dem Nebel kein Wald liegt (Urzeit, Fantasy, Meer), blenden auch die Baumkronen zum Unerforschten hin aus.
     Sonst endete ein Waldstück im Gebiet gerade abgeschnitten an der Gebietsgrenze. */
  if(!saum){const m=document.createElement('canvas');m.width=UB;m.height=UH;const mc=m.getContext('2d'),mi=mc.createImageData(UB,UH);
    for(let i=3;i<d.length;i+=4){const t=Math.max(0,(bodenAlpha[i>>2]/255-.45)/.55);mi.data[i]=krone?.[i>>2]?255:Math.round(255*t*t)}   /* früher und schneller als der Boden, sonst bleibt ein dunkler Schatten */mc.putImageData(mi,0,0);
    c.globalCompositeOperation='destination-in';c.drawImage(m,0,0);c.globalCompositeOperation='source-over'}
  vernebeln(c,nebel);
  const bild=alsBild(cv),frei=alsBild(cvF);

  const fluege=plan.plaetze.slice(0,24).map(p=>[(p.tx+.5)*KACHEL,(p.ty+.5)*KACHEL]);
  /* Seit Paket 23: wo Felswände stehen (Tiefe unter der Kante, 1 bis WAND), je Einheit im Gebiet. Daran zeichnet weg.js Treppen. */
  let wand=null;
  if(B){for(let uy=0;uy<UH;uy++)for(let ux=0;ux<UB;ux++){const v=B.wand[(uy+RANDU)*EW+ux+RANDU];if(v>0&&GE[(uy+RANDU)*EW+ux+RANDU].art!=='wasser'){wand??=new Int8Array(UB*UH);wand[uy*UB+ux]=v}}}
  return {bild,frei,plan,wasser,gras,fluege,deck,emit,waldbaeume:baeume,wand,stand};
}

/* v167: Am Rand zum Unerforschten läuft der Boden weich aus, Häuser standen dort manchmal halb über den Wipfeln. Unter jedem Bauplatz, seinem Feld
   und seinem Hof ist der Boden darum fest und läuft erst daneben aus. setz(k, alpha): Deckkraft einer Einheit, nur nach oben. */
function bodenUnterBauten(plan,abstandZu,setz){
  const R=[];
  for(const b of plan.bauplaetze){if(!b)continue;const [tx,ty]=b,v=b[3]?.v??0;R.push([tx-1+v,ty-1,tx+2+v,ty+1.7]);if(b[2]){const f=feldVon(b);R.push([f.x0,f.y0,f.x0+f.b,f.y0+f.h])}}
  for(const h of plan.hof??[]){if(!h)continue;for(const [x,y] of h.spalten)R.push([x,y-1,x+1,y+1.2]);for(const [x,y] of h.aussen??[])R.push([x,y,x+1,y+1])}
  const W=1.3;
  for(const [x0,y0,x1,y1] of R)for(let uy=Math.max(0,Math.floor((y0-W)*16));uy<Math.min(UH,(y1+W)*16);uy++)for(let ux=Math.max(0,Math.floor((x0-W)*16));ux<Math.min(UB,(x1+W)*16);ux++){
    const X=ux/16,Y=uy/16,q=Math.hypot(Math.max(x0-X,0,X-x1),Math.max(y0-Y,0,Y-y1))+(vn(X*1.3+7,Y*1.3)-.5)*.4,t=Math.max(0,Math.min(1,1-(q-.15)/.95,abstandZu(X,Y)*1.6));
    if(t>0)setz(uy*UB+ux,Math.round(255*t*t*(3-2*t)))}
}

/* Seit Paket 33 (Bild nach v121: ein Haus verdeckte eine Baumkrone, die vor ihm stand). Bäume aus Wald und Saum liegen im Bodenbild,
   also unter jedem Bauwerk. Steht so ein Baum vor einem Bauplatz (sein Fuß tiefer als der Fuß des Bauwerks) und ragt seine Krone
   in das Bild des Bauwerks, fehlt er. Gilt für alle Bauplätze, auch leere, damit später kein Baum verschwindet.
   b: Baum in Einheiten des Gebiets (2 px), Fuß bei b.y, Krone bis etwa 3,2 Radien hoch. Bauwerk: mittig auf (tx + 0,5) Kacheln,
   64 px breit, 56 px hoch, Fuß bei (ty + 1) Kacheln weniger 4 px, das Bild reicht 8 px darunter (MASS in sprites/zeichner.js).
   Dazu das Feld eines Bauplatzes (feldVon in plaetze.js), auch wenn dort noch keins ist. */
export function vorBauplatz(b,bauplaetze,hof=null){
  const oben=b.y-b.r*3.2,links=b.x-b.r-2,rechts=b.x+b.r+2;
  /* Paket 26: auch vor den Plätzen des Drumherums (Spalte zwei Kacheln hoch, Streifen am Feld) fehlt ein Baum, der hineinragt */
  const ragt=(x0,y0,x1,y1)=>b.y>y1-4&&oben<y1+4&&rechts>x0&&links<x1;
  if(hof?.some(h=>h&&(h.spalten.some(([x,y])=>ragt(x*16,(y-1)*16,(x+1)*16,(y+1)*16))||(h.aussen&&ragt(h.aussen[0][0]*16,h.aussen[0][1]*16,(h.aussen[0][0]+1)*16,(h.aussen[1][1]+1)*16)))))return true;
  return bauplaetze.some(bp=>{const [tx,ty]=bp,mx=(tx+.5+(bp[3]?.v??0))*16,fuss=(ty+1)*16-2,unten=fuss+4;
    if(b.y>fuss&&oben<unten&&rechts>mx-16&&links<mx+16)return true;
    /* Das Feld daneben (Scheune, Kornspeicher, Bienenhaus) liegt flach auf dem Boden und wird über das Bodenbild gezeichnet:
       jede Krone, die hineinragt, würde abgeschnitten (Bild nach v122, Tanne unter einem Feld) */
    if(!bp[2])return false;const f=feldVon(bp);
    return b.y>f.y0*16&&oben<(f.y0+f.h)*16&&rechts>f.x0*16&&links<(f.x0+f.b)*16})}

/* Seit Paket 21c: wie stark ein Bodenpunkt selbst leuchtet (0 bis 1). Lava glüht, Pilze im Zauberwald, Kristalle und Funken schimmern. */
const hell=c=>(c[0]*.3+c[1]*.55+c[2]*.15);
const KRISTALL_GLUT=new Set(['252,242,255','240,252,255','196,164,244','160,218,246','236,226,255']);
function glut(m,col){
  if(m==='lava')return col[0]>160?.95:0;
  if(m==='vulkan')return col[0]===228?.7:0;
  if(m==='zauber')return hell(col)>150?.7:0;
  if(m==='kristall')return KRISTALL_GLUT.has(col.join(','))?.45:0;   // nur die Kristalle selbst, nicht der helle Schnee darum
  if(m==='moor')return col[0]===190&&col[1]===240?.6:0;
  if(m==='klippe')return col[0]===236&&col[1]===150?.4:0;
  return 0;
}

/* Seit 21f: Bäume im Boden (Wald, Waldsaum). Ein Raster von Zellen über die Welt, in jeder Zelle höchstens ein Baum an einer
   festen Stelle. So laufen Wald und Saum über die Gebietsgrenze gleich weiter. Jeder Baum hat ein festes Alter beim Öffnen
   des Gebiets (vor) und wächst mit dem Alter des Gebiets (alter, in Tagen) eine Stufe pro Monat. Was noch nicht gekeimt ist,
   fehlt, dort liegt Waldboden. Im Wald stehen meist alte Bäume, am Saum gemischt, auch junge. */
const rgbMerk=new Map();
function rgbVon(h){let c=rgbMerk.get(h);if(!c){c=[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];rgbMerk.set(h,c)}return c}
const BUNT=new Set(['altrot','altorange','altgold','birke','palme','duerr']);
const KRONE_EIGEN={zauber:'zauber',farn:'farn',urwald:'urwald',heide:'birke',oase:'palme'};
/* Alter Wald (v161): drei Sorten in Gruppen, dazwischen ein paar Tannen. Im Herbst werden sie rot, orange und golden */
export const altKrone=(z,X,Y)=>{if(z<.13)return 'tanne';const v=vn(X/1.8+9960,Y/1.8+9960)*.55+z*.45;return v<.45?'altrot':v<.59?'altorange':'altgold'};
const ZW=12,ZS=13;   // Zellen im Wald und am Saum, in Einheiten
/* Seit 21f: jede Welt hat ihren Wald. nadel: hier stünde in der Welt von heute eine Tanne (Höhe, Nadelwaldfleck, Waldrand). */
function waldArt(welt,z,nadel){
  if(welt==='urzeit')return z<.45?'farn':'urwald';
  if(welt==='meer')return z<.5?'palme':'urwald';
  if(welt==='fantasy')return nadel&&z<.4?'tanne':z<.3?'zauber':'laub';
  return nadel?'tanne':'laub';
}
function waldBaeume(g,{GE,EW,RANDU,alterBei,saum,ohneWinter,abstandZu,kuenftig=[]}){   // kuenftig: was erst noch keimt
  const welt=aktuelleKarte().merkmale;
  const UX0=g.gx*UB,UY0=g.gy*UH,out=[],x0=g.gx*KB,y0=g.gy*KH;
  const alterVon=(ux,uy)=>alterBei(g.gx+Math.floor(ux/UB),g.gy+Math.floor(uy/UH));
  const G_=(ux,uy)=>ux<-RANDU||uy<-RANDU||ux>=UB+RANDU||uy>=UH+RANDU?gelaende(x0+ux/16,y0+uy/16):GE[(uy+RANDU)*EW+ux+RANDU];
  /* Kronen ragen nach oben und zur Seite: auch Bäume knapp unter und neben dem Gebiet zählen, sonst entstünde an der Grenze eine Naht */
  const L=-22,R_=UB+22,O=-6,U=UH+44;
  /* v161: am Rand zum Unerforschten keine Bäume, deren Krone oder Seite dort gerade abgeschnitten wäre */
  const zuOben=abstandZu(KB/2,0)<.01,zuLinks=abstandZu(0,KH/2)<.01,zuRechts=abstandZu(KB,KH/2)<.01,zuUnten=abstandZu(KB/2,KH)<.01;
  /* v166 (Bild des Nutzers): im Meer endet jede Insel in ihrem Gebiet, ihre Bäume ragen darum ganz über Küste und Gebietskante (b.oben, karte.js
     zeichnet das über die Kante). Nur was seitlich wirklich angeschnitten wäre, fehlt: dafür wird der Baum einmal zur Probe gezeichnet. */
  const meer2=istMeer2(),ragt=b=>{if(!zuLinks&&!zuRechts)return false;let x0=1e9,x1=-1e9;baumZeichnen(x=>{if(x<x0)x0=x;if(x>x1)x1=x},b.x,b.y,b.r,b.art,b.s,{stufe:b.stufe,schnee:b.schnee,stamm:b.stamm??true});
    return zuLinks&&x0<0||zuRechts&&x1>=UB};
  const geschnitten=(ux,uy,r,art)=>meer2?zuUnten&&uy>=UH||zuOben&&uy<0:zuOben&&uy<r*(art==='tanne'?3.1:2.4)||zuLinks&&ux<r*1.2||zuRechts&&ux>UB-r*1.2||zuUnten&&uy>=UH;
  for(let cy=Math.floor((UY0+O)/ZW);cy<=Math.floor((UY0+U)/ZW);cy++)for(let cx=Math.floor((UX0+L)/ZW);cx<=Math.floor((UX0+R_)/ZW);cx++){
    const ux=cx*ZW+Math.floor(hash(cx,cy,301)*ZW)-UX0,uy=cy*ZW+Math.floor(hash(cx,cy,302)*ZW)-UY0,G=G_(ux,uy);
    if(!G||G.art!=='wald'||hash(cx,cy,303)>.92)continue;
    const h=hash(cx,cy,304),vor=h<.1?h*600:h<.3?60+(h-.1)*150:90+h*300,stufe=stufeAusTagen(alterVon(ux,uy)+vor);
    const hoch=G.hoehe>.68&&!ohneWinter,eigen=KRONE_EIGEN[G.merkmal];
    const rand=[[14,0],[-14,0],[0,14],[0,-14]].some(([ax,ay])=>{const n=G_(ux+ax,uy+ay);return n&&n.art!=='wald'});
    const z=hash(cx,cy,305),art=eigen??(G.merkmal==='altwald'?altKrone(z,x0+ux/16,y0+uy/16):null)??waldArt(welt,z,hoch||G.hoehe>.6&&z<.6||vn((UX0+ux)/40+40,(UY0+uy)/40)>.66||rand&&z<.35);
    const s=Math.floor(hash(cx,cy,306)*1e5),r=groesseVon(art,Math.max(0,stufe),s);if(geschnitten(ux,uy,r,art))continue;
    (stufe<0?kuenftig:out).push({x:ux,y:uy,art,stufe,r,s,schnee:hoch&&art==='tanne',stamm:rand})}
  if(saum)for(let cy=Math.floor((UY0+O)/ZS);cy<=Math.floor((UY0+U)/ZS);cy++)for(let cx=Math.floor((UX0+L)/ZS);cx<=Math.floor((UX0+R_)/ZS);cx++){
    const ux=cx*ZS+Math.floor(hash(cx,cy,311)*ZS)-UX0,uy=cy*ZS+Math.floor(hash(cx,cy,312)*ZS)-UY0,G=G_(ux,uy);
    if(!G||G.art==='wald'||OHNE_KRONE.has(G.art)||hash(cx,cy,313)>.7)continue;
    const tx=ux/16,ty=uy/16,X=x0+tx,Y=y0+ty,rd=abstandZu(tx,ty),sw=.8+1.6*vn(X*.35,Y*.35);
    if(rd<sw||rd>=sw+.9)continue;
    const h=hash(cx,cy,314),stufe=stufeAusTagen(alterVon(ux,uy)-40+h*300);
    const hoch=G.hoehe>.68&&!ohneWinter,z=hash(cx,cy,315),rot=G.merkmal==='rotsand'||G.merkmal==='rotfels';
    if(rot&&z>.45)continue;
    const art=rot?'duerr':G.merkmal==='altwald'?altKrone(z,X,Y):G.merkmal==='heide'&&z<.6?'birke':hoch||z<.35?'tanne':z<.5?'busch':'laub';
    const s=Math.floor(hash(cx,cy,316)*1e5),r=groesseVon(art,Math.max(0,stufe),s);
    if(geschnitten(ux,uy,r,art))continue;
    (stufe<0?kuenftig:out).push({x:ux,y:uy,art,stufe,r,s,schnee:hoch&&art==='tanne'})}
  return (meer2?out.filter(b=>!ragt(b)):out).sort((a,b)=>a.y-b.y||a.x-b.x);
}

/* Nebel über das fertige Bild legen (nebel: Deckkraft je Einheit) */
function vernebeln(c,nebel,farbe=PAL.nebel[0]){
  const img=c.getImageData(0,0,UB,UH),d=img.data;
  for(let i=0;i<nebel.length;i++){const k=nebel[i];if(k<=0)continue;const j=i*4;
    d[j]+=(farbe[0]-d[j])*k;d[j+1]+=(farbe[1]-d[j+1])*k;d[j+2]+=(farbe[2]-d[j+2])*k}
  c.putImageData(img,0,0);
}

const alsBild=cv=>{const bild=document.createElement('canvas');bild.width=GEBIET_B;bild.height=GEBIET_H;
  const b=bild.getContext('2d');b.imageSmoothingEnabled=false;b.drawImage(cv,0,0,GEBIET_B,GEBIET_H);return bild};

/* Wald unter der ganzen Karte: ein nahtlos kachelbares Stück aus Baumkronen mit leichtem Nebel */
/* nebel:false: ohne Nebel, damit jahreszeitfarben.js die Baumfarben noch erkennt. Den Nebel legt dann waldNebel darüber. */
export function erzeugeWald({nebel:mitNebel=true}={}){
  const cv=document.createElement('canvas');cv.width=UB;cv.height=UH;
  const c=cv.getContext('2d');
  c.fillStyle='#102418';c.fillRect(0,0,UB,UH);
  /* Seit 21f: Bäume in Schichten, nahtlos gekachelt (die Fläche ist ein Vielfaches der Zellen), alt und jung gemischt */
  {const img=c.getImageData(0,0,UB,UH),d=img.data,liste=[];
    for(let cy=0;cy<UH/ZW;cy++)for(let cx=0;cx<UB/ZW;cx++){if(hash(cx,cy,321)>.94)continue;
      const h=hash(cx,cy,322),stufe=h<.08?1:h<.25?2:3,z=hash(cx,cy,323),wa=cx/(UB/ZW)*Math.PI*2,wb=cy/(UH/ZW)*Math.PI*2,
        art=vn(Math.cos(wa)*1.6+3,Math.sin(wa)*1.6+Math.cos(wb)*1.6+Math.sin(wb)*.7)>.62||z<.18?'tanne':'laub',s=Math.floor(hash(cx,cy,324)*1e5);
      liste.push({x:cx*ZW+Math.floor(hash(cx,cy,325)*ZW),y:cy*ZW+Math.floor(hash(cx,cy,326)*ZW),art,stufe,s,r:groesseVon(art,stufe,s)})}
    /* Nahtlos: Bäume nahe am Rand kommen als Kopie auch auf die andere Seite, alles nach dem Fußpunkt geordnet und am Rand abgeschnitten.
       So liegen Kronen über der Kante in derselben Reihenfolge wie mitten in der Fläche. */
    const alle=[];for(const b of liste)for(const dy of [-UH,0,UH])for(const dx of [-UB,0,UB]){const x=b.x+dx,y=b.y+dy;
      if(x>-26&&x<UB+26&&y>-6&&y<UH+44)alle.push({...b,x,y})}
    alle.sort((a,b)=>a.y-b.y||a.x-b.x);
    const setz=(ix,iy,f)=>{if(ix<0||iy<0||ix>=UB||iy>=UH)return;const c3=rgbVon(f),i=(iy*UB+ix)*4;d[i]=c3[0];d[i+1]=c3[1];d[i+2]=c3[2];d[i+3]=255};
    /* eine Stufe dunkler als die Bäume in den Gebieten: der Wald unter dem Nebel liegt tiefer, die Lichtung hebt sich ab */
    const tiefer=P=>[P[0],P[0],P[1],P[2],P[3],P[4]],PL=tiefer(REIHE.laub),PN=tiefer(REIHE.nadel);
    for(const b of alle)baumZeichnen(setz,b.x,b.y,b.r,b.art,b.s,{stufe:b.stufe,stamm:false,P:b.art==='tanne'?PN:PL});
    /* Nebel gleich in dieselben Daten, so wird die Fläche nur einmal gelesen */
    if(mitNebel){const N=waldNebelFeld(),f=PAL.nebel[0];for(let k=0;k<N.length;k++){const j=k*4,q=N[k];d[j]+=(f[0]-d[j])*q;d[j+1]+=(f[1]-d[j+1])*q;d[j+2]+=(f[2]-d[j+2])*q}}
    c.putImageData(img,0,0)}
  return alsBild(cv);
}
let nebelFeld=null;
function waldNebelFeld(){if(nebelFeld)return nebelFeld;nebelFeld=new Float32Array(UB*UH);
  for(let y=0;y<UH;y++)for(let x=0;x<UB;x++){const a=x/UB*Math.PI*2,b=y/UH*Math.PI*2;
    nebelFeld[y*UB+x]=.1+vn(Math.cos(a)*2+5,Math.sin(a)*2+Math.cos(b)*2)*.06}
  return nebelFeld}
/* Der leichte Nebel über dem Wald, auf ein fertiges (auch gefärbtes) Bild in Gebietsgröße */
export function waldNebel(bild){
  const cv=document.createElement('canvas');cv.width=bild.width;cv.height=bild.height;const c=cv.getContext('2d');c.drawImage(bild,0,0);
  const img=c.getImageData(0,0,cv.width,cv.height),d=img.data,N=waldNebelFeld(),f=PAL.nebel[0],W=cv.width;
  for(let y=0;y<cv.height;y++)for(let x=0;x<W;x++){const k=N[(y>>1)*UB+(x>>1)],j=(y*W+x)*4;
    d[j]+=(f[0]-d[j])*k;d[j+1]+=(f[1]-d[j+1])*k;d[j+2]+=(f[2]-d[j+2])*k}
  c.putImageData(img,0,0);return cv;
}

/* Seit Paket 18: Ahnung der Landschaft unter dem Nebel (zuerst in der Urzeit). Statt Wald liegt dort die echte Landschaft,
   grob abgetastet (vier Proben pro Kachel), weich hochskaliert und etwas gedämpft, wie durch Dunst gesehen.
   Ergebnis: ein kleines Bild, vier Pixel pro Kachel. */
const AHNUNG={
  steppe:[184,160,108],wueste:[210,188,136],sandstein:[164,114,78],vulkan:[72,64,64],lava:[214,96,42],teer:[44,38,34],
  farn:[78,104,50],urwald:[54,72,38],sumpf:[82,96,58],
  wasser:[74,112,120],meer:[44,92,120],ufer:[150,132,92],strand:[210,192,142],wiese:[150,150,90],huegel:[170,142,96],
  wald:[66,88,48],fels:[120,112,100],schnee:[220,224,226],feld:[190,170,90]};
/* Seit Paket 21 auch für Fantasy und Meer: eigene Farben pro Welt. Im Meer bleibt das Meer durchsichtig (darunter liegt das offene Meer),
   nur die Inseln bekommen eine Ahnung von Sand und Grün statt Bäumen. */
const AHNUNG_FANTASY={...AHNUNG,wiese:[132,150,96],wald:[76,96,78],zauber:[112,92,150],moor:[70,80,62],kristall:[176,170,206],eiswall:[206,222,236],klippe:[150,96,84],insel:[150,170,110]};
const AHNUNG_MEER={...AHNUNG,wiese:[132,160,96],wald:[94,130,76],insel:null,vulkaninsel:null,vulkan:[70,64,62],lava:[200,96,48],kreide:[214,214,204],lagune:[96,170,178],riff:null,kelp:null};
/* 0 an der Schwelle des Hexenmoors, 1 gut eine Kachel weiter drinnen (Schwelle wie in weltkarte.js) */
function moorKante(X,Y){const {ox,oy}=aktuelleKarte(),v=vn((X+ox)/40+2500,(Y+oy)/40+2500);return Math.max(0,Math.min(1,(v-.67)/.035))}

/* Seit v158 mit AHNUNG_RAND Bildpunkten aus den Nachbarzellen ringsum: beim weichen Hochziehen klemmte das Bild sonst an seinem Rand,
   das gab an jeder Zellgrenze einen feinen senkrechten oder waagrechten Sprung (Bruch im Nebel bei Zoom 6). */
export const AHNUNG_RAND=2;
export function erzeugeAhnung(gx,gy,welt='urzeit'){
  const N=4,w=KB*N+2*AHNUNG_RAND,h=KH*N+2*AHNUNG_RAND,U=3,M=U+AHNUNG_RAND,W=KB*N+2*M,H=KH*N+2*M,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d'),img=c.createImageData(w,h),d=img.data,meer=welt==='meer',T=meer?AHNUNG_MEER:welt==='fantasy'?AHNUNG_FANTASY:AHNUNG;
  /* Seit Paket 21 mit Rand (M) und danach leicht verwischt: so laufen auch harte Grenzen im Gelände weich aus, über die Gebietsgrenzen hinweg gleich. */
  const F=new Float32Array(W*H*4),meer2=istMeer2();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const X=gx*KB+(x-M+.5)/N,Y=gy*KH+(y-M+.5)/N,G=gelaende(X,Y),i=(y*W+x)*4;
    /* Seit Paket 37 (Meer 2): auch das Unerforschte zeigt sein Wasser, flach hell und tief dunkel. Vorher lag jedes offene Gebiet als
       helles Rechteck im dunklen Meer. Die Wellen legt die Karte darüber (erzeugeWellen). */
    if(G.art==='meer'&&meer2){const M=meerBild(X,Y);let f=meerFarbe(M,M.tiefe,X*16,Y*16);if(M.kelp)f=mix(f,[44,100,60],.2*M.kelp);for(let q=0;q<3;q++)F[i+q]=f[q];F[i+3]=1;continue}
    if(G.art==='meer')continue;   // seit Paket 21 in allen Welten: das Meer bleibt durchsichtig, darunter liegt offenes Meer wie an der Küste
    let f=(G.merkmal&&T[G.merkmal]&&!(G.merkmal==='sumpf'&&G.art==='wasser'))?T[G.merkmal]:T[G.art]??T.steppe;
    if(G.art==='wasser'&&G.merkmal==='sumpf')f=[70,92,70];
    if(G.art==='wasser'&&G.merkmal==='moor')f=[60,78,74];
    else if(G.merkmal==='moor')f=mix(T[G.art]??T.steppe,f,moorKante(X,Y));
    const j=(hash(Math.floor(X*N),Math.floor(Y*N),95)-.5)*14;
    const DU=[136,134,128],k=meer?.35:.5;   // Dunst: Farben zu einem kühlen Grau gezogen und etwas dunkler (Paket 21: deutlicher verschleiert)
    for(let q=0;q<3;q++)F[i+q]=(f[q]+(DU[q]-f[q])*k)*.9+j;F[i+3]=1}
  /* Weichzeichnen: zweimal ein Kasten von 3 mal 3, mit Gewicht nach Deckkraft (das durchsichtige Meer färbt nicht ab) */
  let A=F;for(let r=0;r<2;r++){const B=new Float32Array(W*H*4);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s0=0,s1=0,s2=0,sa=0,n=0;
      for(let dy=-1;dy<=1;dy++){const yy=y+dy;if(yy<0||yy>=H)continue;for(let dx=-1;dx<=1;dx++){const xx=x+dx;if(xx<0||xx>=W)continue;
        const i=(yy*W+xx)*4,a=A[i+3];s0+=A[i]*a;s1+=A[i+1]*a;s2+=A[i+2]*a;sa+=a;n++}}
      const o=(y*W+x)*4;if(sa>0){B[o]=s0/sa;B[o+1]=s1/sa;B[o+2]=s2/sa}B[o+3]=sa/n}
    A=B}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((y+U)*W+x+U)*4,o=(y*w+x)*4;
    d[o]=A[i];d[o+1]=A[i+1];d[o+2]=A[i+2];d[o+3]=Math.round(A[i+3]*255)}
  c.putImageData(img,0,0);
  return cv;   // klein (72 x 60 und der Rand), die Karte zeichnet es weich auf Gebietsgröße
}

/* v166 (Bild des Nutzers): In der Standardwelt ist das Unerforschte Wald, auf Seen und Flüssen standen darum Bäume. Jetzt zeigt sich dort das Wasser,
   so wie im Meer: grob abgetastet, weich, flach hell und tief dunkel. Alles andere bleibt durchsichtig, darunter liegt der Wald.
   Ergebnis wie erzeugeAhnung (klein, mit AHNUNG_RAND), oder null, wenn in der Zelle kein Wasser liegt. */
export function erzeugeWasserAhnung(gx,gy){
  const N=4,w=KB*N+2*AHNUNG_RAND,h=KH*N+2*AHNUNG_RAND,M=1+AHNUNG_RAND,W=KB*N+2*M,H=KH*N+2*M,F=new Float32Array(W*H*4),R=WASSER_REIHE.wasser;let etwas=false;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const G=gelaende(gx*KB+(x-M+.5)/N,gy*KH+(y-M+.5)/N);if(G.art!=='wasser'||G.merkmal==='quelle')continue;   // warme Quellen eines noch verborgenen Vulkans verraten sich nicht
    const t=Math.min(4.999,Math.max(0,(G.tiefe??.5)*5.4)),k=Math.floor(t),f=G.merkmal==='sumpf'?[70,92,70]:G.merkmal==='moor'?[60,78,74]:mix(R[k],R[k+1],t-k),i=(y*W+x)*4;
    F[i]=f[0]*.92;F[i+1]=f[1]*.92;F[i+2]=f[2]*.92;F[i+3]=1;etwas=true}
  if(!etwas)return null;
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d'),img=c.createImageData(w,h),d=img.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r=0,g=0,b=0,a=0;
    for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++){const i=((y+dy)*W+x+dx)*4;if(F[i+3]){r+=F[i];g+=F[i+1];b+=F[i+2];a++}}
    if(!a)continue;const o=(y*w+x)*4;d[o]=r/a;d[o+1]=g/a;d[o+2]=b/a;d[o+3]=Math.round(a/9*255)}
  c.putImageData(img,0,0);return cv;
}

/* Seit Paket 14: In der Meereswelt liegt unter der ganzen Karte offenes Meer statt Wald. Nahtlos kachelbar,
   tiefes Blau mit langsamen Wellenkämmen und ein paar Schaumkronen. Der Nebel liegt darüber wie über dem Wald. */
export function erzeugeMeer(){
  const cv=document.createElement('canvas');cv.width=UB;cv.height=UH;
  const c=cv.getContext('2d'),img=c.createImageData(UB,UH),d=img.data,P=PAL.meer;
  for(let y=0;y<UH;y++)for(let x=0;x<UB;x++){const a=x/UB*Math.PI*2,b=y/UH*Math.PI*2;
    const t=vn(Math.cos(a)*1.6+12,Math.sin(a)*1.6+Math.cos(b)*1.6+Math.sin(b)*.8);
    const w=Math.sin(y*.9+Math.sin(a*3)*2+Math.cos(b*2)*3);
    let col=mix(P[1],[20,58,84],.35+t*.3);
    if(w>.93&&hash(x>>2,y,91)>.45)col=mix(col,P[2],.7);
    if(hash(x,y,92)>.9985)col=P[3];
    const i=(y*UB+x)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255}
  c.putImageData(img,0,0);
  const nebel=new Float32Array(UB*UH);
  for(let y=0;y<UH;y++)for(let x=0;x<UB;x++){const a=x/UB*Math.PI*2,b=y/UH*Math.PI*2;
    nebel[y*UB+x]=.12+vn(Math.cos(a)*2+5,Math.sin(a)*2+Math.cos(b)*2)*.08}
  vernebeln(c,nebel);
  return alsBild(cv);
}

/* Seit Paket 37 (Meer 2): nur die Wellenkämme und ein paar Schaumpunkte, durchsichtig, über dem Wasser des Unerforschten */
export function erzeugeWellen(gx,gy){
  /* Seit v155 nach der Tiefe wie im offenen Gebiet (kammTon), sonst begannen die Striche an der Gebietsgrenze auf
     einer senkrechten Linie. Die Tiefe wird je Kachel einmal gerechnet und dazwischen weich gemischt. */
  const TW=KB+1,TT=new Float32Array(TW*(KH+1));for(let y=0;y<=KH;y++)for(let x=0;x<TW;x++)TT[y*TW+x]=meerBild(gx*KB+x,gy*KH+y).tiefe;
  const tiefe=(x,y)=>{const X=x/16,Y=y/16,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,k=j*TW+i;return (TT[k]*(1-u)+TT[k+1]*u)*(1-v)+(TT[k+TW]*(1-u)+TT[k+TW+1]*u)*v};
  const cv=document.createElement('canvas');cv.width=UB;cv.height=UH;const c=cv.getContext('2d'),img=c.createImageData(UB,UH),d=img.data;
  for(let y=0;y<UH;y++)for(let x=0;x<UB;x++){const i=(y*UB+x)*4;
    if(!wellenkamm(x,y))continue;const e=tiefe(x,y);if(e<=.2)continue;
    const P=PAL.meer[2];d[i]=P[0];d[i+1]=P[1];d[i+2]=P[2];d[i+3]=Math.round(kammTon(e)*255)}
  c.putImageData(img,0,0);return alsBild(cv);
}

/* Nebelschicht für die ganze Karte: weiche Schwaden, nahtlos kachelbar, mit Deckkraft. Wird langsam darübergeschoben. */
export function erzeugeNebel(f=PAL.nebel[0]){   // f: Farbe, seit Paket 11b pro Welt
  const W=144,H=120,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const c=cv.getContext('2d'),img=c.createImageData(W,H),d=img.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=x/W*Math.PI*2,b=y/H*Math.PI*2;
    const v=Math.sin(a+Math.sin(b)*1.3)*.5+Math.sin(b*2+Math.cos(a*2)*.9)*.35+Math.sin(a*3-b)*.15;
    const i=(y*W+x)*4;d[i]=f[0];d[i+1]=f[1];d[i+2]=f[2];d[i+3]=Math.max(0,v-.05)*120}
  c.putImageData(img,0,0);
  return cv;   // klein, wird weich auf 4-fache Größe gestreckt
}

/* Seit 16b: eine einzelne Wolke aus Nebel, die ab und zu über die ganze Karte zieht. Weiße weiche Flecken auf durchsichtigem Grund,
   die Farbe kommt beim Zeichnen dazu (source-in). n: Nummer, jede Wolke hat eine etwas andere Form. */
export function erzeugeWolke(n=0){
  const W=128,H=80,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const c=cv.getContext('2d');
  for(let i=0;i<9;i++){
    const x=W*(.2+.6*hashW(n,i,1)),y=H*(.32+.36*hashW(n,i,2)),r=H*(.2+.2*hashW(n,i,3));
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.7)');g.addColorStop(.6,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  return cv;
}
const hashW=(a,b,c)=>{let h=Math.imul(a*374761393+b*668265263+c*2246822519,1)>>>0;h=Math.imul(h^h>>>13,1274126177)>>>0;return ((h^h>>>16)>>>0)/4294967296};

