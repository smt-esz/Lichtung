/* Erfundene Beispieldaten für Tests und die Werkstatt. Keine echten Einträge. */
import {leererStand,tagesSchluessel} from './modell.js';
import {waehleStart} from '../growth/weltkarte.js';
import {regelVon} from '../growth/katalog.js';

/* Kleiner fester Zufall, damit Tests immer dieselben Daten bekommen */
function zufall(saat){let s=saat>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}

export function beispielStand({tage=30,bis=new Date(2026,11,8),saat=7}={}){
  const r=zufall(saat),s=leererStand();
  /* Regel 3: auch die Beispielwelt hat ihren eigenen Start, fest aus der Saat */
  if(regelVon(s.wachstum).startFrei)s.wachstum.start=waehleStart(zufall(saat*7919+1));
  const ids=s.aktivitaeten.map(a=>a.id);
  const gedanken=['Ruhiger Morgen.','Lange draußen gewesen.','Tee am Fenster.','',''];
  for(let i=tage-1;i>=0;i--){
    if(r()<0.2)continue; // manche Tage fehlen, wie im echten Leben
    const d=new Date(bis.getFullYear(),bis.getMonth(),bis.getDate()-i);
    const k=tagesSchluessel(d);
    s.eintraege[k]={datum:k,stimmung:r()<0.1?null:Math.floor(r()*5),erledigt:ids.filter(()=>r()<0.3),
      gedanke:gedanken[Math.floor(r()*gedanken.length)],geaendert:new Date(d.getTime()+8*3600000).toISOString()};
  }
  return s;
}
