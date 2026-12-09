/* Auswahl des Stimmungs-Sets (Paket 20). Gemeinsam für das Onboarding und das Fach "Stimmung" im Rückblick.
   Oben der Vorschlag der Welt, darunter die Vorschau so, wie es in Eintragen aussieht,
   dann zwei Listen zum Mischen: fünf Zeichenreihen und fünf Wortreihen. Ein Tipp wählt sofort. */
import {SETS,vorschlagFuer,gleichesSet,aufloesen} from '../stimmung.js';
import {weltInfo} from '../welten.js';
import {stimmungsZeichen} from './mond.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};

/* Kurzer Text für ein Set, etwa "Das Zauberland" oder "Zeichen: Das Meer, Wörter: Klassisch" */
export function setName(set){
  const z=SETS.find(s=>s.zeichen===set.zeichen),w=SETS.find(s=>s.id===set.woerter);
  return z.id===w.id?z.name:`Zeichen: ${z.name}, Wörter: ${w.name}`;
}

export function erstelleStimmungswahl({beiWahl}){
  const el=el_('div','stimmungswahl');
  let welt='standard',set=vorschlagFuer(welt);

  function zeichne(){
    const vor=vorschlagFuer(welt);
    el.replaceChildren();
    /* Vorschlag der Welt */
    const kopf=el_('div','smvorschlag');
    kopf.append(el_('p',null,gleichesSet(set,vor)?`Passt zu deiner Welt: ${weltInfo(welt).name}.`:`Zu deiner Welt passt: ${weltInfo(welt).name}.`));
    if(!gleichesSet(set,vor)){
      const b=el_('button','leise klein','Übernehmen');b.type='button';b.dataset.vorschlag='';
      b.addEventListener('click',()=>waehle(vor));kopf.append(b);
    }
    /* Vorschau */
    const {woerter}=aufloesen(set);
    const vorschau=el_('div','smvorschau');vorschau.setAttribute('aria-label','So sieht es in Eintragen aus');
    woerter.forEach((w,i)=>{const k=el_('span','smstufe');k.append(stimmungsZeichen(i,set),el_('span',w.length>9?'wort lang':'wort',w));vorschau.append(k)});

    /* Zeichen */
    const zeichen=el_('div','smliste');zeichen.setAttribute('role','group');zeichen.setAttribute('aria-label','Zeichen');
    for(const s of SETS){
      const b=el_('button','smreihe');b.type='button';b.dataset.zeichen=s.zeichen;
      const an=s.zeichen===set.zeichen;b.setAttribute('aria-pressed',String(an));
      b.setAttribute('aria-label',`Zeichen ${s.name}`);
      const reihe=el_('span','smzeichen');for(let i=0;i<5;i++)reihe.append(stimmungsZeichen(i,{zeichen:s.zeichen,woerter:s.id}));
      b.append(el_('span','smname',s.name),reihe);
      b.addEventListener('click',()=>waehle({...set,zeichen:s.zeichen}));
      zeichen.append(b);
    }
    /* Wörter */
    const woerterListe=el_('div','smliste');woerterListe.setAttribute('role','group');woerterListe.setAttribute('aria-label','Wörter');
    for(const s of SETS){
      const b=el_('button','smreihe worte');b.type='button';b.dataset.woerter=s.id;
      b.setAttribute('aria-pressed',String(s.id===set.woerter));
      b.setAttribute('aria-label',`Wörter ${s.name}: ${s.woerter.join(', ')}`);
      const reihe=el_('span','smwoerter');for(const w of s.woerter)reihe.append(el_('span',null,w));
      b.append(el_('span','smname',s.name),reihe);
      b.addEventListener('click',()=>waehle({...set,woerter:s.id}));
      woerterListe.append(b);
    }
    el.append(kopf,vorschau,el_('h4',null,'Zeichen'),zeichen,el_('h4',null,'Wörter'),woerterListe);
  }

  function waehle(neu){
    if(gleichesSet(neu,set))return;
    set={zeichen:neu.zeichen,woerter:neu.woerter};
    const fokus=document.activeElement?.dataset;const merk=fokus&&{...fokus};
    zeichne();
    /* Fokus bleibt auf dem gewählten Knopf (Tastatur, Bildschirmleser) */
    if(merk?.zeichen)el.querySelector(`[data-zeichen="${merk.zeichen}"]`)?.focus({preventScroll:true});
    else if(merk?.woerter)el.querySelector(`[data-woerter="${merk.woerter}"]`)?.focus({preventScroll:true});
    beiWahl?.(set);
  }

  /* Von außen: Welt und Wahl setzen (null heißt: der Vorschlag der Welt) */
  function setze(neueWelt,neuesSet=null){welt=neueWelt;set=neuesSet??vorschlagFuer(neueWelt);zeichne()}
  zeichne();
  return {el,setze,wahl:()=>set};
}
