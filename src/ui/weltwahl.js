/* Weltwahl (Paket 16): vier kleine Kacheln im Raster 2 mal 2, jede mit Name und kleinem Pixelbild in den Farben ihrer Welt.
   Antippen öffnet die große Karte als Fenster darüber (Erzählung, Gebiete, Stimmungswörter) mit einem Knopf.
   Gebraucht im Onboarding (letzter Schritt vor "Fertig") und im Rückblick, Fach "Welt" (Umzug). */
import {WELTEN} from '../welten.js';
import {mondSvg,MONDE} from './mond.js';
import {ZEICHNER,zeichneTier,farbeVon} from '../sprites/zeichner.js';
import {hash} from '../canvas/rauschen.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};

/* Was auf der Kachel steht: das Leitbauwerk der Welt, eine Pflanze und ein Tier, alles fertig gewachsen, auf dem eigenen Boden.
   Namen aus den Katalogen (die Tests prüfen, dass es sie gibt). */
export const BILD=Object.freeze({
  standard:{bauwerk:'Hütte mit Kamin',pflanze:'Lavendel',tier:'Reh',boden:['#6f9b3d','#5c8833','#88b04c','#4b7329']},
  fantasy:{bauwerk:'Feenturm',pflanze:'Mondblumen',tier:'Einhorn',boden:['#4f7a46','#446c3e','#628c52','#3a5c36']},
  urzeit:{bauwerk:'Höhle am Hang',pflanze:'Baumfarn',tier:'Langhals',boden:['#5a8a34','#4e7a2e','#6a9a3e','#3e6a28']},
  /* Das Meer: Wasser rundherum, eine Sandinsel mit Haus und Palme, der Delfin schwimmt daneben */
  meer:{bauwerk:'Pfahlhaus',pflanze:'Kokospalme',tier:'Delfin',boden:['#3a96b0','#3389a3','#52aec4','#2a7690'],
    insel:{cx:42,cy:66,rx:38,ry:22,sand:['#e2cf9a','#d3bd84','#efe0b2','#c4ab70']},
    lage:{bauwerk:[36,78],pflanze:[68,58],tier:[102,62]}}
});
const B=120,H=96;   // Kartenpixel, auf der Kachel etwa doppelt so groß und scharf

export function weltBild(id){
  const cv=document.createElement('canvas');cv.width=B;cv.height=H;cv.className='weltbild';cv.setAttribute('aria-hidden','true');
  const b=BILD[id]??BILD.standard,c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  const saat=id.length*7;
  const I=b.insel,farbe=(P,n)=>n<.08?P[3]:n>.93?P[2]:n<.5?P[0]:P[1];
  for(let y=0;y<H;y+=2)for(let x=0;x<B;x+=2){
    const n=hash(x,y,saat);let P=b.boden;
    if(I){const d=((x-I.cx)/I.rx)**2+((y-I.cy)/I.ry)**2+(hash(x>>2,y>>2,saat+1)-.5)*.35;
      if(d<1)P=I.sand;else if(d<1.18){c.fillStyle=n<.5?'#e8f4f2':'#9fd6dc';c.fillRect(x,y,2,2);continue}}   // Schaum am Ufer
    c.fillStyle=farbe(P,n);c.fillRect(x,y,2,2)}
  const info=name=>({name,gebietArt:'lichtung',farbe:farbeVon(name)});
  const L=b.lage??{bauwerk:[48,H-14],pflanze:[100,H-34],tier:[96,H-8]};
  try{
    ZEICHNER.bauwerk[3]?.(c,L.bauwerk[0],L.bauwerk[1],info(b.bauwerk));
    ZEICHNER.pflanze[2]?.(c,L.pflanze[0],L.pflanze[1],info(b.pflanze));
    zeichneTier(c,L.tier[0],L.tier[1],info(b.tier),3);
  }catch(f){console.warn('Weltbild:',f.message)}
  return cv;
}

/* Die Kacheln. aktuell: die gewählte oder bewohnte Welt (markiert). beiTipp(welt) öffnet das Fenster. */
export function erstelleKacheln({welten=WELTEN,aktuell=null,beiTipp}){
  const raster=el_('div','weltkacheln');raster.setAttribute('role','group');raster.setAttribute('aria-label','Welten');
  const zeichne=(gewaehlt=aktuell)=>{
    raster.replaceChildren(...welten.map(w=>{
      const k=el_('button','weltkachel');k.type='button';k.dataset.welt=w.id;k.dataset.weltwahl=w.id;
      k.setAttribute('aria-pressed',String(gewaehlt===w.id));
      k.setAttribute('aria-label',`${w.name}${gewaehlt===w.id?', gewählt':''}, mehr dazu`);
      k.append(weltBild(w.id),el_('span','kachelname',w.name));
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
    w.stimmung.forEach((wort,i)=>{const m=el_('span','weltmond');m.append(mondSvg(MONDE[i].f),el_('span',null,wort));monde.append(m)});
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
