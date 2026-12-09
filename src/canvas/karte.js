/* Die Karte (Paket 4): alle erschlossenen Gebiete, was dort gewachsen ist und wo heute gearbeitet wird.

   Ebenen, von unten nach oben:
   1. Boden     je Gebiet einmal berechnet (boden.js), außerhalb der Gebiete gekachelter Wald
   2. Dinge     Bauwerke, Pflanzen, Überraschungen, Pfade (sprites/platzhalter.js), mit dem Boden zu einem Bild je Gebiet vereint
   3. Tiere     werden jedes Bild neu gezeichnet, weil sie sich leicht bewegen
   4. Feinheiten Glitzern, Gras im Wind, Glühwürmchen, Nebelbänke, Vogelschatten, Schein an der Baustelle von heute
   5. Licht     Tönung nach Tageszeit und warme Lichter (licht.js)
   Seit Paket 9: Boden und Dinge sind getrennte Bilder je Gebiet, beide bekommen den Anstrich der Jahreszeit
   (jahreszeitfarben.js). Dazwischen liegen die Schatten, die mit der Sonne wandern. Alles zusammen wird nur neu gesetzt,
   wenn sich Jahreszeit oder Sonnenstand merklich ändern, nicht in jedem Bild.
   Der Gebietsrand (Wald und Nebel) steckt im Boden, weil er zur Landschaft des Gebiets gehört.

   Scharfe Pixel: Die Zeichenfläche hat so viele Pixel, wie Kartenpixel zu sehen sind (bei ganzzahligem Zoom),
   und wird per CSS mit image-rendering: pixelated hochskaliert. Das spart auf dem iPhone viel Arbeit.
   Animation höchstens 30 Bilder pro Sekunde, bei reduzierter Bewegung gar keine (die Karte steht still). */
import {flaeche,GEBIET_B,GEBIET_H,RAND,KACHEL} from './lage.js';
import {zoomStufen,rasten,begrenze,zoomUm} from './kamera.js';
import {erzeugeBoden,erzeugeWald,erzeugeNebel,wegZwischen} from './boden.js';
import {stelleDinge,revier,tierBei,FELD_AN,feldVon} from './plaetze.js';
import {lageDerWelt,zellenArt,gelaende,KB,KH,kartenKennung} from '../growth/weltkarte.js';
import {bauwerkeImGebiet} from '../growth/welt.js';
import {drachenFlug,zeichneDrachenschatten} from './drache.js';
import {zeichneFeld} from '../sprites/feld.js';
import {zeichneWeg,zeichneSpur} from '../sprites/weg.js';
import {ZEICHNER,zeichneTier,farbeVon,lichterVon,rauchVon,breiteVon,spriteVon} from '../sprites/zeichner.js';
import {schattenform} from '../sprites/pinsel.js';
import {faerbeBoden,faerbeLaub,jahreszeitSchluessel} from './jahreszeitfarben.js';
import {mondBild} from '../sprites/himmel.js';
import {zeichneArbeit} from '../sprites/arbeit.js';
import {zeichneLicht,zustandVon} from './licht.js';
import {verbindeGesten} from './gesten.js';
import {hash} from './rauschen.js';

const GRUPPEN=['pflanze-a','pflanze-b','tier','ueberraschung'];
const LETZTE={bauwerk:3,pflanze:2,tier:3,ueberraschung:1};
const nummer=id=>+id.slice(id.lastIndexOf('-')+1);
const BILDABSTAND=1000/30;

export function erstelleKarte(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  const ruhig=matchMedia('(prefers-reduced-motion: reduce)');
  let welt=null,lage=[],offen=1,gebiete=new Map(),wald=null,waldRoh=null,waldKey=null,nebelBild=null,nebelWelt=null,jz=null;
  let schattenTemp=null;
  const meerZellen=new Map();   // sichtbares Meer neben offenen Gebieten: "gx,gy" -> Bild
  const bodenMerk=new Map();
  let tod='tag',k={x:GEBIET_B/2,y:GEBIET_H/2,z:2},st={min:1,max:6,nah:3},grenze=flaeche([{gx:0,gy:0}],1,RAND),ohneRand=flaeche([{gx:0,gy:0}],1,0);
  let loch=null,nebelFlaeche=null;
  let laeuft=false,raf=0,letztesBild=0,anim=null,schwung=null,fokusPunkt=null,anfassen=false,bitte=false;
  let gezeichnet={fertig:[],baustellen:[],arbeit:[],wege:[],felder:[]};
  const mess={bilder:[],fps:0,ms:0};

  const groesse=()=>{const r=canvas.parentElement.getBoundingClientRect(),dpr=devicePixelRatio||1;return {vw:Math.max(1,Math.round(r.width*dpr)),vh:Math.max(1,Math.round(r.height*dpr)),dpr}};
  const zelle=new Map();   // "gx,gy" -> Gebietsnummer

  /* ---------- Gebiet als Bild: Boden plus Dinge ---------- */
  const sichtbarZelle=(gx,gy)=>zelle.has(`${gx},${gy}`)||meerZellen.has(`${gx},${gy}`);
  /* Boden einer Zelle: hängt nur an der Lage, den sichtbaren Nachbarn und den Wegen dort, deshalb gemerkt */
  function boden(g,wege){
    let nb='';for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)nb+=sichtbarZelle(g.gx+dx,g.gy+dy)?1:0;
    const regel3=!!welt?.startFrei&&g.nr!=null;
    const schluessel=`${kartenKennung()}|${regel3?'r3':'r'}|${g.gx},${g.gy}|${nb}|${wege.length}`;
    let b=bodenMerk.get(schluessel);
    if(!b){const feldNoetig=regel3?bauwerkeImGebiet(welt.regelVersion,g.nr,welt.welt).map(n=>!!FELD_AN[n]):undefined;
      b=erzeugeBoden(g,{sichtbar:sichtbarZelle,wege,regel3,feldNoetig});bodenMerk.set(schluessel,b)}
    return b;
  }
  /* Wege, die eine Zelle berühren: zu allen offenen Nachbarn, mit denen sie verbunden ist, und der geplante zum nächsten Gebiet */
  const wegeVon=g=>verbindungen.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b));
  let verbindungen=[],naechstes=null;
  function baueGebiet(g){
    const b=boden(g,wegeVon(g));
    const leer=()=>{const cv=document.createElement('canvas');cv.width=GEBIET_B;cv.height=GEBIET_H;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;return [cv,x]};
    /* gc: Boden mit Wegen, bc: die Dinge darauf (getrennt, damit die Schatten dazwischen liegen) */
    const [grund,gc]=leer(),[dingeBild,bc]=leer(),werfer=[];gc.drawImage(b.bild,0,0);
    const ox=g.gx*GEBIET_B,oy=g.gy*GEBIET_H,tiere=[],lichter=[],arbeit=[],rauch=[],winter=g.art==='berge';

    /* Wege zu den Nachbarn: ganz. Weg zum nächsten Gebiet (der Pfad, der gerade gebaut wird): Spur, dann bis zum Waldrand.
       Ein Weg ist eine Linie in der Welt, beide Gebiete zeichnen dieselbe Linie (sprites/weg.js). */
    const inPixel=p=>p.map(([x,y])=>[(x-g.gx*KB)*KACHEL,(y-g.gy*KH)*KACHEL]);
    const wasserBei=(px,py)=>{const a=gelaende(g.gx*KB+px/KACHEL,g.gy*KH+py/KACHEL).art;return a==='wasser'||a==='meer'};
    if(b.plan.regel3)zeichneNetz(g,gc,b.plan,inPixel,wasserBei);
    for(const [a,b2] of verbindungen)if((a===g||b2===g)&&b2!==naechstes)zeichneWeg(gc,inPixel(wegZwischen(a,b2)),1,false,'schotter',wasserBei);
    const pfadBau=welt.baustellen.find(x=>x.art==='pfad'&&x.gebiet===g.nr);
    if(pfadBau&&naechstes&&lage[naechstes.von]===g){
      const welt2=wegZwischen(g,naechstes),p=inPixel(welt2);
      /* Bis zum Waldrand: der Teil des Wegs, der noch in diesem Gebiet liegt */
      const raus=welt2.findIndex(([x,y])=>x<g.gx*KB||y<g.gy*KH||x>=(g.gx+1)*KB||y>=(g.gy+1)*KH),bisRand=raus<0?.5:raus/(welt2.length-1);
      const anteil=pfadBau.stufe==null?0:[bisRand*.64,bisRand,bisRand][pfadBau.stufe];
      if(pfadBau.stufe!=null){zeichneWeg(gc,p,anteil,pfadBau.stufe===0,'schotter',wasserBei);gezeichnet.baustellen.push(pfadBau.id)}
      const ende=p[Math.max(4,Math.round((p.length-1)*anteil))];
      if(pfadBau.inArbeit)arbeit.push({x:ox+ende[0]+10,y:oy+ende[1]+4,figur:true,winter,versatz:g.nr*1.3});
    }

    /* Alles andere: Bauwerke auf Bauplätzen, kleine Dinge auf ihren Plätzen */
    const dinge=[...welt.fertig.filter(f=>f.gebiet===g.nr&&f.art!=='pfad').map(f=>({...f,stufe:LETZTE[f.art],fertig:true})),
      ...welt.baustellen.filter(x=>x.gebiet===g.nr&&x.art!=='pfad')];
    /* Reihenfolge der kleinen Dinge: nach ihrer festen Nummer, die vier Plätze im Wechsel. So behält jedes Ding seinen Platz,
       auch wenn später etwas dazukommt. Wo es steht, rechnet plaetze.js (Abstand zum Weg, Vorliebe für Wasser, Waldrand, Feld). */
    const rang=d=>d.platz==='bauwerk'?-1:nummer(d.id)*4+GRUPPEN.indexOf(d.platz);
    const stellen=stelleDinge(b.plan,[...dinge].sort((a,b)=>rang(a)-rang(b)),nummer);
    for(const d of dinge){const p=stellen.get(d.id);d.x=p.x;d.y=p.y}
    dinge.sort((a,b)=>a.y-b.y);
    for(const d of dinge){
      /* Bauwerk: die Figur steht rechts daneben und hämmert. Kleine Dinge: ein leiser Schein. */
      if(d.inArbeit)arbeit.push(d.art==='bauwerk'?{x:ox+d.x+breiteVon('bauwerk',d.name)+4,y:oy+d.y+2,figur:true,winter,versatz:g.nr*.7}:{x:ox+d.x,y:oy+d.y-10});
      const info={name:d.name,gebietArt:g.art,farbe:farbeVon(d.name)};
      /* Vorschau: Heute wird hier etwas begonnen. Die erste Stufe steht blass da, richtig sichtbar ist sie ab morgen früh. */
      if(d.stufe==null){if(d.inArbeit){bc.globalAlpha=.45;ZEICHNER[d.art]?.[0]?.(bc,d.x,d.y,info);bc.globalAlpha=1}continue}
      (d.fertig?gezeichnet.fertig:gezeichnet.baustellen).push(d.id);
      /* Tiere, die bleiben, laufen in ihrem Revier umher. Ihr Schatten wird darum jedes Bild neu gezeichnet. */
      const laeuft=d.art==='tier'&&d.stufe===3;
      {const sp=spriteVon(d.art,d.stufe,info);if(sp&&!laeuft)werfer.push({s:sp,x:d.x,y:d.y})}
      if(d.art==='tier'&&d.stufe>=2)tiere.push({x:ox+d.x,y:oy+d.y,ox,oy,info,stufe:d.stufe,phase:hash(nummer(d.id),g.nr,9)*6,
        ziele:laeuft?revier(b.plan,d,d.name):null,saat:nummer(d.id)*131+g.nr*7+3,sprite:laeuft?spriteVon('tier',3,info):null});
      else ZEICHNER[d.art]?.[d.stufe]?.(bc,d.x,d.y,info);
      for(const l of lichterVon(d.art,d.stufe,d.name,d.x,d.y,LETZTE[d.art]))lichter.push({...l,x:ox+l.x,y:oy+l.y});
      const rp=rauchVon(d.art,d.stufe,d.name,d.x,d.y,LETZTE[d.art]);if(rp)rauch.push({x:ox+rp.x,y:oy+rp.y,p:hash(nummer(d.id),g.nr,5)*6});
    }
    /* Feinheiten in Kartenkoordinaten */
    const glitzern=b.wasser.filter((_,i)=>i%Math.max(1,Math.ceil(b.wasser.length/50))===0).map(([x,y],i)=>({x:ox+x,y:oy+y,p:hash(i,g.nr,3)*6}));
    const gras=b.gras.slice(0,30).map(([x,y],i)=>({x:ox+x,y:oy+y,p:hash(i,g.nr,6)*6}));
    const fluege=b.fluege.map(([x,y],i)=>({x:ox+x,y:oy+y-8,p:hash(i,g.nr,7)*6,s:.6+hash(i,g.nr,8)*.8}));
    const x={g,grundRoh:grund,dingeRoh:dingeBild,werfer,bild:null,jzKey:null,schattenKey:null,tiere,lichter,arbeit,rauch,glitzern,gras,fluege};
    jahreszeitAnwenden(x);zusammensetzen(x);
    return x;
  }

  /* ---------- Regel 3: Felder, Trampelpfade, Fußspuren (Paket 10d) ---------- */
  /* Bauwerk i des Gebiets steht auf Bauplatz i, sein Pfad ist netz[i]. Wird gebaut: Fußspur. Fertig: Trampelpfad.
     Sind danach zwei weitere Bauwerke fertig geworden: Schotter. Felder wachsen mit ihrem Bauwerk.
     Im ersten Gebiet führt ab dem ersten Eintrag eine Fußspur vom Waldrand (dort geht es später ins nächste Gebiet) zur Mitte. */
  function zeichneNetz(g,gc,plan,inPixel,wasserBei){
    const fertigeBauten=welt.fertig.filter(f=>f.art==='bauwerk').map(f=>f.id);
    const bauten=[...welt.fertig.filter(f=>f.gebiet===g.nr&&f.art==='bauwerk').map(f=>({...f,stufe:3,fertig:true})),
      ...welt.baustellen.filter(x=>x.gebiet===g.nr&&x.art==='bauwerk')];
    let ersteSpur=false;
    for(const d of bauten){
      const i=nummer(d.id)%4,bp=plan.bauplaetze[i],linie=plan.netz[i];if(!bp||!linie)continue;
      const begonnen=d.stufe!=null||d.inArbeit;
      if(d.fertig){const nach=fertigeBauten.length-1-fertigeBauten.indexOf(d.id),art=nach>=2?'schotter':'trampel';zeichneWeg(gc,inPixel(linie),1,false,art,wasserBei);gezeichnet.wege.push(`${art}:${d.id}`)}
      else if(begonnen){zeichneSpur(gc,inPixel(linie),wasserBei);gezeichnet.wege.push(`spur:${d.id}`);if(i===0)ersteSpur=true}
      const feldArt=FELD_AN[d.name];
      if(feldArt&&bp[2]&&d.stufe!=null){const f=feldVon(bp);zeichneFeld(gc,f.x0*KACHEL,f.y0*KACHEL,f.b*KACHEL,f.h*KACHEL,d.stufe,feldArt,g.nr*7+i);gezeichnet.felder.push(d.id)}
    }
    /* Erste Spur vom Waldrand: solange das erste Bauwerk nicht fertig ist als Fußspur, danach als Trampelpfad (bis der Pfad ins nächste Gebiet sie überbaut) */
    const etwasDa=welt.schritteGesamt>0||welt.inArbeit.length>0;
    if(g.nr===0&&etwasDa&&naechstes&&lage[naechstes.von]===g){
      const w=wegZwischen(g,naechstes),raus=w.findIndex(([x,y])=>x<g.gx*KB||y<g.gy*KH||x>=(g.gx+1)*KB||y>=(g.gy+1)*KH);
      const teil=inPixel(w.slice(0,raus<0?w.length:raus+1));
      const erstesFertig=bauten.some(d=>d.fertig&&nummer(d.id)%4===0);
      if(erstesFertig)zeichneWeg(gc,teil,1,false,'trampel',wasserBei);else zeichneSpur(gc,teil,wasserBei);
      gezeichnet.wege.push(erstesFertig?'trampel:waldrand':'spur:waldrand');
      if(!ersteSpur&&!erstesFertig&&plan.netz[0]){zeichneSpur(gc,inPixel(plan.netz[0]),wasserBei);gezeichnet.wege.push('spur:erstes')}
    }
  }

  /* ---------- Jahreszeit und Schatten (Paket 9) ---------- */
  function jahreszeitAnwenden(x){
    const key=jahreszeitSchluessel(jz);if(x.jzKey===key)return;
    x.jzKey=key;x.schattenKey=null;
    if(!jz){x.grund=x.grundRoh;x.dinge=x.dingeRoh;return}
    const ox=x.g.gx*GEBIET_B,oy=x.g.gy*GEBIET_H;
    x.grund=faerbeBoden(x.grundRoh,jz,ox,oy);x.dinge=faerbeLaub(x.dingeRoh,jz,ox,oy);
  }
  /* Schatten: jede Form wird an ihrem Fußpunkt geschert, weg von der Sonne. Erst alle in ein Bild, dann einmal blass darüber,
     damit sich Schatten nicht doppelt abdunkeln, wo sie sich überlappen. */
  function schattenSchluessel(){const S=zustandVon(tod).schatten;
    return S&&S.alpha>.01?`${Math.round(Math.atan2(S.dy,S.dx)*40)}|${Math.round(S.laenge*12)}|${Math.round(S.alpha*50)}`:'0'}
  function scherung(S){const L=Math.min(S.laenge,1.25),sc=-L*S.dx*.75;let sd=-L*S.dy*.5;if(Math.abs(sd)<.42)sd=sd<-.05?-.42:.42;return [sc,sd]}
  function zusammensetzen(x){
    const key=schattenSchluessel();if(x.bild&&x.schattenKey===key)return;
    x.schattenKey=key;
    if(!x.bild){x.bild=document.createElement('canvas');x.bild.width=GEBIET_B;x.bild.height=GEBIET_H}
    const bc=x.bild.getContext('2d');bc.imageSmoothingEnabled=false;bc.clearRect(0,0,GEBIET_B,GEBIET_H);bc.drawImage(x.grund,0,0);
    const S=zustandVon(tod).schatten;
    if(key!=='0'&&x.werfer.length){
      if(!schattenTemp){schattenTemp=document.createElement('canvas');schattenTemp.width=GEBIET_B;schattenTemp.height=GEBIET_H}
      const t=schattenTemp.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,GEBIET_B,GEBIET_H);t.imageSmoothingEnabled=false;
      const [sc,sd]=scherung(S);
      for(const w of x.werfer){t.setTransform(1,0,sc,sd,Math.round(w.x),Math.round(w.y));t.drawImage(schattenform(w.s),-w.s.ax,-w.s.ay)}
      t.setTransform(1,0,0,1,0,0);
      bc.globalAlpha=S.alpha;bc.drawImage(schattenTemp,0,0);bc.globalAlpha=1;
    }
    bc.drawImage(x.dinge,0,0);
  }
  function waldAnwenden(){
    waldRoh??=erzeugeWald();
    const zauber=welt?.welt==='fantasy',key=jahreszeitSchluessel(jz)+(zauber?'|z':'');if(wald&&waldKey===key)return;
    waldKey=key;wald=jz?faerbeLaub(waldRoh,jz,0,0,{anteil:.75,kronenSchnee:true}):waldRoh;
    /* Seit Paket 11b: In der Fantasy-Welt schimmert der unerforschte Wald violett */
    if(zauber){const cv=document.createElement('canvas');cv.width=wald.width;cv.height=wald.height;const x=cv.getContext('2d');
      x.drawImage(wald,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(110,70,170,.22)';x.fillRect(0,0,cv.width,cv.height);wald=cv}
  }

  /* ---------- Welt übernehmen ---------- */
  function setWelt(w){
    welt=w;offen=w.gebiete.length;
    /* Lage aus der festen Weltkarte, dazu das nächste Gebiet (dorthin führt der Pfad) */
    const alle=lageDerWelt(offen+1);lage=alle.slice(0,offen);naechstes=alle[offen];
    zelle.clear();meerZellen.clear();
    for(const g of lage)zelle.set(`${g.gx},${g.gy}`,g.nr);
    /* Meer neben offenen Gebieten ist zu sehen (es wird nie ein Gebiet, also auch nie Wald) */
    for(const g of lage)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=g.gx+dx,y=g.gy+dy;
      if(!zelle.has(`${x},${y}`)&&zellenArt(x,y)==null)meerZellen.set(`${x},${y}`,{gx:x,gy:y})}
    verbindungen=[...lage.slice(1).map(g=>[lage[g.von],g]),...(naechstes?[[lage[naechstes.von],naechstes]]:[])];
    for(const [key,m] of meerZellen)meerZellen.set(key,{...m,bild:null});
    for(const m of meerZellen.values())m.bild=boden(m,[]).bild;
    gezeichnet={fertig:[],baustellen:[],arbeit:[],wege:[],felder:[]};
    gebiete=new Map(lage.slice(0,offen).map(g=>[g.nr,baueGebiet(g)]));
    for(const x of gebiete.values())gezeichnet.arbeit.push(...x.arbeit);
    waldAnwenden();{const nw=welt?.welt==='fantasy';if(!nebelBild||nebelWelt!==nw){nebelBild=nw?erzeugeNebel([214,198,244]):erzeugeNebel();nebelWelt=nw}}
    loch=nebelLoch();
    grenze=flaeche(lage,offen,RAND);ohneRand=flaeche(lage,offen,0);
    neuVermessen();zumFokus();
  }

  /* Wo der Nebel weicht: über offenen Gebieten und sichtbarem Meer ist er weg, zum Unerforschten hin kommt er weich zurück.
     Ein kleines Bild mit einem Pixel pro Kachel, deckend wo kein Nebel sein soll. Es wird weich hochskaliert. */
  function nebelLoch(){
    const offen=(tx,ty)=>{const gx=Math.floor(tx/KB),gy=Math.floor(ty/KH),k=`${gx},${gy}`;return zelle.has(k)||meerZellen.has(k)};
    let gx0=Infinity,gy0=Infinity,gx1=-Infinity,gy1=-Infinity;
    for(const k of [...zelle.keys(),...meerZellen.keys()]){const [x,y]=k.split(',').map(Number);gx0=Math.min(gx0,x);gy0=Math.min(gy0,y);gx1=Math.max(gx1,x);gy1=Math.max(gy1,y)}
    /* Vorzeichenbehafteter Abstand zur Grenze des Erforschten, in Kacheln: innen positiv, außen negativ.
       Der Nebel läuft über beide Seiten weich aus, so entsteht keine Linie an der Grenze. */
    const M=3,R=7,tx0=gx0*KB-M,ty0=gy0*KH-M,w=(gx1-gx0+1)*KB+2*M,h=(gy1-gy0+1)*KH+2*M;
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const lc=cv.getContext('2d'),img=lc.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const tx=tx0+x,ty=ty0+y,auf=offen(tx,ty);
      let d=R+1;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const e=Math.hypot(dx,dy);if(e<d&&offen(tx+dx,ty+dy)!==auf)d=e}
      const t=Math.max(0,Math.min(1,((auf?d-.5:.5-d)+2.5)/9)),a=t*t*(3-2*t);img.data[(y*w+x)*4+3]=Math.round(a*255)}
    lc.putImageData(img,0,0);
    return {bild:cv,x:tx0*KACHEL,y:ty0*KACHEL,b:w*KACHEL,h:h*KACHEL};
  }

  function neuVermessen(){const {vw,vh,dpr}=groesse();st=zoomStufen(vw,vh,ohneRand,dpr);k=begrenze({...k,z:rasten(k.z,st)},vw,vh,grenze,st)}

  /* Start dort, wo heute gearbeitet wird, sonst beim Bauwerk im aktuellen Gebiet, sonst in der Mitte des aktuellen Gebiets */
  function fokus(){
    const ak=gebiete.get(welt.aktuellesGebiet)??[...gebiete.values()].at(-1);
    if(ak.arbeit.length)return ak.arbeit[0];
    const g=ak.g;return {x:g.gx*GEBIET_B+GEBIET_B/2,y:g.gy*GEBIET_H+GEBIET_H/2};
  }
  function zumFokus(gleitend=false){const {vw,vh}=groesse(),f=fokus();schwung=null;const ziel=begrenze({x:f.x,y:f.y,z:st.nah},vw,vh,grenze,st);
    if(gleitend&&!ruhig.matches)anim={von:{...k},nach:ziel,t0:performance.now(),dauer:420};else{anim=null;k=ziel}bitteZeichnen()}

  /* ---------- Zeichnen ---------- */
  function zeichne(zeit){
    const t0=performance.now();
    const {vw,vh,dpr}=groesse();
    const q=k.z>=1?Math.floor(k.z):2, W=Math.ceil(vw/q), H=Math.ceil(vh/q), s=k.z/q;
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    const cssW=W*q/dpr+'px',cssH=H*q/dpr+'px';
    if(canvas.style.width!==cssW){canvas.style.width=cssW;canvas.style.height=cssH}
    const ox=Math.round(W/2-k.x*s),oy=Math.round(H/2-k.y*s);
    c.setTransform(1,0,0,1,0,0);c.fillStyle='#0c1912';c.fillRect(0,0,W,H);
    if(!welt)return;
    c.setTransform(s,0,0,s,ox,oy);c.imageSmoothingEnabled=s<1;
    const sicht={x0:-ox/s,y0:-oy/s,x1:(W-ox)/s,y1:(H-oy)/s};
    const sichtbar=[];
    /* 1. Wald unter allem, durchgehend gekachelt */
    for(let gy=Math.floor(sicht.y0/GEBIET_H);gy<=Math.floor(sicht.y1/GEBIET_H);gy++)
      for(let gx=Math.floor(sicht.x0/GEBIET_B);gx<=Math.floor(sicht.x1/GEBIET_B);gx++)c.drawImage(wald,gx*GEBIET_B,gy*GEBIET_H);
    /* 2. Gebiete (am Rand durchsichtig) und Meer jenseits der Küsten */
    for(let gy=Math.floor(sicht.y0/GEBIET_H)-1;gy<=Math.floor(sicht.y1/GEBIET_H);gy++)
      for(let gx=Math.floor(sicht.x0/GEBIET_B)-1;gx<=Math.floor(sicht.x1/GEBIET_B);gx++){
        const nr=zelle.get(`${gx},${gy}`),m=meerZellen.get(`${gx},${gy}`);
        if(nr!=null){const x=gebiete.get(nr);c.drawImage(x.bild,gx*GEBIET_B,gy*GEBIET_H);sichtbar.push(x)}
        else if(m)c.drawImage(m.bild,gx*GEBIET_B,gy*GEBIET_H);
      }
    const T=zustandVon(tod),J=T.jahreszeit,still=ruhig.matches;
    const z=still?2:zeit;
    /* Tiere */
    const jetzt=Date.now()/1000,S=T.schatten,schatten=S&&S.alpha>.01?scherung(S):null;
    for(const x of sichtbar)for(const a of x.tiere){
      /* Wo das Tier gerade ist (fest aus der Uhr gerechnet, siehe plaetze.js). Bei reduzierter Bewegung bleibt es an seinem Platz. */
      const p=a.ziele&&!still?tierBei(a.ziele,a.saat,jetzt):null;
      const tx=p?a.ox+Math.round(p.x):a.x,ty=p?a.oy+Math.round(p.y):a.y,dreh=p?.schaut===1;
      const regung=p?.laeuft?0:(!still&&Math.sin(z*.9+a.phase)>.55?1:0);   // beim Laufen kein Kopfnicken, nur in der Rast
      if(a.sprite&&schatten){c.save();c.globalAlpha=S.alpha;c.transform(1,0,schatten[0],schatten[1],tx,ty);if(dreh)c.scale(-1,1);
        c.drawImage(schattenform(a.sprite),-a.sprite.ax,-a.sprite.ay);c.restore()}
      if(dreh){c.save();c.translate(tx*2,0);c.scale(-1,1)}
      zeichneTier(c,tx,ty,a.info,a.stufe,regung);
      if(dreh)c.restore()}
    /* Feinheiten */
    if(!still){
      for(const x of sichtbar){
        for(const f of x.glitzern){const a=Math.sin(z*1.7+f.p);if(a<.5)continue;c.globalAlpha=a*T.glitzern;c.fillStyle='#e8f6ff';c.fillRect(f.x,f.y,2,2)}
        /* Nachts spiegeln sich Sterne im Wasser, bei Mond auch er selbst */
        if(T.sterne>.05)for(const f of x.glitzern){const a=.5+.5*Math.sin(z*2.6+f.p*5);if(a<.35)continue;
          c.globalAlpha=T.sterne*a*.9;c.fillStyle=f.p>3?'#fff6dc':'#d6e0ff';c.fillRect(f.x+3,f.y+1,1,1)}
        if(T.mond&&T.mond.hell>.05&&x.glitzern.length){const f=x.glitzern[Math.floor(x.glitzern.length/2)],m=mondBild(T.mond.phase);
          c.globalAlpha=T.mond.hell*(.8+.2*Math.sin(z*1.1));c.drawImage(m,Math.round(f.x-m.width/2),Math.round(f.y-m.height/2));
          c.fillStyle='#e8ecf8';for(let i=0;i<3;i++){const w=6-i*2+Math.round(Math.sin(z*1.8+i)*1);c.globalAlpha=T.mond.hell*.45/(i+1);c.fillRect(Math.round(f.x-w/2),Math.round(f.y+m.height/2+1+i*2),w,1)}}
        c.globalAlpha=1;
        const grasFarbe=!J?['#7aa84e','#3b6a2c']:J.natur.herbst>.5||J.natur.matt>.5?['#b0a050','#6d6a30']:J.natur.frisch>.5?['#8cc05a','#467a2e']:['#7aa84e','#3b6a2c'];
        if(!J||J.schnee<.6)for(const f of x.gras){const l=Math.sin(z*1.4+f.p)>0?2:0;c.fillStyle=grasFarbe[0];c.fillRect(f.x+l,f.y-4,2,2);c.fillStyle=grasFarbe[1];c.fillRect(f.x,f.y-2,2,4)}
        /* Tau am Morgen: kleine helle Funken im Gras */
        if(T.tau>.05){c.fillStyle='#f4fbff';for(const f of x.gras){const a=Math.sin(z*2.3+f.p*3);if(a<.55)continue;c.globalAlpha=T.tau*(a-.55)*2.2;c.fillRect(f.x+3,f.y-3,1,1);c.fillRect(f.x-2,f.y,1,1)}c.globalAlpha=1}
        const n=Math.round(x.fluege.length*T.fly);
        for(let i=0;i<n;i++){const f=x.fluege[i],fx=Math.round(f.x+Math.sin(z*.7*f.s+f.p)*8),fy=Math.round(f.y+Math.cos(z*.5*f.s+f.p*1.7)*6),a=Math.sin(z*1.3+f.p*2.1);
          if(a<.2)continue;c.fillStyle=i%4===0?'#cdb8ff':'#ffe27a';c.globalAlpha=a*.28;c.fillRect(fx-2,fy-2,6,6);c.globalAlpha=a;c.fillRect(fx,fy,2,2)}
        /* Seit Paket 11b: im Zauberwald schweben Lichter auch am Tag, über dem Hexenmoor ziehen Nebelschwaden */
        if(x.g.art==='zauberwald'){const m=Math.min(14,x.fluege.length);for(let i=0;i<m;i++){const f=x.fluege[i],fx=Math.round(f.x+Math.sin(z*.5*f.s+f.p)*10),fy=Math.round(f.y-4+Math.cos(z*.4*f.s+f.p*1.3)*7),a=.5+.5*Math.sin(z*.9+f.p*3);
          c.fillStyle=i%2?'#8ef0e0':'#f0a8e0';c.globalAlpha=a*.2;c.fillRect(fx-2,fy-2,6,6);c.globalAlpha=a*.75;c.fillRect(fx,fy,2,2)}}
        if(x.g.art==='hexenmoor'){c.fillStyle='#d8e4d0';for(let i=0;i<6;i++){const nr=x.g.nr,sp=hash(i,nr,31),t=(z/(45+sp*30)+hash(i,nr,32))%1,bx=Math.round(x.g.gx*GEBIET_B+((hash(i,nr,33)+t*.4)%1)*GEBIET_B),by=Math.round(x.g.gy*GEBIET_H+20+hash(i,nr,34)*(GEBIET_H-40));
          c.globalAlpha=Math.sin(t*Math.PI)*.16;c.fillRect(bx-40,by-4,80,8);c.fillRect(bx-28,by-8,56,16);c.fillRect(bx-14,by-10,28,20)}}
        c.globalAlpha=1;
        /* Rauch aus dem Kamin: ein paar Wölkchen, die steigen, wachsen und verblassen */
        for(const r of x.rauch)for(let i=0;i<6;i++){const a=(z*.18+i/6+r.p)%1,s=2+Math.round(a*3)*2,px=Math.round((r.x+a*14+Math.sin(a*5+r.p)*3)/2)*2,py=Math.round((r.y-a*40)/2)*2;
          const k=s>=6?2:0;c.globalAlpha=(1-a)*.75;c.fillStyle=a<.3?'#8d8a86':a<.6?'#b0adaa':'#d2d0cd';c.fillRect(px-s/2,py-s/2+k,s,s-2*k);if(k)c.fillRect(px-s/2+k,py-s/2,s-2*k,s)}
        c.globalAlpha=1;
        /* Fallende Blätter im Herbst */
        if(J&&J.laub>.02){const n=Math.round(16*J.laub),nr=x.g.nr;
          for(let i=0;i<n;i++){const s=hash(i,nr,11),t=(z/(7+s*5)+hash(i,nr,12))%1,bx=x.g.gx*GEBIET_B+hash(i,nr,13)*GEBIET_B,by=x.g.gy*GEBIET_H+hash(i,nr,14)*(GEBIET_H-70);
            const px=Math.round(bx+Math.sin(t*9+s*6)*7+t*14),py=Math.round(by+t*64);
            c.globalAlpha=t<.12?t/.12:t>.85?(1-t)/.15:1;c.fillStyle=['#c8582c','#e09a3a','#d8b448'][i%3];c.fillRect(px,py,2,2);if(Math.sin(t*16+i)>0)c.fillRect(px+2,py+1,1,1)}
          c.globalAlpha=1}
        /* Schneefall an manchen Wintertagen */
        if(J&&J.schneefall>.02){const n=Math.round(80*J.schneefall),nr=x.g.nr;c.fillStyle='#f6f9ff';
          for(let i=0;i<n;i++){const s=hash(i,nr,21),t=(z/(10+s*7)+hash(i,nr,22))%1,bx=x.g.gx*GEBIET_B+hash(i,nr,23)*GEBIET_B,by=x.g.gy*GEBIET_H-20+t*(GEBIET_H+40);
            c.globalAlpha=.85*(t<.08?t/.08:t>.9?(1-t)/.1:1);const g=s<.35?2:1;c.fillRect(Math.round(bx+Math.sin(t*7+s*9)*6),Math.round(by),g,g)}
          c.globalAlpha=1}
        if(T.vogel>.05){c.globalAlpha=T.vogel;const bx=x.g.gx*GEBIET_B+((z*18+x.g.nr*170)%(GEBIET_B+120))-60,by=x.g.gy*GEBIET_H+120+Math.sin(bx*.035)*28,fl=Math.sin(z*14)>0?2:0;
          c.fillStyle='rgba(0,0,0,.28)';c.fillRect(Math.round(bx),Math.round(by),6,2);c.fillRect(Math.round(bx)-2+fl,Math.round(by)+2,10,2);c.globalAlpha=1}
      }
    }
    /* Seit Paket 11b: in der Fantasy-Welt zieht ab und zu der Schatten eines Drachen über die offenen Gebiete */
    if(!still&&welt?.welt==='fantasy'&&T.vogel>.05){
      let r=null;for(const x of gebiete.values()){const g=x.g,a=g.gx*GEBIET_B,b=g.gy*GEBIET_H;
        r=r?{x0:Math.min(r.x0,a),y0:Math.min(r.y0,b),x1:Math.max(r.x1,a+GEBIET_B),y1:Math.max(r.y1,b+GEBIET_H)}:{x0:a,y0:b,x1:a+GEBIET_B,y1:b+GEBIET_H}}
      const f=drachenFlug(z,r);if(f){c.globalAlpha=T.vogel;zeichneDrachenschatten(c,f);c.globalAlpha=1}
    }
    /* Wald lichten (Paket 10d): beim ersten Öffnen nach dem Onboarding liegt über dem ersten Gebiet noch Wald, der von der Mitte aus weicht */
    if(lichten)zeichneLichten(c,performance.now());
    /* Nebel über der ganzen Karte: eine weiche, nahtlose Schicht, die langsam zieht (bei reduzierter Bewegung steht sie) */
    /* Seit Paket 5 nur über dem Unerforschten: dort liegt ein heller Schleier mit ziehenden Schwaden, die offenen Gebiete bleiben klar. */
    {const NB=GEBIET_B*2.5,NH=GEBIET_H*2.5,dx=(z*6)%NB,dy=(z*2.5)%NH;
      if(!nebelFlaeche)nebelFlaeche=document.createElement('canvas');
      const NF=4,nw=Math.ceil(W/NF),nh=Math.ceil(H/NF);   // Nebel ist weich, ein Viertel der Auflösung reicht
      if(nebelFlaeche.width!==nw||nebelFlaeche.height!==nh){nebelFlaeche.width=nw;nebelFlaeche.height=nh}
      const n=nebelFlaeche.getContext('2d');
      n.setTransform(1,0,0,1,0,0);n.clearRect(0,0,nw,nh);n.setTransform(s/NF,0,0,s/NF,ox/NF,oy/NF);n.imageSmoothingEnabled=true;
      const sn=J?.schnee??0,[nr,ng,nb]=T.nebel.map((v,i)=>v+([236,242,248][i]-v)*sn*.45);   // im Winter weißern.fillStyle=`rgba(${nr},${ng},${nb},.42)`;n.fillRect(sicht.x0-2,sicht.y0-2,sicht.x1-sicht.x0+4,sicht.y1-sicht.y0+4);
      for(let y=Math.floor((sicht.y0-dy)/NH)*NH+dy;y<sicht.y1;y+=NH)for(let x=Math.floor((sicht.x0-dx)/NB)*NB+dx;x<sicht.x1;x+=NB)n.drawImage(nebelBild,x,y,NB+1,NH+1);
      if(loch){n.globalCompositeOperation='destination-out';n.drawImage(loch.bild,loch.x,loch.y,loch.b,loch.h);n.globalCompositeOperation='source-over'}
      c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.globalAlpha=Math.min(.85,.5+.25*T.nebelK);c.drawImage(nebelFlaeche,0,0,nw*NF,nh*NF);c.globalAlpha=1;
      c.setTransform(s,0,0,s,ox,oy);c.imageSmoothingEnabled=s<1}
    /* Seit Paket 11b: Irrlichter im unerforschten Wald der Fantasy-Welt, nah am Rand, ab und zu */
    if(!still&&welt?.welt==='fantasy'){
      for(const x of gebiete.values()){const g=x.g;
        for(const [k,[dx,dy]] of [[0,[1,0]],[1,[-1,0]],[2,[0,1]],[3,[0,-1]]]){
          if(zelle.has(`${g.gx+dx},${g.gy+dy}`))continue;
          const p=hash(g.nr,k,61)*6,an=Math.sin(z*.23+p);if(an<.55)continue;
          const t=hash(g.nr,k,62),mx=g.gx*GEBIET_B+GEBIET_B*(dx?(dx>0?1:0):t),my=g.gy*GEBIET_H+GEBIET_H*(dy?(dy>0?1:0):t);
          const px=Math.round(mx+dx*(36+Math.sin(z*.4+p)*14)+Math.cos(z*.7+p)*10),py=Math.round(my+dy*(36+Math.sin(z*.4+p)*14)+Math.sin(z*.9+p)*8);
          const a=(an-.55)/.45*(.7+.3*Math.sin(z*5+p));
          c.globalAlpha=a*.25;c.fillStyle='#9affe0';c.fillRect(px-3,py-3,8,8);c.globalAlpha=a*.5;c.fillRect(px-1,py-1,4,4);c.globalAlpha=a;c.fillStyle='#eafff8';c.fillRect(px,py,2,2)}}
      c.globalAlpha=1}
    /* Schein an der Baustelle von heute: dort wird gearbeitet, das Ergebnis kommt morgen */
    for(const x of sichtbar)for(const a of x.arbeit){
      if(a.figur){zeichneArbeit(c,a,z,still,a.winter||(J?.schnee??0)>.5);continue}
      const puls=still?.8:.7+.3*Math.sin(z*2.2);
      c.globalCompositeOperation='lighter';
      c.fillStyle=`rgba(255,214,140,${.10*puls})`;c.beginPath();c.ellipse(a.x,a.y,30,22,0,0,6.283);c.fill();
      c.fillStyle=`rgba(205,187,240,${.12*puls})`;c.beginPath();c.ellipse(a.x,a.y,16,12,0,0,6.283);c.fill();
      c.globalCompositeOperation='source-over';
      if(!still)for(let i=0;i<4;i++){const p=(z*.6+i/4)%1,px=a.x+Math.sin(i*2.1+z)*10,py=a.y-p*28;c.globalAlpha=(1-p)*.8;c.fillStyle=i%2?'#fff0c0':'#e4d8fb';c.fillRect(Math.round(px/2)*2,Math.round(py/2)*2,2,2)}
      c.globalAlpha=1;
    }
    /* Licht */
    const lichter=sichtbar.flatMap(x=>x.lichter);
    zeichneLicht(c,sicht,tod,lichter,z);
    const dauer=performance.now()-t0;mess.bilder.push([t0,dauer]);if(mess.bilder.length>60)mess.bilder.shift();
  }

  /* ---------- Wald lichten (Paket 10d) ---------- */
  /* Eine Maske in groben Feldern (8 x 8 Pixel): jedes Feld hat eine Schwelle, die nach außen wächst, mit etwas Zufall.
     Fortschritt p von 0 bis 1: wo die Schwelle unter p liegt, ist der Wald schon weg. An der Kante fallen ein paar Blätter. */
  const LM=8,LW=GEBIET_B/LM,LH=GEBIET_H/LM;
  let lichten=null;
  function starteLichten(dauer=3200){
    const g=lage[0];if(!g||!wald)return false;
    const schwelle=new Float32Array(LW*LH);
    for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const dx=(x+.5)/LW-.5,dy=(y+.5)/LH-.5;
      schwelle[y*LW+x]=Math.min(1,Math.hypot(dx*1.15,dy*1.3)*1.45)*.8+hash(x>>1,y>>1,51)*.14+hash(x,y,52)*.06}
    const maske=document.createElement('canvas');maske.width=LW;maske.height=LH;
    const schicht=document.createElement('canvas');schicht.width=GEBIET_B;schicht.height=GEBIET_H;
    const blaetter=Array.from({length:70},(_,i)=>{const x=hash(i,3,53)*GEBIET_B,y=hash(i,4,54)*GEBIET_H;return {x,y,s:schwelle[Math.min(LH-1,Math.floor(y/LM))*LW+Math.min(LW-1,Math.floor(x/LM))],f:i%3}});
    lichten={g,t0:performance.now(),dauer,schwelle,maske,schicht,blaetter,img:maske.getContext('2d').createImageData(LW,LH)};
    bitteZeichnen();return true;
  }
  function zeichneLichten(c,jetzt){
    const L=lichten,roh=Math.min(1,(jetzt-L.t0)/L.dauer),p=roh*roh*(3-2*roh)*1.08;
    if(roh>=1){lichten=null;return}
    const d=L.img.data;
    for(let i=0;i<L.schwelle.length;i++){const a=Math.max(0,Math.min(1,(L.schwelle[i]-p)/.07));d[i*4+3]=Math.round(a*255)}
    L.maske.getContext('2d').putImageData(L.img,0,0);
    const sc=L.schicht.getContext('2d');sc.globalCompositeOperation='source-over';sc.clearRect(0,0,GEBIET_B,GEBIET_H);
    sc.imageSmoothingEnabled=false;sc.drawImage(wald,0,0);
    sc.globalCompositeOperation='destination-in';sc.imageSmoothingEnabled=true;sc.drawImage(L.maske,0,0,GEBIET_B,GEBIET_H);
    sc.globalCompositeOperation='source-over';
    const ox=L.g.gx*GEBIET_B,oy=L.g.gy*GEBIET_H;
    c.drawImage(L.schicht,ox,oy);
    /* Blätter an der Kante: steigen kurz auf und sinken, wo der Wald gerade weicht */
    for(const b of L.blaetter){const k=(p-b.s)/.12;if(k<0||k>1)continue;
      c.globalAlpha=Math.sin(k*Math.PI);c.fillStyle=['#2f5a2c','#3f6e3a','#88b04c'][b.f];
      c.fillRect(Math.round((ox+b.x+Math.sin(k*6+b.x)*6)/2)*2,Math.round((oy+b.y-Math.sin(k*Math.PI)*14+k*6)/2)*2,2,2)}
    c.globalAlpha=1;
  }

  /* ---------- Bewegung ---------- */
  function schritt(jetzt){
    const {vw,vh}=groesse();
    if(anim){const p=Math.min(1,(jetzt-anim.t0)/anim.dauer),e=1-(1-p)**3;
      k={x:anim.von.x+(anim.nach.x-anim.von.x)*e,y:anim.von.y+(anim.nach.y-anim.von.y)*e,z:anim.von.z+(anim.nach.z-anim.von.z)*e};
      if(p>=1){k={...anim.nach};anim=null}}
    else if(schwung){k=begrenze({x:k.x-schwung.vx/k.z*16,y:k.y-schwung.vy/k.z*16,z:k.z},vw,vh,grenze,st);schwung.vx*=.9;schwung.vy*=.9;if(Math.hypot(schwung.vx,schwung.vy)<.05)schwung=null}
  }
  function bild(jetzt){
    raf=0;
    const bewegt=anim||schwung||anfassen||bitte;
    if(laeuft&&!ruhig.matches&&!bewegt&&jetzt-letztesBild<BILDABSTAND-2){raf=requestAnimationFrame(bild);return}
    bitte=false;schritt(jetzt);letztesBild=jetzt;zeichne(jetzt/1000);
    if((laeuft&&!ruhig.matches)||anim||schwung||lichten)raf=requestAnimationFrame(bild);
  }
  function bitteZeichnen(){bitte=true;if(!raf)raf=requestAnimationFrame(bild)}

  function rastenZu(z,px,py){
    const {vw,vh}=groesse();
    const ziel=begrenze(zoomUm(k,z,px??vw/2,py??vh/2,vw,vh),vw,vh,grenze,{...st,min:z});
    if(ruhig.matches){k=ziel;bitteZeichnen();return}
    anim={von:{...k},nach:ziel,t0:performance.now(),dauer:240};bitteZeichnen();
  }
  /* Überblick: alle Gebiete, mittig */
  function ueberblick(){const {vw,vh}=groesse();
    const ziel=begrenze({x:(ohneRand.x0+ohneRand.x1)/2,y:(ohneRand.y0+ohneRand.y1)/2,z:st.min},vw,vh,grenze,st);
    if(ruhig.matches){k=ziel;bitteZeichnen();return}
    anim={von:{...k},nach:ziel,t0:performance.now(),dauer:300};bitteZeichnen()}
  let tempo={vx:0,vy:0,t:0};
  verbindeGesten(canvas.parentElement,{
    verschiebe(dx,dy){const {vw,vh,dpr}=groesse();anim=null;schwung=null;anfassen=true;
      k=begrenze({x:k.x-dx*dpr/k.z,y:k.y-dy*dpr/k.z,z:k.z},vw,vh,grenze,{...st,min:st.min*.85});
      const t=performance.now(),d=Math.max(8,t-tempo.t);tempo={vx:dx*dpr/d,vy:dy*dpr/d,t};bitteZeichnen()},
    zoome(f,x,y){const {vw,vh,dpr}=groesse();anim=null;schwung=null;anfassen=true;fokusPunkt=[x*dpr,y*dpr];
      const nz=Math.min(st.max*1.15,Math.max(st.min*.85,k.z*f));
      k=begrenze(zoomUm(k,nz,x*dpr,y*dpr,vw,vh),vw,vh,grenze,{...st,min:st.min*.85});tempo={vx:0,vy:0,t:0};bitteZeichnen()},
    ende(){anfassen=false;const z=rasten(k.z,st);
      if(Math.abs(z-k.z)>.001){rastenZu(z,...(fokusPunkt??[]))}
      else if(!ruhig.matches&&performance.now()-tempo.t<60&&Math.hypot(tempo.vx,tempo.vy)>.3)schwung={vx:tempo.vx,vy:tempo.vy};
      else{const {vw,vh}=groesse();k=begrenze(k,vw,vh,grenze,st);bitteZeichnen()}
      fokusPunkt=null},
    doppeltipp(x,y){const {dpr}=groesse();anfassen=false;
      /* Nah: zum Überblick. Im Überblick (oder irgendwo anders): zurück dorthin, wo gerade gebaut wird */
      if(k.z>=st.nah&&st.min<st.nah)ueberblick();else zumFokus(true)}
  });
  new ResizeObserver(()=>{if(welt){neuVermessen();bitteZeichnen()}}).observe(canvas.parentElement);

  return {
    setWelt,zumFokus,ueberblick,
    /* Wald über dem ersten Gebiet lichten (einmal nach dem Onboarding). Gibt false zurück, wenn es nichts zu lichten gibt. */
    lichte(dauer){return starteLichten(dauer)},
    lichtetGerade:()=>!!lichten,
    /* t: Name (alt) oder Zustand aus lichtZustand(). Jahreszeit und Schatten werden nur bei merklicher Änderung neu gesetzt. */
    setTod(t){tod=t;
      const neu=t&&typeof t==='object'?t.jahreszeit??null:null;
      if(jahreszeitSchluessel(neu)!==jahreszeitSchluessel(jz)){jz=neu;if(welt){waldAnwenden();for(const x of gebiete.values())jahreszeitAnwenden(x)}}
      else jz=neu;
      for(const x of gebiete.values())zusammensetzen(x);
      bitteZeichnen()},
    start(){laeuft=true;bitteZeichnen()},
    stop(){laeuft=false;if(raf)cancelAnimationFrame(raf);raf=0},
    /* Für Tests und die Werkstatt */
    info(){const b=mess.bilder,ms=b.length?b.reduce((s,x)=>s+x[1],0)/b.length:0,fps=b.length>1?(b.length-1)*1000/(b.at(-1)[0]-b[0][0]):0;
      return {kamera:{...k},stufen:{...st},grenze:{...grenze},flaeche:{...ohneRand},gebiete:lage.slice(0,offen).map(g=>({nr:g.nr,art:g.art,gx:g.gx,gy:g.gy})),
        naechstes:naechstes&&{art:naechstes.art,gx:naechstes.gx,gy:naechstes.gy},licht:{jahreszeit:jahreszeitSchluessel(jz),schatten:schattenSchluessel(),werfer:[...gebiete.values()].reduce((n,x)=>n+x.werfer.length,0)},gezeichnet:structuredClone(gezeichnet),ms,fps,leinwand:[canvas.width,canvas.height]}},
    /* Nur für Tests: Kamera direkt setzen (wird wie ein Finger begrenzt) */
    setzeKamera(neu){const {vw,vh}=groesse();k=begrenze({...k,...neu},vw,vh,grenze,st);bitteZeichnen()}
  };
}
