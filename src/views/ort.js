import {logischesDatumText} from '../ui/datum.js';
import {createScene} from '../canvas/skizze.js';
import {tageszeitJetzt} from '../canvas/tageszeit.js';
import {himmelsZeichen} from '../sprites/himmel.js';

export function erstelleOrt(){
  const el=document.createElement('section');
  el.id='ort';el.className='view';el.setAttribute('aria-label','Ort');
  el.innerHTML=`
    <div class="scene"><canvas width="120" height="150" role="img" aria-label="Eine Lichtung im Wald von oben, mit Fluss und einer Baustelle. Glühwürmchen schweben."></canvas></div>
    <header class="top"><p class="date"><span class="slot"></span><span class="txt"></span></p></header>
    <div class="ortbody"><a class="primary" href="#eintragen">Eintragen</a></div>`;
  const szene=createScene(el.querySelector('canvas'));
  function aktualisieren(){
    const t=tageszeitJetzt();
    el.querySelector('.txt').textContent=logischesDatumText();
    el.querySelector('.slot').replaceChildren(himmelsZeichen(t));
    szene.setTod(t);
  }
  return {el,zeigen(){aktualisieren();szene.start()},verbergen(){szene.stop()}};
}
