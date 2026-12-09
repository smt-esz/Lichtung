/* Erfundene Beispieldaten für Tests und die Werkstatt. Keine echten Einträge. */
import {leererStand,tagesSchluessel} from './modell.js';
import {waehleStart} from '../growth/weltkarte.js';
import {regelVon} from '../growth/katalog.js';
import {zahlAus} from '../growth/zufall.js';

/* Kleiner fester Zufall, damit Tests immer dieselben Daten bekommen */
function zufall(saat){let s=saat>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}

export function beispielStand({tage=30,bis=new Date(2026,11,8),saat=7}={}){
  const r=zufall(saat),s=leererStand();
  /* Regel 3: auch die Beispielwelt hat ihren eigenen Start, fest aus der Saat */
  if(regelVon(s.wachstum).startFrei)s.wachstum.start=waehleStart(zufall(saat*7919+1));
  const ids=s.aktivitaeten.map(a=>a.id);
  const gedanken=['Ruhiger Morgen.','Lange draußen gewesen.','Tee am Fenster.','',''];
  /* Seit Paket 19b: Gedanken mit und ohne Schreibanlass. Welcher Text kommt, hängt am Datum,
     so bleibt die Folge von r() und damit die Welt der Beispieldaten dieselbe wie vorher. */
  const texte=[
    {gedanke:'Ruhiger Morgen.'},
    {gedanke:'Der Kaffee am Fenster, bevor alle wach waren.',frage:'Was war heute dein schönster Moment des Tages?'},
    {gedanke:'Dass die Heizung wieder läuft. Und das lange Telefonat am Abend.',frage:'Wofür bist du heute dankbar?'},
    {gedanke:'Lange draußen gewesen.'},
    {gedanke:'Die Mail, die ich seit Tagen vor mir herschiebe. Morgen früh, gleich als Erstes.',frage:'Was ist heute liegen geblieben, und darf das so sein?'},
    {gedanke:'Nebel über dem Feld, die Sonne nur als heller Fleck.',frage:'Wie war das Licht heute?'},
    {gedanke:'Tee am Fenster.'},
    {gedanke:'Dass ich trotz Regen auf dem Rad war.',frage:'Worauf bist du heute ein bisschen stolz?'},
    {gedanke:'Auf den Spaziergang am Nachmittag.',frage:'Worauf freust du dich morgen?'},
    {gedanke:'Du hast heute genug getan.',frage:'Welche freundlichen Worte hättest du heute für dich selbst?'},
  ];
  for(let i=tage-1;i>=0;i--){
    if(r()<0.2)continue; // manche Tage fehlen, wie im echten Leben
    const d=new Date(bis.getFullYear(),bis.getMonth(),bis.getDate()-i);
    const k=tagesSchluessel(d);
    s.eintraege[k]={datum:k,stimmung:r()<0.1?null:Math.floor(r()*5),erledigt:ids.filter(()=>r()<0.3),
      gedanke:gedanken[Math.floor(r()*gedanken.length)],geaendert:new Date(d.getTime()+8*3600000).toISOString()};
    if(s.eintraege[k].gedanke)Object.assign(s.eintraege[k],texte[Math.floor(zahlAus('beispiel|'+k)*texte.length)]);
  }
  return s;
}
