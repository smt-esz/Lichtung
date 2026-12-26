/* Ansicht 3: Rückblick.
   Die Woche (Montag bis Sonntag) als Raster: Spalten sind die Tage, Zeilen die Aktivitäten, ein leuchtender Punkt heißt
   "an dem Tag getan". Ganz oben die Mondphase des Tages. Ein Tag antippen klappt darunter sein Fenster auf:
   Stimmung, Aktivitäten, und der Gedanke, den man dort ergänzen oder ändern kann (wird sofort gespeichert).
   Aktivitäten ändern geht über Eintragen. Darunter das Logbuch. Kein Balken, keine Serie, kein Ziel:
   eine leere Woche ist einfach eine Woche mit blassen Punkten. "Sichern" liegt als eingeklapptes Fach ganz unten. */
import {VIELE} from '../growth/viele.js';
import {passeSpaeter} from '../ui/passeein.js';
import {istWerkstatt} from '../data/testhaken.js';
import {erstelleSichern} from '../ui/sichern.js';
import {erstelleWeltfach} from '../ui/weltfach.js';
import {erstelleStimmungswahl,setName} from '../ui/stimmungswahl.js';
import {aktivesSet} from '../stimmung.js';
import {weltVon} from '../growth/welt.js';
import {erstelleAktivitaetenListe} from '../ui/aktivitaetenliste.js';
import {ladeStand,speichereEintrag,speichereStimmungsSet,aendereTagesplan,ladeMeta,setzeMeta} from '../data/speicher.js';
import {MERKER_STILL} from '../growth/vorschlag.js';
import {planAn,mitModus} from '../growth/tagesplan.js';
import {neuerEintrag} from '../data/modell.js';
import {logischerTag,tagPlus} from '../growth/tag.js';
import {wochenStart,woche,fruehesterWochenStart} from '../growth/rueckblick.js';
import {gedankenBlasen,monatsRaster,fruehesterMonat,monatPlus,monatVon,sucheText,erinnerungsKarte} from '../growth/rueckschau.js';
import {stimmungen,stimmungsZeichen} from '../ui/mond.js';
import {wuensche,nimmSichern} from '../ui/wunsch.js';
import {symbol} from '../ui/symbole.js';
import {zahlAus} from '../growth/zufall.js';
import {spanneText,wochentagKurz,wochentagLang,tagZahl,tagText,tagKnapp} from '../ui/datum.js';

const MONATSNAMEN=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const alsDatum=k=>{const [j,m,t]=k.split('-').map(Number);return new Date(j,m-1,t,12)};

function mondOderLeer(stimmung){
  if(stimmung==null){const s=document.createElement('span');s.className='mondleer';s.setAttribute('aria-hidden','true');return s}
  const m=stimmungsZeichen(stimmung);m.setAttribute('role','img');m.removeAttribute('aria-hidden');
  m.setAttribute('aria-label',`Stimmung ${stimmungen()[stimmung].name}`);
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

const HINWEIS='Tipp auf einen Tag, um ihn zu öffnen.';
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
    <p class="rasterhinweis" role="status">${HINWEIS}</p>
    <div class="tagfenster glas" hidden></div>
    <section class="rueckschau" aria-label="Rückschau"><h3>Rückschau</h3>
      <button type="button" class="erinnerung glas" hidden></button>
      <div class="blasenkopf"><span>Aus den letzten Wochen</span><button type="button" class="leise klein" data-mischen>Neu mischen</button></div>
      <div class="blasen"></div>
      <div class="mosaik glas" role="group" aria-label="Monat im Überblick">
        <div class="mkopf"><button type="button" class="rund" data-monat="-1" aria-label="Ein Monat zurück">‹</button><span class="mname"></span><button type="button" class="rund" data-monat="1" aria-label="Ein Monat vor">›</button></div>
        <div class="mraster"></div>
      </div>
      <label class="suchfeld"><span class="vh">Gedanken durchsuchen</span><input type="search" class="suche" placeholder="In deinen Gedanken suchen" autocomplete="off" enterkeyhint="search"></label>
      <div class="suchtreffer" aria-live="polite"></div>
    </section>
    <section class="faecher" aria-label="Einstellungen"><h3>Einstellungen</h3><div class="fachgruppe">
    <details class="fach fach-ziele"><summary><span class="fachname">Vorhaben</span><span class="fachhinweis">Ändern, ausblenden, Symbole, einspielen</span></summary></details>
    <details class="fach fach-welt"><summary><span class="fachname">Welt</span><span class="fachhinweis"></span></summary></details>
    <details class="fach fach-stimmung"><summary><span class="fachname">Stimmung</span><span class="fachhinweis"></span></summary></details>
    <details class="fach fach-sichern"><summary><span class="fachname">Sichern</span><span class="fachhinweis"></span></summary></details>
    </div></section>`;
  const q=s=>el.querySelector(s);

  let stand=null, start=null, gewaehlt=null, salz=0, monat=null, suchwort='', verborgenSeit=0, ladeNr=0, kette=Promise.resolve(), timer=null, feld=null;
  const heute=()=>logischerTag();

  /* Testknöpfe nur für automatische Tests, in der App nicht erreichbar */
  const werkstatt=istWerkstatt();
  /* Nach Beispieldaten, Einspielen oder Löschen muss die Woche neu gelesen werden, sonst bleibt sie veraltet stehen */
  const aktListe=erstelleAktivitaetenListe({beiAenderung:()=>{gewaehlt=null;lade()}});
  const nachAenderung=()=>{gewaehlt=null;lade();aktListe.auffrischen();sichern.auffrischen();weltfach.auffrischen();stimmungAuffrischen().catch(()=>{})};
  const sichern=erstelleSichern({werkstatt,beiHinweis:t=>{q('.fach-sichern .fachhinweis').textContent=t},beiAenderung:nachAenderung});
  const zieleEin=erstelleSichern({modus:'ziele',beiAenderung:nachAenderung});
  /* Paket 30: Vorhaben des Tages, ein Schalter. Aus ist alles so ruhig wie vorher, das Vorgemerkte bleibt dabei erhalten. */
  const schalter=document.createElement('div');schalter.className='planschalter';
  schalter.innerHTML=`<div class="plantext"><span class="planname" id="planname">Vorhaben des Tages</span><p>In Heute merkt ein Tipp auf den Namen ein Vorhaben vor, es schimmert. Der Kreis davor hakt es ab. Mit dem Pfeil planst du bis zu einer Woche voraus.</p></div>
    <button type="button" class="schalter" role="switch" aria-checked="false" aria-labelledby="planname"><span aria-hidden="true"></span></button>`;
  const schalterKnopf=schalter.querySelector('.schalter');
  const zeigeSchalter=s=>schalterKnopf.setAttribute('aria-checked',String(planAn(s?.tagesplan)));
  schalterKnopf.addEventListener('click',async()=>{
    const an=schalterKnopf.getAttribute('aria-checked')!=='true';
    schalterKnopf.setAttribute('aria-checked',String(an));
    try{await aendereTagesplan(p=>mitModus(p,an))}
    catch(f){console.warn('Vorhaben des Tages:',f.message);schalterKnopf.setAttribute('aria-checked',String(!an))}
  });
  /* Seit v136 (Erinnerungen ruhiger): ein Schalter stellt alle Fragen auf der Karte ab. Gilt für dieses Gerät (Meta). */
  const fragen=document.createElement('div');fragen.className='fragenschalter';
  fragen.innerHTML=`<div class="plantext"><span class="planname" id="fragenname">Fragen auf der Karte</span><p>Erinnerungen, ein Vorschlag oder morgens die Frage nach dem Vorhaben, einmal im Monat der Hinweis aufs Sichern. Höchstens eine Frage am Tag.</p></div>
    <button type="button" class="schalter" role="switch" aria-checked="true" aria-labelledby="fragenname"><span aria-hidden="true"></span></button>`;
  const fragenKnopf=fragen.querySelector('.schalter');
  const zeigeFragen=m=>fragenKnopf.setAttribute('aria-checked',String(!m?.[MERKER_STILL]));
  fragenKnopf.addEventListener('click',async()=>{
    const an=fragenKnopf.getAttribute('aria-checked')!=='true';
    fragenKnopf.setAttribute('aria-checked',String(an));
    try{await setzeMeta({[MERKER_STILL]:!an})}
    catch(f){console.warn('Fragen auf der Karte:',f.message);fragenKnopf.setAttribute('aria-checked',String(!an))}
  });
  q('.fach-ziele').append(schalter,fragen,aktListe.el,zieleEin.el);
  q('.fach-sichern').append(sichern.el);
  const weltfach=erstelleWeltfach({beiHinweis:t=>{q('.fach-welt .fachhinweis').textContent=t},beiAenderung:()=>{gewaehlt=null;lade();sichern.auffrischen();stimmungAuffrischen().catch(()=>{})}});
  q('.fach-welt').append(weltfach.el);
  /* Fach "Stimmung" (Paket 20): Zeichen und Wörter mischen. Ein Tipp speichert sofort, Raster und Mosaik zeichnen neu. */
  const stimmungsfach=erstelleStimmungswahl({beiWahl:async set=>{
    try{await speichereStimmungsSet(set)}catch(f){console.warn('Stimmung:',f.message);return}
    q('.fach-stimmung .fachhinweis').textContent=setName(set);lade();
  }});
  q('.fach-stimmung').append(stimmungsfach.el);
  const stimmungAuffrischen=async()=>{
    const s=await ladeStand();
    stimmungsfach.setze(weltVon(s),s.stimmungsSet??null);
    q('.fach-stimmung .fachhinweis').textContent=setName(aktivesSet(weltVon(s)));
  };
  stimmungAuffrischen().catch(()=>{});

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
    /* v158: ab VIELE Zeilen nur das Symbol. Ein Tipp darauf schreibt den Namen unter das Raster. */
    const dicht=w.zeilen.length>=VIELE;box.classList.toggle('dicht',dicht);
    for(const z of w.zeilen){
      const n=el_(dicht?'button':'span','name');n.append(symbolMitName(z));
      if(dicht){n.type='button';n.dataset.name=z.name;n.setAttribute('aria-label',z.name)}else n.append(el_('span','text passe',z.name));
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
    if(!text.trim())delete e.frage;                         // die Frage gehört nur zu einem Gedanken (Paket 19b)
    stand.eintraege[tag]=e;
    const zeichen=q('.tagfenster .zeichen');
    kette=kette.then(()=>speichereEintrag({...e,erledigt:[...e.erledigt]}))
      .then(()=>{if(zeichen){zeichen.textContent='';zeichen.classList.remove('fehler')}})
      .catch(()=>{if(zeichen){zeichen.textContent='Das Speichern hat nicht geklappt. Versuch es gleich nochmal.';zeichen.classList.add('fehler')}});
    zeichneRueckschau();                                   // der Gedanke steht auch in der Rückschau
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
    if(t.stimmung!=null)box.append(el_('p','tfstimmung',stimmungen()[t.stimmung].name));
    if(t.aktivitaeten.length){
      const liste=el_('ul','tfliste');
      for(const a of t.aktivitaeten){const li=document.createElement('li');li.append(symbolMitName(a),el_('span',null,a.name));liste.append(li)}
      box.append(liste);
    }
    if(e?.frage&&e.gedanke.trim())box.append(el_('p','tffrage',e.frage));
    feld=document.createElement('textarea');feld.rows=3;feld.maxLength=2000;feld.dataset.tag=gewaehlt;
    feld.setAttribute('aria-label','Gedanke zu diesem Tag');
    feld.value=e?e.gedanke:'';
    feld.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(sichereGedanke,900)});
    feld.addEventListener('blur',sichereGedanke);
    box.append(feld,el_('p','zeichen'));
    const fuss=el_('div','tffuss');
    const b=el_('button','leise','Tag öffnen');b.type='button';b.dataset.oeffne=gewaehlt;
    fuss.append(b);box.append(fuss);
  }

  /* ---------- Rückschau: Erinnerung, Gedankenblasen, Monatsmosaik, Suche ---------- */
  const datumKurz=(k,h)=>`${wochentagLang(k)}, ${tagText(k,h)}`;
  function zeichneRueckschau(){
    const h=heute();
    /* Vor einem Monat (nur wenn es dort einen Gedanken gibt) */
    const ek=erinnerungsKarte(stand,h),kEl=q('.erinnerung');
    kEl.hidden=!ek;
    if(ek){
      kEl.dataset.log=ek.datum;kEl.replaceChildren(el_('span','ekopf',ek.label),el_('span','edatum',tagKnapp(ek.datum)),...(ek.frage?[el_('span','efrage',ek.frage)]:[]),el_('span','etext',ek.text));
      kEl.setAttribute('aria-label',`${ek.label}, ${datumKurz(ek.datum,h)}. ${ek.text}. Antippen zum Öffnen.`);
    }
    /* Gedankenblasen */
    const box=q('.blasen'),bl=gedankenBlasen(stand,h,{salz});
    box.replaceChildren();
    q('.blasenkopf').hidden=!bl.length;
    if(!bl.length)box.append(el_('p','leer ruhig','Hier erscheinen deine Gedanken, sobald du welche aufgeschrieben hast.'));
    bl.forEach((b,i)=>{
      const z=el_('button','blase glas');z.type='button';z.dataset.log=b.datum;
      z.style.setProperty('--rot',((zahlAus('rot|'+b.datum)-.5)*3).toFixed(2)+'deg');
      z.style.setProperty('--verz',(zahlAus('verz|'+b.datum)*-6).toFixed(2)+'s');
      z.append(el_('span','bdatum',tagKnapp(b.datum)),...(b.frage?[el_('span','bfrage',b.frage)]:[]),el_('span','btext',b.text));
      z.setAttribute('aria-label',`${datumKurz(b.datum,h)}. ${b.text}. Antippen zum Öffnen.`);
      box.append(z);
    });
    zeichneMosaik(h);
    zeichneSuche(h);
  }
  function zeichneMosaik(h){
    if(!monat)monat=monatVon(h);
    const frueh=fruehesterMonat(stand,h),jetzt=monatVon(h);
    const nr=m=>m.j*12+m.m;
    if(nr(monat)>nr(jetzt))monat=jetzt;
    q('.mname').textContent=`${MONATSNAMEN[monat.m-1]} ${monat.j}`;
    q('[data-monat="-1"]').disabled=nr(monat)<=nr(frueh);
    q('[data-monat="1"]').disabled=nr(monat)>=nr(jetzt);
    const gitter=q('.mraster');gitter.replaceChildren();
    for(const t of ['Mo','Di','Mi','Do','Fr','Sa','So'])gitter.append(el_('span','mwt',t));
    for(const woche_ of monatsRaster(stand,monat.j,monat.m,h))for(const z of woche_){
      if(!z){gitter.append(el_('span','mleer'));continue}
      const c=z.zukunft?el_('span','mzelle zukunft'):el_('button','mzelle');
      if(!z.zukunft){c.type='button';c.dataset.log=z.datum}
      if(z.heute)c.classList.add('heute');
      if(z.stimmung!=null){const m=stimmungsZeichen(z.stimmung);m.classList.add('mmond');c.append(m)}
      else c.append(el_('span','mpunkt'+(z.eintrag?' an':'')));
      c.append(el_('span','mzahl',String(z.tag)));
      if(z.gedanke)c.append(el_('span','mgedanke'));
      if(!z.zukunft)c.setAttribute('aria-label',`${datumKurz(z.datum,h)}${z.stimmung!=null?`, Stimmung ${stimmungen()[z.stimmung].name}`:''}${z.gedanke?', mit Gedanke':''}`);
      else c.setAttribute('aria-hidden','true');
      gitter.append(c);
    }
  }
  function zeichneSuche(h){
    const box=q('.suchtreffer');box.replaceChildren();
    if(suchwort.trim().length<2)return;
    const {treffer,mehr}=sucheText(stand,suchwort);
    if(!treffer.length){box.append(el_('p','leer ruhig','Dazu habe ich nichts gefunden.'));return}
    for(const t of treffer){
      const b=el_('button','treffer glas');b.type='button';b.dataset.log=t.datum;
      b.append(el_('span','bdatum',datumKurz(t.datum,h)));
      if(t.text)b.append(el_('span','btext',t.text));
      if(t.aktivitaeten.length)b.append(el_('span','btext',t.aktivitaeten.join(', ')));
      box.append(b);
    }
    if(mehr)box.append(el_('p','leer ruhig',`Und ${mehr} weitere. Such genauer, dann werden es weniger.`));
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
    {const h=q('.rasterhinweis');h.textContent=HINWEIS;h.classList.remove('name');h.hidden=!!gewaehlt}
    zeichneTagesfenster(h);
    zeichneRueckschau();
  }

  async function lade(){
    const nr=++ladeNr;
    sichereGedanke();
    try{await kette}catch{}
    const s=await ladeStand();
    if(nr!==ladeNr)return;
    stand=s;zeigeSchalter(s);ladeMeta().then(zeigeFragen,()=>{});
    const h=heute();
    /* Nach längerer Pause wieder die laufende Woche zeigen */
    if(start==null||start>h||Date.now()-verborgenSeit>10*60*1000){start=wochenStart(h);monat=null;gewaehlt=null}
    zeichne();
  }

  el.querySelector('.suche').addEventListener('input',e=>{suchwort=e.target.value;if(stand)zeichneSuche(heute())});
  el.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t||t.closest('.fach')||!stand)return;
    if(t.dataset.w){sichereGedanke();start=tagPlus(start,7*+t.dataset.w);gewaehlt=null;zeichne();return}
    if('diese' in t.dataset){sichereGedanke();start=wochenStart(heute());gewaehlt=null;zeichne();return}
    if(t.dataset.name){const h=q('.rasterhinweis');h.textContent=t.dataset.name;h.classList.add('name');h.hidden=false;return}
    if(t.dataset.monat){monat=monatPlus(monat,+t.dataset.monat);zeichneMosaik(heute());return}
    if('mischen' in t.dataset){salz++;zeichneRueckschau();return}
    if(t.dataset.oeffne){sichereGedanke();wuensche(t.dataset.oeffne);location.hash='#eintragen';return}
    if(t.dataset.log){                                     // Rückschau: zur Woche dieses Tages springen und ihn öffnen
      sichereGedanke();gewaehlt=t.dataset.log;start=wochenStart(gewaehlt);zeichne();el.scrollTo({top:0,behavior:'smooth'});return;
    }
    if(t.dataset.tag){gewaehlt=gewaehlt===t.dataset.tag?null:t.dataset.tag;zeichne()}
  });

  return {
    el,
    zeigen(){if(!stand)q('h2').textContent='Diese Woche';sichern.auffrischen();aktListe.auffrischen();
      const fertig=lade();
      /* Paket 38: vom Hinweis auf der Karte direkt ins Fach Sichern, sobald die Seite ihre Höhe hat */
      if(nimmSichern()){const f=q('.fach-sichern');f.open=true;fertig.then(()=>requestAnimationFrame(()=>{f.scrollIntoView({block:'start'});f.querySelector('summary').focus({preventScroll:true})}))}
    },
    verbergen(){sichereGedanke();verborgenSeit=Date.now()}
  };
}
