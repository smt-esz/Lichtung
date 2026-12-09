/* Fach "Welt" im Rückblick (Paket 16): Umzug in eine andere Welt und, deutlich getrennt, "Welt neu beginnen".
   Umzug: Einträge und Ziele ziehen mit, die Landschaft wächst in der neuen Welt aus ihnen. Die alte Welt bleibt gemerkt
   (wachstum.frueher) und sieht beim Zurückziehen aus wie vorher. Neu beginnen: neuer Ort in derselben Welt. */
import {ladeStand,setzeMeta,speichereWachstum} from '../data/speicher.js';
import {umzug,neuBeginnen,weltVon} from '../growth/welt.js';
import {waehlbareWelten,weltInfo} from '../welten.js';
import {istWerkstatt} from '../data/testhaken.js';
import {erstelleKacheln,oeffneWeltfenster} from './weltwahl.js';

const el_=(tag,klasse,text)=>{const e=document.createElement(tag);if(klasse)e.className=klasse;if(text!=null)e.textContent=text;return e};
const zufallDesGeraets=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;

export function erstelleWeltfach({beiHinweis=null,beiAenderung=null}={}){
  const el=el_('section','weltfach');el.setAttribute('aria-label','Welt');
  const wohnt=el_('p','wohnt');
  const welten=waehlbareWelten(istWerkstatt());
  const kacheln=erstelleKacheln({welten,beiTipp:w=>tippe(w)});
  const neu=el_('div','neubeginn');
  neu.innerHTML=`<p>Oder in derselben Welt an einem anderen Ort weiterwachsen. Alles, was du bisher gemacht hast, kommt mit. Die Landschaft wächst dort neu daraus, die jetzige kommt nur über eine Sicherung zurück.</p>
    <button type="button" class="leise" data-tun="neubeginn">Neuer Startpunkt</button>
    <div class="frage" hidden><p></p><div class="knoepfe"><button type="button" class="primary klein" data-a="ja">Hier neu starten</button><button type="button" class="leise" data-a="nein">Abbrechen</button></div></div>`;
  const meldung=el_('p','meldung');meldung.setAttribute('aria-live','polite');
  el.append(wohnt,kacheln.el,meldung,neu);

  let welt=null,stand=null,beschaeftigt=false;
  async function auffrischen(){
    stand=await ladeStand();welt=weltVon(stand);
    const name=weltInfo(welt).name;
    wohnt.textContent=`Du wohnst in: ${name}. Tipp eine Welt an, um mehr zu sehen.`;
    kacheln.zeichne(welt);beiHinweis?.(name);
  }
  const fertig=text=>{meldung.textContent=text;beiAenderung?.();setTimeout(()=>{location.hash='#ort'},900)};

  async function tippe(w){
    if(beschaeftigt)return;
    if(!stand)await auffrischen();
    if(w.id===welt){await oeffneWeltfenster(w,{knopf:null,hinweis:'Hier wohnst du gerade.'});return}
    const warSchon=!!stand.wachstum?.frueher?.[w.id];
    const hinweis=(warSchon?'Du warst schon einmal hier. Die Landschaft von damals wartet so, wie du sie verlassen hast.'
      :'Deine Einträge und Vorhaben ziehen mit. Die Landschaft wächst hier aus ihnen neu, an einer eigenen Stelle.')
      +` ${weltInfo(welt).name} bleibt gemerkt, du kannst jederzeit zurück.`;
    if(!await oeffneWeltfenster(w,{knopf:warSchon?'Zurückziehen':'Hierher umziehen',hinweis}))return;
    beschaeftigt=true;
    try{
      const aktuell=await ladeStand();
      await speichereWachstum(umzug(aktuell.wachstum,w.id,zufallDesGeraets),aktuell.wachstum);
      await setzeMeta({waldGelichtet:false,neuBegonnen:true});          // auf der Karte lichtet sich der Wald einmal
      await auffrischen();
      fertig(warSchon?`Zurück in ${w.name}. Auf der Karte lichtet sich der Wald.`:`Umgezogen in ${w.name}. Auf der Karte lichtet sich der Wald.`);
    }catch(f){meldung.textContent=f?.message||'Das hat nicht geklappt.'}
    finally{beschaeftigt=false}
  }

  /* Welt neu beginnen: Rückfrage im Fach selbst, wie im Fach Sichern */
  const frage=neu.querySelector('.frage'),knopf=neu.querySelector('[data-tun]');
  knopf.addEventListener('click',()=>{
    frage.querySelector('p').textContent=`Neuer Startpunkt in ${weltInfo(welt).name}? Deine Einträge und Vorhaben bleiben. Die Landschaft wächst an einem anderen Ort noch einmal aus ihnen.`;
    frage.hidden=false;knopf.hidden=true;frage.scrollIntoView?.({block:'nearest',behavior:'smooth'});
  });
  frage.addEventListener('click',async e=>{
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
    frage.hidden=true;knopf.hidden=false;
    if(a!=='ja')return;
    try{
      const aktuell=await ladeStand();
      await speichereWachstum(neuBeginnen(aktuell.wachstum,zufallDesGeraets));
      await setzeMeta({waldGelichtet:false,neuBegonnen:true});
      await auffrischen();
      fertig('Neuer Startpunkt gesetzt. Auf der Karte lichtet sich der Wald.');
    }catch(f){meldung.textContent=f?.message||'Das hat nicht geklappt.'}
  });

  auffrischen().catch(()=>{});
  return {el,auffrischen};
}
