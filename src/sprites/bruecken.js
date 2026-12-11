/* Brücken quer (Paket 25, Sinn der Orte). Die Brücken der Welten führen von links nach rechts über Wasser, das von oben nach unten
   läuft. Läuft ein Fluss von links nach rechts, führt die Brücke vom Fußpunkt nach oben über das Wasser, so weit wie das Wasser
   breit ist (info.quer, in Kacheln). Sie bringt kein Wasser mit, sie steht immer über echtem Wasser.
   Gleiche Stufen wie jedes Bauwerk: Grund (Widerlager), Wände (Pfähle und Balken), Dach (Belag), fertig (Geländer).
   Einheiten wie im Pinsel: 2 Pixel, eine Kachel sind 16 Einheiten, Fußpunkt (0,0) am unteren Ende. */
import {HOLZ as H,STEIN as S} from './farben.js';

const ART={'Holzbrücke':'holz','Trollbrücke':'troll','Steinbrücke':'stein','Furt aus Steinen':'tritt','Steinpfad im Sumpf':'tritt','Hängebrücke zur Insel':'seil'};
export const querArt=name=>ART[name]??null;
const MOOS='#5e7a3a',MOOSL='#7c9a4a',TROLL={m:'#7d7a70',d:'#56534b',l:'#9c988c'};

const SCHATTEN='rgba(16,32,36,.3)';
/* Widerlager: ein flacher Steinsockel an beiden Enden */
function widerlager(o,y,f){o.R(-7,y-3,14,3,f.m);o.R(-7,y-3,14,.5,f.l);o.R(-7,y-.5,14,.5,f.d);for(let x=-5;x<7;x+=4)o.R(x,y-2.5,.5,2,f.d)}
function pfaehle(o,L){for(let y=-5;y>-L+4;y-=6)for(const x of [-5.5,4.5]){o.R(x,y-3,1,3,H.postD);o.R(x,y-3,.4,3,H.post)}}
function balken(o,L){for(const x of [-6,5]){o.R(x,-L+2,1,L-3,H.postD);o.R(x,-L+2,.5,L-3,H.post)}}
function bohlen(o,L,luecke=0){for(let y=-2.5,i=0;y>-L+2;y-=2,i++){if(luecke&&i%2)continue;
  o.R(-5.5,y-1.5,11,1.6,i%2?H.plank2:H.plank);o.R(-5.5,y-1.5,11,.4,H.plankL);o.P(-4.5,y-.8,H.plankD);o.P(4,y-.8,H.plankD)}}
function gelaender(o,L){for(const x of [-6.5,5.5]){for(let y=-3;y>-L+2;y-=6){o.R(x,y-4,1,4,H.postD)}o.R(x,-L+1,1,L-3,H.postL);o.R(x+.5,-L+1,.5,L-3,H.postD)}}
function steinBogen(o,L,f){o.R(-6,-L+2,12,L-3,f.m);for(let y=-3,r=0;y>-L+2;y-=2.5,r++){o.R(-6,y,12,.5,f.d);for(let x=-5+(r%2)*2;x<6;x+=4)o.R(x,y-2,.5,2,f.d)}
  o.R(-6,-L+2,.5,L-3,f.l)}
function bruestung(o,L,f){for(const x of [-7,6]){o.R(x,-L+1,1.5,L-2,f.d);o.R(x,-L+1,1.5,.5,f.l);for(let y=-2;y>-L+2;y-=3)o.R(x,y,1.5,.5,f.m)}}
function trittsteine(o,L,n){const k=Math.max(2,Math.round(L/5));for(let i=0;i<Math.min(n,k);i++){const y=-3-i*(L-5)/(k-1),x=(i%2?1.5:-1.5);
  o.E(x,y,3.2,2,S.d);o.E(x-.3,y-.4,2.6,1.4,S.m);o.P(x-1,y-1,S.ll)}}
function seile(o,L){for(const x of [-6,5]){o.R(x,-L,1.2,3,H.postD);o.R(x,-3,1.2,3,H.postD);o.L(x+.5,-3,x+.5,-L+1,'#b89a68',.5)}}

/* Grafik je Stufe: (o, u, info) wie in bauwerke.js. Die untere Ebene zeigt nur einen weichen Schatten der Brücke auf dem Wasser. */
export function querStufe(name,stufe){
  const art=querArt(name);if(!art)return null;
  return (o,u,info)=>{const L=Math.max(20,Math.round((info?.quer??2)*16));
    u.R(-4,-L+3,12,L-4,SCHATTEN);
    if(art==='tritt'){trittsteine(o,L,[2,4,6,9][stufe]);if(stufe===3){o.R(-.5,-L+1,1,2,MOOS);o.P(1,-2,MOOSL)}return}
    const f=art==='troll'?TROLL:S;
    widerlager(o,0,f);if(stufe>=0)widerlager(o,-L+3,f);
    if(art==='stein'||art==='troll'){if(stufe>=1)steinBogen(o,L,f);if(stufe>=3){bruestung(o,L,f);if(art==='troll')for(let y=-6;y>-L+4;y-=7)o.R(-6.5,y,2,1,MOOS)}return}
    if(stufe>=1)pfaehle(o,L);
    if(stufe>=1)balken(o,L);
    if(stufe>=2)bohlen(o,L,art==='seil'?0:0);
    if(stufe>=3){if(art==='seil')seile(o,L);else gelaender(o,L)}
  };
}
