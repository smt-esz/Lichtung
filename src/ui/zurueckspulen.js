/* Zurückspulen (v158): der Regler unten auf der Karte. Er weiß nichts von der Karte, er meldet nur den gewählten Tag.
   zeige(tag) darf dauern (die Karte wird für den Tag neu gebaut). Währenddessen zählt nur der neueste Wert, nichts staut sich auf. */
import {tagBei,schritte} from '../growth/zurueck.js';
import {tagText} from './datum.js';

const SYM={
  spiel:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M7 5.5h3.6v13H7zM13.4 5.5H17v13h-3.6z"/></svg>'
};
/* Mindestens so lange steht jedes Bild beim Abspielen */
const JE=140;
export function erstelleZurueck(el,{zeige,schliesse}){
  el.innerHTML=`<div class="zregler"><button type="button" class="klein-rund" data-spielen></button>
    <input type="range" min="0" step="1" aria-label="Tag wählen"><button type="button" class="leise" data-spule-zu>Fertig</button></div>
    <p class="zenden" aria-hidden="true"><span></span><span>heute</span></p>`;
  const regler=el.querySelector('input'),knopf=el.querySelector('[data-spielen]');
  let sp=null,wunsch=null,baut=false,spielt=0,an=false;
  const male=()=>{knopf.innerHTML=spielt?SYM.pause:SYM.spiel;knopf.setAttribute('aria-label',spielt?'Anhalten':'Abspielen')};
  const text=i=>{const t=tagBei(sp,i);regler.setAttribute('aria-valuetext',tagText(t,sp.bis))};
  /* Einer nach dem anderen, und dazwischen darf der Browser zeichnen */
  async function arbeite(){
    if(baut)return;baut=true;
    try{while(an&&wunsch!=null){const i=wunsch;wunsch=null;await zeige(tagBei(sp,i));await new Promise(r=>setTimeout(r,0))}}
    finally{baut=false}
  }
  const waehle=i=>{wunsch=i;text(i);return arbeite()};
  const halt=()=>{spielt=0;male()};
  async function spiele(){
    const meins=spielt=performance.now()+1;male();
    if(+regler.value>=sp.tage){regler.value=0;await waehle(0);await new Promise(r=>setTimeout(r,350))}
    for(const i of schritte(sp,+regler.value)){
      if(!an||spielt!==meins)return;
      const t=performance.now();regler.value=i;await waehle(i);
      await new Promise(r=>setTimeout(r,Math.max(0,JE-(performance.now()-t))));
    }
    if(spielt===meins)halt();
  }
  regler.addEventListener('input',()=>{halt();waehle(+regler.value)});
  knopf.addEventListener('click',()=>spielt?halt():spiele());
  el.querySelector('[data-spule-zu]').addEventListener('click',()=>zu());
  function zu(){if(!an)return;an=false;halt();wunsch=null;el.hidden=true;schliesse()}
  return {
    async auf(spanne){sp=spanne;an=true;regler.max=sp.tage;regler.value=sp.tage;el.querySelector('.zenden span').textContent=tagText(sp.von,sp.bis);
      el.hidden=false;male();await waehle(sp.tage);knopf.focus({preventScroll:true})},
    zu,istAuf:()=>an,istFertig:()=>!baut&&wunsch==null&&!spielt
  };
}
