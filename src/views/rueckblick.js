/* Ansicht 3: Rückblick.
   Die Woche (Montag bis Sonntag) als Raster: Spalten sind die Tage, Zeilen die Aktivitäten, ein leuchtender Punkt heißt
   "an dem Tag getan". Ganz oben die Mondphase des Tages. Ein Tag antippen klappt darunter sein Fenster auf:
   Stimmung, Aktivitäten, und der Gedanke, den man dort ergänzen oder ändern kann (wird sofort gespeichert).
   Aktivitäten ändern geht über Eintragen. Darunter das Logbuch. Kein Balken, keine Serie, kein Ziel:
   eine leere Woche ist einfach eine Woche mit blassen Punkten. "Sichern" liegt als eingeklapptes Fach ganz unten. */
import {passeSpaeter} from '../ui/passeein.js';
import {istWerkstatt} from '../data/testhaken.js';
import {erstelleSichern} from '../ui/sichern.js';
import {erstelleAktivitaetenListe} from '../ui/aktivitaetenliste.js';
import {ladeStand,speichereEintrag} from '../data/speicher.js';
import {neuerEintrag} from '../data/modell.js';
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
function symbolMitName(a){
  const s=symbol(a.id,a.name,a.symbol);s.removeAttribute('aria-hidden');s.setAttribute('role','img');s.setAttribute('aria-label',a.name);
  const t=document.createElementNS('http://www.w3.org/2000/svg','title');t.textContent=a.name;s.prepend(t);
  return s;
}
function symbole(liste){
  const box=document.createElement('span');box.className='symbole';
  for(const a of liste)box.append(symbolMitName(a));
  return box;
}
const namen=liste=>liste.map(a=>a.name).join(', ');
const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};

export function erstelleRueckblick(){
  const el=document.createElement('section');
  el.id='rueckblick';el.className='view';el.setAttribute('aria-label','Rückblick');
  el.innerHTML=`<header class="top"><h2></h2><p class="sub"></p></header>
    <div class="tagwahl">
      <button type="button" class="rund" data-w="-1" aria-label="Eine Woche zurück">‹</button>
      <div class="mitte"><button type="button" class="leise klein" data-diese>Zu dieser Woche</button></div>
      <button type="button" class="rund" data-w="1" aria-label="Eine Woche vor">›</button>
    </div>
    <div class="raster glas" role="group" aria-label="Woche im Überblick"></div>
    <p class="rasterhinweis">Tipp auf einen Tag, um ihn zu öffnen.</p>
    <div class="tagfenster glas" hidden></div>
    <section class="logbuch" aria-label="Logbuch"><h3>Logbuch</h3><div class="eintraege"></div><button type="button" class="leise mehr" hidden>Ältere zeigen</button></section>
    <details class="fach fach-ziele"><summary><span class="fachname">Ziele</span><span class="fachhinweis">Ändern, ausblenden, Symbole, einspielen</span></summary></details>
    <details class="fach fach-sichern"><summary><span class="fachname">Sichern</span><span class="fachhinweis"></span></summary></details>`;
  const q=s=>el.querySelector(s);

  let stand=null, start=null, gewaehlt=null, anzahl=SEITE, verborgenSeit=0, ladeNr=0, kette=Promise.resolve(), timer=null, feld=null;
  const heute=()=>logischerTag();

  /* Testknöpfe nur für automatische Tests, in der App nicht erreichbar */
  const werkstatt=istWerkstatt();
  /* Nach Beispieldaten, Einspielen oder Löschen muss die Woche neu gelesen werden, sonst bleibt sie veraltet stehen */
  const aktListe=erstelleAktivitaetenListe({beiAenderung:()=>{gewaehlt=null;lade()}});
  const nachAenderung=()=>{gewaehlt=null;lade();aktListe.auffrischen();sichern.auffrischen()};
  const sichern=erstelleSichern({werkstatt,beiHinweis:t=>{q('.fach-sichern .fachhinweis').textContent=t},beiAenderung:nachAenderung});
  const zieleEin=erstelleSichern({modus:'ziele',beiAenderung:nachAenderung});
  q('.fach-ziele').append(aktListe.el,zieleEin.el);
  q('.fach-sichern').append(sichern.el);

  function wochenTitel(h){
    const n=Math.round((alsDatum(wochenStart(h))-alsDatum(start))/(7*864e5));
    return n===0?'Diese Woche':n===1?'Letzte Woche':`Woche vom ${tagText(start,h)}`;
  }

  /* ---------- Raster ---------- */
  function zeichneRaster(w,h){
    const box=q('.raster');box.replaceChildren();
    const zelle=(t,inhalt,klasse,beschriftung)=>{
      const b=document.createElement(t.zukunft?'div':'button');
      b.className='zelle'+(klasse?' '+klasse:'')+(t.zukunft?' zukunft':'')+(t.datum===gewaehlt?' gewaehlt':'');
      if(!t.zukunft){b.type='button';b.dataset.tag=t.datum;if(beschriftung)b.setAttribute('aria-label',beschriftung)}
      else b.setAttribute('aria-hidden','true');
      b.append(inhalt);return b;
    };
    /* Kopfzeile: Wochentag und Zahl, der heutige Tag mit Ring */
    box.append(el_('span','platz'));
    for(const t of w.tage){
      const k=el_('span','kopf');k.append(el_('b',null,wochentagKurz(t.datum)),el_('i',null,tagZahl(t.datum)));
      box.append(zelle(t,k,'kopfzelle'+(t.datum===h?' heute':''),`${wochentagLang(t.datum)}, ${tagText(t.datum,h)}`));
    }
    box.append(el_('span','platz'));
    /* Mondzeile */
    box.append(el_('span','name stimmungsname','Stimmung'));
    for(const t of w.tage)box.append(zelle(t,mondOderLeer(t.stimmung),'mondzelle'));
    box.append(el_('span','summe'));
    /* eine Zeile je Aktivität */
    for(const z of w.zeilen){
      const n=el_('span','name');n.append(symbolMitName(z),el_('span','text passe',z.name));
      box.append(n);
      w.tage.forEach((t,i)=>{
        const p=el_('i','punkt'+(z.tage[i]?' an':''));
        box.append(zelle(t,p,'punktzelle',`${z.name}, ${wochentagLang(t.datum)}: ${z.tage[i]?'ja':'nicht eingetragen'}`));
      });
      /* Mit Wochenzahl: "2 von 3", ruhig, ohne Farbe und ohne Wertung. Darüber hinaus und ohne Wochenzahl steht "4×". */
      const mitZiel=z.proWoche!=null&&z.anzahl>0&&z.anzahl<=z.proWoche;
      const sm=el_('span','summe'+(mitZiel?' ziel':''),!z.anzahl?'':mitZiel?`${z.anzahl} von ${z.proWoche}`:`${z.anzahl}×`);
      if(z.anzahl)sm.setAttribute('aria-label',mitZiel?`${z.anzahl} von ${z.proWoche} mal`:`${z.anzahl} mal`);
      box.append(sm);
    }
    passeSpaeter();
  }

  /* ---------- Tagesfenster ---------- */
  function sichereGedanke(){
    if(timer==null||!feld)return;
    clearTimeout(timer);timer=null;
    const tag=feld.dataset.tag, text=feld.value;
    const alt=stand.eintraege[tag];
    if(!alt&&!text.trim())return;                         // nichts anlegen, solange nichts drinsteht
    if(alt&&alt.gedanke===text)return;
    const e=alt?{...alt,erledigt:[...alt.erledigt]}:neuerEintrag(tag);
    e.gedanke=text;
    stand.eintraege[tag]=e;
    const zeichen=q('.tagfenster .zeichen');
    kette=kette.then(()=>speichereEintrag({...e,erledigt:[...e.erledigt]}))
      .then(()=>{if(zeichen){zeichen.textContent='';zeichen.classList.remove('fehler')}})
      .catch(()=>{if(zeichen){zeichen.textContent='Das Speichern hat nicht geklappt. Versuch es gleich nochmal.';zeichen.classList.add('fehler')}});
    zeichneLogbuch();                                      // der Gedanke steht auch im Logbuch
    return kette;
  }

  function zeichneTagesfenster(h){
    sichereGedanke();
    const box=q('.tagfenster');
    if(!gewaehlt||gewaehlt>h){box.hidden=true;box.replaceChildren();feld=null;return}
    const w=woche(stand,wochenStart(gewaehlt),h), t=w.tage.find(x=>x.datum===gewaehlt);
    const e=stand.eintraege[gewaehlt];
    box.replaceChildren();box.hidden=false;
    const kopf=el_('div','tfkopf');
    kopf.append(el_('span','tfdatum',`${wochentagLang(gewaehlt)}, ${tagText(gewaehlt,h)}`),mondOderLeer(t.stimmung));
    box.append(kopf);
    if(t.stimmung!=null)box.append(el_('p','tfstimmung',MONDE[t.stimmung].name));
    if(t.aktivitaeten.length){
      const liste=el_('ul','tfliste');
      for(const a of t.aktivitaeten){const li=document.createElement('li');li.append(symbolMitName(a),el_('span',null,a.name));liste.append(li)}
      box.append(liste);
    }
    feld=document.createElement('textarea');feld.rows=3;feld.maxLength=2000;feld.dataset.tag=gewaehlt;
    feld.placeholder='Wenn dir noch etwas dazu einfällt';feld.setAttribute('aria-label','Gedanke zu diesem Tag');
    feld.value=e?e.gedanke:'';
    feld.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(sichereGedanke,900)});
    feld.addEventListener('blur',sichereGedanke);
    box.append(feld,el_('p','zeichen'));
    const fuss=el_('div','tffuss');
    const b=el_('button','leise','In Eintragen öffnen');b.type='button';b.dataset.oeffne=gewaehlt;
    fuss.append(b);box.append(fuss);
  }

  /* ---------- Logbuch ---------- */
  function zeichneLogbuch(){
    const alle=logbuch(stand), h=heute(), box=q('.eintraege');
    box.replaceChildren();
    if(!alle.length){
      const p=document.createElement('p');p.className='leer ruhig';p.textContent='Hier erscheinen deine Einträge, sobald es welche gibt.';box.append(p);
    }
    for(const e of alle.slice(0,anzahl)){
      const z=document.createElement('button');z.type='button';z.className='logzeile glas';z.dataset.log=e.datum;
      const kopf=document.createElement('span');kopf.className='logkopf';
      const dat=document.createElement('span');dat.className='logdatum';dat.textContent=`${wochentagLang(e.datum)}, ${tagText(e.datum,h)}`;
      kopf.append(dat,mondOderLeer(e.stimmung));
      z.append(kopf);
      if(e.aktivitaeten.length)z.append(symbole(e.aktivitaeten));
      const g=kurz(e.gedanke);
      if(g){const p=document.createElement('span');p.className='loggedanke';p.textContent=g;z.append(p)}
      z.setAttribute('aria-label',`${wochentagLang(e.datum)}, ${tagText(e.datum,h)}${e.stimmung!=null?`, Stimmung ${MONDE[e.stimmung].name}`:''}${e.aktivitaeten.length?`, ${namen(e.aktivitaeten)}`:''}${g?`. ${g}`:''}. Antippen zum Öffnen.`);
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
    zeichneRaster(w,h);
    q('.rasterhinweis').hidden=!!gewaehlt;
    zeichneTagesfenster(h);
    zeichneLogbuch();
  }

  async function lade(){
    const nr=++ladeNr;
    sichereGedanke();
    try{await kette}catch{}
    const s=await ladeStand();
    if(nr!==ladeNr)return;
    stand=s;
    const h=heute();
    /* Nach längerer Pause wieder die laufende Woche zeigen */
    if(start==null||start>h||Date.now()-verborgenSeit>10*60*1000){start=wochenStart(h);anzahl=SEITE;gewaehlt=null}
    zeichne();
  }

  el.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t||t.closest('.fach')||!stand)return;
    if(t.dataset.w){sichereGedanke();start=tagPlus(start,7*+t.dataset.w);gewaehlt=null;zeichne();return}
    if('diese' in t.dataset){sichereGedanke();start=wochenStart(heute());gewaehlt=null;zeichne();return}
    if(t.classList.contains('mehr')){anzahl+=SEITE;zeichneLogbuch();return}
    if(t.dataset.oeffne){sichereGedanke();wuensche(t.dataset.oeffne);location.hash='#eintragen';return}
    if(t.dataset.log){                                     // Logbuch: zur Woche dieses Tages springen und ihn öffnen
      sichereGedanke();gewaehlt=t.dataset.log;start=wochenStart(gewaehlt);zeichne();el.scrollTo({top:0,behavior:'smooth'});return;
    }
    if(t.dataset.tag){gewaehlt=gewaehlt===t.dataset.tag?null:t.dataset.tag;zeichne()}
  });

  return {
    el,
    zeigen(){if(!stand)q('h2').textContent='Diese Woche';sichern.auffrischen();aktListe.auffrischen();lade()},
    verbergen(){sichereGedanke();verborgenSeit=Date.now()}
  };
}
