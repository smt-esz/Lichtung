/* Kleines Pixel-Zeichen für Morgen, Tag, Abend, Nacht (16 x 16, wird skaliert) */
export function himmelsZeichen(t,phase=.2){const g=document.createElement('canvas');g.className='glyph';g.width=g.height=16;const c=g.getContext('2d');
  const disc=(cx,cy,r,col,maxY=16)=>{for(let y=0;y<maxY;y++)for(let x=0;x<16;x++){const dx=x+.5-cx,dy=y+.5-cy;if(dx*dx+dy*dy<=r*r){c.fillStyle=col;c.fillRect(x,y,1,1)}}};
  const P=(x,y,col)=>{c.fillStyle=col;c.fillRect(x,y,1,1)};
  const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  /* Sonne am Horizont: halbe Scheibe über einer Linie, darüber der Pfeil (Morgen hoch, Abend runter) */
  const horizont=(sonne,linie,pfeil,hoch)=>{
    disc(8,13,4.6,sonne,13);R(1,13,14,1,linie);R(3,15,10,1,linie);
    if(hoch){R(7,0,3,1,pfeil);R(6,1,5,1,pfeil);R(5,2,7,1,pfeil);R(7,3,3,4,pfeil)}
    else{R(7,0,3,4,pfeil);R(5,4,7,1,pfeil);R(6,5,5,1,pfeil);R(7,6,3,1,pfeil)}};
  if(t==='morgen')horizont('#ffd98a','#f0b25a','#ffe9b0',true);
  else if(t==='tag'){
    for(const [x,y,w,h] of [[7,0,2,3],[7,13,2,3],[0,7,3,2],[13,7,3,2],[2,2,2,2],[12,2,2,2],[2,12,2,2],[12,12,2,2]])R(x,y,w,h,'#ffd36a');
    disc(8,8,3.8,'#ffe9a0')}
  else if(t==='abend')horizont('#ff9a5a','#b7a2e8','#ffb98a',false);
  else{mondPixel(c,7,8,5.8,phase,'#f6e9b8','rgba(243,227,176,.22)');R(13,2,2,2,'#efe6d2');P(14,11,'#b7a2e8');P(1,2,'#b7a2e8')}
  umrandung(c);
  return g}

/* Dunkle Kontur um alles Gezeichnete, damit es sich auf dem hellen Glas und auf der Karte abhebt */
function umrandung(c){
  const d=c.getImageData(0,0,16,16),a=d.data,fest=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&a[(y*16+x)*4+3]>40;
  const rand=[];
  for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(!fest(x,y)&&(fest(x-1,y)||fest(x+1,y)||fest(x,y-1)||fest(x,y+1)))rand.push([x,y]);
  c.fillStyle='rgba(30,22,52,.85)';for(const [x,y] of rand)c.fillRect(x,y,1,1);
}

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
