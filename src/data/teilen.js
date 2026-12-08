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
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=url;a.download=name;a.rel='noopener';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  return 'heruntergeladen';
}

/* Datei vom Gerät wählen lassen und als Text lesen. Gibt null zurück, wenn nichts gewählt wurde. */
export function waehleDatei(){
  return new Promise(res=>{
    const inp=document.createElement('input');
    inp.type='file';
    inp.addEventListener('change',async()=>{const f=inp.files?.[0];res(f?await f.text():null)},{once:true});
    inp.addEventListener('cancel',()=>res(null),{once:true});
    inp.click();
  });
}
