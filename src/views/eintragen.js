/* Ansicht 2: Eintragen.
   Datum (vorgewählt ist der logische Tag mit Tagesgrenze 4 Uhr), Stimmung als Mondphasen, Aktivitäten,
   Nicht vergessen, Gedanke. Jede Änderung wird sofort gespeichert, einen Speichern-Knopf gibt es nicht.
   "Fertig" ist nur der Weg zurück zur Landschaft, mit einem lila Schleier, der auf der Karte ausklingt.
   Kein Zähler, keine Serie, kein "noch nicht eingetragen". */
import {datumText} from '../ui/datum.js';
import {passeSpaeter} from '../ui/passeein.js';
import {VIELE} from '../growth/viele.js';
import {ladeMeta,setzeMeta,ladeStand,speichereEintrag,aendereTagesplan} from '../data/speicher.js';
import {geplant,planAn,mitGeplant,planbar,PLAN_VORAUS} from '../growth/tagesplan.js';
import {neuerEintrag,istTagesSchluessel} from '../data/modell.js';
import {logischerTag,tagPlus} from '../growth/tag.js';
import {stimmungen,stimmungsZeichen} from '../ui/mond.js';
import {nimmWunsch,nimmPlanen} from '../ui/wunsch.js';
import {symbol} from '../ui/symbole.js';
import {oeffneOnboarding} from './onboarding.js';
import {frageFuer,schrittVon} from '../growth/schreibanlaesse.js';
import {quellenVon} from '../growth/welt.js';

/* Kleine Linienzeichen für das Schreibfeld (Paket 19b) */
const STIFT='<svg class="stift" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/><path d="M13 20h7"/></svg>';
/* Paket 34: Ein leiser Keim neben der Überschrift, sobald dieser Bereich für den Tag etwas zur Welt beiträgt */
const KEIM='<span class="zaehlt" data-quelle="QUELLE" data-wort="zählt heute für deine Welt" role="img" aria-label="zählt für deine Welt" hidden><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-8"/><path d="M12 13c0-3.5-2.5-6-6.5-6 0 3.5 2.5 6 6.5 6z"/><path d="M12 11c0-3.5 2.5-6 6.5-6 0 3.5-2.5 6-6.5 6z"/></svg></span>';
const keim=q=>KEIM.replace('QUELLE',q);
const FUNKELN='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>';
const MISCHEN='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h3.5c4.5 0 6.5 10 11 10H21"/><path d="M3 17h3.5c4.5 0 6.5-10 11-10H21"/><path d="M18 4l3 3-3 3"/><path d="M18 14l3 3-3 3"/></svg>';
const alsDatum=k=>{const [j,m,t]=k.split('-').map(Number);return new Date(j,m-1,t,12)};
function tagLabel(tag,heute){
  const n=Math.round((alsDatum(heute)-alsDatum(tag))/864e5);
  if(n<0)return n===-1?'Morgen':n===-2?'Übermorgen':`In ${-n} Tagen`;   // Vorplanen, Paket 30
  return n===0?'Heute':n===1?'Gestern':n===2?'Vorgestern':`Vor ${n} Tagen`;
}
const istLeer=e=>e.stimmung==null&&!e.erledigt.length&&!e.gedanke.trim();

/* Kleine Lichtpunkte, die von einem Element aufsteigen. Reine Dekoration. */
function funken(host,n=4){
  for(let i=0;i<n;i++){
    const f=document.createElement('span');f.className='funke';f.setAttribute('aria-hidden','true');
    f.style.setProperty('--x',`${Math.round(Math.random()*100)}%`);
    f.style.setProperty('--dx',`${Math.round(Math.random()*36-18)}px`);
    f.style.setProperty('--h',`${22+Math.round(Math.random()*22)}px`);
    f.style.animationDelay=`${Math.round(Math.random()*400)}ms`;
    f.addEventListener('animationend',()=>f.remove());
    host.append(f);
  }
}

export function erstelleEintragen(){
  const el=document.createElement('section');
  el.id='eintragen';el.className='view';el.setAttribute('aria-label','Heute');
  el.innerHTML=`
    <header class="top"><h2></h2><p class="sub"></p></header>
    <div class="tagwahl">
      <button type="button" class="rund" data-tag="-1" aria-label="Einen Tag zurück">‹</button>
      <div class="mitte"><span class="tagname"></span><button type="button" class="leise klein" data-heute>Zu heute</button></div>
      <button type="button" class="rund" data-tag="1" aria-label="Einen Tag vor">›</button>
    </div>
    <div class="block stimmungsblock"><h3>Stimmung${keim('stimmung')}</h3><div class="monde" role="group" aria-label="Stimmung"></div></div>
    <div class="block leerhinweis glas" hidden><p>Deine Welt wächst vor allem durch Vorhaben. Du kannst sie jederzeit anlegen.</p><button type="button" class="leise" data-einrichten>Vorhaben einrichten</button></div>
    <div class="block" data-bereich="aktivitaet"><h3 class="aktkopf">Was du getan hast${keim('vorhaben')}</h3><div class="chips"></div><div class="dichtzeile" hidden><p class="dichtname" role="status"></p><button type="button" class="leise klein" data-namen></button></div></div>
    <div class="block" data-bereich="nicht-vergessen"><h3>Nicht vergessen</h3><div class="chips"></div></div>
    <div class="block gedanke"><h3 class="gedankekopf">Ein Gedanke für heute<span class="stiftoben" aria-hidden="true">${STIFT.replace(' class="stift"','')}</span>${keim('gedanke')}</h3>
      <div class="anlass" hidden><p aria-live="polite"></p><button type="button" class="klein-rund" data-anlass aria-label="Andere Frage">${MISCHEN}</button><button type="button" class="klein-rund" data-ohne aria-label="Ohne Frage"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></div>
      <div class="feld">${STIFT}<textarea rows="1" maxlength="2000" placeholder="Schreib hier los" aria-label="Gedanke"></textarea>
        <button type="button" class="innen" data-anlass aria-label="Gedankenanstoß: eine Frage zum Schreiben">${FUNKELN}<span>Gedankenanstoß</span></button></div></div>
    <div class="fuss"><p class="zeichen" aria-live="polite"></p><button type="button" class="primary" data-fertig>Fertig</button></div>`;

  const q=s=>el.querySelector(s);
  const monde=q('.monde'), feld=q('textarea'), zeichen=q('.zeichen');
  /* v114: Der Platzhalter läuft nicht mehr unter den Knopf Gedankenanstoß (am iPhone war der Knopf breiter als der Platz) */
  {const innen=q('.feld .innen'),miss=()=>{if(innen.offsetWidth)q('.feld').style.setProperty('--innenB',innen.offsetWidth+'px')};
   if('ResizeObserver' in window)new ResizeObserver(miss).observe(innen);else addEventListener('resize',miss)}
  let frage=null, schritt=-1;      // gewählter Schreibanlass und seine Stelle im Vorrat (Paket 19b)
  let vorIds=[], stand=null, tag=null, wunschTag=null, eintrag=null, kette=Promise.resolve(), timer=null, verborgenSeit=0, ladeNr=0;

  stimmungen().forEach((m,i)=>{
    const b=document.createElement('button');b.type='button';b.className='mondknopf';b.dataset.stimmung=i;
    b.setAttribute('aria-pressed','false');
    const wort=document.createElement('span');wort.className='wort';wort.textContent=m.name;wort.classList.toggle('lang',m.name.length>9);
    b.append(stimmungsZeichen(i),wort);monde.append(b);
  });

  /* Zeichen und Wörter kommen aus dem Stimmungs-Set (Paket 20, vorher aus der Welt). Nach jedem Laden des Stands neu setzen,
     Welt und Set können sich im Onboarding und im Rückblick ändern. */
  const beschrifteMonde=()=>{
    const s=stimmungen();
    monde.querySelectorAll('.mondknopf').forEach((b,i)=>{
      const w=b.querySelector('.wort');if(w.textContent!==s[i].name){w.textContent=s[i].name;w.classList.toggle('lang',s[i].name.length>9)}
      const alt=b.querySelector('svg');if(alt?.dataset.reihe!==s[i].reihe){const neu=stimmungsZeichen(i);neu.dataset.reihe=s[i].reihe;alt?.replaceWith(neu)}
    });
  };
  const heute=()=>logischerTag();

  /* ---------- Speichern: sofort, in fester Reihenfolge ---------- */
  /* Paket 34: welche Bereiche heute zur Welt beitragen (wie growth/welt.js zählt). Nur an Tagen bis heute. */
  function zeigeZaehlt(still=false){
    const an=eintrag&&tag<=heute()?quellenVon(eintrag):[];
    el.querySelectorAll('.zaehlt').forEach(z=>{const neu=an.includes(z.dataset.quelle);
      if(neu&&z.hidden){z.hidden=false;z.classList.remove('keimt');if(!still){void z.offsetWidth;z.classList.add('keimt');erklaereKeim(z)}}
      else if(!neu)z.hidden=true});
  }
  /* v133 (Nutzer: "Der ist da. Verstehe ihn aber nicht."): Beim Keimen und beim Antippen steht kurz daneben, was er heißt */
  function erklaereKeim(z){
    /* v137 (Foto vom iPhone): passt der Satz nicht daneben, tritt er für die drei Sekunden an die Stelle der Überschrift,
       statt sich über die Kärtchen darüber zu legen. Knöpfe in der Zeile (Gedankenanstoß beim Schreiben) zählen als belegt. */
    const kopf=z.closest('h3'),r=z.getBoundingClientRect();let rand=el.getBoundingClientRect().right-16;
    z.closest('.block')?.querySelectorAll('button').forEach(b=>{const q=b.getBoundingClientRect();if(q.width&&q.left>r.right&&q.top<r.bottom&&q.bottom>r.top)rand=Math.min(rand,q.left-8)});
    const statt=rand-r.right<parseFloat(getComputedStyle(z,'::after').width)+6;
    clearTimeout(z._uhr);clearTimeout(z._uhr2);
    z.classList.toggle('statt',statt);kopf?.classList.toggle('keimstatt',statt);
    z.classList.add('erklaert');
    z._uhr=setTimeout(()=>{z.classList.remove('erklaert');kopf?.classList.remove('keimstatt');
      z._uhr2=setTimeout(()=>z.classList.remove('statt'),700)},3200)}
  function sichere(){
    zeigeZaehlt();
    if(!eintrag||!stand)return;
    if(istLeer(eintrag)&&!stand.eintraege[eintrag.datum])return;   // nichts anlegen, solange nichts drinsteht
    const kopie={...eintrag,erledigt:[...eintrag.erledigt]};
    stand.eintraege[kopie.datum]=kopie;
    kette=kette.then(()=>speichereEintrag(kopie)).then(()=>{if(zeichen.classList.contains('fehler')){zeichen.textContent='';zeichen.classList.remove('fehler')}})
      .catch(()=>{zeichen.textContent='Das Speichern hat nicht geklappt. Versuch es gleich nochmal.';zeichen.classList.add('fehler')});
    return kette;
  }
  /* Die Frage gehört nur dann zum Eintrag, wenn auch ein Gedanke dasteht. */
  const frageAnEintrag=()=>{if(frage&&eintrag.gedanke.trim())eintrag.frage=frage;else delete eintrag.frage};
  function gedankeSichern(){
    if(timer==null)return;
    clearTimeout(timer);timer=null;
    eintrag.gedanke=feld.value;frageAnEintrag();sichere();
  }
  /* Neue Frage (oder keine): sofort speichern, wenn schon ein Gedanke dasteht */
  function setzeFrage(f){
    gedankeSichern();
    frage=f;
    const vorher=eintrag.frage;frageAnEintrag();
    if(eintrag.frage!==vorher)sichere();
    zeigeGedanke();
  }

  /* ---------- Anzeige ---------- */
  const modus=()=>planAn(stand?.tagesplan);
  /* Paket 30: An künftigen Tagen wird nur vorgemerkt. Heute mit Modus ist ein Vorhaben zweigeteilt, Kreis und Text (stufenHeute). */
  const amPlanen=()=>tag>heute();
  const stufenHeute=blk=>modus()&&tag===heute()&&blk?.dataset.bereich==='aktivitaet';
  let mitNamen=false;ladeMeta().then(m=>{if(m?.vorhabenNamen){mitNamen=true;if(stand)aktivitaetenListe()}}).catch(()=>{});
  function aktivitaetenListe(){
    const plant=amPlanen();
    vorIds=geplant(stand.tagesplan,tag);
    q('.leerhinweis').hidden=stand.aktivitaeten.some(a=>a.aktiv||eintrag.erledigt.includes(a.id));
    for(const blk of el.querySelectorAll('[data-bereich]')){
      const box=blk.querySelector('.chips');box.replaceChildren();
      const liste=stand.aktivitaeten.filter(a=>a.bereich===blk.dataset.bereich&&(a.aktiv||!plant&&eintrag.erledigt.includes(a.id)));
      blk.hidden=!liste.length||plant&&blk.dataset.bereich!=='aktivitaet';   // vornehmen nur bei den Vorhaben
      /* v158: ab VIELE Vorhaben drei Spalten, nur mit Symbol. Den Namen zeigt die Zeile darunter, sobald man eins antippt, oder "Namen zeigen" für alle. */
      if(blk.dataset.bereich==='aktivitaet'){
        const viele=liste.length>=VIELE,dicht=viele&&!mitNamen;box.classList.toggle('dicht',dicht);
        const z=blk.querySelector('.dichtzeile');z.hidden=!viele;z.querySelector('[data-namen]').textContent=mitNamen?'Nur Symbole':'Namen zeigen';
        if(mitNamen||!liste.some(a=>a.name===z.querySelector('.dichtname').textContent))z.querySelector('.dichtname').textContent='';
      }
      for(const a of liste){
        const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',a.name);b.title=a.name;b.className='chip';b.dataset.id=a.id;
        const an=plant?vorIds.includes(a.id):eintrag.erledigt.includes(a.id);
        b.setAttribute('aria-pressed',an);
        if(vorIds.includes(a.id)&&(plant||!an&&tag===heute()))b.classList.add('vor');
        const haken=document.createElement('span');haken.className='haken';haken.setAttribute('aria-hidden','true');
        const name=document.createElement('span');name.className='name passe';name.textContent=a.name;
        const sym=symbol(a.id,a.name,a.symbol);                 // klein neben dem Namen, ruhig
        b.append(haken,sym,name);box.append(b);
      }
      passeSpaeter();
    }
  }
  function zeichne(){
    if(!stand)return;
    const h=heute(), d=alsDatum(tag);
    q('h2').textContent=datumText(d);
    const plant=amPlanen();
    el.classList.toggle('planend',plant);
    q('.sub').textContent=plant?(tag===tagPlus(h,1)?'Was nimmst du dir für morgen vor?':`Was nimmst du dir für ${d.toLocaleDateString('de-DE',{weekday:'long'})} vor?`)
      :tag===h?'Was davon passt zu heute?':tag===tagPlus(h,-1)?'Was davon passt zu gestern?':'Was davon passt zu diesem Tag?';
    q('.aktkopf').firstChild.nodeValue=plant?'Was du dir vornimmst':'Was du getan hast';
    q('.tagname').textContent=tagLabel(tag,h);
    q('[data-heute]').hidden=tag===h;
    q('[data-tag="1"]').disabled=tag>=(modus()?tagPlus(h,PLAN_VORAUS):h);
    for(const s of ['.stimmungsblock','.gedanke'])q(s).hidden=plant;
    if(plant)q('.leerhinweis').hidden=true;
    monde.querySelectorAll('.mondknopf').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stimmung===eintrag.stimmung)));
    aktivitaetenListe();
    if(document.activeElement!==feld)feld.value=eintrag.gedanke;
    zeigeGedanke();zeigeZaehlt(true);
  }
  /* Gedanke: das Feld steht immer offen, die Frage auf Wunsch darüber */
  function zeigeGedanke(){
    const h=heute();
    q('.gedankekopf').firstChild.nodeValue=`Ein Gedanke für ${tag===h?'heute':tag===tagPlus(h,-1)?'gestern':'diesen Tag'}`;
    const a=q('.anlass');a.hidden=!frage;a.querySelector('p').textContent=frage||'';
    q('.innen').hidden=!!frage;                 // mit Frage verschwindet die Pille, Mischen und × stehen neben der Frage
    q('.feld').classList.toggle('mitfrage',!!frage);q('.gedanke').classList.toggle('mitfrage',!!frage);
    geschrieben();oeffne(document.activeElement===feld||!!feld.value.trim(),false);
    requestAnimationFrame(passeHoehe);
  }
  function waehleTag(neu){
    gedankeSichern();
    tag=neu;
    eintrag=stand.eintraege[tag]?{...stand.eintraege[tag],erledigt:[...stand.eintraege[tag].erledigt]}:neuerEintrag(tag);
    feld.value=eintrag.gedanke;
    frage=eintrag.frage||null;
    schritt=frage?schrittVon(tag,frage):-1;
    zeichne();
  }

  /* Vorgemerktes für den gewählten Tag ändern: sofort in der Anzeige, gespeichert in fester Reihenfolge */
  function merke(id,an){
    const h=heute(),fuer=tag;
    stand.tagesplan=mitGeplant(stand.tagesplan,fuer,id,an,h);vorIds=geplant(stand.tagesplan,fuer);
    kette=kette.then(()=>aendereTagesplan(p=>mitGeplant(p,fuer,id,an,h))).then(()=>{if(zeichen.classList.contains('fehler')){zeichen.textContent='';zeichen.classList.remove('fehler')}})
      .catch(()=>{zeichen.textContent='Das Speichern hat nicht geklappt. Versuch es gleich nochmal.';zeichen.classList.add('fehler')});
  }

  /* ---------- Bedienung ---------- */
  el.addEventListener('click',e=>{
    const k=e.target.closest('.zaehlt');if(k){erklaereKeim(k);return}
    const t=e.target.closest('button');if(!t||!stand)return;
    if(t.dataset.tag){const n=tagPlus(tag,+t.dataset.tag);if(n<=heute()||modus()&&planbar(n,heute()))waehleTag(n);return}
    if('heute' in t.dataset){waehleTag(heute());return}
    if(t.classList.contains('mondknopf')){
      const i=+t.dataset.stimmung;
      eintrag.stimmung=eintrag.stimmung===i?null:i;       // nochmal antippen wählt ab
      sichere();zeichne();
      if(eintrag.stimmung!=null){t.classList.remove('leuchtet');void t.offsetWidth;t.classList.add('leuchtet');funken(t,3)}
      return;
    }
    if('namen' in t.dataset){mitNamen=!mitNamen;aktivitaetenListe();setzeMeta({vorhabenNamen:mitNamen}).catch(f=>console.warn('Vorhaben:',f.message));return}
    if(t.closest('.chips.dicht'))q('.dichtname').textContent=t.getAttribute('aria-label');
    if(t.classList.contains('chip')&&amPlanen()){
      /* Vormerken an einem künftigen Tag: nur der Schimmer, kein Haken. Die Welt merkt davon nichts. */
      const id=t.dataset.id, an=!vorIds.includes(id);
      if(!planbar(tag,heute()))return;
      merke(id,an);
      t.classList.toggle('vor',an);t.setAttribute('aria-pressed',String(an));
      if(an)funken(t,3);
      return;
    }
    if(t.classList.contains('chip')&&stufenHeute(t.closest('[data-bereich]'))){
      /* Heute mit Modus. Seit v128 (Wunsch des Nutzers, 2026-12-17) ist die Pille zweigeteilt: der Kreis links setzt den Haken
         gleich (vornehmen lässt sich überspringen), der Text merkt vor oder nimmt den Schimmer wieder weg.
         Ist etwas abgehakt, nimmt jeder Tipp den Haken weg, Vorgemerktes schimmert dann wieder. */
      const id=t.dataset.id, getan=eintrag.erledigt.includes(id), vor=vorIds.includes(id);
      const kreis=t.querySelector('.haken').getBoundingClientRect(), aufKreis=e.clientX<=kreis.right+8;
      if(getan){eintrag.erledigt=eintrag.erledigt.filter(x=>x!==id);sichere();
        t.classList.toggle('vor',vor);t.setAttribute('aria-pressed','false')}
      else if(aufKreis){eintrag.erledigt=[...eintrag.erledigt,id];sichere();
        t.classList.remove('vor');t.setAttribute('aria-pressed','true');t.classList.remove('leuchtet');void t.offsetWidth;t.classList.add('leuchtet');funken(t,4)}
      else{merke(id,!vor);t.classList.toggle('vor',!vor);if(!vor)funken(t,3)}
      return;
    }
    if(t.classList.contains('chip')){
      const id=t.dataset.id, an=eintrag.erledigt.includes(id);
      eintrag.erledigt=an?eintrag.erledigt.filter(x=>x!==id):[...eintrag.erledigt,id];
      t.classList.toggle('vor',vorIds.includes(id)&&an&&tag===heute());   // abgehakt: leuchtet nicht mehr, wieder abgewählt: wieder vorgemerkt
      sichere();
      t.setAttribute('aria-pressed',String(!an));
      if(!an){t.classList.remove('leuchtet');void t.offsetWidth;t.classList.add('leuchtet');funken(t,4)}
      return;
    }
    if('anlass' in t.dataset){
      schritt++;
      let f=frageFuer(tag,schritt);
      if(f===frage){schritt++;f=frageFuer(tag,schritt)}  // eine gespeicherte Frage, die nicht mehr im Vorrat ist
      setzeFrage(f);zurueckInsFeld();
      return;
    }
    if('ohne' in t.dataset){setzeFrage(null);zurueckInsFeld();return}
    if('einrichten' in t.dataset){oeffneOnboarding();return}
    if('fertig' in t.dataset)fertig();
  });
  /* Das Feld wächst mit dem Text, statt ihn wegzuscrollen */
  /* Seit v128 (Nutzer am iPhone: beim Schreiben sprang das Feld weg und die Schrift lag unter der Tastatur):
     Beim Nachmessen bleibt die Seite stehen, und das Feld wird über die Tastatur geschoben. Die Tastatur verkleinert auf dem
     iPhone nur den sichtbaren Ausschnitt (visualViewport), nicht die Seite, darum bekommt die Ansicht unten so viel Luft dazu. */
  /* Seit v129 (Nutzer am iPhone, Video vom 2026-12-18): Die App schrumpft am iPhone auf den Bereich über der Tastatur, die Reiterleiste
     (mit Abstand zum Rand etwa 90 px) wanderte mit und deckte die Zeile zu. Darum beim Schreiben: Reiter weg, "Fertig" klebt nicht am
     Rand, gemessen wird die Zeile mit dem Cursor. Sichtbar ist, was in der Ansicht und über der Tastatur liegt (visualViewport).
     Nachgerückt wird nur, wenn die Zeile verdeckt wäre, dann so, dass sie im oberen Teil steht, aber nie so weit,
     dass das Feld oben herausrutscht (sonst stand am iPhone nur noch "Fertig" da). */
  /* Seit v160 (Bild vom iPhone, 2026-12-23: Überschrift unter der Statusleiste, große Lücke unter "Fertig"): keine Luft mehr auf Vorrat,
     iOS schob die Seite genau dort hinein. Unten kommt nur dazu, was die Tastatur von der Ansicht wirklich verdeckt. Schrumpft die
     App selbst, ist das nichts. Damit endet die Seite bei "Fertig" direkt über der Tastatur, egal wer schiebt. */
  const tastatur=()=>{const vv=window.visualViewport;return vv?Math.max(0,Math.round(el.getBoundingClientRect().bottom-vv.offsetTop-vv.height)):0};
  const luftOben=()=>parseFloat(getComputedStyle(el).scrollPaddingTop)||12;   // Statusleiste und ihr unscharfer Rand
  const LUFT_UNTEN=60;   // unter der Zeile mit dem Cursor: der Rand des Felds und gut 40 px bis zur Tastatur
  let spiegel=null;
  /* Seit v163 (Nutzer am iPhone, 2026-12-26: "Das Schreibfeld rutscht nicht nach"): Beim Schreiben wächst das Feld nur so weit, wie
     Überschrift, Feld und "Fertig" zusammen über die Tastatur passen. Danach steht alles still und der Text läuft im Feld, um den
     Cursor kümmert sich dort der Browser selbst. Kein Nachrücken der Seite mehr, das am iPhone nicht zuverlässig ankam.
     deckel: größte Höhe des Felds, null wenn kein sinnvoller Platz ist (quer), dann gilt die Regel mit dem Nachrücken. */
  const DECKEL_MIN=116;   // drei Zeilen
  function deckel(){
    if(document.activeElement!==feld)return null;
    const vv=window.visualViewport,v=el.getBoundingClientRect(),vt=vv?vv.offsetTop:0,vh=vv?vv.height:innerHeight,f=feld.getBoundingClientRect();
    const oben=Math.max(v.top,vt)+luftOben(),unten=Math.min(v.bottom,vt+vh)-8;
    const platz=Math.floor(unten-oben-(f.top-q('.gedankekopf').getBoundingClientRect().top)-(q('.fuss').getBoundingClientRect().bottom-f.bottom));
    return platz>=DECKEL_MIN?platz:null;
  }
  /* Höhe des ganzen Texts, im Spiegel gemessen. Das Feld selbst bleibt dabei unberührt, sonst spränge der Text darin. */
  function textHoehe(){cursorZeile();spiegel.textContent=feld.value+'\u200b';return spiegel.offsetHeight}
  /* Nach einer neuen Höhe: die Zeile mit dem Cursor im Feld zeigen */
  function cursorImFeld(){
    const z=cursorZeile(),m=spiegel.querySelector('span').offsetTop,lh=z.unten-z.oben;
    if(m+lh+8>feld.scrollTop+feld.clientHeight)feld.scrollTop=m+lh+20-feld.clientHeight;
    else if(m<feld.scrollTop+4)feld.scrollTop=Math.max(0,m-20);
  }
  let gedeckelt=false;
  /* Gibt true zurück, wenn der Text mehr Platz braucht, als da ist: dann steht das Feld auf fester Höhe, die Überschrift oben. */
  function deckle(){
    if(document.activeElement===feld){el.style.setProperty('--tastatur',tastatur()+'px');schreibmodus(true)}
    const d=deckel(),voll=d!==null&&textHoehe()>d;
    if(!voll){if(gedeckelt){gedeckelt=false;feld.classList.remove('gedeckelt');feld.scrollTop=0}return false}
    if(!gedeckelt||Math.abs(parseFloat(feld.style.height)-d)>1){gedeckelt=true;feld.classList.add('gedeckelt');feld.style.height=d+'px'}
    cursorImFeld();
    const z=q('.gedankekopf').getBoundingClientRect().top-Math.max(el.getBoundingClientRect().top,window.visualViewport?.offsetTop??0)-luftOben();
    if(Math.abs(z)>1)el.scrollTop+=z;
    return true;
  }
  function cursorZeile(){
    /* Spiegel mit derselben Schrift und Breite: Text bis zum Cursor, dahinter ein Marker */
    const cs=getComputedStyle(feld);
    if(!spiegel){spiegel=document.createElement('div');spiegel.setAttribute('aria-hidden','true');document.body.append(spiegel)}
    for(const k of ['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','lineHeight','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','boxSizing','textIndent','wordSpacing','tabSize'])spiegel.style[k]=cs[k];
    Object.assign(spiegel.style,{position:'absolute',visibility:'hidden',top:'0',left:'-9999px',whiteSpace:'pre-wrap',overflowWrap:'break-word',width:feld.getBoundingClientRect().width+'px',borderStyle:'solid'});
    spiegel.textContent=feld.value.slice(0,feld.selectionEnd??feld.value.length);
    const m=document.createElement('span');m.textContent='\u200b';spiegel.append(m);
    const r=feld.getBoundingClientRect(), lh=parseFloat(cs.lineHeight)||22;
    const o=Math.min(r.top+m.offsetTop-feld.scrollTop,r.bottom-lh);   // nie unter dem Feld
    /* Überschrift und eine Frage über dem Feld zählen mit, sie sollen beim Nachrücken stehen bleiben (v131, v160) */
    return {oben:o,unten:o+lh,feldOben:q('.gedankekopf').getBoundingClientRect().top};
  }
  function schreibmodus(an){el.classList.toggle('schreibt',an);document.body.classList.toggle('schreibt',an)}
  function sichtbarHalten(){
    const vv=window.visualViewport;if(document.activeElement!==feld)return;
    el.style.setProperty('--tastatur',tastatur()+'px');
    schreibmodus(true);
    const v=el.getBoundingClientRect(),vt=vv?vv.offsetTop:0,vh=vv?vv.height:innerHeight;
    const oben=Math.max(v.top,vt)+luftOben(),unten=Math.min(v.bottom,vt+vh)-LUFT_UNTEN,z=cursorZeile();
    if(unten-oben<60)return;   // kein sinnvoller Platz, dann lieber nichts tun
    if(z.unten>unten){
      const ziel=oben+(unten-oben)*.35;
      el.scrollTop+=Math.max(z.unten-unten,Math.min(z.oben-ziel,z.feldOben-oben));
    }else if(z.oben<oben)el.scrollTop-=oben-z.oben;
  }
  /* Der Browser schiebt die Seite nach dem Tippen selbst, um den Cursor zu zeigen (in Chromium gemessen, am iPhone vermutlich
     an die Vorschlagsleiste). Darum gilt die Lage von vor dem Tastendruck, und die eigene Regel kommt ein Bild später. */
  let vorher=null;
  feld.addEventListener('beforeinput',()=>{if(vorher===null)vorher=el.scrollTop});
  const passeHoehe=()=>{
    if(deckle()){vorher=null;return}
    const st=vorher??el.scrollTop;
    feld.style.height='auto';feld.style.height=feld.scrollHeight+'px';el.scrollTop=st;sichtbarHalten();
    requestAnimationFrame(()=>{el.scrollTop=st;sichtbarHalten();vorher=null});
  };
  const neuMessen=()=>requestAnimationFrame(()=>{if(document.activeElement!==feld)return;if(gedeckelt||deckle())passeHoehe();else{sichtbarHalten();halteFeld()}});
  window.visualViewport?.addEventListener('resize',neuMessen);
  window.addEventListener('resize',neuMessen);   // schrumpft die App erst nach der Tastatur, zählt der neue Stand
  /* v132 (Video vom iPhone, 2026-12-19): Ab der fünften Zeile lief die Seite in die Luft unter dem Feld davon, bis nur noch
     ein halbes "Fertig" oben stand. Vermutlich schob iOS selbst zum Cursor, zusätzlich zur eigenen Regel. Darum eine Sperre,
     egal wer schiebt: Beim Schreiben rutschen Frage und Feld oben nicht heraus, solange die Zeile mit dem Cursor dabei sichtbar bleibt. */
  function halteFeld(){
    if(document.activeElement!==feld)return;
    const vv=window.visualViewport,v=el.getBoundingClientRect(),vt=vv?vv.offsetTop:0,vh=vv?vv.height:innerHeight;
    const oben=Math.max(v.top,vt)+luftOben(),unten=Math.min(v.bottom,vt+vh)-LUFT_UNTEN;
    if(unten-oben<60)return;
    const z=cursorZeile(),d=Math.min(oben-z.feldOben,unten-z.unten);
    if(d>2)el.scrollTop-=d;
  }
  let halteBild=0;
  const halteBald=()=>{if(!halteBild)halteBild=requestAnimationFrame(()=>{halteBild=0;halteFeld()})};
  el.addEventListener('scroll',halteBald,{passive:true});
  window.visualViewport?.addEventListener('scroll',halteBald);
  feld.addEventListener('focus',()=>setTimeout(neuMessen,350));
  /* v133 (Nutzer, 2026-12-19): Wer beim Schreiben eine andere Frage holt (Mischen, ×, Gedankenanstoß), bleibt im Feld, die Tastatur
     bleibt offen. Der Knopf nimmt den Fokus nicht (pointerdown ohne Standard), und zur Sicherheit kommt der Cursor danach zurück. */
  let bleibImFeld=false;
  el.addEventListener('pointerdown',e=>{
    bleibImFeld=document.activeElement===feld&&!!e.target.closest('[data-anlass],[data-ohne]');
    if(bleibImFeld)e.preventDefault();
  });
  const zurueckInsFeld=()=>{if(bleibImFeld&&document.activeElement!==feld)feld.focus({preventScroll:true});bleibImFeld=false};
  /* Seit v126 (Wunsch des Nutzers): Wer ohne Frage losschreibt, braucht den Knopf nur noch als Zeichen, das Feld wird breiter */
  function geschrieben(){q('.feld').classList.toggle('geschrieben',!frage&&!!feld.value.trim())}
  /* v131 (Wunsch des Nutzers): Beim Schreiben wandert der Stift aus dem Feld neben die Überschrift, der Knopf Gedankenanstoß
     rechts in die Überschriftzeile, der Text bekommt die ganze Breite und etwas mehr Zeilenabstand. Mit Frage blendet der Stift
     nur aus. Offen ist das Feld, solange man darin schreibt oder Text drinsteht. Die Bewegung läuft von der alten Stelle zur
     neuen (FLIP): erst kippt der Stift wie beim Ansetzen, dann gleitet er hoch. */
  let istOffen=false,bewegtUhr=null;
  function oeffne(an,sanft){
    const block=q('.gedanke');if(an===istOffen)return;istOffen=an;
    const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;sanft=sanft&&!ruhig&&!!block.offsetParent;
    const unten=q('.feld>.stift'),oben=q('.stiftoben'),von=an?unten:oben,r0=von.getBoundingClientRect(),sichtbar=r0.width>0;
    if(sanft)block.classList.add('bewegt');
    block.classList.toggle('offen',an);
    if(sanft&&sichtbar){
      const ziel=an?oben:unten,r1=ziel.getBoundingClientRect();
      if(r1.width>0&&ziel.animate){
        const dx=r0.left-r1.left,dy=r0.top-r1.top,da=`translate(${dx}px,${dy}px)`;
        ziel.animate(an?[{transform:da},{transform:da+' rotate(-24deg)',offset:.22},{transform:'translate(0,-5px) rotate(8deg)',offset:.82},{transform:'none'}]
                       :[{transform:da,opacity:.4},{transform:'none',opacity:1}],{duration:an?680:420,easing:'cubic-bezier(.35,.6,.3,1)'});
      }else if(an&&unten.animate)unten.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translate(-4px,-6px) rotate(-24deg)'}],{duration:340,easing:'ease-out'});
    }
    clearTimeout(bewegtUhr);
    bewegtUhr=setTimeout(()=>{block.classList.remove('bewegt');passeHoehe()},sanft?480:0);
  }
  feld.addEventListener('focus',()=>oeffne(true,true));
  feld.addEventListener('transitionend',e=>{if(e.propertyName.startsWith('padding'))passeHoehe()});   // Höhe erst messen, wenn der Text fertig gerückt ist
  feld.addEventListener('input',()=>{geschrieben();passeHoehe();clearTimeout(timer);timer=setTimeout(gedankeSichern,900)});
  /* Die Luft unten erst kurz nach dem Verlassen wegnehmen: sonst rutscht die Seite unter dem Finger, und ein Tipp auf ein Vorhaben
     landet daneben (v129). Bleibt man darunter, rückt die Seite danach nur so weit, wie sie muss. */
  let luftUhr=null;
  feld.addEventListener('focus',()=>clearTimeout(luftUhr));
  feld.addEventListener('blur',()=>{gedankeSichern();clearTimeout(luftUhr);luftUhr=setTimeout(()=>{if(document.activeElement!==feld){el.style.removeProperty('--tastatur');schreibmodus(false);oeffne(!!feld.value.trim(),true);if(gedeckelt)passeHoehe()}},600)});

  /* Fertig: alles ist schon gespeichert. Kurzes Lichtzeichen, dann zurück zur Landschaft. */
  async function fertig(){
    gedankeSichern();
    try{await kette}catch{}
    if(zeichen.classList.contains('fehler'))return;      // Fehler stehen lassen, nicht wegblenden
    const lauf=document.createElement('div');lauf.className='lichtschleier';
    for(let i=0;i<10;i++){
      const f=document.createElement('span');f.className='funke gross';f.setAttribute('aria-hidden','true');
      f.style.setProperty('--x',`${10+Math.round(Math.random()*80)}%`);
      f.style.setProperty('--dx',`${Math.round(Math.random()*50-25)}px`);
      f.style.setProperty('--h',`${120+Math.round(Math.random()*220)}px`);
      f.style.animationDelay=`${Math.round(Math.random()*500)}ms`;
      lauf.append(f);
    }
    const rahmen=el.parentElement||el;
    rahmen.append(lauf);
    const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let weg=false;
    /* Der Schleier bleibt stehen, wenn die Karte erscheint, und löst sich erst dort auf. */
    const los=()=>{
      if(weg)return;weg=true;tag=null;location.hash='#ort';
      if(ruhig){lauf.remove();return}
      lauf.classList.add('geht');
      lauf.addEventListener('animationend',e=>{if(e.target===lauf)lauf.remove()});
      setTimeout(()=>lauf.remove(),1900);
    };
    setTimeout(los,ruhig?250:800);
  }

  async function lade(){
    const nr=++ladeNr;
    try{await kette}catch{}
    const s=await ladeStand();
    if(nr!==ladeNr)return;
    stand=s;beschrifteMonde();
    /* Was vorgemerkt ist, steht seit Paket 30 im Tagesplan: "Ja" beim Tagesvorschlag, "Ja, mach ich" bei Erinnerungen
       und mit dem Modus Vorhaben des Tages alles, was man sich vornimmt. aktivitaetenListe liest es für den gewählten Tag. */
    /* Nach längerer Pause wieder auf heute stellen, sonst bleibt der gewählte Tag stehen */
    const grenze=modus()?tagPlus(heute(),PLAN_VORAUS):heute();
    if(wunschTag&&wunschTag<=heute()){tag=wunschTag}
    else if(tag==null||tag>grenze||Date.now()-verborgenSeit>10*60*1000)tag=heute();
    wunschTag=null;
    waehleTag(tag);
  }

  return {
    el,
    /* Ein Tag, den der Rückblick vorgemerkt hat (src/ui/wunsch.js) */
    zeigen(){const w=nimmWunsch();if(istTagesSchluessel(w))wunschTag=w;if(nimmPlanen())wunschTag=heute();if(!stand)q('h2').textContent=datumText();lade()},
    verbergen(){gedankeSichern();verborgenSeit=Date.now()},
    /* nur für Tests */
    _tag:()=>tag
  };
}
