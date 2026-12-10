/* Sicherung einspielen (Wunsch des Nutzers, 2026-12-10, v110): ein Ablauf für alle Stellen, an denen eine Sicherung ankommt
   (Fach Sichern im Rückblick, Feld für Vorhaben im Onboarding und im Rückblick).
   Erst eine kurze Zusammenfassung, was in der Datei steckt, dann die Frage: zurück in die Welt von damals oder woanders weiter.
   "Woanders" ist ein Umzug wie im Fach Welt: die Welt von damals bleibt gemerkt und sieht beim Zurückziehen aus wie vorher. */
import {leseSicherung} from '../data/format.js';
import {ersetzeStand,setzeMeta,ladeStand} from '../data/speicher.js';
import {umzug,weltVon} from '../growth/welt.js';
import {WELTEN,weltInfo} from '../welten.js';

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

/* Das Fenster. Liefert true, wenn eingespielt wurde. Wirft bei einer kaputten Datei, bevor etwas angezeigt wird. */
export function spieleSicherungEin(text,{wurzel=document.body}={}){
  const {stand,exportiertAm}=leseSicherung(text);
  const z=fasseZusammen(stand),damals=weltInfo(z.welt);
  return new Promise(fertig=>{
    const davor=document.activeElement;
    const hinten=el_('div','weltfenster einspielen');
    hinten.setAttribute('role','dialog');hinten.setAttribute('aria-modal','true');hinten.setAttribute('aria-label','Sicherung einspielen');
    const blatt=el_('div','wfblatt');blatt.dataset.welt=z.welt;hinten.append(blatt);
    const zu=el_('button','leise klein wfzu','Abbrechen');zu.type='button';
    const kopf=el_('div','wfkopf');kopf.append(el_('h3','weltname','Deine Sicherung'),zu);
    const liste=el_('ul','ezliste');for(const t of zusammenfassungsZeilen(z))liste.append(el_('li',null,t));
    const von=exportiertAm?el_('p','ezvon',`Gesichert am ${datumLang(exportiertAm)}. Sie ersetzt alles, was gerade in der App ist.`):el_('p','ezvon','Sie ersetzt alles, was gerade in der App ist.');
    const frage=el_('p','welterzaehlung',`Zuletzt warst du ${damals.imName}. Möchtest du dorthin zurück oder woanders weitermachen?`);
    const zurueck=el_('button','primary wfja',`Zurück ${damals.insName}`);zurueck.type='button';zurueck.dataset.einspielen=z.welt;
    const woanders=el_('button','leise ezwoanders','Woanders weitermachen');woanders.type='button';
    const andere=el_('div','ezwelten');andere.hidden=true;
    for(const w of WELTEN.filter(w=>w.id!==z.welt)){
      const ins=w.insName.charAt(0).toUpperCase()+w.insName.slice(1);
      const b=el_('button','leise',z.frueher.includes(w.id)?`${ins}, wie du es verlassen hast`:`${ins}, neu anfangen`);b.type='button';b.dataset.einspielen=w.id;andere.append(b);
    }
    const meldung=el_('p','obmeldung');meldung.setAttribute('aria-live','polite');
    blatt.append(kopf,liste,von,frage,andere,meldung,woanders,zurueck);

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
    woanders.addEventListener('click',()=>{andere.hidden=!andere.hidden;woanders.textContent=andere.hidden?'Woanders weitermachen':'Doch nicht'});
    blatt.addEventListener('click',async e=>{
      const ziel=e.target.closest('[data-einspielen]')?.dataset.einspielen;if(!ziel||laeuft)return;
      laeuft=true;meldung.classList.remove('fehler');meldung.textContent='Ich spiele die Sicherung ein ...';
      try{
        const neu=ziel===z.welt?stand:{...stand,wachstum:umzug(stand.wachstum,ziel,zufallDesGeraets)};
        await ersetzeStand(neu);
        await setzeMeta({onboardingFertig:true,...(exportiertAm?{zuletztExportiert:exportiertAm}:{}),...(ziel===z.welt?{}:{waldGelichtet:false,neuBegonnen:true})});
        await ladeStand();                                            // setzt die Farben der Welt
        laeuft=false;schliesse(true);
      }catch(f){laeuft=false;meldung.textContent=f?.message||'Das hat nicht geklappt.';meldung.classList.add('fehler')}
    });
    wurzel.append(hinten);
    zurueck.focus({preventScroll:true});
  });
}
