/* Drumherum (Paket 26): was mit der Zeit um ein Bauwerk entsteht. Im Stil von 21c bis 21f: in Einheiten zu 2 Pixeln,
   Licht von links oben, Umriss kommt von spriteBild (pinsel.js). Fußpunkt unten in der Mitte einer Kachel (16 px = 8 Einheiten).
   Eine Grafik füllt eine Spalte neben dem Haus: eine Kachel breit, bis zwei Kacheln hoch.
   Der Zaun ums Feld und das breitere Feld liegen flach im Boden (zeichneZaun, zeichneFeld in feld.js). */
import {spriteBild} from './pinsel.js';
import {SCHATTEN} from './farben.js';
import {hash} from '../canvas/rauschen.js';

const HOLZ=['#a77947','#7a5634','#c29262','#583720'];
const STAMM=['#6b4a2c','#4e3420','#86603a'];
const LAUB=['#4f8a3a','#3e7030','#6aa448','#2f5826'];
const ERDE=['#7b5a3a','#68492e','#8e6a45'];

/* Obstbaum: kleiner runder Baum mit Früchten. saat wählt Äpfel, Birnen oder Kirschen und versetzt die Früchte. */
function obstbaum(o,u,saat){
  const frucht=[['#d8432f','#f08060'],['#d9c24a','#f0e080'],['#a8243a','#d85068']][saat%3];
  u.E(0,0,6,1.6,SCHATTEN);
  o.R(-1,-6,2,6,STAMM[0]);o.R(-1,-6,.5,6,STAMM[2]);o.R(.5,-6,.5,6,STAMM[1]);
  o.L(0,-5,-2,-7.5,STAMM[0],.75);o.L(0,-5.5,2,-8,STAMM[0],.75);
  o.D(0,-10.5,5,LAUB[1]);o.D(-1,-11.5,4,LAUB[0]);o.D(-1.8,-12.5,2.4,LAUB[2]);
  o.D(2.5,-9,1.6,LAUB[3]);o.D(-3.5,-8.6,1.2,LAUB[3]);
  for(let i=0;i<6;i++){const x=Math.round((hash(i,saat,71)-.5)*7*2)/2,y=-12.5+Math.round(hash(i,saat,72)*6*2)/2;
    o.R(x,y,1,1,frucht[0]);o.P(x,y,frucht[1])}
}
/* Holzstapel: Scheite mit den hellen Schnittflächen nach vorn, drei Reihen, daneben ein Hackklotz mit Axt */
function holzstapel(o,u){
  u.E(0,0,6.5,1.5,SCHATTEN);
  o.R(-5.5,-6.5,10,6.5,STAMM[1]);
  for(const [r,n] of [[0,4],[1,3],[2,2]])for(let i=0;i<n;i++){const x=-4+r+i*2.5,y=-1.4-r*2.2;
    o.D(x,y,1.25,HOLZ[3]);o.D(x,y,.95,'#d9b47a');o.D(x-.2,y-.2,.45,'#ecd09a');o.P(x+.3,y+.3,'#a7743e')}
  o.R(5,-2.5,2.5,2.5,STAMM[0]);o.E(6.25,-2.5,1.25,.5,'#d9b47a');o.L(5.8,-2.6,7.6,-5,HOLZ[3],.5);o.R(7.3,-5.3,1,.8,'#9aa0a6');
}
/* Beet: zwei Reihen auf dunkler Erde mit Rand aus Brettern, hinten Kohlköpfe, vorn Möhrengrün, dazu ein Stab mit Schild */
function beet(o,u,saat){
  u.R(-5.5,-5,11,5.5,HOLZ[3]);u.R(-5,-4.5,10,4.5,ERDE[1]);u.R(-5,-4.5,10,.5,ERDE[2]);u.R(-5,-2.3,10,.5,ERDE[0]);
  for(let i=0;i<3;i++){const x=-3.4+i*3.3;o.D(x,-3.6,1.3,'#4f8a3a');o.D(x-.3,-3.9,.8,'#8cc05a');o.P(x+.4,-3.3,'#2f5826')}
  for(let i=0;i<5;i++){const x=-4+i*2,n=hash(i,saat,73);o.R(x,-1.6,.5,1,'#6aa448');o.R(x+.5,-2.1,.5,1.2,'#8cc05a');if(n<.5)o.P(x,-.6,'#e0783a')}
  o.R(5.2,-7,.5,7,HOLZ[3]);o.R(4.2,-7.5,2.5,1.5,'#d8d0b0');
}
/* Gatter mit Schaf: kleiner Pferch aus Latten, dahinter ein Schaf */
function gatter(o,u,saat){
  u.E(0,0,6.5,1.6,SCHATTEN);u.R(-5,-5,10,5,'#7fa04a');
  const lr=hash(saat,1,74)<.5?-1:1;
  o.E(lr*1,-3.5,2.6,1.8,'#f0ece0');o.E(lr*1-.5,-4,1.6,1,'#ffffff');o.D(lr*3.4,-4.2,1,'#3a3430');o.P(lr*3.8,-4.5,'#f0ece0');
  o.R(lr*1-1.5,-2,.5,1.5,'#3a3430');o.R(lr*1+1,-2,.5,1.5,'#3a3430');
  for(const x of [-5,-1.7,1.7,5])o.R(x-.5,-5,1,5,HOLZ[1]);
  o.R(-5,-4.2,10,.7,HOLZ[0]);o.R(-5,-2.2,10,.7,HOLZ[0]);o.R(-5,-4.2,10,.25,HOLZ[2]);
}
/* Ruderboot im Wasser, schräg von oben: dunkler Rumpf, helles Innere mit Bank, spitzer Bug rechts. Der Fuß ist die Wasserlinie. */
function boot(o,u){
  u.E(.5,0,7.5,1.5,'rgba(20,40,60,.28)');u.R(-6,.2,2,.5,'rgba(255,255,255,.35)');u.R(5,.4,2,.5,'rgba(255,255,255,.35)');
  o.R(-5.5,-2.5,10,2.5,HOLZ[1]);o.L(4.5,-2.5,7,-3.2,HOLZ[1],1);o.L(4.5,-.5,7,-3,HOLZ[1],1);o.R(-6,-2.5,.5,2,HOLZ[1]);   // Rumpf, Bug, Heck
  o.R(-5.5,-1,10,.5,HOLZ[3]);
  o.R(-5,-4,9.5,1.5,'#c8955c');o.L(4.5,-3.9,6.4,-3.4,'#c8955c',.5);o.R(-5,-4,9.5,.5,'#e0b47a');   // Innenseite und Bordkante
  o.R(-1,-4,1.2,1.5,HOLZ[3]);o.R(2.5,-4,1,1.5,HOLZ[3]);   // Bänke
  o.L(-3,-4.5,-7,-1,'#d8c090',.5);o.R(-7.5,-1.3,1.2,.8,'#d8c090');   // Ruder
}
/* Netze auf einem Gestell aus zwei Pfosten */
function netze(o,u){
  u.E(0,0,6,1.4,SCHATTEN);
  o.R(-5,-11,1,11,HOLZ[1]);o.R(4,-11,1,11,HOLZ[1]);o.R(-5.5,-11,11,1,HOLZ[0]);o.R(-5.5,-11,11,.25,HOLZ[2]);
  for(let y=-10;y<-3;y+=1.5)o.R(-4,y,8,.25,'#c8c0a8');
  for(let x=-4;x<=4;x+=1.5){o.R(x,-10,.25,6.5+Math.abs(x)*.3,'#c8c0a8')}
  o.D(-2,-4.5,.6,'#e0783a');o.D(2.5,-5,.6,'#e0783a');   // Schwimmer
}
/* Zwei Fässer, eins steht, eins liegt */
function faesser(o,u){
  u.E(0,0,6,1.4,SCHATTEN);
  o.R(-4.5,-6,4,6,HOLZ[1]);o.R(-4.5,-6,1,6,HOLZ[2]);o.E(-2.5,-6,2,.7,HOLZ[0]);o.R(-4.5,-4.6,4,.5,'#4a4a4a');o.R(-4.5,-1.6,4,.5,'#4a4a4a');
  o.E(2.5,-1.8,3,1.8,HOLZ[1]);o.E(2.5,-2.3,2.6,1,HOLZ[2]);o.R(1,-3.6,.5,3.6,'#4a4a4a');o.R(4,-3.6,.5,3.6,'#4a4a4a');o.D(5.3,-1.8,1.4,HOLZ[0]);o.D(5.3,-1.8,.5,HOLZ[3]);
}
/* Zwei Bienenkörbe aus Stroh auf einer Bank */
function bienenkoerbe(o,u,saat){
  u.E(0,0,6,1.4,SCHATTEN);
  o.R(-5,-2,10,1,HOLZ[0]);o.R(-4.5,-1,.8,1,HOLZ[3]);o.R(3.7,-1,.8,1,HOLZ[3]);
  for(const x of [-2.5,2.5]){o.E(x,-4.5,2.3,2.6,'#c89a48');o.E(x-.6,-5.2,1.2,1.4,'#e0bc68');
    for(let y=-6;y<-2;y+=1)o.R(x-2,y,4,.25,'#a07a34');o.R(x-.5,-2.6,1,.6,'#3a2a18')}
  o.P(-.2,-8,'#2a2418');o.P(1.2,-7.4,'#e8c040');o.P(4.4,-8.4,'#2a2418');   // Bienen
  if(hash(saat,2,75)<.5)o.P(-4.2,-7.6,'#e8c040');
}

const ZEICHNE={obstbaum,holzstapel,beet,gatter,boot,netze,faesser,bienenkoerbe};
/* teil: Name aus growth/drumherum.js. Ergebnis: spriteBild oder null */
export function drumherumBild(teil,saat=0){
  const z=ZEICHNE[teil];if(!z)return null;
  const s=teil==='obstbaum'||teil==='beet'||teil==='gatter'||teil==='bienenkoerbe'?saat%6:0;
  return spriteBild(`drumherum|${teil}|${s}`,(o,u)=>z(o,u,s),{b:20,h:20,fuss:3});
}

/* Zaun um ein Feld, flach in den Boden gezeichnet (Pixel). Pfosten alle 8 px, zwei Latten. Vorn (unten) mit Lücke als Tor. */
export function zeichneZaun(c,x,y,b,h,saat=0){
  const post=(px,py)=>{c.fillStyle=HOLZ[3];c.fillRect(px-1,py-6,4,7);c.fillStyle=HOLZ[1];c.fillRect(px,py-6,2,6);c.fillStyle=HOLZ[2];c.fillRect(px,py-6,1,1)};
  const latte=(x0,x1,py)=>{c.fillStyle=HOLZ[3];c.fillRect(x0,py-1,x1-x0,3);c.fillStyle=HOLZ[0];c.fillRect(x0,py,x1-x0,1)};
  const senk=(px,y0,y1)=>{c.fillStyle=HOLZ[3];c.fillRect(px-1,y0,4,y1-y0);c.fillStyle=HOLZ[1];c.fillRect(px,y0,2,y1-y0)};
  const tor=Math.floor(b/16/2)*16+x;   // Lücke vorn in der Mitte, eine halbe Kachel breit
  /* hinten */
  latte(x,x+b,y+1);latte(x,x+b,y+4);for(let px=x;px<=x+b;px+=8)post(px,y+5);
  /* Seiten */
  senk(x,y+2,y+h);senk(x+b-2,y+2,y+h);
  /* vorn mit Tor */
  for(const [a,e] of [[x,tor],[tor+8,x+b]]){if(e<=a)continue;latte(a,e,y+h-4);latte(a,e,y+h-1);for(let px=a;px<=e;px+=8)post(Math.min(px,x+b-2),y+h)}
  if(hash(saat,3,76)<.5){c.fillStyle='#b8a070';c.fillRect(tor+1,y+h-5,6,1)}   // offenes Tor: eine Latte liegt im Gras
}
