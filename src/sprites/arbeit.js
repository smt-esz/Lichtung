/* Arbeitsfigur (Paket 5): Wo heute an einem Bauwerk oder am Pfad gearbeitet wird, steht eine kleine Figur und hämmert,
   wie im Stiltest. Drei Bilder (ausholen, schlagen, Pause), einmal vorgezeichnet. Späne fliegen beim Schlag.
   Bei reduzierter Bewegung steht die Figur still in der Pause. Das Ergebnis ist erst am nächsten Morgen zu sehen. */
import {spriteBild,stempel} from './pinsel.js';
import {HOLZ} from './farben.js';

const O='#2a2320',HAUT='#e2b48e',HOSE='#3d4a66',HOSE2='#2f3a52',STIEFEL='#3a2a20',STIEL='#8a5a30',EISEN='#5e6266';

function figur(o,phase,winter){
  const hemd=winter?['#3f6a7a','#2f5260']:['#c0643c','#9a4c2e'],hut=winter?'#c24a3a':'#d9b45a';
  o.R(-2,-1.5,2,1.5,STIEFEL);o.R(.5,-1.5,2,1.5,STIEFEL);
  o.R(-2,-6,2,4.5,HOSE);o.R(.5,-6,2,4.5,HOSE2);
  o.R(-2.5,-11,5,5,hemd[0]);o.R(1,-11,1.5,5,hemd[1]);o.R(-2.5,-6.5,5,.5,STIEFEL);
  o.R(-2,-15,4,4,HAUT);o.P(-1.5,-13,O);o.R(1,-15,1,2.5,'#5a3a24');
  if(winter){o.R(-2,-17,4,2,hut);o.R(-.5,-17.5,1,.5,'#f4f8fb');o.R(-2.5,-11,5,1.5,hut);o.R(1.5,-10,1,2.5,hut)}
  else{o.R(-2,-16,4,1.5,hut);o.R(-3.5,-15,1.5,.5,hut)}
  if(phase==='hoch'){o.R(-1,-14,1.5,3.5,hemd[0]);o.R(-1,-15.5,1.5,1.5,HAUT);o.L(-.5,-15.5,1.5,-19,STIEL,.5);o.R(1,-20.5,3,1.5,EISEN)}
  else if(phase==='schlag'){o.R(-5.5,-10.5,3,1.5,hemd[0]);o.R(-6.5,-10.5,1.5,1.5,HAUT);o.R(-8,-10,1.5,.5,STIEL);o.R(-8.5,-11.5,1.5,3,EISEN)}
  else{o.R(-1.5,-10.5,1.5,4,hemd[0]);o.R(-1.5,-6.5,1.5,1,HAUT);o.R(-1.5,-5.5,.5,3,STIEL);o.R(-2.5,-2.5,2,1.5,EISEN)}
}
const bild=(phase,winter)=>spriteBild(`arbeit|${phase}|${winter?1:0}`,o=>figur(o,phase,winter),{b:32,h:32,fuss:2});

/* c: Kontext in Kartenpixeln, a: {x, y} Fußpunkt der Figur, z: Zeit in Sekunden, still: reduzierte Bewegung */
export function zeichneArbeit(c,a,z,still,winter=false){
  const t=z+(a.versatz||0);
  const arbeitet=(t%7)<5,ph=(t%.8)/.8;
  const phase=still||!arbeitet?'pause':ph<.5?'hoch':'schlag';
  stempel(c,bild(phase,winter),a.x,a.y);
  if(phase==='schlag'){const p=(ph-.5)*2;
    for(let i=0;i<3;i++){const vx=(4+i*3),vy=-(10+i*4),x=a.x-16+vx*p*2,y=a.y-21+(vy*p+20*p*p)*2;c.fillStyle=HOLZ.plankL;c.fillRect(Math.round(x),Math.round(y),2,2)}}
}
