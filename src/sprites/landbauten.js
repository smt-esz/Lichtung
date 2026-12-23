/* Bauwerke der neuen Landschaften in der Standardwelt (v161): Vulkan, Heide und Moor, Alter Wald, Roter Canyon.
   Häuser aus der gemeinsamen Vorlage (haus in bauwerke2.js), alles andere mit werk(): die fertige Zeichnung wächst beim Bauen von unten nach oben,
   im Gerüst. Format wie bauwerke.js, Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln, Licht von oben links. */
import {HOLZ as H,STEIN as S,HAUS as K,WASSER as Wa,SCHATTEN,LAUB} from './farben.js';
import {kamin,fenster,balken,sockel,dielen,dach,stapel,steinhaufen,schilf} from './bauwerke.js';
import {haus,fass} from './bauwerke2.js';
import {misch,heller,dunkler,mauer,kegel,kuppel,flaeche,quer,wuerfel,bauphasenLicht} from './neustil.js';

const BASALT={l:'#7a7278',m:'#5e575c',d:'#3c363c'},SAND={l:'#d08a5a',m:'#b86c42',d:'#864628'},LEHM='#d49a68',LEHMD='#a86e44';
const GLUT='#f08a30',GLUTL='#ffd070';
const TORFDACH={roof:'#6f8f3e',roofD:'#4c6a2a',roofL:'#94b25a',reet:true},REET={roof:'#a89058',roofD:'#7e6a3c',roofL:'#c8b078',reet:true},SCHINDEL={roof:'#6e5a48',roofD:'#4e3e32',roofL:'#8c7660'};

/* Pinsel, der nur unterhalb der Höhe y malt (fürs Bauen) */
function unter(o,y){const n=Object.create(o);
  n.R=(x,a,w,h,f)=>{const b=Math.max(a,y);if(a+h>b)o.R(x,b,w,a+h-b,f)};n.P=(x,a,f)=>{if(a>=y)o.P(x,a,f)};
  n.E=(cx,cy,rx,ry,f)=>{for(let j=-ry;j<ry;j+=.5){const yy=cy+j;if(yy<y)continue;const t=(j+.25)/ry,h=rx*Math.sqrt(Math.max(0,1-t*t));if(h>.2)o.R(cx-h,yy,2*h,.5,f)}};
  n.D=(cx,cy,r,f)=>n.E(cx,cy,r,r,f);
  n.L=(a,b,c,d,f,w=1)=>{const l=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)*2));for(let i=0;i<=l;i++)n.R(a+(c-a)*i/l,b+(d-b)*i/l,w,w,f)};return n}
/* Bauwerk aus einer Zeichnung: hoch ist die Höhe der fertigen Form, male(o,u,fertig,info) malt sie. grund malt den Bauplatz. */
function werk({breite,hoch,mass,lichter=[],rauch,schatten=breite+2,grund,male}){
  const s=u=>u.E(1,0,schatten,2.6,SCHATTEN),b=breite;
  const geruest=(o,h)=>{for(const x of [-b-1,b]){o.R(x,-h-3,1,h+3,H.postD);o.R(x,-h-3,.5,h+3,H.post)}for(let y=-7;y>-h-2;y-=8)o.R(-b-1,y,2*b+2,1,H.plank);o.R(-b-1,-h-2,2*b+2,1,H.plank)};
  return {breite:b+1,mass,lichter,rauch,stufen:[
    (o,u,i)=>{s(u);if(grund)grund(o,u,i);else{sockel(o,-b,-2,2*b,2);steinhaufen(o,b+3,0)}stapel(o,-b+2,-3)},
    (o,u,i)=>{s(u);male(unter(o,-hoch*.42),u,false,i);geruest(o,hoch*.42)},
    (o,u,i)=>{s(u);male(unter(o,-hoch*.76),u,false,i);geruest(o,hoch*.76)},
    (o,u,i)=>{s(u);male(o,u,true,i)}
  ]}}
const tuer=(o,x,y,w,h,f=K.door)=>{o.R(x-.5,y-h-.5,w+1,h+.5,dunkler(f,.45));o.R(x,y-h,w,h,f);o.R(x,y-h,.5,h,heller(f,.22));o.R(x+w-.5,y-h,.5,h,dunkler(f,.35));o.R(x+w/2,y-h,.5,h,dunkler(f,.25));o.P(x+w-1.5,y-h/2,'#f0c850')};
const schild=(o,x,y,f,bild)=>{o.R(x-1,y-1,6,.5,'#3a3430');o.R(x,y-.5,.5,1,'#3a3430');o.R(x+3.5,y-.5,.5,1,'#3a3430');o.R(x-.5,y+.5,5,4,H.postD);o.R(x,y+1,4,3,f);bild?.(x+2,y+2.5)};
const laterne=(o,x,y,h=9)=>{o.R(x-.5,y-h,1,h,H.postD);o.R(x-.5,y-h,.5,h,H.post);o.R(x-1.5,y-h-3,3,3,'#3a3430');o.R(x-1,y-h-2.5,2,2,K.glow);o.R(x-1,y-h-2.5,1,.5,K.glowL);o.R(x-2,y-h-3.5,4,.7,'#3a3430')};
const geweih=(o,x,y)=>{const F='#e8dcc0';for(const s of [-1,1]){o.L(x,y,x+s*2,y-1.5,F,.5);o.L(x+s*2,y-1.5,x+s*2.5,y-3.5,F,.5);o.L(x+s*1.2,y-1,x+s*1.2,y-2.8,F,.5)}o.R(x-.75,y-.25,2,1.5,H.postD)};
const holzstoss=(o,x,y,n=4,r=3)=>{for(let j=0;j<r;j++)for(let i=0;i<n-(j%2);i++){const cx=x+i*2+(j%2),cy=y-1-j*1.7;o.D(cx,cy,1,H.post);o.D(cx,cy,.6,'#d8b27a');o.P(cx-.25,cy-.25,'#a8804a')}};

/* ---------- Vulkan ---------- */
const VULKANHAUS=haus({w:11,wh:11,dh:12,art:'basalt',dach:TORFDACH,tuer:{x:-7,w:5,h:8.5},tuerF:'#a83c30',fenster:[[2,-10.5,6,5]],kamin:4,breite:13,lichter:[[5,-8,8]],
  fertig:o=>{for(const [x,y] of [[-9,-22],[-3,-19],[6,-16],[10,-20],[-11,-15]]){o.P(x,y,'#f6e27a');o.P(x+.5,y+.5,'#f4f0ea')}for(const x of [13,15.5])o.D(x,-1.2,1.2,BASALT.m)}});
const SCHMIEDE=haus({w:13,wh:11,dh:9,art:'basalt',dach:'dunkel',tuer:{x:-11,w:4.5,h:8},fenster:[],kamin:5,breite:15,lichter:[[1,-6,11,'255,150,70'],[1,-4,5,'255,200,120']],
  fertig:o=>{o.R(-4.5,-10.5,13,8.5,BASALT.d);o.R(-4,-10,12,8,'#2a2024');
    o.R(3,-7,4.5,5,BASALT.m);o.R(3,-7,4.5,.5,BASALT.l);o.R(3.5,-5.5,3.5,2.5,'#c8401e');o.R(4,-5,2.5,2,GLUT);o.R(4.5,-4.5,1.5,1,GLUTL);o.R(4,-10,2.5,3,BASALT.d);
    for(const x of [-3,-1.5,0])o.R(x,-9.5,.5,2.5,'#9aa0a8');o.R(-3.5,-9.75,5,.5,H.post);
    o.R(-2.5,-3.5,2.5,1.5,H.postD);o.R(-3.5,-5,4.5,1.5,'#7a828c');o.R(-3.5,-5,4.5,.5,'#b8c0c8');o.R(-4.5,-5,1,.7,'#7a828c');
    schild(o,-10.5,-14,'#d8c9a8',(x,y)=>{o.R(x-1,y-.25,2,.75,'#4a4a50');o.R(x-.25,y,.5,1,H.post)})},
  nachher:(o,u,s)=>{if(s===3){fass(o,16.5,0);o.R(15.2,-3.8,2.6,.6,'#5ab0c8')}}});
const VULKANWARTE=werk({breite:10,hoch:44,mass:{b:64,h:62,fuss:8},lichter:[[0,-29,10],[-1,-8,5]],
  male(o,u,fertig){sockel(o,-10,-2,20,2);
    for(let y=-2;y>-22;y-=2){const b=8.5+(-22-y)*-.0-(-2-y)*.06;mauer(o,-b,y-2,2*b,2,BASALT,{rund:true,seed:-y})}
    tuer(o,-3,-2,4.5,8,'#a83c30');o.R(3.5,-15,2.5,4,BASALT.d);o.R(4,-14.5,1.5,3,fertig?K.glow:K.dunkel);
    o.R(-10,-24,20,2,H.plank);o.R(-10,-24,20,.5,H.plankL);o.R(-10,-22.5,20,.5,H.plankD);for(let x=-10;x<=9.5;x+=2.75)o.R(x,-27.5,.5,3.5,H.post);o.R(-10,-28,20,.7,H.postL);
    flaeche(o,-6.5,-33,13,9,'#e8dcc4');for(const x of [-5.5,-1.5,2.5])fenster(o,x,-32,3.5,5,fertig);
    kegel(o,0,-33,17,7,{roof:'#4a8a80',roofD:'#2f6660',roofL:'#6aa89c'});
    o.R(-.25,-45,.5,5,'#3a3430');o.R(-2.5,-44,5,.5,'#3a3430');for(const x of [-2.5,0,2.5])o.D(x+.2,-44,.8,'#e8ecef');o.R(.5,-42.5,3,1.2,'#d8382c');
    o.L(7.5,-27,10.5,-31,'#a8842a',1.3);o.L(7.2,-27.3,10.2,-31.3,'#e0c060',.4);o.R(7.2,-27.5,.7,3.5,H.postD)}});
const QUELLBAD=haus({w:11,wh:10,dh:10,art:'dunkelholz',dach:'blau',tuer:{x:-8,w:5,h:8},tuerF:'#3a6a86',fenster:[[2,-10,6,4]],breite:14,lichter:[[5,-8,8],[12.5,-3,4,'150,230,230']],
  fertig:o=>{o.R(-9,-10.5,7,3.5,'#e8e0d0');for(const x of [-7,-4.7])o.R(x,-10.5,.5,3.5,'#b8442e');o.R(-3.7,-9,1,.5,'#4a90b0')},
  nachher:(o,u,s)=>{if(s<2)return;o.E(13,-2,5.2,2.6,BASALT.d);o.E(13,-2.4,4.6,2,'#dcd4bc');o.E(13,-2.6,3.8,1.5,'#4fb8bc');o.E(12.4,-2.9,2.2,.7,'#8adcdc');
    for(let i=0;i<8;i++){const a=i/8*6.283;o.D(13+Math.cos(a)*4.9,-1.9+Math.sin(a)*2.3,.9,i%2?BASALT.l:BASALT.m)}
    if(s===3){o.R(-13.5,-3,3,3,H.plank);o.R(-13.5,-3,3,.5,H.plankL);o.R(-13.3,-3.8,2.6,.8,'#f4f0ea')}}});

/* ---------- Heide und Moor ---------- */
const MOORKATE=haus({w:12,wh:8,dh:16,art:'weiss',dach:REET,fachwerk:true,tuer:{x:-8.5,w:4.5,h:6.5},tuerF:'#3f7a55',fenster:[[2,-8.5,4,4],[7,-8.5,3,4]],kamin:4,breite:14,lichter:[[4,-6,7]],
  fertig:o=>{for(let i=0;i<9;i++)o.R(-14+i*3.2,-25.8+(i%2)*.3,1.5,.7,'#6a5230');for(const [x,y] of [[-10,-13],[-4,-11.5],[9,-12]])o.R(x,y,1.5,.5,'#7a8a4a')},
  nachher:(o,u,s)=>{if(s===3){for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){o.R(14.5+i*2.2+j*1.1,-1.5-j*1.5,2,1.3,'#4a3628');o.R(14.5+i*2.2+j*1.1,-1.5-j*1.5,2,.4,'#6a5040')}}}});
const HEIDEHOF=haus({w:15,wh:11,dh:17,art:'ziegel',dach:REET,fachwerk:true,tuer:{x:-4.5,w:9,h:9.5},tuerF:'#3f6a4a',fenster:[[-12.5,-10.5,5,5],[7.5,-10.5,5,5]],breite:16,lichter:[[-10,-8,7],[10,-8,7]],
  fertig:o=>{o.R(-4.5,-7,9,.5,dunkler('#3f6a4a',.4));o.R(-4,-6.5,3.5,.5,'#c8d8c0');o.R(1,-6.5,3.5,.5,'#c8d8c0');
    /* gekreuzte Pferdeköpfe am Giebel wie an alten Heidehöfen */
    for(const s of [-1,1]){o.L(-s*1.5,-29.5,s*2,-33.5,H.plank2,1);o.R(s*2+(s>0?.5:-1),-34,1.5,1.2,H.plank2)}
    for(let i=0;i<4;i++)o.D(-13+i*2,-1,1,['#b070b8','#d890d0','#9a5aa8','#c880c8'][i])}});
const BOHLENSTEG={breite:15,lichter:[[13,-12,9]],stufen:[0,1,2,3].map(s=>(o,u)=>{
  u.E(0,-2,16,4.5,'#4a3a2a');u.E(0,-2.2,14.5,3.6,'#2f4a4e');u.E(1,-2.6,11,2.2,'#263c44');u.R(-9,-3.5,4,.5,'#6a8e92');u.R(4,-1,3,.5,'#6a8e92');
  const steg=x=>-3+Math.sin(x*.16)*1.2,bis=[-11,-2,16,16][s];
  for(const x of [-14,-7,0,7,14]){if(x>bis+4&&s<2&&s>0||s===0&&x>0)continue;o.R(x-.5,steg(x)-1,1,4,H.postD)}
  if(s)for(let x=-16;x<=bis;x+=1.5){const y=steg(x);o.R(x,y-1.7,1.25,3.6,wuerfel(x|0,3)>.5?H.plank:H.plank2);o.R(x,y-1.7,1.25,.5,H.plankL);o.R(x,y+1.9,1.25,.7,H.plankD)}
  if(s>=2){for(const x of [-14,-7,0,7,14]){o.R(x-.5,steg(x)-6.5,1,5.5,H.post);o.R(x-.5,steg(x)-6.5,.5,5.5,H.postL)}
    if(s===3)for(let x=-14;x<14;x+=.5)o.R(x,steg(x)-6+Math.sin((x+14)/7*Math.PI)**2*.9,.5,.6,'#c8b890')}
  if(s===3){laterne(o,13,-2,8);schilf(o,-16,1);for(const [x,y] of [[-5,1.4],[5,1.8],[9,1.2]]){o.L(x,y,x-.6,y-4,'#7a8a4a',.5);o.D(x-.6,y-4.4,.9,'#f4f2ea')}}
  else stapel(o,s?8:-6,-2)})};
const SCHAFSTALL=haus({w:15,wh:7,dh:18,art:'dunkelholz',dach:REET,tuer:{x:-5,w:10,h:7},tuerF:'#5a3a24',fenster:[],breite:17,lichter:[],
  fertig:o=>{o.R(-5,-9,10,7,'#2a1c14');o.R(-9.5,-9.2,4.5,7.2,H.plank);o.R(5,-9.2,4.5,7.2,H.plank);for(const x of [-9.5,5]){o.L(x,-3,x+4,-8.5,H.plankD,.6);o.R(x,-9.2,4.5,.5,H.plankL)}
    for(const [x,y] of [[-2,-2],[2,-2.3]]){o.E(x+.6,y-1.6,2,1.5,'#b8b0a4');o.R(x-1.8,y-2.8,1.3,1.6,'#2e2826');o.P(x-1.6,y-2.4,'#e8e0d0');o.R(x-.4,y-.6,.5,1,'#2e2826');o.R(x+1.4,y-.6,.5,1,'#2e2826')}
    for(let i=0;i<5;i++)o.R(-3+i*1.4,-2.4,1,.5,'#d8bc68')},
  nachher:(o,u,s)=>{if(s===3){for(const x of [18,22])o.R(x,-5,.7,5,H.post);for(const y of [-4.5,-2.5])o.R(17.5,y,5.5,.6,H.plank)}}});

/* ---------- Alter Wald ---------- */
const FORSTHAUS=haus({w:13,wh:12,dh:16,art:'holz',dach:'gruen',tuer:{x:-9,w:5.5,h:9},tuerF:'#3a5a3c',fenster:[[2,-11.5,6,5.5]],kamin:7,breite:14,lichter:[[5,-9,9]],
  fertig:o=>{o.R(-2.2,-22.5,4.5,4.5,'#f0e6d0');o.R(-1.7,-22,3.5,3.5,K.glow);o.R(-.25,-22,.5,3.5,K.frame);o.L(-3.5,-22,0,-26,'#355754',1);o.L(3.5,-22,0,-26,'#2a4745',1);geweih(o,-6.2,-12.4);
    for(const x of [1.2,8.2])o.R(x,-11.5,.8,5.5,'#a83c30')},
  nachher:(o,u,s)=>{if(s===3)holzstoss(o,15,0,4,3)}});
const HOCHSITZ=werk({breite:8,hoch:34,schatten:9,lichter:[],grund:(o)=>{for(const x of [-6,6]){o.R(x-1,-1.5,2,1.5,S.m);o.R(x-1,-1.5,2,.5,S.l)}},
  male(o,u,fertig){for(const [a,b] of [[-7,-5],[7,5]]){o.L(a,-.5,b,-22,H.postD,1.4);o.L(a-.3,-.5,b-.3,-22,H.postL,.4)}
    o.L(-6.5,-3,5.2,-14,H.postD,.7);o.L(6.5,-3,-5.2,-14,H.post,.7);o.R(-6,-14,12,1,H.post);
    o.L(-1.5,0,-1.5,-22,H.post,.7);o.L(1.8,0,1.8,-22,H.postD,.7);for(let y=-2;y>-22;y-=2.2)o.R(-1.5,y,3.7,.7,H.plankL);
    o.R(-8,-23,16,1.5,H.plank);o.R(-8,-23,16,.5,H.plankL);
    for(let x=-7;x<7;x+=2){o.R(x,-29,1.75,6,wuerfel(x+9,2)>.5?H.plank:H.plank2);o.R(x+1.5,-29,.5,6,H.plankD)}o.R(-7,-33,14,4,'#2a1e16');o.R(-7,-33,1,4,H.post);o.R(6,-33,1,4,H.postD);o.R(-.5,-33,1,4,H.post);
    dach(o,-8.5,-38,17,5,SCHINDEL);if(fertig){for(const [x,y] of [[-7,-37],[-2,-35],[4,-36.5],[6,-34.5]])o.R(x,y,1,.5,'#7f9a4a');o.R(2.5,-31,2,1.2,'#e3bb90');o.R(2.5,-32,2,1,'#4f6a3a')}}});
const KOEHLERHUETTE=werk({breite:13,hoch:20,lichter:[[-6,-4,6,'255,170,90']],rauch:[9,-14],
  male(o,u,fertig){/* Hütte aus Stangen und Erde, daneben der Meiler */
    for(let y=-20;y<0;y+=.5){const b=(20+y)/20*9+.8;for(let x=-b;x<b;x+=.5){const v=wuerfel(Math.round(x*2),Math.round(y),4),st=Math.abs((x/b*6)%1.5)<.25;o.R(-5.5+x,y,.5,.5,quer(st?'#5a4432':v<.2?'#7d6a44':v>.8?'#54442e':'#6a5638',(x+b)/(2*b)))}}
    for(const [x,y] of [[-9,-7],[-3,-13],[-1,-5],[-6,-16]]){o.R(x,y,1.5,.5,'#7f9a4a');o.R(x+.5,y-.5,1,.5,'#94ae5c')}
    for(const s of [-1,1])o.L(-5.5,-19,-5.5+s*2.4,-22.5,H.postD,.7);
    o.R(-8.2,-8,5.5,8,H.postD);o.R(-7.7,-7.5,4.5,7.5,'#241a16');if(fertig){o.E(-5.5,-1,1.6,.9,'#c8401e');o.E(-5.5,-1.2,1,.6,GLUT)}
    kuppel(o,9,0,7,9.5,'#4c4038');for(let i=0;i<8;i++){const x=3.5+i*1.5;o.R(x,-1.6,1.2,1.6,H.post);o.R(x+.3,-1.3,.6,.7,'#d8b27a')}
    if(fertig){o.E(9,-9.3,1.6,.7,'#2a2220');for(const [x,y] of [[5.5,-4],[12,-4.5],[9,-6]]){o.P(x,y,GLUT);o.P(x+.5,y,'#c8401e')}}
    if(fertig){o.L(15.5,-.5,17.5,-9,H.post,.6);o.R(16.3,-1.5,-0+2.2,1.5,'#7a828c')}}});
const WALDSCHAENKE=haus({w:15,wh:12,dh:14,art:'putz',dach:'rot',fachwerk:true,tuer:{x:-4,w:6,h:9.5},fenster:[[-12.5,-11,6.5,5],[5.5,-11,7,5]],kamin:8,breite:16,lichter:[[-9,-8,9],[9,-8,9],[4,-11,6]],
  fertig:o=>{schild(o,15.3,-10.5,'#7a4a2c',(x,y)=>{o.R(x-1,y-1,1.7,2,'#f2c94c');o.R(x-1,y-1.4,1.7,.6,'#fff8e8');o.R(x+.7,y-.7,.6,1,'#f2c94c')});o.R(3,-11.5,1.5,2,'#3a3430');o.R(3.3,-11.2,1,1.4,K.glow);
    for(const x of [-12.5,5.5]){o.R(x,-5.8,7,1.2,H.plank);for(let i=0;i<4;i++)o.D(x+1+i*1.6,-6.2,.8,['#d84a3a','#f2b040','#d86a2a','#e8d060'][i])}},
  nachher:(o,u,s)=>{if(s===3){o.R(-24,-4.5,7,1,H.plank);o.R(-24,-4.5,7,.5,H.plankL);o.R(-23,-3.5,1,3.5,H.postD);o.R(-19,-3.5,1,3.5,H.postD);o.R(-22,-6,1.2,1.5,'#e8d8b8');fass(o,18.5,0)}}});

/* ---------- Roter Canyon ---------- */
const lehmwand=(o,x,y,w,h)=>{for(let j=0;j<h;j+=.5)for(let i=0;i<w;i+=.5){const v=wuerfel(Math.round((x+i)*2),Math.round((y+j)*2),6);o.R(x+i,y+j,.5,.5,quer(v<.05?heller(LEHM,.15):v>.95?misch(LEHM,LEHMD,.35):LEHM,(i+.25)/w))}
  o.R(x-.5,y-1,w+1,1.5,heller(LEHM,.2));o.R(x-.5,y+.5,w+1,.5,LEHMD);for(let i=2;i<w-1;i+=3){o.R(x+i,y+1.5,1,1,H.postD);o.P(x+i,y+1.5,H.postL)}o.R(x,y+h-1,w,1,LEHMD)};
const LEHMHAUS=werk({breite:14,hoch:22,lichter:[[7,-9,7],[-7,-16,5]],
  male(o,u,fertig){lehmwand(o,-13,-23,14,23);lehmwand(o,-3,-13,17,13);
    fenster(o,-10,-19,4.5,4.5,fertig);tuer(o,-9.5,0,5,8,'#3a8a8c');fenster(o,5,-10,4.5,4.5,fertig);
    o.L(1.5,0,3.5,-16,H.post,.7);o.L(4.5,0,6,-16,H.postD,.7);for(let i=1;i<8;i++)o.R(1.5+i*.26,-i*2,3.4,.6,H.plankL);
    if(fertig){for(let i=0;i<4;i++){const x=10+i*.7;o.L(11,-11,x-.6,-8+(i%2),'#c8301e',.6)}for(const [x,f] of [[-15.5,'#b85c34'],[12,'#c87a44']]){kuppel(o,x,0,1.8,3.2,f);o.R(x-1,-3.8,2,.7,dunkler(f,.2))}o.R(7,-14.5,3,1.5,'#d84a3a');o.R(10,-14.5,3,1.5,'#e8c060')}}});
const FELSHAUS=werk({breite:16,hoch:32,mass:{b:64,h:56,fuss:8},lichter:[[-5,-19,7],[5,-19,7],[0,-6,6]],grund:o=>{for(const [x,h] of [[-11,6],[-3,9],[6,7],[12,4]])flaeche(o,x-4,-h,8,h,SAND.m,true)},
  male(o,u,fertig){/* Felswand mit Schichten, in der Mitte ein Überhang mit Haus */
    for(let y=-34;y<0;y+=.5){const lage=Math.floor((y+40)/3),v=wuerfel(lage,1,3),b=15.5+wuerfel(lage,2)*1.8-(y<-28?(-28-y)*.8:0),f=v<.3?SAND.l:v>.72?misch(SAND.m,SAND.d,.5):SAND.m;
      for(let x=-b;x<b;x+=.5){let c=quer(f,(x+b)/(2*b));if((y+40)%3<.5)c=dunkler(c,.22);else if(wuerfel(Math.round(x/2),lage,8)>.86)c=dunkler(c,.12);o.R(x,y,.5,.5,c)}}
    o.E(0,-17,12,8.5,'#5a2a1c');o.R(-12,-17,24,5,'#5a2a1c');o.E(0,-16,11,7,'#3e1c16');
    lehmwand(o,-9.5,-21.5,8,9.5);lehmwand(o,-1.5,-19,10.5,7);fenster(o,-7.5,-19.5,4,4,fertig);fenster(o,3.5,-17.5,4,3.5,fertig);o.R(-.5,-16.5,2.5,4.5,'#2a1c14');
    o.R(-12,-12,24,1.5,H.plank);o.R(-12,-12,24,.5,H.plankL);
    o.R(-3,-7.5,6.5,7.5,SAND.d);tuer(o,-2,0,4.5,6.5,'#3a8a8c');
    o.L(6.5,0,7.5,-12,H.post,.7);o.L(9.5,0,10.2,-12,H.postD,.7);for(let i=1;i<6;i++)o.R(6.7+i*.1,-i*2,3.2,.6,H.plankL);
    if(fertig){o.D(-13,-.8,1.4,'#7a9a4a');o.D(-11.5,-1.2,1.6,'#94ae5c');o.R(-10,-14,1.5,2,'#c87a44');o.D(-9.3,-14.6,1,'#d84a3a')}}});
const WINDRAD=werk({breite:9,hoch:40,mass:{b:64,h:62,fuss:8},lichter:[],
  male(o,u,fertig){for(const [a,b] of [[-7,-1.5],[6.5,1.5]]){o.L(a,-.5,b,-36,H.postD,1.1);o.L(a-.3,-.5,b-.3,-36,H.postL,.4)}
    for(const [y0,y1] of [[-1,-12],[-12,-22],[-22,-30]]){const f=y=>6.7*(1-(-y)/46);o.L(-f(y0),y0,f(y1),y1,H.postD,.6);o.L(f(y0),y0,-f(y1),y1,H.post,.6);o.R(-f(y1),y1,2*f(y1)+.7,.8,H.post)}
    if(fertig){const cx=0,cy=-38;o.L(cx,cy,cx+9,cy-1,'#5a5f68',.7);o.R(cx+7,cy-4,4.5,5.5,'#c8382c');o.R(cx+7,cy-4,4.5,.5,'#e86a58');
      for(let k=0;k<12;k++){const a=k*Math.PI/6;for(let t=3;t<8.5;t+=.5)for(let q=-.09;q<=.12;q+=.05)o.R(cx+Math.cos(a+q)*t,cy+Math.sin(a+q)*t,.5,.5,k%2?'#c8ccd0':'#e8ecef')}
      o.D(cx,cy,1.6,'#5a5f68');o.D(cx-.3,cy-.3,.8,'#9aa0a8')}
    /* Tränke aus Stein */
    o.E(0,-1.5,9,3,SAND.d);o.E(0,-2,8.5,2.6,SAND.m);o.E(0,-2.4,7,1.9,Wa.m);o.E(-1.5,-2.8,3,.7,Wa.l);o.R(-.5,-9,.7,6.5,'#7a828c');o.R(-.5,-9,3,.7,'#7a828c');if(fertig)o.R(2.2,-8.3,.5,5.5,Wa.ll)}});
const HANDELSPOSTEN=werk({breite:15,hoch:28,lichter:[[-9,-8,8],[8,-8,8]],
  male(o,u,fertig){sockel(o,-15,-2,30,2);
    for(let x=-13;x<13;x+=2){const f=wuerfel(x+20,5)>.5?'#a8744a':'#9a6840';o.R(x,-27,2,25,quer(f,(x+13)/26));o.R(x+1.5,-27,.5,25,dunkler(f,.28))}
    o.R(-14,-28.5,28,2,H.post);o.R(-14,-28.5,28,.5,H.postL);o.R(-5,-31,10,3,H.post);o.R(-5,-31,10,.5,H.postL);
    o.R(-9,-25,18,5,H.postD);o.R(-8.5,-24.5,17,4,'#f0e2c0');for(let i=0;i<6;i++)o.R(-7+i*2.4,-23.3,1.6,1.7,i%3?'#8a4a2c':'#a83c30');
    tuer(o,-2.5,-2,5.5,9,'#6a3a24');fenster(o,-11,-10.5,6.5,5.5,fertig);fenster(o,5.5,-10.5,6.5,5.5,fertig);
    o.R(-16,-16.5,32,2.5,'#a83c30');for(let x=-16;x<16;x+=4)o.R(x,-16.5,2,2.5,'#e8dcc4');o.R(-16,-14,32,.6,dunkler('#a83c30',.4));for(const x of [-15.5,14.5]){o.R(x,-14,1,12,H.post);o.R(x,-14,.5,12,H.postL)}
    if(fertig){fass(o,-13.5,0);fass(o,-17,.5);o.R(9,-3.5,4,3.5,H.plank);o.R(9,-3.5,4,.5,H.plankL);o.L(9,0,13,-3,H.plankD,.5);o.R(14,-2.6,3.5,2.6,'#d8c49a');o.R(14,-2.6,3.5,.5,'#ece0c0')}}});

export const LAND_BAUWERK={
  'Haus aus schwarzem Stein':VULKANHAUS,'Schmiede':SCHMIEDE,'Vulkanwarte':VULKANWARTE,'Badehaus an der Quelle':QUELLBAD,
  'Moorkate':MOORKATE,'Heidehof':HEIDEHOF,'Bohlensteg im Moor':BOHLENSTEG,'Schafstall in der Heide':SCHAFSTALL,
  'Forsthaus':FORSTHAUS,'Hochsitz':HOCHSITZ,'Köhlerhütte':KOEHLERHUETTE,'Waldschänke':WALDSCHAENKE,
  'Lehmhaus':LEHMHAUS,'Haus in der Felswand':FELSHAUS,'Windrad am Brunnen':WINDRAD,'Handelsposten':HANDELSPOSTEN
};bauphasenLicht(LAND_BAUWERK);
