/* Tiere (Paket 5), in vier Stufen: Spuren, Unterschlupf, scheu (halb versteckt), bleibt.
   Jedes Tier: fig(o, bild, winter) zeichnet das Tier selbst (bild 0 oder 1 für eine leise Bewegung),
   spur: Art der Spuren, heim: Art des Unterschlupfs, wasser: steht auf einem kleinen Wasserfleck.
   Tiere schauen nach links, Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln. */
import {HOLZ as H,STEIN as S,WASSER as Wa,SCHATTEN,LAUB,O,SCHNEE,SCHNEED} from './farben.js';

/* ---------- Spuren ---------- */
function spuren(u,typ,info){
  const f=info.gebietArt==='berge'?'#6f8ea8':info.gebietArt==='kueste'?'#8a6a3a':'#3a2a16';
  const k=info.gebietArt==='berge'?'#a8bfd0':info.gebietArt==='kueste'?'#b09060':'#5a4424';
  for(let i=0;i<8;i++){const x=-11+i*3,y=-.5-i*1.1+(i%2?1.6:-.6);
    if(typ==='huf'){u.R(x,y-1.5,1,2,f);u.R(x+1.5,y-1.5,1,2,f);u.P(x,y-1.5,k);u.P(x+1.5,y-1.5,k)}
    else if(typ==='vogel'){u.L(x,y,x,y-2,f,.5);u.L(x,y-.5,x-1.2,y-2,f,.5);u.L(x,y-.5,x+1.2,y-2,f,.5)}
    else if(typ==='schleif'){u.R(x,y-.5,3,1,f);u.R(x,y-1,3,.5,k);if(i%2){u.R(x+.5,y+1,1,1,f);u.R(x+2,y-2.5,1,1,f)}}
    else if(typ==='gross'){u.E(x,y-.5,1.6,1.1,f);u.R(x-1.5,y-2.5,1,1,f);u.R(x-.3,y-3,1,1,f);u.R(x+.9,y-2.5,1,1,f)}
    else{u.E(x,y-.5,1,.8,f);u.P(x-1,y-1.8,f);u.P(x,y-2.2,f);u.P(x+1,y-1.8,f);u.P(x,y-.8,k)}}
}

/* ---------- Unterschlupf ---------- */
const HEIM={
  bau(o,u,w){u.E(0,0,7,2,SCHATTEN);o.E(0,-2,6,3,w?SCHNEED:'#7a6040');o.E(0,-2.6,5,2.2,w?SCHNEE:'#8f7450');o.E(-.5,-1.8,2.4,1.5,'#2a2018');if(!w){o.R(4,-4,.5,2,LAUB[1]);o.R(-5,-3,.5,2,LAUB[0])}},
  laub(o,u){u.E(0,0,6,1.5,SCHATTEN);const c=['#c4672c','#a0462a','#dc9b38','#7a5030'];for(let i=0;i<26;i++){const a=i*2.4,r=(i%7)/7*4.5;o.R(Math.cos(a)*r,-2+Math.sin(a)*r*.5-((4.5-r)/4.5)*1.5,1.5,1,c[i%4])}o.E(-1.5,-1.4,1.3,.9,'#2a2018')},
  nest(o,u,w){u.E(0,0,5,1.5,SCHATTEN);o.E(0,-1.5,4.5,2,w?'#b8c8d4':'#8a6a40');o.E(0,-1.9,3.2,1.3,'#5a4028');o.E(-1,-2.1,.9,.7,'#f0ead8');o.E(.8,-2,.9,.7,'#e8f0f0');o.P(-1.2,-2.4,'#ffffff');
    for(let i=0;i<6;i++)o.R(-4+i*1.5,-2.8+(i%2)*.5,1.2,.5,'#a07a48')},
  hoehle(o,u,w){u.E(0,0,6,1.5,SCHATTEN);o.R(-3,-9,6,9,'#6e4a2e');o.R(-3,-9,1,9,'#8e6440');o.R(2,-9,1,9,'#4e3420');o.E(0,-9,3,1,'#a07850');o.E(0,-9,2,.6,'#c8a070');o.E(0,-5,1.2,1.6,'#2a1a10');
    o.R(-4.5,-1,2,1,'#6e4a2e');o.R(2.5,-1,2,1,'#4e3420');if(w)o.E(0,-9.5,3.2,1,SCHNEE)},
  damm(o,u){u.E(1,-1,8,2.5,Wa.m);u.R(-4,-2,5,.5,Wa.l);const c=['#7a5030','#5a3a20','#9a6a40'];for(let i=0;i<14;i++){const x=-6+(i*5)%12,y=-1-((i*3)%5);o.L(x,y,x+3+(i%3),y-1.5+(i%2)*3,c[i%3],.7)}},
  lager(o,u,w){u.E(0,-1,6,2,w?'#c6d3de':'#8aa050');u.E(0,-1,4.5,1.3,w?'#d6e0e8':'#9db45c');o.D(5,-3,3,w?SCHNEE:LAUB[1]);o.D(4,-4,2.2,w?'#e8eef2':LAUB[0]);o.P(3.5,-5,w?'#ffffff':LAUB[3])},
  stall(o,u){u.E(0,0,7,1.5,SCHATTEN);o.R(-5,-7,10,7,H.plank2);for(let x=-4;x<5;x+=2)o.R(x,-7,.5,7,H.plankD);o.R(-6,-9,12,2.5,'#9a4632');o.R(-6,-9,12,.5,'#b85c40');o.R(-1.5,-4,3,4,'#3a2a20');o.L(1.5,0,5,2,H.plank,.7)},
  teich(o,u){u.E(0,-1.5,6.5,3,Wa.ufer);u.E(0,-1.8,5.8,2.5,Wa.m);u.R(-3,-2.5,2,.5,Wa.l);o.E(-2,-1.5,1.8,1,'#3f7a2a');o.E(2,-2.2,1.6,.9,'#4f8a34');o.P(2,-2.6,'#f2b0c8');
    for(let i=0;i<3;i++)o.L(5+i,-1,5.3+i,-6-i,'#5d8a38',.5)},
  fels(o,u,w){u.E(0,0,7,1.8,SCHATTEN);o.E(-1,-2.5,5,3,S.d);o.E(-1.5,-3,4.2,2.4,S.m);o.E(-2.5,-4,2,1,S.l);o.E(4,-1.5,2.5,1.6,S.m);if(w)o.E(-1.5,-5,3.5,.9,SCHNEE)},
  muschel(o,u){u.E(0,-1,5,2,'#d3bd84');o.E(0,-1.5,4,1.6,'#e2cf9a');o.E(-1,-2,1.5,1,'#f2d8c8');o.R(-2,-2,2,.4,'#d8908a');o.E(2,-1.5,.8,.6,'#f4f0ea')},
  scholle(o,u){u.E(0,-1.5,8,3,Wa.d);u.E(0,-1.5,7,2.5,Wa.m);o.E(0,-2.5,5,2,'#dbeaf2');o.E(0,-3,4.2,1.5,'#f4f8fb');o.R(-4.5,-2,9,.5,'#9fc0d2')},
  gross(o,u,w){u.E(0,0,9,2,SCHATTEN);o.E(0,-5,8,5,S.d);o.E(-.5,-5.5,7,4.4,S.m);o.E(-2,-8,3,1.5,S.l);o.E(0,-3,3,3,'#1a1614');if(w){o.E(0,-9.5,6,1.6,SCHNEE);o.E(4,-7,2.5,1,SCHNEE)}},
  storchnest(o,u){u.E(0,0,3,1,SCHATTEN);o.R(-.75,-16,1.5,16,H.post);o.R(-.75,-16,.5,16,H.postL);o.E(0,-16.5,4.5,1.8,'#8a6a40');o.E(0,-17,3.2,1,'#5a4028');for(let i=0;i<5;i++)o.R(-4+i*2,-17.5+(i%2)*.5,1.5,.5,'#a07a48')}
};

/* ---------- Die Tiere selbst ---------- */
const P4=(o,xs,y,h,f)=>xs.forEach(x=>o.R(x,y,1,h,f));
function reh(o,b,c){
  P4(o,[-5,3],-6,6,c.dark);P4(o,[-6.5,5],-6,6,c.base);
  o.R(-7,-11,14,5,c.base);o.R(-6,-11,12,1,c.light);o.R(-6,-7,11,1,c.belly);o.R(6.5,-10.5,1.5,2.5,'#f2ece2');o.P(-2,-9.5,c.light);o.P(2,-9,c.light);
  if(b){o.R(-9,-10,3,3,c.base);o.R(-12,-7,4,3,c.base);o.R(-9.5,-9,1.5,1.5,c.dark);o.P(-12,-5.5,O)}
  else{o.R(-8.5,-15,3,5,c.base);o.R(-12,-17,5,3.5,c.base);o.R(-13,-16,1,2,c.base);o.P(-13,-15,O);o.P(-10.5,-16.5,O);o.R(-8.5,-19.5,1.5,2.5,c.dark);o.R(-7,-19,1.5,2,c.dark)}
  if(c.horn){const y=b?-9:-19;o.L(-8,y,-5.5,y-3,c.horn,.7);o.L(-7,y,-4.5,y-2.5,c.horn,.7)}
  if(c.bart&&!b)o.R(-11.5,-13.5,1,1.5,c.dark);
}
function hase(o,b,c){
  const y=b?-1:0;
  o.E(1,-3+y,4,2.8,c.base);o.E(1.5,-2+y,2.5,1.2,c.belly);o.D(5,-4+y,1.2,'#f7f4ec');
  o.D(-3,-5.5+y,2.2,c.base);o.P(-4,-6+y,O);o.P(-5,-5+y,'#d08a80');
  if(b){o.R(-2,-8.5+y,4,1,c.base);o.R(-1.5,-8.5+y,3,.5,c.ohr)}else{o.R(-3.5,-11+y,1,4,c.base);o.R(-2,-11+y,1,4,c.base);o.P(-3.5,-10,c.ohr);o.P(-2,-10,c.ohr)}
  o.R(-1,-1+y,1.5,1,c.base);o.R(2.5,-.5,2,.5,c.base);
}
function vogelKlein(o,x,b,c){
  o.E(x+1,-3,2.6,1.8,c.base);o.R(x+1,-4,2.5,1.5,c.fluegel);o.R(x+3.5,-3.5,1.2,1,c.fluegel);
  const kopf=b?-3:-4.8;o.D(x-1.5,kopf,1.3,c.kopf??c.base);o.P(x-2,kopf-.5,O);o.R(x-3.6,kopf,1.2,.6,c.schnabel);
  o.R(x,-1.2,.5,1.2,c.bein);o.R(x+1.5,-1.2,.5,1.2,c.bein);
}
function stelzvogel(o,b,c){
  o.R(-.5,-7,.5,7,c.bein);o.R(1,-7,.5,7,c.bein);o.E(1.5,-10,3.5,2.3,c.base);o.R(2,-11,3.5,2,c.fluegel);
  if(b){o.R(-2,-11,1.5,2,c.hals);o.R(-4,-10.5,2.5,1.5,c.hals);o.R(-7,-10,3,.7,c.schnabel);o.P(-3,-10.5,O)}
  else{o.R(-2,-15,1.5,5,c.hals);o.R(-3,-16,2.5,1.5,c.hals);o.R(-6,-15.5,3,.7,c.schnabel);o.P(-2.5,-15.5,O);if(c.schopf)o.R(-1,-16.5,2.5,.5,c.schopf)}
}
function eule(o,b,c){
  o.R(-3,-2,6,2,'#6a4a30');o.R(-3,-2,6,.5,'#8a6a48');
  o.E(0,-6,3.4,4.5,c.base);o.E(0,-5,2.4,3,c.belly);for(let i=0;i<4;i++)o.P(-1+(i%2)*2,-6+i,c.fleck);
  o.D(0,-10,2.8,c.base);o.R(-3,-13,1,1.5,c.base);o.R(2,-13,1,1.5,c.base);
  if(b){o.R(-2,-10,1.6,.5,O);o.R(.4,-10,1.6,.5,O)}else{o.D(-1.1,-10,1,'#f2d488');o.D(1.1,-10,1,'#f2d488');o.P(-1,-10,O);o.P(1,-10,O)}
  o.P(0,-9,'#e0a030');
}
const TIERE={
  'Reh':{spur:'huf',heim:'lager',fig:(o,b)=>reh(o,b,{base:'#b56a38',dark:'#8a4c28',light:'#cf8a52',belly:'#e3bb90'})},
  'Ziege':{spur:'huf',heim:'stall',fig:(o,b)=>reh(o,b,{base:'#d8d0c0',dark:'#8a7a6a',light:'#ece6da',belly:'#f0ece0',horn:'#6a5a4a',bart:true})},
  'Steinbock':{spur:'huf',heim:'fels',fig:(o,b)=>reh(o,b,{base:'#8a7660',dark:'#4a3a2c',light:'#a08a70',belly:'#c0ae96',horn:'#5a4a38',bart:true})},
  'Fuchs':{spur:'pfote',heim:'bau',fig:(o,b)=>{const F='#d0702a',W='#f4ecd0',D='#3a2a20';
    P4(o,[-4,-2,2,4],-3,3,D);o.R(-5,-7,10,4,F);o.R(-4,-4,8,1,W);
    if(b){o.R(5,-10,2.5,4,F);o.R(5,-11.5,2.5,1.5,W)}else{o.R(5,-7,5,2.5,F);o.R(9,-7,2,2.5,W)}
    o.R(-9,-9,5,4,F);o.R(-11,-7.5,2,2,W);o.P(-11,-7.5,O);o.P(-7.5,-8,O);o.R(-8.5,-11,1.5,2,'#8a3a1a');o.R(-6,-11,1.5,2,'#8a3a1a')}},
  'Igel':{spur:'pfote',heim:'laub',fig:(o,b)=>{o.E(.5,-3,5,3,'#6a5040');for(let i=0;i<14;i++)o.P(-3+(i*7)%8,-5+(i*3)%4,i%3?'#4a3428':'#b09070');
    o.R(b?-6.5:-6,-3,2.5,2,'#c8a080');o.P(b?-7:-6.5,-2.5,O);o.P(-5,-3.5,O);o.R(-3,-.5,1,.5,'#5a4030');o.R(3,-.5,1,.5,'#5a4030')}},
  'Hase':{spur:'pfote',heim:'bau',fig:(o,b)=>hase(o,b,{base:'#a89070',belly:'#d8c8b0',ohr:'#d08a80'})},
  'Feldhase':{spur:'pfote',heim:'bau',fig:(o,b)=>hase(o,b,{base:'#a08060',belly:'#e8dcc8',ohr:'#c08070'})},
  'Schneehase':{spur:'pfote',heim:'bau',fig:(o,b)=>hase(o,b,{base:'#f7f9fb',belly:'#e0e8ee',ohr:'#2a2c34'})},
  'Ente':{spur:'vogel',heim:'nest',wasser:true,fig:(o,b)=>{o.E(1,-3,4.5,2.5,'#a8987c');o.E(2,-3.5,3,1.5,'#7a6a50');o.R(5,-5,1.5,1.5,'#3a3430');o.R(3,-4,1,.5,'#4a6ad8');
    const k=b?-3.5:-6.5;o.D(-3,k,2,'#3a7a4a');o.R(-6,k,2,1,'#e0b030');o.P(-3.5,k-.5,O);if(!b)o.R(-4,-4.5,2.5,.5,'#f0f0f0')}},
  'Schwan':{spur:'vogel',heim:'nest',wasser:true,fig:(o,b)=>{o.E(1.5,-3,5.5,2.5,'#f7f9fb');o.E(3,-4,3.5,1.5,'#e6ecf0');o.R(6,-5.5,1.5,1.5,'#f7f9fb');
    if(b){o.R(-3,-6,1.5,3,'#f7f9fb');o.R(-5,-6,2,1.5,'#f7f9fb');o.R(-6.5,-5.5,1.5,1,'#e07a2a')}
    else{o.R(-3,-10,1.5,7,'#f7f9fb');o.R(-5,-11,2.5,1.5,'#f7f9fb');o.R(-6.5,-10.5,1.5,1,'#e07a2a');o.P(-4,-10.5,O)}}},
  'Eule':{spur:'vogel',heim:'hoehle',fig:(o,b)=>eule(o,b,{base:'#8a6a4a',belly:'#c8a878',fleck:'#6a4a30'})},
  'Schneeeule':{spur:'vogel',heim:'hoehle',fig:(o,b)=>eule(o,b,{base:'#f7f9fb',belly:'#ffffff',fleck:'#3a3430'})},
  'Biber':{spur:'pfote',heim:'damm',fig:(o,b)=>{o.E(6,-1.5,3,1.2,'#4a3020');o.R(4.5,-2,3,.4,'#3a2414');o.E(0,-3,5,3,'#7a5030');o.E(.5,-4,3.5,1.5,'#8a6040');
    o.E(-5,b?-2.5:-3.5,2.5,2,'#7a5030');o.R(-7.5,b?-1.5:-2.5,1,1,'#f0e8d8');o.P(-5.5,b?-3.5:-4.5,O);o.R(-2,-.5,1.5,.5,'#4a3020')}},
  'Fischotter':{spur:'pfote',heim:'damm',fig:(o,b)=>{o.L(4,-2.5,10,-1,'#5a3a22',1);o.R(-5,-4,10,3,'#6a4a30');o.R(-4,-2,8,1,'#8a6a48');
    if(b){o.R(-7,-8,2.5,5,'#6a4a30');o.D(-6,-9,1.8,'#6a4a30');o.R(-7.5,-9,2,1.2,'#c0a080');o.P(-6.5,-9.5,O)}
    else{o.D(-6.5,-4,2,'#6a4a30');o.R(-8.5,-3.5,2,1.2,'#c0a080');o.P(-7,-4.5,O)}P4(o,[-4,3],-1,1,'#4a3020')}},
  'Eisvogel':{spur:'vogel',heim:'hoehle',fig:(o,b)=>{o.R(-.5,-5,1.5,5,H.postD);o.R(-.5,-5,1.5,.5,H.postL);o.E(.5,-7,2.5,1.5,'#2a8ad0');o.R(-.5,-6.5,2.5,1,'#e07a2a');o.R(2.5,-8,1.5,.5,'#1a6aa0');
    o.D(-1.5,-8.3,1.3,'#2a8ad0');o.P(-2,-8.6,O);o.R(b?-4:-4.5,b?-7.5:-8.3,2,.5,O)}},
  'Frosch':{spur:'schleif',heim:'teich',fig:(o,b)=>{o.R(-3,-1,1.5,1,'#4a8a34');o.R(1.5,-1,1.5,1,'#4a8a34');o.E(0,-2,2.6,2,'#5aa040');o.E(0,-1.5,1.8,1,b?'#d8e8a0':'#8cc05a');
    o.D(-1.3,-3.8,.8,'#5aa040');o.D(1.3,-3.8,.8,'#5aa040');o.P(-1.3,-4,O);o.P(1.3,-4,O)}},
  'Libellen':{spur:'vogel',heim:'teich',fig:(o,b)=>{for(let i=0;i<3;i++)o.L(4+i,0,4.3+i,-6-i,'#5d8a38',.5);
    for(const [x,y] of b?[[-3,-7],[2,-10]]:[[-4,-9],[1,-7]]){o.R(x,y,4,.5,'#3ab0d0');o.R(x-.5,y-.5,1,1,'#2a7aa0');o.R(x+.5,y-1,1.5,.5,'#c8f0f8');o.R(x+.5,y+.5,1.5,.5,'#c8f0f8');o.R(x+2,y-1,1.5,.5,'#c8f0f8');o.R(x+2,y+.5,1.5,.5,'#c8f0f8')}}},
  'Reiher':{spur:'vogel',heim:'nest',fig:(o,b)=>stelzvogel(o,b,{bein:'#8a8070',base:'#a0a8b0',fluegel:'#7a8490',hals:'#d0d8e0',schnabel:'#e0b030',schopf:O})},
  'Storch':{spur:'vogel',heim:'storchnest',fig:(o,b)=>stelzvogel(o,b,{bein:'#d8382c',base:'#f7f9fb',fluegel:'#2a2320',hals:'#f7f9fb',schnabel:'#d8382c'})},
  'Schafe':{spur:'huf',heim:'stall',fig:(o,b)=>{for(const [x,s,k] of [[4,.8,!b],[-1,1,b]]){
    P4(o,[x-3*s,x+2*s],-2,2,'#3a3430');o.E(x,-4*s,4.5*s,3*s,'#f0ece0');for(let i=0;i<5;i++)o.D(x-3*s+i*1.5*s,-6*s,1.2*s,'#f7f4ec');o.E(x+1,-3*s,3*s,1.5*s,'#ddd6c6');
    const hy=k?-2.5*s:-4.5*s;o.E(x-5*s,hy,1.6*s,1.8*s,'#3a3430');o.P(x-5.5*s,hy-.5,'#f0ece0');o.R(x-4*s,hy-1.5*s,1,.6,'#3a3430')}}},
  'Kuh':{spur:'huf',heim:'stall',fig:(o,b)=>{P4(o,[-6,-3.5,3,5.5],-5,5,'#e8e2d8');P4(o,[-6,-3.5,3,5.5],-1,1,'#3a3430');
    o.R(-7,-11,14,6,'#f4f0ea');o.R(-7,-11,14,1,'#ffffff');o.R(-4,-10,4,3,'#3a3430');o.R(2,-9,3,3,'#3a3430');o.R(4,-11,2,1.5,'#3a3430');o.R(0,-5.5,3,1,'#f0b0a8');
    o.R(7,-10.5,.7,5,'#e8e2d8');o.R(6.8,-6,1,1.5,'#3a3430');
    const hy=b?-6:-12;o.R(-11,hy,4,4.5,'#f4f0ea');o.R(-11.5,hy+3,3,1.5,'#e8b0a0');o.P(-10,hy+1,O);o.R(-11,hy-1,1,1,'#d8d0b0');o.R(-8,hy-1,1,1,'#d8d0b0');o.R(-7,hy+.5,1.5,1,'#3a3430')}},
  'Hühner':{spur:'vogel',heim:'stall',fig:(o,b)=>{for(const [x,f,k] of [[-3,'#f0e8d8',b],[3,'#b06a3a',!b]]){
    o.E(x+.5,-2.6,2.5,2,f);o.R(x+2.5,-5,1.5,2,f);o.R(x+.5,-.8,.5,.8,'#e0a030');o.R(x+1.5,-.8,.5,.8,'#e0a030');
    const ky=k?-2:-4.5;o.D(x-1.5,ky,1.2,f);o.R(x-2,ky-2,1,1,'#d8382c');o.R(x-3.2,ky,1,.6,'#e0a030');o.P(x-2,ky-.3,O)}}},
  'Dachs':{spur:'pfote',heim:'bau',fig:(o,b)=>{P4(o,[-4,3],-1.5,1.5,'#2a2320');o.E(0,-3,5.5,2.5,'#7a7a7a');o.E(.5,-4,4,1.2,'#9a9a9a');
    const hx=b?-6:-5.5,hy=b?-2:-3;o.E(hx,hy,2.5,1.8,'#f0f0f0');o.R(hx-1.5,hy-.5,3,.7,'#2a2320');o.P(hx-2.5,hy+.5,O)}},
  'Murmeltier':{spur:'pfote',heim:'bau',fig:(o,b)=>{if(b){o.E(0,-3,4,3,'#a07850');o.D(-3.5,-4.5,1.8,'#a07850');o.P(-4.5,-5,O)}
    else{o.E(0,-5,2.6,4,'#a07850');o.E(-.3,-4.5,1.6,3,'#d0b090');o.D(0,-9.5,2,'#a07850');o.P(-.8,-10,O);o.P(.8,-10,O);o.R(-.5,-8.8,1,.5,'#5a3a24');o.R(-2,-6.5,1,1,'#8a6040');o.R(1,-6.5,1,1,'#8a6040')}o.R(-2,-.5,1.5,.5,'#7a5a3a');o.R(1,-.5,1.5,.5,'#7a5a3a')}},
  'Robbe':{spur:'schleif',heim:'fels',fig:(o,b)=>{o.E(1,-2.5,6,2.5,'#7a8590');o.E(1.5,-1.8,4.5,1.2,'#a8b4c0');o.R(6,-1.5,2.5,1,'#5a6570');o.R(-1,-1,2,1,'#5a6570');
    const hy=b?-6:-4.5;o.D(-4.5,hy,2.2,'#7a8590');o.P(-5.5,hy-.5,O);o.P(-6.5,hy+.5,O);o.R(-7.5,hy+.5,1,.3,'#d0d8e0')}},
  'Möwen':{spur:'vogel',heim:'nest',fig:(o,b)=>{vogelKlein(o,-3,false,{base:'#f7f9fb',fluegel:'#a0a8b0',schnabel:'#e0b030',bein:'#e0a030'});
    if(b){o.L(1,-12,3.5,-10.5,'#a0a8b0',.5);o.L(3.5,-10.5,6,-12,'#a0a8b0',.5);o.R(3,-10.5,1,.7,'#f7f9fb')}else vogelKlein(o,4,true,{base:'#f7f9fb',fluegel:'#a0a8b0',schnabel:'#e0b030',bein:'#e0a030'})}},
  'Krabbe':{spur:'schleif',heim:'muschel',fig:(o,b)=>{for(let i=0;i<3;i++){o.R(-4+i*.5,-1.5+i*.5,1.5,.5,'#b8402c');o.R(2.5-i*.5,-1.5+i*.5,1.5,.5,'#b8402c')}
    o.E(0,-2,2.6,1.6,'#d8502c');o.E(0,-2.5,1.8,.8,'#f2a080');const cy=b?-5:-3.5;o.D(-3.5,cy,1,'#d8502c');o.D(3.5,cy,1,'#d8502c');o.P(-.7,-3.8,O);o.P(.7,-3.8,O)}},
  'Schildkröte':{spur:'schleif',heim:'muschel',fig:(o,b)=>{P4(o,[-3,2],-1,1,'#8a9a5a');o.E(0,-2.5,4,2.5,'#5a7a3a');o.E(0,-3,3,1.6,'#6f8f46');o.R(-1,-4,2,.5,'#8a6a3a');o.R(-2.5,-2.8,1.5,.5,'#8a6a3a');o.R(1,-2.8,1.5,.5,'#8a6a3a');
    o.D(b?-5:-4.5,-2,1.2,'#8a9a5a');o.P(b?-5.5:-5,-2.5,O)}},
  'Yeti':{spur:'gross',heim:'gross',fig:(o,b)=>{o.R(-3,-2,2.5,2,'#dfe6ec');o.R(.5,-2,2.5,2,'#dfe6ec');o.E(0,-8,4.5,6.5,'#f4f6f8');o.E(1,-7,3,4,'#e4eaf0');
    o.R(-6,-12,2,7,'#f4f6f8');if(b){o.R(4,-17,2,6,'#f4f6f8');o.R(4,-18,2,1.5,'#7ab0d0')}else{o.R(4,-12,2,7,'#f4f6f8');o.R(4,-5.5,2,1.5,'#7ab0d0')}o.R(-6,-5.5,2,1.5,'#7ab0d0');
    o.E(0,-12,2.4,2,'#7ab0d0');o.P(-1,-12.5,O);o.P(1,-12.5,O);o.R(-.75,-11,1.5,.5,'#4a6a8a');for(let i=0;i<5;i++)o.R(-3+i*1.5,-15,1,1,'#f4f6f8')}},
  'Pinguine':{spur:'vogel',heim:'scholle',fig:(o,b)=>{for(const [x,k] of [[-2.5,b],[2.5,!b]]){o.R(x-1.5,-.5,1.2,.5,'#e0a030');o.R(x+.3,-.5,1.2,.5,'#e0a030');
    o.E(x,-4,2.2,4,'#2a2c34');o.E(x-.3,-3.5,1.4,3,'#f7f9fb');o.R(x-1.5,-7.5,1,.6,'#e0a030');o.P(x-.5,-7,'#f7f9fb');
    if(k){o.R(x-3,-6,1,2,'#2a2c34');o.R(x+2,-6,1,2,'#2a2c34')}else{o.R(x-2.5,-5,.7,3,'#2a2c34');o.R(x+1.8,-5,.7,3,'#2a2c34')}}}}
};

/* Deckung für "scheu": Busch, Schilf, Schneewehe oder Dünengras, je nach Gebiet und Tier */
function deckung(o,info,t){
  const g=info.gebietArt;
  if(g==='berge'){o.E(-3,-2.5,6,3.5,SCHNEED);o.E(-3.5,-3.2,5,2.8,SCHNEE);o.P(-5,-5,'#ffffff');return}
  if(g==='kueste'){for(let i=0;i<9;i++)o.L(-7+i,0,-7.5+i+(i%2),-5-(i%3)*1.5,i%2?'#a8a060':'#c8c080',.5);return}
  if(t.wasser||t.heim==='teich'||t.heim==='damm'){for(let i=0;i<8;i++){o.L(-7+i*1.2,0,-7+i*1.2+(i%2?.5:-.5),-7-(i%3),'#5d8a38',.5);if(i%3===0)o.R(-7.2+i*1.2,-8-(i%3),1,2,'#6e4a2a')}return}
  o.D(-3,-3.5,4.5,'#2f5a2c');o.D(-5.5,-2.5,3,'#2f5a2c');o.D(-3,-4.2,3.6,'#3f7236');o.D(-4,-5.5,2,'#4f8a40');o.P(-5,-6,'#6aa444');o.P(-1,-3,'#9c74c8');o.P(-6,-3,'#9c74c8');
}

/* Seit Paket 21: Tiere, die im Wasser leben, schwimmen immer im echten Wasser (16b, 17). Sie bringen darum keinen Teich mit sandigem Rand
   mehr mit, nur einen hellen Kräuselring um sich. Vorher stand mitten im Meer ein kleiner Teich mit Ufer. */
const wasserfleck=u=>{u.E(0,-1.5,8,2.4,'rgba(216,240,251,.28)');u.E(0,-1.6,6.6,1.8,'rgba(40,110,140,.22)');u.R(-5,-2,2.5,.5,Wa.l);u.R(3,-1,2,.5,Wa.l)};
const schatten=(u,t)=>u.E(0,0,t==='Kuh'||t==='Yeti'?8:5,1.4,SCHATTEN);

/* Einträge im Format der Grafiken: stufen[0..3](oben, unten, info), dazu figur(oben, unten, info, bild) für die bewegte Ebene.
   Seit Paket 11b auch für die Tiere der Fantasy-Welt (fantasytiere.js): t.heim darf eine eigene Funktion sein,
   t.schatten die halbe Breite des Schattens, mass ein größeres Bild für große Tiere. */
export function tierEintrag(name,t,mass={b:32,h:30,fuss:4}){
  const w=info=>info.gebietArt==='berge';
  const heim=typeof t.heim==='function'?t.heim:HEIM[t.heim];
  const schattenVon=u=>t.schatten?u.E(0,0,t.schatten,1.6,SCHATTEN):schatten(u,name);
  const figur=(o,u,info,b=0)=>{if(t.wasser)wasserfleck(u);else schattenVon(u);t.fig(o,b,w(info))};
  /* nurFigur (Paket 16): das Tier ohne Schatten und ohne mitgebrachtes Wasser, für die Kacheln der Weltwahl */
  return {mass,figur,nurFigur:(o,u,info)=>t.fig(Object.assign(Object.create(o),{ohneWellen:true}),0,w(info)),stufen:[
    (o,u,info)=>typeof t.spur==='function'?t.spur(u,info):spuren(u,t.spur,info),
    (o,u,info)=>heim(o,u,w(info)),
    (o,u,info)=>{if(t.wasser)wasserfleck(u);t.fig(verschoben(o,3),0,w(info));deckung(o,info,t)},
    (o,u,info)=>figur(o,u,info,0)
  ]};
}
export const TIER_GRAFIK=Object.fromEntries(Object.entries(TIERE).map(([name,t])=>[name,tierEintrag(name,t)]));
export {HEIM,TIERE,reh,hase,eule,vogelKlein,wasserfleck};

/* Pinsel mit Versatz nach rechts (für das halb versteckte Tier) */
function verschoben(o,dx){return {R:(x,y,a,b,f)=>o.R(x+dx,y,a,b,f),P:(x,y,f)=>o.P(x+dx,y,f),E:(x,y,a,b,f)=>o.E(x+dx,y,a,b,f),D:(x,y,r,f)=>o.D(x+dx,y,r,f),L:(a,b,c,d,f,w)=>o.L(a+dx,b,c+dx,d,f,w)}}
