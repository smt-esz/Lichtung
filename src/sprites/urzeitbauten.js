/* Bauwerke der Urzeit (Paket 13): Statt Häusern wachsen Höhlen, Felsdächer, Nester, Steinbögen und Zeichen im Stein.
   Vier Stufen wie überall, aber ohne Gerüst: zuerst liegen Steine und Spuren, dann wächst der Fels zur Hälfte, dann ganz,
   fertig kommen Zeichen, Feuer und Licht dazu. Bauwerke am Wasser bringen ihr Wasser selbst mit. */
import {SCHATTEN,O,WASSER as Wa,STEIN as S} from './farben.js';
import {kuppel} from './fantasybauten.js';
import {kuppel as lichtkuppel,schattiere} from './neustil.js';
import {BAUWERKE} from './bauwerke.js';
import {BAUWERKE2} from './bauwerke2.js';

const BASALT={m:'#5a5254',d:'#3e383a',l:'#766c6e',ll:'#958a8a'};
const SANDSTEIN={m:'#b0805a',d:'#8a5e40',l:'#c89a70',ll:'#e0b88a'};
const KALK={m:'#a8a094',d:'#7e786e',l:'#c4bcb0',ll:'#ded8cc'};
const MOOSFELS={m:'#7a806a',d:'#585e4a',l:'#949a80',ll:'#b0b498'};
const OCKER='#c8602a',OCKERL='#e0904a',KOHLE='#2a2220';
const FEUER=[[0,-3,7,'255,170,90']];

const schatten=(u,b)=>u.E(1,0,b+3,3.5,SCHATTEN);
function schneide(o,y){const c=o.flaeche;c.clearRect(0,0,c.canvas.width,o.fy+Math.round(y*2*(o.k??1)))}
function steine(o,breite){for(let i=0;i<6;i++){const x=-breite+3+i*(breite*2-6)/5,y=-1-(i%2)*.6;o.E(x,y,1.8,1.1,S.d);o.E(x-.3,y-.4,1.3,.7,S.m);o.P(x-.6,y-.8,S.ll)}}
function spuren(o,breite){for(let i=0;i<4;i++){const x=-breite*.6+i*breite*.4,y=1+(i%2)*.8;o.L(x,y,x-.8,y-1,'#5a4a32',.4);o.L(x,y,x,y-1.2,'#5a4a32',.4);o.L(x,y,x+.8,y-1,'#5a4a32',.4)}}
/* Bauplan ohne Gerüst: koerper(o,u,stufe) zeichnet den fertigen Fels, zier(o,licht) das, was fertig dazukommt */
function urbau({breite,hoehe,mass={b:64,h:56,fuss:8},lichter,rauch,grund,koerper,zier}){
  return {breite,lichter,rauch,mass,stufen:[
    (o,u)=>{schatten(u,breite*.6);if(grund)grund(o,u);else{steine(o,breite);spuren(o,breite)}},
    (o,u)=>{schatten(u,breite);koerper(o,u,1);schneide(o,-Math.round(hoehe*.5));steine(o,breite*.7)},
    (o,u)=>{schatten(u,breite);schattiere(o,v=>koerper(v,u,2))},   // 28f: Licht von oben links
    (o,u)=>{schatten(u,breite);schattiere(o,v=>{koerper(v,u,3);zier?.(v,true)})}
  ]};
}
/* Fels als Hügel mit Kanten */
function fels(o,cx,y0,rx,ry,P){lichtkuppel(o,cx,y0,rx,ry,P.m,{rand:false});
  for(let i=0;i<9;i++){const x=cx-rx+2+((i*29)%Math.max(2,rx*2-4)),y=y0-2-((i*17)%Math.max(2,ry*.7));o.R(x,y,1.5,.5,P.d)}
  o.R(cx-rx*.3,y0-ry+.5,rx*.4,.5,P.ll)}
function feuer(o,x,y){o.R(x-2,y-.5,4,.5,'#4a3020');o.L(x-2,y,x+2,y-1,'#6a4a2a',.5);o.R(x-1,y-2,2,1.5,'#f08030');o.R(x-.5,y-3,1,1,'#ffd070');o.P(x,y-3.5,'#fff0c0')}
/* Felsbilder: Hand, Langhals, Sonne, Striche */
function felsbilder(o,x,y,f=OCKER,f2=OCKERL){
  o.D(x,y,1,f);for(let i=-2;i<=2;i++)o.L(x+i*.6,y-.5,x+i*.9,y-2.2+Math.abs(i)*.3,f,.4);
  const lx=x+5,ly=y+1;o.E(lx,ly,2,.9,f2);o.L(lx-1.5,ly,lx-3,ly-3,f2,.4);o.P(lx-3.3,ly-3.2,f2);o.L(lx+1.5,ly,lx+3.5,ly+.5,f2,.4);o.R(lx-1.2,ly+.5,.4,1,f2);o.R(lx+.8,ly+.5,.4,1,f2);
  o.D(x-4,y-3,1,'#e8c050');for(let a=0;a<6;a++)o.P(x-4+Math.cos(a)*1.8,y-3+Math.sin(a)*1.8,'#e8c050');
  for(let i=0;i<4;i++)o.R(x-5+i,y+2,.4,1.5,KOHLE);
}

/* ---------- Höhlen ---------- */
function hoehle({P=KALK,breite=16,hoehe=20,inneres,zier,lichter=FEUER,mass}){
  return urbau({breite,hoehe,mass,lichter,
    koerper(o,u,stufe){fels(o,0,0,breite+2,stufe===1?12:hoehe,P);
      o.R(-5,-11,10,11,'#1e1a18');kuppel(o,0,-11,5,3,'#1e1a18');o.R(-5.5,-11,.5,11,P.d);o.R(5,-11,.5,11,P.d);
      if(stufe===3)inneres?.(o)},
    zier});
}
const HOEHLE_AM_HANG=hoehle({P:SANDSTEIN,inneres:o=>feuer(o,0,-1),zier:o=>{felsbilder(o,-12,-10);o.L(9,-1,13,-6,'#6a4a2a',.6);o.R(12,-7,2,1.2,'#c8b890')}});
const HOEHLE_UNTER_WURZELN=hoehle({P:MOOSFELS,breite:15,inneres:o=>feuer(o,0,-1),
  zier:o=>{for(const [x,s] of [[-14,1],[-8,1],[8,-1],[14,-1]]){o.L(x,-16,x+s*3,-4,'#6a4a32',1);o.L(x+s*3,-4,x+s*4,0,'#6a4a32',.7)}
    for(let i=0;i<7;i++)o.D(-12+i*4,-19-(i%2)*2,2.5,i%2?'#3a6a2a':'#4a7a34')}});
const MOOSGROTTE=hoehle({P:MOOSFELS,breite:14,hoehe:16,lichter:[[0,-4,6,'160,240,170']],
  inneres:o=>{for(const [x,y] of [[-2,-3],[1,-5],[2.5,-2]])o.P(x,y,'#9affb0')},
  zier:o=>{for(let i=0;i<9;i++)o.E(-13+i*3.2,-13+Math.abs(i-4)*1.6,2,1,'#5a9a3a');o.L(-4,-11,-4,-6,'#5a9a3a',.4);o.L(3,-11,3,-7,'#5a9a3a',.4)}});
const SUMPFGROTTE=hoehle({P:MOOSFELS,breite:15,hoehe:16,lichter:[[0,-4,6,'200,240,160']],
  inneres:o=>{o.E(0,-.5,4,1,'#3a5a3a');o.P(-1,-1,'#c8f0a0')},
  zier:o=>{for(let i=0;i<6;i++)o.L(-15+i*1.2,0,-15.5+i*1.2,-6-(i%3),'#5a8a38',.4);for(let i=0;i<5;i++)o.L(12+i*1.2,0,12.5+i*1.2,-5-(i%2),'#5a8a38',.4)}});
const FELSENHOEHLE_SEE=(()=>{const h=hoehle({P:KALK,breite:15,inneres:o=>feuer(o,0,-1),zier:o=>{o.R(10,-2,6,1.5,'#7a5a3a');o.L(10,-2,16,-1,'#5a3a20',.4)}});
  return {...h,stufen:h.stufen.map(f=>(o,u,i)=>{u.E(14,-1,9,2.5,Wa.ufer);u.E(14,-1.2,8,2,Wa.m);u.R(9,-1.5,3,.5,Wa.l);f(o,u,i)})}})();
const KLIPPENHOEHLE=hoehle({P:SANDSTEIN,breite:17,hoehe:24,inneres:o=>feuer(o,0,-1),
  zier:o=>{for(const [x,y] of [[-12,-16],[10,-18],[-4,-22]]){o.L(x-1,y,x,y-1,'#f8f8f0',.4);o.L(x,y-1,x+1,y,'#f8f8f0',.4)}o.E(13,-1,3,1,'#e0d0b0')}});
const LAVAHOEHLE=hoehle({P:BASALT,breite:16,hoehe:20,lichter:[[0,-4,8,'255,130,60']],
  inneres:o=>{o.R(-4,-1.5,8,1.5,'#f07a2a');o.R(-3,-1,6,.5,'#ffd070')},
  zier:o=>{o.L(-14,-1,-7,-4,'#f07a2a',.8);o.L(-7,-4,-5,-1,'#f07a2a',.6);o.P(-10,-2.5,'#ffd070');for(const [x,y] of [[8,-14],[-9,-12]])o.P(x,y,'#f08030')}});
const HOEHLE_WASSERFALL=(()=>{const h=hoehle({P:MOOSFELS,breite:16,hoehe:24,lichter:[[0,-5,6,'170,220,255']],
  zier:o=>{for(let x=-4;x<4;x+=1){o.R(x,-24,1,22,x%2?'#a8d8f0':'#d8f0ff');o.P(x+.3,-20+((x*7+20)%9),'#ffffff')}o.E(0,-1.5,7,1.6,'#e8f6ff')}});
  return {...h,stufen:h.stufen.map(f=>(o,u,i)=>{u.E(0,-1,12,3,Wa.ufer);u.E(0,-1.2,11,2.4,Wa.m);u.R(-8,-1.5,3,.5,Wa.l);f(o,u,i)})}})();

/* ---------- Felsdach, Bögen, Tore ---------- */
const FELSDACH=urbau({breite:16,hoehe:18,lichter:FEUER,
  koerper(o,u,stufe){o.R(-14,-12,4,12,SANDSTEIN.d);o.R(-14,-12,1,12,SANDSTEIN.l);
    if(stufe>1){o.E(-2,-15,15,4,SANDSTEIN.m);o.E(-4,-16.5,11,2,SANDSTEIN.l);o.R(-16,-13,28,1,SANDSTEIN.d);o.R(-6,-19,6,.5,SANDSTEIN.ll)}
    if(stufe===3){feuer(o,0,-1);o.R(6,-2,5,1.5,'#8a6a40');o.E(8.5,-2.5,2.5,.6,'#b0905a')}},
  zier:o=>felsbilder(o,-12,-8)});
function bogen({P,breite=16,hoehe=22,innen=7,zier,wasser}){
  const g=urbau({breite,hoehe,lichter:[],
    koerper(o){o.R(-breite+2,-hoehe+4,breite-innen-2,hoehe-4,P.m);o.R(innen,-hoehe+4,breite-innen-2,hoehe-4,P.m);
      o.R(-breite+2,-hoehe+4,1.5,hoehe-4,P.l);o.R(breite-3.5,-hoehe+4,1.5,hoehe-4,P.d);
      kuppel(o,0,-hoehe+5,breite-2,6,P.m);kuppel(o,0,-hoehe+5,innen,4,'rgba(0,0,0,0)');
      o.R(-innen,-hoehe+4,innen*2,hoehe-4,'rgba(0,0,0,0)');
      for(let y=-hoehe+6;y<0;y+=3){o.R(-breite+2,y,breite-innen-2,.5,P.d);o.R(innen,y,breite-innen-2,.5,P.d)}
      o.R(-breite*.6,-hoehe-.5,breite*1.2,.5,P.ll)},
    zier});
  if(!wasser)return g;
  return {...g,stufen:g.stufen.map(f=>(o,u,i)=>{wasser(u);f(o,u,i)})};
}
/* Bogen mit Öffnung: die Öffnung wird nach dem Zeichnen ausgeschnitten */
function mitLoch(g,innen,hoehe){return {...g,stufen:g.stufen.map((f,k)=>k===0?f:(o,u,i)=>{f(o,u,i);const c=o.flaeche,s=2*(o.k??1);
  c.save();c.globalCompositeOperation='destination-out';c.beginPath();c.ellipse(o.fx,o.fy-(hoehe-5)*s,innen*s,5*s,0,Math.PI,0);c.rect(o.fx-innen*s,o.fy-(hoehe-5)*s,innen*2*s,(hoehe-5)*s);c.fill();c.restore()})}}
const STEINBOGEN=mitLoch(bogen({P:SANDSTEIN,zier:o=>{for(const x of [-12,11])o.D(x,-1,1.5,'#6a9a3a')}}),7,22);
const FELSENTOR_MEER=mitLoch(bogen({P:KALK,breite:17,hoehe:24,wasser:u=>{u.E(0,-1,16,3.2,Wa.m);u.E(0,-1.2,12,2,Wa.d);u.R(-12,-1.5,3,.5,Wa.l);u.R(8,-.5,3,.5,Wa.ll)},
  zier:o=>{for(const [x,y] of [[-13,-20],[12,-22]]){o.L(x-1,y,x,y-1,'#f8f8f0',.4);o.L(x,y-1,x+1,y,'#f8f8f0',.4)}}}),7,24);
/* Rippen eines Riesenskeletts als Bogen */
const KNOCHENBOGEN=urbau({breite:16,hoehe:24,lichter:[],
  koerper(o,u,stufe){for(let i=0;i<5;i++){const x=-10+i*5,h=14+Math.sin(i/4*Math.PI)*8;o.L(x,0,x+2,-h,'#ece4d0',1.2);o.L(x+2,-h,x+5,-h+3,'#ece4d0',1);o.L(x,0,x+2,-h,'#fbf6e8',.3)}
    o.L(-12,-18,13,-20,'#e0d6c0',1.2);o.D(-13,-17,2.4,'#ece4d0');o.P(-14,-17.5,O)},
  zier:o=>{for(let i=0;i<5;i++)o.D(-10+i*5,-1,1.2,'#5a8a3a')}});

/* ---------- Steinzeichen ---------- */
const STEINKREIS=urbau({breite:16,hoehe:14,lichter:[[0,-3,6,'255,190,110']],
  koerper(o,u,stufe){const h=stufe===1?7:12;for(const [x,y,s] of [[-13,-1,1],[-7,-4,.8],[0,-5,.75],[7,-4,.8],[13,-1,1],[-4,1,1.1],[5,1,1.1]]){
    o.R(x-1.5*s,y-h*s,3*s,h*s,KALK.m);o.R(x-1.5*s,y-h*s,1*s,h*s,KALK.l);o.R(x+.8*s,y-h*s,.7*s,h*s,KALK.d);o.R(x-1.5*s,y-h*s,3*s,.5,KALK.ll)}
    if(stufe===3)feuer(o,0,-1)},
  zier:o=>{for(const [x,y] of [[-13,-7],[13,-7]])o.D(x,y,.8,OCKER)}});
const STEINKREIS_WASSER={...STEINKREIS,stufen:STEINKREIS.stufen.map(f=>(o,u,i)=>{u.E(0,-2,10,3,Wa.ufer);u.E(0,-2.2,9,2.4,Wa.m);u.R(-6,-2.5,3,.5,Wa.l);f(o,u,i)})};
const WAND_FELSBILDER=urbau({breite:16,hoehe:18,lichter:[[0,-6,6,'255,190,110']],
  koerper(o,u,stufe){o.R(-15,-18,30,18,SANDSTEIN.m);o.R(-15,-18,30,1,SANDSTEIN.ll);o.R(-15,-1,30,1,SANDSTEIN.d);
    for(let i=0;i<5;i++)o.R(-15+i*7,-18,.5,18,SANDSTEIN.d);kuppel(o,-8,-18,6,2,SANDSTEIN.m);kuppel(o,7,-18,7,3,SANDSTEIN.m);
    if(stufe>=2)felsbilder(o,-9,-11);if(stufe===3){felsbilder(o,4,-8,'#8a3a2a','#b05a3a');feuer(o,10,1)}},
  zier:o=>{for(let i=0;i<4;i++)o.D(-12+i*2,-15,.6,i%2?'#ffffff':OCKERL)}});
const STEINMAL=urbau({breite:8,hoehe:22,lichter:[],
  koerper(o,u,stufe){o.R(-3.5,-22,7,22,KALK.m);o.R(-3.5,-22,2,22,KALK.l);o.R(2.5,-22,1,22,KALK.d);kuppel(o,0,-22,3.5,2,KALK.m);
    if(stufe===3)for(let y=-18;y<-4;y+=3.5){o.R(-1.5,y,3,.5,OCKER);o.P(0,y+1,OCKER)}},
  zier:o=>{o.D(0,-20,1,'#e8c050');o.D(-5,-1,1.4,'#6a9a3a');o.D(5,-1,1.2,'#5a8a3a')}});
const FELSNADEL=urbau({breite:9,hoehe:30,mass:{b:64,h:64,fuss:8},lichter:[],
  koerper(o,u,stufe){for(let y=-30;y<0;y+=.5){const t=(y+30)/30,w=1.5+t*5.5;o.R(-w,y,w*2,.5,BASALT.m);o.R(-w,y,w*.5,.5,BASALT.l);o.R(w*.6,y,w*.4,.5,BASALT.d)}
    if(stufe===3){for(const [x,y] of [[-1,-22],[1,-17],[-2,-11],[1.5,-6]]){o.R(x-1,y,2,.5,'#e8c050');o.R(x-.25,y-1,.5,2,'#e8c050')}}},
  zier:o=>{o.L(-2,-30,0,-33,'#c84a3a',.5);o.P(0,-33,'#f08060')}});
const FELSENTURM_FARN={...FELSNADEL,stufen:FELSNADEL.stufen.map((f,k)=>(o,u,i)=>{f(o,u,i);if(k>=2)for(let j=0;j<5;j++){const y=-6-j*5,x=(j%2?4:-4);o.L(x,y,x+(j%2?3:-3),y-2,'#5a9a3a',.6);o.L(x,y,x+(j%2?1:-1),y-3,'#6aaa44',.5)}})};
const OBSIDIANFELSEN=urbau({breite:13,hoehe:20,lichter:[[0,-8,6,'200,170,255']],
  koerper(o,u,stufe){for(const [x,w,h] of [[-9,4,12],[-4,5,20],[2,4,16],[7,4,10]]){o.R(x,-h,w,h,'#1e1a24');o.R(x,-h,1,h,'#4a4258');o.R(x+w-1,-h,.5,h,'#0e0c12');o.R(x,-h,w,.5,'#6a6280')}},
  zier:o=>{for(const [x,y] of [[-2,-17],[4,-13],[-8,-9]]){o.P(x,y,'#e0d8ff');o.P(x-.5,y,'#a898d8');o.P(x+.5,y,'#a898d8')}}});
const KNOCHENHUEGEL=urbau({breite:14,hoehe:12,lichter:[],
  koerper(o,u,stufe){fels(o,0,0,15,stufe===1?6:10,{m:'#a08a6a',d:'#7a6448',l:'#b8a080',ll:'#d0b898'});
    for(const [x,y,a] of [[-8,-6,.3],[-2,-9,-.4],[5,-7,.6],[9,-3,-.2]]){o.L(x-2,y+a*3,x+2,y-a*3,'#ece4d0',.8);o.D(x-2,y+a*3,.7,'#fbf6e8');o.D(x+2,y-a*3,.7,'#fbf6e8')}},
  zier:o=>{o.D(-5,-12,2.2,'#ece4d0');o.P(-6,-12.5,O);o.P(-4.5,-12.5,O);o.R(-6,-11,2,.5,'#c8c0a8')}});

/* ---------- Nester ---------- */
const NEST_GROSS=urbau({breite:14,hoehe:10,lichter:[],
  koerper(o,u,stufe){fels(o,0,0,14,stufe===1?4:7,{m:'#8a6a40',d:'#6a4e2c',l:'#a07a48',ll:'#b8945a'});
    for(let i=0;i<12;i++)o.R(-13+i*2.3,-6.5+(i%2)*.8,2,.5,'#a07a48');
    if(stufe>=2)for(const [x,f] of [[-5,'#e8dcc0'],[-1.5,'#f0e6d0'],[2,'#e0d4b0'],[5.5,'#ece2c8']]){o.E(x,-8,1.6,2.2,f);o.P(x-.5,-9.2,'#ffffff');o.P(x+.4,-7.5,'#9a8a6a')}},
  zier:o=>{o.L(-2,-10.5,-1.5,-9.5,'#a89a7a',.3);for(const [x,y] of [[-12,-3],[11,-2]])o.D(x,y,1.4,'#6a9a3a')}});
const NEST_UFER={...NEST_GROSS,stufen:NEST_GROSS.stufen.map(f=>(o,u,i)=>{u.E(12,-1,7,2,Wa.ufer);u.E(12,-1.2,6,1.5,Wa.m);f(o,u,i)})};
const PFAHLNEST=urbau({breite:12,hoehe:22,mass:{b:64,h:60,fuss:8},lichter:[],
  grund:(o,u)=>{u.E(0,-1,12,3,Wa.ufer);u.E(0,-1.2,11,2.4,'#4a6a4a');for(const x of [-6,0,6])o.R(x-.5,-3,1,3,'#6a4a32')},
  koerper(o,u,stufe){u.E(0,-1,12,3,Wa.ufer);u.E(0,-1.2,11,2.4,'#4a6a4a');for(const x of [-6,0,6]){o.R(x-.6,-16,1.2,16,'#6a4a32');o.R(x-.6,-16,.4,16,'#8a6a4a')}
    o.E(0,-17,9,3,'#8a6a40');o.E(0,-18,7,2,'#6a4e2c');for(let i=0;i<9;i++)o.R(-8+i*2,-19+(i%2)*.6,1.8,.5,'#a07a48');
    if(stufe>=2)for(const x of [-3,0,3]){o.E(x,-19.5,1.2,1.6,'#d8e0c8');o.P(x-.4,-20.4,'#ffffff')}},
  zier:o=>{for(let i=0;i<5;i++)o.L(-12+i,0,-12.5+i,-5-(i%2),'#5a8a38',.4)}});
const NISTFELSEN=urbau({breite:13,hoehe:22,lichter:[],
  koerper(o,u,stufe){fels(o,0,0,13,stufe===1?11:22,KALK);
    if(stufe>=2)for(const [x,y] of [[-6,-12],[4,-17],[7,-8]]){o.E(x,y,2.4,1,'#8a6a40');o.E(x,y-.8,1,1.2,'#e8dcc0')}},
  zier:o=>{o.L(-3,-24,-1,-26,'#c89a6a',.6);o.L(-1,-26,1,-24,'#c89a6a',.6);o.D(-1,-25,.8,'#c89a6a')}});
const AUSGUCK=urbau({breite:10,hoehe:30,mass:{b:64,h:64,fuss:8},lichter:[],
  koerper(o,u,stufe){for(let y=-26;y<0;y+=.5){const w=3+((y+26)/26)*5;o.R(-w,y,w*2,.5,SANDSTEIN.m);o.R(-w,y,w*.4,.5,SANDSTEIN.l)}
    o.R(-7,-27,14,1.5,SANDSTEIN.d);o.R(-7,-27,14,.5,SANDSTEIN.ll);
    if(stufe>=2){o.E(0,-28,5,1.5,'#8a6a40');o.E(-1,-29,1,1.2,'#e8dcc0');o.E(1.5,-29,1,1.2,'#e8dcc0')}},
  zier:o=>{const c='#c89a6a';o.E(3,-31,1.6,1.8,c);o.L(2,-30,-6,-36,'#b87a5a',1.2);o.L(4,-30,11,-35,'#b87a5a',1.2);o.D(2,-33.5,1.2,c);o.L(1,-33.5,-2,-33,c,.5);o.L(3,-34,5,-36,'#d84a3a',.5)}});

/* ---------- Am und im Wasser ---------- */
const STUMM={R(){},P(){},E(){},D(){},L(){}};
const VORLAGE={...BAUWERKE,...BAUWERKE2};
function mitWasser(vorlage,g){const v=VORLAGE[vorlage];return {...g,stufen:g.stufen.map((f,i)=>(o,u,info)=>{v.stufen[i](STUMM,u,info);f(o,u,info)})}}
const STEINBRUECKE=mitWasser('Holzbrücke',urbau({breite:18,hoehe:12,lichter:[],grund:(o)=>steine(o,14),
  koerper(o,u,stufe){for(const s of [-1,1]){o.R(s>0?8:-14,-8,6,8,KALK.m);o.R(s>0?8:-14,-8,1.5,8,KALK.l)}
    if(stufe>=2){o.R(-15,-10,30,3,KALK.m);o.R(-15,-10,30,.5,KALK.ll);o.R(-15,-7.5,30,.5,KALK.d);for(let x=-13;x<14;x+=4)o.R(x,-10,.5,3,KALK.d)}},
  zier:o=>{for(const x of [-12,10])o.D(x,-11,1,'#6a9a3a')}}));
const FURT=mitWasser('Steg am Fluss',urbau({breite:12,hoehe:4,lichter:[],grund:o=>steine(o,8),
  koerper(o){for(let i=0;i<6;i++){const x=-11+i*4.4,y=-1-(i%2);o.E(x,y,2,1.3,KALK.d);o.E(x-.3,y-.4,1.6,.9,KALK.m);o.P(x-.8,y-.9,KALK.ll)}},
  zier:o=>{o.R(-14,-1,2,.5,'#d8f0fb');o.R(13,-1.5,2,.5,'#d8f0fb')}}));
const STEINSTEG=mitWasser('Steg am Fluss',urbau({breite:10,hoehe:6,lichter:[],grund:o=>steine(o,8),
  koerper(o){for(let i=0;i<5;i++){const x=-8+i*4;o.R(x-2,-3,4,2.5,KALK.m);o.R(x-2,-3,4,.5,KALK.ll);o.R(x-2,-1,4,.5,KALK.d)}},
  zier:o=>{o.D(10,-3,1.2,'#e8dcc0')}}));
const STEINPFAD_SUMPF={...STEINSTEG,stufen:STEINSTEG.stufen.map(f=>(o,u,i)=>{u.E(0,-1,12,3,'#4a6a4a');f(o,u,i)})};
const TEERGRUBE=urbau({breite:14,hoehe:6,lichter:[],
  grund:(o,u)=>{u.E(0,-1,12,3,'#3a3028');u.E(0,-1.2,10,2.2,'#1e1c22');steine(o,13)},
  koerper(o,u,stufe){u.E(0,-1,12,3,'#3a3028');u.E(0,-1.2,10,2.2,'#1e1c22');u.P(-3,-1.8,'#6a6a7a');u.P(4,-1,'#5a5a6a');
    if(stufe>=2){for(const x of [-6,6]){o.R(x-.5,-4,1,4,'#6a4a32')}o.R(-8,-4.5,16,1.2,'#8a6a40');o.R(-8,-4.5,16,.4,'#a8885a')}},
  zier:o=>{o.D(-2,-1.5,.8,'#2a2830');o.P(-2.3,-1.9,'#8a8a9a')}});
const DAMPFQUELLE=urbau({breite:12,hoehe:8,lichter:[[0,-2,6,'200,230,255']],rauch:[0,-6],
  grund:(o,u)=>{u.E(0,-1.5,10,3,'#c8b898');steine(o,10)},
  koerper(o,u,stufe){u.E(0,-1.5,10,3,'#d8c8a0');u.E(0,-1.7,8,2.2,'#5aa8c8');u.E(-1,-2,5,1.2,'#8ad0e8');
    for(let i=0;i<8;i++){const a=i/8*6.28;o.E(Math.cos(a)*9,-1.5+Math.sin(a)*2.6,1.4,.9,i%2?'#e8d8b0':'#c8a878')}},
  zier:o=>{o.P(-2,-2.5,'#ffffff');o.P(1,-2,'#ffffff')}});
const VULKANKEGEL=urbau({breite:18,hoehe:26,mass:{b:64,h:64,fuss:8},lichter:[[0,-25,8,'255,120,50'],[4,-10,5,'255,140,60']],rauch:[0,-34],
  koerper(o,u,stufe){const h=stufe===1?13:26;for(let y=-h;y<0;y+=.5){const t=(y+h)/h,w=4+t*14;o.R(-w,y,w*2,.5,BASALT.m);o.R(-w,y,w*.35,.5,BASALT.l);o.R(w*.7,y,w*.3,.5,BASALT.d)}
    if(stufe>=2){o.R(-4,-26,8,1,'#3a3234');o.R(-3,-26.5,6,.5,'#f07a2a')}},
  zier:o=>{o.L(0,-25,3,-16,'#f07a2a',.8);o.L(3,-16,5,-8,'#f07a2a',.7);o.L(5,-8,7,-1,'#e05a2a',.6);o.P(2,-20,'#ffd070');o.P(4,-12,'#ffd070');o.R(-2,-26.5,4,.5,'#ffd070')}});
const MUSCHELBANK=urbau({breite:13,hoehe:6,lichter:[],
  grund:(o,u)=>{u.E(0,-1,12,3,Wa.m);steine(o,10)},
  koerper(o,u,stufe){u.E(0,-1,13,3.2,Wa.m);u.E(0,-1.2,10,2,Wa.d);fels(o,0,0,11,stufe===1?2.5:4.5,KALK);
    if(stufe>=2)for(const [x,y,f] of [[-6,-3,'#e8b8a8'],[-1,-4,'#f0d8c8'],[4,-3.5,'#d89a88'],[7,-2,'#e8c8b8']]){o.E(x,y,1.6,1,f);for(let k=-1;k<=1;k++)o.L(x,y+.6,x+k*1.2,y-.8,'#b87a6a',.2)}},
  zier:o=>{o.R(-13,-.5,3,.5,'#ffffff');o.D(8.5,-4.5,.6,'#fbf4f0')}});

export const URZEIT_BAUWERKE={
  'Felsdach':FELSDACH,'Höhle am Hang':HOEHLE_AM_HANG,'Steinkreis der Urzeit':STEINKREIS,'Wand mit Felsbildern':WAND_FELSBILDER,
  'Großes Nest':NEST_GROSS,'Steinbogen':STEINBOGEN,'Höhle unter Wurzeln':HOEHLE_UNTER_WURZELN,'Felsenturm im Farn':FELSENTURM_FARN,
  'Riesenknochen-Bogen':KNOCHENBOGEN,'Moosgrotte':MOOSGROTTE,'Pfahlnest im Sumpf':PFAHLNEST,'Sumpfgrotte':SUMPFGROTTE,
  'Steinpfad im Sumpf':STEINPFAD_SUMPF,'Dampfquelle':DAMPFQUELLE,'Teergrube mit Steg':TEERGRUBE,'Knochenhügel':KNOCHENHUEGEL,
  'Steinmal':STEINMAL,'Steinbrücke':STEINBRUECKE,'Höhle hinter dem Wasserfall':HOEHLE_WASSERFALL,'Furt aus Steinen':FURT,
  'Nest am Ufer':NEST_UFER,'Steinsteg':STEINSTEG,'Felsenhöhle am See':FELSENHOEHLE_SEE,'Nistfelsen':NISTFELSEN,
  'Steinkreis am Wasser':STEINKREIS_WASSER,'Felsnadel mit Zeichen':FELSNADEL,'Ausguck der Flugsaurier':AUSGUCK,
  'Klippenhöhle':KLIPPENHOEHLE,'Felsentor am Meer':FELSENTOR_MEER,'Muschelbank':MUSCHELBANK,'Vulkankegel':VULKANKEGEL,
  'Lavahöhle':LAVAHOEHLE,'Obsidianfelsen':OBSIDIANFELSEN
};
