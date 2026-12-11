/* Bereich "Sichern": Sicherung erstellen und einspielen, Ziele einspielen, ruhiger Hinweis zur letzten Sicherung.
   Sitzt seit Paket 7 als eingeklapptes Fach ganz unten im Rückblick, der Hinweis steht schon in der Kopfzeile des Fachs (`beiHinweis`). */
import {ladeStand,ersetzeStand,ladeMeta,setzeMeta,speichereAktivitaeten,speicherArt,loescheAlles,speichereEintrag,speichereWachstum} from '../data/speicher.js';
import {sicherungAlsText,leseSicherung,dateiName} from '../data/format.js';
import {leseZiele,wendeZieleAn} from '../data/ziele.js';
import {gibDateiHeraus,waehleDatei} from '../data/teilen.js';
import {spieleSicherungEin,istSicherung} from './einspielen.js';
import {beispielStand} from '../data/beispiel.js';
import {berechneWelt,weltAlsText,weltVon,wachstumFuerWelt} from '../growth/welt.js';
import {symbol,HAT_SYMBOL,loeseSchluessel,KEIN_SYMBOL} from './symbole.js';
import {schlageVor} from './vorschlag.js';
import {pruefeAufNeueVersion,zeigeVersion} from './aktualisieren.js';
import {waehleSymbol} from './symbolwahl.js';
import {erstelleZielfeld} from './zielfeld.js';
import {oeffneOnboarding} from '../views/onboarding.js';

const TAG=86400000;
const tagesbeginn=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();

export function hinweisText(zuletzt,anzahlNeu,jetzt=new Date()){
  if(!zuletzt)return anzahlNeu?'Noch keine Sicherung. Ein Antippen reicht.':'Noch nichts zu sichern.';
  const tage=Math.round((tagesbeginn(jetzt)-tagesbeginn(new Date(zuletzt)))/TAG);
  const wann=tage<=0?'heute':tage===1?'gestern':`vor ${tage} Tagen`;
  const seit=anzahlNeu===0?'':anzahlNeu===1?' Seitdem ist ein Tag dazugekommen.':` Seitdem sind ${anzahlNeu} Tage dazugekommen.`;
  return `Zuletzt gesichert ${wann}.${seit}`;
}

const datumKurz=iso=>new Date(iso).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});

/* modus 'sichern': Sicherung, Version und Werkstatt. modus 'ziele': nur das Einspielen einer Zieldatei (seit Paket 10b eigenes Fach). */
export function erstelleSichern({modus='sichern',werkstatt=false,beiHinweis=null,beiAenderung=null}={}){
  const sicher=modus==='sichern';
  const el=document.createElement('section');
  el.className='sichern';el.setAttribute('aria-label','Sichern');
  el.innerHTML=`<h3>Sichern</h3>
    <p class="hinweis" aria-live="polite"></p>
    <div class="knoepfe">
      ${sicher?`<button type="button" class="leise" data-tun="export">Sicherung erstellen</button>
      <button type="button" class="leise" data-tun="import">Sicherung einspielen</button>
      <button type="button" class="leise" data-tun="importText">Sicherung als Text einfügen</button>`:`<button type="button" class="leise" data-tun="ziele">Vorhaben einspielen</button>`}
    </div>
    <div class="frage" hidden></div>
    <p class="meldung" aria-live="polite"></p>
    ${sicher?`<div class="vonvorn"><p class="hinweis">Ganz von vorn: alles löschen und die Begrüßung noch einmal sehen. Mach vorher eine Sicherung, dann kannst du sie danach wieder einspielen.</p>
      <button type="button" class="leise" data-tun="vonVorn">Ganz von vorn anfangen</button></div>`:''}
    ${sicher?`<div class="version"><p class="hinweis" data-version aria-live="polite"></p>
      <button type="button" class="leise" data-tun="version">Auf neue Version prüfen</button></div>`:''}
    ${sicher&&werkstatt?`<div class="werkstatt"><p>Werkstatt, nur zum Ausprobieren</p>
      <button type="button" class="leise" data-tun="beispiel">Beispieldaten anlegen</button>
      <button type="button" class="leise" data-tun="heute">Heute eintragen</button>
      <button type="button" class="leise" data-tun="loeschen">Alles löschen</button>
      <button type="button" class="leise" data-tun="grafiken">Grafiken ansehen</button>
      <button type="button" class="leise" data-tun="onboarding">Onboarding erneut zeigen</button>
      <p>Welt (Paket 11a): wechselt auch eine gewachsene Welt, nur zum Testen</p>
      <button type="button" class="leise" data-tun="weltStandard">Standardwelt</button>
      <button type="button" class="leise" data-tun="weltFantasy">Fantasy-Welt</button>
      <button type="button" class="leise" data-tun="weltUrzeit">Urzeit</button>
      <button type="button" class="leise" data-tun="weltMeer">Meer</button>
      <pre class="stand"></pre>
      <p>Wachstum, wie es die Logik sieht (Paket 3, noch ohne Bild)</p>
      <pre class="welt"></pre></div>`:''}`;
  const $=s=>el.querySelector(s);
  const melde=(t,fehler=false)=>{const m=$('.meldung');m.textContent=t;m.classList.toggle('fehler',fehler)};

  async function auffrischen(){
    const [stand,meta,art]=await Promise.all([ladeStand(),ladeMeta(),speicherArt()]);
    const z=meta.zuletztExportiert;
    const neu=Object.values(stand.eintraege).filter(e=>!z||e.geaendert>z).length;
    const text=hinweisText(z,neu)+(art==='fluechtig'?' (In dieser Vorschau bleibt nichts gespeichert.)':'');
    $('.hinweis').textContent=text;beiHinweis?.(text);
    if(sicher&&werkstatt){
      const n=Object.keys(stand.eintraege).length;
      $('.stand').textContent=`${n} Tage, ${stand.aktivitaeten.filter(a=>a.aktiv).length} aktive Aktivitäten\n`+
        stand.aktivitaeten.map(a=>`${a.aktiv?'·':'×'} ${a.name}${a.bereich==='nicht-vergessen'?' (nicht vergessen)':''}${a.proWoche?`, ${a.proWoche}x pro Woche`:''}`).join('\n')+
        ($('.stand').dataset.export?`\n\nLetzte Sicherung als Text (Anfang):\n${$('.stand').dataset.export.slice(0,600)}…`:'');
      try{$('.welt').textContent=weltAlsText(berechneWelt(stand))}catch(f){$('.welt').textContent=f.message}
    }
  }

  /* Eine Rückfrage im Bereich selbst statt eines Systemfensters */
  function frage(text,ja,nein='Abbrechen',extra=''){
    const f=$('.frage');
    f.innerHTML=`<p></p>${typeof extra==='string'?extra:''}<div class="knoepfe"><button type="button" class="primary klein" data-a="ja"></button><button type="button" class="leise" data-a="nein"></button></div>`;
    f.querySelector('p').textContent=text;
    if(extra&&typeof extra!=='string')f.querySelector('.knoepfe').before(extra);
    f.querySelector('[data-a=ja]').textContent=ja;
    f.querySelector('[data-a=nein]').textContent=nein;
    f.hidden=false;f.scrollIntoView?.({block:'nearest',behavior:'smooth'});
    return new Promise(res=>{
      const klick=async e=>{
        const a=e.target.closest('[data-a]')?.dataset.a;
        if(a!=='ja'&&a!=='nein')return;
        f.removeEventListener('click',klick);f.hidden=true;res(a==='ja'?f:null);
      };
      f.addEventListener('click',klick);
    });
  }

  const aktionen={
    async version(){melde('Ich prüfe, ob es eine neue Version gibt ...');const r=await pruefeAufNeueVersion();melde(r.text,r.art==='offline')},
    async export(){
      const jetzt=new Date();
      const text=sicherungAlsText(await ladeStand(),jetzt);
      if(werkstatt)$('.stand').dataset.export=text;
      const ergebnis=await gibDateiHeraus(text,dateiName(jetzt));
      if(ergebnis==='abgebrochen')return melde('');
      await setzeMeta({zuletztExportiert:jetzt.toISOString()});
      melde(ergebnis==='geteilt'?'Sicherung weitergegeben.':'Sicherung heruntergeladen.');
    },
    async import(){
      const text=await waehleDatei();if(text==null)return;
      /* v110: Zusammenfassung und Frage nach der Welt im eigenen Fenster (src/ui/einspielen.js). Setzt auch den Merker fürs Onboarding. */
      const ok=await spieleSicherungEin(text);if(!ok)return melde('');
      melde(ok.art==='dazu'?(ok.tage===1?'Ein Tag dazugeholt.':`${ok.tage} Tage dazugeholt.`):'Sicherung eingespielt.');
    },
    /* v113: Ausweg, wenn die Dateiwahl nicht klappt: den Text der Sicherung einfügen */
    async importText(){
      const feld=document.createElement('textarea');feld.rows=6;feld.className='sicherungstext';
      feld.placeholder='Hier den Text der Sicherung einfügen';feld.setAttribute('aria-label','Sicherung als Text');
      const ok=await frage('Füge den ganzen Text deiner Sicherung ein. Er beginnt mit einer geschweiften Klammer.','Weiter','Abbrechen',feld);
      if(!ok)return melde('');
      const text=feld.value.trim();
      if(!istSicherung(text))return melde('Das ist keine Sicherung von Lichtung. Fehlt vielleicht ein Stück vom Text?',true);
      const e=await spieleSicherungEin(text);if(!e)return melde('');
      melde(e.art==='dazu'?(e.tage===1?'Ein Tag dazugeholt.':`${e.tage} Tage dazugeholt.`):'Sicherung eingespielt.');
    },
    async ziele(){
      const extra=erstelleZielfeld().el;
      const ok=await frage('Vorhaben einfügen. Was nicht mehr drinsteht, wird nur ausgeblendet, deine Einträge bleiben.','Weiter','Abbrechen',extra);
      if(!ok)return melde('');
      /* v113: eine ganze Sicherung als Text eingefügt (Ausweg, wenn die Dateiwahl am iPhone nicht klappt) */
      const roh=ok.querySelector('textarea').value;
      if(istSicherung(roh)){const e=await spieleSicherungEin(roh);if(!e)return melde('');return melde(e.art==='dazu'?(e.tage===1?'Ein Tag dazugeholt.':`${e.tage} Tage dazugeholt.`):'Sicherung eingespielt.')}
      const ziele=leseZiele(roh);
      const stand=await ladeStand();
      const {aktivitaeten,uebersicht:u}=wendeZieleAn(stand.aktivitaeten,ziele);

      /* Symbole: Für neue Aktivitäten ohne Symbol macht die App einen Vorschlag, den man übernehmen oder ändern kann.
         Ein Schlüssel, den die App nicht kennt, ist kein Fehler: Hinweis, dann gilt der Vorschlag oder der Anfangsbuchstabe. */
      const neuNamen=new Set([...u.neu].map(n=>n.toLowerCase()));
      const unbekannt=ziele.filter(z=>z.symbol&&z.symbol!==KEIN_SYMBOL&&!HAT_SYMBOL(z.symbol));
      const unbekannteNamen=new Set(unbekannt.map(z=>z.name.toLowerCase()));
      const kandidaten=aktivitaeten.filter(a=>a.aktiv&&neuNamen.has(a.name.toLowerCase())&&(a.symbol==null||unbekannteNamen.has(a.name.toLowerCase())));
      const wahl=new Map(kandidaten.map(a=>[a.id,schlageVor(a.name)[0]??loeseSchluessel(a.id)??undefined]));
      let vorschau=null;
      if(kandidaten.length){
        vorschau=document.createElement('ul');vorschau.className='symbolvorschau';
        const zeichne=()=>vorschau.replaceChildren(...kandidaten.map(a=>{
          const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.className='aktzeile';b.dataset.id=a.id;
          const k=wahl.get(a.id);
          b.append(symbol(a.id,a.name,k??KEIN_SYMBOL),Object.assign(document.createElement('span'),{className:'text',textContent:a.name}),
            Object.assign(document.createElement('span'),{className:'aendern',textContent:k?'Ändern':'Wählen'}));
          b.setAttribute('aria-label',`${a.name}, Symbol ändern`);
          li.append(b);return li;
        }));
        zeichne();
        vorschau.addEventListener('click',async e=>{
          const id=e.target.closest('.aktzeile')?.dataset.id;if(!id)return;
          const a=kandidaten.find(x=>x.id===id);
          const w=await waehleSymbol(a.name,wahl.get(id)??null);
          if(w!==undefined){wahl.set(id,w===null?KEIN_SYMBOL:w);zeichne()}
        });
      }
      const teile=[u.neu.length&&`Neu: ${u.neu.join(', ')}.`,u.ausgeblendet.length&&`Ausgeblendet: ${u.ausgeblendet.join(', ')}.`,
        ...unbekannt.map(z=>`Bei "${z.name}" kennt die App das Symbol "${z.symbol}" nicht.`),
        kandidaten.length&&'Vorgeschlagene Symbole zum Übernehmen oder Ändern:'].filter(Boolean);
      if(!await frage(teile.length?teile.join(' '):'Keine Änderung an der Liste.','Übernehmen','Abbrechen',vorschau||''))return melde('');
      const fertig=aktivitaeten.map(a=>{
        if(!wahl.has(a.id))return a;
        const k=wahl.get(a.id);
        const {symbol:_alt,...rest}=a;
        return k?{...rest,symbol:k}:rest;                          // ohne Vorschlag und ohne Wahl: kein Feld, der Anfangsbuchstabe steht
      });
      await speichereAktivitaeten(fertig);
      melde(unbekannt.length?'Vorhaben übernommen. Unbekannte Symbole werden durch den Anfangsbuchstaben ersetzt.':'Vorhaben übernommen.');
    },
    async beispiel(){
      const welt=weltVon(await ladeStand()),s=beispielStand({tage:90,bis:new Date()});
      s.wachstum=wachstumFuerWelt(s.wachstum,welt);                  // die Beispieldaten wachsen in der Welt, die gerade gilt
      await ersetzeStand(s);melde('Beispieldaten für 90 Tage angelegt.');
    },
    async weltStandard(){await wechsleWelt('standard')},
    async weltFantasy(){await wechsleWelt('fantasy')},
    async weltUrzeit(){await wechsleWelt('urzeit')},
    async weltMeer(){await wechsleWelt('meer')},
    async heute(){
      const {tagesSchluessel}=await import('../data/modell.js');
      const t0=performance.now();
      await speichereEintrag({datum:tagesSchluessel(),stimmung:3,erledigt:['lesen','yoga','gitarre'],gedanke:''});
      melde(`Heute gespeichert in ${Math.round(performance.now()-t0)} ms.`);
    },
    async onboarding(){await setzeMeta({onboardingFertig:false});oeffneOnboarding()},
    async grafiken(){const {zeigeMusterbogen}=await import('../views/musterbogen.js');zeigeMusterbogen()},
    /* v110 (Wunsch des Nutzers): Neustart für alle, nicht nur in der Werkstatt. Löscht den Stand und die Merker, danach kommt das Onboarding. */
    async vonVorn(){
      const ohne=!(await ladeMeta()).zuletztExportiert;
      if(!await frage(`Wirklich alles löschen? Einträge, Vorhaben, Gedanken und alle Welten sind dann weg.${ohne?' Du hast noch keine Sicherung gemacht.':''}`,'Alles löschen und neu starten'))return melde('');
      await loescheAlles();
      await setzeMeta({onboardingFertig:false,geschenkHinweis:false,waldGelichtet:false,neuBegonnen:false});
      melde('Alles gelöscht. Die App startet neu ...');
      setTimeout(()=>{location.hash='';location.reload()},600);
    },
    async loeschen(){if(await frage('Alles löschen? Nur zum Testen.','Löschen')){await loescheAlles();melde('Alles gelöscht.')}}
  };

  /* Werkstatt: Welt wechseln, auch mit Einträgen, behält den Start (ein echter Umzug geht über das Fach Welt) */
  async function wechsleWelt(welt){
    const stand=await ladeStand();
    await speichereWachstum(wachstumFuerWelt(stand.wachstum,welt));
    await ladeStand();melde(({standard:'Standardwelt.',fantasy:'Fantasy-Welt.',urzeit:'Die Urzeit.',meer:'Das Meer.'})[welt]??'Welt gewechselt.');
  }

  el.addEventListener('click',async e=>{
    const tun=e.target.closest('[data-tun]')?.dataset.tun;if(!tun)return;
    el.querySelectorAll('[data-tun]').forEach(b=>b.disabled=true);
    try{await aktionen[tun]()}catch(f){melde(f?.message||'Das hat nicht geklappt.',true)}
    finally{el.querySelectorAll('[data-tun]').forEach(b=>b.disabled=false);auffrischen();beiAenderung?.()}
  });
  if(sicher)zeigeVersion().then(v=>{if(v)$('[data-version]').textContent=`Version ${v}`}).catch(()=>{});
  return {el,auffrischen};
}
