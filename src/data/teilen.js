/* Sicherung aus der App holen.
   Auf dem iPhone über das Teilen-Menü (navigator.share mit Datei). Dort lässt sie sich in "Dateien" sichern,
   per AirDrop oder Mail verschicken. Geht das nicht, wird die Datei normal heruntergeladen.
   Rückgabe: 'geteilt' | 'heruntergeladen' | 'abgebrochen'. */
export async function gibDateiHeraus(text,name){
  for(const typ of ['application/json','text/plain']){
    let datei;
    try{datei=new File([text],name,{type:typ})}catch{break}
    if(navigator.canShare?.({files:[datei]})){
      try{await navigator.share({files:[datei]});return 'geteilt'}
      catch(f){
        if(f?.name==='AbortError')return 'abgebrochen';
        /* NotAllowedError o. ä.: weiter mit dem nächsten Typ oder dem Download */
      }
    }
  }
  lade(new Blob([text],{type:'application/json'}),name);
  return 'heruntergeladen';
}
function lade(blob,name){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=name;a.rel='noopener';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

/* Seit v158: ein Bild (Postkarte) teilen oder herunterladen, gleiche Rückgabe. blob muss fertig sein, das Teilen braucht eine frische Berührung. */
export async function gibBildHeraus(blob,name){
  let datei=null;try{datei=new File([blob],name,{type:blob.type})}catch{}
  if(datei&&navigator.canShare?.({files:[datei]})){
    try{await navigator.share({files:[datei]});return 'geteilt'}catch(f){if(f?.name==='AbortError')return 'abgebrochen'}
  }
  lade(blob,name);return 'heruntergeladen';
}

/* Datei vom Gerät wählen lassen und als Text lesen. Gibt null zurück, wenn nichts gewählt wurde.
   v113: Auf dem iPhone (vor allem als App vom Home-Bildschirm) kam die Wahl bei einem Feld außerhalb der Seite nicht immer an,
   die Knöpfe blieben dann grau. Das Feld hängt jetzt unsichtbar in der Seite, und wenn die Seite nach der Auswahl
   wieder im Vordergrund ist, schaut die App bis zu 8 Sekunden selbst nach, ob eine Datei gewählt wurde. Kommt keine, gilt es als abgebrochen. */
const lies=f=>typeof f.text==='function'?f.text():new Promise((ok,nein)=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=()=>nein(r.error);r.readAsText(f)});
export function waehleDatei(){
  return new Promise(res=>{
    const inp=document.createElement('input');
    inp.type='file';inp.accept='application/json,text/plain,.json,.txt';
    inp.setAttribute('aria-hidden','true');inp.tabIndex=-1;
    inp.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';
    document.body.append(inp);
    let fertig=false,warte=null;
    const ende=async wert=>{
      if(fertig)return;fertig=true;
      clearInterval(warte);window.removeEventListener('focus',zurueck);document.removeEventListener('visibilitychange',zurueck);
      inp.remove();res(wert);
    };
    const nimm=async()=>{const f=inp.files?.[0];if(!f||fertig)return false;try{await ende(await lies(f))}catch{await ende(null)}return true};
    inp.addEventListener('change',nimm);inp.addEventListener('input',nimm);
    inp.addEventListener('cancel',()=>ende(null));
    /* Wieder im Vordergrund: bis zu 8 Sekunden nach einer Datei schauen, dann aufgeben */
    let geoeffnet=false;
    const zurueck=()=>{
      if(!geoeffnet||document.visibilityState==='hidden'||warte||fertig)return;
      let n=0;warte=setInterval(async()=>{if(await nimm())return;if(++n>=32)ende(null)},250);
    };
    window.addEventListener('focus',zurueck);document.addEventListener('visibilitychange',zurueck);
    inp.click();
    setTimeout(()=>{geoeffnet=true},300);   // der Fokus geht beim Öffnen kurz weg und kommt zurück, das zählt noch nicht
  });
}
