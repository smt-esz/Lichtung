import {pixel,figur,verschiebe} from './neustil.js';
/* Paket 28: Fuchs und Reh als Zeichenbilder im neuen Stil (Licht von oben links). Ein Zeichen ist ein Bildpunkt. */
const FUCHS_PAL={F:'#d0702a',f:'#a4501c',L:'#e88d3e',i:'#7a2e14',d:'#4a3424',D:'#2e2018',W:'#f4ecd0',w:'#c8b89a',E:'#1a1410',N:'#1a1410'};
const FUCHS=[
'......d...d',
'.....dL..dLf',
'.....LiF.Lif',
'....LLFFLLFFf',
'...LLLLLLFFFf',
'..LLLLLLLFFFf',
'.WLLLLELLFFFff',
'NWLLLLLLLFFFFfLLLLLLLLLLLLLLLL',
'.WWWLLLLFFFFFLLLLLLLLLLLLLLLLLLf',
'..WWWWWFFFFFFFFFFFFFFFFFFFFFFFFFf',
'...wWWWFFFFFFFFFFFFFFFFFFFFFFFFFFf',
'....wWWWFFFFFFFFFFFFFFFFFFFFFFFFFf',
'.....wWWWFFFFFFFFFFFFFFFFFFFFFFFff',
'......wWWWWFFFFFFFFFFFFFFFFFFFFfff',
'.......dWWWWWWWwwwwwwwFFFFFFfffff',
'........FfF.dFf.........FFf..dff',
'........FfF.dFf.........fFf..dFf',
'........DdD.dDd.........dDd..dDd',
'........DdD.dDd.........dDd..dDd',
'........DdD.dDd.........dDd..dDd',
'.......DDdD.DDd........DDdd..DDd'];
const FUCHS_SCHWANZ=[[
'..LLLLL',
'LLLLLLLLLL',
'FFFFFFFFFLWW',
'FFFFFFFFfWWW',
'ffffffffWWW',
'.fffffffwW'],[
'.......WW',
'......WWWW',
'.....LFWWW',
'....LFFfW',
'...LFFFf',
'..LFFFff',
'..LFFff',
'.LFFFf',
'LFFFff',
'FFFff',
'Ffff',
'ff']];
export function fuchsNeu(o,b,pal=FUCHS_PAL){
  if(b)pixel(o,4.5,-10,FUCHS_SCHWANZ[1],pal);else pixel(o,5,-6.5,FUCHS_SCHWANZ[0],pal);
  pixel(o,-11,-10.5,FUCHS,pal);
}
const REH_PAL={B:'#b56a38',b:'#8a4c28',L:'#d08a52',C:'#e3bb90',W:'#f2ece2',D:'#3a2a20',E:'#1a1410',H:'#f2ece2',N:'#1a1410',i:'#e3a080'};
const REH_KOERPER=[
'..........LLLLLLLLLLLLLLLLLLLLLLL',
'.........LLLLLLLLLLLLLLLLLLLLLLLLLb',
'........BBBBBBBBBBBBBBBBBBBBBBBBBBbWW',
'........BBBBBBBBBBBBBBBBBBBBBBBBBBbWW',
'........BBBBBBBBBBBBBBBBBBBBBBBBBBbWW',
'........BBBBBBBBBBBBBBBBBBBBBBBBBBbW',
'........bBBBBBBBBBBBBBBBBBBBBBBBBbb',
'........bbBBBBBBBBBBBBBBBBBBBBBBbbb',
'.........bbBBBCCCCCCCCCCCCCBBBBbbbb',
'..........bbBBBb.........bbBBBbbbb',
'..........bBB.bb.........bBBB.bbb',
'..........bBB.bb..........bBB..bb',
'..........bBB.bb..........bBB..bb',
'..........bBB.bb..........bB...bb',
'..........bBB.bb..........bB...bb',
'..........bBB.bb..........bB...bb',
'..........bBB.bb..........bB...bb',
'..........bBB.bb..........bB...bb',
'..........bBB.bb..........bB...bb',
'..........bBB.bb..........bB...bb',
'..........DDD.DD..........DD...DD'];
const REH_KOPF=[[
'........b...b',
'.......bLb.bLb',
'.......bilbbib',
'.......bilbbib',
'........bLLbLb',
'.......LLLLLLb',
'......LLLLLLLBb',
'.....LLLLLLLBBb',
'....LLLELLLLBBBb',
'...LLLLLLLLBBBBb',
'.NLLLLLLLLLBBBBb',
'NNCLLLLLLLBBBBBb',
'.CCCCLLLLBBBBBB',
'..CCCCCBBBBBBBB',
'........BBBBBBBb',
'........CBBBBBBb',
'........CCBBBBBBb',
'........CCBBBBBBBb',
'........CCCBBBBBBb',
'........CCCBBBBBBBb',
'.........CCBBBBBBBb',
'.........CCBBBBBBBb'],[
'.........LLLLL',
'........LLLLLLLL',
'.......LBBBBBBBBB',
'......LBBBBBBBBBB',
'.....LBBBBBBBBBB',
'....LBBBBBBBBBb',
'..b.LBBBBBBBBb',
'.bLbLBBBBBBb',
'.bilLLBBBBb',
'..bLLLLBBb',
'..LLLLELBb',
'.LLLLLLLBb',
'LLLLLLLBBb',
'NLLLLLBBb',
'NCCLLBBb',
'.CCCCBb']];
export function rehNeu(o,b,pal=REH_PAL){
  pixel(o,-13,-10.5,REH_KOERPER,pal);
  if(b)pixel(o,-12,-10,REH_KOPF[1],pal);else pixel(o,-13,-20,REH_KOPF[0],pal);
}

/* ---------- Paket 28c: die übrigen Tiere der Standardwelt ---------- */
/* Bild mittig auf den Fußpunkt stellen: dx verschiebt nach rechts, unten liegt bei dy */
const breite=m=>Math.max(...m.map(z=>z.length));
export function stelle(o,m,pal,dx=0,dy=0,opt){figur(o,dx-breite(m)/4,dy-m.length/2,m,pal,opt)}

/* Ziege und Steinbock: Körper des Rehs, dazu Hörner und Bart */
const ZIEGE_PAL={B:'#d8d0c0',b:'#a89a88',L:'#ece6da',C:'#f0ece0',W:'#f4f0e8',D:'#4a3a2c',E:'#1a1410',H:'#f2ece2',N:'#5a4a40',i:'#d8a8a0'};
const STEINBOCK_PAL={B:'#8a7660',b:'#5e4c3a',L:'#a08a70',C:'#c0ae96',W:'#d8ccb8',D:'#2e241c',E:'#1a1410',H:'#f2ece2',N:'#2a2018',i:'#6a5848'};
const HORN_ZIEGE=['....hH','...hH.','..hH..','.hH...','hH....'];
const HORN_STEINBOCK=['......hH','.....hHh','....hH..','...hHh..','..hH....','.hHh....','hH......'];
const BART=['b','bb','b'];
export function hornTier(o,b,art){
  const pal=art==='steinbock'?STEINBOCK_PAL:ZIEGE_PAL,horn=art==='steinbock'?HORN_STEINBOCK:HORN_ZIEGE,hp={h:art==='steinbock'?'#4a3a28':'#6a5a4a',H:art==='steinbock'?'#8a7658':'#a8987e'};
  pixel(o,-13,-10.5,REH_KOERPER,pal);
  if(b){pixel(o,-12,-10,REH_KOPF[1],pal);pixel(o,-10.5,-8.5,horn.slice(-3),hp)}
  else{pixel(o,-13,-20,REH_KOPF[0],pal);pixel(o,-9.5,-19.5-horn.length/2,horn,hp);pixel(o,-12.5,-13.5,BART,{b:pal.b})}
}

/* Hase, Feldhase, Schneehase */
const HASE=[
'.....BB.BB..........',
'.....BiBBi..........',
'.....BiBBi..........',
'.....BiBBi..........',
'.....BBBBB..........',
'....BBBBBB..........',
'...BBBBBBBB.........',
'..BBBEBBBBB.........',
'.NBBBBBBBBBBBBBB....',
'.BBBBBBBBBBBBBBBBB..',
'..CBBBBBBBBBBBBBBBWW',
'...CCBBBBBBBBBBBBBWW',
'....CCCBBBBBBBBBBBW.',
'.....CCCCCCBBBBBBB..',
'......BB....BBBBB...',
'.....DDD...DDDD.....'];
const HASE_GEDUCKT=[
'....................',
'....................',
'.........BBBBBB.....',
'.....BBBBiiiiiB.....',
'....BBBBBBB.........',
'...BBBBBBBB.........',
'..BBBEBBBBBBBBB.....',
'.NBBBBBBBBBBBBBBBB..',
'..CBBBBBBBBBBBBBBBWW',
'...CCBBBBBBBBBBBBBWW',
'....CCCBBBBBBBBBBBW.',
'.....CCCCCCBBBBBBB..',
'.....DDD...DDDD.....'];
export function haseNeu(o,b,c){
  const pal={B:c.base,C:c.belly,i:c.ohr,W:'#f7f4ec',D:c.pfote??c.belly,E:'#1a1410',N:'#c87a78'};
  stelle(o,b?HASE_GEDUCKT:HASE,pal,0);
}

/* Igel */
const IGEL=[
'.........sSsSsSs.......',
'......sSsSSsSSsSs......',
'....sSSsSSSsSSSsSSs....',
'...SSsSSSsSSsSSSsSSs...',
'..FSSSSsSSSSsSSSSsSSs..',
'.FFFSSSSSSSSSSSSSSSSSS.',
'FFEFFSSSSSSSSSSSSSSSSSS',
'NFFFFFSSSSSSSSSSSSSSSSS',
'.FFFFFFSSSSSSSSSSSSSSS.',
'..fFFFffSSSSSSSSSSSSS..',
'....D.D......D.D.......'];
const IGEL_PAL={S:'#5a4232',s:'#b09070',F:'#c8a080',f:'#a88060',D:'#5a4030',E:'#1a1410',N:'#1a1410'};
export const igelNeu=(o,b)=>stelle(o,b?verschiebe(IGEL,0,3,1):IGEL,IGEL_PAL,0,0,{flach:'ENsS'});

/* Ente */
const ENTE=[
'...GGG..............',
'..GGGGG.............',
'.GGEGGG.............',
'YYGGGGG.............',
'YY.GGGG.............',
'....WWW.............',
'....RRRKKKKKKKKK.TT.',
'...RRRRKkkkkkkkKKTT.',
'...RRRRKKkkkPPkKKK..',
'...RRRRKKKKKKKKKKK..',
'....RRRKKKKKKKKKK...',
'.....KKKKKKKKKKK....'];
const ENTE_PAL={G:'#2f6e48',W:'#f0f0ec',R:'#8a5a3a',K:'#b0a48c',k:'#8a7a60',P:'#4a6ad8',T:'#2a2c34',Y:'#e0b030',E:'#1a1410'};
export const enteNeu=(o,b)=>stelle(o,b?verschiebe(ENTE,0,6,4):ENTE,ENTE_PAL,0,0);

/* Schwan */
const SCHWAN_K=[
'...WWW..........',
'.KWWWW..........',
'OKEWWW..........',
'O..WWW..........',
'....WW..........',
'....WW..........',
'....WW..........',
'....WW..........',
'....WW..........'];
const SCHWAN_L=[
'....WWW.........WW..',
'....WWWWWWWWWWWWWW..',
'...WWWWWWWWWWWWWWWW.',
'...WWWWWWwwwwwwwWWW.',
'....WWWWWwwwwwwWWW..',
'.....WWWWWWWWWWWW...',
'.......WWWWWWWW.....'];
const SCHWAN_PAL={W:'#f7f9fb',w:'#dfe6ec',K:'#2a2c34',O:'#e07a2a',E:'#1a1410'};
export function schwanNeu(o,b){
  const m=b?['','','','','','','..WWW','.KEWWW.','OKWW.WW','O...WWW',...SCHWAN_L.slice(1)].map((z,i)=>i===9?'O...WWWWWWWWWWWWWWW..':z):[...SCHWAN_K,...SCHWAN_L];
  stelle(o,m,SCHWAN_PAL,0);
}

/* Eule und Schneeeule */
const EULE=[
'.BB.....BB.',
'.BBB...BBB.',
'.BBBBBBBBB.',
'BBYYYBYYYBB',
'BYYEYBYEYYB',
'BBYYYOYYYBB',
'.BBBBOBBBB.',
'.BBCCCCCBB.',
'BBCfCCCfCBB',
'BBCCCfCCCBB',
'BBCfCCCfCBB',
'.BBCCCCCBB.',
'.BBBCCCBBB.',
'..BBBBBBB..',
'.HHHHHHHHHHHH',
'HHhhhhhhhhhhH',
'.hhhhhhhhhhh.'];
export function euleNeu(o,b,c){
  const pal={B:c.base,C:c.belly,f:c.fleck,Y:'#f2d488',O:'#e0a030',E:'#1a1410',H:'#8a6a48',h:'#6a4a30'};
  const m=b?EULE.map((z,i)=>i===3?'BBBBBBBBBBB':i===4?'BBEEEBEEEBB':i===5?'BBBBBOBBBBB':z):EULE;
  stelle(o,m,pal,0,0,{flach:'EYOf'});
}

/* Reiher und Storch */
const STELZ_OBEN=[
'..........SS',
'.........HHHS',
'KKKKKKKHHEHH',
'.........HHH',
'..........HH',
'..........HH',
'..........HH',
'..........HH',
'..........HHH'];
const STELZ_UNTEN=[
'...........HHBBBBB',
'..........HHBBBBFFFF',
'..........HBBBBBFFFFF',
'..........HBBBBBBFFFFF',
'...........BBBBBBFFFFFF',
'...........BBBBBBBFFFFF',
'............BBBBBBBFFF',
'..............BBBBB',
...Array(14).fill('..............L..L'),
'.............LL.LL'];
export function stelzNeu(o,b,c){
  const pal={H:c.hals,B:c.base,F:c.fluegel,K:c.schnabel,L:c.bein,S:c.schopf,E:'#1a1410'};
  const oben=b?['','','','','','........HHHS','..KKKKKHHEHH','.........HHHH','..........HHH']:STELZ_OBEN;
  stelle(o,[...oben,...STELZ_UNTEN],pal,1);
}

/* Kleine Vögel (Möwen) */
const VOGEL=['..HH......','.HEHH.....','KKHHH.....','..HHBBBBB.','..HBBFFFFF','..HBBBFFFF','...BBBBBF.','....L.L...','....L.L...'];
const VOGEL_PICKT=['..........','..........','...HBBBBB.','.HHHBFFFFF','HEHHBBFFFF','KKHBBBBBF.','..........','....L.L...','....L.L...'];
const VOGEL_FLIEGT=['F.......F','.FF...FF.','...FHF...'];
export function vogelNeu(o,x,b,c,y=0){stelle(o,b?VOGEL_PICKT:VOGEL,{H:c.kopf??c.base,B:c.base,F:c.fluegel,K:c.schnabel,L:c.bein,E:'#1a1410'},x,y)}
export const vogelFliegt=(o,x,y,c)=>stelle(o,VOGEL_FLIEGT,{F:c.fluegel,H:c.base},x,y);

/* Pinguine */
const PINGUIN=['..KKK...','.KEKKK..','YYKKKK..','.KWWKKK.','KKWWWKKK','KWWWWWKK','KWWWWWKK','KWWWWWKK','KWWWWWKK','.KWWWWK.','.KWWWK..','..WWW...','.YY.YY..'];
const PINGUIN_FLUEGEL=PINGUIN.map((z,i)=>i>=4&&i<=6?'K'+z+'K':'.'+z+'.');
const PING_PAL={K:'#2a2c34',W:'#f7f9fb',Y:'#e0a030',E:'#f7f9fb'};
/* Seit v166 je Bild ein einzelnes Tier (Pinguin, Huhn, Schaf). Mehrere, die gewachsen sind, ziehen als Herde (karte.js). */
export function pinguineNeu(o,b){stelle(o,b?PINGUIN_FLUEGEL:PINGUIN,PING_PAL,0)}

/* Hühner */
const HUHN=['..R.....','.RRR....','.HEHH...','YHHHH..T','.LHHH.TT','..HHHHHT','..HHFFHH','..HHHFFH','...HHHH.','....Y.Y.','...YY.YY'];
const HUHN_PICKT=['.......T','......TT','..HHHHHT','.RHHFFHH','RHEHHFFH','YHHHHHH.','.L.HHH..','....Y.Y.','...YY.YY'];
export function huehnerNeu(o,b){
  for(const [x,f,k] of [[0,'#f0e8d8',b]])stelle(o,k?HUHN_PICKT:HUHN,{H:f,F:f==='#f0e8d8'?'#d8ccb4':'#8a4a28',T:f==='#f0e8d8'?'#e0d6c2':'#5a3420',R:'#d8382c',L:'#d8382c',Y:'#e0a030',E:'#1a1410'},x);
}

/* Schafe */
const SCHAF=[
'.....wWwWwWwW....',
'...wWWwWWwWWwWw..',
'.KKwWWWWWWWWWWWw.',
'KKKKWWWWWWWWWWWWW',
'KEKKWWWWWWWWWWWWW',
'KKKKWWWWWWWWWWWWW',
'.KK.WWWWWWWWWWWWw',
'....wWWWWWWWWWWW.',
'.....WwWwWwWwWw..',
'.....K.K...K.K...',
'.....K.K...K.K...',
'.....K.K...K.K...'];
const SCHAF_GRAST=verschiebe(SCHAF,0,3,4);
const SCHAF_PAL={W:'#f0ece0',w:'#dcd6c6',K:'#3a3430',E:'#e8e0d0'};
export function schafeNeu(o,b,pal=SCHAF_PAL){stelle(o,b?SCHAF_GRAST:SCHAF,pal,0,.5)}

/* Kuh: Körper und Kopf getrennt, damit sie grasen kann */
const KUH_L=[
'..WWWWWWWWWWWWWWWWWWWWWW.',
'..WWWWKKKKWWWWWWWWKKWWWWt',
'..WWWKKKKKKWWWWWWKKKKWWWt',
'..WWWWKKKKKWWWWWWWKKKWWW.t',
'..WWWWWKKKWWWWWWWWWWWWWW.t',
'..WWWWWWWWWWWWWWWKKKWWWW.t',
'..WWWWWWWWWWWWWWKKKKWWWW.T',
'..WWWWWWWWWWWWWWWKKKWWWW.T',
'..WWWWWWWWWWWWWWWWWWWWWW..',
'...WWWWWWWUUUWWWWWWWWWW...',
'...WWW.WWW.UU....WWW.WWW..',
'...WWW.WWW.......WWW.WWW..',
'...WWW.WWW.......WWW.WWW..',
'...WWW.WWW.......WWW.WWW..',
'...WWW.WWW.......WWW.WWW..',
'...KKK.KKK.......KKK.KKK..'];
const KUH_KOPF=['.h....h.','hWWWWWWh','.WWWWWWK','.WEWWWKK','.WWWWWWK','PPWWWWW.','PPPWWW..','.PP.....'];
const KUH_PAL={W:'#f4f0ea',K:'#3a3430',U:'#f0b0a8',P:'#e8b0a0',h:'#d8d0b0',t:'#e8e2d8',T:'#3a3430',E:'#1a1410'};
export function kuhNeu(o,b){
  figur(o,-8.5,-KUH_L.length/2,KUH_L,KUH_PAL);
  figur(o,-11.5,b?-5:-10.5,KUH_KOPF,KUH_PAL);
}

/* Dachs */
const DACHS=[
'.......GGGGGGGGGGGG..',
'..KWWKGGGGGGGGGGGGGGG.',
'.KWWKKGGGGGGGGGGGGGGGG',
'WWKEKKGGGGGGGGGGGGGGGG',
'NWWWWKGGGGGGGGGGGGGGGg',
'.WWWWgGGGGGGGGGGGGGGg.',
'.....KKK......KKK.....',
'.....KKK......KKK.....'];
const DACHS_PAL={G:'#8a8a86',g:'#6a6a66',K:'#2a2320',W:'#f0f0ec',E:'#1a1410',N:'#1a1410'};
export const dachsNeu=(o,b)=>stelle(o,b?verschiebe(DACHS,0,5,1):DACHS,DACHS_PAL,.5);

/* Biber */
const BIBER=[
'.......BBBBBBBB.........',
'..BBB.BBBBBBBBBBB.......',
'.BBEBBBBBBBBBBBBBB......',
'NBBBBBBBBBBBBBBBBBTTTTTT',
'.WBBBBBBBBBBBBBBBTtTtTtT',
'..bbbBBBBBBBBBBBBBTTTTT.',
'....bb.......bb.........'];
const BIBER_PAL={B:'#7a5030',b:'#5a3a20',T:'#4a3020',t:'#3a2414',W:'#f0e8d8',E:'#1a1410',N:'#1a1410'};
export const biberNeu=(o,b)=>stelle(o,b?verschiebe(BIBER,0,4,1):BIBER,BIBER_PAL,1,0,{flach:'ENTt'});

/* Fischotter: liegt lang oder macht Männchen */
const OTTER=[
'..BBB....................',
'.BEBBB.BBBBBBBBBB........',
'NCBBBBBBBBBBBBBBBBB......',
'.CCCBBBBBBBBBBBBBBBBTT...',
'..CCCCCBBBBBBBBBBBB..TTTT',
'....bb.........bb........'];
const OTTER_STEHT=['.BBB.......','BEBBB......','NCBBB......','.CCBB......','.CCBB......','.CCBBB.....','.CCBBB.....','..CBBBB....','..CBBBBT...','..bbBB.TT..','..bb....TTT'];
const OTTER_PAL={B:'#6a4a30',C:'#c0a080',b:'#4a3020',T:'#5a3a22',E:'#1a1410',N:'#1a1410'};
export const otterNeu=(o,b)=>b?stelle(o,OTTER_STEHT,OTTER_PAL,-4):stelle(o,OTTER,OTTER_PAL,0);

/* Eisvogel auf seinem Pfahl */
const EISVOGEL=['...BBB...','..BEBBB..','KKKWBBB..','...WOBBBb','...OOBBbb','...OOOBbb','....OOOb.','.....LL..',...Array(10).fill('....PPPP.')];
const EIS_PAL={B:'#2a8ad0',b:'#1a6aa0',O:'#e07a2a',W:'#f0f0ec',K:'#1a1410',L:'#d8382c',P:'#6a4a30',E:'#1a1410'};
export const eisvogelNeu=(o,b)=>stelle(o,b?verschiebe(EISVOGEL,0,3,1):EISVOGEL,EIS_PAL,0);

/* Frosch, von vorn */
const FROSCH=['.gGG..GGg.','.GEG..GEG.','GGGGGGGGGG','GGGmmmmGGG','GCCCCCCCCG','GGCCCCCCGG','gG.GGGG.Gg','gg......gg'];
export const froschNeu=(o,b,pal={})=>stelle(o,FROSCH,{G:'#5aa040',g:'#3f7a2a',m:'#3f7a2a',C:b?'#d8e8a0':'#8cc05a',E:'#1a1410',...pal});

/* Libellen über dem Schilf */
const LIBELLE=['.ww.ww...','.wwwww...','HBBBBBBBB','.wwwww...','.ww.ww...'];
const SCHILF=['c','c','c','S','S','S','S','S','S','S','S','s','s'];
export function libellenNeu(o,b){
  for(const [x,k] of [[4,0],[5.5,3],[7,1]]){const m=['c','c','c',...Array(8+k).fill('S'),'s','s'];figur(o,x,-m.length/2,m,{S:'#5d8a38',s:'#3f6a2a',c:'#6e4a2a'},{flach:'Ss'})}
  for(const [x,y] of b?[[-3,-7],[2,-10]]:[[-4,-9],[1,-7]])figur(o,x,y-1,LIBELLE,{w:'#d8f4fb',B:'#3ab0d0',H:'#1a5a80'},{flach:'w'});
}

/* Murmeltier */
const MURMEL=[
'...BB..BB...',
'..BBBBBBBB..',
'.BBBBBBBBBB.',
'.BBEBBBBEBB.',
'.BBBBNNBBBB.',
'..BBCCCCBB..',
'...BBBBBB...',
'..BBBBBBBB..',
'.BBBCCCCBBB.',
'.BbBCCCCBbB.',
'.BbBCCCCBbB.',
'BBbBCCCCBbBB',
'BBBBCCCCBBBB',
'BBBBCCCCBBBB',
'BBBBCCCCBBBB',
'.BBBBCCBBBB.',
'.BBBBBBBBBB.',
'..BBBBBBBB..',
'.DDD....DDD.'];
const MURMEL_LIEGT=['..BB.................','.BBBB..BBBBBBBB......','BEBBBBBBBBBBBBBBB....','NBBBBBBBBBBBBBBBBB...','.CBBBBBBBBBBBBBBBB...','..CCBBBBBBBBBBBBBBB..','....DD.......DD......'];
const MURMEL_PAL={B:'#a07850',b:'#8a6040',C:'#d0b090',D:'#7a5a3a',E:'#1a1410',N:'#5a3a24'};
export const murmelNeu=(o,b)=>stelle(o,b?MURMEL_LIEGT:MURMEL,MURMEL_PAL,0);

/* Robbe */
const ROBBE=[
'.GGG.......................',
'GEGGG......................',
'NGGGGGGGGGGGGGGGG..........',
'.WGGGGGGGGGGGGGGGGGGG......',
'..CCCGGGGGGGGGGGGGGGGGGFF..',
'...CCCCCCCCCGGGGGGGGGGG.FFF',
'.....FF........FFF.........'];
const ROBBE_PAL={G:'#7a8590',C:'#a8b4c0',F:'#5a6570',W:'#d0d8e0',E:'#1a1410',N:'#1a1410'};
export const robbeNeu=(o,b)=>stelle(o,b?verschiebe(ROBBE,0,6,-3):ROBBE,ROBBE_PAL,1);

/* Krabbe, von vorn */
const KRABBE=['..C........C..','.CC........CC.','..C..E..E..C..','...C.E..E.C...','...RRRRRRRR...','..RRrrrrrrRR..','.RRRRRRRRRRRR.','..RRRRRRRRRR..','.L.L.L..L.L.L.','L.L.L....L.L.L'];
const KRABBE_UNTEN=['..............','..............','.....E..E.....','CC...E..E...CC','CCCRRRRRRRRCCC','..RRrrrrrrRR..','.RRRRRRRRRRRR.','..RRRRRRRRRR..','.L.L.L..L.L.L.','L.L.L....L.L.L'];
export const krabbeNeu=(o,b)=>stelle(o,b?KRABBE:KRABBE_UNTEN,{C:'#d8502c',R:'#d8502c',r:'#f2a080',L:'#b8402c',E:'#1a1410'});

/* Schildkröte */
const SCHILD=[
'......PPPPPP......',
'....PpPPpPPpPP....',
'...PPPpPPPpPPPP...',
'..PpPPPpPPPPpPPP..',
'.GGRRRRRRRRRRRRRR.',
'GEGG.LL......LL...',
'GGG..LL......LL...'];
const SCHILD_PAL={P:'#5a7a3a',p:'#8a6a3a',R:'#4a6a30',G:'#8a9a5a',L:'#8a9a5a',E:'#1a1410'};
export const schildNeu=(o,b)=>stelle(o,b?SCHILD.map((z,i)=>i>=4&&i<=6?(i===4?'.':'')+z.slice(1):z).map((z,i)=>i===5?'GEGG'+z.slice(4):i===6?'GGG.'+z.slice(4):z):SCHILD,SCHILD_PAL,b?-.5:0);

/* Yeti */
const YETI=[
'.....wWWWWWw.....',
'....WWWWWWWWW....',
'...WWWWWWWWWWW...',
'...WWFFFFFFFWW...',
'...WFFEFFFEFFW...',
'...WFFFFFFFFFW...',
'...WWFFMMMFFWW...',
'....WWFFFFFWW....',
'..wWWWWWWWWWWWw..',
'.WWWWWWWWWWWWWWW.',
'WWWWWWWWWWWWWWWWW',
'WWW.WWWWWWWWW.WWW',
'WWW.WWwWWWwWW.WWW',
'WWW.WWWWWWWWW.WWW',
'WWW.WwWWWWWwW.WWW',
'WWW.WWWWWWWWW.WWW',
'FFF.WWWWwWWWW.FFF',
'FF..WWWWWWWWW..FF',
'....WWWWWWWWW....',
'....wWWWWWWWw....',
'....WWWW.WWWW....',
'....WWWW.WWWW....',
'....WWWW.WWWW....',
'...FFFFF.FFFFF...'];
const YETI_WINKT=YETI.map((z,i)=>i>=9&&i<=17?z.slice(0,14)+'...':z).map((z,i)=>i>=2&&i<=8?z.slice(0,14)+['.WW','WWW','WWW','WWW','FFF','FF.','.WW'][i-2]:z);
const YETI_PAL={W:'#f4f6f8',w:'#dfe6ec',F:'#7ab0d0',M:'#4a6a8a',E:'#1a1410'};
export const yetiNeu=(o,b)=>stelle(o,b?YETI_WINKT:YETI,YETI_PAL,0);
