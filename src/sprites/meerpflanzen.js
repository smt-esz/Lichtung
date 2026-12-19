/* Pflanzen des Meeres (Paket 14): Palmen, Mangroven, Tang und Korallen, Seeanemonen, Strandpflanzen der Dünen.
   Drei Stufen wie in pflanzen.js: Keim, jung, blüht (hier: ausgewachsen). Was im Wasser wächst, bringt sein Wasser mit,
   im Meer etwas türkiser als ein Teich. */
import {WASSER as Wa,SCHATTEN} from './farben.js';
import {gruppe,baum,busch,halme,keim as keimStd,schatten,PALME} from './pflanzen.js';
import {schattiere} from './neustil.js';

const MEERWASSER={ufer:'#d8c48e',m:'#3a90b0',d:'#2a7898',l:'#7ac8dc'};
const becken=u=>{u.E(0,-2,8.5,3.5,MEERWASSER.ufer);u.E(0,-2.2,7.8,3,MEERWASSER.m);u.E(.5,-2.5,5,1.6,MEERWASSER.d);u.R(-5,-3,2,.5,MEERWASSER.l);u.R(3,-1.2,2,.5,MEERWASSER.l)};
const sand=(u,b=6)=>u.E(0,0,b,1.6,'rgba(150,120,60,.3)');

/* Palme: gebogener Stamm, Wedel von oben */
function palme(o,u,h,l,{nuesse=true,biegen=2}={}){
  u.E(2,0,l*.8,1.8,SCHATTEN);
  for(let i=0;i<h;i++){const t=i/h,x=Math.sin(t*1.4)*biegen;o.R(x-1,-i-1,2,1,i%2?'#8a6a44':'#a07a50');o.P(x-1,-i-1,'#6a5034')}
  const tx=Math.sin(1.4)*biegen,ty=-h;
  for(let i=0;i<7;i++){const a=-1.9+i*.63,ex=tx+Math.sin(a)*l,ey=ty-Math.cos(a)*l*.55+Math.abs(Math.sin(a))*2;
    o.L(tx,ty,ex,ey,i%2?'#3a7a32':'#4a8a3a',.8);
    for(let k=1;k<l;k+=1){const px=tx+Math.sin(a)*k,py=ty-Math.cos(a)*k*.55+Math.abs(Math.sin(a))*2*k/l;o.P(px,py+.6,'#5a9a44')}}
  if(nuesse){o.D(tx-1,ty+1,.8,'#6a4a2a');o.D(tx+.8,ty+1.2,.8,'#5a3e24')}
}
/* Koralle: Äste nach oben */
function geaest(o,x,y,h,f,f2,tiefe=3,a=0){if(tiefe<=0||h<1)return;const ex=x+Math.sin(a)*h,ey=y-Math.cos(a)*h;o.L(x,y,ex,ey,f,.7);o.P(ex,ey,f2);
  geaest(o,ex,ey,h*.65,f,f2,tiefe-1,a-.55);geaest(o,ex,ey,h*.65,f,f2,tiefe-1,a+.5)}
function tang(o,x,h,f,f2,phase=0){for(let y=-1;y>-h;y-=1)o.R(x+Math.sin(y*.6+phase)*.9,y,1,1,(y%3)?f:f2);o.E(x+Math.sin(-h*.6+phase)*.9+.5,-h,.8,1.2,f2)}

const P={
  'Kokospalme':{jung:(o,u)=>{sand(u);PALME.jung(o,u)},blueht:(o,u)=>{sand(u,8);PALME.blueht(o,u)}},   // seit 21f wie die Palmen am Strand
  'Schraubenpalme':{jung:(o,u)=>{sand(u);halme(o,0,0,5,5,'#5a8a3a','#3a6a2a')},
    blueht:(o,u)=>{u.E(1,0,6,1.8,SCHATTEN);for(const [x,s] of [[-2.5,-1],[0,0],[2.5,1]])o.L(x,0,s*.8,-4,'#8a6a44',.5);o.R(-.75,-9,1.5,5,'#8a6a44');
      for(let i=0;i<9;i++){const a=-1.6+i*.4;o.L(0,-9,Math.sin(a)*6,-9-Math.cos(a)*4+Math.abs(Math.sin(a))*2,i%2?'#4a7a34':'#5a8a3a',.5)}
      o.D(1.5,-8,1.2,'#e09040');o.P(1.2,-8.5,'#f0c060')}},
  'Mangrove':{jung:(o,u)=>{becken(u);o.L(0,-1.5,-1.5,-3,'#6a5a3a',.4);o.L(0,-1.5,1.5,-3,'#6a5a3a',.4);o.R(-.4,-5,.8,2,'#6a5a3a');o.D(0,-6,1.6,'#4a7a3a')},
    blueht:(o,u)=>{becken(u);for(const [x,s] of [[-4,-1],[-2,-.5],[2,.5],[4,1]])o.L(x,-1.5,s*1.5,-6,'#6a5a3a',.5);o.R(-.6,-11,1.2,5,'#6a5a3a');
      for(const [x,y,r] of [[-3,-12,3],[3,-12.5,3],[0,-14,3.2]]){o.D(x,y,r,'#3a6a34');o.D(x-.6,y-.6,r*.6,'#5a8a44')}}},
  'Riesentang':{wasser:true,jung:(o,u)=>{becken(u);tang(o,-1,4,'#6a7a2a','#8a9a3a');tang(o,1.5,3,'#5a6a24','#7a8a34',1)},
    blueht:(o,u)=>{becken(u);for(let i=0;i<5;i++)tang(o,-4+i*2,9+(i%2)*3,i%2?'#6a7a2a':'#5a6a24','#9aaa44',i)}},
  'Seetang':{wasser:true,jung:(o,u)=>{becken(u);halme(o,0,-1,4,3,'#5a5a2a','#3a3a1a')},
    blueht:(o,u)=>{becken(u);for(let i=0;i<6;i++){const x=-4+i*1.6;o.L(x,-1,x+(i%2?1.5:-1.5),-5-(i%3),i%2?'#6a5a24':'#4a5a24',.7);o.D(x+(i%2?1.5:-1.5),-5.5-(i%3),.5,'#a8984a')}}},
  'Hirnkoralle':{wasser:true,jung:(o,u)=>{becken(u);o.E(0,-2.6,2.4,1.6,'#d8a070')},
    blueht:(o,u)=>{becken(u);o.E(0,-3.6,5.5,3.4,'#d8a070');o.E(-.5,-4.3,4.2,2.4,'#e8b888');for(let i=0;i<4;i++)o.L(-4+i*2,-2.5-(i%2),-2+i*2,-5.5+(i%2),'#b07a50',.3);o.P(-2,-6,'#fff0d8')}},
  'Fächerkoralle':{wasser:true,jung:(o,u)=>{becken(u);geaest(o,0,-2,2.5,'#c85a8a','#f08ab8',2)},
    blueht:(o,u)=>{becken(u);geaest(o,0,-2,5,'#c85a8a','#f8a8d0',4,-.3);geaest(o,1,-2,4,'#a8487a','#f08ab8',3,.4)}},
  'Geweihkoralle':{wasser:true,jung:(o,u)=>{becken(u);geaest(o,0,-2,2.5,'#d8c090','#f8e8c0',2)},
    blueht:(o,u)=>{becken(u);for(const [x,a] of [[-2.5,-.5],[0,0],[2.5,.5]])geaest(o,x,-2,4,'#d8c090','#fff4d8',3,a);o.P(0,-9,'#80d8e0')}},
  'Seeanemone':{wasser:true,jung:(o,u)=>{becken(u);o.E(0,-2.5,1.6,1,'#e06a8a');for(let i=0;i<4;i++)o.P(-1.5+i,-3.6,'#f0a0b8')},
    blueht:(o,u)=>{becken(u);for(const [cx,f,f2] of [[-2.5,'#e06a8a','#f8b0c8'],[3,'#a868c8','#d8a8f0']]){o.E(cx,-2.6,2.2,1.2,f);
      for(let i=0;i<7;i++){const a=-1.3+i*.43;o.L(cx,-3,cx+Math.sin(a)*3,-3-Math.cos(a)*3,f2,.4)}}}},
  'Lagunenlilie':{wasser:true,jung:(o,u)=>{becken(u);o.E(-1.5,-2,2,.9,'#4f8a3a');o.E(2,-2.5,1.6,.8,'#5a9a44')},
    blueht:(o,u)=>{becken(u);for(const [x,y,r] of [[-3,-2,2.6],[3,-2.6,2.3],[0,-1.2,1.8]]){o.E(x,y,r,r*.45,'#4f8a3a');o.E(x-.5,y-.2,r*.6,r*.25,'#6aa64a')}
      o.D(-3,-3.4,1.1,'#f8e8f0');o.P(-3.3,-3.8,'#ffffff');o.D(3,-3.8,1,'#a8e0f0');o.P(3,-4.2,'#ffffff');o.P(-2.7,-3.1,'#f0c860')}},
  'Strandwinde':{jung:(o,u)=>{sand(u);o.L(-3,-.5,3,-1,'#5a8a3a',.5);o.E(-2,-1.2,1,.6,'#6a9a44');o.E(2,-1.4,1,.6,'#6a9a44')},
    blueht:(o,u)=>{sand(u,8);o.L(-6,-.5,6,-1.2,'#5a8a3a',.5);o.L(-2,-1,-4,-2.5,'#5a8a3a',.4);for(const [x,y] of [[-5,-1],[-1,-1.8],[3,-1.4],[5.5,-2]]){o.E(x,y,1.1,.6,'#6a9a44')}
      for(const [x,y] of [[-3.5,-2.6],[1,-2.4],[4.5,-2.8]]){o.D(x,y,1.1,'#f0a8c8');o.P(x,y,'#fff0f8')}}},
  'Meerkohl':{jung:(o,u)=>busch(o,u,2.5,['#7aa0a0','#5a8080','#9ac0c0','#c0dcdc']),
    blueht:(o,u)=>{busch(o,u,4,['#7aa0a0','#5a8080','#9ac0c0','#c0dcdc']);gruppe(o,5,(x,y)=>{o.P(x,y-8,'#ffffff');o.P(x+.5,y-8.5,'#f8f8e8')})}},
  'Queller':{jung:(o,u)=>{sand(u);gruppe(o,4,(x,y)=>{o.R(x-.3,y-2,.6,2,'#6a9a3a');o.P(x,y-2.5,'#8aba4a')})},
    blueht:(o,u)=>{sand(u);gruppe(o,6,(x,y,i)=>{const h=3+(i%3);o.R(x-.4,y-h,.8,h,i%2?'#b84a3a':'#6a9a3a');o.L(x,y-h*.6,x-1.2,y-h*.6-1,'#8a6a3a',.4);o.L(x,y-h*.4,x+1.2,y-h*.4-1,'#c86a4a',.4)})}},
  'Dünenrose':{jung:(o,u)=>busch(o,u,2.5,['#4a7a3a','#36602e','#6a9a4a','#8aba5a']),
    blueht:(o,u)=>{busch(o,u,4.5,['#4a7a3a','#36602e','#6a9a4a','#8aba5a']);for(const [x,y] of [[-3,-5],[2,-7],[-.5,-8.5],[3.5,-4],[-1.5,-3.5]]){o.D(x,y,.9,'#e85a8a');o.P(x,y,'#f8e080')}}},
  'Strandnelke':{jung:(o,u)=>{sand(u);halme(o,0,0,4,3,'#6a8a5a','#4a6a3a')},
    blueht:(o,u)=>{sand(u);gruppe(o,5,(x,y,i)=>{const h=4+(i%2)*1.5;o.L(x,y,x,y-h,'#6a8a5a',.4);o.D(x,y-h-.5,1,'#e8a0c0');o.P(x-.3,y-h-.9,'#fbd8e8')})}},
  'Strandkiefer':{jung:(o,u)=>baum(o,u,{h:3,r:2.5,krone:['#3a6a4a','#2a5038','#4a7a5a','#6a9a70']}),
    blueht:(o,u)=>{u.E(2,0,8,1.8,SCHATTEN);o.L(0,0,1,-6,'#7a5a40',1);o.L(1,-6,3,-11,'#7a5a40',.8);
      for(const [x,y,r] of [[-1,-10,3.6],[4,-12,3.2],[2,-14,2.6]]){o.E(x,y,r+.8,r*.6,'#2a5038');o.E(x-.5,y-.5,r,r*.45,'#3a6a4a');o.R(x-r*.6,y-r*.4,r*.8,.5,'#5a8a64')}}}
};

export const MEER_PFLANZEN=Object.fromEntries(Object.entries(P).map(([name,p])=>[name,{mass:{b:32,h:32,fuss:4},stufen:[
  (o,u)=>p.wasser?(becken(u),keimStd(o,u)):keimStd(o,u),
  (o,u)=>schattiere(o,v=>p.jung(v,u)),   // 28f: Licht von oben links
  (o,u)=>schattiere(o,v=>p.blueht(v,u))
]}]));
export {becken,palme,MEERWASSER};
