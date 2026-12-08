/* Kleines Pixel-Zeichen für Morgen, Tag, Abend, Nacht (16 x 16, wird skaliert) */
export function himmelsZeichen(t){const g=document.createElement('canvas');g.className='glyph';g.width=g.height=16;const c=g.getContext('2d');
  const disc=(cx,cy,r,col,maxY=16,erase=false)=>{for(let y=0;y<maxY;y++)for(let x=0;x<16;x++){const dx=x+.5-cx,dy=y+.5-cy;if(dx*dx+dy*dy<=r*r){if(erase)c.clearRect(x,y,1,1);else{c.fillStyle=col;c.fillRect(x,y,1,1)}}}};
  const P=(x,y,col)=>{c.fillStyle=col;c.fillRect(x,y,1,1)};
  if(t==='morgen'){disc(8,11,4.5,'#ffd98a',11);for(let x=1;x<15;x++)P(x,11,'#e8a94a');[[8,4],[4,6],[12,6],[2,9],[14,9]].forEach(([x,y])=>P(x,y,'#ffd98a'))}
  else if(t==='tag'){disc(8,8,3.5,'#ffe08a');[[8,1],[8,15],[1,8],[14,8],[3,3],[12,3],[3,12],[12,12]].forEach(([x,y])=>P(x,y,'#ffd98a'))}
  else if(t==='abend'){disc(8,11,4.5,'#ff9a5a',11);for(let x=1;x<15;x++)P(x,11,'#b7a2e8');for(let x=3;x<13;x++)P(x,13,'rgba(183,162,232,.6)');[[8,5],[4,7],[12,7]].forEach(([x,y])=>P(x,y,'#ffb27a'))}
  else{disc(8,8,5.5,'#f3e3b0');disc(10.5,6.5,5,'',16,true);P(3,3,'#b7a2e8');P(13,12,'#b7a2e8');P(12,2,'#efe6d2');P(2,11,'#efe6d2')}
  return g}
