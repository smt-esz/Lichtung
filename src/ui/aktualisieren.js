/* Prüft, ob die installierte App die aktuelle Version ist (Paket 10b).
   Der Service Worker nennt seine Versionsnummer auf Anfrage. registration.update() holt sw.js neu vom Server,
   ist die Datei anders, installiert sich die neue Version und übernimmt (skipWaiting, clients.claim). */
const warte=ms=>new Promise(r=>setTimeout(r,ms));

async function frageVersion(worker){
  if(!worker)return null;
  return new Promise(res=>{
    const ende=setTimeout(()=>{navigator.serviceWorker.removeEventListener('message',h);res(null)},2000);
    const h=e=>{if(e.data&&e.data.version){clearTimeout(ende);navigator.serviceWorker.removeEventListener('message',h);res(e.data.version)}};
    navigator.serviceWorker.addEventListener('message',h);
    worker.postMessage('version');
  });
}

export async function zeigeVersion(){
  if(!('serviceWorker' in navigator))return null;
  return frageVersion(navigator.serviceWorker.controller);
}

/* Gibt {art, version, text} zurück. art: 'aktuell', 'neu', 'offline', 'keine-installation' */
export async function pruefeAufNeueVersion(){
  if(!('serviceWorker' in navigator))return {art:'keine-installation',text:'In dieser Ansicht gibt es keine Installation, die ich prüfen könnte.'};
  const reg=await navigator.serviceWorker.getRegistration();
  if(!reg||!navigator.serviceWorker.controller)return {art:'keine-installation',text:'Die App ist hier noch nicht als Installation aktiv. Öffne sie vom Home-Bildschirm.'};
  const offline={art:'offline',text:'Gerade keine Verbindung. Versuch es später noch einmal.'};
  if(navigator.onLine===false)return offline;
  const alt=await frageVersion(navigator.serviceWorker.controller);
  try{await reg.update()}catch{return offline}
  /* Ist eine neue Version gefunden, braucht sie einen Moment, bis sie fertig und aktiv ist */
  for(let i=0;i<20&&(reg.installing||reg.waiting);i++)await warte(500);
  const neu=await frageVersion(navigator.serviceWorker.controller);
  if(alt&&neu&&alt!==neu)return {art:'neu',version:neu,text:`Neue Version ${neu} ist geladen. Öffne die App einmal neu, dann siehst du sie.`};
  return {art:'aktuell',version:neu||alt,text:`Du hast die aktuelle Version${neu||alt?' ('+(neu||alt)+')':''}.`};
}
