/* Sicherung einspielen (Wunsch des Nutzers, 2026-12-10, v110): ein Ablauf für alle Stellen, an denen eine Sicherung ankommt
   (Fach Sichern im Rückblick, Feld für Vorhaben im Onboarding und im Rückblick).
   Erst eine kurze Zusammenfassung, was in der Datei steckt, dann die Frage: zurück in die Welt von damals oder woanders weiter.
   "Woanders" ist ein Umzug wie im Fach Welt: die Welt von damals bleibt gemerkt und sieht beim Zurückziehen aus wie vorher.
   v112 (Wunsch des Nutzers, 2026-12-10): zwei Wege. "Einträge dazuholen" lässt Welt, Haus und Vorhaben, wie sie sind, und holt die Tage
   aus der Sicherung dazu. Die Karte wächst damit weiter, weil sie bei jedem Start aus allen Einträgen gerechnet wird.
   Steht ein Tag in beiden anders, wählt man pro Tag, was bleibt. Vorhaben, die die App nicht kennt, wählt man zum Aktivieren an,
   die anderen ruhen (nur wenn alte Tage sie brauchen). "Alles ersetzen" ist der Weg von v110 mit der Weltfrage.
   Das Haus aus dem Onboarding (wachstum.geschenk) steht nach jedem Einspielen. */
import {leseSicherung} from '../data/format.js';
import {ersetzeStand,setzeMeta,ladeStand} from '../data/speicher.js';
import {umzug,weltVon} from '../growth/welt.js';
import {WELTEN,weltInfo} from '../welten.js';
import {aktivesSet,aufloesen} from '../stimmung.js';
import {kurz} from '../growth/rueckblick.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};
const zufallDesGeraets=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
const datumLang=iso=>{try{return new Date(iso).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})}catch{return''}};
const zahl=(n,eins,mehr)=>`${n} ${n===1?eins:mehr}`;

/* Was in einer Sicherung steckt, als Zahlen und Namen. Ohne DOM, getestet in einspielen.test.mjs */
export function fasseZusammen(stand){
  const tage=Object.values(stand.eintraege??{});
  const welt=weltVon(stand);
  return {
    tage:tage.length,
    gedanken:tage.filter(e=>(e.gedanke??'').trim()).length,
    stimmungen:tage.filter(e=>e.stimmung!=null).length,
    vorhaben:(stand.aktivitaeten??[]).filter(a=>a.aktiv!==false).length,
    welt,
    frueher:Object.keys(stand.wachstum?.frueher??{}).filter(id=>id!==welt&&WELTEN.some(w=>w.id===id)),
    erster:tage.map(e=>e.datum).sort()[0]??null,
    letzter:tage.map(e=>e.datum).sort().at(-1)??null
  };
}
/* Die Zeilen der Zusammenfassung, wie sie im Fenster stehen */
export function zusammenfassungsZeilen(z){
  const zeilen=[];
  zeilen.push(z.tage?`${zahl(z.tage,'Tag','Tage')} mit Einträgen`+(z.erster&&z.erster!==z.letzter?`, vom ${datumLang(z.erster)} bis ${datumLang(z.letzter)}`:''):'Noch keine Einträge');
  zeilen.push(zahl(z.vorhaben,'Vorhaben','Vorhaben'));
  if(z.gedanken)zeilen.push(zahl(z.gedanken,'Gedanke','Gedanken'));
  if(z.stimmungen)zeilen.push(`${zahl(z.stimmungen,'Stimmung','Stimmungen')} eingetragen`);
  if(z.frueher.length)zeilen.push(`Gemerkte Welten: ${z.frueher.map(id=>weltInfo(id).name).join(', ')}`);
  return zeilen;
}

/* Erkennt eine Sicherung an ihrem Kopf, ohne zu werfen */
export function istSicherung(text){
  try{const d=JSON.parse(String(text).trim());return d?.app==='lichtung'&&d?.art==='sicherung'}catch{return false}
}

/* Vergleicht die Tage der App mit denen der Sicherung. Ohne DOM, getestet in einspielen.test.mjs.
   ohneVorhaben: die Vorhaben der App zählen nicht (Onboarding, dort steht nur die Vorschlagsliste). */
const gleicheListe=(a,b)=>[...new Set(a??[])].sort().join('\n')===[...new Set(b??[])].sort().join('\n');
export const gleicherTag=(a,b)=>(a.stimmung??null)===(b.stimmung??null)&&gleicheListe(a.erledigt,b.erledigt)
  &&(a.gedanke??'').trim()===(b.gedanke??'').trim()&&(a.frage??'')===(b.frage??'');
export function vergleiche(jetzt,sicherung,{ohneVorhaben=false}={}){
  const hier=jetzt.eintraege??{},neueTage=[],konflikte=[];let gleiche=0;
  for(const [d,e] of Object.entries(sicherung.eintraege??{})){
    if(!hier[d])neueTage.push(d);else if(gleicherTag(hier[d],e))gleiche++;else konflikte.push(d);
  }
  const bekannt=new Set((ohneVorhaben?[]:jetzt.aktivitaeten??[]).map(a=>a.id));
  return {neueTage:neueTage.sort(),konflikte:konflikte.sort(),gleiche,neueVorhaben:(sicherung.aktivitaeten??[]).filter(a=>!bekannt.has(a.id))};
}
/* Der neue Stand nach "Einträge dazuholen". wahl: {tag: 'sicherung'} für Tage, an denen die Sicherung gewinnt (sonst bleibt die App).
   aktiv: ids der Vorhaben aus der Sicherung, die aktiv werden. Welt, Stimmungs-Set und gemerkte Welten bleiben. */
export function holeEintraegeDazu(jetzt,sicherung,{wahl={},aktiv=[],ohneVorhaben=false}={}){
  const eintraege={...jetzt.eintraege};let dazu=0;
  for(const [d,e] of Object.entries(sicherung.eintraege??{})){
    if(!eintraege[d]||(wahl[d]==='sicherung'&&!gleicherTag(eintraege[d],e))){eintraege[d]=structuredClone(e);dazu++}
  }
  const liste=(ohneVorhaben?[]:jetzt.aktivitaeten??[]).map(a=>({...a})),bekannt=new Set(liste.map(a=>a.id));
  const gebraucht=new Set(Object.values(eintraege).flatMap(e=>e.erledigt??[])),an=new Set(aktiv);
  for(const a of sicherung.aktivitaeten??[]){
    if(bekannt.has(a.id))continue;
    if(an.has(a.id))liste.push({...a,aktiv:true});else if(gebraucht.has(a.id))liste.push({...a,aktiv:false});
  }
  return {stand:{...jetzt,aktivitaeten:liste,eintraege,wachstum:{...jetzt.wachstum,geschenk:true}},dazu};
}

/* Das Fenster. Liefert false (abgebrochen) oder {art:'dazu',tage} bzw. {art:'ersetzt'}.
   Wirft bei einer kaputten Datei, bevor etwas angezeigt wird. */
export function spieleSicherungEin(text,{wurzel=document.body,ohneVorhaben=false}={}){
  const {stand,exportiertAm}=leseSicherung(text);
  const z=fasseZusammen(stand),damals=weltInfo(z.welt);
  return new Promise(fertig=>{
    const davor=document.activeElement;
    const hinten=el_('div','weltfenster einspielen');
    hinten.setAttribute('role','dialog');hinten.setAttribute('aria-modal','true');hinten.setAttribute('aria-label','Sicherung einspielen');
    const blatt=el_('div','wfblatt');hinten.append(blatt);
    const zu=el_('button','leise klein wfzu','Abbrechen');zu.type='button';
    const titel=el_('h3','weltname','Deine Sicherung');
    const kopf=el_('div','wfkopf');kopf.append(titel,zu);
    const inhalt=el_('div','ezinhalt'),knoepfe=el_('div','ezknoepfe');
    const meldung=el_('p','obmeldung');meldung.setAttribute('aria-live','polite');
    blatt.append(kopf,inhalt,meldung,knoepfe);
    const knopf=(klasse,text,daten={})=>{const b=el_('button',klasse,text);b.type='button';Object.assign(b.dataset,daten);return b};
    const zeigeSchritt=(name,teile,unten,fokus)=>{
      blatt.dataset.schritt=name;inhalt.replaceChildren(...teile);knoepfe.replaceChildren(...unten);
      meldung.textContent='';meldung.classList.remove('fehler');blatt.scrollTop=0;
      (fokus??unten.at(-1))?.focus({preventScroll:true});
    };

    /* Schritt 1: was drinsteckt, und die zwei Wege */
    const start=()=>{
      titel.textContent='Deine Sicherung';
      const liste=el_('ul','ezliste');for(const t of zusammenfassungsZeilen(z))liste.append(el_('li',null,t));
      const teile=[liste];
      if(exportiertAm)teile.push(el_('p','ezvon',`Gesichert am ${datumLang(exportiertAm)}.`));
      teile.push(el_('p','welterzaehlung','Du kannst die Einträge zu deiner Welt dazuholen. Welt, Haus und Vorhaben bleiben dann, und die Karte wächst mit den alten Tagen weiter. Oder du ersetzt alles durch den Stand der Sicherung.'));
      zeigeSchritt('start',teile,[knopf('leise','Alles ersetzen',{weg:'ersetzen'}),knopf('primary','Einträge dazuholen',{weg:'dazu'})]);
    };

    /* Weg "Alles ersetzen": die Frage nach der Welt (v110) */
    const ersetzen=()=>{
      titel.textContent='Alles ersetzen';
      const von=el_('p','ezvon','Die Sicherung ersetzt alles, was gerade in der App ist. Dein Haus bleibt.');
      const frage=el_('p','welterzaehlung',`Zuletzt warst du ${damals.imName}. Möchtest du dorthin zurück oder woanders weitermachen?`);
      const andere=el_('div','ezwelten');andere.hidden=true;
      for(const w of WELTEN.filter(w=>w.id!==z.welt)){
        const ins=w.insName.charAt(0).toUpperCase()+w.insName.slice(1);
        andere.append(knopf('leise',z.frueher.includes(w.id)?`${ins}, wie du es verlassen hast`:`${ins}, neu anfangen`,{einspielen:w.id}));
      }
      const woanders=knopf('leise ezwoanders','Woanders weitermachen');
      woanders.addEventListener('click',()=>{andere.hidden=!andere.hidden;woanders.textContent=andere.hidden?'Woanders weitermachen':'Doch nicht'});
      blatt.dataset.welt=z.welt;
      zeigeSchritt('ersetzen',[von,frage,andere],[knopf('leise','Zurück',{weg:'start'}),woanders,knopf('primary wfja',`Zurück ${damals.insName}`,{einspielen:z.welt})]);
    };

    /* Weg "Einträge dazuholen": bei Unterschieden nachfragen */
    let jetzt=null,v=null;const wahl={},aktiv=new Set();
    const dazu=async()=>{
      jetzt=await ladeStand();v=vergleiche(jetzt,stand,{ohneVorhaben});
      if(!v.neueTage.length&&!v.konflikte.length&&!v.neueVorhaben.length){
        meldung.textContent='Alle Tage aus der Sicherung stehen schon genau so in der App.';return;
      }
      if(!v.konflikte.length&&!v.neueVorhaben.length)return uebernehmen();
      titel.textContent='Einträge dazuholen';
      const namen=new Map([...(stand.aktivitaeten??[]),...(jetzt.aktivitaeten??[])].map(a=>[a.id,a.name]));
      const woerter=aufloesen(aktivesSet(weltVon(jetzt))).woerter;
      const teile=[];
      if(v.neueTage.length)teile.push(el_('p','ezvon',`${zahl(v.neueTage.length,'Tag kommt','Tage kommen')} neu dazu.`));
      if(v.konflikte.length){
        teile.push(el_('h4','ezteil',v.konflikte.length===1?'Dieser Tag steht schon anders in der App':'Diese Tage stehen schon anders in der App'),
          el_('p','ezvon','Tipp an, was bleiben soll.'));
        const fassung=(e,wer,tag)=>{
          const b=knopf('ezfassung',null,{tag,quelle:wer});b.setAttribute('aria-pressed',String((wahl[tag]??'app')===wer));
          b.append(el_('span','ezwer',wer==='app'?'In der App':'Aus der Sicherung'));
          if(e.stimmung!=null)b.append(el_('span','ezzeile',`Stimmung: ${woerter[e.stimmung]}`));
          const erl=[...new Set(e.erledigt??[])].map(id=>namen.get(id)??id);
          b.append(el_('span','ezzeile',erl.length?erl.join(', '):'Nichts abgehakt'));
          if((e.gedanke??'').trim())b.append(el_('span','ezzeile ezgedanke',kurz(e.gedanke,90)));
          return b;
        };
        if(v.konflikte.length>2){
          const alle=el_('div','ezalle');alle.append(el_('span',null,'Überall:'),knopf('leise klein','App',{alle:'app'}),knopf('leise klein','Sicherung',{alle:'sicherung'}));
          teile.push(alle);
        }
        for(const tag of v.konflikte){
          const box=el_('div','ezkonflikt');
          const wahlEl=el_('div','ezwahl');wahlEl.append(fassung(jetzt.eintraege[tag],'app',tag),fassung(stand.eintraege[tag],'sicherung',tag));
          box.append(el_('p','ezdatum',new Date(tag+'T12:00:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})),wahlEl);
          teile.push(box);
        }
      }
      if(v.neueVorhaben.length){
        teile.push(el_('h4','ezteil','Vorhaben aus der Sicherung'),
          el_('p','ezvon','Die App kennt sie noch nicht. Tipp an, welche aktiv sein sollen. Die anderen ruhen, alte Tage zeigen sie trotzdem.'));
        const reihe=el_('div','ezvorhaben');
        for(const a of v.neueVorhaben){
          if(a.aktiv!==false)aktiv.add(a.id);
          const b=knopf('ezpille',a.name,{vorhaben:a.id});b.setAttribute('aria-pressed',String(aktiv.has(a.id)));reihe.append(b);
        }
        teile.push(reihe);
      }
      zeigeSchritt('dazu',teile,[knopf('leise','Zurück',{weg:'start'}),knopf('primary','Übernehmen',{weg:'uebernehmen'})]);
    };
    const uebernehmen=async()=>{
      const {stand:neu,dazu:n}=holeEintraegeDazu(jetzt,stand,{wahl,aktiv:[...aktiv],ohneVorhaben});
      await ersetzeStand(neu);
      await setzeMeta({onboardingFertig:true});
      await ladeStand();
      laeuft=false;schliesse({art:'dazu',tage:n});
    };

    let offen=true,laeuft=false;
    const schliesse=ergebnis=>{
      if(!offen)return;offen=false;document.removeEventListener('keydown',taste,true);
      hinten.classList.add('zu');setTimeout(()=>hinten.remove(),160);
      try{davor?.focus?.({preventScroll:true})}catch{}
      fertig(ergebnis);
    };
    const taste=e=>{if(e.key==='Escape'&&!laeuft){e.preventDefault();e.stopPropagation();schliesse(false)}};
    document.addEventListener('keydown',taste,true);
    zu.addEventListener('click',()=>{if(!laeuft)schliesse(false)});
    hinten.addEventListener('click',e=>{if(e.target===hinten&&!laeuft)schliesse(false)});
    const arbeite=async(text,tun)=>{
      laeuft=true;meldung.classList.remove('fehler');meldung.textContent=text;
      try{await tun();if(offen){laeuft=false}}
      catch(f){laeuft=false;meldung.textContent=f?.message||'Das hat nicht geklappt.';meldung.classList.add('fehler')}
    };
    blatt.addEventListener('click',e=>{
      if(laeuft)return;
      const t=e.target.closest('button');if(!t)return;
      if(t.dataset.weg==='start'){delete blatt.dataset.welt;return start()}
      if(t.dataset.weg==='ersetzen')return ersetzen();
      if(t.dataset.weg==='dazu')return arbeite('',dazu);
      if(t.dataset.weg==='uebernehmen')return arbeite('Ich hole die Einträge dazu ...',uebernehmen);
      if(t.dataset.quelle){
        wahl[t.dataset.tag]=t.dataset.quelle;
        for(const b of blatt.querySelectorAll(`.ezfassung[data-tag="${t.dataset.tag}"]`))b.setAttribute('aria-pressed',String(b.dataset.quelle===t.dataset.quelle));
        return;
      }
      if(t.dataset.alle){
        for(const tag of v.konflikte)wahl[tag]=t.dataset.alle;
        for(const b of blatt.querySelectorAll('.ezfassung'))b.setAttribute('aria-pressed',String(b.dataset.quelle===t.dataset.alle));
        return;
      }
      if(t.dataset.vorhaben){
        const id=t.dataset.vorhaben;if(aktiv.has(id))aktiv.delete(id);else aktiv.add(id);
        t.setAttribute('aria-pressed',String(aktiv.has(id)));return;
      }
      const ziel=t.dataset.einspielen;if(!ziel)return;
      arbeite('Ich spiele die Sicherung ein ...',async()=>{
        const mitWelt=ziel===z.welt?stand:{...stand,wachstum:umzug(stand.wachstum,ziel,zufallDesGeraets)};
        await ersetzeStand({...mitWelt,wachstum:{...mitWelt.wachstum,geschenk:true}});   // das Haus aus dem Onboarding bleibt
        await setzeMeta({onboardingFertig:true,...(exportiertAm?{zuletztExportiert:exportiertAm}:{}),...(ziel===z.welt?{}:{waldGelichtet:false,neuBegonnen:true})});
        await ladeStand();                                            // setzt die Farben der Welt
        laeuft=false;schliesse({art:'ersetzt'});
      });
    });
    wurzel.append(hinten);
    start();
  });
}
