/* Ansicht 3: Rückblick.
   Eine Woche (Montag bis Sonntag), umschaltbar nach Tagen oder nach Aktivität mit Anzahl, darunter das Logbuch.
   Ein Tag antippen führt zu Eintragen auf genau diesen Tag (so wird nachgetragen, es gibt keine zweite Eingabe).
   Kein Balken, keine Serie, kein Ziel: eine leere Woche ist einfach eine leere Woche.
   "Sichern" liegt als eingeklapptes Fach ganz unten. */
import {erstelleSichern} from '../ui/sichern.js';
import {ladeStand} from '../data/speicher.js';
import {logischerTag,tagPlus} from '../growth/tag.js';
import {wochenStart,woche,fruehesterWochenStart,logbuch,kurz} from '../growth/rueckblick.js';
import {MONDE,mondSvg} from '../ui/mond.js';
import {wuensche} from '../ui/wunsch.js';
import {symbol} from '../ui/symbole.js';
import {spanneText,wochentagKurz,wochentagLang,tagZahl,tagText} from '../ui/datum.js';

const SEITE=30;                       // so viele Logbucheinträge auf einmal
const alsDatum=k=>{const [j,m,t]=k.split('-').map(Number);return new Date(j,m-1,t,12)};

function mondOderLeer(stimmung){
  if(stimmung==null){const s=document.createElement('span');s.className='mondleer';s.setAttribute('aria-hidden','true');return s}
  const m=mondSvg(MONDE[stimmung].f);m.setAttribute('role','img');m.removeAttribute('aria-hidden');
  m.setAttribute('aria-label',`Stimmung ${MONDE[stimmung].name}`);
  return m;
}
function symbole(liste){
  const box=document.createElement('span');box.className='symbole';
  for(const a of liste){
    const s=symbol(a.id,a.name);s.removeAttribute('aria-hidden');s.setAttribute('role','img');s.setAttribute('aria-label',a.name);
    const t=document.createElementNS('http://www.w3.org/2000/svg','title');t.textContent=a.name;s.prepend(t);
    box.append(s);
  }
  return box;
}
const namen=liste=>liste.map(a=>a.name).join(', ');

export function erstelleRueckblick(){
  const el=document.createElement('section');
  el.id='rueckblick';el.className='view';el.setAttribute('aria-label','Rückblick');
  el.innerHTML=`<header class="top"><h2></h2><p class="sub"></p></header>
    <div class="tagwahl">
      <button type="button" class="rund" data-w="-1" aria-label="Eine Woche zurück">‹</button>
      <div class="mitte"><div class="umschalter" role="group" aria-label="Darstellung">
        <button type="button" data-modus="tage" aria-pressed="true">Tage</button>
        <button type="button" data-modus="aktivitaet" aria-pressed="false">Aktivität</button></div>
        <button type="button" class="leise klein" data-diese>Zu dieser Woche</button></div>
      <button type="button" class="rund" data-w="1" aria-label="Eine Woche vor">›</button>
    </div>
    <div class="woche glas" aria-live="polite"></div>
    <section class="logbuch" aria-label="Logbuch"><h3>Logbuch</h3><div class="eintraege"></div><button type="button" class="leise mehr" hidden>Ältere zeigen</button></section>
    <details class="fach"><summary><span class="fachname">Sichern</span><span class="fachhinweis"></span></summary></details>`;
  const q=s=>el.querySelector(s);

  /* Werkstatt (Testknöpfe): mit ?werkstatt in der Adresse oder data-werkstatt am <html> (so in der Vorschau) */
  const werkstatt=new URLSearchParams(location.search).has('werkstatt')||'werkstatt' in document.documentElement.dataset;
  const sichern=erstelleSichern({werkstatt,beiHinweis:t=>{q('.fachhinweis').textContent=t}});
  q('.fach').append(sichern.el);

  let stand=null, modus='tage', start=null, anzahl=SEITE, verborgenSeit=0, ladeNr=0;
  const heute=()=>logischerTag();

  function wochenTitel(h){
    const n=Math.round((alsDatum(wochenStart(h))-alsDatum(start))/(7*864e5));
    return n===0?'Diese Woche':n===1?'Letzte Woche':`Woche vom ${tagText(start,h)}`;
  }

  function zeichneWoche(w,h){
    const box=q('.woche');box.replaceChildren();
    if(modus==='tage'){
      for(const t of w.tage){
        const zeile=document.createElement(t.zukunft?'div':'button');
        zeile.className='tagzeile'+(t.zukunft?' zukunft':'');
        if(!t.zukunft){zeile.type='button';zeile.dataset.tag=t.datum;
          zeile.setAttribute('aria-label',`${wochentagLang(t.datum)}, ${tagText(t.datum,h)}${t.stimmung!=null?`, Stimmung ${MONDE[t.stimmung].name}`:''}${t.aktivitaeten.length?`, ${namen(t.aktivitaeten)}`:', nichts eingetragen'}. Antippen zum Eintragen.`)}
        const wt=document.createElement('span');wt.className='wt';
        wt.innerHTML='<b></b><i></i>';wt.firstChild.textContent=wochentagKurz(t.datum);wt.lastChild.textContent=tagZahl(t.datum);
        zeile.append(wt,mondOderLeer(t.stimmung),symbole(t.aktivitaeten));
        box.append(zeile);
      }
    }else{
      if(!w.summen.length){
        const p=document.createElement('p');p.className='ruhig';p.textContent='In dieser Woche ist nichts eingetragen.';box.append(p);
      }
      for(const s of w.summen){
        const zeile=document.createElement('div');zeile.className='aktzeile';
        const name=document.createElement('span');name.className='name';name.textContent=s.name;
        const zahl=document.createElement('span');zahl.className='zahl';zahl.textContent=`${s.anzahl}×`;
        zahl.setAttribute('aria-label',`${s.anzahl} mal`);
        zeile.append(symbole([s]),name,zahl);
        box.append(zeile);
      }
    }
  }

  function zeichneLogbuch(){
    const alle=logbuch(stand), h=heute(), box=q('.eintraege');
    box.replaceChildren();
    if(!alle.length){
      const p=document.createElement('p');p.className='leer ruhig';p.textContent='Hier erscheinen deine Einträge, sobald es welche gibt.';box.append(p);
    }
    for(const e of alle.slice(0,anzahl)){
      const z=document.createElement('button');z.type='button';z.className='logzeile glas';z.dataset.tag=e.datum;
      const kopf=document.createElement('span');kopf.className='logkopf';
      const dat=document.createElement('span');dat.className='logdatum';dat.textContent=`${wochentagLang(e.datum)}, ${tagText(e.datum,h)}`;
      kopf.append(dat,mondOderLeer(e.stimmung));
      z.append(kopf);
      if(e.aktivitaeten.length)z.append(symbole(e.aktivitaeten));
      const g=kurz(e.gedanke);
      if(g){const p=document.createElement('span');p.className='loggedanke';p.textContent=g;z.append(p)}
      z.setAttribute('aria-label',`${wochentagLang(e.datum)}, ${tagText(e.datum,h)}${e.stimmung!=null?`, Stimmung ${MONDE[e.stimmung].name}`:''}${e.aktivitaeten.length?`, ${namen(e.aktivitaeten)}`:''}${g?`. ${g}`:''}. Antippen zum Ansehen und Nachtragen.`);
      box.append(z);
    }
    q('.mehr').hidden=alle.length<=anzahl;
  }

  function zeichne(){
    if(!stand)return;
    const h=heute(), aktuell=wochenStart(h), frueh=fruehesterWochenStart(stand,h);
    if(start>aktuell)start=aktuell;
    const w=woche(stand,start,h);
    q('h2').textContent=wochenTitel(h);
    q('.sub').textContent=spanneText(w.start,w.ende);
    q('[data-w="-1"]').disabled=start<=frueh;
    q('[data-w="1"]').disabled=start>=aktuell;
    q('[data-diese]').hidden=start===aktuell;
    el.querySelectorAll('[data-modus]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.modus===modus)));
    q('.woche').dataset.modus=modus;
    zeichneWoche(w,h);
    zeichneLogbuch();
  }

  async function lade(){
    const nr=++ladeNr;
    const s=await ladeStand();
    if(nr!==ladeNr)return;
    stand=s;
    const h=heute();
    /* Nach längerer Pause wieder die laufende Woche zeigen */
    if(start==null||start>h||Date.now()-verborgenSeit>10*60*1000){start=wochenStart(h);anzahl=SEITE}
    zeichne();
  }

  el.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t||t.closest('.fach'))return;
    if(t.dataset.w&&stand){start=tagPlus(start,7*+t.dataset.w);zeichne();return}
    if('diese' in t.dataset&&stand){start=wochenStart(heute());zeichne();return}
    if(t.dataset.modus){modus=t.dataset.modus;zeichne();return}
    if(t.classList.contains('mehr')){anzahl+=SEITE;zeichneLogbuch();return}
    if(t.dataset.tag){wuensche(t.dataset.tag);location.hash='#eintragen'}
  });

  return {
    el,
    zeigen(){if(!stand)q('h2').textContent='Diese Woche';sichern.auffrischen();lade()},
    verbergen(){verborgenSeit=Date.now()}
  };
}
