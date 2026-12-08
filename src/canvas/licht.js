/* Lichtebene (Paket 4, seit Paket 9 fließend).
   tod ist entweder einer der vier alten Namen (TAGESZEIT, für Musterbogen und Tests) oder ein Zustand aus
   lichtZustand() in tageszeit.js mit denselben Feldern, berechnet aus dem Sonnenstand.
   Schnittstelle bleibt: zeichneLicht(c, sicht, tod, lichter, zeit). */

/* Je Tageszeit: Tönung [r,g,b,deckkraft], Stärke der Lichter, Feinheiten (Glühwürmchen, Glitzern, Tau, Vogel, Nebel) */
export const TAGESZEIT={
  morgen:{toenung:[255,185,140,.14],lichter:.35,fly:.25,glitzern:.9,tau:1,vogel:1,nebel:[225,205,215],nebelK:1.3},
  tag:{toenung:[255,238,190,.05],lichter:0,fly:0,glitzern:1,tau:0,vogel:1,nebel:[190,205,185],nebelK:.5},
  abend:{toenung:[255,130,60,.2],lichter:.8,fly:.7,glitzern:.6,tau:0,vogel:0,nebel:[205,165,175],nebelK:1},
  nacht:{toenung:[40,55,140,.42],lichter:1,fly:1,glitzern:.4,tau:0,vogel:0,nebel:[125,120,195],nebelK:1.1}
};

/* Zustand zu tod: Objekt bleibt, Name wird nachgeschlagen */
export const zustandVon=tod=>tod&&typeof tod==='object'?tod:TAGESZEIT[tod]??TAGESZEIT.tag;

const kreis=new Map();
/* Weicher Lichtkreis als fertiges Bild, damit pro Bild nur drawImage nötig ist */
function lichtBild(farbe){
  if(kreis.has(farbe))return kreis.get(farbe);
  const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');
  const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${farbe},.55)`);g.addColorStop(.35,`rgba(${farbe},.22)`);g.addColorStop(1,`rgba(${farbe},0)`);
  c.fillStyle=g;c.fillRect(0,0,64,64);kreis.set(farbe,cv);return cv;
}

/* c: Kontext mit Kartenkoordinaten. sicht: sichtbarer Ausschnitt {x0,y0,x1,y1}. lichter: [{x,y,r,farbe,flackern}] in Kartenpixeln. */
export function zeichneLicht(c,sicht,tod,lichter,zeit){
  const T=zustandVon(tod),[r,g,b,a]=T.toenung;
  c.fillStyle=`rgba(${r},${g},${b},${a})`;
  c.fillRect(sicht.x0-2,sicht.y0-2,sicht.x1-sicht.x0+4,sicht.y1-sicht.y0+4);
  if(T.lichter<.01)return;
  const alt=c.globalCompositeOperation;c.globalCompositeOperation='lighter';
  for(const l of lichter){
    if(l.x+l.r<sicht.x0||l.x-l.r>sicht.x1||l.y+l.r<sicht.y0||l.y-l.r>sicht.y1)continue;
    const f=1-l.flackern*(.5+.5*Math.sin(zeit*7+l.x)*Math.sin(zeit*3.1+l.y));
    c.globalAlpha=T.lichter*f;
    c.drawImage(lichtBild(l.farbe),l.x-l.r,l.y-l.r,l.r*2,l.r*2);
  }
  c.globalAlpha=1;c.globalCompositeOperation=alt;
}
