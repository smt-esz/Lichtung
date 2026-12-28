/* Onboarding, Teil Ziele (Paket 7c). Eine Schicht über der App, Schritt für Schritt, ohne Fortschrittsbalken.
   Die Schritte stehen in der Liste SCHRITTE. Seit Paket 22 kommt "Deine Welt" gleich nach der Begrüßung, dann Stimmung und Vorhaben
   (nur wenn es mehr als eine Welt zur Wahl gibt und noch nichts gewachsen ist).
   Ziele einrichten auf drei Wegen: von Hand, Text einfügen, Prompt für die eigene KI. */
import {ladeStand,ladeMeta,setzeMeta,speichereAktivitaeten,speichereWachstum} from '../data/speicher.js';
import {wachstumFuerWelt,weltVon} from '../growth/welt.js';
import {waehlbareWelten,merkeWelt} from '../welten.js';
import {erstelleKacheln,oeffneWeltfenster,PLANET} from '../ui/weltwahl.js';
import {erstelleStimmungswahl} from '../ui/stimmungswahl.js';
import {speichereStimmungsSet} from '../data/speicher.js';
import {istWerkstatt} from '../data/testhaken.js';
import {wendeZieleAn} from '../data/ziele.js';
import {idAusName} from '../data/modell.js';
import {brauchtOnboarding,brauchtMerker,hatEintraege} from '../data/erststart.js';
import {namensFehler} from '../data/ziele.js';
import {symbol,KEIN_SYMBOL} from '../ui/symbole.js';
import {waehleSymbol} from '../ui/symbolwahl.js';
import {erstelleZieleingabe} from '../ui/zieleingabe.js';
import {spieleSicherungEin} from '../ui/einspielen.js';
import {waehleDatei} from '../data/teilen.js';
import {TEILE,erstelleSzene,PLANET_D} from '../ui/geschichte.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};
const EREIGNIS='lichtung-ziele';
const ruhig=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Jedes Wort in ein eigenes span, damit sich ein Satz Wort für Wort aufbauen kann (der Text bleibt für Vorleser derselbe) */
/* Schrift aus Pixeln (Wunsch des Nutzers nach v98): jeder Buchstabe setzt sich aus kleinen Pixelquadraten zusammen, unten links
   zuerst, und gleitet dabei von schräg unten links an seinen Platz. Am Ende steht die normale Schrift da. Die Buchstaben kommen
   in Leserichtung, Zeile für Zeile. Beim Gehen zerfällt jeder Buchstabe wieder in Pixel und sackt nach unten.
   Technik: eine Maske pro Buchstabe, ein Streifen aus PIXEL_BILDER+1 Bildern (erstes leer, letztes voll), durch den die Animation
   in Stufen schiebt (CSS obPixel). Die Wörter bleiben beisammen (.obwort), damit nur zwischen Wörtern umbrochen wird. */
const stein=b=>{const s=document.createElement('span');s.className='obstein';s.textContent=b;return s};
function inWoerter(wurzel){
  for(const knoten of wurzel.querySelectorAll('h2,p')){
    const woerter=knoten.textContent.split(' ');knoten.textContent='';
    woerter.forEach((w,k)=>{const wort=document.createElement('span');wort.className='obwort';for(const b of w)wort.append(stein(b));
      knoten.append(wort);if(k<woerter.length-1)knoten.append(' ')});
  }
}
const PIXEL_BILDER=10;
const maskenCache=new Map();
function pixelMaske(spalten,zeilen,zelle){
  const k=`${spalten}x${zeilen}x${zelle}`;if(maskenCache.has(k))return maskenCache.get(k);
  const dpr=Math.min(3,Math.ceil(devicePixelRatio||1)),N=PIXEL_BILDER,bw=spalten*zelle;
  const cv=document.createElement('canvas');cv.width=(N+1)*bw*dpr;cv.height=zeilen*zelle*dpr;const c=cv.getContext('2d');c.fillStyle='#000';
  for(let y=0;y<zeilen;y++)for(let x=0;x<spalten;x++){
    /* wann dieses Pixel kommt: unten links zuerst, oben rechts zuletzt, etwas Zufall dazu */
    const r=Math.sin((x+1)*12.9898+(y+1)*78.233+spalten)*43758.5453,zufall=r-Math.floor(r);
    const v=((x+.5)/spalten*.45+(1-(y+.5)/zeilen)*.55)*.7+zufall*.3;
    const ab=1+Math.min(N-1,Math.floor(v*N));
    for(let f=ab;f<=N;f++)c.fillRect((f*bw+x*zelle)*dpr,y*zelle*dpr,zelle*dpr,zelle*dpr);
  }
  const url=`url(${cv.toDataURL()})`;maskenCache.set(k,url);return url;
}
/* Jeder Buchstabe bekommt seine Maske und seinen Einsatz in Leserichtung. schritt: Abstand zwischen zwei Buchstaben (ms). */
function ordneSteine(wurzel,schritt=null){
  const steine=[...wurzel.querySelectorAll('.obstein')];
  const s=schritt??Math.min(32,1400/Math.max(1,steine.length));
  const zs=Math.min(28,1200/Math.max(1,steine.length));        // beim Zerfall im Zoom: höchstens 1,2 s vom ersten bis zum letzten Buchstaben
  steine.forEach((st,i)=>{
    st.style.setProperty('--d',`${Math.round(i*s)}ms`);st.style.setProperty('--z',`${Math.round(i*Math.min(12,s))}ms`);st.style.setProperty('--zz',`${Math.round(i*zs)}ms`);
    if(ruhig())return;
    const r=st.getBoundingClientRect(),gr=parseFloat(getComputedStyle(st).fontSize)||17;
    const zelle=Math.max(2,Math.round(gr/5.5)),spalten=Math.max(1,Math.ceil(r.width/zelle)),zeilen=Math.max(1,Math.ceil(r.height/zelle));
    const bild=pixelMaske(spalten,zeilen,zelle),groesse=`${(PIXEL_BILDER+1)*spalten*zelle}px ${zeilen*zelle}px`;
    st.style.setProperty('--mw',`${spalten*zelle}px`);
    st.style.maskImage=st.style.webkitMaskImage=bild;st.style.maskSize=st.style.webkitMaskSize=groesse;
  });
}

/* Nur für Tests: Wer den Merker im Browser setzt, sieht das Onboarding beim Start nicht (die Tests starten mit leerem Speicher). */
const ohneOnboarding=()=>{try{return localStorage.getItem('lichtung-ohne-onboarding')==='1'}catch{return false}};

/* Beim Start: Merker nachtragen, wenn schon Einträge da sind, sonst bei einem ersten Start das Onboarding zeigen */
export async function pruefeErststart(){
  const [stand,meta]=await Promise.all([ladeStand(),ladeMeta()]);
  if(brauchtMerker(stand,meta)){await setzeMeta({onboardingFertig:true});return false}
  if(brauchtOnboarding(stand,meta)&&!ohneOnboarding()){oeffneOnboarding({pflicht:true});return true}
  return false;
}

/* pflicht (Paket 31): beim ersten Start. Story, Welt und Stimmung lassen sich nicht überspringen, nur die Vorhaben dürfen warten.
   Wer das Onboarding später aus der App öffnet, kommt mit "Später" jederzeit wieder hinaus. */
export function oeffneOnboarding({wurzel=document.getElementById('app')||document.body,pflicht=false}={}){
  if(wurzel.querySelector(':scope>.onboarding'))return;
  const z={ziele:[],weg:'hand',schritt:0,teil:0,welt:null,gespeicherteWelt:null,set:null};
  const el=el_('section','onboarding');
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Einrichtung');
  el.innerHTML=`<div class="obinhalt"></div>
    <div class="obfuss"><button type="button" class="leise" data-zurueck>Zurück</button><button type="button" class="leise" data-spaeter>Später</button><button type="button" class="primary klein" data-weiter>Weiter</button></div>`;
  const inhalt=el.querySelector('.obinhalt');
  const knopf={zurueck:el.querySelector('[data-zurueck]'),spaeter:el.querySelector('[data-spaeter]'),weiter:el.querySelector('[data-weiter]')};
  const hintergrund=[...wurzel.children].filter(c=>c!==el);

  /* ---------- Ziele-Liste (gemeinsam für alle drei Wege) ---------- */
  function fuegeHinzu(ziel){
    const k=ziel.name.toLowerCase();
    const i=z.ziele.findIndex(x=>x.name.toLowerCase()===k);
    if(i>=0)z.ziele[i]=ziel;else z.ziele.push(ziel);
  }

  /* ---------- Weltwahl (Paket 11a, seit Paket 16 als Kacheln) ----------
     Vier Kacheln in den Farben ihrer Welt. Antippen öffnet die große Karte als Fenster, "Diese Welt" wählt sie
     und färbt die Einrichtung um. Gespeichert wird beim Weiter (und bei "Später"). */
  const welten=waehlbareWelten(istWerkstatt());
  async function speichereWelt(){
    if(z.welt==null||z.welt===z.gespeicherteWelt)return;
    const stand=await ladeStand();
    if(hatEintraege(stand))return;                                   // eine gewachsene Welt wechselt nicht
    await speichereWachstum(wachstumFuerWelt(stand.wachstum,z.welt),stand.wachstum);
    z.gespeicherteWelt=z.welt;
  }

  /* ---------- Stimmung (Paket 20) ----------
     Vorgeschlagen ist das Set der gewählten Welt. Wer nichts mischt, bekommt es. Gespeichert wird beim Weiter. */
  async function speichereSet(){if(z.set)await speichereStimmungsSet(z.set)}

  /* ---------- Schritte ---------- */
  /* Reihenfolge seit Paket 22: Einführung, Welt, Stimmung, Vorhaben, Fertig */
  const SCHRITTE=[
    /* Paket 22: Die Begrüßung als Story. Weiter und Zurück blättern zuerst durch die Absätze, jeder mit eigener Szene. */
    {id:'willkommen',weiter:'Weiter',
      teile:()=>TEILE.filter(x=>!x.welt||(welten.length>1&&z.weltWaehlbar)),
      vor(){if(z.teil<this.teile().length-1){z.teil++;return true}return false},
      zurueck(){if(z.teil>0){z.teil--;return true}return false},
      kannZurueck(){return z.teil>0},
      /* Einmal aufbauen: ein fester Rahmen für die Szenen, alle Sätze liegen übereinander (die Höhe richtet sich nach dem längsten, nichts springt) */
      zeige(){
        const liste=this.teile();z.teil=Math.min(z.teil,liste.length-1);
        const kasten=el_('div','obstory');
        const buehne=el_('div','obbuehne');
        buehne.addEventListener('click',()=>{if(!el.classList.contains('obruhe'))knopf.weiter.click()});   // aufs Bild tippen blättert weiter, wie bei einer Story
        const texte=el_('div','obtexte');
        for(const teil of liste){
          const a=el_('div','obteil');a.dataset.teil=teil.id;a.setAttribute('aria-hidden','true');
          if(teil.titel)a.append(el_('h2',null,teil.titel));
          a.append(el_('p','obtext obsatz',teil.text));
          inWoerter(a);texte.append(a);
        }
        buehne.addEventListener('lichtung-name',()=>this.zeigeName());
        buehne.addEventListener('lichtung-satzweg',()=>this.satzWeg());
        kasten.append(buehne,texte);inhalt.append(kasten);
        /* Beim ersten Start führt kein "Später" mehr vorbei: wer eine Sicherung hat, spielt sie gleich auf dem ersten Bild ein */
        if(pflicht&&z.weltWaehlbar){
          const sich=el_('div','obfrueh'),sk=el_('button','textknopf','Sicherung einspielen'),meld=el_('p','obmeldung');
          sk.type='button';sk.dataset.obSicherungFrueh='';meld.setAttribute('aria-live','polite');
          sk.addEventListener('click',()=>waehleSicherung(meld));
          sich.append(sk,meld);kasten.append(sich);
        }
        this.wechsle(true);
      },
      /* Mitten im Zoom zerfällt der letzte Satz (Wunsch des Nutzers nach v100), damit die Fläche frei ist, wenn der Planet steht */
      satzWeg(){
        const still=ruhig();
        for(const a of inhalt.querySelectorAll('.obtexte .obteil.da:not(.obname)')){a.classList.remove('da');a.setAttribute('aria-hidden','true');
          if(!still){a.classList.add('geht','zerfall');setTimeout(()=>a.classList.remove('geht','zerfall'),2600)}}
      },
      /* Am Ende des Zooms baut sich der Name der App auf */
      zeigeName(){
        const texte=inhalt.querySelector('.obtexte');if(!texte||texte.querySelector('.obname'))return;
        const still=ruhig();
        this.satzWeg();
        const name=el_('div','obteil obname');const h=el_('h2');
        const wort=el_('span','obwort');for(const b of 'Lichtung')wort.append(stein(b));h.append(wort);
        h.setAttribute('aria-label','Lichtung');
        name.append(h);name.style.setProperty('--v',still?'0s':'1s');texte.append(name);
        ordneSteine(name,150);
        /* Die Knöpfe kommen eine Sekunde, nachdem der Name steht (1 s Wartezeit, 8 Buchstaben, 1,1 s Aufbau, 1 s Ruhe) */
        clearTimeout(this.ruheZeit);this.ruheZeit=setTimeout(()=>el.classList.remove('obruhe'),still?0:1000+7*150+1100+1000);
        void name.offsetWidth;name.classList.add('da');
      },
      /* Weiterblättern: die neue Szene blendet über die alte, der alte Satz geht Wort für Wort, der neue baut sich auf */
      wechsle(erst=false){
        const liste=this.teile(),teil=liste[z.teil];
        el.dataset.teil=teil.id;
        const frueh=inhalt.querySelector('.obfrueh');if(frueh)frueh.style.visibility=z.teil>0?'hidden':'';   // bleibt an seinem Platz, sonst springt das Bild
        const buehne=inhalt.querySelector('.obbuehne'),still=ruhig();
        for(const a of inhalt.querySelectorAll('.obteil')){
          const neu=a.dataset.teil===teil.id,war=a.classList.contains('da');
          a.classList.remove('geht','zerfall');
          if(neu){a.classList.remove('da');ordneSteine(a);void a.offsetWidth;a.style.setProperty('--v',erst?'.3s':'.9s');a.classList.add('da');a.removeAttribute('aria-hidden')}
          else{a.classList.remove('da');a.setAttribute('aria-hidden','true');
            if(war&&!still){a.classList.add('geht');setTimeout(()=>a.classList.remove('geht'),1600)}}
        }
        inhalt.querySelector('.obname')?.remove();
        /* Im letzten Absatz vor der Weltwahl gehen die Knöpfe, solange Zoom und Name laufen (Wunsch des Nutzers nach v102) */
        const planet=teil.id===liste.at(-1).id&&welten.length>1&&!!z.weltWaehlbar;
        clearTimeout(this.ruheZeit);el.classList.toggle('obruhe',planet&&!still);
        const alte=[...buehne.children];
        const szene=erstelleSzene(teil.id,{planet}).el;
        if(!erst&&!still){szene.classList.add('neu');setTimeout(()=>alte.forEach(x=>x.remove()),1500)}
        else alte.forEach(x=>x.remove());
        buehne.append(szene);
        if(szene.dataset.name)this.zeigeName();                       // bei reduzierter Bewegung steht der Name gleich da
      }},
    {id:'welt',weiter:'Weiter',nurWenn:()=>welten.length>1&&z.weltWaehlbar,vorWeiter:speichereWelt,zeige(){
      /* Seit 2026-12-10: Die Story zoomt aus der Lichtung einen Planeten, der hier an seinen Platz fliegt. Der Text baut sich aus Steinen auf. */
      const kopf=el_('div','obteil da');kopf.style.setProperty('--v','.35s');
      kopf.append(el_('h2',null,'Wähle deine Welt'),el_('p','obtext','Tipp eine Welt an, um mehr zu sehen. Umziehen kannst du später im Rückblick, alles kommt mit.'));
      inWoerter(kopf);inhalt.append(kopf);ordneSteine(kopf);
      const kacheln=erstelleKacheln({welten,aktuell:z.welt,beiTipp:async w=>{
        if(!await oeffneWeltfenster(w,{knopf:'Diese Welt',hinweis:'Wechseln geht später jederzeit, alles kommt mit.',wurzel:el}))return;
        z.welt=w.id;merkeWelt(w.id);kacheln.zeichne(w.id);
        z.set=null;                                                   // die Stimmung folgt dem Vorschlag der neuen Welt
      }});
      inhalt.append(kacheln.el);
    }},
    {id:'stimmung',weiter:'Weiter',vorWeiter:speichereSet,zeige(){
      inhalt.append(el_('h2',null,'Deine Stimmung'),
        el_('p','obtext','Jeden Tag kannst du antippen, wie es dir geht, in fünf Stufen. Zeichen und Wörter kannst du mischen, bis es zu dir passt. Ändern geht später im Rückblick.'));
      const wahl=erstelleStimmungswahl({beiWahl:set=>{z.set=set}});
      wahl.setze(z.welt??'standard',z.set);
      if(!z.set)z.set=wahl.wahl();
      inhalt.append(wahl.el);
    }},
    {id:'ziele',weiter:'Weiter',erlaubt:()=>z.ziele.length>0,zeige(neuZeichnen){
      inhalt.append(el_('h2',null,'Deine Vorhaben'),
        el_('p','obtext','Was möchtest du tun, oder nicht vergessen? Nimm den Weg, der gerade passt. Du kannst sie mischen.'));
      const liste=el_('ul','zielzeilen');liste.setAttribute('aria-label','Bisherige Vorhaben');
      const zeichneListe=()=>{
        liste.replaceChildren();
        if(!z.ziele.length){const li=el_('li','leer','Noch nichts drin.');liste.append(li)}
        z.ziele.forEach((ziel,i)=>{
          const li=el_('li','zielzeile');
          const sb=el_('button','zielsymbol');sb.type='button';sb.setAttribute('aria-label',`${ziel.name}, Name und Symbol ändern`);
          sb.append(symbol(idAusName(ziel.name),ziel.name,ziel.symbol));
          const aendere=async()=>{
            const w=await waehleSymbol(ziel.name,ziel.symbol&&ziel.symbol!==KEIN_SYMBOL?ziel.symbol:null,{pruefeName:n=>namensFehler(z.ziele,ziel,n)});
            if(!w)return;
            z.ziele[i]={...ziel,name:w.name,...(w.symbol===undefined?{}:{symbol:w.symbol??KEIN_SYMBOL})};zeichneListe();
          };
          sb.addEventListener('click',aendere);
          const text=el_('span','text',ziel.name);
          const zusatz=[ziel.proWoche?`${ziel.proWoche} pro Woche`:'',ziel.bereich==='nicht-vergessen'?'nicht vergessen':''].filter(Boolean).join(', ');
          const mitte=el_('span','mitte');mitte.append(text);mitte.addEventListener('click',aendere);if(zusatz)mitte.append(el_('span','zusatz',zusatz));
          const weg=el_('button','entfernen','×');weg.type='button';weg.setAttribute('aria-label',`${ziel.name} entfernen`);
          weg.addEventListener('click',()=>{z.ziele.splice(i,1);zeichneListe();neuZeichnen()});
          li.append(sb,mitte,weg);liste.append(li);
        });
      };
      zeichneListe();
      inhalt.append(liste);

      const eingabe=erstelleZieleingabe({
        beiNeu:ziel=>{fuegeHinzu(ziel);zeichneListe();neuZeichnen()},
        vorhanden:n=>z.ziele.some(x=>x.name.toLowerCase()===n.toLowerCase()),weg:z.weg,beiSicherung:mitSicherung});
      inhalt.append(eingabe.el);
      /* v110: Wer schon eine Sicherung hat, spielt sie hier ein und ist fertig */
      const sich=el_('p','obtext klein obsicherung','Du hast schon eine Sicherung? ');
      const sk=el_('button','textknopf','Sicherung einspielen');sk.type='button';sk.dataset.obSicherung='';
      const skMeld=el_('p','obmeldung');skMeld.setAttribute('aria-live','polite');
      sk.addEventListener('click',()=>waehleSicherung(skMeld));
      sich.append(sk);inhalt.append(sich,skMeld);
    }},
    {id:'fertig',weiter:'Zur Lichtung',zeige(){
      inhalt.append(el_('h2',null,'Fertig'),
        el_('p','obtext','Es gibt keine Pflicht. Heute etwas antippen reicht, und auch das nur, wenn du magst.'));
      if(pflicht&&!z.ziele.length)inhalt.append(el_('p','obtext obhinweis','Deine Welt wächst vor allem durch Vorhaben. Du kannst sie jederzeit anlegen.'));
    }}
  ];

  /* ---------- Ablauf ---------- */
  const sichtbar=()=>SCHRITTE.filter(s=>!s.nurWenn||s.nurWenn());
  function zeige(){
    const SCHRITTE=sichtbar();
    const s=SCHRITTE[z.schritt];
    const bleibt=s.wechsle&&el.dataset.schritt===s.id&&inhalt.querySelector('.obstory');
    if(bleibt)s.wechsle();
    else{
      const vorher=el.dataset.schritt;
      const planet=vorher==='willkommen'&&s.id==='welt'&&!ruhig()?schnappePlanet():null;
      inhalt.replaceChildren();
      el.classList.remove('obruhe');                                  // der letzte Absatz der Story setzt es bei Bedarf neu
      if(z.welt)merkeWelt(z.welt);                                   // ladeStand beim Speichern setzt die Farben auf die gespeicherte Welt zurück, die gewählte gilt (v106)
      s.zeige(aktualisiereKnoepfe);
      if(planet)fliegePlanet(planet);
      else if(vorher&&!ruhig())inhalt.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
    }
    el.dataset.schritt=s.id;
    knopf.zurueck.hidden=z.schritt===0&&!s.kannZurueck?.();
    knopf.spaeter.textContent=pflicht?'Vorhaben später':'Später';
    knopf.weiter.textContent=s.weiter;
    aktualisiereKnoepfe();
    if(!bleibt)inhalt.scrollTop=0;
    const k=inhalt.querySelector('.obteil.da')||inhalt;
    const h=k.querySelector('h2')||k.querySelector('.obsatz');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
  }
  /* Der Planet aus der letzten Szene der Story: ein Abzug davon und wo er gerade auf dem Bildschirm liegt */
  function schnappePlanet(){
    const fig=inhalt.querySelector('.obbild[data-mit-planet]'),cv=fig?.querySelector('canvas');
    if(!cv)return null;
    const r=cv.getBoundingClientRect(),rund=fig.dataset.rund==='1';
    const q=rund?{x:(cv.width-cv.height)/2,y:0,w:cv.height,h:cv.height}:{x:0,y:0,w:cv.width,h:cv.height};
    const bild=document.createElement('canvas');bild.width=q.w;bild.height=q.h;
    const b=bild.getContext('2d');b.imageSmoothingEnabled=false;b.drawImage(cv,q.x,q.y,q.w,q.h,0,0,q.w,q.h);
    const sx=r.width/cv.width,sy=r.height/cv.height;
    return {bild,rund,x:r.left+q.x*sx,y:r.top+q.y*sy,w:q.w*sx,h:q.h*sy,anteil:rund?PLANET_D/cv.height:1};
  }
  /* Der Planet fliegt an den Platz der Lichtung, die anderen Welten tauchen nacheinander auf */
  function fliegePlanet(p){
    const kachel=inhalt.querySelector('.weltkachel[data-welt="standard"]'),ziel=kachel?.querySelector('canvas');
    if(!ziel)return;
    const o=el.getBoundingClientRect(),zr=ziel.getBoundingClientRect();
    /* Ziel: im Planeten der Weltwahl liegt die Kugel mit Radius PLANET.r, der Abzug zeigt seine Kugel mit dem Anteil p.anteil */
    const d=zr.width*(2*PLANET.r/PLANET.groesse)/p.anteil,z={x:zr.left+zr.width/2-d/2,y:zr.top+zr.height/2-d/2,w:d,h:d,r:'50%'};
    const flug=p.bild;flug.className='obflug';
    const lage=(q,r)=>({left:`${q.x-o.left}px`,top:`${q.y-o.top}px`,width:`${q.w}px`,height:`${q.h}px`,borderRadius:r});
    Object.assign(flug.style,lage(p,p.rund?'50%':'20px'));
    el.append(flug);
    const dauer=1500;
    flug.animate([lage(p,p.rund?'50%':'20px'),lage(z,z.r)],{duration:dauer,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
    ziel.style.opacity='0';kachel.classList.add('landet');   // der Platz leuchtet erst, wenn der Planet da ist
    const name=kachel.querySelector('.kachelname');
    name?.animate([{opacity:0},{opacity:1}],{duration:700,delay:dauer-300,fill:'backwards',easing:'ease-out'});
    [...inhalt.querySelectorAll('.weltkachel')].filter(k=>k!==kachel).forEach((k,i)=>
      k.animate([{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'none'}],{duration:900,delay:dauer*.55+i*220,fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'}));
    setTimeout(()=>{
      if(!flug.isConnected)return;
      ziel.style.opacity='';kachel.classList.remove('landet');
      ziel.animate([{opacity:0},{opacity:1}],{duration:600,easing:'ease-out'});
      flug.animate([{opacity:1},{opacity:0}],{duration:600,easing:'ease-out',fill:'forwards'}).finished.then(()=>flug.remove(),()=>flug.remove());
    },dauer);
  }
  function aktualisiereKnoepfe(){
    const liste=sichtbar(),s=liste[z.schritt];
    knopf.weiter.disabled=!!s.erlaubt&&!s.erlaubt();
    /* Beim ersten Start gibt es "Vorhaben später" nur bei den Vorhaben, und nur solange noch keins drin ist */
    knopf.spaeter.hidden=pflicht?s.id!=='ziele'||z.ziele.length>0:z.schritt===liste.length-1;
  }
  function schliesse(){
    for(const c of hintergrund)c.inert=false;
    el.remove();
    document.dispatchEvent(new CustomEvent(EREIGNIS));
  }
  /* Paket 22: das erste Haus als Geschenk, für alle, die neu anfangen (auch bei "Später"). Wer schon Einträge hat, behält seine Welt. */
  async function schenke(){
    const stand=await ladeStand();
    if(hatEintraege(stand)||stand.wachstum?.geschenk)return false;
    await speichereWachstum({...stand.wachstum,geschenk:true},stand.wachstum);
    return true;
  }
  async function abschliessen(){
    knopf.weiter.disabled=true;
    let geschenkt=false;try{geschenkt=await schenke()}catch(f){console.warn('Geschenk:',f.message)}
    if(geschenkt)await setzeMeta({geschenkHinweis:true});        // die Karte sagt einmal, dass das Haus schon da ist (für alle, nach Story und nach "Später")
    const stand=await ladeStand();
    const basis=hatEintraege(stand)?stand.aktivitaeten:[];          // wer schon Einträge hat, behält seine Aktivitäten (nur ausgeblendet, nie gelöscht)
    const {aktivitaeten}=wendeZieleAn(basis,z.ziele);
    await speichereAktivitaeten(aktivitaeten);
    await setzeMeta({onboardingFertig:true});
    schliesse();
  }
  async function waehleSicherung(meld){
    const t=await waehleDatei();if(t==null)return;
    meld.classList.remove('fehler');meld.textContent='';
    await mitSicherung(t).catch(f=>{meld.textContent=f.message;meld.classList.add('fehler')});
  }
  /* v110: Sicherung einspielen aus dem Onboarding: das Fenster fragt nach der Welt, danach ist das Onboarding vorbei */
  async function mitSicherung(text){
    try{await speichereWelt()}catch(f){console.warn('Welt:',f.message)}   // v112: "Einträge dazuholen" bleibt in der gewählten Welt
    try{await speichereSet()}catch(f){console.warn('Stimmung:',f.message)}
    const ok=await spieleSicherungEin(text,{wurzel:el,ohneVorhaben:true});   // die Vorschlagsliste zählt nicht als eigene Vorhaben
    if(ok){await setzeMeta({geschenkHinweis:true});schliesse()}       // das Haus steht nach jedem Einspielen
    return ok;
  }
  async function spaeter(){
    try{await speichereWelt()}catch(f){console.warn('Welt:',f.message)}   // eine gewählte Welt gilt auch bei "Später"
    try{await speichereSet()}catch(f){console.warn('Stimmung:',f.message)}
    let geschenkt=false;try{geschenkt=await schenke()}catch(f){console.warn('Geschenk:',f.message)}
    if(geschenkt)await setzeMeta({geschenkHinweis:true});        // die Karte sagt einmal, dass das Haus schon da ist
    const stand=await ladeStand();
    merkeWelt(weltVon(stand));
    if(!hatEintraege(stand))await speichereAktivitaeten([]);         // Später: leere Liste, die Karte und Eintragen zeigen einen ruhigen Hinweis
    await setzeMeta({onboardingFertig:true});
    schliesse();
  }
  knopf.weiter.addEventListener('click',async()=>{
    const liste=sichtbar(),s=liste[z.schritt];
    if(s.vor?.()){zeige();return}
    if(s.vorWeiter){knopf.weiter.disabled=true;try{await s.vorWeiter()}catch(f){console.warn('Welt:',f.message)}knopf.weiter.disabled=false}
    if(z.schritt<liste.length-1){z.schritt++;zeige()}else abschliessen().catch(()=>{knopf.weiter.disabled=false});
  });
  knopf.zurueck.addEventListener('click',()=>{
    const s=sichtbar()[z.schritt];
    if(s.zurueck?.()){zeige();return}
    if(z.schritt>0){z.schritt--;zeige()}
  });
  knopf.spaeter.addEventListener('click',()=>{
    if(pflicht){z.schritt++;zeige();return}      // nur die Vorhaben warten, "Fertig" sagt den Hinweis
    spaeter().catch(()=>{});
  });

  for(const c of hintergrund)c.inert=true;
  wurzel.append(el);
  /* Die Welt des Stands ist vorgewählt. Wählbar ist sie nur, solange noch nichts gewachsen ist. */
  ladeStand().then(stand=>{z.welt=z.gespeicherteWelt=weltVon(stand);z.weltWaehlbar=!hatEintraege(stand);z.set=stand.stimmungsSet??null},()=>{z.welt=z.gespeicherteWelt='standard';z.weltWaehlbar=false})
    .then(zeige);
  return el;
}
