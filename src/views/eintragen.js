/* Ansicht 2: Eintragen.
   Datum (vorgewählt ist der logische Tag mit Tagesgrenze 4 Uhr), Stimmung als Mondphasen, Aktivitäten,
   Nicht vergessen, Gedanke. Jede Änderung wird sofort gespeichert, einen Speichern-Knopf gibt es nicht.
   "Fertig" ist nur der Weg zurück zur Landschaft, mit einem kleinen Lichtzeichen.
   Kein Zähler, keine Serie, kein "noch nicht eingetragen". */
import {datumText} from '../ui/datum.js';
import {ladeStand,speichereEintrag} from '../data/speicher.js';
import {neuerEintrag} from '../data/modell.js';
import {logischerTag,tagPlus} from '../growth/tag.js';
import {berechneWelt} from '../growth/welt.js';

const MONDE=[
  {name:'Neumond',f:0},{name:'Sichel',f:.25},{name:'Halbmond',f:.5},{name:'Fast voll',f:.75},{name:'Vollmond',f:1}
];
const NS='http://www.w3.org/2000/svg';

/* Mondphase als kleines SVG: dunkle Scheibe mit Rand, der helle Teil liegt rechts.
   Die Grenzlinie ist eine halbe Ellipse (Breite 0 beim Halbmond). */
function mondSvg(f){
  const s=document.createElementNS(NS,'svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.classList.add('mond');
  const scheibe=document.createElementNS(NS,'circle');
  scheibe.setAttribute('cx',12);scheibe.setAttribute('cy',12);scheibe.setAttribute('r',10);scheibe.setAttribute('class','scheibe');
  s.append(scheibe);
  if(f>0){
    const hell=document.createElementNS(NS,'path');hell.setAttribute('class','hell');
    if(f>=1)hell.setAttribute('d','M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20z');
    else{
      const rx=10*Math.abs(1-2*f), sweep=f<.5?0:1;
      hell.setAttribute('d',`M12 2A10 10 0 0 1 12 22A${rx} 10 0 0 ${sweep} 12 2z`);
    }
    s.append(hell);
  }
  return s;
}

const alsDatum=k=>{const [j,m,t]=k.split('-').map(Number);return new Date(j,m-1,t,12)};
function tagLabel(tag,heute){
  const n=Math.round((alsDatum(heute)-alsDatum(tag))/864e5);
  return n===0?'Heute':n===1?'Gestern':n===2?'Vorgestern':`Vor ${n} Tagen`;
}
const istLeer=e=>e.stimmung==null&&!e.erledigt.length&&!e.gedanke.trim();

/* Kleine Lichtpunkte, die von einem Element aufsteigen. Reine Dekoration. */
function funken(host,n=6){
  for(let i=0;i<n;i++){
    const f=document.createElement('span');f.className='funke';f.setAttribute('aria-hidden','true');
    f.style.setProperty('--x',`${Math.round(Math.random()*100)}%`);
    f.style.setProperty('--dx',`${Math.round(Math.random()*36-18)}px`);
    f.style.setProperty('--h',`${34+Math.round(Math.random()*34)}px`);
    f.style.animationDelay=`${Math.round(Math.random()*220)}ms`;
    f.addEventListener('animationend',()=>f.remove());
    host.append(f);
  }
}

export function erstelleEintragen(){
  const el=document.createElement('section');
  el.id='eintragen';el.className='view';el.setAttribute('aria-label','Eintragen');
  el.innerHTML=`
    <header class="top"><h2></h2><p class="sub"></p></header>
    <div class="tagwahl">
      <button type="button" class="rund" data-tag="-1" aria-label="Einen Tag zurück">‹</button>
      <div class="mitte"><span class="tagname"></span><button type="button" class="leise klein" data-heute>Zu heute</button></div>
      <button type="button" class="rund" data-tag="1" aria-label="Einen Tag vor">›</button>
    </div>
    <div class="block"><h3>Stimmung</h3><div class="monde" role="group" aria-label="Stimmung"></div></div>
    <div class="block" data-bereich="aktivitaet"><h3>Was du getan hast</h3><div class="chips"></div></div>
    <div class="block" data-bereich="nicht-vergessen"><h3>Nicht vergessen</h3><div class="chips"></div></div>
    <div class="block"><h3>Gedanke</h3><textarea rows="2" maxlength="2000" placeholder="Wenn du magst" aria-label="Gedanke"></textarea></div>
    <p class="zeichen" aria-live="polite"></p>
    <div class="fuss"><button type="button" class="primary" data-fertig>Fertig</button></div>`;

  const q=s=>el.querySelector(s);
  const monde=q('.monde'), feld=q('textarea'), zeichen=q('.zeichen');
  let stand=null, tag=null, eintrag=null, kette=Promise.resolve(), timer=null, verborgenSeit=0, ladeNr=0;

  MONDE.forEach((m,i)=>{
    const b=document.createElement('button');b.type='button';b.className='mondknopf';b.dataset.stimmung=i;
    b.setAttribute('aria-label',m.name);b.setAttribute('aria-pressed','false');
    b.append(mondSvg(m.f));monde.append(b);
  });

  const heute=()=>logischerTag();

  /* ---------- Speichern: sofort, in fester Reihenfolge ---------- */
  function sichere(){
    if(!eintrag||!stand)return;
    if(istLeer(eintrag)&&!stand.eintraege[eintrag.datum])return;   // nichts anlegen, solange nichts drinsteht
    const kopie={...eintrag,erledigt:[...eintrag.erledigt]};
    stand.eintraege[kopie.datum]=kopie;
    kette=kette.then(()=>speichereEintrag(kopie)).then(()=>{if(zeichen.classList.contains('fehler')){zeichen.textContent='';zeichen.classList.remove('fehler')}})
      .catch(()=>{zeichen.textContent='Das Speichern hat nicht geklappt. Versuch es gleich nochmal.';zeichen.classList.add('fehler')});
    return kette;
  }
  function gedankeSichern(){
    if(timer==null)return;
    clearTimeout(timer);timer=null;
    eintrag.gedanke=feld.value;sichere();
  }

  /* ---------- Anzeige ---------- */
  function satz(){
    if(!eintrag||!eintrag.erledigt.length){zeichen.textContent='';return}
    if(tag===heute()){
      const w=berechneWelt(stand,tag);
      zeichen.textContent=w.inArbeit.length?'Heute wird gebaut. Morgen siehst du, was entstanden ist.':'';
    }else zeichen.textContent='Das ist eingebaut. Die Lichtung wächst mit.';
  }
  function aktivitaetenListe(){
    for(const blk of el.querySelectorAll('[data-bereich]')){
      const box=blk.querySelector('.chips');box.replaceChildren();
      const liste=stand.aktivitaeten.filter(a=>a.bereich===blk.dataset.bereich&&(a.aktiv||eintrag.erledigt.includes(a.id)));
      blk.hidden=!liste.length;
      for(const a of liste){
        const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.id=a.id;
        const an=eintrag.erledigt.includes(a.id);
        b.setAttribute('aria-pressed',an);
        const haken=document.createElement('span');haken.className='haken';haken.setAttribute('aria-hidden','true');
        const name=document.createElement('span');name.className='name';name.textContent=a.name;
        b.append(haken,name);box.append(b);
      }
    }
  }
  function zeichne(){
    if(!stand)return;
    const h=heute(), d=alsDatum(tag);
    q('h2').textContent=datumText(d);
    q('.sub').textContent=tag===h?'Was davon passt zu heute?':tag===tagPlus(h,-1)?'Was davon passt zu gestern?':'Was davon passt zu diesem Tag?';
    q('.tagname').textContent=tagLabel(tag,h);
    q('[data-heute]').hidden=tag===h;
    q('[data-tag="1"]').disabled=tag>=h;
    monde.querySelectorAll('.mondknopf').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stimmung===eintrag.stimmung)));
    aktivitaetenListe();
    if(document.activeElement!==feld)feld.value=eintrag.gedanke;
    satz();
  }
  function waehleTag(neu){
    gedankeSichern();
    tag=neu;
    eintrag=stand.eintraege[tag]?{...stand.eintraege[tag],erledigt:[...stand.eintraege[tag].erledigt]}:neuerEintrag(tag);
    feld.value=eintrag.gedanke;
    zeichne();
  }

  /* ---------- Bedienung ---------- */
  el.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t||!stand)return;
    if(t.dataset.tag){const n=tagPlus(tag,+t.dataset.tag);if(n<=heute())waehleTag(n);return}
    if('heute' in t.dataset){waehleTag(heute());return}
    if(t.classList.contains('mondknopf')){
      const i=+t.dataset.stimmung;
      eintrag.stimmung=eintrag.stimmung===i?null:i;       // nochmal antippen wählt ab
      sichere();zeichne();
      if(eintrag.stimmung!=null){t.classList.remove('leuchtet');void t.offsetWidth;t.classList.add('leuchtet');funken(t,4)}
      return;
    }
    if(t.classList.contains('chip')){
      const id=t.dataset.id, an=eintrag.erledigt.includes(id);
      eintrag.erledigt=an?eintrag.erledigt.filter(x=>x!==id):[...eintrag.erledigt,id];
      sichere();
      t.setAttribute('aria-pressed',String(!an));
      satz();
      if(!an){t.classList.remove('leuchtet');void t.offsetWidth;t.classList.add('leuchtet');funken(t,6)}
      return;
    }
    if('fertig' in t.dataset)fertig();
  });
  feld.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(gedankeSichern,900)});
  feld.addEventListener('blur',gedankeSichern);

  /* Fertig: alles ist schon gespeichert. Kurzes Lichtzeichen, dann zurück zur Landschaft. */
  async function fertig(){
    gedankeSichern();
    try{await kette}catch{}
    if(zeichen.classList.contains('fehler'))return;      // Fehler stehen lassen, nicht wegblenden
    const lauf=document.createElement('div');lauf.className='angekommen';
    lauf.innerHTML='<p>Angekommen.</p>';
    const n=18;
    for(let i=0;i<n;i++){
      const f=document.createElement('span');f.className='funke gross';f.setAttribute('aria-hidden','true');
      f.style.setProperty('--x',`${8+Math.round(Math.random()*84)}%`);
      f.style.setProperty('--dx',`${Math.round(Math.random()*60-30)}px`);
      f.style.setProperty('--h',`${90+Math.round(Math.random()*160)}px`);
      f.style.animationDelay=`${Math.round(Math.random()*500)}ms`;
      lauf.append(f);
    }
    (el.parentElement||el).append(lauf);
    let weg=false;
    const los=()=>{if(weg)return;weg=true;lauf.remove();tag=null;location.hash='#ort'};
    lauf.addEventListener('click',los);
    setTimeout(los,matchMedia('(prefers-reduced-motion: reduce)').matches?250:1500);
  }

  async function lade(){
    const nr=++ladeNr;
    try{await kette}catch{}
    const s=await ladeStand();
    if(nr!==ladeNr)return;
    stand=s;
    /* Nach längerer Pause wieder auf heute stellen, sonst bleibt der gewählte Tag stehen */
    if(tag==null||tag>heute()||Date.now()-verborgenSeit>10*60*1000)tag=heute();
    waehleTag(tag);
  }

  return {
    el,
    zeigen(){document.querySelector('.angekommen')?.remove();if(!stand)q('h2').textContent=datumText();lade()},
    verbergen(){gedankeSichern();verborgenSeit=Date.now()},
    /* nur für Tests */
    _tag:()=>tag
  };
}
