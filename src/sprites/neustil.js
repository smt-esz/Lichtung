/* Paket 28: Werkzeuge für Grafiken im neuen Stil (Licht von oben links, mehrere Töne je Fläche, wie Boden, Bäume und Fels).
   misch: zwei Hex-Farben mischen, Ergebnis wieder Hex (so rechnet fantasy.js die Farben weiter um).
   pixel: ein Bild aus Zeichen, ein Zeichen ist ein Bildpunkt (eine halbe Einheit). Punkt heißt leer. */
const hexZu=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const zuHex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const merk=new Map();
export function misch(a,b,k){const s=a+b+k;let r=merk.get(s);if(!r){const x=hexZu(a),y=hexZu(b);r=zuHex(x.map((v,i)=>v+(y[i]-v)*k));merk.set(s,r)}return r}
export const heller=(a,k)=>misch(a,'#fff4dc',k);
export const dunkler=(a,k)=>misch(a,'#1a1428',k);
/* Zeichenbild: x, y ist die linke obere Ecke in Einheiten, gespiegelt: von rechts nach links lesen */
export function pixel(o,x,y,zeilen,pal,{gespiegelt=false}={}){
  for(let r=0;r<zeilen.length;r++){const z=zeilen[r];
    for(let i=0;i<z.length;i++){const ch=z[i];if(ch==='.'||ch===' ')continue;const f=pal[ch];if(!f)continue;
      const q=gespiegelt?z.length-1-i:i;o.P(x+q/2,y+r/2,f)}}
}
/* Fester kleiner Zufall aus zwei Zahlen, 0 bis 1 */
export const wuerfel=(a,b,s=0)=>{let h=(a*374761393+b*668265263+s*362437)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};

/* Paket 28b: Formen mit Licht von oben links.
   quer: Ton einer Fläche nach ihrer Lage von links (0) nach rechts (1). rund: wie ein Zylinder, mit hellem Streifen links. */
const q=k=>Math.round(k*50)/50;
export const quer=(f,t,rund=false)=>rund
  ?(t<.08?misch(f,'#fff4dc',.12):t<.38?misch(f,'#fff4dc',q(.22-Math.abs(t-.24)*.5)):t>.62?misch(f,'#1a1428',q(Math.min(.42,(t-.62)/.38*.42))):f)
  :(t<.15?misch(f,'#fff4dc',.14):t>.78?misch(f,'#1a1428',q(Math.min(.3,(t-.78)/.22*.3))):f);
/* Senkrechte Fläche Streifen für Streifen färben: farbe(y) gibt die Grundfarbe der Zeile (für Streifen) */
export function flaeche(o,x,y,w,h,farbe,rund=false){
  for(let j=0;j<h;j+=.5){const f=typeof farbe==='function'?farbe(j):farbe;
    for(let i=0;i<w;i+=.5)o.R(x+i,y+j,.5,.5,quer(f,(i+.25)/w,rund))}
}
/* Mauer aus Steinen: Reihen zu zwei Einheiten, Steine 3 bis 4,5 lang, jeder mit Lichtkante, Fugen dunkel.
   rund: Ton wie ein Turm. breiteBei(j): Breite in Zeile j für schmal werdende Türme (dann von der Mitte cx aus) */
export function mauer(o,x,y,w,h,S,{rund=false,stein=4,seed=0}={}){
  const fuge=misch(S.m,S.d,.7);
  for(let r=0;r*2<h;r++){const yy=y+r*2,hh=Math.min(2,h-r*2);
    for(let i=-(r%2)*stein/2,n=0;i<w;i+=stein,n++){const a=Math.max(0,i),b=Math.min(w,i+stein);if(b-a<.5)continue;
      const v=wuerfel(n,r,seed),g=v<.22?S.l:v>.82?misch(S.m,S.d,.35):S.m;
      for(let k=a;k<b;k+=.5){const c=quer(g,(k+.25)/w,rund);o.R(x+k,yy,.5,hh,c);if(hh>1)o.R(x+k,yy,.5,.5,heller(c,.16))}
      o.R(x+b-.5,yy,.5,hh,quer(fuge,(b-.25)/w,rund))}
    if(hh>=1.5)o.R(x,yy+hh-.5,w,.5,fuge)}
}
/* Kegeldach aus Ziegelreihen: unten breit w, oben spitz, h hoch, Fuß bei y (Unterkante). f: {roof, roofD, roofL} */
export function kegel(o,cx,y,w,h,f,{spitze=0}={}){
  for(let j=0;j<h;j+=.5){const s=1-j/h,bw=Math.max(spitze,w*s),x0=cx-bw/2,reihe=Math.floor(j/1.5),unten=(j%1.5)<.5;
    for(let i=0;i<bw;i+=.5){const t=(i+.25)/bw;let c=quer(f.roof,t,true);
      if(unten)c=dunkler(c,.28);else if(j%1.5>=1&&((i+reihe*1.25)%2.5)<.5)c=dunkler(c,.15);
      o.R(x0+i,y-j-.5,.5,.5,c)}}
  o.R(cx-w/2-.5,y-.5,w+1,1,dunkler(f.roofD,.25));o.R(cx-w/2-.5,y-.5,w*.4,.5,heller(f.roof,.2));
}
/* Kuppel: Halbellipse mit Licht von oben links, f Grundfarbe */
export function kuppel(o,cx,y,rx,ry,f,{rand=true}={}){
  for(let j=0;j<ry;j+=.5)for(let i=-rx;i<rx;i+=.5){const nx=(i+.25)/rx,ny=(j+.25)/ry;if(nx*nx+ny*ny>1)continue;
    const nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny)),l=-nx*.55+ny*.55+nz*.62;
    const c=l>.88?misch(f,'#fff4dc',.38):l>.7?misch(f,'#fff4dc',.18):l>.45?f:l>.2?misch(f,'#1a1428',.18):misch(f,'#1a1428',.34);
    o.R(cx+i,y-j-.5,.5,.5,c)}
  if(rand)o.R(cx-rx,y-.5,2*rx,.5,misch(f,'#1a1428',.4));
}

/* Paket 28c: Zeichenbild mit Licht. Jede Farbe der Palette wird an der Kante der Figur getönt:
   oben und links heller, unten und rechts dunkler, das untere Drittel etwas dunkler. flach: Zeichen ohne Licht (Augen, Nase). */
export function figur(o,x,y,zeilen,pal,{flach='EN',gespiegelt=false}={}){
  const leer=(r,i)=>{const z=zeilen[r];if(!z)return true;const c=z[i];return c===undefined||c==='.'||c===' '||!pal[c]};
  const n=zeilen.length;
  for(let r=0;r<n;r++){const z=zeilen[r];
    for(let i=0;i<z.length;i++){const ch=z[i];if(ch==='.'||ch===' ')continue;let f=pal[ch];if(!f)continue;
      if(!flach.includes(ch)){
        if(leer(r-1,i))f=heller(f,.2);else if(leer(r,i-1))f=heller(f,.1);
        if(leer(r+1,i))f=dunkler(f,.22);else if(leer(r,i+1))f=dunkler(f,.15);
        else if(r>n*.7)f=dunkler(f,.08)}
      const q=gespiegelt?z.length-1-i:i;o.P(x+q/2,y+r/2,f)}}
}
/* Teil eines Zeichenbilds verschieben: Spalten a bis b um n Zeilen nach unten (negativ: nach oben, dann wächst das Bild oben) */
export function verschiebe(zeilen,a,b,n){
  const oben=Math.max(0,-n),unten=0,breite=Math.max(...zeilen.map(z=>z.length));
  const neu=[...Array(oben).fill(''),...zeilen,...Array(unten).fill('')].map(z=>z.padEnd(breite,'.').split(''));
  const alt=neu.map(z=>z.slice());
  for(let r=0;r<neu.length;r++)for(let i=a;i<=b;i++)neu[r][i]='.';
  for(let r=0;r<alt.length;r++)for(let i=a;i<=b;i++){const q=r+n;if(alt[r][i]!=='.'&&q>=0&&q<neu.length)neu[q][i]=alt[r][i]}
  return neu.map(z=>z.join(''));
}
/* Rasterpinsel (28e): fängt eine Zeichnung aus R, P, E, D, L als Halbeinheiten-Raster ab und malt sie schattiert wie figur.
   So bekommen ältere Figuren Licht von oben links, ohne neu gezeichnet zu werden. Kleine Farbflecken (Augen, Glanzpunkte) bleiben flach,
   halbdurchsichtige Farben werden unschattiert darübergelegt. */
const HEX=/^#[0-9a-f]{6}$/i;
export function schattiere(o,zeichne,{klein=5}={}){
  const zell=new Map(),r2=v=>Math.round(v*2);
  const setze=(x,y,f)=>{const k=x+','+y;if(HEX.test(f))zell.set(k,{x,y,f,ue:[]});else{let z=zell.get(k);if(!z){z={x,y,f:null,ue:[]};zell.set(k,z)}z.ue.push(f)}};
  const R=(x,y,w,h,f)=>{const a=r2(x),b=r2(y),w2=Math.max(1,r2(x+w)-a),h2=Math.max(1,r2(y+h)-b);for(let j=0;j<h2;j++)for(let i=0;i<w2;i++)setze(a+i,b+j,f)};
  const P=(x,y,f)=>setze(r2(x),r2(y),f);
  const E=(cx,cy,rx,ry,f)=>{const a=Math.floor((cy-ry)*2),b=Math.ceil((cy+ry)*2);
    for(let py=a;py<b;py++){const dy=((py+.5)/2-cy)/ry;if(dy*dy>1)continue;const hw=rx*Math.sqrt(1-dy*dy),l=Math.round((cx-hw)*2),r=Math.round((cx+hw)*2);for(let i=l;i<r;i++)setze(i,py,f)}};
  const D=(cx,cy,r,f)=>E(cx,cy,r,r,f);
  const L=(xa,ya,xb,yb,f,w=1)=>{let a=r2(xa),b=r2(ya);const e=r2(xb),g=r2(yb),s=Math.max(1,r2(w)),dx=Math.abs(e-a),dy=-Math.abs(g-b),sx=a<e?1:-1,sy=b<g?1:-1;let err=dx+dy;
    for(let n=0;n<600;n++){for(let j=0;j<s;j++)for(let i=0;i<s;i++)setze(a+i,b+j,f);if(a===e&&b===g)break;const e2=2*err;if(e2>=dy){err+=dy;a+=sx}if(e2<=dx){err+=dx;b+=sy}}};
  zeichne(Object.assign(Object.create(o),{R,P,E,D,L}));
  const farbe=(x,y)=>{const z=zell.get(x+','+y);return z&&z.f};
  /* Größe der gleichfarbigen Flecken */
  const groesse=new Map();
  for(const z of zell.values()){if(!z.f||groesse.has(z.x+','+z.y))continue;
    const fleck=[z],seen=new Set([z.x+','+z.y]);
    for(let n=0;n<fleck.length&&n<=klein;n++){const p=fleck[n];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(p.x+dx)+','+(p.y+dy);if(seen.has(k))continue;const q=zell.get(k);if(q&&q.f===z.f){seen.add(k);fleck.push(q)}}}
    if(fleck.length<=klein)for(const k of seen)groesse.set(k,1)}
  let oben=Infinity,unten=-Infinity;for(const z of zell.values())if(z.f){oben=Math.min(oben,z.y);unten=Math.max(unten,z.y)}
  const grenze=oben+(unten-oben)*.7;
  for(const z of zell.values()){
    let f=z.f;
    if(f&&!groesse.has(z.x+','+z.y)){
      /* wie figur, nur bekommen dünne Striche (oben und unten frei, links und rechts frei) kein doppeltes Licht */
      const ob=!farbe(z.x,z.y-1),un=!farbe(z.x,z.y+1),li=!farbe(z.x-1,z.y),re=!farbe(z.x+1,z.y);
      if(ob&&!un)f=heller(f,.2);else if(li&&!re)f=heller(f,.1);
      if(un&&!ob)f=dunkler(f,.22);else if(re&&!li)f=dunkler(f,.15);
      else if(z.y>grenze&&!(un||re))f=dunkler(f,.08)}
    if(f)o.R(z.x/2,z.y/2,.5,.5,f);
    for(const u of z.ue)o.R(z.x/2,z.y/2,.5,.5,u)}
}
/* 28: Bauphasen (Steine, Gerüst, halbe Wände) bekommen dasselbe Licht. Nur für Bauten, die nichts von der Fläche löschen (schneide). */
const schonHell=new WeakSet();
export function bauphasenLicht(karte){
  for(const e of Object.values(karte)){if(!e?.stufen||schonHell.has(e))continue;schonHell.add(e);
    e.stufen=e.stufen.map((f,i)=>i<e.stufen.length-1?(o,u,...r)=>schattiere(o,v=>f(v,u,...r)):f)}
}
