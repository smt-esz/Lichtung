/* Landschafts-Skizze (Platzhalter, Paket 1). Draufsicht von schräg oben, 120 x 150 Pixel, vom Canvas scharf hochskaliert.
   Die richtige Zeichenfläche mit Ebenen, Zoom und Gebieten kommt in Paket 4, die Sprites in Paket 5, die Baustelle dort ebenfalls. */
import {hash,vn} from './rauschen.js';

export function createScene(canvas){
const cx=canvas.getContext('2d');
let tod='abend',base=null,timer=null;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- Landschaft: 120 x 150 Pixel, Draufsicht von schräg oben ---------- */
const SW=120,SH=150;
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const PAL={g:['#4f7a3a','#456b33','#5f8a42','#7a9a4a'],forest:['#16301f','#1d3d27','#102418'],water:['#2f5f7a','#264e66','#5d93aa'],dirt:['#8a6a44','#755a39'],wood:['#a77947','#7a5634','#c29262'],bush:['#2f5a2c','#3f7236','#5d9444'],stone:['#8d887d','#68645a','#a9a498']};
const TOD={
 morgen:{tint:[255,185,140,.14],fog:[225,205,215],fogK:1.3,fly:.25,lant:.5,sh:3,dap:[255,214,160],dapA:.08,dew:1,bird:1,sparkle:.9},
 tag:{tint:[255,238,190,.05],fog:[190,205,185],fogK:.5,fly:0,lant:.12,sh:1,dap:[255,240,180],dapA:.1,dew:0,bird:1,sparkle:1},
 abend:{tint:[255,130,60,.2],fog:[205,165,175],fogK:1,fly:.7,lant:.8,sh:-4,dap:[255,170,90],dapA:.08,dew:0,bird:0,sparkle:.6},
 nacht:{tint:[40,55,140,.4],fog:[125,120,195],fogK:1.1,fly:1,lant:1,sh:0,dap:[150,170,255],dapA:.07,dew:0,bird:0,sparkle:.4}
};
const rivX=y=>78+9*Math.sin(y*.07+.6),rivW=y=>3.6+1.2*Math.sin(y*.13);
const BOXH=[19,56,58,106]; /* Haus und Umgebung, hier keine Blumen */
function buildScene(t){const T=TOD[t],P=PAL,cv=document.createElement('canvas');cv.width=SW;cv.height=SH;const c=cv.getContext('2d');
  const img=c.createImageData(SW,SH),d=img.data,G=P.g.map(hx),F=P.forest.map(hx),W=P.water.map(hx),D=P.dirt.map(hx);
  for(let y=0;y<SH;y++)for(let x=0;x<SW;x++){
    const dx=(x-60)/53,dy=(y-80)/64,d0=dx*dx+dy*dy+(vn(x*.11,y*.11)-.5)*.4,n=hash(x,y,1);let col;
    if(d0>=1){const q=vn(x*.2,y*.2);col=q>.6?F[1]:q<.36?F[2]:F[0];if(n<.05)col=F[1];else if(n>.97)col=F[2]}
    else{const q=vn(x*.1,y*.1);col=q>.62?G[2]:q<.34?G[1]:G[0];if(n<.04)col=G[1];else if(n>.97)col=G[3];
      const dr=Math.abs(x-rivX(y)),rw=rivW(y);
      if(dr<rw){col=dr<rw*.5?W[1]:W[0];if(hash(x,y,5)>.93)col=W[2]}else if(dr<rw+1.3)col=D[n<.5?0:1]}
    if(y>=100&&Math.abs(x-(37+(y-102)*.35))<2.1+.6*vn(x*.3,y*.3))col=D[n<.5?0:1];
    const fk=Math.min(1,Math.max(0,(d0-.55)*1.6))*(1-Math.min(.75,Math.max(0,(d0-1.1)*1.3)))*(.35+.65*vn(x*.07+5,y*.07))*.8*T.fogK;
    const o=mix(col,T.fog,Math.min(.92,fk)),i=(y*SW+x)*4;d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2];d[i+3]=255}
  c.putImageData(img,0,0);
  const w=P.wood,R=(x,y,wd,h,f)=>{c.fillStyle=f;c.fillRect(x,y,wd,h)},sh=T.sh,sa=t==='nacht'?.16:.28;
  const bush=(cx,cy,r)=>{R(cx-r+sh,cy+r-2,r*2,3,`rgba(0,0,0,${sa})`);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r){c.fillStyle=(x+y<-r*.6)?P.bush[2]:(x+y<r*.2?P.bush[1]:P.bush[0]);c.fillRect(cx+x,cy+y,1,1)}
    for(let k=0;k<4;k++){const px=cx+Math.round((hash(cx,k,2)-.5)*r*1.4),py=cy+Math.round((hash(cy,k,3)-.5)*r*1.2);R(px,py,1,1,P.bush[2])}};
  /* Gräser, Blumen in kleinen Gruppen, Pilze, Steine, Schilf, Seerosen */
  for(let i=0;i<26;i++){const x=Math.floor(8+hash(i,4,9)*104),y=Math.floor(24+hash(i,5,9)*108),dx=(x-60)/53,dy=(y-80)/64;
    if(dx*dx+dy*dy>.6||Math.abs(x-rivX(y))<8||(x>BOXH[0]&&x<BOXH[2]+16&&y>BOXH[1]&&y<BOXH[3]))continue;
    R(x,y,1,2,'#3b6a2c');R(x+1,y+1,1,1,'#6a9a48');R(x-1,y+1,1,1,'#335a26')}
  const FC=['#f2d488','#ece4f4','#d9a3e8','#f2b0a0'];
  for(let i=0;i<9;i++){const cx0=Math.floor(10+hash(i,6,9)*100),cy0=Math.floor(24+hash(i,7,9)*108),dx=(cx0-60)/53,dy=(cy0-80)/64;
    if(dx*dx+dy*dy>.55||Math.abs(cx0-rivX(cy0))<9||(cx0>BOXH[0]-4&&cx0<BOXH[2]+16&&cy0>BOXH[1]-4&&cy0<BOXH[3]+4))continue;
    const col=FC[i%4];for(let k=0;k<4;k++){const fx=cx0+Math.round((hash(i,k,11)-.5)*7),fy=cy0+Math.round((hash(i,k,12)-.5)*5);R(fx,fy,1,1,col);R(fx,fy+1,1,1,'#3b6a2c')}}
  [[88,38],[19,102]].forEach(([mx,my])=>{[[0,0],[3,2],[-2,3]].forEach(([ox,oy],k)=>{const x=mx+ox,y=my+oy;R(x,y+1,1,2,'#e8dcc0');R(x-1,y,3,1,'#b8402e');R(x,y,1,1,'#f4ece0')})});
  for(let i=0;i<14;i++){const y=34+i*8,x=Math.round(rivX(y)+(i%2?1:-1)*(rivW(y)+2.4));R(x,y,2,1,P.stone[2]);R(x,y+1,2,1,P.stone[1])}
  for(let i=0;i<5;i++){const y=48+i*17,x=Math.round(rivX(y)+Math.sin(i*2)*1.6);R(x-1,y,3,2,'#4f8a3c');R(x,y,1,1,'#2f6a2c');if(i===1||i===3)R(x,y-1,1,1,'#f2b0c8')}
  for(let i=0;i<12;i++){const y=36+i*9,side=i%2?1:-1,x=Math.round(rivX(y)+side*(rivW(y)+1.8));for(let k=0;k<3;k++){R(x+k-1,y-4+(k%2),1,4,'#5d8a38');if(k===1)R(x,y-5,1,2,'#6e4a2a')}}
  /* umgestürzter Stamm mit Jahresringen */
  R(83+sh,121,12,3,`rgba(0,0,0,${sa})`);R(82,117,12,4,'#6c4a2c');R(82,117,12,1,'#8c6440');R(82,120,12,1,'#583720');R(80,117,3,4,'#c29262');R(81,118,1,2,'#8c6440');
  /* Wegsteine */
  [[39,108],[41,113],[44,119],[47,126],[49,133],[53,140]].forEach(([x,y],i)=>{R(x,y,3,2,P.stone[i%2?0:2]);R(x,y+1,3,1,P.stone[1])});
  /* Baustelle von oben: Fundament, Boden, Wände, Pfosten, Dachgerüst */
  const X=22,Y=74,WD=32,H=26;
  R(X+sh+2,Y-2,WD,H+8,`rgba(0,0,0,${sa})`);
  R(X-1,Y-1,WD+2,H+2,P.stone[0]);R(X-1,Y+H,WD+2,1,P.stone[1]);for(let i=0;i<8;i++)R(X+1+i*4,Y+H+((i%2)?0:-1),1,1,P.stone[1]);
  R(X+2,Y+2,WD-4,H-4,w[2]);for(let yy=Y+5;yy<Y+H-2;yy+=3)R(X+2,yy,WD-4,1,w[1]);for(let k=0;k<6;k++)R(X+4+((k*9)%24),Y+4+((k*7)%18),1,1,w[1]);
  R(X,Y-6,WD,6,w[0]);R(X,Y-4,WD,1,w[1]);R(X,Y-2,WD,1,w[1]);R(X-1,Y-7,WD+2,2,w[2]);
  R(X-1,Y-5,3,H-9,w[1]);R(X-1,Y-5,1,H-9,w[2]);R(X+WD-2,Y-5,3,H-16,w[1]);R(X+WD,Y-5,1,H-16,w[2]);
  R(X,Y+H,12,4,w[0]);R(X,Y+H+1,12,1,w[1]);R(X,Y+H+3,12,1,w[1]);R(X,Y+H-2,12,2,w[2]);
  const post=(px,py,f)=>{R(px,py,3,3,w[2]);R(px,py+3,3,f,w[1])};post(X-2,Y-10,4);post(X+WD-1,Y-10,4);post(X-2,Y+H-2,4);post(X+WD-1,Y+H-2,4);post(X+WD/2-1,Y-10,4);
  R(X-3,Y-18,WD+6,2,w[1]);R(X-3,Y-19,WD+6,1,w[2]);
  R(X-3,Y-17,19,11,'#9a4632');for(let yy=Y-16;yy<Y-6;yy+=2)R(X-3,yy,19,1,'#b85c40');R(X-3,Y-7,19,1,'#7a3426');
  for(let xx=X+17;xx<X+WD+3;xx+=4)R(xx,Y-17,1,11,w[1]);
  /* Leiter, Sägebock, Bretterstapel, Laterne */
  R(X-8,Y-3,1,18,w[1]);R(X-5,Y-3,1,18,w[1]);for(let yy=Y;yy<Y+14;yy+=3)R(X-8,yy,4,1,w[0]);
  R(10,Y+H+4,8,1,w[1]);R(11,Y+H+2,1,5,w[1]);R(16,Y+H+2,1,5,w[1]);R(11+sh,Y+H+7,6,1,`rgba(0,0,0,${sa})`);
  R(57+sh,Y+22,12,2,`rgba(0,0,0,${sa})`);R(57,Y+16,12,3,w[0]);R(57,Y+16,12,1,w[2]);R(58,Y+19,10,3,w[2]);R(58,Y+19,10,1,w[0]);R(59,Y+22,8,2,w[0]);
  R(47,Y+27,1,5,w[1]);R(46,Y+25,3,3,'#ffd98a');R(46,Y+25,3,1,'#fff0c0');
  /* Wipfelschatten: tiefer Rand */
  bush(18,60,6);bush(98,54,7);bush(100,114,6);bush(12,120,5);bush(60,38,4);bush(104,88,4);
  c.fillStyle=`rgba(${T.tint[0]},${T.tint[1]},${T.tint[2]},${T.tint[3]})`;c.fillRect(0,0,SW,SH);
  return cv}

const FLY=Array.from({length:22},(_,i)=>({x:12+hash(i,1,3)*96,y:28+hash(i,2,3)*104,p:hash(i,3,3)*6,s:.6+hash(i,4,3)*.8}));
const DEW=Array.from({length:14},(_,i)=>({x:Math.floor(12+hash(i,1,8)*96),y:Math.floor(30+hash(i,2,8)*96),p:hash(i,3,8)*6}));
const TUFT=Array.from({length:10},(_,i)=>({x:Math.floor(14+hash(i,1,6)*92),y:Math.floor(30+hash(i,2,6)*96),p:hash(i,3,6)*6}));
const MIST=Array.from({length:5},(_,i)=>({y:30+hash(i,1,5)*100,w:26+hash(i,2,5)*26,h:3+hash(i,3,5)*3,v:.6+hash(i,4,5)*.9,o:hash(i,5,5)*200}));
const DAP=Array.from({length:6},(_,i)=>({x:14+hash(i,1,4)*92,y:30+hash(i,2,4)*100,r:9+hash(i,3,4)*8,p:hash(i,4,4)*6}));
function frame(t){if(!base)return;const T=TOD[tod];cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.drawImage(base,0,0);
  /* Lichtflecken, die langsam wandern */
  cx.globalCompositeOperation='lighter';DAP.forEach(f=>{const x=f.x+Math.sin(t*.12+f.p)*8,y=f.y+Math.cos(t*.1+f.p)*5;cx.fillStyle=`rgba(${T.dap[0]},${T.dap[1]},${T.dap[2]},${T.dapA})`;cx.beginPath();cx.ellipse(x,y,f.r,f.r*.7,.5,0,6.283);cx.fill()});cx.globalCompositeOperation='source-over';
  /* Glitzern auf dem Wasser */
  for(let i=0;i<9;i++){const y=38+i*11.5,a=Math.max(0,Math.sin(t*1.7+i*2.3));if(a<.5)continue;const x=Math.round(rivX(y)+Math.sin(i*5)*rivW(y)*.6);cx.globalAlpha=a*T.sparkle;cx.fillStyle='#e8f6ff';cx.fillRect(x,Math.round(y),1,1)}cx.globalAlpha=1;
  /* Tau am Morgen */
  if(T.dew)DEW.forEach(f=>{const a=Math.max(0,Math.sin(t*1.1+f.p));if(a>.6){cx.globalAlpha=a;cx.fillStyle='#ffffff';cx.fillRect(f.x,f.y,1,1)}});cx.globalAlpha=1;
  /* Gras wiegt sich */
  TUFT.forEach(f=>{const l=Math.sin(t*1.4+f.p)>0?1:0;cx.fillStyle='#7aa84e';cx.fillRect(f.x+l,f.y-2,1,1);cx.fillStyle='#3b6a2c';cx.fillRect(f.x,f.y-1,1,2)});
  /* Nebelbänke */
  MIST.forEach(m=>{const x=((t*m.v*1.4+m.o)%(SW+m.w*2))-m.w;cx.fillStyle=`rgba(${TOD[tod].fog[0]},${TOD[tod].fog[1]},${TOD[tod].fog[2]},${.07*T.fogK})`;cx.beginPath();cx.ellipse(x,m.y,m.w,m.h,0,0,6.283);cx.fill()});
  /* Vogelschatten am Tag */
  if(T.bird){const bx=((t*9)%(SW+60))-30,by=60+Math.sin(bx*.07)*14,fl=Math.sin(t*14)>0?1:0;cx.fillStyle='rgba(0,0,0,.3)';cx.fillRect(Math.round(bx),Math.round(by),3,1);cx.fillRect(Math.round(bx)-1+fl,Math.round(by)+1,5,1)}
  /* Laterne */
  const fl=.7+.3*Math.sin(t*7)*Math.sin(t*3.1),L=T.lant*fl;cx.globalAlpha=.16*L;cx.fillStyle='#ffd98a';cx.beginPath();cx.arc(47.5,101.5,11,0,6.283);cx.fill();cx.globalAlpha=.3*L;cx.beginPath();cx.arc(47.5,101.5,5,0,6.283);cx.fill();cx.globalAlpha=1;
  /* Glühwürmchen */
  FLY.forEach((f,i)=>{if(i>=Math.round(FLY.length*T.fly))return;const x=Math.round(f.x+Math.sin(t*.7*f.s+f.p)*4),y=Math.round(f.y+Math.cos(t*.5*f.s+f.p*1.7)*3),a=Math.max(0,Math.sin(t*1.3+f.p*2.1));
    if(a<.2)return;const col=i%4===0?'#cdb8ff':'#ffe27a';cx.globalAlpha=a*.28;cx.fillStyle=col;cx.fillRect(x-1,y-1,3,3);cx.globalAlpha=a;cx.fillRect(x,y,1,1)});
  cx.globalAlpha=1}

function setTod(t){tod=t;base=buildScene(t);frame(2)}
function stop(){clearInterval(timer);timer=null}
function start(){stop();if(reduce){frame(2);return}timer=setInterval(()=>frame(performance.now()/1000),120)}
return {setTod,start,stop,draw:()=>frame(reduce?2:performance.now()/1000)};
}
