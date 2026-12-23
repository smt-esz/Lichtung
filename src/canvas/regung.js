/* Paket 19: Wie sich etwas bewegt, wenn man es antippt. Reine Logik, in Node testbar.
   regungVon(ding) sagt die Art der Bewegung, verlauf(art, p) sagt für einen Zeitpunkt p (0 bis 1), wo die Figur steht.
   Gezeichnet wird in karte.js. Pixel bleiben auf geraden Zahlen, damit nichts unscharf wird. */
import {artVon} from './bewegung.js';

/* Große, schwere Tiere stampfen. Wer hoppelt, hoppelt. */
const SCHWER=new Set(['Islandpferd','Hirsch','Wildschwein','Dromedar','Heidschnucken','Kuh','Yeti','Brachiosaurus','Argentinosaurus','Lessemsaurus','Triceratops','Stegosaurus','Tyrannosaurus','Ankylosaurus','Parasaurolophus','Drache','Eisdrache','Eisriese','Baumtroll',
  'Riesenschildkröte','Deinosuchus','Steinbock','Elfenhirsch','Einhorn','Wasserpferd','Reh','Goldschaf','Schafe','Ziege']);
const HOPPELT=new Set(['Eichhörnchen','Moorfrosch','Hase','Feldhase','Schneehase','Mondhase','Frosch','Beelzebufo','Froschkönig','Kröte mit Krone','Kobold','Murmeltier','Compsognathus']);
const SPRINGT=new Set(['Delfin']);
/* Hühner, Störche und Reiher flattern kurz auf, obwohl sie meist laufen */
const FLATTERT=new Set(['Birkhuhn','Wegekuckuck','Kranich','Hühner','Storch','Reiher','Pelikan','Ente','Schwan']);
const BLAEST=new Set(['Wal']);

/* Dauer einer Bewegung in Millisekunden */
export const DAUER={huepfen:760,hoppeln:900,stampfen:820,flattern:1000,tauchen:1100,springen:1300,blasen:1300,trippeln:800,
  wackeln:760,wiegen:900,puffen:900,oeffnen:760,keine:0};

export function regungVon(d){
  if(d.art==='heim')return 'keine';
  if(d.art==='tier'){
    /* Spuren und Unterschlupf sind noch kein Tier: sie wackeln wie ein Ding */
    if(d.stufe!=null&&d.stufe<2)return 'wackeln';
    if(SPRINGT.has(d.name))return 'springen';
    if(d.name==='Igel')return 'trippeln';
    if(FLATTERT.has(d.name))return 'flattern';
    if(BLAEST.has(d.name))return 'blasen';
    if(SCHWER.has(d.name))return 'stampfen';
    if(HOPPELT.has(d.name))return 'hoppeln';
    const a=artVon(d.name);
    if(a==='flug'||a==='seevogel')return 'flattern';
    if(a==='wasser'||a==='tief'||a==='schwimmt')return 'tauchen';
    if(a==='strand')return 'trippeln';
    return 'huepfen';
  }
  if(d.art==='bauwerk'||d.art==='pfad')return 'puffen';
  if(d.art==='pflanze')return 'wiegen';
  return 'wackeln';
}

const gerade=v=>Math.round(v/2)*2;

/* Wo die Figur bei p steht: dx, dy (Kartenpixel), dreh (Winkel), spiegeln (dreht sich um), sicht (Deckkraft) */
export function verlauf(art,p){
  const r={dx:0,dy:0,dreh:0,spiegeln:false,sicht:1};
  const S=Math.sin,PI=Math.PI;
  switch(art){
    case 'huepfen':r.dy=-gerade(Math.abs(S(p*PI*2))*6);r.spiegeln=p>.25&&p<.75;break;
    case 'hoppeln':r.dx=gerade(S(p*PI)*10);r.dy=-gerade(Math.abs(S(p*PI*3))*5);r.spiegeln=p>.5;break;
    case 'stampfen':{const k=p<.5?p*2:(p-.5)*2;r.dy=-gerade(S(k*PI)*2);r.dx=p>.15&&p<.85?(Math.floor(p*20)%2?2:-2)*(1-p):0;r.dx=gerade(r.dx);break}
    case 'flattern':r.dy=-gerade(S(p*PI)*12);r.dx=gerade(S(p*PI*2)*3);r.spiegeln=Math.floor(p*14)%2===1&&p<.8;break;
    case 'tauchen':{const t=S(p*PI);r.dy=gerade(t*6);r.sicht=1-t*.85;break}
    case 'springen':r.dx=gerade((p-.5)*20);r.dy=-gerade(S(p*PI)*20);r.dreh=(p-.5)*1.1;r.spiegeln=true;break;
    case 'blasen':r.dy=-gerade(S(Math.min(1,p*2.5)*PI)*2);break;
    case 'trippeln':r.dx=gerade(S(p*PI*2)*6);break;
    case 'wiegen':r.dreh=S(p*PI*3)*.12*(1-p);break;
    case 'puffen':r.dy=p<.2?-gerade(S(p/.2*PI)*2):0;break;
    case 'oeffnen':r.dy=-gerade(S(Math.min(1,p*2)*PI)*4);r.dreh=S(p*PI*6)*.05*(1-p);break;
    case 'wackeln':r.dreh=S(p*PI*5)*.09*(1-p);break;
  }
  return r;
}

/* Kleine Teilchen zur Bewegung: Spritzer, Staub, Fontäne, Rauch, Funken. Relativ zum Fußpunkt (oben: Höhe der Figur, negativ).
   Gibt eine Liste {x,y,farbe,alpha} zurück, je 2 mal 2 Pixel. */
export function teilchen(art,p,oben=-16){
  const out=[];
  const spritzer=(t,stark,mitte)=>{for(let i=0;i<6;i++){const w=(i/5-.5)*2,h=S1(t)*stark;out.push({x:mitte+gerade(w*8*t+w*2),y:-gerade(h*(1-Math.abs(w)*.5)),farbe:i%2?'#e8f6ff':'#a9dcef',alpha:1-t})}};
  switch(art){
    /* Absprung hinten, Eintauchen vorn (x wird in karte.js nach der Blickrichtung gespiegelt) */
    case 'springen':
      if(p<.3)spritzer(p/.3,8,-10);
      if(p>.7)spritzer((p-.7)/.3,6,10);
      break;
    case 'tauchen':{const t=p;const rad=2+t*10;for(let i=0;i<10;i++){const a=i/10*Math.PI*2;out.push({x:gerade(Math.cos(a)*rad),y:gerade(Math.sin(a)*rad*.45),farbe:'#d8f1fb',alpha:(1-t)*.8})}break}
    case 'blasen':{for(let i=0;i<10;i++){const a=(p*1.4-i*.06);if(a<0||a>1)continue;const w=((i%5)/4-.5)*2;
      out.push({x:gerade(w*a*7),y:oben-gerade(a*20),farbe:i%2?'#ffffff':'#cfeefa',alpha:(1-a)*.95})}break}
    case 'stampfen':{for(let i=0;i<6;i++){const a=(p*2)%1,w=(i/5-.5)*2;out.push({x:gerade(w*(6+a*8)),y:-gerade(a*4),farbe:'#c9b28a',alpha:(1-a)*.7})}break}
    case 'puffen':{for(let i=0;i<7;i++){const a=Math.min(1,Math.max(0,p*1.3-i*.05)),w=((i*3)%7/6-.5)*2;
      out.push({x:gerade(w*(4+a*9)),y:oben-gerade(a*14)+4,farbe:i%2?'#eeeae2':'#d6d0c4',alpha:(1-a)*.85})}break}
    case 'flattern':{if(p<.5)for(let i=0;i<3;i++){const a=p*2,w=(i-1);out.push({x:gerade(w*6+a*w*4),y:gerade(a*6)-2,farbe:'#f2efe6',alpha:(1-a)*.7})}break}
    case 'oeffnen':{for(let i=0;i<6;i++){const a=(p*1.3+i/6)%1;out.push({x:gerade(Math.sin(i*2.4+p*3)*8),y:oben-gerade(a*22),farbe:i%2?'#fff3c4':'#ffe08a',alpha:(1-a)*.9})}break}
  }
  return out;
}
const S1=t=>Math.sin(t*Math.PI);
