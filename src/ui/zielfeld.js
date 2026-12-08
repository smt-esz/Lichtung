/* Textfeld für eine eingefügte Zieldatei, mit Weg über eine Datei. Wird in "Sichern" und im Onboarding benutzt. */
import {waehleDatei} from '../data/teilen.js';

export function erstelleZielfeld({zeilen=6}={}){
  const el=document.createElement('div');el.className='zielfeld';
  el.innerHTML=`<textarea rows="${zeilen}" placeholder="Hier den Text von Claude einfügen" aria-label="Zieldatei als Text"></textarea>
    <button type="button" class="leise" data-datei>Oder aus einer Datei</button>`;
  const feld=el.querySelector('textarea');
  el.querySelector('[data-datei]').addEventListener('click',async()=>{const t=await waehleDatei();if(t!=null)feld.value=t});
  return {el,feld,text:()=>feld.value,leeren:()=>{feld.value=''}};
}
