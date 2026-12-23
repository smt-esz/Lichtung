/* Tiere (Paket 5), in vier Stufen: Spuren, Unterschlupf, scheu (halb versteckt), bleibt.
   Jedes Tier: fig(o, bild, winter) zeichnet das Tier selbst (bild 0 oder 1 für eine leise Bewegung),
   spur: Art der Spuren, heim: Art des Unterschlupfs, wasser: steht auf einem kleinen Wasserfleck.
   Tiere schauen nach links, Fußpunkt (0,0) unten in der Mitte, Einheiten zu 2 Pixeln. */
import * as N from './tierbilder.js';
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
  'Reh':{spur:'huf',heim:'lager',fig:(o,b)=>N.rehNeu(o,b)},
  'Ziege':{spur:'huf',heim:'stall',fig:(o,b)=>N.hornTier(o,b,'ziege')},
  'Steinbock':{spur:'huf',heim:'fels',fig:(o,b)=>N.hornTier(o,b,'steinbock')},
  'Fuchs':{spur:'pfote',heim:'bau',fig:(o,b)=>N.fuchsNeu(o,b)},
  'Igel':{spur:'pfote',heim:'laub',fig:(o,b)=>N.igelNeu(o,b)},
  'Hase':{spur:'pfote',heim:'bau',fig:(o,b)=>N.haseNeu(o,b,{base:'#a89070',belly:'#d8c8b0',ohr:'#d08a80'})},
  'Feldhase':{spur:'pfote',heim:'bau',fig:(o,b)=>N.haseNeu(o,b,{base:'#a08060',belly:'#e8dcc8',ohr:'#c08070'})},
  'Schneehase':{spur:'pfote',heim:'bau',fig:(o,b)=>N.haseNeu(o,b,{base:'#f7f9fb',belly:'#e0e8ee',ohr:'#2a2c34',pfote:'#e0e8ee'})},
  'Ente':{spur:'vogel',heim:'nest',wasser:true,fig:(o,b)=>N.enteNeu(o,b)},
  'Schwan':{spur:'vogel',heim:'nest',wasser:true,fig:(o,b)=>N.schwanNeu(o,b)},
  'Eule':{spur:'vogel',heim:'hoehle',fig:(o,b)=>N.euleNeu(o,b,{base:'#8a6a4a',belly:'#c8a878',fleck:'#6a4a30'})},
  'Schneeeule':{spur:'vogel',heim:'hoehle',fig:(o,b)=>N.euleNeu(o,b,{base:'#f7f9fb',belly:'#ffffff',fleck:'#3a3430'})},
  'Biber':{spur:'pfote',heim:'damm',fig:(o,b)=>N.biberNeu(o,b)},
  'Fischotter':{spur:'pfote',heim:'damm',fig:(o,b)=>N.otterNeu(o,b)},
  'Eisvogel':{spur:'vogel',heim:'hoehle',fig:(o,b)=>N.eisvogelNeu(o,b)},
  'Frosch':{spur:'schleif',heim:'teich',fig:(o,b)=>N.froschNeu(o,b)},
  'Libellen':{spur:'vogel',heim:'teich',fig:(o,b)=>N.libellenNeu(o,b)},
  'Reiher':{spur:'vogel',heim:'nest',fig:(o,b)=>N.stelzNeu(o,b,{bein:'#8a8070',base:'#a0a8b0',fluegel:'#7a8490',hals:'#d0d8e0',schnabel:'#e0b030',schopf:'#2a2c34'})},
  'Storch':{spur:'vogel',heim:'storchnest',fig:(o,b)=>N.stelzNeu(o,b,{bein:'#d8382c',base:'#f7f9fb',fluegel:'#2a2320',hals:'#f7f9fb',schnabel:'#d8382c'})},
  'Schafe':{spur:'huf',heim:'stall',fig:(o,b)=>N.schafeNeu(o,b)},
  'Kuh':{spur:'huf',heim:'stall',fig:(o,b)=>N.kuhNeu(o,b)},
  'Hühner':{spur:'vogel',heim:'stall',fig:(o,b)=>N.huehnerNeu(o,b)},
  'Dachs':{spur:'pfote',heim:'bau',fig:(o,b)=>N.dachsNeu(o,b)},
  'Murmeltier':{spur:'pfote',heim:'bau',fig:(o,b)=>N.murmelNeu(o,b)},
  'Robbe':{spur:'schleif',heim:'fels',fig:(o,b)=>N.robbeNeu(o,b)},
  'Möwen':{spur:'vogel',heim:'nest',fig:(o,b)=>{const c={base:'#f7f9fb',fluegel:'#a0a8b0',schnabel:'#e0b030',bein:'#e0a030'};N.vogelNeu(o,-3,false,c);if(b)N.vogelFliegt(o,3.5,-10,c);else N.vogelNeu(o,4,true,c)}},
  'Krabbe':{spur:'schleif',heim:'muschel',fig:(o,b)=>N.krabbeNeu(o,b)},
  'Schildkröte':{spur:'schleif',heim:'muschel',fig:(o,b)=>N.schildNeu(o,b)},
  'Yeti':{spur:'gross',heim:'gross',fig:(o,b)=>N.yetiNeu(o,b)},
  'Pinguine':{spur:'vogel',heim:'scholle',fig:(o,b)=>N.pinguineNeu(o,b)}
};

/* Deckung für "scheu": Busch, Schilf, Schneewehe oder Dünengras, je nach Gebiet und Tier */
const DECKSTEIN={feuerberg:['#3c363c','#5e575c','#7a7278'],canyon:['#864628','#b86c42','#d08a5a']},DECKBUSCH={heide:['#5a4a58','#8a5a90','#b070b8','#e0a0e0'],herbstwald:['#7a3418','#b85a24','#dc8a34','#f4b858']};
function deckung(o,info,t){
  const g=info.gebietArt;
  if(g==='berge'){o.E(-3,-2.5,6,3.5,SCHNEED);o.E(-3.5,-3.2,5,2.8,SCHNEE);o.P(-5,-5,'#ffffff');return}
  if(g==='kueste'){for(let i=0;i<9;i++)o.L(-7+i,0,-7.5+i+(i%2),-5-(i%3)*1.5,i%2?'#a8a060':'#c8c080',.5);return}
  /* v161: im Vulkanland und im Canyon ein Stein, in der Heide ein Heidebusch, im Herbstwald ein bunter Strauch */
  if(DECKSTEIN[g]){const [a,b,h]=DECKSTEIN[g];o.E(-3.5,-2.6,5.6,3.4,a);o.E(-4,-3.2,4.6,2.6,b);o.E(-5,-4.6,2.4,1,h);o.E(1.4,-1.4,2.2,1.5,a);return}
  if(t.wasser||t.heim==='teich'||t.heim==='damm'){for(let i=0;i<8;i++){o.L(-7+i*1.2,0,-7+i*1.2+(i%2?.5:-.5),-7-(i%3),'#5d8a38',.5);if(i%3===0)o.R(-7.2+i*1.2,-8-(i%3),1,2,'#6e4a2a')}return}
  const [d,m,l,p]=DECKBUSCH[g]??['#2f5a2c','#3f7236','#4f8a40','#6aa444'];
  o.D(-3,-3.5,4.5,d);o.D(-5.5,-2.5,3,d);o.D(-3,-4.2,3.6,m);o.D(-4,-5.5,2,l);o.P(-5,-6,p);o.P(-1,-3,'#9c74c8');o.P(-6,-3,'#9c74c8');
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
  return {mass,figur,heimArt:typeof t.heim==='string'?t.heim:null,nurFigur:(o,u,info)=>t.fig(Object.assign(Object.create(o),{ohneWellen:true}),0,w(info)),stufen:[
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
