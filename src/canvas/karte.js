/* Die Karte (Paket 4): alle erschlossenen Gebiete, was dort gewachsen ist und wo heute gearbeitet wird.

   Ebenen, von unten nach oben:
   1. Boden     je Gebiet einmal berechnet (boden.js), außerhalb der Gebiete gekachelter Wald
   2. Dinge     Bauwerke, Pflanzen, Überraschungen, Pfade (sprites/platzhalter.js), mit dem Boden zu einem Bild je Gebiet vereint
   3. Tiere     werden jedes Bild neu gezeichnet, weil sie sich leicht bewegen
   4. Feinheiten Glitzern, Gras im Wind, Glühwürmchen, Nebelbänke, Vogelschatten, Schein an der Baustelle von heute
   5. Licht     Tönung nach Tageszeit und warme Lichter (licht.js, Hook für Paket 9)
   Der Gebietsrand (Wald und Nebel) steckt im Boden, weil er zur Landschaft des Gebiets gehört.

   Scharfe Pixel: Die Zeichenfläche hat so viele Pixel, wie Kartenpixel zu sehen sind (bei ganzzahligem Zoom),
   und wird per CSS mit image-rendering: pixelated hochskaliert. Das spart auf dem iPhone viel Arbeit.
   Animation höchstens 30 Bilder pro Sekunde, bei reduzierter Bewegung gar keine (die Karte steht still). */
import {lageDerGebiete,flaeche,GEBIET_B,GEBIET_H,RAND,KACHEL} from './lage.js';
import {zoomStufen,rasten,begrenze,zoomUm} from './kamera.js';
import {erzeugeBoden,erzeugeWald,erzeugeMeer,erzeugeNebel,pfadPunkte} from './boden.js';
import {zeichneWeg} from '../sprites/weg.js';
import {ZEICHNER,TIER_FIGUR,farbeVon,lichterVon} from '../sprites/platzhalter.js';
import {zeichneLicht,TAGESZEIT} from './licht.js';
import {verbindeGesten} from './gesten.js';
import {regel} from '../growth/katalog.js';
import {gebietNr} from '../growth/welt.js';
import {hash} from './rauschen.js';

const GRUPPEN=['pflanze-a','pflanze-b','tier','ueberraschung'];
const LETZTE={bauwerk:3,pflanze:2,tier:3,ueberraschung:1};
const nummer=id=>+id.slice(id.lastIndexOf('-')+1);
const BILDABSTAND=1000/30;

export function erstelleKarte(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  const ruhig=matchMedia('(prefers-reduced-motion: reduce)');
  let welt=null,lage=[],offen=1,gebiete=new Map(),wald=null,nebelBild=null;
  const meerZellen=new Map(),meerBilder=new Map();
  const bodenMerk=new Map();
  let tod='tag',k={x:GEBIET_B/2,y:GEBIET_H/2,z:2},st={min:1,max:6,nah:3},grenze=flaeche([{gx:0,gy:0}],1,RAND),ohneRand=flaeche([{gx:0,gy:0}],1,0);
  let laeuft=false,raf=0,letztesBild=0,anim=null,schwung=null,fokusPunkt=null,anfassen=false,bitte=false;
  let gezeichnet={fertig:[],baustellen:[],arbeit:[]};
  const mess={bilder:[],fps:0,ms:0};

  const groesse=()=>{const r=canvas.parentElement.getBoundingClientRect(),dpr=devicePixelRatio||1;return {vw:Math.max(1,Math.round(r.width*dpr)),vh:Math.max(1,Math.round(r.height*dpr)),dpr}};
  const zelle=new Map();   // "gx,gy" -> Gebietsnummer

  /* ---------- Gebiet als Bild: Boden plus Dinge ---------- */
  function baueGebiet(g){
    const schluessel=`${g.nr}|${g.art}|${g.eingang}|${g.ausgang}|${g.meer}|${(g.ausgaengeSpaeter??[]).join()}`;
    let b=bodenMerk.get(schluessel);if(!b){b=erzeugeBoden(g);bodenMerk.set(schluessel,b)}
    const bild=document.createElement('canvas');bild.width=GEBIET_B;bild.height=GEBIET_H;
    const bc=bild.getContext('2d');bc.imageSmoothingEnabled=false;bc.drawImage(b.bild,0,0);
    const ox=g.gx*GEBIET_B,oy=g.gy*GEBIET_H,tiere=[],lichter=[],arbeit=[];

    /* Pfad zum nächsten Gebiet: Spur (Steine), Pfad, ganz (wenn das nächste Gebiet offen ist) */
    const pfadFertig=welt.fertig.some(f=>f.art==='pfad'&&f.gebiet===g.nr);
    const pfadBau=welt.baustellen.find(x=>x.art==='pfad'&&x.gebiet===g.nr);
    /* Gleiche Funktion wie der Eingang im nächsten Gebiet (sprites/weg.js), damit der Weg über die Grenze gleich aussieht */
    const zeichnePfad=(seite,anteil,nurSteine)=>{
      const p=pfadPunkte(seite).map(([x,y])=>[x*KACHEL,y*KACHEL]);
      zeichneWeg(bc,p,anteil,nurSteine);
      return p[Math.min(p.length-1,Math.round((p.length-1)*anteil))];
    };
    if(g.ausgang&&pfadFertig)zeichnePfad(g.ausgang,1,false);
    else if(g.ausgang&&pfadBau){
      const ende=pfadBau.stufe==null?pfadPunkte(g.ausgang)[3].map(v=>v*KACHEL):zeichnePfad(g.ausgang,[.5,1,1][pfadBau.stufe],pfadBau.stufe===0);
      if(pfadBau.stufe!=null)gezeichnet.baustellen.push(pfadBau.id);
      if(pfadBau.inArbeit)arbeit.push({x:ox+ende[0],y:oy+ende[1]});
    }
    for(const s of g.ausgaengeSpaeter??[])zeichnePfad(s,1,false);

    /* Alles andere: Bauwerke auf Bauplätzen, kleine Dinge auf ihren Plätzen */
    const dinge=[...welt.fertig.filter(f=>f.gebiet===g.nr&&f.art!=='pfad').map(f=>({...f,stufe:LETZTE[f.art],fertig:true})),
      ...welt.baustellen.filter(x=>x.gebiet===g.nr&&x.art!=='pfad')];
    /* Reihenfolge der kleinen Dinge: nach ihrer festen Nummer, die vier Plätze im Wechsel. So behält jedes Ding seinen Platz,
       auch wenn später etwas dazukommt. Sind alle Plätze belegt, rückt Neues als Gruppe neben ein früheres Ding. */
    const reihe=dinge.filter(d=>d.platz!=='bauwerk').sort((a,b)=>nummer(a.id)*4+GRUPPEN.indexOf(a.platz)-nummer(b.id)*4-GRUPPEN.indexOf(b.platz)).map(d=>d.id);
    const p=b.plaetze;
    for(const d of dinge){
      let x,y;
      if(d.platz==='bauwerk')[x,y]=b.bauplaetze[nummer(d.id)%4]??b.bauplaetze[0];
      else{const i=reihe.indexOf(d.id);
        if(!p.length)[x,y]=[GEBIET_B/2,GEBIET_H/2];
        else{[x,y]=p[i%p.length];if(i>=p.length){const r=Math.floor(i/p.length);x+=(hash(i,r,1)<.5?-1:1)*(8+r*4);y+=Math.round((hash(i,r,2)-.5)*6)*2}}}
      d.x=x;d.y=y;
    }
    dinge.sort((a,b)=>a.y-b.y);
    for(const d of dinge){
      if(d.inArbeit)arbeit.push({x:ox+d.x,y:oy+d.y-10});
      if(d.stufe==null)continue;
      const info={name:d.name,gebietArt:g.art,farbe:farbeVon(d.name)};
      (d.fertig?gezeichnet.fertig:gezeichnet.baustellen).push(d.id);
      if(d.art==='tier'&&d.stufe>=2)tiere.push({x:ox+d.x,y:oy+d.y,info,scheu:d.stufe===2,phase:hash(nummer(d.id),g.nr,9)*6});
      else ZEICHNER[d.art]?.[d.stufe]?.(bc,d.x,d.y,info);
      for(const l of lichterVon(d.art,d.stufe,d.name,d.x,d.y,LETZTE[d.art]))lichter.push({...l,x:ox+l.x,y:oy+l.y});
    }
    /* Feinheiten in Kartenkoordinaten */
    const glitzern=b.wasser.filter((_,i)=>i%Math.max(1,Math.ceil(b.wasser.length/50))===0).map(([x,y],i)=>({x:ox+x,y:oy+y,p:hash(i,g.nr,3)*6}));
    const gras=b.gras.slice(0,30).map(([x,y],i)=>({x:ox+x,y:oy+y,p:hash(i,g.nr,6)*6}));
    const fluege=b.fluege.map(([x,y],i)=>({x:ox+x,y:oy+y-8,p:hash(i,g.nr,7)*6,s:.6+hash(i,g.nr,8)*.8}));
    return {g,bild,tiere,lichter,arbeit,glitzern,gras,fluege};
  }

  /* ---------- Welt übernehmen ---------- */
  function setWelt(w){
    welt=w;offen=w.gebiete.length;
    const R=regel(w.regelVersion);
    const arten=[...w.gebiete.map(x=>x.art),gebietNr(R,offen).art];
    lage=lageDerGebiete(arten);
    zelle.clear();meerZellen.clear();
    const gegen={n:'s',s:'n',o:'w',w:'o'};
    for(const g of lage.slice(0,offen)){zelle.set(`${g.gx},${g.gy}`,g.nr);if(g.meerZelle)meerZellen.set(g.meerZelle.join(),gegen[g.meer])}
    for(const seite of meerZellen.values())if(!meerBilder.has(seite))meerBilder.set(seite,erzeugeMeer(seite));
    gezeichnet={fertig:[],baustellen:[],arbeit:[]};
    gebiete=new Map(lage.slice(0,offen).map(g=>[g.nr,baueGebiet(g)]));
    for(const x of gebiete.values())gezeichnet.arbeit.push(...x.arbeit);
    wald??=erzeugeWald();nebelBild??=erzeugeNebel();
    grenze=flaeche(lage,offen,RAND);ohneRand=flaeche(lage,offen,0);
    neuVermessen();zumFokus();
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
        else if(m)c.drawImage(meerBilder.get(m),gx*GEBIET_B,gy*GEBIET_H);
      }
    const T=TAGESZEIT[tod]??TAGESZEIT.tag,still=ruhig.matches;
    const z=still?2:zeit;
    /* Tiere */
    for(const x of sichtbar)for(const a of x.tiere){const hop=!still&&Math.sin(z*1.3+a.phase)>.92?1:0;TIER_FIGUR(c,a.x,a.y,a.info,hop,a.scheu)}
    /* Feinheiten */
    if(!still){
      for(const x of sichtbar){
        for(const f of x.glitzern){const a=Math.sin(z*1.7+f.p);if(a<.5)continue;c.globalAlpha=a*T.glitzern;c.fillStyle='#e8f6ff';c.fillRect(f.x,f.y,2,2)}
        c.globalAlpha=1;
        for(const f of x.gras){const l=Math.sin(z*1.4+f.p)>0?2:0;c.fillStyle='#7aa84e';c.fillRect(f.x+l,f.y-4,2,2);c.fillStyle='#3b6a2c';c.fillRect(f.x,f.y-2,2,4)}
        const n=Math.round(x.fluege.length*T.fly);
        for(let i=0;i<n;i++){const f=x.fluege[i],fx=Math.round(f.x+Math.sin(z*.7*f.s+f.p)*8),fy=Math.round(f.y+Math.cos(z*.5*f.s+f.p*1.7)*6),a=Math.sin(z*1.3+f.p*2.1);
          if(a<.2)continue;c.fillStyle=i%4===0?'#cdb8ff':'#ffe27a';c.globalAlpha=a*.28;c.fillRect(fx-2,fy-2,6,6);c.globalAlpha=a;c.fillRect(fx,fy,2,2)}
        c.globalAlpha=1;
        if(T.vogel){const bx=x.g.gx*GEBIET_B+((z*18+x.g.nr*170)%(GEBIET_B+120))-60,by=x.g.gy*GEBIET_H+120+Math.sin(bx*.035)*28,fl=Math.sin(z*14)>0?2:0;
          c.fillStyle='rgba(0,0,0,.28)';c.fillRect(Math.round(bx),Math.round(by),6,2);c.fillRect(Math.round(bx)-2+fl,Math.round(by)+2,10,2)}
      }
    }
    /* Nebel über der ganzen Karte: eine weiche, nahtlose Schicht, die langsam zieht (bei reduzierter Bewegung steht sie) */
    {const NB=GEBIET_B*2.5,NH=GEBIET_H*2.5,dx=(z*6)%NB,dy=(z*2.5)%NH;
      c.imageSmoothingEnabled=true;c.globalAlpha=Math.min(1,.55*T.nebelK);
      for(let y=Math.floor((sicht.y0-dy)/NH)*NH+dy;y<sicht.y1;y+=NH)for(let x=Math.floor((sicht.x0-dx)/NB)*NB+dx;x<sicht.x1;x+=NB)c.drawImage(nebelBild,x,y,NB+1,NH+1);
      c.globalAlpha=1;c.imageSmoothingEnabled=s<1}
    /* Schein an der Baustelle von heute: dort wird gearbeitet, das Ergebnis kommt morgen */
    for(const x of sichtbar)for(const a of x.arbeit){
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
    if((laeuft&&!ruhig.matches)||anim||schwung)raf=requestAnimationFrame(bild);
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
    setTod(t){tod=t;bitteZeichnen()},
    start(){laeuft=true;bitteZeichnen()},
    stop(){laeuft=false;if(raf)cancelAnimationFrame(raf);raf=0},
    /* Für Tests und die Werkstatt */
    info(){const b=mess.bilder,ms=b.length?b.reduce((s,x)=>s+x[1],0)/b.length:0,fps=b.length>1?(b.length-1)*1000/(b.at(-1)[0]-b[0][0]):0;
      return {kamera:{...k},stufen:{...st},grenze:{...grenze},flaeche:{...ohneRand},gebiete:lage.slice(0,offen).map(g=>({nr:g.nr,art:g.art,gx:g.gx,gy:g.gy})),
        naechstes:lage[offen]&&{art:lage[offen].art,gx:lage[offen].gx,gy:lage[offen].gy},gezeichnet:structuredClone(gezeichnet),ms,fps,leinwand:[canvas.width,canvas.height]}},
    /* Nur für Tests: Kamera direkt setzen (wird wie ein Finger begrenzt) */
    setzeKamera(neu){const {vw,vh}=groesse();k=begrenze({...k,...neu},vw,vh,grenze,st);bitteZeichnen()}
  };
}
