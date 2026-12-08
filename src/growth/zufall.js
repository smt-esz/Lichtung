/* Fester Zufall: gleicher Text ergibt immer dieselbe Zahl. Kein Math.random.
   FNV-1a (32 Bit) macht aus einem Text einen Startwert, mulberry32 macht daraus Zahlen zwischen 0 und 1.
   Beides sind kurze, verbreitete Verfahren ohne Bibliothek. Für Spielzufall gedacht, nicht für Sicherheit. */

export function fnv1a(text){
  let h=0x811c9dc5;
  for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)}
  return h>>>0;
}

export function mulberry32(saat){
  let a=saat>>>0;
  return function(){
    a=(a+0x6D2B79F5)|0;
    let t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}

/* Eine Zahl in [0, 1) für einen Text */
export const zahlAus=text=>mulberry32(fnv1a(text))();

/* Eine feste Mischung einer Liste (Fisher-Yates), die Liste selbst bleibt unverändert */
export function mische(liste,text){
  const r=mulberry32(fnv1a(text)),a=[...liste];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}

/* Wählt nach Gewichten: liste = [{gewicht}, ...], z in [0, 1) */
export function nachGewicht(liste,z){
  const summe=liste.reduce((s,x)=>s+x.gewicht,0);
  let rest=z*summe;
  for(const x of liste){if(rest<x.gewicht)return x;rest-=x.gewicht}
  return liste.at(-1);
}
