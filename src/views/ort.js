import {istWerkstatt} from '../data/testhaken.js';
import {zeitalterVon} from '../growth/zeitalter.js';
import {logischesDatumText} from '../ui/datum.js';
import {erstelleKarte} from '../canvas/karte.js';
import {lichtZustand} from '../canvas/tageszeit.js';
import {wetterVon,stelleWetter,wetterGestellt,ARTEN,ARTNAME} from '../canvas/wetterlage.js';
import {jetzt,stelleUhr,uhrGestellt,zeitraffer,breitengrad,setzeBreitengrad,beiAenderung} from '../canvas/uhr.js';
import {himmelsZeichen} from '../sprites/himmel.js';
import {ladeStand,ladeMeta,setzeMeta,speichereWachstum,aendereTagesplan} from '../data/speicher.js';
import {merkerPlanFrage,mitGeplant,PLANFRAGE_SATZ} from '../growth/tagesplan.js';
import {wuenschePlanen,wuenscheSichern} from '../ui/wunsch.js';
import {berechneWelt,hebeRegelAn} from '../growth/welt.js';
import {aufbau,schluessel} from '../growth/aufbau.js';
import {oeffneOnboarding} from './onboarding.js';
import {logischerTag} from '../growth/tag.js';
import {waehleStart} from '../growth/weltkarte.js';

/* Echter Zufall für den Startpunkt der eigenen Welt (einmal pro Person, danach gespeichert) */
const zufallDesGeraets=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
import {frageDesTages,frageId,merkerSichern,sichernSatz,merkerFrage,merkerFrageBeantwortet,MERKER_FRAGE,vorschlagSatz,merkerFuerHeuteNicht,jaWort,istErinnerung,erinnerungSatz,merkerErinnerungWeg,merkerVorschlagHeute,merkerVorschlagJa,MERKER_HEUTE,merkerErinnerungSpaeter,merkerErinnerungJa,naechstesSpaeter} from '../growth/vorschlag.js';
import {symbol} from '../ui/symbole.js';
import {passeSpaeter} from '../ui/passeein.js';
import {erstelleSprecher,schildName} from '../growth/sprechen.js';
import {weltVon} from '../growth/welt.js';
import {tagesgruss,GRUSS} from '../growth/gruss.js';
import {schriftDa} from '../ui/schrift.js';
import {herkunftVon,herkunftText,gedankeZu,istBesonders,zeigtGedanken,gedankenSatz} from '../growth/herkunft.js';
import {spanneVon} from '../growth/zurueck.js';
import {erstelleZurueck} from '../ui/zurueckspulen.js';
import {oeffnePostkarte} from '../ui/postkarte.js';
import {erstelleTon,pegelVon} from '../ui/ton.js';
import {tagText} from '../ui/datum.js';

/* Ort: die Karte füllt den Bildschirm, darüber Datum und der Knopf zum Eintragen als Glas.
   Die Welt wird bei jedem Zeigen aus den Einträgen neu berechnet (dauert wenige Millisekunden). */
export function erstelleOrt(){
  const werkstatt=istWerkstatt();
  const el=document.createElement('section');
  el.id='ort';el.className='view';el.setAttribute('aria-label','Karte');
  el.innerHTML=`
    <div class="scene"><canvas role="img" aria-label="Karte der Lichtung von oben. Mit einem Finger verschieben, mit zwei Fingern zoomen, doppelt tippen für den Überblick. Einmal tippen, und Dinge und Tiere sagen etwas."></canvas><div class="blase" role="status" aria-live="polite" hidden></div><div class="schild" aria-hidden="true" hidden><span class="sn"></span><span class="se">entsteht noch</span><span class="sh"></span></div></div>
    <header class="top"><p class="date glas"><span class="slot"></span><span class="txt"></span></p><p class="gruss glas" role="status" hidden></p></header>
    ${werkstatt?`<p class="messung" aria-hidden="true"></p>${ZEIT_FACH}`:''}
    <div class="ortbody"><div class="vorschlag glas" hidden><span class="vsym" aria-hidden="true"></span><p class="vsatz passe"></p><div class="vknoepfe"></div></div><div class="leerhinweis glas" hidden><p>Deine Welt wächst vor allem durch Vorhaben. Du kannst sie jederzeit anlegen.</p><button type="button" class="leise" data-einrichten>Vorhaben einrichten</button></div><div class="ortreihe"><a class="primary glasknopf" href="#eintragen">Heute</a>
      <button type="button" class="glas mehrknopf" aria-label="Mehr zur Karte" aria-expanded="false" aria-controls="ortmenue"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/></svg></button>
      <div class="ortmenue" id="ortmenue" role="group" aria-label="Mehr zur Karte" hidden>
        <button type="button" data-spulen>Zurückspulen<small></small></button><button type="button" data-postkarte>Postkarte</button>
        <button type="button" data-ton role="switch" aria-checked="false">Ton<span class="tonstand" aria-hidden="true">aus</span></button></div></div>
      <div class="zurueckspulen glas" role="group" aria-label="Zurückspulen" hidden></div></div>`;
  el.querySelector('[data-einrichten]').addEventListener('click',()=>oeffneOnboarding());
  const vorschlagEl=el.querySelector('.vorschlag');
  /* Knöpfe des Vorschlags. Bei einer Aktivität zwei Wörter (Ja, Heute nicht). Bei einer Erinnerung seit v114 (Wunsch des Nutzers)
     drei Zeichen wie beim Schreibanlass: X heute nicht, zZz später (ruht eine Weile), Haken ja, mach ich (hakt nicht ab). */
  const ICON={
    sichern:'<svg class="symbol" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10M8 10.5l4 4 4-4M5 15.5V19h14v-3.5"/></svg>',
    nicht:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    spaeter:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 14.5h5l-5 5h5M10 8h6l-6 6h6M17 3h4l-4 4h4"/></svg>',
    ja:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  const knopfFeld=vorschlagEl.querySelector('.vknoepfe');
  function setzeKnoepfe(erinnerung,tag){
    vorschlagEl.classList.toggle('merkend',erinnerung);
    if(erinnerung){
      /* v119 (Wunsch des Nutzers): von links nach rechts Ja, Später, Heute nicht */
      knopfFeld.innerHTML=`<button type="button" class="klein-rund ja" data-ja aria-label="Ja, mach ich">${ICON.ja}</button>`+
        `<button type="button" class="klein-rund" data-schlummern aria-label="Später erinnern">${ICON.spaeter}</button>`+
        `<button type="button" class="klein-rund" data-heute-nicht aria-label="Heute nicht">${ICON.nicht}</button>`;
    }else{
      knopfFeld.innerHTML='<button type="button" class="ja" data-ja></button><button type="button" class="leise" data-heute-nicht>Heute nicht</button>';
      knopfFeld.querySelector('[data-ja]').textContent=jaWort(tag);
    }
  }
  let vorgeschlagen=null,wecker=null;
  const neuZeigen=async()=>{const [stand,meta]=await Promise.all([ladeStand(),ladeMeta()]);zeigeVorschlag(stand,meta)};
  vorschlagEl.addEventListener('click',async e=>{
    const t=e.target.closest('button');const a=vorgeschlagen;if(!t||!a)return;
    const tag=logischerTag();
    vorschlagEl.hidden=true;
    try{
      /* Paket 30: die Frage am Morgen. Beide Antworten beantworten sie für heute, "Vormerken" führt gleich in Eintragen. */
      /* Seit v136: höchstens eine Frage am Tag. Jede Antwort außer zZz beantwortet sie, dann bleibt die Karte bis morgen still. */
      if(!('schlummern' in t.dataset))await setzeMeta(merkerFrageBeantwortet(tag,frageId(a)));
      /* Paket 38: der Hinweis aufs Sichern führt gleich ins Fach. Die Ruhe von einem Monat läuft schon, seit er dasteht. */
      if(a.sichern){if('sichern' in t.dataset){wuenscheSichern();location.hash='#rueckblick'}return}
      if(a.plan){
        await setzeMeta(merkerPlanFrage(tag));
        if('planen' in t.dataset){wuenschePlanen();location.hash='#eintragen'}
        else await neuZeigen();
        return;
      }
      /* "Heute nicht": eine Erinnerung ruht drei Tage (seit v136), bei der Aktivität bleibt es bis morgen still */
      if('heuteNicht' in t.dataset){
        if(istErinnerung(a)){await setzeMeta(merkerErinnerungWeg(tag,a.id,await ladeMeta()));await neuZeigen()}
        else await setzeMeta(merkerFuerHeuteNicht(tag));
      }
      /* "Später": die Erinnerung ruht eine Weile, dann kommt sie wieder (auch ohne neues Öffnen, die Karte stellt sich einen Wecker) */
      else if('schlummern' in t.dataset){await setzeMeta(merkerErinnerungSpaeter(a.id,Date.now(),await ladeMeta()));await neuZeigen()}
      /* "Ja": bei der Aktivität bleibt die Antwort auf der Karte (seit 16b), Eintragen hebt sie für heute hervor.
         Bei einer Erinnerung seit v114 genauso: nicht abgehakt, nur vorgemerkt (vorher hakte "Gemacht" sie gleich ab). */
      else if('ja' in t.dataset){
        /* Seit Paket 30 steht das Vorgemerkte im Tagesplan (in der Sicherung), die Merker bleiben für die Fragen */
        await aendereTagesplan(p=>mitGeplant(p,tag,a.id,true,tag));
        if(istErinnerung(a)){await setzeMeta(merkerErinnerungJa(tag,a.id,await ladeMeta()));await neuZeigen()}
        else await setzeMeta(merkerVorschlagJa(tag,a.id));
      }
    }catch(f){console.warn('Vorschlag:',f.message)}
  });
  function zeigeVorschlag(stand,meta){
    const tag=logischerTag();
    /* Seit v136 die eine Frage des Tages: zuerst die Frage am Morgen (Paket 30), sonst eine Erinnerung, sonst eine Aktivität */
    const a=frageDesTages(stand,tag,meta);
    if(a&&meta?.[MERKER_FRAGE]?.tag!==tag)setzeMeta({...merkerFrage(tag,frageId(a)),...(a.sichern?merkerSichern(tag):{})}).catch(f=>console.warn('Vorschlag:',f.message));
    if(a?.sichern){
      vorschlagEl.hidden=false;vorgeschlagen=a;clearTimeout(wecker);
      vorschlagEl.classList.remove('merkend');
      knopfFeld.innerHTML='<button type="button" class="ja" data-sichern>Sichern</button><button type="button" class="leise" data-jetzt-nicht>Jetzt nicht</button>';
      el.querySelector('.vsym').innerHTML=ICON.sichern;
      const satzEl=el.querySelector('.vsatz');satzEl.textContent=sichernSatz(meta);
      for(const k of ['zeilen','min','oder','oderMin'])delete satzEl.dataset[k];
      passeSpaeter();
      return;
    }
    /* Paket 30: Mit dem Modus Vorhaben des Tages kommt zuerst einmal am Tag die Frage, was man sich vornimmt */
    if(a?.plan){
      vorschlagEl.hidden=false;vorgeschlagen={plan:true};clearTimeout(wecker);
      vorschlagEl.classList.remove('merkend');
      knopfFeld.innerHTML='<button type="button" class="ja" data-planen>Vormerken</button><button type="button" class="leise" data-heute-nicht>Heute nicht</button>';
      el.querySelector('.vsym').replaceChildren(symbol('vornehmen','Vornehmen','morgen'));
      const satzEl=el.querySelector('.vsatz');satzEl.textContent=PLANFRAGE_SATZ;
      for(const k of ['zeilen','min','oder','oderMin'])delete satzEl.dataset[k];
      passeSpaeter();
      return;
    }
    vorschlagEl.hidden=!a;
    vorgeschlagen=a;
    clearTimeout(wecker);const bis=naechstesSpaeter(meta);
    if(bis)wecker=setTimeout(()=>neuZeigen().catch(f=>console.warn('Vorschlag:',f.message)),Math.min(bis-Date.now()+500,2**31-1));
    if(!a)return;
    /* Die Aktivität des Tages festhalten, damit nach dem Abhaken keine zweite nachrückt */
    if(!istErinnerung(a)&&meta?.[MERKER_HEUTE]?.tag!==tag)setzeMeta(merkerVorschlagHeute(tag,a.id)).catch(f=>console.warn('Vorschlag:',f.message));
    setzeKnoepfe(istErinnerung(a),tag);
    el.querySelector('.vsym').replaceChildren(symbol(a.id,a.name,a.symbol));
    const satzEl=el.querySelector('.vsatz');
    /* Bei einer Erinnerung halten geschützte Leerzeichen "Nicht vergessen" und den Namen je für sich zusammen,
       umgebrochen wird höchstens nach dem Doppelpunkt */
    const fest=t=>t.replace(/ /g,'\u00a0');
    satzEl.textContent=istErinnerung(a)?erinnerungSatz('\u0000').split('\u0000').map(fest).join(fest(a.name)).replace(/:\u00a0/,': '):vorschlagSatz(tag,a.name);
    /* v116 (Wunsch des Nutzers): die Erinnerung in einer Zeile, dafür darf die Schrift etwas kleiner werden.
       Reicht das nicht, zwei Zeilen, umgebrochen erst nach "Nicht vergessen:" (geschütztes Leerzeichen in erinnerungSatz) */
    if(istErinnerung(a)){Object.assign(satzEl.dataset,{zeilen:'1',min:'14',oder:'2',oderMin:'12'})}
    else for(const k of ['zeilen','min','oder','oderMin'])delete satzEl.dataset[k];
    passeSpaeter();
  }
  /* Paket 22: kleine Texte (Guten Morgen, leerer Tag, Rückkehr). Einmal am Tag, ein paar Sekunden unter dem Datum, dann leise weg. */
  const grussEl=el.querySelector('.gruss');let grussUhr=null;
  function zeigeGruss(stand,meta){
    const tag=logischerTag();
    /* Nach "Später" im Onboarding: einmal der Hinweis auf das Geschenk-Haus, er geht dem Tagesgruß vor */
    const g=meta.geschenkHinweis?{art:'geschenk',text:GRUSS.geschenk}:tagesgruss(stand.eintraege,tag,new Date().getHours(),meta.grussTag??null);
    if(!g)return;
    setzeMeta(g.art==='geschenk'?{geschenkHinweis:false}:{grussTag:tag}).catch(f=>console.warn('Gruß:',f.message));
    clearTimeout(grussUhr);
    grussEl.textContent=g.text;grussEl.dataset.art=g.art;grussEl.hidden=false;
    grussEl.classList.remove('weg');void grussEl.offsetWidth;grussEl.classList.add('da');
    grussUhr=setTimeout(()=>{grussEl.classList.add('weg');grussUhr=setTimeout(()=>{grussEl.hidden=true;grussEl.classList.remove('da','weg')},900)},7000);
  }
  const karte=erstelleKarte(el.querySelector('canvas'));
  /* Paket 12: Antippen. Die Blase liegt über der Karte, fängt aber keine Finger ab.
     Seit v126 (Wunsch des Nutzers): Schild und Blase hängen an ihrem Ding und wandern beim Verschieben und Zoomen mit.
     Sie schließen nach ihrer Zeit, beim Tipp auf ein anderes Ding, oder beim Tipp ins Leere, aber nicht in den ersten BLASE_RUHT ms. */
  const blase=el.querySelector('.blase'),schild=el.querySelector('.schild');
  let sprecher=erstelleSprecher('standard'),sprecherWelt='standard',blasenUhr=null;
  const BLASE_RUHT=3500;let blaseRuht=false,ruheUhr=null,anker=null;
  const blaseWeg=()=>{clearTimeout(blasenUhr);clearTimeout(ruheUhr);blaseRuht=false;anker=null;blase.hidden=true;blase.classList.remove('da');schild.hidden=true;schild.classList.remove('da')};
  const blaseWegSanft=()=>{if(!blaseRuht)blaseWeg()};
  const auf=e=>{e.classList.remove('da');void e.offsetWidth;e.classList.add('da')};
  /* Schild unter das Ding, Blase darüber (oder unter das Schild, wenn oben kein Platz war). schirm: {x, y (oben), unten} in CSS-Pixeln */
  function platziere(schirm){
    const szene=el.querySelector('.scene'),breite=szene.clientWidth,hoehe=szene.clientHeight;
    const weg=schirm.x<-20||schirm.x>breite+20||schirm.unten<0||schirm.y>hoehe;
    schild.style.visibility=blase.style.visibility=weg?'hidden':'';
    const sx=Math.max(schild.offsetWidth/2+8,Math.min(breite-schild.offsetWidth/2-8,schirm.x));
    schild.style.left=sx+'px';schild.style.top=(schirm.unten+4)+'px';
    if(blase.hidden)return;
    const x=Math.max(130,Math.min(breite-130,schirm.x));
    blase.style.left=x+'px';blase.style.setProperty('--zipfel',(schirm.x-x)+'px');
    blase.style.top=(anker.unten_?schirm.unten+4+schild.offsetHeight+2:schirm.y-6)+'px';
  }
  karte.beiJedemBild(()=>{
    if(!anker)return;
    const o=karte.aufSchirm(anker.x,anker.oben),u=karte.aufSchirm(anker.x,anker.unten);
    if(!o)return;
    const k=`${Math.round(o.x)},${Math.round(o.y)},${Math.round(u.y)}`;
    if(k!==anker.zuletzt){anker.zuletzt=k;platziere({x:o.x,y:o.y,unten:u.y})}
  });
  /* Paket 19: Unter dem Ding ploppt ein Schild mit seinem Namen auf (Holz, Schriftrolle oder Muschel, je nach Welt),
     darüber die Sprechblase. Was noch entsteht, zeigt nur das Schild. */
  karte.beiTipp(ding=>{
    if(!ding){blaseWegSanft();return null}
    const a=sprecher.tippe(ding);
    blaseWeg();
    const szene=el.querySelector('.scene'),rand=szene.getBoundingClientRect().top;
    const oberkante=Math.max(...[...el.querySelectorAll('.top,.messung,.zeitfach')].map(e=>e.getBoundingClientRect().bottom-rand))+8;
    /* Schild unter dem Ding */
    schild.querySelector('.sn').textContent=schildName(ding.name);
    /* Seit Paket 18: in der Urzeit steht darunter, was es war und aus welchem Zeitalter */
    const zeit=a.art!=='entsteht'&&ding.art!=='heim'?zeitalterVon(ding.name):null;
    schild.querySelector('.se').textContent=a.art==='entsteht'?'entsteht noch':zeit??'';
    /* Seit v158: wann es begonnen hat und fertig wurde. Bei besonderen Dingen (v163) steht etwa bei jedem dritten Tipp in der Blase der eigene Gedanke von diesem Tag. */
    const tagHeute=logischerTag(),her=herkunftVon(letzte.welt,ding.id);
    schild.querySelector('.sh').textContent=herkunftText(her,tagHeute);
    if(['satz','stoisch','zitat','still'].includes(a.art)&&!a.offen&&!a.gedanke&&istBesonders(ding,letzte.welt?.welt)){
      const g=gedankeZu(letzte.stand,her),mal=(gedankenMal.get(ding.id)??0)+1;
      if(g){gedankenMal.set(ding.id,mal);if(zeigtGedanken(ding.id,mal))Object.assign(a,{art:'gedanke',text:gedankenSatz(g),gedanke:g.text,quelle:undefined})}
    }
    schild.classList.toggle('neu',a.art==='entsteht');schild.classList.toggle('zeit',!!zeit);
    schild.hidden=false;
    anker={...(ding.anker??{}),unten_:false,zuletzt:''};
    const dauer=a.art==='entsteht'?2600:a.gedanke?9000:a.offen?8000:a.quelle?7000:4500;
    if(a.art!=='entsteht'){
      const zeilen=[`<p class="bt"></p>`];
      if(a.gedanke)zeilen.push(`<p class="bg"></p>`);
      if(a.quelle)zeilen.push(`<p class="bq"></p>`);
      if(a.offen)zeilen.push(`<p class="bh">Noch einmal tippen für die Auflösung.</p>`);
      blase.innerHTML=zeilen.join('');
      blase.querySelector('.bt').textContent=a.text;
      if(a.gedanke)blase.querySelector('.bg').textContent=a.gedanke;
      if(a.quelle)blase.querySelector('.bq').textContent=a.quelle;
      blase.dataset.art=a.art;
      blase.hidden=false;
      /* Über dem Ding, außer dort ist kein Platz (Datum und Knöpfe oben): dann unter dem Schild. Entschieden beim Tipp, damit sie beim Verschieben nicht springt. */
      anker.unten_=ding.schirm.y-6-blase.offsetHeight-12<oberkante;
      blase.classList.toggle('unten',anker.unten_);
    }
    platziere(ding.schirm);auf(schild);if(!blase.hidden)auf(blase);
    if(!ding.anker)anker=null;
    blasenUhr=setTimeout(blaseWeg,dauer);
    blaseRuht=true;clearTimeout(ruheUhr);ruheUhr=setTimeout(()=>{blaseRuht=false},BLASE_RUHT);
    return a;
  });
  if(werkstatt){verbindeZeitFach(el,()=>aktualisieren());
    /* Werkstatt, Regel 3: das Lichten nochmal ansehen, oder dieselben Einträge an einem anderen Ort wachsen lassen */
    el.querySelector('[data-lichten]').addEventListener('click',()=>{karte.ueberblick();karte.lichte(3200)});
    el.querySelector('[data-aufreissen]').addEventListener('click',()=>karte.reisseAuf());
    el.querySelector('[data-neuer-start]').addEventListener('click',async()=>{const stand=await ladeStand();
      const w=stand.wachstum,neu=w.welt?{...w}:{...w,regelVersion:Math.max(3,w.regelVersion)};
      await speichereWachstum({...neu,start:waehleStart(zufallDesGeraets)});welt()})}
  if(werkstatt)window.lichtungKarte=karte;
  let messUhr=null,letzteWelt='';
  /* v158: die zuletzt gezeigte Welt und ihr Stand, für Herkunft und Zurückspulen */
  const letzte={stand:null,welt:null},gedankenMal=new Map();
  /* ---------- Menü neben "Heute" (v158): Zurückspulen, Postkarte, Ton ---------- */
  const mehr=el.querySelector('.mehrknopf'),menue=el.querySelector('.ortmenue');
  const menueZu=()=>{menue.hidden=true;mehr.setAttribute('aria-expanded','false')};
  mehr.addEventListener('click',()=>{
    if(!menue.hidden){menueZu();return}
    const sp=letzte.stand&&spanneVon(letzte.stand,logischerTag()),b=menue.querySelector('[data-spulen]');
    b.disabled=!sp;b.querySelector('small').textContent=sp?'':'Nach deinem ersten Tag';
    menue.hidden=false;mehr.setAttribute('aria-expanded','true');blaseWeg()});
  document.addEventListener('pointerdown',e=>{if(!menue.hidden&&!e.target.closest?.('.ortreihe'))menueZu()},true);
  el.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!menue.hidden){menueZu();mehr.focus()}else spule.zu()}});

  /* Zurückspulen: die Karte zeigt die Welt eines früheren Tages, mittags und bei klarem Himmel. Gespeichert wird dabei nichts. */
  const spule=erstelleZurueck(el.querySelector('.zurueckspulen'),{
    /* v164: erst bauen, dann einblenden. Das Datum wechselt mit dem Bild. */
    zeige(tag){
      const heute=logischerTag(),w=tag>=heute?letzte.welt:berechneWelt(letzte.stand,tag),[j,m,t]=tag.split('-').map(Number);
      const z=lichtZustand(new Date(j,m-1,t,12),breitengrad());
      karte.setWetter({art:'klar',wolken:0,regen:0,schnee:0,nebel:0,gewitter:0,nachRegen:0,wind:0,sand:0,sternschnuppen:0,tag:0});
      karte.setWelt({...w,heute:tag},{rueck:true,tod:z,halten:true});
      spulText=tagText(tag)+' '+j;
    },
    blende(ms){el.querySelector('.txt').textContent=spulText;return karte.ueberblende(ms)},
    schliesse(){el.classList.remove('spult');letzteWelt='';bleibt=true;letztesZeichen='';aktualisieren();welt()}
  });
  let bleibt=false,spulText='';
  menue.querySelector('[data-spulen]').addEventListener('click',async()=>{
    menueZu();const sp=letzte.stand&&spanneVon(letzte.stand,logischerTag());if(!sp)return;
    blaseWeg();el.classList.add('spult');el.querySelector('.slot').replaceChildren(himmelsZeichen('tag',0));
    karte.ueberblick();await spule.auf(sp)});

  menue.querySelector('[data-postkarte]').addEventListener('click',()=>{
    menueZu();blaseWeg();const tag=logischerTag();
    karte.nachBild(()=>oeffnePostkarte(el.querySelector('.scene canvas'),`${tagText(tag)} ${tag.slice(0,4)}`,`lichtung-${tag}.png`,()=>karte.ganzesBild()).catch(f=>console.warn('Postkarte:',f.message)))});

  /* Ton: gemerkt auf diesem Gerät. Browser erlauben ihn erst nach einer Berührung, darum beginnt er nach dem Öffnen mit dem ersten Tipp. */
  const ton=erstelleTon(),tonKnopf=menue.querySelector('[data-ton]');let tonAn=false,tonUhr=null,sichtbar=false;
  if(!ton.moeglich)tonKnopf.hidden=true;
  const zeigeTon=()=>{tonKnopf.setAttribute('aria-checked',String(tonAn));tonKnopf.querySelector('.tonstand').textContent=tonAn?'an':'aus'};
  const stimme=()=>ton.setze(pegelVon({wetter:wetterVon(jetzt(),wetterWelt,{aufgerissen}),licht:lichtZustand(jetzt(),breitengrad()),welt:wetterWelt,wasser:karte.wasserImBild()}));
  function tonLos(){if(!tonAn||!sichtbar||ton.istAn()&&ton.laeuft())return;stimme();ton.start();clearInterval(tonUhr);tonUhr=setInterval(stimme,1500)}
  function tonStill(){clearInterval(tonUhr);ton.stop()}
  document.addEventListener('pointerup',tonLos);
  tonKnopf.addEventListener('click',async()=>{tonAn=!tonAn;zeigeTon();if(tonAn)tonLos();else tonStill();
    try{await setzeMeta({ton:tonAn})}catch(f){console.warn('Ton:',f.message)}});
  ladeMeta().then(m=>{tonAn=!!m?.ton;zeigeTon()}).catch(()=>{});
  if(werkstatt){window.lichtungTon=ton;window.lichtungSpule=spule}
  /* Paket 36: Welt fürs Wetter, und ob heute schon eingecheckt wurde (dann ist der Tag etwas heller) */
  let wetterWelt='standard',aufgerissen=false;
  /* Seit Paket 33 (ruhiger Start): Karte, Datum, Knopf und Hinweise erscheinen zusammen und weich, sobald das erste Bild der Karte
     steht und die Schrift da ist. Vorher sah man Datum und Knopf über einer leeren Fläche, dann sprang die Karte herein. */
  const einblenden=()=>{if(el.classList.contains('sichtbar'))return;el.classList.add('sichtbar');document.documentElement.classList.add('gestartet')};
  setTimeout(einblenden,8000);   // falls etwas hängt, steht die Oberfläche trotzdem
  async function welt(){
    if(spule.istAuf())return;
    try{
      const [stand,meta]=await Promise.all([ladeStand(),ladeMeta()]);
      const neu=hebeRegelAn(stand,logischerTag(),zufallDesGeraets);
      /* Paket 34: Hebt eine neue Regel die Welt an, gilt als gesehen, was vorher stand. Was neu dazukommt, entsteht nacheinander. */
      let basis=null;
      if(neu&&neu.regelVersion!==stand.wachstum?.regelVersion){try{basis=berechneWelt(stand).fertig.map(schluessel)}catch{}}
      if(neu&&await speichereWachstum(neu,stand.wachstum))stand.wachstum=neu;
      el.querySelector('.leerhinweis').hidden=stand.aktivitaeten.some(a=>a.aktiv);
      zeigeVorschlag(stand,meta);
      if(meta.onboardingFertig)zeigeGruss(stand,meta);
      const w=berechneWelt(stand);
      /* Paket 34: Kommt viel auf einmal dazu, zeigt die Karte es nacheinander (growth/aufbau.js). Weiter geht es bei jedem Öffnen. */
      const wName=weltVon(stand),altAufbau=meta.aufbau?.[wName]??null;
      const ab=aufbau(altAufbau,w,+jetzt(),altAufbau?null:basis);
      if(JSON.stringify(ab.merker)!==JSON.stringify(altAufbau))await setzeMeta({aufbau:{...(meta.aufbau??{}),[wName]:ab.merker}});
      const gezeigt=ab.welt;
      /* Seit Paket 33: Die Karte wird nur neu aufgebaut, wenn sich die Welt geändert hat. Vorher geschah das bei jeder Rückkehr
         (Reiter, Home-Bildschirm): die Karte stockte kurz und sprang zurück zur Baustelle, auch wenn man sie verschoben hatte. */
      const kennung=`${logischerTag()}|${weltVon(stand)}|${JSON.stringify(gezeigt)}`;
      if(kennung!==letzteWelt){letzteWelt=kennung;if(spule.istAuf())return;karte.setWelt(gezeigt,{bleibt});bleibt=false;blaseWeg()}
      letzte.stand=stand;letzte.welt=gezeigt;
      {const wn=weltVon(stand);if(wn!==sprecherWelt){sprecher=erstelleSprecher(wn);sprecherWelt=wn}sprecher.setzeStand(stand,logischerTag())}
      el.dataset.bereit='1';
      /* Paket 36: Nach dem ersten Check-in des Tages reißen die Wolken über der Baustelle auf, einmal am Tag (Merker wetterAuf).
         Jede Art Check-in zählt, die Stimmung spielt keine Rolle. */
      {const tag=logischerTag(),e=stand.eintraege?.[tag];
        const da=!!e&&((Array.isArray(e.erledigt)&&e.erledigt.length>0)||e.stimmung!=null||!!e.gedanke?.trim());
        const neuWelt=weltVon(stand),aendert=neuWelt!==wetterWelt||da!==aufgerissen;wetterWelt=neuWelt;el.dataset.weltWetter=neuWelt;aufgerissen=da;
        if(aendert)aktualisieren();
        if(da&&meta.wetterAuf!==tag&&meta.onboardingFertig){await setzeMeta({wetterAuf:tag});karte.nachBild(()=>karte.reisseAuf())}}
      if(!el.classList.contains('sichtbar'))karte.nachBild(()=>schriftDa().then(einblenden));
      /* Regel 3: Beim ersten Öffnen nach dem Onboarding wird der Wald über dem ersten Gebiet gelichtet. Nur einmal (Merker in der Meta),
         nur in einer leeren Welt.
         Bei reduzierter Bewegung liegt die Wiese einfach da. */
      if(w.startFrei&&meta.onboardingFertig&&!meta.waldGelichtet){
        await setzeMeta({waldGelichtet:true,neuBegonnen:false});
        /* Nur eine Welt, in der noch nichts gewachsen ist, beginnt mit dem Lichten. Wer schon Einträge hat, sieht seine Welt wie gewohnt. */
        const leer=w.schritteGesamt===0&&!w.inArbeit.length;
        /* Nach "Welt neu beginnen" (Fach Sichern) lichtet er sich auch über einer Welt mit Einträgen, einmal */
        if((leer||meta.neuBegonnen)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){karte.ueberblick();karte.lichte(3200,{alle:!!meta.neuBegonnen})}
      }
    }catch(f){console.warn('Karte:',f.message);el.dataset.bereit='fehler';einblenden()}
  }
  /* Licht und Jahreszeit aus der Uhr (Gerätezeit, in der Werkstatt einstellbar). Das Datum oben bleibt der logische Tag
     der Gerätezeit, denn es gehört zu den Einträgen, nicht zum Licht. */
  let letztesZeichen='';
  function aktualisieren(){
    if(spule.istAuf())return;
    const z=lichtZustand(jetzt(),breitengrad());
    el.querySelector('.txt').textContent=logischesDatumText();
    const zeichen=z.zeichen+(z.zeichen==='nacht'?Math.round(z.mond.phase*16)%16:'');
    if(zeichen!==letztesZeichen){letztesZeichen=zeichen;el.querySelector('.slot').replaceChildren(himmelsZeichen(z.zeichen,z.mond.phase))}
    el.dataset.tageszeit=z.zeichen;
    /* Paket 36: Wetter des Tages. Unter Wolken werfen die Dinge schwächere Schatten. */
    const w=wetterVon(jetzt(),wetterWelt,{aufgerissen});
    el.dataset.wetter=w.art;
    karte.setWetter(w);
    karte.setTod({...z,schatten:{...z.schatten,alpha:Math.round(z.schatten.alpha*(1-.8*w.wolken)*50)/50}});
    if(werkstatt)zeigeZeitFach(el,z);
  }
  /* Ohne Zeitraffer reicht alle 20 Sekunden, die Sonne wandert langsam */
  let lichtUhr=null;
  const takt=()=>{clearInterval(lichtUhr);lichtUhr=setInterval(aktualisieren,zeitraffer()?120:20000)};
  beiAenderung(()=>{aktualisieren();takt()});
  return {el,karte,
    zeigen(){letztesZeichen='';sichtbar=true;if(navigator.userActivation?.hasBeenActive)tonLos();aktualisieren();takt();karte.start();welt();
      if(werkstatt){clearInterval(messUhr);messUhr=setInterval(()=>{const i=karte.info();el.querySelector('.messung').textContent=`${Math.round(i.fps)} Bilder/s · ${i.ms.toFixed(1)} ms · Zoom ${+i.kamera.z.toFixed(2)}`},1000)}},
    verbergen(){sichtbar=false;tonStill();menueZu();spule.zu();blaseWeg();karte.stop();clearInterval(messUhr);clearInterval(lichtUhr)}};
}

/* ---------- Werkstatt: Datum, Uhrzeit, Zeitraffer und Breitengrad zum Ausprobieren (Paket 9) ---------- */
const ZEIT_FACH=`<details class="zeitfach glas"><summary>Zeit und Jahreszeit</summary>
  <p class="zeitstand"></p>
  <label>Datum <input type="date" data-zeit-datum></label>
  <label>Uhrzeit <input type="range" min="0" max="1435" step="5" data-zeit-minute></label>
  <div class="zeitknoepfe">
    <button type="button" class="leise" data-jahreszeit="1-15">Winter</button><button type="button" class="leise" data-jahreszeit="4-15">Frühling</button>
    <button type="button" class="leise" data-jahreszeit="7-15">Sommer</button><button type="button" class="leise" data-jahreszeit="10-15">Herbst</button>
    <button type="button" class="leise" data-zeitraffer>Zeitraffer</button><button type="button" class="leise" data-geraetezeit>Gerätezeit</button>
  </div>
  <label>Breitengrad <input type="number" min="-66" max="66" step="1" data-breite></label>
  <div class="zeitknoepfe">
    <button type="button" class="leise" data-lichten>Wald lichten</button><button type="button" class="leise" data-neuer-start>Anderer Startpunkt</button>
  </div>
  <label>Wetter <select data-wetter><option value="">Wetter des Tages</option>${Object.entries(ARTNAME).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label>
  <div class="zeitknoepfe"><button type="button" class="leise" data-aufreissen>Wolken aufreißen</button></div>
</details>`;
const zwei=n=>String(n).padStart(2,'0');
function verbindeZeitFach(el,neu){
  const f=el.querySelector('.zeitfach'),datum=f.querySelector('[data-zeit-datum]'),minute=f.querySelector('[data-zeit-minute]'),breite=f.querySelector('[data-breite]');
  const stelle=()=>{const [j,m,t]=datum.value.split('-').map(Number);if(!j)return;const v=+minute.value;stelleUhr(new Date(j,m-1,t,Math.floor(v/60),v%60),0)};
  datum.addEventListener('change',stelle);minute.addEventListener('input',stelle);
  f.querySelectorAll('[data-jahreszeit]').forEach(b=>b.addEventListener('click',()=>{const [m,t]=b.dataset.jahreszeit.split('-').map(Number),d=jetzt();
    stelleUhr(new Date(d.getFullYear(),m-1,t,d.getHours(),d.getMinutes()),zeitraffer())}));
  /* Zeitraffer: ein Tag in einer Minute */
  f.querySelector('[data-zeitraffer]').addEventListener('click',()=>stelleUhr(jetzt(),zeitraffer()?0:1440));
  f.querySelector('[data-geraetezeit]').addEventListener('click',()=>stelleUhr(null));
  breite.value=breitengrad();
  breite.addEventListener('change',()=>{const b=Number(breite.value);if(Number.isFinite(b))setzeBreitengrad(Math.max(-66,Math.min(66,b)))});
  f.addEventListener('toggle',neu);
  /* Paket 36: Wetter fest wählen, und das Aufreißen nach dem Check-in noch einmal ansehen */
  f.querySelector('[data-wetter]').addEventListener('change',e=>{stelleWetter(e.target.value||null);neu()});
}
const NAMEN={winter:'Winter',fruehling:'Frühling',sommer:'Sommer',herbst:'Herbst'};
function zeigeZeitFach(el,z){
  const f=el.querySelector('.zeitfach');if(!f)return;
  const d=jetzt(),datum=f.querySelector('[data-zeit-datum]'),minute=f.querySelector('[data-zeit-minute]');
  if(document.activeElement!==datum)datum.value=`${d.getFullYear()}-${zwei(d.getMonth()+1)}-${zwei(d.getDate())}`;
  if(document.activeElement!==minute)minute.value=d.getHours()*60+Math.floor(d.getMinutes()/5)*5;
  const jz=z.jahreszeit,haupt=Object.keys(NAMEN).sort((a,b)=>jz[b]-jz[a])[0];
  f.querySelector('.zeitstand').textContent=`${zwei(d.getHours())}:${zwei(d.getMinutes())} · ${uhrGestellt()?(zeitraffer()?'Zeitraffer':'gestellt'):'Gerätezeit'} · Sonne ${z.sonne.hoehe.toFixed(1)}° · ${NAMEN[haupt]}${jz[haupt]<.99?' (Übergang)':''} · Mond ${Math.round(z.mond.phase*100)} %`;
  f.querySelector('[data-zeitraffer]').classList.toggle('an',!!zeitraffer());
  const wahl=f.querySelector('[data-wetter]'),welt=el.dataset.weltWetter??'standard';
  for(const o of wahl.options)o.hidden=!!o.value&&!(ARTEN[welt]??ARTEN.standard).includes(o.value);
  if(document.activeElement!==wahl)wahl.value=wetterGestellt()??'';
  f.querySelector('.zeitstand').textContent+=` · ${ARTNAME[el.dataset.wetter]??el.dataset.wetter??''}${wetterGestellt()?' (gestellt)':''}`;
}
