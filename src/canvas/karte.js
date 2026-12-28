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
import {erstelleBlende} from './blende.js';
import {zoomStufen,rasten,begrenze,zoomUm} from './kamera.js';
import {erzeugeBoden,erzeugeWald,waldNebel,erzeugeMeer,erzeugeWellen,erzeugeNebel,erzeugeWolke,erzeugeAhnung,erzeugeWasserAhnung,AHNUNG_RAND,wegZwischen,landTeile,wegTeile,bootStellen} from './boden.js';
import {stelleDinge,FELD_AN,feldVon,VORLIEBE,wegAbstandPx} from './plaetze.js';
import {baueRaster,bahnFuer,festesTier,tierOrt as ortDerBahn,heimPlatz,uferPlatz,tierStelle,meerestier,gangVon,artVon,herdeGroesse,herdeWaechst,herdenBilden,herdeVersatz} from './bewegung.js';
import {jetzt as uhrJetzt,breitengrad} from './uhr.js';
import {lageDerWelt,zellenArt,gelaende,KB,KH,kartenKennung,aktuelleKarte} from '../growth/weltkarte.js';
import {bauwerkeImGebiet,GESCHENK} from '../growth/welt.js';
import {aufbauStufe} from '../growth/aufbau.js';
import {ortVon,ortImGebiet,amWasser} from '../growth/orte.js';
import {drachenFlug,zeichneDrachenschatten} from './drache.js';
import {zeichneFeld} from '../sprites/feld.js';
import {drumherumBild,zeichneZaun} from '../sprites/drumherum.js';
import {drumherumVon,tageZwischen} from '../growth/drumherum.js';
import {ausbauStufe} from '../sprites/ausbau.js';
import {zeichneWege,zeichneSpur} from '../sprites/weg.js';
import {roden,SCHNEISE,alsText,ausText,neueKronen} from './rodung.js';
import {landVon,maleLand,moorNebel,leuchteLand} from './landwirkung.js';
import {ZEICHNER,zeichneTier,tierBild,farbeVon,lichterVon,rauchVon,breiteVon,spriteVon,grafikVon} from '../sprites/zeichner.js';
import {VON_VORN,KOPF_UNTEN} from '../sprites/haltung.js';
import {schattenform,glanzform,stempel} from '../sprites/pinsel.js';
import {wasserLage} from '../sprites/haltung.js';
import {UNTER_WASSER} from '../sprites/meerneu.js';
import {baumBild} from '../sprites/pflanzen.js';
import {stufeAus,TIER_STUFEN} from '../growth/katalog.js';
import {stufeAusTagen} from '../sprites/krone.js';
import {faerbeBoden,faerbeLaub,jahreszeitSchluessel} from './jahreszeitfarben.js';
import {mondBild} from '../sprites/himmel.js';
import {zeichneArbeit} from '../sprites/arbeit.js';
import {AUSLAUF_AHNUNG,TAGESZEIT,zustandVon,lichtVon,lichtKarte,LICHTART,lampenNah,lampenSchluessel,lichtSchluessel,mittaghell,flackern,kerne} from './licht.js';
import {verbindeGesten} from './gesten.js';
import {hash,vn} from './rauschen.js';
import {schleierBaender,wetterTeilchen,WETTER_TON} from './wetter.js';
import {wetterUnten,wetterDecke,wetterLuft} from './wetterbild.js';
import {regungVon,verlauf,teilchen,DAUER} from './regung.js';
const OHNE_WINTER=new Set(['urzeit','meer']);

const GRUPPEN=['pflanze-a','pflanze-b','tier','ueberraschung','tier-b'];   // tier-b: zweiter Tierplatz der Urzeit (Paket 18)
const LETZTE={bauwerk:3,pflanze:2,tier:3,ueberraschung:1};
/* Paket 34: Ein fertiges Ding, das gerade nacheinander entsteht (aufbau, growth/aufbau.js), zeigt sich wie eine Baustelle in Arbeit */
const alsFertig=f=>f.aufbau==null?{...f,stufe:LETZTE[f.art],fertig:true}:{...f,stufe:aufbauStufe(f.aufbau,LETZTE[f.art]),fertig:false,inArbeit:true};
/* Seit Paket 21: ob in der Nähe eines Punkts (Weltpixel) Wasser liegt, etwa zwei Kacheln breit und eine hoch */
function imWasser(x,y){const X=x/KACHEL,Y=y/KACHEL;for(const [dx,dy] of [[0,-.1],[0,-.35]]){const a=gelaende(X+dx,Y+dy).art;if(a!=='wasser'&&a!=='meer')return false}return true}
/* Seit 21e enger (vorher 2 Kacheln zur Seite): das mitgebrachte Wasser reicht etwa eine Kachel weit, es muss echtes Wasser berühren */
function nassBei(x,y){const X=x/KACHEL,Y=y/KACHEL;for(let dy=-.75;dy<=.5;dy+=.25)for(let dx=-1.25;dx<=1.25;dx+=.25){const a=gelaende(X+dx,Y+dy).art;if(a==='wasser'||a==='meer')return true}return false}
const nummer=id=>+id.slice(id.lastIndexOf('-')+1);
const BILDABSTAND=1000/30;
/* Paket 23: Wer sichtbar vor seinem Unterschlupf schläft (Art des Unterschlupfs aus tiere.js), und wie lang ein Schritt ist (Pixel je Bild) */
/* Paket 35: Eine Herde, die als Ganzes entsteht (herde: true), hat Begleiter. Sie folgen dem führenden Tier mit Abstand (Sekunden je Platz
   in der Reihe) und haben kein eigenes Zuhause. Alle anderen Tiere entstehen seit v166 einzeln und finden sich in tiereVerteilen zusammen. */
const HERDE_VERZUG=3.4;   /* Sekunden Abstand auf dem Weg, seit Paket 36 etwas mehr */
function mitHerde(tiere,a,d){
  tiere.push(a);a.n=1;if(!d.herde)return;
  const ab=d.schritte==null?0:Array.from({length:d.noetig},(_,s)=>s).find(s=>stufeAus(s,d.noetig,TIER_STUFEN)===2)??0;
  const n=a.n=d.stufe===3?herdeGroesse(a.info.name,a.saat):d.schritte==null?1:herdeWaechst(a.info.name,a.saat,(d.schritte-ab)/(d.noetig-ab));
  for(let k=1;k<n;k++)tiere.push({...a,id:`${a.id}~h${k}`,folgt:a,begleiter:true,k,breit:null,phase:a.phase+k*1.9,bahn:null,v:[0,0],vk:null});
}
const SCHLAF_OFFEN=new Set(['lager','nest','fels','scholle','teich','muschel']);
const OHNE_KOPF_ART=new Set(['flug','seevogel','riese','wasser','tief']);
const schrittVon=name=>{const a=artVon(name);return a==='riese'?6:a==='strand'?2:3};

export function erstelleKarte(canvas){
  let c=canvas.getContext('2d',{alpha:false});   // für die Postkarte vom ganzen Gebiet kurz eine andere Fläche (ganzesBild)
  const ruhig=matchMedia('(prefers-reduced-motion: reduce)');
  let welt=null,lage=[],offen=1,gebiete=new Map(),wald=null,waldRoh=null,waldMitNebel=null,meerRoh=null,waldKey=null,nebelBild=null,nebelWelt=null,jz=null,jzRoh=null;
  /* Seit Paket 13: Welten ohne Winter (Urzeit, Meer). Die Jahreszeit bleibt, Schnee und fallendes Laub fallen weg. */
  /* Welten ohne Winter (seit Paket 13): kein Schnee, kein fallendes Laub, die Pflanzen bleiben das ganze Jahr grün */
  const IMMERGRUEN=Object.freeze({frisch:0,bluete:0,trocken:0,herbst:0,kahl:0,matt:0,fallend:0});
  const wirk=j=>j&&OHNE_WINTER.has(welt?.welt)?{...j,schnee:0,schneefall:0,laub:0,natur:IMMERGRUEN}:j;
  let schattenTemp=null;
  const meerZellen=new Map();   // sichtbares Meer neben offenen Gebieten: "gx,gy" -> Bild
  const bodenMerk=new Map();
  /* Zurückspulen (v158): Mittag des gezeigten Tages in ms, sonst 0. rueckBoden: Böden, die nur dafür gemalt wurden, rueckMerk: Gebiete vom letzten Schritt */
  /* v164: angehalten: die Welt des nächsten Schritts ist gebaut, gezeigt wird sie erst mit ueberblende() */
  const blende=erstelleBlende(canvas);let angehalten=false;
  const freigeben=()=>{angehalten=false;blende.weg()};
  let rueck=0,rueckBoden=[],rueckMerk=new Map();
  let tod='tag',k={x:GEBIET_B/2,y:GEBIET_H/2,z:2},st={min:1,max:6,nah:3},grenze=flaeche([{gx:0,gy:0}],1,RAND),ohneRand=flaeche([{gx:0,gy:0}],1,0);
  let sichtNow=null,loch=null,nebelFlaeche=null,wolken=null,wolkenTon=null,raster=null;
  /* Paket 36: Wetter (wetterlage.js) und das Aufreißen nach dem Check-in: {x, y} in der Welt, t0, bogen (0 oder 1) */
  let wet=null,aufriss=null;
  let laeuft=false,raf=0,letztesBild=0,anim=null,schwung=null,fokusPunkt=null,anfassen=false,bitte=false;
  let gezeichnet={fertig:[],baustellen:[],arbeit:[],wege:[],felder:[],drumherum:[],ausbau:[]};
  const mess={bilder:[],fps:0,ms:0};

  const groesse=()=>{const r=canvas.parentElement.getBoundingClientRect(),dpr=devicePixelRatio||1;return {vw:Math.max(1,Math.round(r.width*dpr)),vh:Math.max(1,Math.round(r.height*dpr)),dpr}};
  const zelle=new Map();   // "gx,gy" -> Gebietsnummer

  /* ---------- Gebiet als Bild: Boden plus Dinge ---------- */
  const sichtbarZelle=(gx,gy)=>zelle.has(`${gx},${gy}`)||meerZellen.has(`${gx},${gy}`);
  /* Alter eines Gebiets in ganzen Wochen seit dem Öffnen (das erste seit dem ersten Eintrag). Für die Bäume (21f). Zellen ohne
     Gebiet zählen wie das Gebiet daneben nicht: dort steht alter Wald. */
  const tagMs=k=>k?Date.parse(k+'T12:00:00'):NaN;
  function alterWochen(gx,gy){
    const nr=zelle.get(`${gx},${gy}`);if(nr==null||!welt)return 99;
    let ab=tagMs(welt.gebiete?.[nr]?.geoeffnetAm);
    if(nr===0||isNaN(ab)){ab=Infinity;for(const d of [...(welt.fertig??[]),...(welt.baustellen??[])]){const t=tagMs(d.begonnenAm??d.fertigAm);if(t<ab)ab=t}}
    if(!isFinite(ab))return 0;
    /* Beim Zurückspulen (v158) zählt der gezeigte Tag, in Schritten von 16 Wochen, sonst würde der Boden bei jedem Schritt neu gemalt */
    if(rueck)return Math.max(0,Math.floor((rueck-ab)/864e5/112)*16);
    return Math.max(0,Math.floor((uhrJetzt().getTime()-ab)/864e5/7));
  }
  /* Boden einer Zelle: hängt nur an der Lage, den sichtbaren Nachbarn und den Wegen dort, deshalb gemerkt */
  function boden(g,wege){
    let nb='';for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)nb+=sichtbarZelle(g.gx+dx,g.gy+dy)?1:0;
    const regel3=!!welt?.startFrei&&g.nr!=null;
    const geschenk=regel3&&!!welt?.geschenk&&g.nr===0;                 // Paket 22: vierter Bauplatz für das erste Haus
    /* Seit 21f: Bäume wachsen mit dem Alter der Gebiete, in Wochen gerundet (neu gezeichnet höchstens einmal pro Woche) */
    let al='';for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)al+=','+alterWochen(g.gx+dx,g.gy+dy);
    const orteAn=regel3&&!!welt?.orte;   // Paket 25: Bauplätze nach dem Ort, den jedes Bauwerk braucht
    const schluessel=`${kartenKennung()}|${regel3?'r3':'r'}${orteAn?'o':''}|${g.gx},${g.gy}|${nb}|${wege.length}${geschenk?'|g':''}|a${al}`;
    let b=bodenMerk.get(schluessel);
    if(!b){const namen=regel3?bauwerkeImGebiet(welt.regelVersion,g.nr,welt.welt):[],feldNoetig=regel3?namen.map(n=>!!FELD_AN[n]):undefined;
      const orte=orteAn?[...namen.map(ortVon),...(geschenk?[ortImGebiet(g.gx,g.gy,GESCHENK[welt.welt??'standard'])]:[])]:null;
      b=erzeugeBoden(g,{sichtbar:sichtbarZelle,wege,regel3,feldNoetig,geschenk,orte,namen:regel3?[...namen,...(geschenk?[GESCHENK[welt.welt??'standard']]:[])]:null,alterBei:(gx,gy)=>alterWochen(gx,gy)*7});bodenMerk.set(schluessel,b);
      if(rueck){rueckBoden.push(schluessel);while(rueckBoden.length>Math.max(24,2*(lage.length+meerZellen.size)))bodenMerk.delete(rueckBoden.shift())}}
    return b;
  }
  /* Wege, die eine Zelle berühren: zu allen offenen Nachbarn, mit denen sie verbunden ist, und der geplante zum nächsten Gebiet */
  /* Seit Paket 37: im Meer (Meer 2) nur die Teile an Land, mit kurzem Anleger (landTeile in plaetze.js). Sonst eine Linie. */
  const wegeVon=g=>verbindungen.filter(([a,b])=>a===g||b===g).flatMap(([a,b])=>landTeile(wegZwischen(a,b)));
  let verbindungen=[],naechstes=null;
  /* ohne: ein Ding, das gerade angetippt wackelt (Paket 12). Es fehlt im Bild und wird beweglich darüber gezeichnet. */
  /* v167 (Bild des Nutzers): "Dinge können nicht auf Bäumen stehen." Was mit dem Fuß auf einer Krone oder schon über dem Unerforschten stünde,
     rückt an die nächste Stelle mit festem Boden: nicht auf einen Weg, in ein Feld, einen Hof oder unter ein Haus, mit Abstand zu allem anderen.
     Was im Wasser steht, bleibt im Wasser, was an Land steht, an Land. */
  const regel3An=()=>!!welt?.startFrei;
  const stehtFrei=(stand,x,y,halb=11,tief=8)=>{let n=0,gut=0;for(let dy=-tief;dy<=0;dy+=2)for(let dx=-halb;dx<=halb;dx+=2){n++;const ux=(x+dx)>>1,uy=(y+dy-1)>>1;
    if(ux>=0&&uy>=0&&ux<GEBIET_B/2&&uy<GEBIET_H/2&&stand[uy*GEBIET_B/2+ux]===1)gut++}return gut/n};
  function vomWaldWeg(b,dinge,ox,oy){
    const {plan,stand}=b,imHof=(tx,ty)=>(plan.hof??[]).some(h=>h&&(h.spalten.some(([x,y])=>x===tx&&(ty===y||ty===y-1))||h.aussen?.some(([x,y])=>x===tx&&y===ty)));
    for(const d of dinge){if(d.art==='bauwerk'||d.aussen||stehtFrei(stand,d.x,d.y)>=.9)continue;
      const nass=imWasser(ox+d.x,oy+d.y)&&(VORLIEBE[d.name]==='wasser'||!!d.imMeer||d.art==='tier'&&meerestier(d.name)),art=gelaende((ox+d.x)/KACHEL,(oy+d.y)/KACHEL).art;let best=null;
      for(const eng of [30,22]){
        for(let y=20;y<=GEBIET_H-6;y+=8)for(let x=16;x<=GEBIET_B-16;x+=8){const w=Math.hypot(x-d.x,y-d.y);if(best&&w>=best.w)continue;
          const tx=Math.floor(x/KACHEL),ty=Math.floor((y-2)/KACHEL),boden=gelaende((ox+x)/KACHEL,(oy+y-2)/KACHEL).art;
          if(boden==='feld'||boden==='wald'||boden==='fels'&&art!=='fels'||imWasser(ox+x,oy+y)!==nass||plan.unterHaus(tx,ty)||plan.unterHaus(tx,ty+1)||imHof(tx,ty))continue;
          if(dinge.some(e=>e!==d&&(e.art==='bauwerk'?Math.abs(e.x-x)<48&&y>e.y-62&&y<e.y+22:Math.hypot(e.x-x,(e.y-y)*1.2)<eng))||stehtFrei(stand,x,y)<.97||wegAbstandPx(plan,x,y)<.95)continue;
          best={w,x,y}}
        if(best)break}
      if(best){d.x=best.x;d.y=best.y}}
  }
  function baueGebiet(g,ohne=null){
    const merk=ohne!=null?gezeichnet:null;if(merk)gezeichnet={fertig:[],baustellen:[],arbeit:[],wege:[],felder:[],drumherum:[],ausbau:[]};
    const b=boden(g,wegeVon(g));
    const leer=()=>{const cv=document.createElement('canvas');cv.width=GEBIET_B;cv.height=GEBIET_H;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;return [cv,x]};
    /* gc: Boden mit Wegen, bc: die Dinge darauf (getrennt, damit die Schatten dazwischen liegen) */
    const [grund,gc]=leer(),[dingeBild,bc]=leer(),werfer=[];gc.drawImage(b.bild,0,0);
    const ox=g.gx*GEBIET_B,oy=g.gy*GEBIET_H,tiere=[],lichter=[],arbeit=[],rauch=[],tippbar=[],winter=g.art==='berge';

    /* Wege zu den Nachbarn: ganz. Weg zum nächsten Gebiet (der Pfad, der gerade gebaut wird): Spur, dann bis zum Waldrand.
       Ein Weg ist eine Linie in der Welt, beide Gebiete zeichnen dieselbe Linie (sprites/weg.js). */
    const inPixel=p=>p.map(([x,y])=>[(x-g.gx*KB)*KACHEL,(y-g.gy*KH)*KACHEL]);
    const wasserBei=(px,py)=>{const a=gelaende(g.gx*KB+px/KACHEL,g.gy*KH+py/KACHEL).art;return a==='wasser'||a==='meer'};
    /* Seit Paket 17: Alle Wege des Gebiets, die zu sehen sind. Ein Ende, an dem kein anderer anschließt, läuft weich aus. */
    const pfadBau=welt.baustellen.find(x=>x.art==='pfad'&&x.gebiet===g.nr);
    const pfadHier=pfadBau&&naechstes&&lage[naechstes.von]===g;
    let pfadLinie=null,anteil=0;
    if(pfadHier){const welt2=wegZwischen(g,naechstes);pfadLinie=inPixel(welt2);
      /* Bis zum Waldrand: der Teil des Wegs, der noch in diesem Gebiet liegt */
      const raus=welt2.findIndex(([x,y])=>x<g.gx*KB||y<g.gy*KH||x>=(g.gx+1)*KB||y>=(g.gy+1)*KH),bisRand=raus<0?.5:raus/(welt2.length-1);
      anteil=pfadBau.stufe==null?0:[bisRand*.64,bisRand,bisRand][pfadBau.stufe]}
    const zuNachbarn=verbindungen.filter(([a,b2])=>(a===g||b2===g)&&b2!==naechstes).flatMap(([a,b2])=>wegTeile(wegZwischen(a,b2)).map(inPixel));
    const linien=[...zuNachbarn,...(b.plan.regel3?netzLinien(g,b.plan,inPixel):[])];
    /* Paket 37: der Pfad, der gerade gebaut wird, zeigt im Meer auch nur seine Teile an Land (in Pixeln zurück in die Welt und wieder hin) */
    const pfadTeile=p=>wegTeile(p.map(([x,y])=>[g.gx*KB+x/KACHEL,g.gy*KH+y/KACHEL])).map(inPixel);
    if(pfadLinie&&pfadBau.stufe!=null)linien.push(...pfadTeile(teilBis(pfadLinie,anteil)));
    const frei=l=>freieEnden(l,linien);
    /* Alle Wege kommen in eine Liste und werden zusammen gezeichnet: so fließen sie an Abzweigungen ohne Kontur ineinander */
    const wege=[],spuren=[];
    if(b.plan.regel3)zeichneNetz(g,gc,b.plan,inPixel,wasserBei,frei,wege,spuren);
    for(const l of zuNachbarn)wege.push({punkte:l,art:'schotter',wasserBei,frei:frei(l)});
    if(pfadHier){const p=pfadLinie;
      if(pfadBau.stufe!=null){
        const teile=pfadTeile(teilBis(p,anteil));
        if(teile.length===1&&teile[0].length===teilBis(p,anteil).length)wege.push({punkte:p,anteil,nurSpur:pfadBau.stufe===0,art:'schotter',wasserBei,frei:frei(teilBis(p,anteil))});
        else for(const t of teile)wege.push({punkte:t,nurSpur:pfadBau.stufe===0,art:'schotter',wasserBei,frei:frei(t)});
        gezeichnet.baustellen.push(pfadBau.id)}
      const ende=p[Math.max(4,Math.round((p.length-1)*anteil))];
      /* Paket 37: wer am Pfad arbeitet, steht nicht im offenen Meer */
      const K2=aktuelleKarte(),imMeer=K2.merkmale==='meer'&&K2.flut>=2&&gelaende(g.gx*KB+ende[0]/KACHEL,g.gy*KH+ende[1]/KACHEL).art==='meer';
      if(pfadBau.inArbeit&&!imMeer)arbeit.push({x:ox+ende[0]+10,y:oy+ende[1]+4,figur:true,winter,versatz:g.nr*1.3});
    }
    /* Seit Paket 15b: Wo ein Weg durch Wald führt, wird vorher eine Schneise gerodet (rodung.js), dann kommt der Weg darauf */
    const streifen=[...wege.map(w=>({punkte:w.anteil!=null&&w.anteil<1?teilBis(w.punkte,w.anteil):w.punkte,breite:w.nurSpur?SCHNEISE.spur:SCHNEISE[w.art??'schotter']??SCHNEISE.schotter})),
      ...spuren.map(p=>({punkte:p,breite:SCHNEISE.spur}))];
    const rodung=roden(gc,b,streifen,g.nr*13+7);
    /* Seit Paket 23: wo ein Weg doch über eine Felsstufe muss, liegt dort eine Treppe */
    if(b.wand){const W=b.wand,B2=GEBIET_B/2,H2=GEBIET_H/2,wandBei=(px,py)=>{const ux=px>>1,uy=py>>1;return ux<0||uy<0||ux>=B2||uy>=H2?0:W[uy*B2+ux]};
      for(const w of wege)w.wand=wandBei}
    zeichneWege(gc,wege);
    for(const p of spuren)zeichneSpur(gc,p,wasserBei);

    /* Alles andere: Bauwerke auf Bauplätzen, kleine Dinge auf ihren Plätzen */
    const dinge=[...welt.fertig.filter(f=>f.gebiet===g.nr&&f.art!=='pfad').map(alsFertig),
      ...welt.baustellen.filter(x=>x.gebiet===g.nr&&x.art!=='pfad')];
    /* Reihenfolge der kleinen Dinge: nach ihrer festen Nummer, die Plätze im Wechsel. So behält jedes Ding seinen Platz,
       auch wenn später etwas dazukommt. Wo es steht, rechnet plaetze.js (Abstand zum Weg, Vorliebe für Wasser, Waldrand, Feld). */
    const rang=d=>d.platz==='bauwerk'?-1:nummer(d.id)*5+GRUPPEN.indexOf(d.platz);
    const stellen=stelleDinge(b.plan,[...dinge].sort((a,b)=>rang(a)-rang(b)),nummer);
    for(const d of dinge){const p=stellen.get(d.id);d.x=p.x;d.y=p.y;if(p.ort)d.ort=p.ort;if(p.imMeer)d.imMeer=true}
    /* Paket 37: was im offenen Meer steht, steht nicht in Reih und Glied (fester Versatz je Ding, nur wo Meer bleibt) */
    if(istMeer2())for(const d of dinge)if(d.imMeer&&d.art!=='bauwerk'){
      const x=d.x+Math.round((hash(nummer(d.id),g.nr,GRUPPEN.indexOf(d.platz)+110)-.5)*17)*2,y=d.y+Math.round((hash(g.nr,nummer(d.id),GRUPPEN.indexOf(d.platz)+120)-.5)*15)*2;
      if(x>16&&y>20&&x<GEBIET_B-16&&y<GEBIET_H-6&&imWasser(ox+x,oy+y)&&!dinge.some(e=>e!==d&&Math.hypot(e.x-x,e.y-y)<24)){d.x=x;d.y=y}}
    /* Seit 16c: der Unterschlupf rückt auf den Boden, der zum Tier passt (Biberdamm ins Wasser am Ufer, Höhle an den Waldrand,
       Felsnest auf den Fels). Spuren bleiben, wo sie sind. Gibt es den Boden in der Nähe nicht, bleibt alles am alten Platz. */
    /* Seit Paket 21: kleine Dinge mit Vorliebe Wasser (bringen ihren Wasserfleck mit) rücken ans Ufer, statt mitten auf Land zu stehen */
    for(const d of dinge){if(d.art!=='pflanze'&&d.art!=='ueberraschung')continue;if(VORLIEBE[d.name]!=='wasser'||d.imMeer)continue;   // seit Paket 29: was draußen im Meer steht, bleibt dort
      const belegt=dinge.filter(e=>e!==d).map(e=>[e.x,e.y]),h=uferPlatz(b.plan,{x:d.x,y:d.y},d.name,belegt);d.x=h.x;d.y=h.y}
    for(const d of dinge){if(d.art!=='tier'||!d.stufe)continue;
      const belegt=dinge.filter(e=>e!==d).map(e=>[e.x,e.y]),h=heimPlatz(b.plan,{x:d.x,y:d.y},d.name,belegt);d.x=h.x;d.y=h.y}
    for(const d of dinge){if(d.art!=='tier'||!d.stufe)continue;
      /* Seit 16b: Wassertiere zeigen sich scheu im offenen Wasser, nicht am Strand. Seit 16c gilt das nur für Stufe 2:
         auf Stufe 3 steht der Unterschlupf an seinem Platz, und das Tier zieht von dort umher.
         Seit Paket 17: Ein Meerestier liegt nie an Land. Hat sein Gebiet kein Wasser, wohnt und zeigt es sich im nächsten
         Wasser der offenen Karte, auch jenseits des Gebietsrands (aussen, in Weltpixeln, gezeichnet mit den Tieren). */
      const s=tierStelle(raster,b.plan,d.name,d.stufe===2?2:1,{x:d.x,y:d.y});
      if(s.aussen)d.aussen={x:Math.round(s.x),y:Math.round(s.y)};else{d.x=s.x-ox;d.y=s.y-oy}}
    if(regel3An())vomWaldWeg(b,dinge,ox,oy);
    /* Seit 21f: Bäume, die frei auf der Lichtung stehen (plaetze.js). Sie wachsen mit dem Alter des Gebiets, eine Stufe im Monat,
       und lassen sich nicht antippen. Steht ein Ding unter der Krone (ein Unterschlupf, der zum Wasser gerückt ist), fehlt der Baum. */
    {const alter=alterWochen(g.gx,g.gy)*7;
      for(const t of b.plan.baeume??[]){const stufe=stufeAusTagen(alter+t.vor);if(stufe<0)continue;
        const x=Math.round((t.tx+.5)*KACHEL),y=Math.round((t.ty+.78)*KACHEL);
        if(dinge.some(d=>Math.abs(d.x-x)<(d.art==='bauwerk'?60:44)&&d.y>y-72&&d.y<y+20))continue;   // Abstand zu Dingen, mehr zu Bauwerken
        dinge.push({art:'einzelbaum',baum:t.art,stufe,saat:t.saat,x,y})}}
    /* Paket 26: Drumherum in den freien Spalten neben dem Haus und im Wasser am Steg */
    for(const d of [...dinge])if(d.art==='bauwerk'&&d.fertig){const i=nummer(d.id)%4,h=b.plan.hof?.[i];if(!h)continue;
      for(const t of drumherumHier(g,b.plan,d,i)){
        const k=t.wo==='wasser'?h.wasser:t.wo==='spalte0'?h.spalten[0]:t.wo==='spalte1'?h.spalten[1]:null;if(!k)continue;
        const sp=drumherumBild(t.teil,nummer(d.id)+g.nr*3+(t.wo==='spalte1'?1:0));if(!sp)continue;
        dinge.push({art:'drumherum',sp,teil:t.teil,id:d.id,x:(k[0]+.5)*KACHEL,y:(k[1]+1)*KACHEL-(t.wo==='wasser'?6:3)})}}
    /* Paket 37: ein Ruderboot, wo ein fertiger Weg am Meer endet */
    for(const [a,b2] of verbindungen)if((a===g||b2===g)&&b2!==naechstes)for(const [x,y] of bootStellen(wegZwischen(a,b2))){
      const px=(x-g.gx*KB)*KACHEL,py=(y-g.gy*KH)*KACHEL,sp=drumherumBild('boot',g.nr);
      if(sp&&px>28&&py>20&&px<GEBIET_B-28&&py<GEBIET_H-8)dinge.push({art:'drumherum',sp,teil:'boot',id:'ueberfahrt',x:Math.round(px/2)*2,y:Math.round(py/2)*2+4})}
    dinge.sort((a,b)=>a.y-b.y);
    for(const d of dinge){
      if(d.art==='drumherum'){if(d.teil!=='boot')werfer.push({s:d.sp,x:d.x,y:d.y});stempel(bc,d.sp,d.x,d.y);if(d.id!=='ueberfahrt')gezeichnet.drumherum.push(`${d.teil}:${d.id}`);continue}
      if(d.art==='einzelbaum'){const sp=baumBild(d.baum,d.stufe,d.saat);werfer.push({s:sp,x:d.x,y:d.y});stempel(bc,sp,d.x,d.y);continue}
      /* Bauwerk: die Figur steht rechts daneben und hämmert. Kleine Dinge: ein leiser Schein. */
      if(d.inArbeit)arbeit.push(d.art==='bauwerk'?{x:ox+d.x+breiteVon('bauwerk',d.name)+4,y:oy+d.y+2,figur:true,winter,versatz:g.nr*.7}:{x:ox+d.x,y:oy+d.y-10});
      const info={name:d.name,gebietArt:g.art,farbe:farbeVon(d.name)};
      /* Paket 25: Eine Brücke steht über dem Wasser, ihr Bild bringt keins mit. Quer: sie führt nach oben über einen Fluss, der seitwärts läuft. */
      /* Seit v158: ein fertiges Bauwerk wird mit der Zeit größer (ausbau.js) */
      if(d.art==='bauwerk'&&d.fertig&&d.ort?.quer==null){const a=ausbauStufe(d.name,alterVon(g,d));if(a){info.ausbau=a;gezeichnet.ausbau.push(`${a}:${d.id}`)}}
      if(d.art==='bauwerk'&&d.ort?.ort==='ueber'){info.imWasser=true;if(d.ort.quer!=null)info.quer=d.ort.quer}
      else if(d.art==='bauwerk'&&!(welt.orte?amWasser((ox+d.x)/KACHEL,(oy+d.y)/KACHEL):nassBei(ox+d.x,oy+d.y)))info.trocken=true;   // Paket 21, seit 21e für jedes Bauwerk: kein Wasser mitten auf Land, Boote auf Böcken
      else if((d.art!=='tier'||meerestier(d.name))&&imWasser(ox+d.x,oy+d.y))info.imWasser=true;   // Paket 21: kein eigener Teich mitten im Wasser
      /* Vorschau: Heute wird hier etwas begonnen. Die erste Stufe steht blass da, richtig sichtbar ist sie ab morgen früh. */
      if(d.stufe==null){if(d.inArbeit){bc.globalAlpha=.45;ZEICHNER[d.art]?.[0]?.(bc,d.x,d.y,info);bc.globalAlpha=1}continue}
      (d.fertig?gezeichnet.fertig:gezeichnet.baustellen).push(d.id);
      /* Tiere, die bleiben, laufen in ihrem Revier umher. Ihr Schatten wird darum jedes Bild neu gezeichnet. */
      const laeuft=d.art==='tier'&&d.stufe===3;
      const weg=d.id===ohne;
      /* Seit Paket 17: Meerestier im Wasser jenseits des Gebiets. Unterschlupf und Figur stehen bei den Tieren, nicht im Bild des Gebiets. */
      if(d.aussen){const basis={ox,oy,info,phase:hash(nummer(d.id),g.nr,9)*6,saat:nummer(d.id)*131+g.nr*7+3,bahn:undefined};
        if(d.stufe!==2)tiere.push({...basis,id:d.id,x:d.aussen.x,y:d.aussen.y,stufe:1,laeuft:false,sprite:null,heim:d.stufe===3});
        if(d.stufe>=2)mitHerde(tiere,{...basis,id:d.id,x:d.aussen.x,y:d.aussen.y,stufe:d.stufe,laeuft,sprite:laeuft?spriteVon('tier',3,info):null},d);
        continue}
      {const sp=spriteVon(d.art,d.stufe,info);if(sp&&!laeuft&&!weg)werfer.push({s:sp,x:d.x,y:d.y})}
      /* Seit 16c: Wer bleibt, hat sein Zuhause sichtbar an seinem Platz (der Unterschlupf aus Stufe 1) und zieht von dort über die Karte */
      if(laeuft){const hs=spriteVon('tier',1,info);if(hs)werfer.push({s:hs,x:d.x,y:d.y});ZEICHNER.tier?.[1]?.(bc,d.x,d.y,info);
        /* Paket 19: Das Zuhause lässt sich antippen. Schläft das Tier, sagt es das. */
        tippbar.push({id:d.id+'~heim',tierId:d.id,art:'heim',name:d.name,stufe:1,fertig:true,x:ox+d.x,y:oy+d.y,info})}
      if(d.art==='tier'&&d.stufe>=2)mitHerde(tiere,{id:d.id,x:ox+d.x,y:oy+d.y,ox,oy,info,stufe:d.stufe,phase:hash(nummer(d.id),g.nr,9)*6,
        laeuft,bahn:undefined,saat:nummer(d.id)*131+g.nr*7+3,sprite:laeuft?spriteVon('tier',3,info):null},d);
      else{tippbar.push({id:d.id,art:d.art,name:d.name,stufe:d.stufe,fertig:!!d.fertig,x:ox+d.x,y:oy+d.y,info});if(!weg)ZEICHNER[d.art]?.[d.stufe]?.(bc,d.x,d.y,info)}
      for(const l of lichterVon(d.art,d.stufe,d.name,d.x,d.y,LETZTE[d.art],info.ausbau))lichter.push({...l,x:ox+l.x,y:oy+l.y});
      const rp=rauchVon(d.art,d.stufe,d.name,d.x,d.y,LETZTE[d.art],info.ausbau);if(rp)rauch.push({x:ox+rp.x,y:oy+rp.y,p:hash(nummer(d.id),g.nr,5)*6});
    }
    /* Feinheiten in Kartenkoordinaten */
    const glitzern=b.wasser.filter((_,i)=>i%Math.max(1,Math.ceil(b.wasser.length/50))===0).map(([x,y],i)=>({x:ox+x,y:oy+y,p:hash(i,g.nr,3)*6}));
    const gras=b.gras.slice(0,30).map(([x,y],i)=>({x:ox+x,y:oy+y,p:hash(i,g.nr,6)*6}));
    const fluege=b.fluege.map(([x,y],i)=>({x:ox+x,y:oy+y-8,p:hash(i,g.nr,7)*6,s:.6+hash(i,g.nr,8)*.8}));
    const land=landVon(g);if(land)lichter.push(...land.lichter);   // v161: Vulkan, Quellen, Heide, Alter Wald
    const x={g,land,boden:b,licht:null,lichtKey:null,rodung,grundRoh:grund,dingeRoh:dingeBild,kopfRoh:kopfBild(werfer,b.waldbaeume.filter((w,i)=>w.oben&&!rodung.faellt?.[i])),kopf:null,werfer,bild:null,jzKey:null,schattenKey:null,tiere,lichter,arbeit,rauch,glitzern,gras,fluege,tippbar,ohne,orte:dinge.map(d=>({id:d.id,art:d.art,name:d.name??d.teil,x:d.x,y:d.y,wx:ox+d.x,wy:oy+d.y,aussen:!!d.aussen,gezeigt:d.art==='einzelbaum'||d.art==='drumherum'||d.stufe!=null}))};
    jahreszeitAnwenden(x);zusammensetzen(x);
    if(merk)gezeichnet=merk;
    return x;
  }

  /* Seit Paket 17: Ein Weg bis zu einem Anteil (wie zeichneWeg ihn zeichnet), und welche seiner Enden frei sind.
     Ein Ende ist frei, wenn kein anderer sichtbarer Weg näher als 18 Pixel vorbeiführt. */
  function teilBis(p,anteil){if(anteil>=1)return p;let l=0;const d=[];for(let i=1;i<p.length;i++){const s=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);d.push(s);l+=s}
    let rest=l*anteil;const out=[p[0]];for(let i=1;i<p.length;i++){if(rest<=d[i-1]){const q=d[i-1]?rest/d[i-1]:0;out.push([p[i-1][0]+(p[i][0]-p[i-1][0])*q,p[i-1][1]+(p[i][1]-p[i-1][1])*q]);return out}rest-=d[i-1];out.push(p[i])}return out}
  function abstand([x,y],l){let m=Infinity;for(let i=1;i<l.length;i++){const [ax,ay]=l[i-1],[bx,by]=l[i],dx=bx-ax,dy=by-ay,q=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/((dx*dx+dy*dy)||1)));
    m=Math.min(m,Math.hypot(x-ax-dx*q,y-ay-dy*q))}if(l.length===1)m=Math.hypot(x-l[0][0],y-l[0][1]);return m}
  const gleich=(a,b)=>a.length===b.length&&a[0][0]===b[0][0]&&a[0][1]===b[0][1]&&a.at(-1)[0]===b.at(-1)[0]&&a.at(-1)[1]===b.at(-1)[1];
  /* Ein Ende außerhalb des Gebiets ist nicht frei: dort geht der Weg im Nachbargebiet weiter */
  const imGebiet=([x,y])=>x>=0&&y>=0&&x<=KB*KACHEL&&y<=KH*KACHEL;
  function freieEnden(l,alle){const andere=alle.filter(o=>o!==l&&!gleich(o,l));return [l[0],l.at(-1)].map(e=>imGebiet(e)&&!andere.some(o=>abstand(e,o)<18))}

  /* ---------- Regel 3: Felder, Trampelpfade, Fußspuren (Paket 10d) ---------- */
  /* Bauwerk i des Gebiets steht auf Bauplatz i, sein Pfad ist netz[i]. Wird gebaut: Fußspur. Fertig: Trampelpfad.
     Sind danach zwei weitere Bauwerke fertig geworden: Schotter. Felder wachsen mit ihrem Bauwerk.
     Im ersten Gebiet führt ab dem ersten Eintrag eine Fußspur vom Waldrand (dort geht es später ins nächste Gebiet) zur Mitte. */
  /* Die Linien, die zeichneNetz zeichnet (Trampelpfade, Fußspuren, die erste Spur vom Waldrand), in Pixeln des Gebiets */
  function netzLinien(g,plan,inPixel){
    const out=[],bauten=[...welt.fertig.filter(f=>f.gebiet===g.nr&&f.art==='bauwerk').map(alsFertig),...welt.baustellen.filter(x=>x.gebiet===g.nr&&x.art==='bauwerk')];
    let ersteSpur=false,erstesFertig=false;
    for(const d of bauten){const i=nummer(d.id)%4,linie=plan.netz[i];if(!plan.bauplaetze[i]||!linie)continue;
      if(d.fertig||d.stufe!=null||d.inArbeit){out.push(inPixel(linie));if(plan.netz2?.[i])out.push(inPixel(plan.netz2[i]));if(i===0){ersteSpur=true;if(d.fertig)erstesFertig=true}}}
    const etwasDa=welt.schritteGesamt>0||welt.inArbeit.length>0;
    if(g.nr===0&&etwasDa&&naechstes&&lage[naechstes.von]===g){
      const w=wegZwischen(g,naechstes),raus=w.findIndex(([x,y])=>x<g.gx*KB||y<g.gy*KH||x>=(g.gx+1)*KB||y>=(g.gy+1)*KH);
      for(const t of wegTeile(w.slice(0,raus<0?w.length:raus+1)))out.push(inPixel(t));
      if(!ersteSpur&&!erstesFertig&&plan.netz[0])out.push(inPixel(plan.netz[0]))}
    return out;
  }
  /* Paket 26: was um ein fertiges Bauwerk schon steht. Tage seit es fertig ist (das Geschenk: so alt wie sein Gebiet). */
  function drumherumHier(g,plan,d,i){
    if(!d.fertig||!plan.hof?.[i])return [];
    return drumherumVon(d.name,alterVon(g,d))}
  const alterVon=(g,d)=>d.fertigAm?tageZwischen(d.fertigAm,welt.heute):alterWochen(g.gx,g.gy)*7;
  function zeichneNetz(g,gc,plan,inPixel,wasserBei,frei,wege,spuren){
    const fertigeBauten=welt.fertig.filter(f=>f.art==='bauwerk'&&f.aufbau==null).map(f=>f.id);
    const bauten=[...welt.fertig.filter(f=>f.gebiet===g.nr&&f.art==='bauwerk').map(alsFertig),
      ...welt.baustellen.filter(x=>x.gebiet===g.nr&&x.art==='bauwerk')];
    let ersteSpur=false;
    for(const d of bauten){
      const i=nummer(d.id)%4,bp=plan.bauplaetze[i],linie=plan.netz[i];if(!bp||!linie)continue;
      const begonnen=d.stufe!=null||d.inArbeit;
      /* Der Weg beginnt direkt an der Tür: die Linie fängt eine Kachel unter dem Haus an, gezeichnet wird ab der Tür, dort ohne Auslaufen */
      /* Paket 25: Eine Brücke hat keine Tür, ihre Wege beginnen an beiden Enden (netz und netz2) */
      const zweit=plan.netz2?.[i],bruecke=!!bp[3]&&(bp[3].quer!=null||bp[3].v!=null);
      if(d.fertig){const nach=fertigeBauten.length-1-fertigeBauten.indexOf(d.id),art=nach>=2?'schotter':'trampel';
        for(const lin of zweit?[linie,zweit]:[linie]){const l=inPixel(lin),f=frei(l);
          wege.push({punkte:bruecke?l:[[l[0][0],l[0][1]-18],...l],art,wasserBei,frei:[false,f[1]]})}
        gezeichnet.wege.push(`${art}:${d.id}`)}
      else if(begonnen){spuren.push(inPixel(linie));if(zweit)spuren.push(inPixel(zweit));gezeichnet.wege.push(`spur:${d.id}`);if(i===0)ersteSpur=true}
      const feldArt=FELD_AN[d.name];
      if(feldArt&&bp[2]&&d.stufe!=null){const f=feldVon(bp);
        /* Paket 26: Nach etwa zehn Wochen wird das Feld einen Streifen breiter, nach außen. Der Zaun läuft dann um das ganze Feld. */
        const teile=drumherumHier(g,plan,d,i),breit=!!plan.hof?.[i]?.aussen&&teile.some(t=>t.teil==='feldbreit');
        const x0=breit&&bp[2]<0?f.x0-1:f.x0,fb=f.b+(breit?1:0);
        zeichneFeld(gc,x0*KACHEL,f.y0*KACHEL,fb*KACHEL,f.h*KACHEL,d.stufe,feldArt,g.nr*7+i);gezeichnet.felder.push(d.id);
        if(teile.some(t=>t.teil==='zaun')){zeichneZaun(gc,x0*KACHEL,f.y0*KACHEL,fb*KACHEL,f.h*KACHEL,g.nr*7+i);gezeichnet.drumherum.push(`zaun:${d.id}`)}
        if(breit)gezeichnet.drumherum.push(`feldbreit:${d.id}`)}
    }
    /* Erste Spur vom Waldrand: solange das erste Bauwerk nicht fertig ist als Fußspur, danach als Trampelpfad (bis der Pfad ins nächste Gebiet sie überbaut) */
    const etwasDa=welt.schritteGesamt>0||welt.inArbeit.length>0;
    if(g.nr===0&&etwasDa&&naechstes&&lage[naechstes.von]===g){
      const w=wegZwischen(g,naechstes),raus=w.findIndex(([x,y])=>x<g.gx*KB||y<g.gy*KH||x>=(g.gx+1)*KB||y>=(g.gy+1)*KH);
      const teile=wegTeile(w.slice(0,raus<0?w.length:raus+1)).map(inPixel);
      const erstesFertig=bauten.some(d=>d.fertig&&nummer(d.id)%4===0);
      for(const teil of teile){if(erstesFertig)wege.push({punkte:teil,art:'trampel',wasserBei,frei:frei(teil)});else spuren.push(teil)}
      gezeichnet.wege.push(erstesFertig?'trampel:waldrand':'spur:waldrand');
      if(!ersteSpur&&!erstesFertig&&plan.netz[0]){spuren.push(inPixel(plan.netz[0]));gezeichnet.wege.push('spur:erstes')}
    }
  }

  /* v161: Was oben über das Gebiet hinausragt (Türme, das Windrad, gewachsene Häuser), wurde an der Kante abgeschnitten.
     Es kommt auf einen eigenen Streifen, der nach allen Gebieten gezeichnet wird. SAUM: so viel vom Gebiet gehört dazu, damit Schnee und Farben ohne Naht passen. */
  const SAUM=24;
  /* v166: im Meer auch Baumkronen (oben: Bildpunkte über der Kante, aus boden.js), hinter den Bauwerken */
  function kopfBild(werfer,baeume=[]){
    const w=werfer.filter(w=>w.y-w.s.ay<0);if(!w.length&&!baeume.length)return null;
    let hoch=0;for(const b of baeume)for(const p of b.oben)if(-p[1]*2>hoch)hoch=-p[1]*2;
    const h=Math.ceil(Math.max(hoch,...w.map(w=>w.s.ay-w.y))),cv=document.createElement('canvas');cv.width=GEBIET_B;cv.height=h+SAUM;
    const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
    for(const b of baeume)for(const [ix,iy,f] of b.oben){c.fillStyle=f;c.fillRect(ix*2,iy*2+h,2,2)}
    for(const {s,x,y} of werfer)if(y-s.ay<SAUM)c.drawImage(s.bild,Math.round(x)-s.ax,Math.round(y)-s.ay+h);
    return {bild:cv,ueber:h};
  }

  /* ---------- Jahreszeit und Schatten (Paket 9) ---------- */
  /* Seit 21d: auch die Küste neben den Gebieten (Meerzellen) trägt die Jahreszeit, sonst lag im Winter ein grüner Streifen über dem Schnee */
  function meerJz(m){const key=jahreszeitSchluessel(jz);if(m.jzKey!==key){m.jzKey=key;m.bildJz=jz?faerbeBoden(m.bild,jz,m.gx*GEBIET_B,m.gy*GEBIET_H):m.bild}return m.bildJz}
  function jahreszeitAnwenden(x){
    const key=jahreszeitSchluessel(jz);if(x.jzKey===key)return;
    x.jzKey=key;x.schattenKey=null;
    if(!jz){x.grund=x.grundRoh;x.dinge=x.dingeRoh;x.kopf=x.kopfRoh?.bild;return}
    const ox=x.g.gx*GEBIET_B,oy=x.g.gy*GEBIET_H;
    x.grund=faerbeBoden(x.grundRoh,jz,ox,oy);x.dinge=faerbeLaub(x.dingeRoh,jz,ox,oy);
    x.kopf=x.kopfRoh&&faerbeLaub(x.kopfRoh.bild,jz,ox,oy-x.kopfRoh.ueber);
  }
  /* Schatten: jede Form wird an ihrem Fußpunkt geschert, weg von der Sonne. Erst alle in ein Bild, dann einmal blass darüber,
     damit sich Schatten nicht doppelt abdunkeln, wo sie sich überlappen. */
  function schattenSchluessel(){const S=zustandVon(tod).schatten;
    return S&&S.alpha>.01?`${Math.round(Math.atan2(S.dy,S.dx)*40)}|${Math.round(S.laenge*12)}|${Math.round(S.alpha*50)}`:'0'}
  function scherung(S){const L=Math.min(S.laenge,1.25),sc=-L*S.dx*.75;let sd=-L*S.dy*.5;if(Math.abs(sd)<.42)sd=sd<-.05?-.42:.42;return [sc,sd]}
  /* Glanz (Paket 28h): Kanten zur Sonne leuchten leicht auf. Stärke aus der Kraft der Sonne, Seite aus der Richtung der Schatten.
     Gerechnet wird nur, wenn sich Seite, Farbe oder Stärke merklich ändern, dann wie die Schatten ins Bild des Gebiets. */
  function glanzVon(T){
    const kraft=T.licht?.sonne??0;if(kraft<.04)return null;const warm=kraft<.4?1:0,a=Math.round(Math.min(1,kraft/.25)*(warm?.62:.45)*20)/20;
    const lx=T.schatten?-T.schatten.dx:T===TAGESZEIT.morgen?1:T===TAGESZEIT.abend?-1:0;
    return {alpha:a,seite:lx>.35?1:lx<-.35?-1:0,warm};
  }
  const glanzSchluessel=G=>G?`${G.alpha}|${G.seite}|${G.warm}`:'0';
  function zusammensetzen(x){
    const G=glanzVon(zustandVon(tod)),key=schattenSchluessel()+'#'+glanzSchluessel(G);if(x.bild&&x.schattenKey===key)return;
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
    /* Glanz: jede Grafik der Reihe nach, was davor steht, löscht den Glanz dahinter */
    if(G&&x.werfer.length){
      if(!schattenTemp){schattenTemp=document.createElement('canvas');schattenTemp.width=GEBIET_B;schattenTemp.height=GEBIET_H}
      const t=schattenTemp.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,GEBIET_B,GEBIET_H);t.imageSmoothingEnabled=false;
      for(const w of x.werfer){const px=Math.round(w.x)-w.s.ax,py=Math.round(w.y)-w.s.ay;
        t.globalCompositeOperation='destination-out';t.drawImage(schattenform(w.s),px,py);
        t.globalCompositeOperation='source-over';t.drawImage(glanzform(w.s,G.seite,G.warm),px,py)}
      t.globalCompositeOperation='source-over';
      bc.globalAlpha=G.alpha;bc.drawImage(schattenTemp,0,0);bc.globalAlpha=1;
    }
  }
  function waldAnwenden(){
    waldRoh??=erzeugeWald({nebel:false});   // seit 21f: Nebel erst nach den Farben der Jahreszeit
    const zauber=welt?.welt==='fantasy',urzeit=welt?.welt==='urzeit',meer=welt?.welt==='meer',key=jahreszeitSchluessel(jz)+(zauber?'|z':urzeit?'|u':meer?'|m':'');if(wald&&waldKey===key)return;
    /* Seit Paket 14: In der Meereswelt liegt jenseits der Gebiete offenes Meer */
    if(meer){waldKey=key;meerRoh??=erzeugeMeer();wald=meerRoh;return}
    waldKey=key;wald=waldNebel(jz?faerbeLaub(waldRoh,jz,0,0,{anteil:.75,kronenSchnee:true}):waldRoh);
    /* Seit Paket 11b: In der Fantasy-Welt schimmert der unerforschte Wald violett */
    if(zauber){const cv=document.createElement('canvas');cv.width=wald.width;cv.height=wald.height;const x=cv.getContext('2d');
      x.drawImage(wald,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(110,70,170,.22)';x.fillRect(0,0,cv.width,cv.height);wald=cv}
    /* Seit Paket 13: In der Urzeit ist der unerforschte Wald ein dunkler Farnwald, seit Paket 18 trockener und wärmer */
    if(urzeit){const cv=document.createElement('canvas');cv.width=wald.width;cv.height=wald.height;const x=cv.getContext('2d');
      x.drawImage(wald,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(120,96,40,.24)';x.fillRect(0,0,cv.width,cv.height);wald=cv}
  }

  /* Seit Paket 17: das andere Material einer Zelle (im Meer Wald auf dem Land, sonst Wasser auf dem Meer) als Bild, oder null.
     Abgetastet mit vier Punkten pro Kachel, weich hochskaliert, gemerkt pro Karte und Wald. */
  const AHNT=new Set(['urzeit','fantasy','meer']);   // Welten mit Ahnung des Geländes unter dem Nebel (Paket 18 und 21)
  const ahnungMerk=new Map();let ahnungSchluessel='';
  function zeichneAhnung(c,a,x,y){
    if(!a.klein){c.drawImage(a,x,y,GEBIET_B,GEBIET_H);return}
    const vor=c.imageSmoothingEnabled;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    /* Seit v158: mit dem Rand aus den Nachbarn gezeichnet und auf die Zelle zugeschnitten. Beim Verkleinern ein Bildpunkt Überstand gegen Fugen. */
    const u=c.getTransform().a<1?1:0;
    c.save();c.beginPath();c.rect(x-u,y-u,GEBIET_B+2*u,GEBIET_H+2*u);c.clip();ahnungMalen(c,a,x,y);c.restore();c.imageSmoothingEnabled=vor}
  function ahnungMalen(c,a,x,y){const rx=AHNUNG_RAND*GEBIET_B/(a.width-2*AHNUNG_RAND),ry=AHNUNG_RAND*GEBIET_H/(a.height-2*AHNUNG_RAND);
    c.drawImage(a,x-rx,y-ry,GEBIET_B+2*rx,GEBIET_H+2*ry)}
  function ahnung(gx,gy){
    const imMeer=welt?.welt==='meer',schl=`${kartenKennung()}|${waldKey}`;
    if(schl!==ahnungSchluessel){ahnungMerk.clear();ahnungSchluessel=schl}
    const key=`${gx},${gy}`;if(ahnungMerk.has(key))return ahnungMerk.get(key);
    /* Seit Paket 18: In der Urzeit liegt unter dem Nebel die echte Landschaft, grob und weich (klein, wird groß gezeichnet).
       Seit Paket 21 auch in Fantasy (ganz) und im Meer (nur die Inseln, das Meer bleibt durchsichtig). */
    if(AHNT.has(welt?.welt)){const b=erzeugeAhnung(gx,gy,welt.welt);b.klein=true;if(ahnungMerk.size>600)ahnungMerk.clear();ahnungMerk.set(key,b);return b}
    const N=4,mw=KB*N,mh=KH*N,mask=document.createElement('canvas');mask.width=mw;mask.height=mh;
    const mc=mask.getContext('2d'),img=mc.createImageData(mw,mh);let n=0;
    for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){const meer=gelaende(gx*KB+(x+.5)/N,gy*KH+(y+.5)/N).art==='meer';
      if(meer!==imMeer){img.data[(y*mw+x)*4+3]=255;n++}}
    let bild=null;
    const see=imMeer?null:erzeugeWasserAhnung(gx,gy);   // v166: Seen und Flüsse der Standardwelt
    /* v167: einmal mit dem Wald darunter in ein fertiges Stück gebacken. In jedem Bild weich hochgezogen, kostete das Wasser in v166 etwa ein Siebtel der Bildrate. */
    if(see&&!n){bild=document.createElement('canvas');bild.width=GEBIET_B/2;bild.height=GEBIET_H/2;const b=bild.getContext('2d');b.imageSmoothingEnabled=false;b.setTransform(.5,0,0,.5,0,0);
      b.drawImage(wald,0,0);b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high';ahnungMalen(b,see,0,0);bild.ganz=true}
    if(n){mc.putImageData(img,0,0);
      const stoff=imMeer?(waldMitNebel??=waldNebel(waldRoh??=erzeugeWald({nebel:false}))):(meerRoh??=erzeugeMeer());
      bild=document.createElement('canvas');bild.width=GEBIET_B;bild.height=GEBIET_H;const b=bild.getContext('2d');
      b.drawImage(stoff,0,0,GEBIET_B,GEBIET_H);b.globalCompositeOperation='destination-in';b.imageSmoothingEnabled=true;b.drawImage(mask,0,0,GEBIET_B,GEBIET_H);
      if(see){b.globalCompositeOperation='source-over';ahnungMalen(b,see,0,0)}}
    if(ahnungMerk.size>400)ahnungMerk.clear();
    ahnungMerk.set(key,bild);return bild;
  }

  /* ---------- Welt übernehmen ---------- */
  /* Zurückspulen (v158), rueck: die Karte zeigt die Welt eines früheren Tages. Kamera, Grenze und Zoom bleiben, wie sie sind, nichts wird gemerkt
     und nichts gerodet, und Gebiete, an denen sich seit dem letzten Schritt nichts geändert hat, werden wiederverwendet.
     tod: das Licht dieses Tages, gleich beim Bauen, sonst würde alles zweimal eingefärbt. bleibt: Kamera nicht zur Baustelle bewegen. */
  function setWelt(w,{rueck:zurueck=false,tod:licht=null,bleibt=false,halten=false}={}){
    const war=rueck;if(halten)angehalten=true;else freigeben();rueck=zurueck?tagMs(w.heute):0;
    if(licht)tod={...licht,jahreszeit:jzRoh};   // die Jahreszeit bleibt die von heute: alles umzufärben dauert auf jeder Stufe länger als der Rest zusammen
    if(war&&!rueck){for(const s of rueckBoden)bodenMerk.delete(s);rueckBoden=[];rueckMerk=new Map()}
    if(rueck){lichten=null;roden_=null;aufriss=null}
    const offenVorher=offen,weltVorher=welt?.welt;
    welt=w;offen=w.gebiete.length;jz=wirk(jzRoh);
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
    gezeichnet={fertig:[],baustellen:[],arbeit:[],wege:[],felder:[],drumherum:[],ausbau:[]};wackel=null;
    /* Seit 16c: Boden der ganzen offenen Karte in Klassen, darüber ziehen die Tiere (bewegung.js) */
    raster=baueRaster([...lage.slice(0,offen).map(g=>{const {plan,stand}=boden(g,wegeVon(g));return {g,plan,stand:regel3An()?stand:null}}),...[...meerZellen.values()].map(m=>({g:m,meer:true}))]);
    /* Seit Paket 17 vor den Gebieten: ein Meerestier ohne Wasser im eigenen Gebiet sucht es auf der ganzen offenen Karte */
    gebiete=new Map(lage.slice(0,offen).map(g=>[g.nr,rueck?baueRueck(g):baueGebiet(g)]));
    for(const x of gebiete.values())gezeichnet.arbeit.push(...x.arbeit);
    tiereVerteilen();
    if(!rueck)pruefeRodung();
    waldAnwenden();{const nw=welt?.welt??'standard',ton={fantasy:[214,198,244],urzeit:[224,182,150],meer:[214,230,236]}[nw];if(!nebelBild||nebelWelt!==nw){nebelBild=ton?erzeugeNebel(ton):erzeugeNebel();nebelWelt=nw;wolkenTon=ton??null}}
    if(!loch||!rueck||offen!==offenVorher||weltVorher!==welt.welt)loch=nebelLoch();
    if(rueck){for(const x of gebiete.values())zusammensetzen(x);bitteZeichnen();return}
    grenze=flaeche(lage,offen,RAND);ohneRand=flaeche(lage,offen,0);
    neuVermessen();if(!bleibt)zumFokus();else bitteZeichnen();
  }
  /* Ein Gebiet beim Zurückspulen: neu gebaut nur, wenn sich dort etwas geändert hat. Der Schlüssel nennt alles, wovon das Bild abhängt:
     Boden (Nachbarn, Wege, Alter), was darauf steht, wie alt Hof und Bauwerk sind, der Rang für den Schotterweg, der Weg nach draußen. */
  function baueRueck(g){
    const b=boden(g,wegeVon(g)),bauten=welt.fertig.filter(f=>f.art==='bauwerk'),hier=welt.fertig.filter(f=>f.gebiet===g.nr);
    const key=JSON.stringify([hier.map(f=>f.id+f.name+(f.art==='bauwerk'?[Math.min(2,bauten.length-1-bauten.indexOf(f)),drumherumVon(f.name,alterVon(g,f)).length,ausbauStufe(f.name,alterVon(g,f))]:'')),
      welt.baustellen.filter(x=>x.gebiet===g.nr).map(x=>[x.id,x.name,x.stufe,x.inArbeit]),verbindungen.map(([a,c])=>a===g||c===g?[a.nr,c.nr,c===naechstes]:0).filter(Boolean),g.nr===0&&(welt.schritteGesamt>0||welt.inArbeit.length>0),
      hier.some(f=>f.art==='tier')||welt.baustellen.some(x=>x.gebiet===g.nr&&x.art==='tier')?offen:0]);
    const alt=rueckMerk.get(g.nr);
    if(alt&&alt.key===key&&alt.x.boden===b){const x=alt.x;x.g=g;jahreszeitAnwenden(x);for(const a of x.tiere)a.bahn=undefined;return x}
    const x=baueGebiet(g);rueckMerk.set(g.nr,{key,x});return x;
  }

  /* Paket 37: Tiere weichen einander aus. Dafür müssen alle bekannt sein, bevor das erste läuft, immer in derselben Reihenfolge
     (die älteren zuerst, sie behalten ihren Platz, wenn eins dazukommt). Wer noch scheu ist, steht fest und zählt als Hindernis. */
  function tiereVerteilen(){
    const alle_=[...gebiete.values()].flatMap(x=>x.tiere.filter(a=>!a.begleiter&&!a.heim).map(a=>[x.g.nr,nummer(a.id),a,x.g])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    /* v166: mehrere von einer Art ziehen zusammen, jedes behält sein eigenes Zuhause und seinen Eintrag beim Antippen */
    const bleibt=alle_.filter(e=>e[2].laeuft),zug=herdenBilden(bleibt.map(([,,a,g])=>({name:a.info.name,gx:g.gx,gy:g.gy,n:a.n})));
    for(const e of alle_){e[2].folgt=undefined;e[2].schlafSeite=undefined;e[2].zahl=e[2].n}
    bleibt.forEach(([,,a],i)=>{const z=zug[i];if(!z)return;const vorn=bleibt[z.vorn][2];Object.assign(a,{folgt:vorn,k:z.k,breit:null,v:[0,0],vk:null});vorn.zahl++});
    const alle=alle_.map(e=>e[2]).filter(a=>!a.folgt);
    for(const a of alle)if(!a.laeuft&&a.stufe>=2)festesTier(raster,a.info.name,a,bildPlatz(a),a.zahl);
    for(const a of alle)if(a.laeuft)a.bahn=bahnFuer(raster,a.info.name,{x:a.x,y:a.y},a.saat,bildPlatz(a),a.zahl);
  }
  const bildBreite=a=>{const r=rahmen(a.sprite??spriteVon('tier',a.stufe,a.info));return Math.max(10,r.x1-r.x0)};
  /* Platz, den das Bild braucht: hohe Tiere (Langhälse) verdecken auch, wer hinter ihnen steht */
  const bildPlatz=a=>{const r=rahmen(a.sprite??spriteVon('tier',a.stufe,a.info));return Math.max(bildBreite(a),(r.y1-r.y0)*1.1)};

  /* Wo der Nebel weicht: über offenen Gebieten ist er weg, zum Unerforschten hin kommt er weich zurück.
     Seit Paket 17 liegt er auch über dem Meer neben den Gebieten, das sah sonst aus wie schon aufgedeckt.
     Ein kleines Bild mit einem Pixel pro Kachel, deckend wo kein Nebel sein soll. Es wird weich hochskaliert. */
  /* Wie viel Nebel an einem Punkt liegt (0 offen, 1 ganz unerforscht), aus der Maske des Lochs */
  /* Weich zwischen den Kacheln gerechnet, sonst springen Teilchen an Kachelgrenzen an und aus (das flackerte) */
  function nebelBei(x,y){if(!loch)return 1;const fx=x/KACHEL-loch.tx0-.5,fy=y/KACHEL-loch.ty0-.5,ix=Math.floor(fx),iy=Math.floor(fy),wx=fx-ix,wy=fy-iy;
    const A=(tx,ty)=>tx<0||ty<0||tx>=loch.w||ty>=loch.h?0:loch.daten[(ty*loch.w+tx)*4+3]/255;
    return 1-((A(ix,iy)*(1-wx)+A(ix+1,iy)*wx)*(1-wy)+(A(ix,iy+1)*(1-wx)+A(ix+1,iy+1)*wx)*wy)}
  /* Seit Paket 21e (Wunsch des Nutzers): Teilchen des Wetters (Glitzern, Wind, Sand) sind schon im dünnen Rand des Nebels deutlich
     und treiben ab und zu ein Stück über die Grenze ins offene Gebiet, dort schwach und nach gut einer Kachel vorbei. */
  function teilchenBei(x,y){const f=nebelBei(x,y);if(f>.001)return Math.min(1,f*2.4+.12);if(!loch)return 0;
    const fx=x/KACHEL-loch.tx0-.5,fy=y/KACHEL-loch.ty0-.5,ix=Math.floor(fx),iy=Math.floor(fy),wx=fx-ix,wy=fy-iy;
    const A=(tx,ty)=>tx<0||ty<0||tx>=loch.w||ty>=loch.h?0:loch.daten[(ty*loch.w+tx)*4]/255;
    const r=(A(ix,iy)*(1-wx)+A(ix+1,iy)*wx)*(1-wy)+(A(ix,iy+1)*(1-wx)+A(ix+1,iy+1)*wx)*wy;
    return r*r*.45}
  /* Seit 21c (Wunsch des Nutzers): im offenen Gebiet liegt kein Nebel, er setzt erst an der Grenze ein und wird nach außen
     über so viele Kacheln dichter */
  const istMeer2=()=>{const K=aktuelleKarte();return K.merkmale==='meer'&&K.flut>=2};
  const AUSLAUF_NEBEL=5,AUSLAUF_MEER=9;   // Paket 37: im Meer weicher und mit welligem Rand, sonst zeichnet der Nebel die Rechtecke der Gebiete nach
  function nebelLoch(){
    const offen=(tx,ty)=>zelle.has(`${Math.floor(tx/KB)},${Math.floor(ty/KH)}`);
    let gx0=Infinity,gy0=Infinity,gx1=-Infinity,gy1=-Infinity;
    for(const k of zelle.keys()){const [x,y]=k.split(',').map(Number);gx0=Math.min(gx0,x);gy0=Math.min(gy0,y);gx1=Math.max(gx1,x);gy1=Math.max(gy1,y)}
    /* Abstand zur Grenze des Erforschten in Kacheln. Innen ist alles frei, außen kommt der Nebel weich zurück. */
    const meer2=istMeer2(),AUS=meer2?AUSLAUF_MEER:AUSLAUF_NEBEL,zellen=[...zelle.keys()].map(k=>k.split(',').map(Number)),M=AUS+1,R=meer2?2:7,tx0=gx0*KB-M,ty0=gy0*KH-M,w=(gx1-gx0+1)*KB+2*M,h=(gy1-gy0+1)*KH+2*M;
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const lc=cv.getContext('2d'),img=lc.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const tx=tx0+x,ty=ty0+y,auf=offen(tx,ty);
      let d=R+1;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const e=Math.hypot(dx,dy);if(e<d&&offen(tx+dx,ty+dy)!==auf)d=e}
      if(meer2&&!auf){d=Infinity;for(const [gx,gy] of zellen)d=Math.min(d,Math.hypot(Math.max(gx*KB-tx,tx-gx*KB-KB+1,0),Math.max(gy*KH-ty,ty-gy*KH-KH+1,0)));
        d=d+Math.min(1,(d-.5)/2.5)*(vn(tx/5+9100,ty/5+9100)-.5)*6;d=Math.max(.5,d)}
      const t=auf?1:Math.max(0,Math.min(1,1-(d-.5)/AUS)),a=t*t*(3-2*t);img.data[(y*w+x)*4+3]=Math.round(a*255);
      img.data[(y*w+x)*4]=auf?Math.round(Math.max(0,Math.min(1,1-(d-.5)/1.6))*255):0}   // seit 21e: wie nah eine offene Kachel am Nebel liegt (für die Teilchen)
    lc.putImageData(img,0,0);
    return {bild:cv,x:tx0*KACHEL,y:ty0*KACHEL,b:w*KACHEL,hoehe:h*KACHEL,daten:img.data,tx0,ty0,w,h};   // hoehe in Pixeln, h in Kacheln (bis 21c stand beides als h da, die Maske wurde zu einem Streifen)
  }

  /* Seit Paket 16: Wird die Welt neu gesetzt, während die Karte nicht zu sehen ist (Umzug oder Neubeginn im Rückblick),
     ist ihr Rahmen 0 mal 0. Dann ergäbe sich der Zoom 0 und das Zeichnen liefe endlos. Die Rechnung wartet deshalb,
     bis die Karte wieder zu sehen ist (ResizeObserver unten). */
  let spaeterVermessen=false,spaeterFokus=false;   // seit Paket 33 getrennt: nur ein verschobener Fokus führt beim Wiederzeigen zur Baustelle
  const zuSehen=()=>{const r=canvas.parentElement.getBoundingClientRect();return r.width>0&&r.height>0};
  /* Spiel oben und unten für die Leisten über der Karte (Datum, Hinweise, Knopf Heute, Reiter) */
  const FREI={o:.3,u:.25};
  const bg=(kk,vw,vh,stufen)=>begrenze(kk,vw,vh,grenze,stufen,FREI);
  function neuVermessen(){freigeben();if(!zuSehen()){spaeterVermessen=true;return}const {vw,vh,dpr}=groesse();st=zoomStufen(vw,vh,ohneRand,dpr);k=bg({...k,z:rasten(k.z,st)},vw,vh,st)}

  /* Start dort, wo heute gearbeitet wird, sonst beim Bauwerk im aktuellen Gebiet, sonst in der Mitte des aktuellen Gebiets */
  function fokus(){
    const ak=gebiete.get(welt.aktuellesGebiet)??[...gebiete.values()].at(-1);
    if(ak.arbeit.length)return ak.arbeit[0];
    const g=ak.g;return {x:g.gx*GEBIET_B+GEBIET_B/2,y:g.gy*GEBIET_H+GEBIET_H/2};
  }
  function zumFokus(gleitend=false){if(!zuSehen()){spaeterVermessen=spaeterFokus=true;return}const {vw,vh}=groesse(),f=fokus();schwung=null;const ziel=bg({x:f.x,y:f.y,z:st.nah},vw,vh,st);
    if(gleitend&&!ruhig.matches)anim={von:{...k},nach:ziel,t0:performance.now(),dauer:420};else{anim=null;k=ziel}bitteZeichnen()}

  /* ---------- Zeichnen ---------- */
  /* foto (v163): {W,H,s,ox,oy} für eine eigene Fläche, der Bildschirm bleibt dann, wie er ist */
  function zeichne(zeit,foto=null){
    const t0=performance.now();
    const {vw,vh,dpr}=foto?{vw:foto.W,vh:foto.H,dpr:1}:groesse();
    if(!(k.z>0)||vw<=1||vh<=1)return;                // nicht zu sehen oder noch nicht vermessen (siehe neuVermessen)
    const q=foto?1:k.z>=1?Math.floor(k.z):2, W=Math.ceil(vw/q), H=Math.ceil(vh/q), s=foto?foto.s:k.z/q;
    if(!foto){if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    const cssW=W*q/dpr+'px',cssH=H*q/dpr+'px';
    if(canvas.style.width!==cssW){canvas.style.width=cssW;canvas.style.height=cssH}}
    const ox=foto?foto.ox:Math.round(W/2-k.x*s),oy=foto?foto.oy:Math.round(H/2-k.y*s);if(!foto)abbildung={q,s,ox,oy,dpr};
    c.setTransform(1,0,0,1,0,0);c.fillStyle='#0c1912';c.fillRect(0,0,W,H);
    if(!welt)return;
    c.setTransform(s,0,0,s,ox,oy);c.imageSmoothingEnabled=s<1;
    const sicht={x0:-ox/s,y0:-oy/s,x1:(W-ox)/s,y1:(H-oy)/s};
    const sichtbar=[];
    /* 1. Wald unter allem, durchgehend gekachelt */
    const ahnt=welt?.welt==='urzeit'||welt?.welt==='fantasy';   // seit Paket 18 (Fantasy seit 21): dort liegt statt Wald die Ahnung der Landschaft
    /* Seit Paket 21: wo eine Ahnung liegt, ist ihr Meer durchsichtig, darunter liegt offenes Meer (sonst gäbe es eine Kante zum Meer an der Küste) */
    const unter=ahnt?(meerRoh??=erzeugeMeer()):wald;
    for(let gy=Math.floor(sicht.y0/GEBIET_H);gy<=Math.floor(sicht.y1/GEBIET_H);gy++)
      for(let gx=Math.floor(sicht.x0/GEBIET_B);gx<=Math.floor(sicht.x1/GEBIET_B);gx++)if(!ahnung(gx,gy)?.ganz)c.drawImage(unter,gx*GEBIET_B,gy*GEBIET_H);
    /* 1b. Seit Paket 17: Unerforschtes zeigt seine Form. Unter dem Nebel ist Land Wald und Meer Wasser, in allen Welten.
       Im Meer liegt darum Wald auf dem Land der Inseln (sonst wäre eine Insel am Gebietsrand abgeschnitten), in den
       anderen Welten Wasser auf dem Meer (sonst läge eine Küste im Wald). Auch unter den offenen Gebieten, deren Rand durchsichtig ist. */
    for(let gy=Math.floor(sicht.y0/GEBIET_H);gy<=Math.floor(sicht.y1/GEBIET_H);gy++)
      for(let gx=Math.floor(sicht.x0/GEBIET_B);gx<=Math.floor(sicht.x1/GEBIET_B);gx++){const a=ahnung(gx,gy);if(a)zeichneAhnung(c,a,gx*GEBIET_B,gy*GEBIET_H)}
    /* Paket 37: Wellen über dem Wasser des Unerforschten. Wo Land liegt, deckt der Nebel sie fast zu. */
    if(istMeer2())for(let gy=Math.floor(sicht.y0/GEBIET_H);gy<=Math.floor(sicht.y1/GEBIET_H);gy++)
      for(let gx=Math.floor(sicht.x0/GEBIET_B);gx<=Math.floor(sicht.x1/GEBIET_B);gx++){const a=ahnung(gx,gy);if(a)c.drawImage(a.wellen??=erzeugeWellen(gx,gy),gx*GEBIET_B,gy*GEBIET_H)}
    /* 2. Gebiete (am Rand durchsichtig) und Meer jenseits der Küsten */
    for(let gy=Math.floor(sicht.y0/GEBIET_H)-1;gy<=Math.floor((sicht.y1+120)/GEBIET_H);gy++)   // 120: was von unten hereinragt
      for(let gx=Math.floor(sicht.x0/GEBIET_B)-1;gx<=Math.floor(sicht.x1/GEBIET_B);gx++){
        const nr=zelle.get(`${gx},${gy}`),m=meerZellen.get(`${gx},${gy}`);
        if(nr!=null){const x=gebiete.get(nr);c.drawImage(x.bild,gx*GEBIET_B,gy*GEBIET_H);sichtbar.push(x)}
        else if(m&&!AHNT.has(welt?.welt))c.drawImage(meerJz(m),gx*GEBIET_B,gy*GEBIET_H);   // seit Paket 21: wo eine Ahnung liegt, zeigt sie auch diese Zellen (sonst gerade Kanten)
      }
    for(const x of sichtbar)if(x.kopf)c.drawImage(x.kopf,x.g.gx*GEBIET_B,x.g.gy*GEBIET_H-x.kopfRoh.ueber);
    const T=zustandVon(tod),J=wirk(T.jahreszeit),still=!!foto||ruhig.matches;sichtNow=sicht;
    const z=still?2:zeit;
    /* Paket 36: alles, was das Wetter zum Zeichnen braucht */
    const wu=wet?{c,W,H,s,ox,oy,sicht,z,still,T,w:wet,welt:welt?.welt??'standard',px:dpr/q,auf:aufJetzt(s,ox,oy,W,H,still),bogenOrt:bogenOrt()}:null;
    /* Tiere */
    const jetzt=Date.now()/1000,S=T.schatten,schatten=S&&S.alpha>.01?scherung(S):null,glanz=glanzVon(T);
    /* Seit 16c: alle Tiere der Karte, nicht nur die der sichtbaren Gebiete, denn sie ziehen umher. Wer schläft, ist im Unterschlupf. */
    const unterwegs=[];
    for(const x of gebiete.values())for(const a of x.tiere){const p=ortVonTier(a);if(!p)continue;
      if(p.x<sicht.x0-40||p.x>sicht.x1+40||p.y<sicht.y0-10||p.y>sicht.y1+60)continue;unterwegs.push([a,p])}
    unterwegs.sort((u,v)=>u[1].y-v[1].y);
    for(const [a,p] of unterwegs){
      /* Angetippt (Paket 12): zwei kleine Sprünge, dabei dreht es sich einmal um */
      /* Seit Paket 19 nach Art: hoppeln, stampfen, flattern, abtauchen, aus dem Wasser springen, blasen, trippeln */
      const w=wackel&&wackel.id===a.id&&!still?Math.min(1,(performance.now()-wackel.t0)/wackel.dauer):null;
      const v=w!=null?verlauf(wackel.art,w):null;
      const tx=p.x+(v?.dx??0)*(p.schaut===1?-1:1),ty=p.y+(v?.dy??0),dreh=(p.schaut===1)!==!!v?.spiegeln;
      if(v&&wackel.art!=='springen'&&wackel.art!=='blasen')zeichneTeilchen(c,teilchen(wackel.art,w,-12),p.x,p.y);
      if(v&&v.sicht<1)c.globalAlpha=v.sicht;
      if(v?.dreh){c.save();c.translate(tx,ty);c.rotate(v.dreh*(dreh?-1:1));c.translate(-tx,-ty)}
      /* Paket 23: Haltung (gehen, fliegen, schwimmen, fressen, liegen) und Höhe über dem Boden */
      const hal=!v&&(a.sprite||tauchtGerade(a,p))?haltungJetzt(a,p,z,still):null,imNass=hal?.h?.art==='wasser',h=hal?.h??null,hoch=hal?.hoch??0;
      const regung=p.laeuft||h||p.schlaeft?0:(!still&&Math.sin(z*.9+a.phase)>.55?1:0);   // beim Laufen kein Kopfnicken, nur in der Rast
      const sp=h?tierBild(a.info,imNass?3:a.stufe,0,h)??a.sprite:a.sprite,ty2=ty-hoch;
      /* Seit Paket 29: Große Tiere im Meer (Wale, Walhai, Manta) ziehen meist als dunkler Schatten unter der Oberfläche
         und tauchen ab und zu auf. Wer im Unterschlupf schläft oder angetippt wird, ist ganz zu sehen. */
      const auf=!sp||v||imNass||p.schlaeft||!UNTER_WASSER.has(a.info.name)?1:Math.max(0,Math.min(1,(Math.sin(z*.11+a.phase*1.7)-.72)/.18));
      if(auf<1){if(dreh){c.save();c.translate(tx*2,0);c.scale(-1,1)}
        c.globalAlpha=.5*(1-auf);c.drawImage(schattenform(sp),Math.round(tx)-sp.ax,Math.round(ty2)-sp.ay+2);c.globalAlpha=1;
        if(dreh)c.restore();
        if(auf<=0){if(v?.dreh)c.restore();continue}
        c.globalAlpha=auf}
      if(hal?.flug){c.globalAlpha=.22*Math.max(.3,1-hoch/40);c.fillStyle='#1a1428';const sw=Math.max(4,Math.round(sp.ax*.35));c.fillRect(Math.round(tx)-sw,Math.round(ty)-1,sw*2,2);c.fillRect(Math.round(tx)-sw+2,Math.round(ty)-2,sw*2-4,4);c.globalAlpha=1}
      else if(sp&&schatten&&!imNass){c.save();c.globalAlpha=S.alpha;c.transform(1,0,schatten[0],schatten[1],tx,ty);if(dreh)c.scale(-1,1);
        c.drawImage(schattenform(sp),-sp.ax,-sp.ay);c.restore();if(auf<1)c.globalAlpha=auf}
      if(hal?.welle)zeichneWelle(c,tx,ty,p.schaut,z+a.phase,hal.welle);
      if(hal?.ring)zeichneRing(c,tx,ty,z+a.phase,hal.ring);
      if(dreh){c.save();c.translate(tx*2,0);c.scale(-1,1)}
      if(hal?.dreh){c.save();c.translate(Math.round(tx),Math.round(ty2)-8);c.rotate(hal.dreh);c.translate(-Math.round(tx),8-Math.round(ty2))}
      zeichneTier(c,tx,ty2,a.info,imNass?3:a.stufe,regung,h);
      if(hal?.dreh)c.restore();
      if(sp&&glanz&&!regung&&!v&&auf>=1&&!imNass){c.globalAlpha=glanz.alpha;c.drawImage(glanzform(sp,dreh?-glanz.seite:glanz.seite,glanz.warm),Math.round(tx)-sp.ax,Math.round(ty2)-sp.ay);c.globalAlpha=v&&v.sicht<1?v.sicht:1}
      if(hal?.blas!=null)zeichneBlas(c,tx-hal.halb*.55,ty-hal.ueber,hal.blas);
      if(hal?.platsch!=null)zeichnePlatsch(c,tx+hal.platschX,ty,hal.platsch);
      if(dreh)c.restore();
      if(v?.dreh)c.restore();
      c.globalAlpha=1;
      if(v&&(wackel.art==='springen'||wackel.art==='blasen'))zeichneTeilchen(c,teilchen(wackel.art,w,-14).map(t=>({...t,x:t.x*(p.schaut===1?-1:1)})),p.x,p.y)}
    if(wackel&&wackel.ding)zeichneWackel(c,still);
    /* Feinheiten */
    if(!still){
      for(const x of sichtbar){
        for(const f of x.glitzern){const a=Math.sin(z*1.7+f.p);if(a<.5)continue;c.globalAlpha=a*T.glitzern;c.fillStyle='#e8f6ff';c.fillRect(f.x,f.y,2,2)}
        c.globalAlpha=1;
        const grasFarbe=welt?.welt==='urzeit'?['#c4ae64','#8a7a3c']:!J?['#7aa84e','#3b6a2c']:J.natur.herbst>.5||J.natur.matt>.5?['#b0a050','#6d6a30']:J.natur.frisch>.5?['#8cc05a','#467a2e']:['#7aa84e','#3b6a2c'];
        if(!J||J.schnee<.6)for(const f of x.gras){const l=Math.sin(z*1.4+f.p)>0?2:0;c.fillStyle=grasFarbe[0];c.fillRect(f.x+l,f.y-4,2,2);c.fillStyle=grasFarbe[1];c.fillRect(f.x,f.y-2,2,4)}
        /* Tau am Morgen: kleine helle Funken im Gras */
        if(T.tau>.05){c.fillStyle='#f4fbff';for(const f of x.gras){const a=Math.sin(z*2.3+f.p*3);if(a<.55)continue;c.globalAlpha=T.tau*(a-.55)*2.2;c.fillRect(f.x+3,f.y-3,1,1);c.fillRect(f.x-2,f.y,1,1)}c.globalAlpha=1}
        /* Seit Paket 11b: über dem Hexenmoor ziehen Nebelschwaden. Glühwürmchen, Lichter im Zauberwald und Sterne im Wasser leuchten seit 21c nach der Lichtkarte (leuchtendes). */
        if(x.g.art==='hexenmoor'){c.fillStyle='#d8e4d0';for(let i=0;i<6;i++){const nr=x.g.nr,sp=hash(i,nr,31),t=(z/(45+sp*30)+hash(i,nr,32))%1,bx=Math.round(x.g.gx*GEBIET_B+((hash(i,nr,33)+t*.4)%1)*GEBIET_B),by=Math.round(x.g.gy*GEBIET_H+20+hash(i,nr,34)*(GEBIET_H-40));
          c.globalAlpha=Math.sin(t*Math.PI)*.16;c.fillRect(bx-40,by-4,80,8);c.fillRect(bx-28,by-8,56,16);c.fillRect(bx-14,by-10,28,20)}}
        c.globalAlpha=1;
        /* Rauch aus dem Kamin: ein paar Wölkchen, die steigen, wachsen und verblassen */
        for(const r of x.rauch)for(let i=0;i<6;i++){const a=(z*.18+i/6+r.p)%1,s=2+Math.round(a*3)*2,px=Math.round((r.x+a*14+Math.sin(a*5+r.p)*3)/2)*2,py=Math.round((r.y-a*40)/2)*2;
          const k=s>=6?2:0;c.globalAlpha=(1-a)*.75;c.fillStyle=a<.3?'#8d8a86':a<.6?'#b0adaa':'#d2d0cd';c.fillRect(px-s/2,py-s/2+k,s,s-2*k);if(k)c.fillRect(px-s/2+k,py-s/2,s-2*k,s)}
        c.globalAlpha=1;
        if(x.land)maleLand(c,x.g,x.land,z,{tau:moorNebel(T),herbst:J?J.natur.herbst*(1-J.natur.kahl):0});
        /* Fallende Blätter im Herbst */
        if(J&&J.laub>.02){const n=Math.round(16*J.laub),nr=x.g.nr;
          for(let i=0;i<n;i++){const s=hash(i,nr,11),t=(z/(7+s*5)+hash(i,nr,12))%1,bx=x.g.gx*GEBIET_B+hash(i,nr,13)*GEBIET_B,by=x.g.gy*GEBIET_H+hash(i,nr,14)*(GEBIET_H-70);
            const px=Math.round(bx+Math.sin(t*9+s*6)*7+t*14),py=Math.round(by+t*64);
            c.globalAlpha=t<.12?t/.12:t>.85?(1-t)/.15:1;c.fillStyle=['#c8582c','#e09a3a','#d8b448'][i%3];c.fillRect(px,py,2,2);if(Math.sin(t*16+i)>0)c.fillRect(px+2,py+1,1,1)}
          c.globalAlpha=1}
        /* Schneefall an manchen Wintertagen */
        const sf=wet?wet.schnee:(J?.schneefall??0);   // seit Paket 36 aus dem Wetter des Tages (dieselben Schneetage)
        if(sf>.02){const n=Math.round(80*sf),nr=x.g.nr;c.fillStyle='#f6f9ff';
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
    /* Wald lichten (Paket 10d): beim ersten Öffnen nach dem Onboarding liegt über dem ersten Gebiet noch Wald, der von der Mitte aus weicht.
       Seit 16b nach Umzug oder Neubeginn über allen offenen Gebieten, nacheinander. */
    if(lichten)zeichneLichten(c,performance.now());
    if(roden_)zeichneRodung(c,performance.now());
    if(wu)wetterUnten(wu);   // Paket 36: Wolkenschatten, Schwaden, Sandbänder, Regenvorhänge, Dampf
    /* Nebel über der ganzen Karte: eine weiche, nahtlose Schicht, die langsam zieht (bei reduzierter Bewegung steht sie) */
    /* Seit Paket 5 nur über dem Unerforschten: dort liegt ein heller Schleier mit ziehenden Schwaden, die offenen Gebiete bleiben klar. */
    /* Seit 16b zieht er deutlicher: eine zweite, größere Schicht treibt schräg dagegen und atmet, und ab und zu zieht
       eine Wolke über alles, auch über die offenen Gebiete und die Dinge. */
    {const NB=GEBIET_B*2.5,NH=GEBIET_H*2.5,dx=(z*14)%NB,dy=(z*5)%NH;
      if(!nebelFlaeche)nebelFlaeche=document.createElement('canvas');
      const NF=4,nw=Math.ceil(W/NF),nh=Math.ceil(H/NF);   // Nebel ist weich, ein Viertel der Auflösung reicht
      if(nebelFlaeche.width!==nw||nebelFlaeche.height!==nh){nebelFlaeche.width=nw;nebelFlaeche.height=nh}
      const n=nebelFlaeche.getContext('2d');
      n.setTransform(1,0,0,1,0,0);n.clearRect(0,0,nw,nh);n.setTransform(s/NF,0,0,s/NF,ox/NF,oy/NF);n.imageSmoothingEnabled=true;
      const sn=J?.schnee??0,wt=WETTER_TON[welt?.welt],[nr,ng,nb]=T.nebel.map((v,i)=>v+([236,242,248][i]-v)*sn*.45).map((v,i)=>wt?Math.round(v+(wt[0][i]-v)*wt[1]):v);   // im Winter weißer, seit Paket 21 zur Farbe der Welt gezogen
      /* Seit Paket 21: die Grundfüllung wirkt wieder (vorher stand sie im Kommentar). Ein gleichmäßiger Schleier über allem Unerforschten,
         in jeder Welt, auch als dünner Dunst über dem Meer. So ist klar, wo der Nebel liegt. */
      n.fillStyle=`rgba(${nr},${ng},${nb},${SCHLEIER[welt?.welt]??.42})`;n.fillRect(sicht.x0-2,sicht.y0-2,sicht.x1-sicht.x0+4,sicht.y1-sicht.y0+4);
      nebelMuster(n,sicht,dx,dy,NB,NH);
      {const NB2=NB*1.6,NH2=NH*1.6,dx2=((-z*9)%NB2+NB2)%NB2+NB2*.37,dy2=(z*7)%NH2+NH2*.21;
        n.globalAlpha=.55+.35*Math.sin(z/11);
        nebelMuster(n,sicht,dx2,dy2,NB2,NH2);
        n.globalAlpha=1}
      schleierBaender(n,sicht,z,welt?.welt);   // seit Paket 21: Schimmer, Sandsturm, Nebelbänke
      if(loch){n.globalCompositeOperation='destination-out';n.drawImage(loch.bild,loch.x,loch.y,loch.b,loch.hoehe);n.globalCompositeOperation='source-over'}
      if(!still){const w=wolkenTon??[236,240,244],m=(a,b)=>Math.round(a*.4+b*.6);zeichneWolken(n,sicht,jetzt,`rgb(${m(nr,w[0])},${m(ng,w[1])},${m(nb,w[2])})`)}   // Wolken: halb Licht der Tageszeit, halb Farbe der Welt
      c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.globalAlpha=Math.min(.85,.5+.25*T.nebelK);c.drawImage(nebelFlaeche,0,0,nw*NF,nh*NF);c.globalAlpha=1;
      c.setTransform(s,0,0,s,ox,oy);c.imageSmoothingEnabled=s<1;
      wetterTeilchen(c,sicht,z,welt?.welt,teilchenBei)}
    /* Seit 21c: die Figur, die arbeitet, liegt unter dem Licht (nachts im Dunkeln), Irrlichter und Schein leuchten danach */
    for(const x of sichtbar)for(const a of x.arbeit)if(a.figur)zeichneArbeit(c,a,z,still,a.winter||(J?.schnee??0)>.5);
    /* Licht (seit Paket 21c: Lichtkarte je Gebiet) */
    zeichneLichtkarten(c,sicht,T,sichtbar,z,still,!!foto);
    if(wu)wetterDecke(wu);   // Paket 36: Bedeckung, Nebel, Sandsturm, Loch nach dem Check-in
    leuchtendes(c,T,z,sichtbar,still);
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
    if(wu)wetterLuft(wu);   // Paket 36: Regen, Funkelregen, Böen, Sand, Blitze, Regenbogen, Sternschnuppen
    /* Schein an der Baustelle von heute: dort wird gearbeitet, das Ergebnis kommt morgen */
    for(const x of sichtbar)for(const a of x.arbeit){
      if(a.figur)continue;
      const puls=still?.8:.7+.3*Math.sin(z*2.2);
      c.globalCompositeOperation='lighter';
      c.fillStyle=`rgba(255,214,140,${.10*puls})`;c.beginPath();c.ellipse(a.x,a.y,30,22,0,0,6.283);c.fill();
      c.fillStyle=`rgba(205,187,240,${.12*puls})`;c.beginPath();c.ellipse(a.x,a.y,16,12,0,0,6.283);c.fill();
      c.globalCompositeOperation='source-over';
      if(!still)for(let i=0;i<4;i++){const p=(z*.6+i/4)%1,px=a.x+Math.sin(i*2.1+z)*10,py=a.y-p*28;c.globalAlpha=(1-p)*.8;c.fillStyle=i%2?'#fff0c0':'#e4d8fb';c.fillRect(Math.round(px/2)*2,Math.round(py/2)*2,2,2)}
      c.globalAlpha=1;
    }
    if(foto)return;
    const dauer=performance.now()-t0;mess.bilder.push([t0,dauer]);if(mess.bilder.length>60)mess.bilder.shift();
  }

  /* ---------- Licht (Paket 21c) ---------- */
  /* Jedes sichtbare Gebiet bekommt seine Lichtkarte (licht.js) mit "multiply", außerhalb der Gebiete liegt das Licht des Unerforschten
     (Wald dunkel wie unter Kronen, Meer wie freies Land). Pro Bild werden höchstens zwei Karten neu gerechnet, der Rest folgt im nächsten Bild. */
  const RAND_DECK={meer:0,urzeit:0,fantasy:0};
  /* Fantasy hat viele bunte Lampen und Glut auf engem Raum, dort scheinen sie nachts weicher (Wunsch des Nutzers nach 21c) */
  const SANFT={fantasy:{lampen:.6,glut:.5}};
  function weltLicht(T){const L=lichtVon(T),s=SANFT[welt?.welt];return s?{...L,lampen:L.lampen*s.lampen,glut:L.glut*s.glut}:L}
  /* Nebelschicht als durchgehendes Muster. Bis 21c lagen hier einzelne Kacheln mit einem Bildpunkt Überlappung,
     dort lag der Nebel doppelt: helle Linien, die mit dem Wind waagrecht und senkrecht über das Bild wanderten. */
  let nebelMusterBild=null,nebelMusterQuelle=null;
  function nebelMuster(n,sicht,dx,dy,B,H){
    if(nebelMusterQuelle!==nebelBild){nebelMusterBild=n.createPattern(nebelBild,'repeat');nebelMusterQuelle=nebelBild}
    const kx=B/nebelBild.width,ky=H/nebelBild.height;
    n.save();n.translate(dx,dy);n.scale(kx,ky);n.fillStyle=nebelMusterBild;
    n.fillRect((sicht.x0-dx)/kx-2,(sicht.y0-dy)/ky-2,(sicht.x1-sicht.x0)/kx+4,(sicht.y1-sicht.y0)/ky+4);n.restore();
  }
  /* Alles Licht kommt erst auf eine Fläche in der Größe des Bildschirms: draußen das Licht des Unerforschten, darüber die
     Lichtkarten der Gebiete. Sie wird einmal mit "multiply" über das Bild gelegt. Getrennt gemischt blieb beim Herauszoomen
     an jeder Gebietsgrenze ein dünner heller Streifen. */
  let lichtFlaeche=null,lichtBild=0;
  /* Feine Lichtkarten brauchen Speicher (etwa 1 MB je Fläche): nur die zuletzt gesehenen Gebiete behalten ihre */
  const LICHT_BEHALTEN=12;
  function lichtAufraeumen(sichtbar){
    lichtBild++;for(const x of sichtbar)x.lichtZuletzt=lichtBild;
    const mit=[...gebiete.values()].filter(x=>x.licht);if(mit.length<=LICHT_BEHALTEN)return;
    mit.sort((a,b)=>(a.lichtZuletzt??0)-(b.lichtZuletzt??0));
    for(const x of mit.slice(0,mit.length-LICHT_BEHALTEN)){if(x.lichtZuletzt===lichtBild)continue;x.licht=null;x.lichtKey=null;if(x.boden){x.boden.fein=null;x.boden.feinF=null}}
  }
  function zeichneLichtkarten(c,sicht,T,sichtbar,z,still,alleKarten=false){
    const L=weltLicht(T),lk=lichtSchluessel(L);
    if(mittaghell(L))return;
    const alle=[];for(const x of gebiete.values())for(const l of x.lichter)alle.push(l);
    const w=RAND_DECK[welt?.welt]??1,aussen=L.offen.map((v,i)=>v+(L.deck[i]-v)*w*.35),ak=aussen.map(v=>Math.round(v*255));
    const W=c.canvas.width,H=c.canvas.height,M=c.getTransform();
    lichtFlaeche??=document.createElement('canvas');
    if(lichtFlaeche.width!==W||lichtFlaeche.height!==H){lichtFlaeche.width=W;lichtFlaeche.height=H}
    const f=lichtFlaeche.getContext('2d');
    f.setTransform(1,0,0,1,0,0);f.fillStyle=`rgb(${ak})`;f.fillRect(0,0,W,H);
    f.setTransform(M);f.imageSmoothingEnabled=!!LICHTART.weich;
    let frei=alleKarten?Infinity:LICHTART.fein>1?1:2;   // feine Lichtkarten sind teurer, dann eine je Bild
    for(const x of sichtbar){const {gx,gy}=x.g,ox=gx*GEBIET_B,oy=gy*GEBIET_H,lampen=lampenNah(alle,ox,oy);
      const rand={o:!zelle.has(`${gx},${gy-1}`),u:!zelle.has(`${gx},${gy+1}`),l:!zelle.has(`${gx-1},${gy}`),r:!zelle.has(`${gx+1},${gy}`)};
      const key=lk+'|'+lampenSchluessel(lampen)+'|'+(rand.o?1:0)+(rand.u?1:0)+(rand.l?1:0)+(rand.r?1:0);
      if(x.lichtKey!==key&&(frei>0||!x.licht)){frei--;x.licht=lichtKarte(x.boden,lampen,L,x.licht,rand,aussen,w?undefined:AUSLAUF_AHNUNG);x.lichtKey=key}
      /* ein halber Kunstpixel Überstand, damit beim Verkleinern keine Fuge zum Nachbarn bleibt */
      f.drawImage(x.licht.mul,ox-.5,oy-.5,GEBIET_B+1,GEBIET_H+1)}
    if(frei<=0)bitteZeichnen();
    lichtAufraeumen(sichtbar);
    c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.globalCompositeOperation='multiply';c.drawImage(lichtFlaeche,0,0);
    c.setTransform(M);c.globalCompositeOperation='lighter';c.imageSmoothingEnabled=!!LICHTART.weich;
    for(const x of sichtbar)if(x.licht.add)c.drawImage(x.licht.add,x.g.gx*GEBIET_B,x.g.gy*GEBIET_H,GEBIET_B,GEBIET_H);
    c.restore();
    flackern(c,sichtbar.flatMap(x=>x.lichter),L,z,still);
  }
  /* Was selbst leuchtet, nach der Lichtkarte: Kerne der Lampen, Glühwürmchen, Lichter im Zauberwald, Sterne und Mond im Wasser */
  const meerPunkt=new Map();
  function istMeer(cx,cy){const k=cx+','+cy;let v=meerPunkt.get(k);if(v===undefined){if(meerPunkt.size>4000)meerPunkt.clear();
    const a=gelaende((cx+.5)*26/KACHEL,(cy+.5)*26/KACHEL).art;v=a==='meer'||a==='wasser';meerPunkt.set(k,v)}return v}
  function leuchtendes(c,T,z,sichtbar,still){
    const L=weltLicht(T);
    kerne(c,sichtbar.flatMap(x=>x.lichter),L,z,still);
    if(still)return;
    const alt=c.globalCompositeOperation;
    /* Glühwürmchen: im Sommer am meisten, in Urzeit und Meer (kein Winter) jede dunkle Nacht ein paar */
    const fly=OHNE_WINTER.has(welt?.welt)?Math.max(T.fly??0,.5*L.lampen):Math.max(T.fly??0,.3*L.lampen*(1-(T.jahreszeit?.winter??0)));
    for(const x of sichtbar)if(x.land)leuchteLand(c,x.g,x.land,z);
    for(const x of sichtbar){
      const n=Math.round(x.fluege.length*fly);
      c.globalCompositeOperation='lighter';
      for(let i=0;i<n;i++){const f=x.fluege[i],fx=Math.round(f.x+Math.sin(z*.7*f.s+f.p)*8),fy=Math.round(f.y+Math.cos(z*.5*f.s+f.p*1.7)*6),a=Math.sin(z*1.3+f.p*2.1);
        if(a<.2)continue;c.fillStyle=welt?.welt==='fantasy'&&i%3===0?'#cdb8ff':'#e8ff8c';
        c.globalAlpha=a*.16;c.fillRect(fx-4,fy-2,10,6);c.fillRect(fx-2,fy-4,6,10);c.globalAlpha=a*.35;c.fillRect(fx-2,fy-2,6,6);c.globalAlpha=a;c.fillRect(fx,fy,2,2)}
      /* Seit Paket 11b: im Zauberwald schweben Lichter auch am Tag */
      if(x.g.art==='zauberwald'){const m=Math.min(14,x.fluege.length);for(let i=0;i<m;i++){const f=x.fluege[i],fx=Math.round(f.x+Math.sin(z*.5*f.s+f.p)*10),fy=Math.round(f.y-4+Math.cos(z*.4*f.s+f.p*1.3)*7),a=.5+.5*Math.sin(z*.9+f.p*3);
        c.fillStyle=i%2?'#8ef0e0':'#f0a8e0';c.globalAlpha=a*.25;c.fillRect(fx-2,fy-2,6,6);c.globalAlpha=a*.8;c.fillRect(fx,fy,2,2)}}
      /* Nachts funkeln Sterne im Wasser, die hellen als kleines Kreuz, bei Mond liegt er selbst darin mit einer glitzernden Bahn */
      if(T.sterne>.05){const ws=x.boden.wasser,schritt=Math.max(1,Math.ceil(ws.length/200)),ox=x.g.gx*GEBIET_B,oy=x.g.gy*GEBIET_H;
        for(let i=0;i<ws.length;i+=schritt){const [wx,wy]=ws[i],p=hash(i,x.g.nr,71)*6,a=.5+.5*Math.sin(z*(1.6+p*.3)+p*5);if(a<.45)continue;
          stern(c,ox+wx+3,oy+wy+1,T.sterne*a,p>3,a>.9&&p<1.5)}}
      c.globalCompositeOperation=alt;
      if(T.mond&&T.mond.hell>.05&&x.glitzern.length){const f=x.glitzern[Math.floor(x.glitzern.length/2)],m=mondBild(T.mond.phase);
        c.globalAlpha=T.mond.hell*(.85+.15*Math.sin(z*1.1));c.drawImage(m,Math.round(f.x-m.width/2),Math.round(f.y-m.height/2));
        c.globalCompositeOperation='lighter';c.fillStyle='#c8d4f0';
        for(let i=0;i<5;i++){const w=8-i+Math.round(Math.sin(z*1.8+i*1.7)*2),an=.5+.5*Math.sin(z*2.2+i*2.3);c.globalAlpha=T.mond.hell*.5*an/(1+i*.4);c.fillRect(Math.round(f.x-w/2),Math.round(f.y+m.height/2+1+i*3),w,1)}
        c.globalCompositeOperation=alt}
      c.globalAlpha=1}
    /* Im Meer funkeln die Sterne auch auf dem offenen Wasser jenseits der Gebiete */
    if(welt?.welt==='meer'&&T.sterne>.05){const sicht=sichtNow;if(sicht){c.globalCompositeOperation='lighter';
      for(let cy=Math.floor(sicht.y0/26);cy<=Math.floor(sicht.y1/26);cy++)for(let cx=Math.floor(sicht.x0/26);cx<=Math.floor(sicht.x1/26);cx++){
        if(hash(cx,cy,72)<.45)continue;const gx=Math.floor(cx*26/GEBIET_B),gy=Math.floor(cy*26/GEBIET_H);if(zelle.has(`${gx},${gy}`)||!istMeer(cx,cy))continue;
        const p=hash(cx,cy,73)*6,a=.5+.5*Math.sin(z*(1.4+p*.3)+p*5);if(a<.3)continue;
        stern(c,cx*26+Math.floor(hash(cx,cy,74)*24),cy*26+Math.floor(hash(cx,cy,75)*24),T.sterne*Math.min(1,a*1.1),p>3.5,a>.85&&p<2)}
      c.globalCompositeOperation=alt}}
    c.globalAlpha=1;c.globalCompositeOperation=alt;
  }
  function stern(c,x,y,a,warm,kreuz){
    c.fillStyle=warm?'#fff2d0':'#d8e4ff';c.globalAlpha=a;c.fillRect(x,y,1,1);
    if(kreuz){c.globalAlpha=a*.55;c.fillRect(x-2,y,2,1);c.fillRect(x+1,y,2,1);c.fillRect(x,y-2,1,2);c.fillRect(x,y+1,1,2)}
  }

  /* ---------- Wolken (16b) ---------- */
  /* Ein Feld aus Zellen (2,5 mal 2 Gebiete), in jeder höchstens eine Wolke an fester Stelle. Das ganze Feld treibt mit dem Wind
     (Uhr des Geräts, darum nach dem Neuladen an derselben Stelle). An einem Punkt zieht so etwa alle zwei, drei Minuten eine vorbei. */
  const SCHLEIER={urzeit:.4,meer:.42,fantasy:.42};   // Paket 21: Deckkraft der Grundfüllung des Nebels pro Welt
  const WZ_B=GEBIET_B*2.5,WZ_H=GEBIET_H*2,WIND_X=12,WIND_Y=3;
  function zeichneWolken(n,sicht,t,farbe){
    if(!wolken)wolken=[0,1,2,3].map(i=>{const w=erzeugeWolke(i),f=document.createElement('canvas');f.width=w.width;f.height=w.height;return {w,f,farbe:null}});
    const ox=t*WIND_X,oy=t*WIND_Y;
    const x0=Math.floor((sicht.x0-ox)/WZ_B)-1,x1=Math.floor((sicht.x1-ox)/WZ_B)+1,y0=Math.floor((sicht.y0-oy)/WZ_H)-1,y1=Math.floor((sicht.y1-oy)/WZ_H)+1;
    for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
      if(hash(cx,cy,91)<.3)continue;   // nicht in jeder Zelle eine Wolke
      const v=wolken[Math.floor(hash(cx,cy,92)*4)],gross=GEBIET_B*(1+hash(cx,cy,93)*.7),hoch=gross*.62;
      const x=cx*WZ_B+ox+hash(cx,cy,94)*(WZ_B-gross),y=cy*WZ_H+oy+hash(cx,cy,95)*(WZ_H-hoch);
      if(x>sicht.x1||y>sicht.y1||x+gross<sicht.x0||y+hoch<sicht.y0)continue;
      if(v.farbe!==farbe){const g=v.f.getContext('2d');g.clearRect(0,0,v.f.width,v.f.height);g.drawImage(v.w,0,0);g.globalCompositeOperation='source-in';g.fillStyle=farbe;g.fillRect(0,0,v.f.width,v.f.height);g.globalCompositeOperation='source-over';v.farbe=farbe}
      n.globalAlpha=.5;n.drawImage(v.f,x,y,gross,hoch);n.globalAlpha=1;   // Paket 21: durchsichtiger (vorher .9)
    }
  }

  /* ---------- Wetter: Aufreißen nach dem Check-in (Paket 36) ---------- */
  /* Über der Baustelle öffnet sich in 4 Sekunden ein Loch in der Decke, es bleibt 12 Minuten und schließt sich in 2 Minuten.
     Regnet es gerade oder ist es trüb, steht darüber ein Regenbogen (wenn die Sonne passt). Bei reduzierter Bewegung ist es gleich offen. */
  const AUF_OFFEN=4,AUF_BLEIBT=720,AUF_ZU=120;
  function aufJetzt(s,ox,oy,W,H,still){
    if(!aufriss)return null;
    const e=(performance.now()-aufriss.t0)/1000;
    if(e>AUF_BLEIBT+AUF_ZU){aufriss=null;return null}
    const auf=still?1:Math.min(1,e/AUF_OFFEN),a=auf*auf*(3-2*auf)*(1-Math.max(0,Math.min(1,(e-AUF_BLEIBT)/AUF_ZU)));
    return {cx:aufriss.x*s+ox,cy:aufriss.y*s+oy,r:Math.max(W,H)*.34,a,bogen:aufriss.bogen};
  }
  /* Wo der Regenbogen steht (Wunsch des Nutzers nach v150: ein fester Punkt, an dem er beginnt, statt vor der Karte).
     Er steht im neuesten offenen Gebiet, an einer Stelle, die jeden Tag neu gewürfelt wird, mit beiden Füßen auf der Karte.
     Am rechten Fuß sitzt an etwa jedem dritten Regenbogentag ein Kobold mit einem Topf Gold, nur auf Land.
     Nach dem Check-in steht er über dem Loch in den Wolken. */
  let bogenMerk=null,bogenKey='';
  const R_BOGEN=GEBIET_B*.28;
  /* In der Werkstatt (festes Wetter, ohne Tag) sitzt der Kobold immer da, damit man ihn sehen kann */
  const mitKobold=tag=>wet&&wet.tag==null?true:hash(tag,7,521)<.34;
  function bogenOrt(){
    if(aufriss)return {x:aufriss.x,y:aufriss.y+70,R:R_BOGEN*.8,kobold:mitKobold(wet?.tag??0)&&!wasserBei(aufriss.x+R_BOGEN*.8,aufriss.y+70)};
    const key=`${wet?.tag??'w'}|${offen}|${welt?.welt}|${lage.length}`;if(key===bogenKey)return bogenMerk;bogenKey=key;
    const tag=wet?.tag??0,gs=lage.slice(0,offen).reverse();let wahl=null;
    for(const g of gs){for(let j=0;j<24&&!wahl;j++){
      const x=g.gx*GEBIET_B+GEBIET_B*(.3+.4*hash(tag,j+g.nr*11,522)),y=g.gy*GEBIET_H+GEBIET_H*(.45+.4*hash(tag,j+g.nr*11,523));
      if(frei(x+R_BOGEN,y)&&frei(x-R_BOGEN,y))wahl={x,y,R:R_BOGEN,kobold:mitKobold(tag)}}
      if(wahl)break}
    if(!wahl){const g=gs[0]??{gx:0,gy:0};wahl={x:(g.gx+.5)*GEBIET_B,y:(g.gy+.7)*GEBIET_H,R:R_BOGEN,kobold:false}}
    return bogenMerk=wahl;
  }
  function wasserBei(x,y){const a=gelaende(x/KACHEL,y/KACHEL).art;return a==='meer'||a==='wasser'}
  /* ein Fuß steht auf freiem Boden: nicht im Wasser, nicht im Wald, nicht auf Fels, und in einem offenen Gebiet */
  const BOGEN_NICHT=new Set(['meer','wasser','wald','fels']);
  function frei(x,y){return zelle.has(`${Math.floor(x/GEBIET_B)},${Math.floor(y/GEBIET_H)}`)&&!BOGEN_NICHT.has(gelaende(x/KACHEL,y/KACHEL).art)}
  function reisseAuf(){
    /* über der Baustelle, wenn sie zu sehen ist, sonst in der Mitte des Bildes (etwas über der Mitte, unten liegen die Knöpfe) */
    const v=sichtNow,drin=a=>v&&a.x>v.x0+30&&a.x<v.x1-30&&a.y>v.y0+60&&a.y<v.y1-120;
    const b=gezeichnet.arbeit.filter(drin).sort((p,q)=>(q.figur?1:0)-(p.figur?1:0))[0];
    const mitte=v?{x:(v.x0+v.x1)/2,y:v.y0+(v.y1-v.y0)*.42}:{x:k.x,y:k.y};
    aufriss={x:b?b.x:mitte.x,y:b?b.y-20:mitte.y,t0:performance.now(),bogen:1};bitteZeichnen();
  }

  /* ---------- Wald lichten (Paket 10d) ---------- */
  /* Eine Maske in groben Feldern (8 x 8 Pixel): jedes Feld hat eine Schwelle, die nach außen wächst, mit etwas Zufall.
     Fortschritt p von 0 bis 1: wo die Schwelle unter p liegt, ist der Wald schon weg. An der Kante fallen ein paar Blätter. */
  const LM=8,LW=GEBIET_B/LM,LH=GEBIET_H/LM;
  let lichten=null;
  /* Seit 16b: alle=true (nach Umzug oder Neubeginn) deckt alle offenen Gebiete zu und lichtet sie nacheinander,
     in der Reihenfolge, in der sie frei wurden. Zusammen höchstens etwa 6 Sekunden, ein Tipp auf die Karte springt ans Ende. */
  function starteLichten(dauer=3200,{alle=false}={}){
    const gs=alle?lage.slice():lage.slice(0,1);if(!gs.length||!wald)return false;
    roden_=null;   // seit 15b: das Lichten deckt die Rodung mit ab
    const n=gs.length,gesamt=n===1?dauer:Math.min(6000,dauer+(n-1)*700),je=n===1?dauer:Math.min(dauer,2200),abstand=n===1?0:(gesamt-je)/(n-1);
    const schwelle=new Float32Array(LW*LH);
    for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){const dx=(x+.5)/LW-.5,dy=(y+.5)/LH-.5;
      schwelle[y*LW+x]=Math.min(1,Math.hypot(dx*1.15,dy*1.3)*1.45)*.8+hash(x>>1,y>>1,51)*.14+hash(x,y,52)*.06}
    const maske=document.createElement('canvas');maske.width=LW;maske.height=LH;
    const schicht=document.createElement('canvas');schicht.width=GEBIET_B;schicht.height=GEBIET_H;
    const blaetter=Array.from({length:70},(_,i)=>{const x=hash(i,3,53)*GEBIET_B,y=hash(i,4,54)*GEBIET_H;return {x,y,s:schwelle[Math.min(LH-1,Math.floor(y/LM))*LW+Math.min(LW-1,Math.floor(x/LM))],f:i%3}});
    lichten={teile:gs.map((g,i)=>({g,ab:i*abstand})),t0:performance.now(),dauer:je,schwelle,maske,schicht,blaetter,img:maske.getContext('2d').createImageData(LW,LH)};
    bitteZeichnen();return true;
  }
  function zeichneLichten(c,jetzt){
    const L=lichten;let offen=false;
    for(const T of L.teile){
      const roh=Math.min(1,Math.max(0,(jetzt-L.t0-T.ab)/L.dauer));if(roh>=1)continue;offen=true;
      const ox=T.g.gx*GEBIET_B,oy=T.g.gy*GEBIET_H;
      const urzeit=welt?.welt==='urzeit',voll=urzeit||welt?.welt==='fantasy',an=ahnung(T.g.gx,T.g.gy);
      /* Seit Paket 18: in der Urzeit legt sich Dunst. Seit Paket 21: die Decke ist genau das, was unter dem Nebel liegt
         (im Meer Wasser und darauf die Ahnung der Inseln), so verschwindet beim Aufdecken kein Wasser und kein Land. */
      const decke=voll?(meerRoh??=erzeugeMeer()):wald;
      if(roh<=0){zeichneAhnung(c,decke,ox,oy);if(an)zeichneAhnung(c,an,ox,oy);continue}   // noch ganz zu
      const p=roh*roh*(3-2*roh)*1.08,d=L.img.data;
      for(let i=0;i<L.schwelle.length;i++){const a=Math.max(0,Math.min(1,(L.schwelle[i]-p)/.07));d[i*4+3]=Math.round(a*255)}
      L.maske.getContext('2d').putImageData(L.img,0,0);
      const sc=L.schicht.getContext('2d');sc.globalCompositeOperation='source-over';sc.clearRect(0,0,GEBIET_B,GEBIET_H);
      sc.imageSmoothingEnabled=false;if(decke.klein){sc.imageSmoothingEnabled=true;sc.drawImage(decke,0,0,GEBIET_B,GEBIET_H)}else sc.drawImage(decke,0,0);
      if(an){sc.imageSmoothingEnabled=!!an.klein;if(an.klein)ahnungMalen(sc,an,0,0);else sc.drawImage(an,0,0,GEBIET_B,GEBIET_H)}
      sc.globalCompositeOperation='destination-in';sc.imageSmoothingEnabled=true;sc.drawImage(L.maske,0,0,GEBIET_B,GEBIET_H);
      sc.globalCompositeOperation='source-over';
      c.drawImage(L.schicht,ox,oy);
      /* Blätter an der Kante: steigen kurz auf und sinken, wo der Wald gerade weicht (im Meer keine, in der Urzeit Staub) */
      if(welt?.welt!=='meer')for(const b of L.blaetter){const k=(p-b.s)/.12;if(k<0||k>1)continue;
        c.globalAlpha=Math.sin(k*Math.PI)*(urzeit?.7:1);c.fillStyle=(urzeit?['#c8b080','#a89060','#e2d0a4']:['#2f5a2c','#3f6e3a','#88b04c'])[b.f];
        c.fillRect(Math.round((ox+b.x+Math.sin(k*6+b.x)*6)/2)*2,Math.round((oy+b.y-Math.sin(k*Math.PI)*14+k*6)/2)*2,2,2)}
      c.globalAlpha=1;
    }
    if(!offen)lichten=null;
  }

  /* ---------- Rodung (Paket 15b) ---------- */
  /* Was gerodet ist, merkt sich das Gerät (Lauflängen pro Gebiet). Ist eine Schneise neu oder länger, stehen die Bäume dort
     beim Öffnen noch einmal und weichen in etwa 2,5 Sekunden, Feld für Feld, mit ein paar fallenden Blättern. */
  let roden_=null;
  function pruefeRodung(){
    let merk={};try{merk=JSON.parse(localStorage.getItem('lichtung-rodung')||'{}')}catch{}
    const wk=welt?.welt??'standard',K=aktuelleKarte(),neu=[];
    for(const x of gebiete.values()){if(!x.rodung?.anzahl)continue;const key=`${wk}|${K.ox},${K.oy}|${x.g.gx},${x.g.gy}`;
      const nk=neueKronen(x.rodung,ausText(merk[key]));if(nk)neu.push({g:x.g,bild:nk.bild,daten:nk.daten});merk[key]=alsText(x.rodung.maske)}
    try{localStorage.setItem('lichtung-rodung',JSON.stringify(merk))}catch{}
    if(!neu.length||ruhig.matches||lichten)return;
    const RM=8,RW=GEBIET_B/RM,RH=GEBIET_H/RM,schwelle=new Float32Array(RW*RH);
    for(let i=0;i<schwelle.length;i++)schwelle[i]=.08+hash(i%RW,(i/RW)|0,61)*.8;
    const maske=document.createElement('canvas');maske.width=RW;maske.height=RH;
    const schicht=document.createElement('canvas');schicht.width=GEBIET_B;schicht.height=GEBIET_H;
    roden_={teile:neu.map(t=>{const d=t.daten,blaetter=[];
      for(let i=0;i<4000&&blaetter.length<40;i++){const bx=Math.floor(hash(i,t.g.nr,62)*GEBIET_B),by=Math.floor(hash(i,t.g.nr,63)*GEBIET_H);
        if(d[(by*GEBIET_B+bx)*4+3])blaetter.push({x:bx,y:by,s:schwelle[Math.floor(by/RM)*RW+Math.floor(bx/RM)],f:i%3})}
      return {...t,blaetter}}),t0:performance.now()+400,dauer:2600,schwelle,maske,schicht,RW,RH,RM,img:maske.getContext('2d').createImageData(RW,RH)};
    bitteZeichnen();
  }
  function zeichneRodung(c,jetzt){
    const R=roden_,roh=(jetzt-R.t0)/R.dauer;if(roh>=1){roden_=null;return}
    const p=Math.max(0,roh),d=R.img.data;
    for(let i=0;i<R.schwelle.length;i++)d[i*4+3]=Math.round(Math.max(0,Math.min(1,(R.schwelle[i]-p)/.06))*255);
    R.maske.getContext('2d').putImageData(R.img,0,0);
    for(const T of R.teile){const ox=T.g.gx*GEBIET_B,oy=T.g.gy*GEBIET_H,sc=R.schicht.getContext('2d');
      sc.globalCompositeOperation='source-over';sc.clearRect(0,0,GEBIET_B,GEBIET_H);sc.imageSmoothingEnabled=false;sc.drawImage(T.bild,0,0);
      sc.globalCompositeOperation='destination-in';sc.drawImage(R.maske,0,0,GEBIET_B,GEBIET_H);sc.globalCompositeOperation='source-over';
      c.drawImage(R.schicht,ox,oy);
      if(welt?.welt!=='meer')for(const b of T.blaetter){const k=(p-b.s)/.14;if(k<0||k>1)continue;
        c.globalAlpha=Math.sin(k*Math.PI);c.fillStyle=['#2f5a2c','#3f6e3a','#88b04c'][b.f];
        c.fillRect(Math.round((ox+b.x+Math.sin(k*6+b.x)*6)/2)*2,Math.round((oy+b.y-Math.sin(k*Math.PI)*12+k*8)/2)*2,2,2)}
      c.globalAlpha=1}
  }

  /* ---------- Bewegung ---------- */
  function schritt(jetzt){
    const {vw,vh}=groesse();
    if(anim){const p=Math.min(1,(jetzt-anim.t0)/anim.dauer),e=1-(1-p)**3;
      k={x:anim.von.x+(anim.nach.x-anim.von.x)*e,y:anim.von.y+(anim.nach.y-anim.von.y)*e,z:anim.von.z+(anim.nach.z-anim.von.z)*e};
      if(p>=1){k={...anim.nach};anim=null}}
    else if(schwung){k=bg({x:k.x-schwung.vx/k.z*16,y:k.y-schwung.vy/k.z*16,z:k.z},vw,vh,st);schwung.vx*=.9;schwung.vy*=.9;if(Math.hypot(schwung.vx,schwung.vy)<.05)schwung=null}
  }
  function bild(jetzt){
    raf=0;
    const bewegt=anim||schwung||anfassen||bitte;
    if(laeuft&&!ruhig.matches&&!bewegt&&jetzt-letztesBild<BILDABSTAND-2){raf=requestAnimationFrame(bild);return}
    if(angehalten){if(laeuft)raf=requestAnimationFrame(bild);return}
    bitte=false;schritt(jetzt);letztesBild=jetzt;zeichne(jetzt/1000);
    if(welt&&nachBildWarte.length){const w=nachBildWarte;nachBildWarte=[];for(const f of w)f()}
    beiJedemBild?.();
    if(wackel&&performance.now()-wackel.t0>wackel.dauer)wackelEnde();
    if((laeuft&&!ruhig.matches)||anim||schwung||lichten||roden_||wackel)raf=requestAnimationFrame(bild);
  }
  function bitteZeichnen(){bitte=true;if(!raf)raf=requestAnimationFrame(bild)}
  /* Seit Paket 33 (ruhiger Start): wer warten will, bis ein Bild mit Welt auf der Fläche steht (ort.js blendet dann ein) */
  /* Zeigt die angehaltene Welt, das vorige Bild verblasst darüber in ms. Bei reduzierter Bewegung wechselt es gleich. */
  function ueberblende(ms){
    if(ruhig.matches||!(ms>0)||!laeuft){freigeben();bitteZeichnen();return new Promise(r=>setTimeout(r,ruhig.matches?ms:0))}   // das Tempo bleibt gleich
    blende.nimm();angehalten=false;zeichne(performance.now()/1000);bitteZeichnen();
    return blende.los(ms);
  }
  let nachBildWarte=[],beiJedemBild=null;

  function rastenZu(z,px,py){
    const {vw,vh}=groesse();
    const ziel=bg(zoomUm(k,z,px??vw/2,py??vh/2,vw,vh),vw,vh,{...st,min:z});
    if(ruhig.matches){k=ziel;bitteZeichnen();return}
    anim={von:{...k},nach:ziel,t0:performance.now(),dauer:240};bitteZeichnen();
  }
  /* Überblick: alle Gebiete, mittig */
  function ueberblick(){const {vw,vh}=groesse();
    const ziel=bg({x:(ohneRand.x0+ohneRand.x1)/2,y:(ohneRand.y0+ohneRand.y1)/2,z:st.min},vw,vh,st);
    if(ruhig.matches){k=ziel;bitteZeichnen();return}
    anim={von:{...k},nach:ziel,t0:performance.now(),dauer:300};bitteZeichnen()}
  /* Postkarte vom ganzen Gebiet (v163): alle offenen Gebiete mit einem Saum Nebel, auf einer eigenen Fläche. Ein Kartenpixel ist ein Bildpixel,
     sehr große Welten werden kleiner (Flächen über etwa 16 Millionen Pixel malt das iPhone nicht, dazu braucht das Licht noch eine gleich große). */
  const FOTO_MAX=7e6,FOTO_SAUM=70;
  function ganzesBild(){
    if(!welt)return null;
    const r=ohneRand,b=r.x1-r.x0+2*FOTO_SAUM,h=r.y1-r.y0+2*FOTO_SAUM,s=Math.min(1,Math.sqrt(FOTO_MAX/(b*h)));
    const W=Math.floor(b*s),H=Math.floor(h*s),cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const alt=c,sichtAlt=sichtNow;
    try{c=cv.getContext('2d',{alpha:false});zeichne(2,{W,H,s,ox:Math.round((FOTO_SAUM-r.x0)*s),oy:Math.round((FOTO_SAUM-r.y0)*s)})}
    finally{c=alt;sichtNow=sichtAlt;bitteZeichnen()}
    return cv;
  }
  /* ---------- Antippen (Paket 12) ---------- */
  /* Ein Tipp auf ein Ding oder Tier: es bewegt sich kurz, und wer zuhört (ort.js), zeigt eine Sprechblase.
     Kamera und Zoom bleiben dabei, wie sie sind. */
  function inWelt(cx,cy){const a=abbildung;if(!a)return null;return {x:(cx*a.dpr/a.q-a.ox)/a.s,y:(cy*a.dpr/a.q-a.oy)/a.s}}
  function aufSchirm(wx,wy){const a=abbildung;return {x:(wx*a.s+a.ox)*a.q/a.dpr,y:(wy*a.s+a.oy)*a.q/a.dpr}}
  /* Deckender Rahmen eines Bildes, bezogen auf seinen Fußpunkt (einmal gerechnet, dann gemerkt) */
  const rahmenMerk=new WeakMap();
  function rahmen(sp){
    if(!sp)return {x0:-12,y0:-24,x1:12,y1:2};
    let r=rahmenMerk.get(sp.bild);if(r)return r;
    const W=sp.bild.width,H=sp.bild.height;let x0=W,y0=H,x1=-1,y1=-1;
    let deck=null;
    try{const d=sp.bild.getContext('2d').getImageData(0,0,W,H).data;deck=new Uint8Array(W*H);
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){deck[y*W+x]=1;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}catch{x0=0;y0=0;x1=W-1;y1=H-1}
    if(x1<0){x0=0;y0=0;x1=W-1;y1=H-1}
    r={x0:x0-sp.ax,y0:y0-sp.ay,x1:x1+1-sp.ax,y1:y1+1-sp.ay,deck,W,H,ax:sp.ax,ay:sp.ay};rahmenMerk.set(sp.bild,r);return r;
  }
  /* Liegt in der Nähe des Punkts (dx,dy relativ zum Fußpunkt) ein deckendes Pixel? */
  function deckt(r,dx,dy,rad){
    if(!r.deck)return true;
    const cx=Math.round(dx+r.ax),cy=Math.round(dy+r.ay),R=Math.ceil(rad);
    for(let y=Math.max(0,cy-R);y<=Math.min(r.H-1,cy+R);y++)for(let x=Math.max(0,cx-R);x<=Math.min(r.W-1,cx+R);x++)if(r.deck[y*r.W+x])return true;
    return false;
  }
  /* Wo ein Tier gerade ist, in Kartenpixeln der Welt (gerundet), oder null, wenn es im Unterschlupf schläft.
     Bei reduzierter Bewegung steht es an seinem Ort im Abschnitt, ohne zu gehen. */
  /* Wie frei ein Tier an einer Stelle der Welt steht, 0 bis 1 (stand aus boden.js, gerodete Schneisen zählen als frei) */
  function freiBei(x,y){let n=0,gut=0;for(let dy=-6;dy<=0;dy+=2)for(let dx=-8;dx<=8;dx+=2){n++;const X=x+dx,Y=y+dy-1,z=[...gebiete.values()].find(q=>q.g.gx===Math.floor(X/GEBIET_B)&&q.g.gy===Math.floor(Y/GEBIET_H));if(!z){if(imWasser(X,Y))gut++;continue}const u=((Y-z.g.gy*GEBIET_H)>>1)*GEBIET_B/2+((X-z.g.gx*GEBIET_B)>>1),v=z.boden.stand[u];if(v===1||v&1&&z.rodung?.maske?.[u])gut++}return gut/n}
  /* Auf welcher Seite des Unterschlupfs es schläft (v167): die gewohnte, wenn dort Boden ist, sonst die andere, sonst direkt davor */
  function schlafSeite(a){
    const seite=hash(a.saat,5,91)<.5?-1:1;if(!regel3An())return seite;
    let best=seite,wert=-1;for(const s of [seite,-seite,0]){const w=freiBei(a.x+s*13,a.y+3);if(w>=.9)return s;if(w>wert){wert=w;best=s}}return best}
  function ortVonTier(a,verzug=0){
    if(a.folgt)return ortInHerde(a);
    if(!a.laeuft||!raster)return {x:a.x,y:a.y,schaut:-1,laeuft:false};
    if(a.bahn===undefined)a.bahn=bahnFuer(raster,a.info.name,{x:a.x,y:a.y},a.saat,bildPlatz(a),a.zahl);
    if(!a.bahn)return {x:a.x,y:a.y,schaut:-1,laeuft:false};
    const s=uhrJetzt().getTime()/1000-verzug,o=ortDerBahn(raster,a.bahn,ruhig.matches?Math.floor(s/600)*600:s,breitengrad());
    /* Seit Paket 23 schläft, wer ein offenes Lager, Nest oder einen Fels hat, sichtbar daneben. Wer einen Bau oder eine Höhle hat, schläft darin. */
    if(o.schlaeft){if(!SCHLAF_OFFEN.has(grafikVon('tier',a.info.name)?.heimArt))return null;
      const seite=hash(a.saat,5,91)<.5?-1:1;
      /* Paket 37: ist es am Zuhause zu eng, schläft es ein Stück weiter, wo Platz ist */
      if(Math.hypot(o.x-a.x,o.y-a.y)>KACHEL*1.6)return {...o,x:Math.round(o.x),y:Math.round(o.y),schaut:seite};
      return {x:Math.round(a.x+(a.schlafSeite??=schlafSeite(a))*13),y:Math.round(a.y+3),schaut:seite,laeuft:false,schlaeft:true,tut:'schlaeft'}}
    const laeuft=o.laeuft&&!ruhig.matches;
    return {x:Math.round(o.x),y:Math.round(o.y),schaut:o.schaut,laeuft,tut:ruhig.matches?'steht':o.tut,strecke:o.strecke,bis:o.bis,laenge:o.laenge};
  }
  /* Paket 23: Haltung eines Tiers jetzt. h für tierBild, hoch: Pixel über dem Boden, flug: Schatten am Boden statt Sonnenschatten.
     Beim Gehen wechselt das Bild nach dem Weg, nicht nach der Zeit, damit die Füße nicht rutschen. */
  /* Steht das Tier gerade im Wasser (flach oder Meer)? */
  function schwimmtGerade(p){const c=raster?.klasse(Math.floor(p.x/KACHEL),Math.floor(p.y/KACHEL));return c===9||c===10||(c===12&&istMeer2())}   // im Meer 2 führt keine Brücke übers Wasser, dort fährt das Ruderboot
  /* Bugwelle (Paket 23): zwei helle Linien, die schräg nach hinten auseinanderlaufen, dazu ein Kräuseln am Bug */
  function zeichneWelle(c,x,y,schaut,t,breit){
    const hin=schaut===1?-1:1,ph=(t*1.6)%1;c.fillStyle='#e8f6ff';
    for(let i=0;i<4;i++){const q=(i+ph)/4,dx=Math.round(hin*(breit*.85+q*breit)),dy=Math.round(1+q*breit*.4);
      c.globalAlpha=.7*(1-q);c.fillRect(Math.round(x)+dx-1,Math.round(y)-2-dy,3,1);c.fillRect(Math.round(x)+dx-1,Math.round(y)+dy,3,1)}
    c.globalAlpha=.6;c.fillRect(Math.round(x)-hin*Math.round(breit*.95)-1,Math.round(y)-1,2,2);c.globalAlpha=1;
  }
  /* Kräuseln um einen Vogel, der auf dem Wasser sitzt: zwei helle Striche links und rechts, die langsam auseinanderlaufen */
  function zeichneRing(c,x,y,t,breit){
    const ph=(t*.5)%1;c.fillStyle='#e8f6ff';
    for(const q of [ph,(ph+.5)%1]){const w=Math.round(breit*(.8+q*.6));c.globalAlpha=.55*(1-q);
      c.fillRect(Math.round(x)-w-2,Math.round(y),3,1);c.fillRect(Math.round(x)+w,Math.round(y),3,1)}
    c.globalAlpha=1;
  }
  /* Seit v155: ein Tier, das im Wasser lebt oder gerade darin schwimmt (Robben), taucht mit Wasserlinie auf und ab (wasserLage in haltung.js) */
  function tauchtGerade(a,p){const art=artVon(a.info.name);return (art==='wasser'||art==='tief'||art==='robbe'||(art==='seevogel'&&!p.laeuft))&&schwimmtGerade(p)&&!!grafikVon('tier',a.info.name)}
  /* Blas eines Wals: feine Tropfen steigen als Büschel auf, werden breiter und fallen zurück. q: 0 bis 1 */
  function zeichneBlas(c,x,y,q){
    x=Math.round(x);y=Math.round(y);c.fillStyle='#eef8fd';
    for(let i=0;i<54;i++){const los=hash(i,1,97)*.45,t=(q-los)/.55;if(t<0||t>1)continue;
      const seit=(hash(i,2,97)-.5)*2,kraft=.6+hash(i,3,97)*.4,dx=seit*(1.5+t*13*(1.3-kraft*.5)),dy=-(140*kraft)*t*(1-t*.86);if(dy>0)continue;
      c.globalAlpha=(1-t*t)*.85;const g=t<.45&&Math.abs(seit)<.6?2:1;c.fillRect(x+Math.round(dx),y+Math.round(dy*.62),g,g)}
    c.globalAlpha=1}
  /* Spritzer beim Eintauchen. q: 0 bis 1 */
  function zeichnePlatsch(c,x,y,q){
    x=Math.round(x);y=Math.round(y);c.fillStyle='#eef8fd';c.globalAlpha=.9*(1-q);
    for(let i=0;i<8;i++){const s=(i-3.5)/3.5;c.fillRect(x+Math.round(s*(5+q*13)),y-Math.round(Math.sin(Math.PI*Math.min(1,q*1.2))*(11-7*Math.abs(s))),2,2)}
    c.globalAlpha=.6*(1-q);const w=Math.round(6+q*12);c.fillRect(x-w,y,4,1);c.fillRect(x+w-3,y,4,1);c.globalAlpha=1}
  function haltungJetzt(a,p,z,still){
    const name=a.info.name;
    if(tauchtGerade(a,p)){
      const r=rahmen(spriteVon('tier',3,a.info)),halb=Math.max(5,Math.round((r.x1-r.x0)/2)),l=wasserLage(name,artVon(name),still?0:z,a.phase,{scheu:a.stufe===2,schlaeft:p.schlaeft,laeuft:p.laeuft,still});
      const ueber=Math.round((r.y1-r.y0)*(l.h.sicht??0)/6);
      return {h:l.h,halb,ueber,hoch:l.hoch??0,dreh:l.dreh??0,blas:l.blas,platsch:l.platsch,platschX:(l.platschX??0)*halb,
        welle:p.laeuft&&l.h.sicht>=2&&!l.h.frei?halb:0,ring:!still&&!p.laeuft&&l.h.sicht>=1&&!l.h.frei?Math.round(halb*(l.h.kopf?.6:.9)):0}}
    if(p.schlaeft)return {h:{art:'liegen'}};
    if(still)return null;
    const zyk=(v)=>((Math.floor(v)%4)+4)%4;
    if(p.laeuft){const g=gangVon(name,p.laenge);
      if(g==='geht'&&!schwimmtGerade(p))return {h:{art:'gehen',bild:zyk(p.strecke/schrittVon(name))}};
      if(g==='hoppelt'){const L=14,ph=(p.strecke%L)/L;return {h:null,hoch:Math.round(Math.sin(ph*Math.PI)*4)}}
      if(g==='fliegt')return {h:{art:'fliegen',bild:zyk(z*7+a.phase)},hoch:Math.round(Math.max(0,Math.min(26,p.strecke*.7,p.bis*.7))),flug:true};
      const welle=schwimmtGerade(p)?(()=>{const r=rahmen(a.sprite);return Math.max(5,Math.round((r.x1-r.x0)/2))})():0;
      if(g==='schwimmt')return {h:{art:'schwimmen',bild:zyk(z*5+a.phase)},welle};
      if(welle)return {h:g==='geht'?{art:'gehen',bild:zyk(p.strecke/schrittVon(name))}:null,welle};
      return {h:null,hoch:Math.round(Math.sin(z*4+a.phase)+1)};
    }
    if(gangVon(name)==='schwimmt')return {h:{art:'schwimmen',bild:zyk(z*2+a.phase)}};
    if(VON_VORN.has(name))return null;
    /* Kopf senken aus dem Raster nur bei Vierbeinern; Vögel und Langhälse nur mit eigenem Bild (KOPF_UNTEN) */
    if(p.tut==='frisst'||p.tut==='trinkt')return KOPF_UNTEN.has(name)||!OHNE_KOPF_ART.has(artVon(name))?{h:{art:'kopf'}}:null;
    if(p.tut==='liegt')return {h:{art:'liegen'}};
    return null;
  }
  /* Paket 35: Ein Tier der Herde geht den Weg des führenden ein paar Sekunden später und steht in der Rast neben ihm.
     Den Platz daneben rechnet es einmal je Rastplatz aus (welcher Boden dort ist), nicht in jedem Bild. */
  /* Hat das führende Tier keinen Weg, bleibt auch, wer ihm folgt, an seinem eigenen Platz */
  function ortInHerde(a){
    const f=a.folgt;if(!a.begleiter&&!f.bahn)return {x:a.x,y:a.y,schaut:-1,laeuft:false};
    const o=ortVonTier(f,a.k*HERDE_VERZUG);if(!o)return null;
    const key=`${Math.round(o.x/8)},${Math.round(o.y/8)}`;
    if(a.breit==null)a.breit=bildBreite(f);
    if(a.vk!==key){a.vk=key;a.v=herdeVersatz(raster,f.info.name,a.k,a.breit,o.x,o.y)}
    return {...o,x:o.x+a.v[0],y:o.y+a.v[1],schaut:o.laeuft||a.k%2?o.schaut:-o.schaut};
  }
  function tierOrt(a){const p=ortVonTier(a);return p??{x:-1e6,y:-1e6}}
  /* Alles, was sich gerade antippen lässt, mit Rahmen in Weltpixeln */
  function tippbare(){
    const out=[];
    for(const x of gebiete.values()){
      for(const a of x.tiere){
        if(a.heim){out.push({id:a.id+'~heim',tierId:a.id,art:'heim',name:a.info.name,stufe:1,fertig:true,gebiet:x.g.nr,x:a.x,y:a.y,r:rahmen(spriteVon('tier',1,a.info)),info:a.info,tier:0,fest:1});continue}
        const o=tierOrt(a),r=rahmen(a.sprite??spriteVon('tier',a.stufe,a.info));
        out.push({id:a.begleiter?a.folgt.id:a.id,wid:a.id,art:'tier',name:a.info.name,stufe:a.stufe,fertig:a.stufe===3,gebiet:x.g.nr,x:o.x,y:o.y,r,tier:1,schlaeft:!!o.schlaeft})}
      for(const d of x.tippbar){const r=rahmen(spriteVon(d.art==='heim'?'tier':d.art,d.stufe,d.info));out.push({id:d.id,tierId:d.tierId,art:d.art,name:d.name,stufe:d.stufe,fertig:d.fertig,gebiet:x.g.nr,x:d.x,y:d.y,r,info:d.info,tier:0})}
    }
    return out;
  }
  /* Was liegt unter dem Finger? Zuerst, was dort wirklich zu sehen ist (deckende Pixel, ein paar Pixel Spielraum):
     Tiere vor Dingen, sonst das vorderste (weiter unten steht weiter vorn). Sonst das kleinste, in dessen Rahmen der Finger liegt. */
  function findeBei(cx,cy){
    const p=inWelt(cx,cy);if(!p)return null;
    const pad=6*abbildung.dpr/k.z;
    const imRahmen=tippbare().filter(t=>p.x>=t.x+t.r.x0-pad&&p.x<=t.x+t.r.x1+pad&&p.y>=t.y+t.r.y0-pad&&p.y<=t.y+t.r.y1+pad);
    if(!imRahmen.length)return null;
    const genau=imRahmen.filter(t=>deckt(t.r,p.x-t.x,p.y-t.y,pad*(t.tier?1.6:1)));
    if(genau.length)return genau.sort((a,b)=>(b.tier-a.tier)||(b.y-a.y))[0];
    const fl=t=>(t.r.x1-t.r.x0)*(t.r.y1-t.r.y0);
    return imRahmen.sort((a,b)=>fl(a)-fl(b))[0];
  }
    let wackel=null,abbildung=null,beiTipp=null,beiBewegung=null;
  function tippe(cx,cy){return tippeDing(findeBei(cx,cy))}
  /* Schläft das Tier zu diesem Zuhause gerade (dann ist es im Unterschlupf)? */
  function schlaeftTier(id){for(const x of gebiete.values())for(const a of x.tiere)if(a.id===id&&!a.heim&&a.laeuft){const o=ortVonTier(a);return !o||!!o.schlaeft}return false}
  function tippeDing(t){
    const oben=t?aufSchirm(t.x,t.y+t.r.y0):null,unten=t?aufSchirm(t.x,t.y+t.r.y1):null;
    const antwort=beiTipp?.(t?{id:t.id,art:t.art,name:t.name,stufe:t.stufe,fertig:t.fertig,schlaeft:t.art==='heim'?schlaeftTier(t.tierId):t.schlaeft||undefined,
      schirm:{x:oben.x,y:oben.y,unten:unten.y},anker:{x:t.x,oben:t.y+t.r.y0,unten:t.y+t.r.y1}}:null);
    if(!t)return null;
    const art=t.schlaeft?'keine':antwort?.bewegung??regungVon(t);   // wer schläft, bleibt liegen
    if(art!=='keine')starteWackel(t,art);
    return t;
  }
  function starteWackel(t,art){
    if(wackel)wackelEnde();
    wackel={id:t.wid??t.id,art,t0:performance.now(),dauer:DAUER[art]||760,gebiet:t.gebiet,ding:null};
    if(!t.tier){const x=gebiete.get(t.gebiet);
      gebiete.set(t.gebiet,baueGebiet(x.g,t.id));
      let sp=spriteVon(t.art,t.stufe,t.info);
      if(sp&&jz){const g=faerbeLaub(sp.bild,jz,t.x-sp.ax,t.y-sp.ay);sp={...sp,bild:g}}
      wackel.ding={x:t.x,y:t.y,sp,art:t.art,stufe:t.stufe,info:t.info}}
    bitteZeichnen();
  }
  function wackelEnde(){
    const w=wackel;wackel=null;
    if(w?.ding){const x=gebiete.get(w.gebiet);if(x&&x.ohne===w.id)gebiete.set(w.gebiet,baueGebiet(x.g))}
    bitteZeichnen();
  }
  function zeichneWackel(c,still){
    const w=wackel,d=w.ding,p=Math.min(1,(performance.now()-w.t0)/w.dauer);
    const v=still?verlauf('',0):verlauf(w.art,p);
    c.save();c.translate(Math.round(d.x)+v.dx,Math.round(d.y)+v.dy);if(v.dreh)c.rotate(v.dreh);
    if(d.sp)c.drawImage(d.sp.bild,-d.sp.ax,-d.sp.ay);else ZEICHNER[d.art]?.[d.stufe]?.(c,0,0,d.info);
    c.restore();
    /* Funken beim Öffnen, Staub oder Rauch bei Bauwerken */
    if(!still){const r=d.sp?rahmen(d.sp):{y0:-16};zeichneTeilchen(c,teilchen(w.art,p,r.y0),Math.round(d.x),Math.round(d.y))}
  }
  function zeichneTeilchen(c,liste,x,y){
    for(const t of liste){if(t.alpha<=0)continue;c.globalAlpha=Math.min(1,t.alpha);c.fillStyle=t.farbe;c.fillRect(x+t.x,y+t.y,2,2)}
    c.globalAlpha=1}
  let tempo={vx:0,vy:0,t:0};
  verbindeGesten(canvas.parentElement,{
    verschiebe(dx,dy){freigeben();const {vw,vh,dpr}=groesse();anim=null;schwung=null;anfassen=true;beiBewegung?.();
      k=bg({x:k.x-dx*dpr/k.z,y:k.y-dy*dpr/k.z,z:k.z},vw,vh,{...st,min:st.min*.85});
      const t=performance.now(),d=Math.max(8,t-tempo.t);tempo={vx:dx*dpr/d,vy:dy*dpr/d,t};bitteZeichnen()},
    zoome(f,x,y){freigeben();const {vw,vh,dpr}=groesse();anim=null;schwung=null;anfassen=true;fokusPunkt=[x*dpr,y*dpr];beiBewegung?.();
      const nz=Math.min(st.max*1.15,Math.max(st.min*.85,k.z*f));
      k=bg(zoomUm(k,nz,x*dpr,y*dpr,vw,vh),vw,vh,{...st,min:st.min*.85});tempo={vx:0,vy:0,t:0};bitteZeichnen()},
    ende(){anfassen=false;const z=rasten(k.z,st);
      if(Math.abs(z-k.z)>.001){rastenZu(z,...(fokusPunkt??[]))}
      else if(!ruhig.matches&&performance.now()-tempo.t<60&&Math.hypot(tempo.vx,tempo.vy)>.3)schwung={vx:tempo.vx,vy:tempo.vy};
      else{const {vw,vh}=groesse();k=bg(k,vw,vh,st);bitteZeichnen()}
      fokusPunkt=null},
    doppeltipp(x,y){freigeben();const {dpr}=groesse();anfassen=false;
      /* Nah: zum Überblick. Im Überblick (oder irgendwo anders): zurück dorthin, wo gerade gebaut wird */
      beiBewegung?.();if(k.z>=st.nah&&st.min<st.nah)ueberblick();else zumFokus(true)},
    tipp(x,y){if(lichten){lichten=null;bitteZeichnen();return}tippe(x,y)}   // ein Tipp während des Lichtens springt ans Ende
  });
  new ResizeObserver(()=>{if(!welt)return;
    if(spaeterVermessen&&zuSehen()){const f=spaeterFokus;spaeterVermessen=spaeterFokus=false;neuVermessen();if(f)zumFokus()}else neuVermessen();
    bitteZeichnen()}).observe(canvas.parentElement);

  return {
    setWelt,zumFokus,ueberblick,ganzesBild,ueberblende,
    blendet:()=>blende.laeuft(),
    spultZurueck:()=>!!rueck,
    /* Für den Ton (v158): wie viel vom Bild offenes Meer und wie viel See oder Fluss ist, je 0 bis 1. Ein grobes Raster reicht. */
    wasserImBild(){
      if(!sichtNow||!welt)return {meer:0,wasser:0};let m=0,s=0,n=0;
      for(let j=0;j<9;j++)for(let i=0;i<7;i++){const a=gelaende((sichtNow.x0+(i+.5)/7*(sichtNow.x1-sichtNow.x0))/KACHEL,(sichtNow.y0+(j+.5)/9*(sichtNow.y1-sichtNow.y0))/KACHEL).art;n++;if(a==='meer')m++;else if(a==='wasser')s++}
      return {meer:m/n,wasser:s/n}},
    /* Wald über dem ersten Gebiet lichten (einmal nach dem Onboarding). Gibt false zurück, wenn es nichts zu lichten gibt. */
    lichte(dauer,wie){return starteLichten(dauer,wie)},
    lichtetGerade:()=>!!lichten,
    lichtetGebiete:()=>lichten?lichten.teile.length:0,
    /* nur für Tests (15b): wie viel in jedem Gebiet gerodet ist, und die Mitte der Schneise in Kartenpixeln */
    rodungJetzt:()=>[...gebiete.values()].map(x=>{const m=x.rodung?.maske;let n=0,sx=0,sy=0;
      if(m)for(let u=0;u<m.length;u++)if(m[u]){n++;sx+=u%(GEBIET_B/2);sy+=(u/(GEBIET_B/2))|0}
      return {nr:x.g.nr,anzahl:n,gefallen:x.rodung?.gefallen??0,angeschnitten:x.rodung?.angeschnitten??0,x:n?x.g.gx*GEBIET_B+sx/n*2:null,y:n?x.g.gy*GEBIET_H+sy/n*2:null}}),
    rodetGerade:()=>!!roden_,
    /* nur für Tests und Bilder (Paket 26): der Boden eines Gebiets mit Schneise und Wegen, als Bild */
    /* nur für Tests (Paket 26): Bauplätze und Plätze des Drumherums eines Gebiets */
    hofVon:nr=>{for(const x of gebiete.values())if(x.g.nr===nr)return {bauplaetze:x.boden.plan.bauplaetze.map(b=>b&&b.slice(0,3)),hof:x.boden.plan.hof??null};return null},
    grundAlsBild:nr=>{for(const x of gebiete.values())if(x.g.nr===nr)return x.grundRoh?.toDataURL?.()??null;return null},
    /* nur für Tests und Werkstatt (16c): wo die Tiere gerade sind */
    /* Zur Probe (v167): wie frei jedes Ding (Anteil unter dem Fuß) und jedes Tier gerade steht */
    standorte:()=>[...gebiete.values()].flatMap(x=>[...x.orte.filter(o=>o.gezeigt&&!o.aussen).map(o=>({...o,gebiet:x.g.art,frei:stehtFrei(x.boden.stand,o.x,o.y,o.art==='bauwerk'?26:11)})),
      ...x.tiere.filter(a=>!a.heim&&a.stufe>=2).map(a=>{const p=ortVonTier(a);if(!p)return null;return {id:a.id,art:'laeuft',name:a.info.name,x:p.x,y:p.y,gebiet:x.g.art,folgt:!!a.folgt||!!a.begleiter,stufe:a.stufe,frei:freiBei(p.x,p.y)}}).filter(Boolean)]),
    tiereJetzt:()=>[...gebiete.values()].flatMap(x=>x.tiere.filter(a=>!a.heim).map(a=>({id:a.id,folgt:a.folgt?.id??null,name:a.info.name,stufe:a.stufe,laeuft:a.laeuft,ort:ortVonTier(a)}))),
    /* t: Name (alt) oder Zustand aus lichtZustand(). Jahreszeit und Schatten werden nur bei merklicher Änderung neu gesetzt. */
    setTod(t){tod=t;
      const neu=t&&typeof t==='object'?t.jahreszeit??null:null;
      jzRoh=neu;const eff=wirk(neu);
      if(jahreszeitSchluessel(eff)!==jahreszeitSchluessel(jz)){jz=eff;if(welt){waldAnwenden();for(const x of gebiete.values())jahreszeitAnwenden(x)}}
      else jz=eff;
      for(const x of gebiete.values())zusammensetzen(x);
      bitteZeichnen()},
    start(){laeuft=true;bitteZeichnen()},
    /* Paket 36: das Wetter (aus wetterVon) und das Aufreißen nach dem Check-in */
    setWetter(w){wet=w;bitteZeichnen()},
    reisseAuf,
    reisstAuf:()=>!!aufriss,
    nachBild(f){nachBildWarte.push(f);bitteZeichnen()},
    stop(){laeuft=false;if(raf)cancelAnimationFrame(raf);raf=0},
    /* Für Tests und die Werkstatt */
    info(){const t9=mess.bilder.at(-1)?.[0]??0,b=mess.bilder.filter(x=>x[0]>t9-3000),ms=b.length?b.reduce((s,x)=>s+x[1],0)/b.length:0,fps=b.length>1?(b.length-1)*1000/(b.at(-1)[0]-b[0][0]):0;
      return {kamera:{...k},stufen:{...st},grenze:{...grenze},frei:{...FREI},flaeche:{...ohneRand},gebiete:lage.slice(0,offen).map(g=>({nr:g.nr,art:g.art,gx:g.gx,gy:g.gy})),
        naechstes:naechstes&&{art:naechstes.art,gx:naechstes.gx,gy:naechstes.gy},licht:{jahreszeit:jahreszeitSchluessel(jz),schatten:schattenSchluessel(),werfer:[...gebiete.values()].reduce((n,x)=>n+x.werfer.length,0)},gezeichnet:structuredClone(gezeichnet),wetter:wet&&{...wet},aufriss:!!aufriss,bogen:wet?bogenOrt():null,ms,fps,leinwand:[canvas.width,canvas.height]}},
    /* Paket 12: Antippen. fn bekommt {id,art,name,stufe,fertig,schirm:{x,y}} oder null (daneben) und gibt {bewegung} zurück. */
    beiTipp(fn){beiTipp=fn},
    beiBewegung(fn){beiBewegung=fn},
    /* Seit v126: nach jedem Bild (Schild und Blase folgen ihrem Ding), und wo ein Punkt der Welt auf dem Schirm liegt (CSS-Pixel) */
    beiJedemBild(fn){beiJedemBild=fn},
    aufSchirm(x,y){return abbildung?aufSchirm(x,y):null},
    /* Für Tests: an einer Stelle (CSS-Pixel in der Fläche) tippen, und was gerade sichtbar antippbar ist, in CSS-Pixeln */
    tippe(x,y){const t=tippe(x,y);return t&&{id:t.id,art:t.art,name:t.name}},
    tippeAuf(id){const t=tippeDing(tippbare().find(t=>t.id===id)??null);return t&&{id:t.id,art:t.art,name:t.name}},
    wackelt:()=>wackel&&{id:wackel.id,art:wackel.art},
    tippbar(alle=false){if(!abbildung)return [];const {vw,vh,dpr}=groesse(),bw=vw/dpr,bh=vh/dpr;
      return tippbare().map(t=>{const wy=t.y+(t.r.y0+t.r.y1)/2,m=aufSchirm(t.x,wy);return {id:t.id,art:t.art,name:t.name,stufe:t.stufe,fertig:t.fertig,x:m.x,y:m.y,wx:t.x,wy}}).filter(t=>alle||(t.x>0&&t.y>0&&t.x<bw&&t.y<bh))},
    /* Nur für Tests: Kamera direkt setzen (wird wie ein Finger begrenzt) */
    setzeKamera(neu){const {vw,vh}=groesse();k=bg({...k,...neu},vw,vh,st);bitteZeichnen()}
  };
}
