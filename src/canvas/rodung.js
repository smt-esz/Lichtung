/* Rodung (Paket 15b). Führt ein Weg durch ein Waldstück, liegt er nicht über den Baumkronen, sondern in einer Schneise.
   Der Boden hat dafür zwei Fassungen (boden.js): mit Wald und ohne (Waldboden). Entlang jedes Wegs wird ein Streifen
   aus der Fassung ohne Wald eingesetzt, nur dort, wo vorher Wald oder eine Krone war. Felder, Wiese und Wasser bleiben,
   wie sie sind. Die Kante franst etwas aus, die angeschnittenen Kronen bekommen einen dunklen Rand, und am Rand der
   Schneise stehen ein paar Baumstümpfe. Gerechnet wird in Einheiten zu 2 Pixeln, damit es nach Pixeln aussieht.
   Nur Zeichnung: Wachstum, Plätze und Wege selbst bleiben unverändert. */
import {GEBIET_B,GEBIET_H} from './lage.js';
import {hash} from './rauschen.js';
import {baum as baumZeichnen} from '../sprites/krone.js';

const UB=GEBIET_B/2,UH=GEBIET_H/2;
/* Breite der Schneise in Pixeln: der Weg selbst und ein schmaler Rand, je nach Wegart */
export const SCHNEISE={schotter:26,pflaster:26,trampel:18,spur:14};

/* gc: Kontext des Gebiets (Boden mit allem, was schon darauf gezeichnet ist). bild, frei: die zwei Fassungen des Bodens.
   boden: {bild, frei} aus erzeugeBoden. streifen: [{punkte (Pixel), breite}]. saat: Zahl für den festen Zufall.
   Ergebnis: {maske: Uint8Array der gerodeten Einheiten, anzahl, kronen: Bild der entfernten Kronen (für die Animation)} */
export function roden(gc,boden,streifen,saat=0){
  const {bild,frei}=boden;
  const leer={maske:new Uint8Array(UB*UH),anzahl:0,kronen:null};
  if(!streifen.length||!frei)return leer;
  const m=document.createElement('canvas');m.width=UB;m.height=UH;
  const mc=m.getContext('2d');mc.lineCap='round';mc.lineJoin='round';mc.strokeStyle='#fff';
  for(const s of streifen){if(s.punkte.length<2)continue;mc.lineWidth=s.breite/2;mc.beginPath();
    s.punkte.forEach(([x,y],i)=>i?mc.lineTo(x/2,y/2):mc.moveTo(x/2,y/2));mc.stroke()}
  const ma=mc.getImageData(0,0,UB,UH).data;
  const lies=c=>c.getContext('2d').getImageData(0,0,GEBIET_B,GEBIET_H).data;
  /* Die zwei Fassungen werden nur einmal gelesen und am Boden gemerkt (sonst warnt der Browser bei jedem Neuaufbau) */
  boden.daten??={B:lies(bild),F:lies(frei)};
  /* Wo vorher Wald oder eine Krone war: die zwei Fassungen unterscheiden sich (einmal gerechnet, am Boden gemerkt) */
  if(!boden.daten.bewaldet){const {B,F}=boden.daten,bw=new Uint8Array(UB*UH);
    for(let u=0;u<UB*UH;u++){const i=(((u/UB)|0)*2*GEBIET_B+(u%UB)*2)*4;
      if(Math.abs(B[i]-F[i])+Math.abs(B[i+1]-F[i+1])+Math.abs(B[i+2]-F[i+2])>6)bw[u]=1}
    boden.daten.bewaldet=bw}
  const bewaldet=boden.daten.bewaldet;
  const maske=new Uint8Array(UB*UH);let anzahl=0;
  for(let u=0;u<UB*UH;u++){if(!bewaldet[u])continue;const al=ma[u*4+3]/255;if(!al)continue;
    const ux=u%UB,uy=(u/UB)|0,schwelle=.3+hash(ux>>1,uy>>1,saat+71)*.45;   // ausgefranste Kante
    if(al>schwelle){maske[u]=1;anzahl++}}
  /* Seit Paket 26 (Bild des Nutzers vom 2026-12-12: Kronen waagerecht zerteilt): ein Baum, der die Schneise berührt, fällt ganz.
     Bäume dahinter, die er verdeckt hat, werden an der frei gewordenen Stelle neu gezeichnet. Die Bäume kommen aus boden.waldbaeume. */
  const schneise=maske.slice();   // die Schneise allein, für den dunklen Rand
  const fall=ganzeBaeume(boden,ma,maske);anzahl+=fall.dazu;
  if(!anzahl)return leer;
  /* Zwei kleine Masken in Einheiten: die Schneise und ihr Rand (angeschnittene Kronen werden dunkler).
     Eingesetzt wird nur mit Zeichenbefehlen, die Fläche des Gebiets wird nicht ausgelesen. */
  const maskeBild=(test,farbe)=>{const c=document.createElement('canvas');c.width=UB;c.height=UH;const x=c.getContext('2d'),I=x.createImageData(UB,UH),d=I.data;
    for(let u=0;u<UB*UH;u++)if(test(u)){d[u*4]=farbe[0];d[u*4+1]=farbe[1];d[u*4+2]=farbe[2];d[u*4+3]=farbe[3]}x.putImageData(I,0,0);return c};
  const mk=maskeBild(u=>maske[u],[255,255,255,255]);
  /* Der dunkle Rand nur, wo die Schneise selbst an Wald grenzt, nicht an der Kante eines gefallenen Baums (Paket 26) */
  const rk=maskeBild(u=>{if(maske[u]||!bewaldet[u])return false;const ux=u%UB,uy=(u/UB)|0;
    return (ux>0&&schneise[u-1])||(ux<UB-1&&schneise[u+1])||(uy>0&&schneise[u-UB])||(uy<UH-1&&schneise[u+UB])},[0,0,0,115]);
  const ausschnitt=quelle=>{const c=document.createElement('canvas');c.width=GEBIET_B;c.height=GEBIET_H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
    x.drawImage(quelle,0,0);x.globalCompositeOperation='destination-in';x.drawImage(mk,0,0,GEBIET_B,GEBIET_H);return c};
  const kc=ausschnitt(bild);
  const glatt=gc.imageSmoothingEnabled;gc.imageSmoothingEnabled=false;
  gc.drawImage(ausschnitt(frei),0,0);gc.drawImage(rk,0,0,GEBIET_B,GEBIET_H);gc.imageSmoothingEnabled=glatt;
  /* Baumstümpfe am Rand der Schneise, nicht zu dicht */
  const stuempfe=[];
  for(let u=0;u<UB*UH;u++){if(!maske[u])continue;const ux=u%UB,uy=(u/UB)|0;if(ux<3||uy<3||ux>UB-4||uy>UH-4)continue;
    let wald=0;for(let d=2;d<=3;d++)wald+=bewaldet[u-d]&&!maske[u-d]?1:0,wald+=bewaldet[u+d]&&!maske[u+d]?1:0,wald+=bewaldet[u-d*UB]&&!maske[u-d*UB]?1:0,wald+=bewaldet[u+d*UB]&&!maske[u+d*UB]?1:0;
    if(!wald||hash(ux,uy,saat+72)>.09)continue;
    if(stuempfe.some(([x,y])=>Math.abs(x-ux)+Math.abs(y-uy)<14))continue;
    if(!maske[u+1]||!maske[u+UB]||!maske[u+UB+1])continue;
    stuempfe.push([ux,uy])}
  for(const [ux,uy] of stuempfe){const x=ux*2,y=uy*2;
    gc.fillStyle='rgba(0,0,0,.22)';gc.fillRect(x+2,y+4,6,2);
    gc.fillStyle='#3b2a19';gc.fillRect(x,y,6,4);gc.fillRect(x+2,y-2,2,2);
    gc.fillStyle='#8a6a40';gc.fillRect(x+2,y,2,2);gc.fillStyle='#b08a58';gc.fillRect(x+2,y,2,1)}
  /* Bäume, die stehen bleiben und in die frei gewordene Fläche ragen, darüber neu (nur dort, in ihrer Reihenfolge) */
  if(maske.nach){const c=document.createElement('canvas');c.width=UB;c.height=UH;c.getContext('2d').putImageData(maske.nach,0,0);
    const g2=gc.imageSmoothingEnabled;gc.imageSmoothingEnabled=false;gc.drawImage(c,0,0,GEBIET_B,GEBIET_H);gc.imageSmoothingEnabled=g2;delete maske.nach}
  return {maske,anzahl,kronen:kc,faellt:fall.faellt,gefallen:fall.gefallen,angeschnitten:fall.angeschnitten};
}

/* Pixel eines Baums in Einheiten: [Einheit, r, g, b], am Boden gemerkt */
function pixelVon(boden,i,b){
  const m=(boden.daten.baumPixel??=new Map());let p=m.get(i);if(p)return p;p=[];
  baumZeichnen((x,y,f)=>{if(x<0||y<0||x>=UB||y>=UH)return;p.push(y*UB+x,parseInt(f.slice(1,3),16),parseInt(f.slice(3,5),16),parseInt(f.slice(5,7),16))},
    b.x,b.y,b.r,b.art,b.s,{stufe:b.stufe,schnee:b.schnee,stamm:b.stamm??true});
  m.set(i,p);return p}
/* Welche Bäume die Schneise berühren (Deckkraft des Streifens über der Hälfte): sie fallen ganz, ihre Pixel kommen zur Maske.
   Was danach von stehenden Bäumen in der Maske liegt, merkt sich die Maske als Bild (maske.nach). Ergebnis: neu gerodete Einheiten. */
function ganzeBaeume(boden,ma,maske){
  const baeume=boden.waldbaeume;if(!baeume?.length)return {dazu:0,gefallen:0,angeschnitten:0};
  const faellt=new Uint8Array(baeume.length);let dazu=0,fiel=false;
  baeume.forEach((b,i)=>{const R=b.r*1.6+3,x0=Math.max(0,Math.floor(b.x-R)),x1=Math.min(UB-1,Math.ceil(b.x+R)),y0=Math.max(0,Math.floor(b.y-b.r*3.6-3)),y1=Math.min(UH-1,Math.ceil(b.y+3));
    let nah=false;for(let y=y0;y<=y1&&!nah;y+=2)for(let x=x0;x<=x1;x+=2)if(ma[(y*UB+x)*4+3]>128){nah=true;break}
    if(!nah)return;const p=pixelVon(boden,i,b);
    for(let k=0;k<p.length;k+=4)if(ma[p[k]*4+3]>128){faellt[i]=1;fiel=true;break}});
  if(!fiel)return {dazu:0,gefallen:0,angeschnitten:0};
  baeume.forEach((b,i)=>{if(!faellt[i])return;const p=pixelVon(boden,i,b);for(let k=0;k<p.length;k+=4)if(!maske[p[k]]){maske[p[k]]=1;dazu++}});
  const nach=new ImageData(UB,UH),d=nach.data;let etwas=false;
  baeume.forEach((b,i)=>{if(faellt[i])return;const R=b.r*1.6+3,x0=Math.max(0,Math.floor(b.x-R)),x1=Math.min(UB-1,Math.ceil(b.x+R)),y0=Math.max(0,Math.floor(b.y-b.r*3.6-3)),y1=Math.min(UH-1,Math.ceil(b.y+3));
    let nah=false;for(let y=y0;y<=y1&&!nah;y++)for(let x=x0;x<=x1;x++)if(maske[y*UB+x]){nah=true;break}
    if(!nah)return;const p=pixelVon(boden,i,b);
    for(let k=0;k<p.length;k+=4){const u=p[k];if(!maske[u])continue;d[u*4]=p[k+1];d[u*4+1]=p[k+2];d[u*4+2]=p[k+3];d[u*4+3]=255;etwas=true}});
  if(etwas)maske.nach=nach;
  /* Zur Probe (Test): ein stehender Baum mit einem Pixel in der Schneise wäre angeschnitten */
  let angeschnitten=0;baeume.forEach((b,i)=>{if(faellt[i]||!boden.daten.baumPixel.has(i))return;const p=boden.daten.baumPixel.get(i);
    for(let k=0;k<p.length;k+=4)if(ma[p[k]*4+3]>128){angeschnitten++;break}});
  return {dazu,faellt,gefallen:faellt.reduce((a,x)=>a+x,0),angeschnitten}}

/* Gemerkte Rodung als kurzer Text: Lauflängen der Maske, abwechselnd frei und gerodet, in Basis 36 */
export const alsText=maske=>{const r=[];let v=0,n=0;for(const b of maske){if(b===v)n++;else{r.push(n.toString(36));v=b;n=1}}r.push(n.toString(36));return r.join('.')};
export function ausText(text,laenge=UB*UH){const m=new Uint8Array(laenge);if(!text)return m;let i=0,v=0;
  for(const t of text.split('.')){const n=parseInt(t,36)||0;if(v)m.fill(1,i,Math.min(laenge,i+n));i+=n;v^=1}return m}

/* Was neu gerodet ist: Kronen nur dort, wo vorher kein Wald gerodet war. Ergebnis {bild, daten} oder null */
export function neueKronen(r,vorher){
  if(!r.kronen)return null;let neu=0;
  const c=document.createElement('canvas');c.width=GEBIET_B;c.height=GEBIET_H;const x=c.getContext('2d');
  x.drawImage(r.kronen,0,0);const D=x.getImageData(0,0,GEBIET_B,GEBIET_H),d=D.data;
  for(let u=0;u<UB*UH;u++){if(!r.maske[u])continue;if(vorher[u]){const ux=u%UB,uy=(u/UB)|0;
    for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)d[((uy*2+dy)*GEBIET_B+ux*2+dx)*4+3]=0}else neu++}
  if(neu<12)return null;
  x.putImageData(D,0,0);return {bild:c,daten:d};
}
