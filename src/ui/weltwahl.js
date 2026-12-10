/* Weltwahl (Paket 16): vier kleine Kacheln im Raster 2 mal 2, jede mit Name und kleinem Pixelbild in den Farben ihrer Welt.
   Antippen öffnet die große Karte als Fenster darüber (Erzählung, Gebiete, Stimmungswörter) mit einem Knopf.
   Gebraucht im Onboarding (letzter Schritt vor "Fertig") und im Rückblick, Fach "Welt" (Umzug). */
import {WELTEN} from '../welten.js';
import {stimmungsZeichen} from './mond.js';
import {vorschlagFuer} from '../stimmung.js';
import {ZEICHNER,zeichneTier,farbeVon,grafikVon} from '../sprites/zeichner.js';
import {spriteBild,stempel} from '../sprites/pinsel.js';
import {hash} from '../canvas/rauschen.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};

/* Was auf der Kachel steht: das Leitbauwerk der Welt, eine Pflanze und ein Tier, alles fertig gewachsen, auf dem eigenen Boden.
   Namen aus den Katalogen (die Tests prüfen, dass es sie gibt). */
export const BILD=Object.freeze({
  standard:{bauwerk:'Hütte mit Kamin',pflanze:'Lavendel',tier:'Reh',boden:['#6f9b3d','#5c8833','#88b04c','#4b7329']},
  fantasy:{bauwerk:'Feenturm',pflanze:'Mondblumen',tier:'Einhorn',boden:['#4f7a46','#446c3e','#628c52','#3a5c36']},
  urzeit:{bauwerk:'Höhle am Hang',pflanze:'Baumfarn',tier:'Triceratops',boden:['#c4a46a','#b8965c','#d2b47a','#a88650'],lage:{bauwerk:[84,150],pflanze:[136,124],tier:[142,158]}},
  /* Das Meer: Wasser rundherum, eine Sandinsel mit Haus und Palme, der Delfin schwimmt daneben */
  meer:{bauwerk:'Pfahlhaus',pflanze:'Kokospalme',tier:'Delfin',boden:['#3a96b0','#3389a3','#52aec4','#2a7690'],
    insel:{cx:124,cy:136,rx:24,ry:13,sand:['#e2cf9a','#d3bd84','#efe0b2','#c4ab70']},
    lage:{bauwerk:[78,146],pflanze:[124,134],tier:[100,170]}}
});
const B=144,H=126,RAND=4;   // Kartenpixel, auf der Kachel etwa doppelt so groß und scharf

/* Erst alle drei Dinge auf eine große durchsichtige Ebene zeichnen, dann messen, wo deckende Pixel liegen,
   und die Gruppe mittig in das Bild setzen. So ist nichts am Rand abgeschnitten. */
export function weltBild(id){
  const cv=document.createElement('canvas');cv.width=B;cv.height=H;cv.className='weltbild';cv.setAttribute('aria-hidden','true');
  const b=BILD[id]??BILD.standard,c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  const ebene=document.createElement('canvas');ebene.width=240;ebene.height=200;
  const e=ebene.getContext('2d');e.imageSmoothingEnabled=false;
  const info=name=>({name,gebietArt:'lichtung',farbe:farbeVon(name)});
  const L=b.lage??{bauwerk:[90,150],pflanze:[138,128],tier:[138,156]};
  try{
    ZEICHNER.bauwerk[3]?.(e,L.bauwerk[0],L.bauwerk[1],info(b.bauwerk));
    ZEICHNER.pflanze[2]?.(e,L.pflanze[0],L.pflanze[1],info(b.pflanze));
    const g=grafikVon('tier',b.tier);
    if(g?.nurFigur)stempel(e,spriteBild(`weltwahl|${b.tier}`,(o,u)=>g.nurFigur(o,u,info(b.tier)),g.mass),L.tier[0],L.tier[1]);
    else zeichneTier(e,L.tier[0],L.tier[1],info(b.tier),3);
  }catch(f){console.warn('Weltbild:',f.message)}
  /* deckende Pixel messen */
  const d=e.getImageData(0,0,ebene.width,ebene.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let y=0;y<ebene.height;y++)for(let x=0;x<ebene.width;x++)if(d[(y*ebene.width+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const dx=x1<0?0:Math.round((B-(x1-x0+1))/2-x0),dy=x1<0?0:Math.round((H-(y1-y0+1))/2-y0);
  cv.dataset.mass=`${x1-x0+1}x${y1-y0+1}`;cv.dataset.passt=String(x1<0||(x1-x0+1<=B-2*RAND&&y1-y0+1<=H-2*RAND));   // für den Test
  /* Boden, beim Meer Wasser mit einer Sandinsel unter Haus und Palme (die Insel rückt mit) */
  const saat=id.length*7,I=b.insel,farbe=(P,n)=>n<.08?P[3]:n>.93?P[2]:n<.5?P[0]:P[1];
  for(let y=0;y<H;y+=2)for(let x=0;x<B;x+=2){
    const n=hash(x,y,saat);let P=b.boden;
    if(I){const ix=x-dx,iy=y-dy,q=((ix-I.cx)/I.rx)**2+((iy-I.cy)/I.ry)**2+(hash(ix>>2,iy>>2,saat+1)-.5)*.35;
      if(q<1)P=I.sand;else if(q<1.18){c.fillStyle=n<.5?'#e8f4f2':'#9fd6dc';c.fillRect(x,y,2,2);continue}}   // Schaum am Ufer
    c.fillStyle=farbe(P,n);c.fillRect(x,y,2,2)}
  c.drawImage(ebene,dx,dy);
  return cv;
}

/* Seit dem Wunsch nach der Story (2026-12-10): Welten als kleine runde Planeten. Form umschaltbar zum Vergleich:
   localStorage "lichtung-weltform" = "kachel" zeigt die eckigen Kacheln, sonst Planeten. */
export const weltForm=()=>{try{return localStorage.getItem('lichtung-weltform')==='kachel'?'kachel':'planet'}catch{return 'planet'}};
/* Licht auf einer Kugel: heller oben links, dunkler zum Rand hin */
export function kugel(c,cx,cy,r,staerke=1){
  const g=c.createRadialGradient(cx-r*.38,cy-r*.42,r*.05,cx,cy,r);
  g.addColorStop(0,`rgba(255,248,226,${.2*staerke})`);g.addColorStop(.5,'rgba(255,248,226,0)');
  g.addColorStop(.82,`rgba(8,12,34,${.22*staerke})`);g.addColorStop(1,`rgba(8,12,34,${.62*staerke})`);
  c.fillStyle=g;c.beginPath();c.arc(cx,cy,r,0,7);c.fill();
}
/* Ein weicher Schein um die Kugel, wie eine Lufthülle */
export function lufthuelle(c,cx,cy,r,staerke=1,farbe='196,232,206'){
  const g=c.createRadialGradient(cx,cy,r*.92,cx,cy,r*1.22);
  g.addColorStop(0,`rgba(${farbe},${.4*staerke})`);g.addColorStop(1,`rgba(${farbe},0)`);
  c.fillStyle=g;c.fillRect(cx-r*1.3,cy-r*1.3,r*2.6,r*2.6);
}
export const PLANET=Object.freeze({groesse:140,r:60});
/* Die Welt als Planet: das Kachelbild rund ausgeschnitten, mit Licht und Lufthülle */
export function planetBild(id){
  const {groesse:G,r}=PLANET,m=G/2;
  const cv=document.createElement('canvas');cv.width=cv.height=G;cv.className='weltbild planet';cv.setAttribute('aria-hidden','true');
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  const quelle=weltBild(id);
  lufthuelle(c,m,m,r);
  c.save();c.beginPath();c.arc(m,m,r,0,7);c.clip();
  c.drawImage(quelle,Math.round(m-B/2),Math.round(m-H/2)-2);
  c.restore();
  kugel(c,m,m,r);
  for(const k of ['passt','mass'])if(quelle.dataset[k])cv.dataset[k]=quelle.dataset[k];
  return cv;
}

/* Die Kacheln. aktuell: die gewählte oder bewohnte Welt (markiert). beiTipp(welt) öffnet das Fenster. */
export function erstelleKacheln({welten=WELTEN,aktuell=null,beiTipp,form=weltForm()}){
  const raster=el_('div','weltkacheln'+(form==='planet'?' planeten':''));raster.setAttribute('role','group');raster.setAttribute('aria-label','Welten');
  const zeichne=(gewaehlt=aktuell)=>{
    raster.replaceChildren(...welten.map(w=>{
      const k=el_('button','weltkachel');k.type='button';k.dataset.welt=w.id;k.dataset.weltwahl=w.id;
      k.setAttribute('aria-pressed',String(gewaehlt===w.id));
      k.setAttribute('aria-label',`${w.name}${gewaehlt===w.id?', gewählt':''}, mehr dazu`);
      k.append(form==='planet'?planetBild(w.id):weltBild(w.id),el_('span','kachelname',w.name));
      k.addEventListener('click',()=>beiTipp(w));
      return k;
    }));
  };
  zeichne();
  return {el:raster,zeichne};
}

/* Das Fenster mit der großen Karte. knopf: Text des Knopfes, oder null (dann nur Schließen, etwa für die Welt, in der man wohnt).
   hinweis: kleine Zeile über dem Knopf. Ergebnis: true, wenn der Knopf getippt wurde, sonst false. */
export function oeffneWeltfenster(w,{knopf='Diese Welt',hinweis='',wurzel=document.body}={}){
  return new Promise(fertig=>{
    const davor=document.activeElement;
    const hinten=el_('div','weltfenster');
    hinten.setAttribute('role','dialog');hinten.setAttribute('aria-modal','true');hinten.setAttribute('aria-label',w.name);
    const blatt=el_('div','wfblatt');blatt.dataset.welt=w.id;hinten.append(blatt);
    const zu=el_('button','leise klein wfzu','Schließen');zu.type='button';
    const kopf=el_('div','wfkopf');kopf.append(el_('h3','weltname',w.name),zu);
    const gebiete=el_('div','weltgebiete');gebiete.setAttribute('aria-label','Gebiete');for(const g of w.gebiete)gebiete.append(el_('span','weltgebiet',g));
    const monde=el_('div','weltmonde');monde.setAttribute('aria-label','Stimmungswörter');
    w.stimmung.forEach((wort,i)=>{const m=el_('span','weltmond');m.append(stimmungsZeichen(i,vorschlagFuer(w.id)),el_('span',null,wort));monde.append(m)});
    blatt.append(kopf,weltBild(w.id),el_('p','welterzaehlung',w.erzaehlung),gebiete,monde);
    if(hinweis)blatt.append(el_('p','wfhinweis',hinweis));
    let ja=null;
    if(knopf){ja=el_('button','primary wfja',knopf);ja.type='button';ja.dataset.weltja=w.id;blatt.append(ja)}

    let offen=true;
    const schliesse=ergebnis=>{
      if(!offen)return;offen=false;
      document.removeEventListener('keydown',taste,true);
      hinten.classList.add('zu');setTimeout(()=>hinten.remove(),160);
      try{davor?.focus?.({preventScroll:true})}catch{}
      fertig(ergebnis);
    };
    const taste=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();schliesse(false)}
      else if(e.key==='Tab'){
        const f=[...hinten.querySelectorAll('button')];const a=f[0],z=f[f.length-1];
        if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
        else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
      }
    };
    hinten.addEventListener('click',e=>{
      if(e.target===hinten||e.target===zu)return schliesse(false);
      if(ja&&e.target===ja)schliesse(true);
    });
    document.addEventListener('keydown',taste,true);
    wurzel.append(hinten);
    (ja??zu).focus({preventScroll:true});
  });
}
