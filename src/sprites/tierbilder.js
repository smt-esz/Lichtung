import {pixel} from './neustil.js';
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
export function fuchsNeu(o,b){
  if(b)pixel(o,4.5,-10,FUCHS_SCHWANZ[1],FUCHS_PAL);else pixel(o,5,-6.5,FUCHS_SCHWANZ[0],FUCHS_PAL);
  pixel(o,-11,-10.5,FUCHS,FUCHS_PAL);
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
export function rehNeu(o,b){
  pixel(o,-13,-10.5,REH_KOERPER,REH_PAL);
  if(b)pixel(o,-12,-10,REH_KOPF[1],REH_PAL);else pixel(o,-13,-20,REH_KOPF[0],REH_PAL);
}
