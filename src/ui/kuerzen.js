/* Kürzen langer Zielnamen (Paket 10b). Keine KI, nur eine einfache Regel: Am ersten Trennwort ("und", "danach", "dann", "oder",
   "sowie"), Komma, Semikolon, Doppelpunkt, Bindestrich mit Leerzeichen, Schrägstrich oder Plus abschneiden.
   Bleibt der Rest zu lang, am letzten Wortende unter der Grenze kappen. Reine Funktion, kein DOM. */
export const LAENGE_HINWEIS=28;

const TRENNER=/\s+(?:und|danach|dann|anschließend|anschliessend|sowie|oder|bzw\.?)\s+|\s*[,;:]\s*|\s+[-–—]\s+|\s*[\/+]\s*/i;

export function kuerze(name,grenze=LAENGE_HINWEIS){
  const roh=String(name??'').replace(/\s+/g,' ').trim();
  if(roh.length<=grenze)return roh;
  let teil=roh.split(TRENNER)[0].trim();
  if(teil.length<3)teil=roh;
  if(teil.length>grenze){
    const woerter=teil.split(' ');let aus='';
    for(const w of woerter){const n=aus?aus+' '+w:w;if(n.length>grenze)break;aus=n}
    teil=aus||teil.slice(0,grenze);
  }
  return teil;
}

/* Soll die Hilfe gezeigt werden, und was wäre der Vorschlag? */
export function kuerzHilfe(name,grenze=LAENGE_HINWEIS){
  const roh=String(name??'').trim();
  if(roh.length<=grenze)return null;
  const v=kuerze(roh,grenze);
  return {vorschlag:v!==roh?v:null};
}
