/* Paket 36: Wetter zeichnen. Die Werte kommen aus wetterlage.js (wetterVon), gezeichnet wird in drei Schritten aus karte.js:

   1. wetterUnten(u)   in Weltkoordinaten, vor dem Nebel des Unerforschten: Wolkenschatten, Nebelschwaden, Sandbänder,
                       Regenvorhänge über dem Meer, Dampf nach dem Tropenregen.
   2. wetterDecke(u)   auf dem ganzen Bild, nach dem Licht und vor allem, was selbst leuchtet: die Bedeckung dunkelt
                       (multiply), Nebel hellt auf, Sandsturm färbt. Nach dem Check-in reißt über der Baustelle ein Loch auf.
   3. wetterLuft(u)    auf dem ganzen Bild, ganz oben: Regen (im Zauberland Funkelregen), Böen, Sandkörner, Blitze,
                       Regenbogen, Sternschnuppen.

   u: {c, W, H, s, ox, oy, sicht, z, still, T, w (Wetter), welt, px (Bildpunkte der Fläche je CSS-Pixel), auf ({x,y,a} oder null)}
   Alles hängt nur an der Zeit z und am Ort (wie wetter.js), bei reduzierter Bewegung steht z, dann fällt nichts und es blitzt nicht.
   Regen und Blitze liegen in Bildpunkten der Fläche, nicht der Welt: sie fallen vor der Kamera und sehen bei jedem Zoom gleich aus. */
import {hash} from './rauschen.js';
import {fleckIn} from './wetter.js';

const klemme=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const glatt=(a,b,x)=>{const t=klemme((x-a)/(b-a));return t*t*(3-2*t)};
const rgb=(a,al)=>`rgba(${a[0]|0},${a[1]|0},${a[2]|0},${al})`;

/* Wie viel Sonne gerade da ist (0 nachts, 1 am Tag) */
const sonnig=T=>T.vogel??1;

/* ---------- 1. Unten, in der Welt ---------- */
export function wetterUnten(u){
  const {c,sicht,z,T,w,welt}=u;
  /* Wolkenschatten: am deutlichsten bei halber Bedeckung, bei geschlossener Decke gibt es keine einzelnen Schatten mehr */
  const ws=w.wolken*(1-w.wolken)*4*sonnig(T)*(1-w.nebel);
  if(ws>.03)felder(c,sicht,z,{P:1100,n:2,b:[520,900],h:[300,520],wind:[7,2.5],farbe:'#141c28',a:.11*ws,salz:401,klumpen:true});
  /* Nebel über allem: weiche Schwaden, die langsam ziehen (die gleichmäßige Fläche kommt in wetterDecke) */
  if(w.nebel>.03)felder(c,sicht,z,{P:700,n:3,b:[420,760],h:[140,260],wind:[5,1],farbe:rgb(nebelFarbe(T,welt),1),a:.35*w.nebel,salz:411,puls:true});
  /* Sandsturm: rötliche Bänder ziehen schnell über die offenen Gebiete */
  if(w.sand>.03)felder(c,sicht,z,{P:640,n:3,b:[700,1100],h:[70,150],wind:[38,5],farbe:'#c87a48',a:.38*w.sand,salz:421});
  /* Meer: Regenvorhänge draußen auf dem Wasser, wenn es irgendwo regnet oder bald regnen wird */
  if(welt==='meer'){const v=Math.max(w.regen,(w.wolken-.5)*1.4);
    if(v>.05)vorhaenge(c,sicht,z,v)}
  /* Urzeit: Dampf steigt auf, wenn der warme Regen aufgehört hat */
  if(welt==='urzeit'&&w.nachRegen>.05)dampf(c,sicht,z,w.nachRegen);
}
/* Ein Feld aus Zellen P mal P, in jeder n weiche Flecken an fester Stelle, das ganze Feld treibt mit dem Wind */
function felder(c,sicht,z,{P,n,b,h,wind,farbe,a,salz,puls=false,klumpen=false}){
  const bild=fleckIn(farbe),ox=z*wind[0],oy=z*wind[1];
  const x0=Math.floor((sicht.x0-ox)/P)-1,x1=Math.floor((sicht.x1-ox)/P)+1,y0=Math.floor((sicht.y0-oy)/P)-1,y1=Math.floor((sicht.y1-oy)/P)+1;
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++)for(let i=0;i<n;i++){
    const h1=hash(cx*7+i,cy,salz),h2=hash(cx,cy*7+i,salz+1),h3=hash(cx+i,cy-i,salz+2);
    const bb=b[0]+(b[1]-b[0])*h3,hh=h[0]+(h[1]-h[0])*hash(cx-i,cy+i,salz+3);
    const x=cx*P+ox+h1*P-bb/2,y=cy*P+oy+h2*P-hh/2;
    if(x>sicht.x1||y>sicht.y1||x+bb<sicht.x0||y+hh<sicht.y0)continue;
    let al=a*(.6+.4*h3);if(puls)al*=.6+.4*Math.sin(z*.2+h1*20);
    c.globalAlpha=Math.max(0,al);
    /* klumpen: drei überlappende Flecken, damit ein Wolkenschatten nicht wie eine Scheibe aussieht */
    if(klumpen)for(let j=0;j<3;j++){const f=.55+.3*hash(cx+j,cy*3+i,salz+5),dx=(hash(cx*3+j,cy+i,salz+6)-.5)*bb*.6,dy=(hash(cx+i,cy*3+j,salz+7)-.5)*hh*.5;
      c.drawImage(bild,x+bb*(1-f)/2+dx,y+hh*(1-f)/2+dy,bb*f,hh*f)}
    else c.drawImage(bild,x,y,bb,hh)}
  c.globalAlpha=1;
}
function vorhaenge(c,sicht,z,v){
  const P=1300,bild=fleckIn('#5a6a7c'),ox=z*9;
  const x0=Math.floor((sicht.x0-ox)/P)-1,x1=Math.floor((sicht.x1-ox)/P)+1,y0=Math.floor(sicht.y0/P)-1,y1=Math.floor(sicht.y1/P)+1;
  c.fillStyle='#8ea0b4';
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
    if(hash(cx,cy,431)<.35)continue;
    const bb=160+hash(cx,cy,432)*140,hh=420+hash(cx,cy,433)*260,x=cx*P+ox+hash(cx,cy,434)*(P-bb),y=cy*P+hash(cx,cy,435)*(P-hh);
    if(x>sicht.x1||y>sicht.y1||x+bb<sicht.x0||y+hh<sicht.y0)continue;
    c.globalAlpha=.32*v;c.drawImage(bild,x,y,bb,hh);
    /* Striche im Vorhang, schräg fallend */
    for(let i=0;i<18;i++){const sx=x+bb*(.2+.6*hash(cx*19+i,cy,436)),t=(z*.9+hash(i,cx,437))%1,sy=y+hh*(.15+.7*t);
      c.globalAlpha=.3*v*Math.sin(t*Math.PI);c.fillRect(Math.round((sx+t*12)/2)*2,Math.round(sy/2)*2,2,10)}
  }
  c.globalAlpha=1;
}
function dampf(c,sicht,z,v){
  const P=420,bild=fleckIn('#f2f4f0');
  const x0=Math.floor(sicht.x0/P),x1=Math.floor(sicht.x1/P),y0=Math.floor(sicht.y0/P),y1=Math.floor(sicht.y1/P)+1;
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++)for(let i=0;i<3;i++){
    const l=7+hash(cx,cy*5+i,441)*5,t=((z+hash(cx*5+i,cy,442)*l*3)/l)%1,x=cx*P+hash(cx,cy+i,443)*P+Math.sin(t*4+i)*10,y=cy*P+hash(cx+i,cy,444)*P-t*70;
    const g=40+t*60;c.globalAlpha=.3*v*Math.sin(t*Math.PI);c.drawImage(bild,x-g/2,y-g/2,g,g*.7)}
  c.globalAlpha=1;
}
const NEBEL_WELT={fantasy:[214,196,240],urzeit:[226,190,156],meer:[214,226,232]};
function nebelFarbe(T,welt){const n=T.nebel??[220,226,232],w=NEBEL_WELT[welt];return w?n.map((v,i)=>v*.5+w[i]*.5):n}

/* ---------- 2. Decke über dem Bild ---------- */
let deckFlaeche=null;
export function wetterDecke(u){
  const {c,W,H,T,w,welt,auf}=u;
  const tag=sonnig(T);
  /* Dunkler bei Bedeckung, Gewitter noch dunkler. Nachts ist es ohnehin dunkel, da dunkelt es weniger. */
  const k=(.3*w.wolken**1.5+.16*w.gewitter+.06*w.regen)*(.45+.55*tag);
  const sand=w.sand;
  const mul=[255*(1-k)*(1-.02*sand),255*(1-k*.94)*(1-.22*sand),255*(1-k*.8)*(1-.42*sand)];
  const nebel=w.nebel*.42,nf=nebelFarbe(T,welt);
  const sandDunst=sand*.16;
  if(k<.01&&sand<.01&&nebel<.01&&!(auf&&auf.a>=.01))return;
  c.save();c.setTransform(1,0,0,1,0,0);
  if(!auf||auf.a<.01){
    if(k>.01||sand>.01){c.globalCompositeOperation='multiply';c.fillStyle=rgb(mul,1);c.fillRect(0,0,W,H)}
    c.globalCompositeOperation='source-over';
    if(nebel>.01){c.fillStyle=rgb(nf,nebel);c.fillRect(0,0,W,H)}
    if(sandDunst>.01){c.fillStyle=rgb([214,150,96],sandDunst);c.fillRect(0,0,W,H)}
  }else{
    /* Nach dem Check-in: die Decke auf einer kleinen Fläche, über der Baustelle ein weiches Loch */
    const F=4,fw=Math.ceil(W/F),fh=Math.ceil(H/F);
    if(!deckFlaeche)deckFlaeche=document.createElement('canvas');
    if(deckFlaeche.width!==fw||deckFlaeche.height!==fh){deckFlaeche.width=fw;deckFlaeche.height=fh}
    const d=deckFlaeche.getContext('2d'),r=auf.r*auf.a/F,lochBild=fleckIn('#ffffff');
    const loch=()=>{d.globalCompositeOperation='destination-out';d.globalAlpha=1;d.drawImage(lochBild,auf.cx/F-r,auf.cy/F-r*.8,r*2,r*1.6);d.drawImage(lochBild,auf.cx/F-r*.6,auf.cy/F-r*.5,r*1.2,r);d.globalCompositeOperation='source-over'};
    if(k>.01||sand>.01){
      /* multiply mit Loch: außen die Farbe, im Loch weiß (weiß ändert beim Multiplizieren nichts) */
      d.globalCompositeOperation='source-over';d.fillStyle='#ffffff';d.fillRect(0,0,fw,fh);
      d.fillStyle=rgb(mul,1);d.fillRect(0,0,fw,fh);
      d.globalCompositeOperation='destination-out';d.drawImage(lochBild,auf.cx/F-r,auf.cy/F-r*.8,r*2,r*1.6);d.drawImage(lochBild,auf.cx/F-r*.6,auf.cy/F-r*.5,r*1.2,r);
      d.globalCompositeOperation='destination-over';d.fillStyle='#ffffff';d.fillRect(0,0,fw,fh);d.globalCompositeOperation='source-over';
      c.imageSmoothingEnabled=true;c.globalCompositeOperation='multiply';c.drawImage(deckFlaeche,0,0,fw*F,fh*F);c.globalCompositeOperation='source-over'}
    if(nebel>.01||sandDunst>.01){
      d.clearRect(0,0,fw,fh);
      if(nebel>.01){d.fillStyle=rgb(nf,nebel);d.fillRect(0,0,fw,fh)}
      if(sandDunst>.01){d.fillStyle=rgb([214,150,96],sandDunst);d.fillRect(0,0,fw,fh)}
      loch();c.imageSmoothingEnabled=true;c.drawImage(deckFlaeche,0,0,fw*F,fh*F)}
    /* warmes Licht fällt durch das Loch, am Tag */
    if(tag>.05){const g=c.createRadialGradient(auf.cx,auf.cy,0,auf.cx,auf.cy,auf.r*auf.a);
      g.addColorStop(0,`rgba(255,228,170,${.16*tag*auf.a})`);g.addColorStop(1,'rgba(255,228,170,0)');
      c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(auf.cx-auf.r,auf.cy-auf.r,auf.r*2,auf.r*2);c.globalCompositeOperation='source-over'}
  }
  c.restore();
}

/* ---------- 3. Luft: was fällt, zieht und blitzt ---------- */
export function wetterLuft(u){
  const {c,T,w,welt,still,z}=u;
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;
  const bogen=regenbogenStaerke(T,w,u.auf);
  if(bogen>.02)regenbogen(u,bogen);
  if(!still){
    if(w.regen>.02){if(welt==='fantasy')funkelregen(u,w.regen);else regen(u,w.regen)}
    if(w.wind>.05&&welt==='meer')boeen(u,w.wind);
    if(w.sand>.03)sandkoerner(u,w.sand);
    if(w.gewitter>.02)blitze(u,w.gewitter);
    if(w.sternschnuppen>.02&&(T.sterne??0)>.1)sternschnuppen(u,w.sternschnuppen*T.sterne);
  }
  c.restore();
}
/* Im Loch nach dem Check-in fällt weniger: 1 außen, 0 in der Mitte */
function ausserhalb(u,x,y){const a=u.auf;if(!a||a.a<.01)return 1;const dx=(x-a.cx)/(a.r*a.a),dy=(y-a.cy)/(a.r*a.a*.8);return glatt(.55,1,Math.sqrt(dx*dx+dy*dy))}

function regen(u,v){
  const {c,W,H,z,px,T,welt}=u,e=Math.max(1,Math.round(px)),tropen=welt==='urzeit';
  const n=Math.min(520,Math.round(v*W*H/(1100*px*px)));
  const nacht=1-sonnig(T),farbe=tropen?'#d8e0d8':'#cdd9ea';
  c.fillStyle=farbe;
  for(let i=0;i<n;i++){
    const a1=hash(i,7,451),a2=hash(i,8,452),a3=hash(i,9,453);
    const L=Math.round((tropen?9:6)*px*(1+a3)),geschw=H*(1.4+a3),schraeg=.22;
    const y=((a2*(H+L)+z*geschw)%(H+L))-L,x=((a1*W+y*schraeg+z*geschw*schraeg*.2)%W+W)%W;
    const al=(.34+.32*a3)*(1-.35*nacht)*ausserhalb(u,x,y);if(al<.03)continue;
    c.globalAlpha=al;const h2=Math.max(e,Math.round(L/2));
    c.fillRect(Math.round(x),Math.round(y),e,h2);c.fillRect(Math.round(x+e),Math.round(y+h2),e,h2)}
  /* Spritzer am Boden: kurz ein kleiner heller Kranz */
  const m=Math.round(n/5),slot=Math.floor(z*5);
  c.fillStyle='#e4ecf6';
  for(let i=0;i<m;i++){const t=z*5-slot+hash(i,slot,454),f=t%1,k=slot+Math.floor(t);
    const x=hash(i,k,455)*W,y=hash(i,k,456)*H,al=(1-f)*.45*v*ausserhalb(u,x,y);if(al<.03)continue;
    c.globalAlpha=al;const r=Math.round((1+f*2)*e);c.fillRect(Math.round(x-r),Math.round(y),e,e);c.fillRect(Math.round(x+r),Math.round(y),e,e);c.fillRect(Math.round(x),Math.round(y-r*.6),e,e)}
  c.globalAlpha=1;
}
/* Zauberland: Funkelregen, langsamer, golden, lila und weiß, die hellen Tropfen blitzen als kleines Kreuz */
const FUNKEL=['#ffe08a','#fff4d8','#e2c4ff','#f6b8ff','#b8e8ff'];
function funkelregen(u,v){
  const {c,W,H,z,px}=u,e=Math.max(2,Math.round(px*1.5));
  const n=Math.min(460,Math.round(v*W*H/(1000*px*px)));
  for(let i=0;i<n;i++){
    const a1=hash(i,17,461),a2=hash(i,18,462),a3=hash(i,19,463),a4=hash(i,20,464);
    const geschw=H*(.25+.25*a3),y=((a2*(H+20)+z*geschw)%(H+20))-10,x=a1*W+Math.sin(z*.8+a4*20)*6*px;
    const s=Math.sin(z*(2+a3*3)+a4*40),al=(.5+.5*Math.max(0,s))*ausserhalb(u,x,y);if(al<.05)continue;
    c.fillStyle=FUNKEL[Math.floor(a4*FUNKEL.length)];c.globalAlpha=al;
    const X=Math.round(x),Y=Math.round(y);c.fillRect(X,Y,e,e*2);
    if(s>.75){c.globalAlpha=al*.6;c.fillRect(X-e,Y,e,e);c.fillRect(X+e,Y,e,e);c.fillRect(X,Y-e,e,e);c.fillRect(X,Y+2*e,e,e)}}
  c.globalAlpha=1;
}
/* Meer bei Böen: lange, flache Windstriche und Schaumkronen, die kurz aufblitzen */
function boeen(u,v){
  const {c,W,H,z,px}=u,e=Math.max(1,Math.round(px));
  const n=Math.round(26*v*(W*H)/(400000*px*px))+4;
  c.fillStyle='#f4f8fa';
  for(let i=0;i<n;i++){const leben=2.2+hash(i,3,471)*1.5,t=((z+hash(i,4,472)*leben*4)/leben)%1,k=Math.floor((z+hash(i,4,472)*leben*4)/leben);
    const L=(40+hash(i,k,473)*60)*px,x=hash(i,k,474)*W+t*120*px,y=hash(i,k,475)*H;
    c.globalAlpha=.28*v*Math.sin(t*Math.PI);c.fillRect(Math.round(x),Math.round(y),Math.round(L*Math.min(1,t*2)),e)}
  const m=Math.round(60*v*(W*H)/(400000*px*px));
  for(let i=0;i<m;i++){const t=(z*.7+hash(i,5,476))%1,k=Math.floor(z*.7+hash(i,5,476));
    const x=hash(i,k,477)*W,y=hash(i,k,478)*H;c.globalAlpha=.5*v*Math.sin(t*Math.PI);c.fillRect(Math.round(x),Math.round(y),3*e,e);c.fillRect(Math.round(x+e),Math.round(y-e),e,e)}
  c.globalAlpha=1;
}
/* Sandkörner ziehen schnell mit dem Sturm, schnellere sind länger */
const SAND=['#b8583a','#d89058','#ecc890','#8a4028','#f0dcb0'];
function sandkoerner(u,v){
  const {c,W,H,z,px}=u,e=Math.max(1,Math.round(px));
  const n=Math.min(420,Math.round(v*W*H/(1300*px*px)));
  for(let i=0;i<n;i++){const a1=hash(i,27,481),a2=hash(i,28,482),a3=hash(i,29,483);
    const geschw=W*(.5+1.4*a3*a3),x=((a1*W+z*geschw)%W),y=((a2*H+z*geschw*.12+Math.sin(z*1.3+a3*12)*4*px)%H+H)%H;
    c.fillStyle=SAND[i%SAND.length];c.globalAlpha=(.4+.4*a3)*v;c.fillRect(Math.round(x),Math.round(y),e*(a3>.6?4:a3>.3?2:1),e)}
  c.globalAlpha=1;
}
/* Blitze: in Abschnitten von 7 Sekunden blitzt es mit einer Wahrscheinlichkeit, die mit dem Gewitter wächst.
   Ein Blitz: kurzes Aufhellen mit Nachflackern, der Strahl als gezackte Linie. Bei leichtem Gewitter nur Wetterleuchten. */
const ABSCHNITT=7;
function blitze(u,v){
  const {c,W,H,z,px,welt}=u,e=Math.max(1,Math.round(px));
  const k=Math.floor(z/ABSCHNITT);
  for(const s of [k-1,k]){
    if(hash(s,1,491)>.18+.5*v)continue;
    const t0=s*ABSCHNITT+hash(s,2,492)*(ABSCHNITT-1),t=z-t0;if(t<0||t>.7)continue;
    const f=t<.07?1:t<.13?.25:t<.2?.75:Math.max(0,1-(t-.2)/.5);
    const nah=v>.45&&hash(s,3,493)<.6;
    const farbe=welt==='fantasy'?[226,206,255]:welt==='urzeit'?[255,236,214]:[232,238,255];
    c.globalCompositeOperation='source-over';c.fillStyle=rgb(farbe,(nah?.2:.08)*f*v+.04*f);c.fillRect(0,0,W,H);
    if(!nah||f<.5)continue;
    /* der Strahl: von oben bis etwa zur Mitte, mit einem Ast */
    const x0=W*(.15+.7*hash(s,4,494)),y1=H*(.35+.35*hash(s,5,495)),schritte=14;
    const punkte=[[x0,-4]];for(let i=1;i<=schritte;i++){const p=punkte[i-1];punkte.push([p[0]+(hash(s,i,496)-.5)*26*px,y1*i/schritte])}
    const ast=[punkte[6]];for(let i=1;i<=6;i++){const p=ast[i-1];ast.push([p[0]+(hash(s,i,497)-.3)*18*px,p[1]+y1/schritte])}
    for(const [breite,al,fb] of [[6*e,.25,farbe],[2*e,.95,[250,252,255]]]){
      c.fillStyle=rgb(fb,al*f);
      for(const linie of [punkte,ast])for(let i=1;i<linie.length;i++){const [ax,ay]=linie[i-1],[bx,by]=linie[i],m=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/e));
        for(let j=0;j<m;j++){const x=ax+(bx-ax)*j/m,y=ay+(by-ay)*j/m;c.fillRect(Math.round(x-breite/2),Math.round(y),breite,e)}}}
  }
}
/* Regenbogen: nach dem Regen, wenn die Sonne über dem Horizont steht. In echt gibt es über etwa 42 Grad Sonnenhöhe keinen,
   dann gäbe es im Sommer fast nur morgens und abends welche. Hier darf er auch am Mittag kommen, nur etwas blasser. */
function regenbogenStaerke(T,w,auf){
  const h=T.sonne?.hoehe??30,sonne=glatt(1,6,h)*(1-.35*glatt(42,60,h));
  const nach=w.nachRegen*(1-glatt(.6,.9,w.wolken));
  /* nach dem Check-in: wenn es gerade regnet oder trüb ist, kommt einer über dem Loch */
  const beimAuf=auf?auf.a*auf.bogen*glatt(.1,.4,Math.max(w.regen,w.wolken-.4)):0;
  return Math.max(nach,beimAuf)*sonne;
}
const BOGEN={
  standard:['#e0503a','#f0963c','#f2d34a','#6cc05a','#4a8fe0','#5a5ad0','#9a5ad0'],
  fantasy:['#f6b8ff','#e2a0ff','#ffe08a','#9ef0d8','#9ad0ff','#b08cff','#f0a8e0'],
  urzeit:['#d8583a','#e89448','#f0c860','#98b858','#5898c8','#7068b8'],
  meer:['#e8705a','#f0a85c','#f0dc78','#88d0a0','#68b0e8','#7880d8','#a888d8']
};
/* Seit v150 steht der Regenbogen in der Welt (Wunsch des Nutzers: ein fester Punkt, an dem er beginnt): ein Bogen, dessen Füße
   auf der Karte stehen (u.bogenOrt aus karte.js: x, y des Bodens in der Mitte, Radius R, kobold). Er zieht beim Verschieben mit.
   Gezeichnet in halber Auflösung ohne Glätten, damit er wie die Karte aus Pixeln besteht. */
const bogenBilder=new Map();
function bogenBild(R,welt){
  const key=`${Math.round(R)}|${welt}`;let b=bogenBilder.get(key);if(b)return b;
  const farben=BOGEN[welt]??BOGEN.standard,band=3,r=Math.round(R/2),breit=r*2+2,hoch=r+2;
  b=document.createElement('canvas');b.width=breit;b.height=hoch;const g=b.getContext('2d');
  /* Pixel für Pixel: jede Stelle bekommt die Farbe des Bandes, in dem ihr Abstand zur Mitte liegt */
  const bild=g.createImageData(breit,hoch),d=bild.data,cx=breit/2,cy=hoch-1,aussen=r,innen=r-band*farben.length;
  for(let y=0;y<hoch;y++)for(let x=0;x<breit;x++){
    const a=Math.hypot(x+.5-cx,y+.5-cy);if(a>aussen||a<innen)continue;
    const f=farben[Math.min(farben.length-1,Math.floor((aussen-a)/band))],k=(y*breit+x)*4;
    /* an den Füßen etwas blasser, oben am kräftigsten */
    const unten=(y+.5)/hoch,al=255*(1-.45*Math.max(0,(unten-.7)/.3));
    d[k]=parseInt(f.slice(1,3),16);d[k+1]=parseInt(f.slice(3,5),16);d[k+2]=parseInt(f.slice(5,7),16);d[k+3]=al}
  g.putImageData(bild,0,0);bogenBilder.set(key,b);return b;
}
function regenbogen(u,v){
  const {c,s,ox,oy,welt,bogenOrt:o,z}=u;if(!o)return;
  const b=bogenBild(o.R,welt);
  c.save();c.setTransform(s,0,0,s,ox,oy);c.imageSmoothingEnabled=false;
  c.globalAlpha=.5*v;c.drawImage(b,o.x-b.width,o.y-b.height*2+2,b.width*2,b.height*2);
  c.globalAlpha=Math.min(1,v*1.6);
  if(o.kobold)kobold(c,Math.round((o.x+o.R-8)/2)*2,Math.round(o.y/2)*2,z,u.still);
  c.restore();
}
/* Kobold mit Topf Gold am Fuß des Regenbogens, in Einheiten von 2 px. x, y: Mitte des Topfes am Boden. */
const KOBOLD=[
  /* Topf */ ['#24232a',[[-4,-1,8,1],[-5,-4,10,3],[-4,-5,8,1]]],['#3a3944',[[-4,-4,2,2]]],
  /* Gold */ ['#e8b830',[[-4,-6,8,1],[-3,-7,6,1]]],['#fff0a0',[[-2,-7,1,1],[1,-6,1,1]]],
  /* Kobold rechts daneben: Stiefel, Hose, Rock, Bart, Gesicht, Hut mit Band */
  ['#4a3020',[[6,-1,2,1],[9,-1,2,1]]],['#2e5a30',[[6,-3,5,2]]],['#3f8a44',[[6,-7,5,4],[5,-6,1,2],[11,-6,1,2]]],
  ['#d06030',[[7,-8,3,2],[8,-6,1,1]]],['#f0c8a0',[[7,-10,3,2]]],['#2f7a3a',[[6,-11,5,1],[7,-13,3,2],[8,-14,1,1]]],['#e8b830',[[7,-11,3,1]]]
];
function kobold(c,x,y,z,still){
  for(const [f,rs] of KOBOLD){c.fillStyle=f;for(const [a,b,w,h] of rs)c.fillRect(x+a*2,y+b*2,w*2,h*2)}
  /* das Gold blitzt ab und zu */
  if(!still){const t=Math.sin(z*1.7);if(t>.6){c.globalAlpha*=(t-.6)/.4;c.fillStyle='#ffffff';c.fillRect(x-2,y-18,2,2);c.fillRect(x-4,y-16,6,2);c.fillRect(x-2,y-14,2,2)}}
}
/* Sternschnuppen: in Abschnitten von 6 Sekunden manchmal eine, quer über ein Stück des Himmels */
function sternschnuppen(u,v){
  const {c,W,H,z,px,welt}=u,e=Math.max(1,Math.round(px)),k=Math.floor(z/6);
  for(const s of [k-1,k]){
    if(hash(s,1,501)>.55*v)continue;
    const t0=s*6+hash(s,2,502)*5,t=(z-t0)/.8;if(t<0||t>1)continue;
    const x0=W*hash(s,3,503),y0=H*.5*hash(s,4,504),dx=(hash(s,5,505)<.5?-1:1)*W*.28,dy=H*.16;
    const kopf=t,lang=.25;c.fillStyle=welt==='fantasy'?'#ffe8a0':'#f4f6ff';
    for(let j=0;j<16;j++){const p=kopf-lang*j/16;if(p<0)break;c.globalAlpha=(1-j/16)*Math.sin(t*Math.PI)*.95;c.fillRect(Math.round(x0+dx*p),Math.round(y0+dy*p),e*(j<2?2:1),e)}}
  c.globalAlpha=1;
}
