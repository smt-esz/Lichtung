/* Zieldatei: legt fest, welche Aktivitäten die App anbietet.
   Gedacht so: Du sprichst bei Claude ein, was du drin haben willst, Claude gibt diesen Text aus,
   du fügst ihn in der App ein (oder spielst ihn als Datei ein).

   {
     "app": "lichtung",
     "art": "ziele",
     "formatVersion": 1,
     "aktivitaeten": [
       { "name": "Gitarre" },
       { "name": "Yoga", "proWoche": 3 },
       { "name": "Frühstück vorbereiten", "bereich": "nicht-vergessen" }
     ]
   }

   "bereich" ist "aktivitaet" (Standard) oder "nicht-vergessen". "proWoche" ist freiwillig und wird gespeichert,
   aber noch nirgends benutzt. Die Reihenfolge der Liste ist die Reihenfolge in der App.
   Was nicht mehr in der Liste steht, wird ausgeblendet, nicht gelöscht. Alte Einträge bleiben vollständig. */
import {BEREICHE,idAusName,pruefeAktivitaet} from './modell.js';

export const ZIELE_VERSION=1;

/* Liest den Text einer Zieldatei. Nimmt zur Not auch eine nackte Liste. Gibt geprüfte Ziele zurück. */
/* Macht eingefügten Text lesbar: typografische Anführungszeichen (iPhone-Tastatur, Notizen),
   Codeblock-Zäune und Text vor oder nach dem JSON. */
export function saeubereText(text){
  let t=String(text??'').replace(/[\u201C\u201D\u201E\u201F\u2033]/g,'"').replace(/[\u2018\u2019\u201A\u201B]/g,"'").replace(/\u00A0/g,' ');
  const a=t.search(/[\[{]/),z=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));
  return a>=0&&z>a?t.slice(a,z+1):t.trim();
}

export function leseZiele(text){
  let roh;
  try{roh=JSON.parse(saeubereText(text))}catch{throw new Error('Der Text lässt sich nicht lesen. Am besten den ganzen Block von Claude kopieren.')}
  const liste=Array.isArray(roh)?roh:roh?.aktivitaeten;
  if(!Array.isArray(roh)){
    if(roh?.art==='sicherung')throw new Error('Das ist eine Sicherung. Die gehört zu "Sicherung einspielen".');
    if(roh?.app!=='lichtung'||roh?.art!=='ziele')throw new Error('Das ist keine Liste mit Vorhaben für Lichtung.');
    if(roh.formatVersion>ZIELE_VERSION)throw new Error('Diese Liste mit Vorhaben ist für eine neuere Version der App.');
  }
  if(!Array.isArray(liste)||!liste.length)throw new Error('In der Liste stehen keine Vorhaben.');
  const namen=new Set();
  return liste.map(z=>{
    const name=typeof z==='string'?z:z?.name;
    if(typeof name!=='string'||!name.trim())throw new Error('Eine Aktivität hat keinen Namen.');
    const bereich=(typeof z==='object'&&z.bereich)||'aktivitaet';
    if(!BEREICHE.includes(bereich))throw new Error(`Bei "${name}" ist der Bereich unbekannt. Erlaubt: aktivitaet, nicht-vergessen.`);
    const k=name.trim().toLowerCase();
    if(namen.has(k))throw new Error(`"${name}" steht doppelt drin.`);
    namen.add(k);
    const proWoche=typeof z==='object'?z.proWoche:undefined;
    if(proWoche!=null&&!(Number.isInteger(proWoche)&&proWoche>=1&&proWoche<=7))throw new Error(`Bei "${name}" ist "proWoche" keine Zahl von 1 bis 7.`);
    const symbol=typeof z==='object'?z.symbol:undefined;
    return {name:name.trim(),bereich,...(proWoche!=null?{proWoche}:{}),...(symbol!=null?{symbol}:{})};
  });
}

/* Wendet Ziele auf die vorhandene Aktivitätenliste an. Gleicher Name (ohne Groß/klein) = gleiche Aktivität, die id bleibt.
   Gibt die neue Liste und eine kurze Übersicht zurück. */
export function wendeZieleAn(aktivitaeten,ziele){
  const nachName=new Map(aktivitaeten.map(a=>[a.name.toLowerCase(),a]));
  const vergeben=new Set(aktivitaeten.map(a=>a.id));
  const neu=[],benutzt=new Set(),uebersicht={neu:[],geblieben:[],ausgeblendet:[]};
  for(const z of ziele){
    const alt=nachName.get(z.name.toLowerCase());
    let id;
    if(alt){id=alt.id;(alt.aktiv?uebersicht.geblieben:uebersicht.neu).push(z.name)}
    else{
      const basis=idAusName(z.name);id=basis;let n=2;
      while(vergeben.has(id))id=`${basis}-${n++}`;
      vergeben.add(id);uebersicht.neu.push(z.name);
    }
    benutzt.add(id);
    neu.push(pruefeAktivitaet({id,name:z.name,bereich:z.bereich,aktiv:true,proWoche:z.proWoche,symbol:z.symbol??alt?.symbol}));
  }
  for(const a of aktivitaeten)if(!benutzt.has(a.id)){
    if(a.aktiv)uebersicht.ausgeblendet.push(a.name);
    const {proWoche,...rest}=a;
    neu.push({...rest,aktiv:false,...(proWoche!=null?{proWoche}:{})});
  }
  return {aktivitaeten:neu,uebersicht};
}

export function zieleAlsText(aktivitaeten){
  return JSON.stringify({app:'lichtung',art:'ziele',formatVersion:ZIELE_VERSION,
    aktivitaeten:aktivitaeten.filter(a=>a.aktiv).map(a=>({name:a.name,
      ...(a.bereich!=='aktivitaet'?{bereich:a.bereich}:{}),...(a.proWoche!=null?{proWoche:a.proWoche}:{}),...(a.symbol!=null?{symbol:a.symbol}:{})}))},null,2);
}

/* Fügt der Liste ein Ziel hinzu und lässt alles andere, wie es ist. Der Name entscheidet (ohne Groß/klein):
   Gibt es ihn schon und er ist ausgeblendet, kommt er zurück. Symbol und Wochenzahl des Alten bleiben, wenn das Ziel keine nennt. */
export function fuegeZielHinzu(aktivitaeten,ziel){
  const aktive=aktivitaeten.filter(a=>a.aktiv&&a.name.toLowerCase()!==ziel.name.toLowerCase())
    .map(a=>({name:a.name,bereich:a.bereich,...(a.proWoche!=null?{proWoche:a.proWoche}:{}),...(a.symbol!=null?{symbol:a.symbol}:{})}));
  return wendeZieleAn(aktivitaeten,[...aktive,ziel]);
}

/* Umbenennen (v165, Nutzer 2026-12-28). Die id bleibt, darum behalten alle Einträge ihr Vorhaben. liste: [{name, aktiv?}], selbst: das Vorhaben,
   um das es geht. Gibt null zurück, wenn der Name geht, sonst einen Satz für die Oberfläche. Doppelte Namen gehen nicht:
   beim Hinzufügen und Einspielen entscheidet der Name, welches Vorhaben gemeint ist. */
export const NAME_MAX=60;
export function namensFehler(liste,selbst,name){
  const n=String(name??'').replace(/\s+/g,' ').trim();
  if(!n)return 'Ohne Namen geht es nicht.';
  if(n.length>NAME_MAX)return `Höchstens ${NAME_MAX} Zeichen.`;
  const doppelt=liste.find(a=>a!==selbst&&a.name.trim().toLowerCase()===n.toLowerCase());
  return !doppelt?null:doppelt.aktiv===false?'So heißt schon ein ausgeblendetes Vorhaben.':'So heißt schon ein anderes Vorhaben.';
}
