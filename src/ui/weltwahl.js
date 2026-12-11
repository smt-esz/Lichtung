/* Weltwahl (Paket 16): die vier Welten als Planeten im Raster 2 mal 2, jeder mit Namen.
   Antippen öffnet die Weltkarte als Fenster darüber (kurze Erklärung, acht Merkmale, Stimmungswörter, Hinweis) mit einem Knopf.
   Gebraucht im Onboarding (letzter Schritt vor "Fertig") und im Rückblick, Fach "Welt" (Umzug). */
import {WELTEN} from '../welten.js';
import {stimmungsZeichen} from './mond.js';
import {vorschlagFuer} from '../stimmung.js';
import {zeichnePlanet,zeichneEinzeln} from './planeten.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};

/* Leitbau, Pflanze und Tier jeder Welt. Stand früher auf den eckigen Kacheln (bis v97). Der Leitbau ist das Geschenk-Haus
   (GESCHENK in src/growth/welt.js, Test in geschenk.test.mjs). Namen aus den Katalogen (die Tests prüfen, dass es sie gibt). */
export const BILD=Object.freeze({
  standard:{bauwerk:'Hütte mit Kamin',pflanze:'Lavendel',tier:'Reh',boden:['#6f9b3d','#5c8833','#88b04c','#4b7329']},
  fantasy:{bauwerk:'Feenturm',pflanze:'Mondblumen',tier:'Einhorn',boden:['#4f7a46','#446c3e','#628c52','#3a5c36']},
  urzeit:{bauwerk:'Höhle am Hang',pflanze:'Baumfarn',tier:'Triceratops',boden:['#c4a46a','#b8965c','#d2b47a','#a88650'],lage:{bauwerk:[84,150],pflanze:[136,124],tier:[142,158]}},
  /* Das Meer: Wasser rundherum, eine Sandinsel mit Haus und Palme, der Delfin schwimmt daneben */
  meer:{bauwerk:'Pfahlhaus',pflanze:'Kokospalme',tier:'Delfin',boden:['#3a96b0','#3389a3','#52aec4','#2a7690'],
    insel:{cx:124,cy:136,rx:24,ry:13,sand:['#e2cf9a','#d3bd84','#efe0b2','#c4ab70']},
    lage:{bauwerk:[78,146],pflanze:[124,134],tier:[100,170]}}
});
/* Seit dem Wunsch nach der Story (2026-12-10): Welten als kleine runde Planeten, im Onboarding und im Rückblick dieselben.
   Die eckigen Kacheln sind seit v98 raus (Wunsch des Nutzers), das große Bild im Fenster seit v104. */
export const PLANET=Object.freeze({groesse:140,r:60});
/* Die Welt als Planet: ihre Landschaft von oben, rund (src/ui/planeten.js). Die Lichtung ist dasselbe Bild wie am Ende der Story. */
/* Seit Paket 33 (ruhiger Start): mit spaet erst zeichnen, wenn der Planet zu sehen ist. Das Fach Welt im Rückblick entsteht schon
   beim Laden der App, die vier Landschaften kosteten dort vor dem ersten Bild der Karte spürbar Zeit. */
let beobachter=null;
const zeichneJetzt=cv=>{if(cv.dataset.gezeichnet)return;cv.dataset.gezeichnet='1';const {groesse:G,r}=PLANET;zeichnePlanet(cv.getContext('2d'),G/2,G/2,r,cv.dataset.welt)};
export function planetBild(id,{spaet=false}={}){
  const {groesse:G}=PLANET;
  const cv=document.createElement('canvas');cv.width=cv.height=G;cv.className='weltbild planet';cv.setAttribute('aria-hidden','true');
  cv.dataset.welt=id;
  if(spaet&&'IntersectionObserver' in window){
    beobachter??=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){beobachter.unobserve(e.target);zeichneJetzt(e.target)}});
    beobachter.observe(cv);
  }else zeichneJetzt(cv);
  return cv;
}

/* Die Kacheln. aktuell: die gewählte oder bewohnte Welt (markiert). beiTipp(welt) öffnet das Fenster. */
export function erstelleKacheln({welten=WELTEN,aktuell=null,beiTipp,spaet=false}){
  const raster=el_('div','weltkacheln planeten');raster.setAttribute('role','group');raster.setAttribute('aria-label','Welten');
  const zeichne=(gewaehlt=aktuell)=>{
    raster.replaceChildren(...welten.map(w=>{
      const k=el_('button','weltkachel');k.type='button';k.dataset.welt=w.id;k.dataset.weltwahl=w.id;
      k.setAttribute('aria-pressed',String(gewaehlt===w.id));
      k.setAttribute('aria-label',`${w.name}${gewaehlt===w.id?', gewählt':''}, mehr dazu`);
      k.append(planetBild(w.id,{spaet}),el_('span','kachelname',w.name));
      k.addEventListener('click',()=>beiTipp(w));
      return k;
    }));
  };
  zeichne();
  return {el:raster,zeichne};
}

/* Die Weltkarte als Fenster (seit v104, Wunsch des Nutzers): für alle Welten gleich hoch, Oberkante und Knopf immer an derselben Stelle.
   Oben Planet und Name, dann zwei Sätze, acht Merkmale als Pillen, die Stimmungswörter, unten klein der Hinweis und der Knopf.
   knopf: Text des Knopfes, oder null (dann nur Schließen, etwa für die Welt, in der man wohnt).
   hinweis: kleine Zeile über dem Knopf. Ergebnis: true, wenn der Knopf getippt wurde, sonst false. */
/* Seit v108 (Wunsch des Nutzers): sechs Dinge der Welt als kleines Bild mit Namensschild, statt acht Pillen (die sind seit v110 raus) */
const DING_B=46,DING_H=32,DING_STAUCH=DING_H/120**.4;            // Bildfläche in CSS-Pixeln, Stauchung der echten Größen                                            // Bildfläche in CSS-Pixeln
const dingMerk=new Map();
function dingBild(art,name){
  let quelle=dingMerk.get(name);
  if(!quelle){
    const roh=document.createElement('canvas');roh.width=320;roh.height=260;const c=roh.getContext('2d');
    zeichneEinzeln(c,art,name,160,220);
    const d=c.getImageData(0,0,roh.width,roh.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
    for(let i=0;i<roh.width*roh.height;i++)if(d[i*4+3]>20){const x=i%roh.width,y=i/roh.width|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    quelle={roh,x0,y0,w:x1-x0+1,h:y1-y0+1};dingMerk.set(name,quelle);
  }
  const k=2,cv=document.createElement('canvas');cv.width=DING_B*k;cv.height=DING_H*k;cv.className='weltdingbild';cv.setAttribute('aria-hidden','true');
  if(quelle.w>0){
    const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
    /* v110 (Wunsch des Nutzers): Größen in echter Relation, ein Maßstab für alle Karten, aber gestaucht (Größe hoch 0,4),
       damit ein Fuchs neben dem Feenturm klein bleibt und ein Ei trotzdem zu sehen ist. Das Größte (gut 120) füllt die Höhe. */
    const gross=Math.max(quelle.w,quelle.h),ziel=DING_STAUCH*gross**.4*k;
    const m=Math.min(ziel/gross,cv.width/quelle.w,cv.height/quelle.h);
    const w=Math.round(quelle.w*m),h=Math.round(quelle.h*m);
    c.drawImage(quelle.roh,quelle.x0,quelle.y0,quelle.w,quelle.h,Math.round((cv.width-w)/2),cv.height-h,w,h);
  }
  return cv;
}
function weltDinge(w){
  const box=el_('div','weltdinge');box.setAttribute('aria-label','Das gibt es hier');
  for(const [art,name,kurz] of w.zeigen??[]){const d=el_('div','weltding');d.append(dingBild(art,name),el_('span','weltgebiet',kurz??name));box.append(d)}   // kurz: Name fürs Schild, wenn der echte zu lang ist
  return box;
}

export function oeffneWeltfenster(w,{knopf='Diese Welt',hinweis='',wurzel=document.body}={}){
  return new Promise(fertig=>{
    const davor=document.activeElement;
    const hinten=el_('div','weltfenster');
    hinten.setAttribute('role','dialog');hinten.setAttribute('aria-modal','true');hinten.setAttribute('aria-label',w.name);
    const blatt=el_('div','wfblatt');blatt.dataset.welt=w.id;hinten.append(blatt);
    const zu=el_('button','leise klein wfzu','Schließen');zu.type='button';
    const kopf=el_('div','wfkopf'),planet=planetBild(w.id);planet.classList.add('wfplanet');
    kopf.append(planet,el_('h3','weltname',w.name),zu);
    const merkmale=weltDinge(w);
    const monde=el_('div','weltmonde');monde.setAttribute('aria-label','Stimmungswörter');
    w.stimmung.forEach((wort,i)=>{const m=el_('span','weltmond');m.append(stimmungsZeichen(i,vorschlagFuer(w.id)),el_('span',null,wort));monde.append(m)});
    blatt.append(kopf,el_('p','welterzaehlung',w.erzaehlung),merkmale,monde,el_('p','wfhinweis',hinweis||''));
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
