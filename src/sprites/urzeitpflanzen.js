/* Pflanzen der Urzeit (Paket 13): Baumfarne, Schachtelhalme, Palmfarne, Ginkgo, Araukarie, Schuppenbaum und Sumpfzypresse,
   dazu Farne, Moos, Seerosen und Tang. Drei Stufen wie in pflanzen.js: Keim, jung, blüht (hier: ausgewachsen). */
import {WASSER as Wa,SCHATTEN,O} from './farben.js';
import {gruppe,baum,busch,halme,keim as keimStd,teich,schatten} from './pflanzen.js';

const F=['#4a8a34','#3a7028','#6aaa44','#8cc85a'];
/* Farnwedel von (x,y) in Richtung Winkel a, Länge l */
function wedel(o,x,y,a,l,f=F[0],f2=F[2]){
  const ex=x+Math.sin(a)*l,ey=y-Math.cos(a)*l;o.L(x,y,ex,ey,f,.5);
  for(let k=1.2;k<l;k+=1.1){const t=k/l,px=x+Math.sin(a)*k,py=y-Math.cos(a)*k,b=(1-t)*1.6+.4;
    o.L(px,py,px+Math.cos(a)*b,py+Math.sin(a)*b+.3,f2,.4);o.L(px,py,px-Math.cos(a)*b,py-Math.sin(a)*b+.3,f2,.4)}
}
function farnbusch(o,x,y,l,f=F[0],f2=F[2],n=7){for(let i=0;i<n;i++){const a=-1.25+i*(2.5/(n-1));wedel(o,x,y,a,l*(.75+.25*Math.cos(a)),f,f2)}}
function baumfarn(o,u,h,l,{stamm='#5a3e2a',f=F[1],f2=F[2]}={}){
  u.E(1,0,l*.8,1.8,SCHATTEN);o.R(-1,-h,2,h,stamm);for(let y=-h+1;y<0;y+=1.5)o.R(-1.2,y,2.4,.5,'#4a3020');o.R(-1,-h,.5,h,'#7a5a3a');
  for(let i=0;i<9;i++){const a=-1.9+i*.475;wedel(o,0,-h,a,l*(.8+.2*Math.abs(Math.cos(a))),f,f2)}o.D(0,-h,1.2,'#3a6a28');
}
function schachtelhalm(o,x,y,h,f='#5a9a3a',d='#2e5a22'){o.R(x-.5,y-h,1,h,f);for(let yy=y-h+1.5;yy<y;yy+=2){o.R(x-.7,yy,1.4,.5,d);o.L(x,yy,x-1.5,yy-1.2,f,.3);o.L(x,yy,x+1.5,yy-1.2,f,.3)}
  o.E(x,y-h-.5,.8,1.3,'#8a7a4a');o.P(x,y-h-1,'#b0a060')}
function palmfarn(o,u,h,l){u.E(0,0,l+1,1.8,SCHATTEN);
  o.R(-2,-h,4,h,'#6a5030');for(let y=-h+.5;y<0;y+=1){o.P(-2,y,'#4a3820');o.P(1.5,y+.5,'#8a6a40')}
  for(let i=0;i<9;i++){const a=-1.6+i*.4;const ex=Math.sin(a)*l,ey=-h-Math.cos(a)*l*.7;o.L(0,-h,ex,ey,'#3a6a2a',.6);
    for(let k=1;k<l;k+=.8){const px=Math.sin(a)*k,py=-h-Math.cos(a)*k*.7;o.P(px,py-.5,'#5a8a34');o.P(px,py+.5,'#4a7a2a')}}
  o.E(0,-h-1,1.4,1.6,'#c89a3a');o.P(-.4,-h-1.8,'#e8c060');
}
function ginkgo(o,u,h,r,gelb){const kr=gelb?['#d8b840','#b89a2a','#ecd060','#f8e890']:['#7aaa3a','#5a8a2a','#9ac85a','#c8e08a'];
  baum(o,u,{h,r,krone:kr,stamm:'#6a5040',stammL:'#8a6a54'});
  for(let i=0;i<7;i++){const x=Math.cos(i*2.3)*r*.7,y=-h-r*.6+Math.sin(i*2.3)*r*.55;o.R(x-.8,y,1.6,.5,kr[3]);o.P(x,y+.5,kr[0])}}
function araukarie(o,u,h){u.E(1,0,6,1.8,SCHATTEN);o.R(-.75,-h,1.5,h,'#6a4a32');
  for(let i=0;i<5;i++){const y=-h+2+i*(h-4)/4,w=2+i*1.3;o.L(0,y,-w,y+1.5,'#2e5a2a',.8);o.L(0,y,w,y+1.5,'#2e5a2a',.8);o.P(-w,y+1.5,'#4a7a3a');o.P(w,y+1.5,'#4a7a3a')}
  o.D(0,-h,1.2,'#2e5a2a');o.P(0,-h-1,'#4a8a3a')}
function schuppenbaum(o,u,h){u.E(1,0,6,1.8,SCHATTEN);o.R(-1.2,-h,2.4,h,'#5a6a3a');
  for(let y=-h+1;y<0;y+=1.2)for(let x=-1;x<1.2;x+=1)o.P(x+((y*2)%2?.5:0),y,'#3a4a28');
  for(const s of [-1,1]){o.L(0,-h,s*3.5,-h-3,'#5a6a3a',1);o.L(s*3.5,-h-3,s*5,-h-6,'#5a6a3a',.7);
    for(let k=0;k<5;k++){const x=s*(3.5+k*.4),y=-h-3-k*.7;o.L(x,y,x+s*1.5,y-1,'#6a9a3a',.4);o.L(x,y,x-s*.8,y-1.5,'#6a9a3a',.4)}}}

const P={
  'Baumfarn':{jung:(o,u)=>{schatten(u);farnbusch(o,0,0,4)},blueht:(o,u)=>baumfarn(o,u,10,7)},
  'Tempskya':{jung:(o,u)=>{schatten(u);farnbusch(o,0,0,5,F[1],F[2],6)},blueht:(o,u)=>{schatten(u,9);farnbusch(o,0,0,10,F[1],F[2],9);farnbusch(o,-5,0,6,F[0],F[3],5)}},
  'Cooksonia':{jung:(o,u)=>{schatten(u);farnbusch(o,0,0,3,'#5a8a3a','#7aaa4a',5)},blueht:(o,u)=>{schatten(u);gruppe(o,3,(x,y)=>farnbusch(o,x,y,5,'#5a8a3a','#8aba52',6))}},
  'Schachtelhalme':{jung:(o,u)=>{schatten(u);gruppe(o,4,(x,y,i)=>schachtelhalm(o,x,y,3+i%2))},blueht:(o,u)=>{schatten(u);gruppe(o,5,(x,y,i)=>schachtelhalm(o,x,y,7+(i%3)*1.5))}},
  'Palmfarn':{jung:(o,u)=>{schatten(u);farnbusch(o,0,0,4,'#3a6a2a','#5a8a34',6)},blueht:(o,u)=>palmfarn(o,u,4,7)},
  'Ginkgo':{jung:(o,u)=>baum(o,u,{h:4,r:3,krone:['#7aaa3a','#5a8a2a','#9ac85a','#c8e08a']}),blueht:(o,u)=>ginkgo(o,u,10,6,false)},
  'Bärlapp':{jung:(o,u)=>{schatten(u);o.E(0,-1.5,4,2,'#4a7a2a');o.E(-1,-2,2.5,1.2,'#6a9a3a')},
    blueht:(o,u)=>{schatten(u,8);o.E(0,-2.5,7,3.2,'#3a6a24');o.E(-1,-3.5,5.5,2.4,'#5a8a30');o.E(-2.5,-4.5,2.5,1,'#7aaa44');
      for(let i=0;i<9;i++){const x=-5+i*1.2;o.L(x,-4-(i%3),x,-7-(i%3),'#8a7a40',.3);o.P(x,-7.5-(i%3),'#c8a050')}}},
  'Lepidodendron':{jung:(o,u)=>{schatten(u);o.R(-.75,-5,1.5,5,'#5a6a3a');o.L(0,-5,-1.5,-6.5,'#6a9a3a',.5);o.L(0,-5,1.5,-6.5,'#6a9a3a',.5)},blueht:(o,u)=>schuppenbaum(o,u,13)},
  'Metasequoia':{jung:(o,u)=>baum(o,u,{h:4,r:2.5,krone:['#4a7a4a','#365e38','#6a9a5a','#8aba6a']}),
    blueht:(o,u)=>{u.E(0,-1,7,2,'rgba(60,90,60,.4)');baum(o,u,{h:12,r:5,stamm:'#7a5a44',stammL:'#9a7a5a',krone:['#4a7a4a','#365e38','#6a9a5a','#8aba6a']});
      for(const x of [-3,-1.5,2,3.5])o.R(x,-1.5,.8,1.5,'#7a5a44')}},
  'Calamites':{wasser:true,jung:(o,u)=>{teich(u);farnbusch(o,0,-1.5,3,'#3a7a4a','#5a9a5a',5)},blueht:(o,u)=>{teich(u);farnbusch(o,0,-1.5,6,'#3a7a4a','#6aaa6a',7)}},
  'Archaefructus':{wasser:true,jung:(o,u)=>{teich(u);o.E(-2,-2,2,1,'#3f7a2a');o.E(2,-2.5,1.6,.8,'#4f8a34')},
    blueht:(o,u)=>{teich(u);for(const [x,y,r] of [[-3,-2,3],[3,-2.5,2.6],[0,-1.2,2]]){o.E(x,y,r,r*.45,'#3f7a2a');o.E(x-.5,y-.2,r*.6,r*.25,'#5a9a3a')}
      o.D(-3,-3.5,1.2,'#f0e0c8');o.P(-3.4,-4,'#ffffff');o.P(-2.6,-3.2,'#f0c860')}},
  'Araukarie':{jung:(o,u)=>{schatten(u);araukarie(o,u,5)},blueht:(o,u)=>araukarie(o,u,14)},
  'Williamsonia':{jung:(o,u)=>busch(o,u,3,['#6a7a3a','#4a5a2a','#8a9a4a','#a8b860']),
    blueht:(o,u)=>{busch(o,u,5,['#6a7a3a','#4a5a2a','#8a9a4a','#a8b860']);for(const [x,y] of [[-4,-5],[3,-7],[-1,-9],[4.5,-4],[-2,-3]]){o.P(x,y,'#e8e0c0');o.P(x+.5,y-.5,'#d8b060')}}},
  'Glossopteris':{jung:(o,u)=>{schatten(u);halme(o,0,0,6,4,'#9aa050','#7a8040')},blueht:(o,u)=>{schatten(u);halme(o,-2,0,8,7,'#a8a858','#7a8040');halme(o,3,0,6,6,'#b8b060','#8a8a48')}},
  'Stromatolith':{wasser:true,jung:(o,u)=>{teich(u);halme(o,0,-1,4,4,'#6a5a2a','#4a4020')},
    blueht:(o,u)=>{teich(u);for(let i=0;i<5;i++){const x=-4+i*2;for(let y=-1;y>-10+(i%2)*2;y-=1)o.R(x+Math.sin(y*.8+i)*.8,y,1,1,i%2?'#7a6a2a':'#5a5020');o.D(x,-9+(i%2)*2,.7,'#a89a40')}}},
  'Weichselia':{jung:(o,u)=>{schatten(u);farnbusch(o,0,0,3,'#6a8a4a','#8aaa5a',5)},blueht:(o,u)=>{u.E(0,0,7,1.6,'rgba(120,90,40,.3)');farnbusch(o,0,0,6,'#6a8a4a','#9aba6a',8)}},
  'Osmunda':{licht:[0,-4,5,'255,140,70'],jung:(o,u)=>{schatten(u);farnbusch(o,0,0,3,'#8a3a2a','#c85a3a',5)},
    blueht:(o,u)=>{schatten(u);farnbusch(o,0,0,7,'#8a3a2a','#e0703a',8);for(const [x,y] of [[-3,-6],[2,-7],[0,-4]])o.P(x,y,'#ffd070')}},
  'Magnolie':{licht:[0,-6,4,'255,170,90'],jung:(o,u)=>{schatten(u);gruppe(o,3,(x,y)=>{o.L(x,y,x,y-3,'#7a7a6a',.5);o.R(x-.5,y-4,1,1,'#9a9a8a')})},
    blueht:(o,u)=>{schatten(u);gruppe(o,4,(x,y,i)=>{const h=5+(i%2);o.L(x,y,x,y-h,'#7a7a6a',.5);o.D(x,y-h-.5,1.1,'#b8b4ac');o.P(x,y-h-.5,'#f08030');o.P(x-.5,y-h-1,'#ffd070')})}}
};

export const URZEIT_PFLANZEN=Object.fromEntries(Object.entries(P).map(([name,p])=>[name,{mass:{b:32,h:30,fuss:4},lichter:p.licht?[p.licht]:undefined,stufen:[
  (o,u)=>p.wasser?(teich(u),keimStd(o,u)):keimStd(o,u),
  (o,u)=>p.jung(o,u),
  (o,u)=>p.blueht(o,u)
]}]));
