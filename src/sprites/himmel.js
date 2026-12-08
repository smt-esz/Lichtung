/* Kleines Pixel-Zeichen für Morgen, Tag, Abend, Nacht (16 x 16, wird skaliert) */
export function himmelsZeichen(t,phase=.2){const g=document.createElement('canvas');g.className='glyph';g.width=g.height=16;const c=g.getContext('2d');
  const disc=(cx,cy,r,col,maxY=16,erase=false)=>{for(let y=0;y<maxY;y++)for(let x=0;x<16;x++){const dx=x+.5-cx,dy=y+.5-cy;if(dx*dx+dy*dy<=r*r){if(erase)c.clearRect(x,y,1,1);else{c.fillStyle=col;c.fillRect(x,y,1,1)}}}};
  const P=(x,y,col)=>{c.fillStyle=col;c.fillRect(x,y,1,1)};
  if(t==='morgen'){disc(8,11,4.5,'#ffd98a',11);for(let x=1;x<15;x++)P(x,11,'#e8a94a');[[8,4],[4,6],[12,6],[2,9],[14,9]].forEach(([x,y])=>P(x,y,'#ffd98a'))}
  else if(t==='tag'){disc(8,8,3.5,'#ffe08a');[[8,1],[8,15],[1,8],[14,8],[3,3],[12,3],[3,12],[12,12]].forEach(([x,y])=>P(x,y,'#ffd98a'))}
  else if(t==='abend'){disc(8,11,4.5,'#ff9a5a',11);for(let x=1;x<15;x++)P(x,11,'#b7a2e8');for(let x=3;x<13;x++)P(x,13,'rgba(183,162,232,.6)');[[8,5],[4,7],[12,7]].forEach(([x,y])=>P(x,y,'#ffb27a'))}
  else{mondPixel(c,8,8,5.5,phase,'#f3e3b0','rgba(243,227,176,.16)');P(2,3,'#b7a2e8');P(14,13,'#b7a2e8');P(13,2,'#efe6d2');P(1,11,'#efe6d2')}
  return g}

/* Mond mit echter Phase (Paket 9). phase 0 Neumond, 0,5 Vollmond. Zunehmend rechts hell (Nordhalbkugel).
   Der dunkle Teil bleibt als blasse Scheibe sichtbar, damit auch bei Neumond ein Mond da ist. */
function mondPixel(c,cx,cy,r,phase,hell,dunkel){
  const k=Math.cos(phase*2*Math.PI);
  for(let y=0;y<16*4;y++){const py=y+.5-cy;if(Math.abs(py)>r)continue;const w=Math.sqrt(r*r-py*py);
    for(let x=Math.floor(cx-w);x<=Math.ceil(cx+w);x++){const px=x+.5-cx;if(px*px+py*py>r*r)continue;
      const an=phase<.5?px>k*w:px<-k*w;c.fillStyle=an?hell:dunkel;c.fillRect(x,y,1,1)}}
}
const monde=new Map();
/* Kleines Mondbild für den Spiegel im Wasser, 16 Phasen */
export function mondBild(phase){
  const n=Math.round(((phase%1)+1)%1*16)%16;let b=monde.get(n);if(b)return b;
  b=document.createElement('canvas');b.width=b.height=8;mondPixel(b.getContext('2d'),4,4,3.6,n/16,'#f4ecd0','rgba(220,225,245,.18)');
  monde.set(n,b);return b;
}
