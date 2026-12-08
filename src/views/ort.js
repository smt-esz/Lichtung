import {logischesDatumText} from '../ui/datum.js';
import {erstelleKarte} from '../canvas/karte.js';
import {tageszeitJetzt} from '../canvas/tageszeit.js';
import {himmelsZeichen} from '../sprites/himmel.js';
import {ladeStand,ladeMeta,setzeMeta,speichereWachstum} from '../data/speicher.js';
import {berechneWelt,hebeRegelAn} from '../growth/welt.js';
import {oeffneOnboarding} from './onboarding.js';
import {logischerTag} from '../growth/tag.js';
import {tagesvorschlag,vorschlagSatz,merkerFuerHeuteNicht} from '../growth/vorschlag.js';
import {symbol} from '../ui/symbole.js';

/* Ort: die Karte füllt den Bildschirm, darüber Datum und der Knopf zum Eintragen als Glas.
   Die Welt wird bei jedem Zeigen aus den Einträgen neu berechnet (dauert wenige Millisekunden). */
export function erstelleOrt(){
  const werkstatt=new URLSearchParams(location.search).has('werkstatt')||'werkstatt' in document.documentElement.dataset;
  const el=document.createElement('section');
  el.id='ort';el.className='view';el.setAttribute('aria-label','Ort');
  el.innerHTML=`
    <div class="scene"><canvas role="img" aria-label="Karte der Lichtung von oben. Mit einem Finger verschieben, mit zwei Fingern zoomen, doppelt tippen für den Überblick."></canvas></div>
    <header class="top"><p class="date glas"><span class="slot"></span><span class="txt"></span></p></header>
    ${werkstatt?'<p class="messung" aria-hidden="true"></p>':''}
    <div class="ortbody"><div class="vorschlag glas" hidden><span class="vsym" aria-hidden="true"></span><p class="vsatz"></p><button type="button" class="leise" data-heute-nicht>Heute nicht</button></div><div class="leerhinweis glas" hidden><p>Noch keine Ziele. Wenn du magst, richtest du sie jetzt ein.</p><button type="button" class="leise" data-einrichten>Ziele einrichten</button></div><a class="primary glasknopf" href="#eintragen">Eintragen</a></div>`;
  el.querySelector('[data-einrichten]').addEventListener('click',()=>oeffneOnboarding());
  const vorschlagEl=el.querySelector('.vorschlag');
  el.querySelector('[data-heute-nicht]').addEventListener('click',async()=>{
    vorschlagEl.hidden=true;
    try{await setzeMeta(merkerFuerHeuteNicht(logischerTag()))}catch(f){console.warn('Vorschlag:',f.message)}
  });
  function zeigeVorschlag(stand,meta){
    const tag=logischerTag(),a=tagesvorschlag(stand,tag,meta);
    vorschlagEl.hidden=!a;
    if(!a)return;
    el.querySelector('.vsym').replaceChildren(symbol(a.id,a.name,a.symbol));
    el.querySelector('.vsatz').textContent=vorschlagSatz(tag,a.name);
  }
  const karte=erstelleKarte(el.querySelector('canvas'));
  if(werkstatt)window.lichtungKarte=karte;
  let messUhr=null;
  async function welt(){
    try{
      const [stand,meta]=await Promise.all([ladeStand(),ladeMeta()]);
      const neu=hebeRegelAn(stand);
      if(neu){await speichereWachstum(neu);stand.wachstum=neu}
      el.querySelector('.leerhinweis').hidden=stand.aktivitaeten.some(a=>a.aktiv);
      zeigeVorschlag(stand,meta);
      karte.setWelt(berechneWelt(stand));
      el.dataset.bereit='1';
    }catch(f){console.warn('Karte:',f.message);el.dataset.bereit='fehler'}
  }
  function aktualisieren(){
    const t=tageszeitJetzt();
    el.querySelector('.txt').textContent=logischesDatumText();
    el.querySelector('.slot').replaceChildren(himmelsZeichen(t));
    karte.setTod(t);
  }
  return {el,karte,
    zeigen(){aktualisieren();karte.start();welt();
      if(werkstatt){clearInterval(messUhr);messUhr=setInterval(()=>{const i=karte.info();el.querySelector('.messung').textContent=`${Math.round(i.fps)} Bilder/s · ${i.ms.toFixed(1)} ms · Zoom ${+i.kamera.z.toFixed(2)}`},1000)}},
    verbergen(){karte.stop();clearInterval(messUhr)}};
}
