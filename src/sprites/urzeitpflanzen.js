/* Pflanzen der Urzeit (Paket 13, seit Paket 18 mit echten Namen und Merkmalen): Baumfarne, Schachtelhalme, Palmfarne, Ginkgo, Araukarie,
   Schuppenbaum, Urweltmammutbaum, frühe Landpflanzen und frühe Blütenpflanzen. Drei Stufen wie in pflanzen.js: Keim, jung, blüht (hier: ausgewachsen). */
import {WASSER as Wa,SCHATTEN,O} from './farben.js';
import {gruppe,baum,busch,halme,keim as keimStd,teich,schatten} from './pflanzen.js';
import {schattiere} from './neustil.js';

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
  /* Tempskya: Baumfarn der Kreide mit einem Scheinstamm aus verflochtenen Wurzeln, die Wedel sitzen oben und an der Seite */
  'Tempskya':{jung:(o,u)=>{schatten(u);farnbusch(o,0,0,5,F[1],F[2],6)},blueht:(o,u)=>{u.E(1,0,6,1.8,SCHATTEN);
    o.E(0,-1,2.6,1.4,'#5a4030');o.R(-2,-12,4,11,'#5a4030');for(let y=-11;y<-1;y+=1.4){o.L(-2,y,-.4,y+1.2,'#7a5a3e',.3);o.L(.4,y,2,y+1.2,'#3e2a1e',.3)}
    o.R(-2,-12,.7,11,'#7a5a3e');for(let y=-10;y<-3;y+=2.5){wedel(o,-1.6,y,-1.4,4,F[1],F[2]);wedel(o,1.6,y-1,1.4,4,F[1],F[2])}
    for(let i=0;i<7;i++){const a=-1.5+i*.5;wedel(o,0,-12,a,6,F[1],F[2])}}},
  /* Cooksonia: eine der ersten Landpflanzen, nur wenige Zentimeter hoch. Gabelige Stängel ohne Blätter, oben runde Sporenkapseln */
  'Cooksonia':{jung:(o,u)=>{schatten(u,3);for(const x of [-1,1])o.L(x*.4,0,x,-2.5,'#5a7a34',.4)},
    blueht:(o,u)=>{schatten(u,5);gruppe(o,4,(x,y,i)=>{const h=3+(i%2);o.L(x,y,x,y-h,'#5a7a34',.4);o.L(x,y-h,x-1,y-h-1.5,'#6a8a3a',.3);o.L(x,y-h,x+1,y-h-1.5,'#6a8a3a',.3);
      o.D(x-1,y-h-1.8,.5,'#9a7a3a');o.D(x+1,y-h-1.8,.5,'#8a6a2e')})}},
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
  /* Calamites: Riesenschachtelhalm aus dem Karbon, bis über zehn Meter, gegliederter Stamm mit Quirlen aus schmalen Blättern */
  'Calamites':{wasser:true,jung:(o,u)=>{teich(u);schachtelhalm(o,0,-1,4,'#4a7a3a','#2e4a22')},blueht:(o,u)=>{teich(u);
    for(const [x,h] of [[-1.5,15],[2,11]]){o.R(x-.8,-1-h,1.6,h,'#5a7a3e');o.R(x-.8,-1-h,.5,h,'#7a9a52');
      for(let y=-1-h+1.5;y<-2;y+=2.2){o.R(x-1,y,2,.5,'#2e4a22');for(const sx of [-1,1])o.L(x,y,x+sx*2.4,y-1.4,'#4a7a3a',.3)}}}},
  /* Archaefructus: eine der frühesten Blütenpflanzen, lebte im Wasser. Dünne Stängel, fein geteilte Blätter, kleine Fruchtstände */
  'Archaefructus':{wasser:true,jung:(o,u)=>{teich(u);o.L(0,-1,-.5,-4,'#4f8a34',.3);o.L(0,-1,1,-3.5,'#4f8a34',.3)},
    blueht:(o,u)=>{teich(u);for(const [x,h,s] of [[-2,7,-1],[0,9,1],[2.5,6,1]]){o.L(x,-1,x+s*.8,-1-h,'#4f8a34',.4);
      for(let k=2;k<h;k+=1.6){const yy=-1-k,xx=x+s*.8*k/h;o.L(xx,yy,xx-1.4,yy-.6,'#6aa03e',.3);o.L(xx,yy,xx+1.4,yy-.6,'#6aa03e',.3)}
      o.E(x+s*.8,-1-h-.6,.5,.9,'#a8a050')}}},
  'Araukarie':{jung:(o,u)=>{schatten(u);araukarie(o,u,5)},blueht:(o,u)=>araukarie(o,u,14)},
  /* Williamsonia: Samenpflanze aus Jura und Kreide, sieht aus wie ein Palmfarn mit dickem Stamm, oben große, blütenähnliche Zapfen */
  'Williamsonia':{jung:(o,u)=>{schatten(u);farnbusch(o,0,0,4,'#4a6a2a','#6a8a3a',6)},
    blueht:(o,u)=>{palmfarn(o,u,6,6);for(const [x,y] of [[-2.5,-8],[2.5,-8.5]]){o.D(x,y,1.3,'#8a6a3a');o.D(x,y-.3,.9,'#c8a060');o.P(x-.3,y-.6,'#e8d090')}}},
  /* Glossopteris: Samenfarn aus dem Perm, ein Strauch oder Baum mit zungenförmigen Blättern */
  'Glossopteris':{jung:(o,u)=>{schatten(u);for(const [x,a] of [[-1,-.5],[1,.5],[0,0]])o.E(x+Math.sin(a)*1.6,-2.4,.7,1.6,'#5a7a34')},
    blueht:(o,u)=>{u.E(1,0,6,1.8,SCHATTEN);o.R(-.6,-6,1.2,6,'#5a4030');for(let i=0;i<14;i++){const a=i*2.4,r=1+((i*7)%5)*.7,x=Math.cos(a)*r*1.3,y=-8+Math.sin(a)*r*.9;
      o.E(x,y,.7,1.6,i%3?'#4a6a2e':'#3a5a24');o.P(x-.2,y-.8,'#7a9a4a')}}},
  /* Stromatolith: gewachsen aus Matten von Bakterien, Schicht für Schicht. Kuppeln im flachen Wasser, die ältesten sind über drei Milliarden Jahre alt */
  'Stromatolith':{wasser:true,jung:(o,u)=>{teich(u);o.E(0,-1.6,2,1.2,'#8a7a5a');o.R(-1.6,-2,3.2,.4,'#6a5a40')},
    blueht:(o,u)=>{teich(u);for(const [x,r,h] of [[-4,2.2,3],[0,3,4.4],[4,2,2.6]]){o.E(x,-1.4,r,h,'#6a5a40');o.E(x-.2,-1.8,r*.9,h*.9,'#8a7a5a');
      for(let k=0;k<3;k++)o.L(x-r*.8,-1.6-k*h*.28,x+r*.8,-1.6-k*h*.28,'#6a5a40',.3);o.E(x-r*.3,-1.4-h*.7,r*.4,h*.15,'#a89a7a')}}},
  'Weichselia':{jung:(o,u)=>{schatten(u);farnbusch(o,0,0,3,'#6a8a4a','#8aaa5a',5)},blueht:(o,u)=>{u.E(0,0,7,1.6,'rgba(120,90,40,.3)');farnbusch(o,0,0,6,'#6a8a4a','#9aba6a',8)}},
  /* Osmunda, der Königsfarn: seine Familie gibt es seit dem Perm, fast unverändert. Grüne Wedel, in der Mitte braune Sporenwedel */
  'Osmunda':{jung:(o,u)=>{schatten(u);farnbusch(o,0,0,3,'#4a7a2a','#6a9a3a',5)},
    blueht:(o,u)=>{schatten(u);farnbusch(o,0,0,7,'#3a6a24','#5a9a34',8);for(const x of [-.8,.8]){o.L(x*.4,0,x,-8,'#7a5a2a',.5);for(let y=-7.5;y<-5;y+=.8)o.P(x,y,'#a8742e')}}},
  /* Magnolie: eine der ältesten Blütenpflanzen, die es noch gibt. Große weiße bis rosa Blüten, ledrige Blätter */
  'Magnolie':{jung:(o,u)=>busch(o,u,3,['#3a5a2a','#2a4a20','#4a6a34','#6a8a4a']),
    blueht:(o,u)=>{baum(o,u,{h:6,r:5,stamm:'#6a5a4a',stammL:'#8a7a64',krone:['#3a5a2a','#2a4a20','#4a6a34','#6a8a4a']});
      for(const [x,y] of [[-3,-11],[2,-12.5],[-.5,-9],[3.5,-9.5],[-4,-8]]){o.E(x,y,1.1,.8,'#f0e6e0');o.P(x,y-.4,'#ffffff');o.P(x+.4,y+.2,'#d89aa8')}}}
};

/* Seit Paket 21: größer gezeichnet, damit die Pflanzen neben den Sauropoden nicht winzig wirken. Bäume am meisten, Kräuter und Moose etwas.
   Nur der Maßstab ändert sich (pinsel mit k), die Formen sind dieselben. */
const BAEUME=new Set(['Baumfarn','Tempskya','Ginkgo','Lepidodendron','Metasequoia','Calamites','Araukarie','Glossopteris','Williamsonia','Magnolie']);
const massVon=n=>BAEUME.has(n)?{b:72,h:68,fuss:8,k:2.2}:{b:46,h:44,fuss:6,k:1.4};
export const URZEIT_PFLANZEN=Object.fromEntries(Object.entries(P).map(([name,p])=>[name,{mass:massVon(name),lichter:p.licht?[p.licht]:undefined,stufen:[
  (o,u)=>p.wasser?(teich(u),keimStd(o,u)):keimStd(o,u),
  (o,u)=>schattiere(o,v=>p.jung(v,u)),   // 28f: Licht von oben links
  (o,u)=>schattiere(o,v=>p.blueht(v,u))
]}]));
