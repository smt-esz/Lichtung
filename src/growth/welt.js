/* Wachstum: Die Welt wird bei jedem Start aus den Einträgen neu berechnet. Nichts davon wird gespeichert,
   außer der Regelversion (stand.wachstum.regelVersion). So ergibt eine Sicherung automatisch dieselbe Welt.

   Regeln (Regel 1, Werte in katalog.js):
   - Immer 5 Baustellen: Bauwerk, zwei Pflanzen, Tier, Überraschung.
   - Jede erledigte Aktivität eines Tages ist ein Schritt, höchstens 3 pro Tag. Auch "Nicht vergessen" zählt.
   - Welche Baustelle ein Schritt trifft, hängt nur an Datum und Nummer des Schritts an diesem Tag
     (fester Zufall aus "JJJJ-MM-TT|0", "|1", "|2"), nicht an der Reihenfolge der Aktivitäten.
     Ein Nachtrag fügt deshalb nur Schritte hinzu: Was vorher fertig war, bleibt fertig, höchstens früher.
   - Ergebnis erst am nächsten Tag: Zum Zustand zählen nur Tage vor "heute". Die Schritte von heute
     stehen in "inArbeit" (dort wird sichtbar gearbeitet).
   - Fertiges bleibt. Auf dem Platz rückt das nächste Ding nach.
   - Nach 3 fertigen Bauwerken in einem Gebiet wird auf dem Bauwerk-Platz ein Pfad in den Wald gebaut.
     Am Morgen nach seinem letzten Schritt ist das nächste Gebiet offen. Halb Fertiges im alten Gebiet bleibt dort.
   - Pausen ändern nichts. Es gibt keinen Verfall. */
import {regel,stufeAus,AKTUELLE_REGEL_VERSION} from './katalog.js';
import {zahlAus,mische,nachGewicht} from './zufall.js';
import {logischerTag,naechsterTag} from './tag.js';

/* Runde r einer festen Mischung. Fängt eine Runde mit dem an, womit die vorige aufhörte, werden die ersten zwei getauscht,
   damit nicht zweimal dasselbe direkt hintereinander kommt. */
function runde(liste,text,r){
  const a=mische(liste,`${text}|${r}`);
  if(r>0&&a.length>1&&a[0].name===mische(liste,`${text}|${r-1}`).at(-1).name)[a[0],a[1]]=[a[1],a[0]];
  return a;
}

/* Das j-te Ding, das auf einem Platz entsteht. Auf dem Bauwerk-Platz ist jedes 4. ein Pfad (bei 3 Bauwerken pro Gebiet). */
export function dingAufPlatz(R,platz,j){
  if(platz.art==='bauwerk'){
    const proGebiet=R.bauwerkeProGebiet+1, gebiet=Math.floor(j/proGebiet), rest=j%proGebiet;
    if(rest===R.bauwerkeProGebiet)return {...R.pfad,art:'pfad',gebiet};
    const b=gebiet*R.bauwerkeProGebiet+rest, n=R.bauwerk.length;
    return {...runde(R.bauwerk,'bauwerk',Math.floor(b/n))[b%n],art:'bauwerk',gebiet};
  }
  const liste=R[platz.art], n=liste.length;
  return {...runde(liste,platz.platz,Math.floor(j/n))[j%n],art:platz.art,gebiet:null};
}

export function gebietNr(R,nr){
  if(nr===0)return {...R.erstesGebiet};
  const i=nr-1, n=R.gebiete.length;
  return {...runde(R.gebiete,'gebiete',Math.floor(i/n))[i%n]};
}

/* Welche Plätze die Schritte eines Tages treffen */
export function schritteAmTag(R,tag,anzahl){
  const n=Math.min(R.maxSchritteProTag,anzahl), r=[];
  for(let k=0;k<n;k++)r.push(nachGewicht(R.plaetze,zahlAus(`${tag}|${k}`)));
  return r;
}

const anzahlSchritte=e=>new Set(e?.erledigt??[]).size;

/* stand: wie in data/modell.js. heute: Tagesschlüssel des logischen Tages (Tagesgrenze 4 Uhr). */
export function berechneWelt(stand,heute=logischerTag()){
  const version=stand?.wachstum?.regelVersion??AKTUELLE_REGEL_VERSION, R=regel(version);
  const eintraege=stand?.eintraege??{};
  const tage=Object.keys(eintraege).filter(k=>k<heute).sort();

  const gebiete=[{nr:0,...gebietNr(R,0),geoeffnetAm:null}];   // das erste Gebiet ist immer da
  const fertig=[];
  const plaetze=R.plaetze.map(p=>({p,j:0,schritte:0,begonnenAm:null,gebiet:null}));
  const offenAm=tag=>{let g=0;for(const x of gebiete)if(x.geoeffnetAm==null||x.geoeffnetAm<=tag)g=x.nr;return g};
  let schritteGesamt=0;

  for(const tag of tage){
    const treffer=schritteAmTag(R,tag,anzahlSchritte(eintraege[tag]));
    for(const p of treffer){
      const s=plaetze.find(x=>x.p===p);
      const ding=dingAufPlatz(R,p,s.j);
      if(s.schritte===0){s.begonnenAm=tag;s.gebiet=ding.gebiet??offenAm(tag)}
      s.schritte++;schritteGesamt++;
      if(s.schritte>=ding.schritte){
        fertig.push({id:`${p.platz}-${s.j}`,platz:p.platz,art:ding.art,name:ding.name,gebiet:s.gebiet,begonnenAm:s.begonnenAm,fertigAm:tag});
        if(ding.art==='pfad'){const nr=s.gebiet+1;gebiete.push({nr,...gebietNr(R,nr),geoeffnetAm:naechsterTag(tag)})}
        s.j++;s.schritte=0;s.begonnenAm=null;s.gebiet=null;
      }
    }
  }
  const aktuellesGebiet=gebiete.at(-1).nr;

  const heuteTreffer=new Set(schritteAmTag(R,heute,anzahlSchritte(eintraege[heute])).map(p=>p.platz));
  const baustellen=plaetze.map(s=>{
    const d=dingAufPlatz(R,s.p,s.j), st=stufeAus(s.schritte,d.schritte,d.stufen);
    return {id:`${s.p.platz}-${s.j}`,platz:s.p.platz,art:d.art,name:d.name,
      gebiet:s.gebiet??d.gebiet??aktuellesGebiet,schritte:s.schritte,noetig:d.schritte,
      stufe:st,stufeName:st==null?null:d.stufen[st],begonnenAm:s.begonnenAm,inArbeit:heuteTreffer.has(s.p.platz)};
  });
  return {heute,regelVersion:version,
    gebiete,aktuellesGebiet,baustellen,fertig,inArbeit:[...heuteTreffer],schritteGesamt};
}

/* Schlichte Textansicht für die Werkstatt. Nur zum Prüfen, nicht für die Landschaft. */
export function weltAlsText(w){
  const z=[`Heute (ab 4 Uhr): ${w.heute}`,`Gebiete: ${w.gebiete.map(g=>`${g.name}${g.geoeffnetAm?` (seit ${g.geoeffnetAm})`:''}`).join(', ')}`,'','Baustellen:'];
  for(const b of w.baustellen)z.push(`${b.inArbeit?'*':'·'} ${b.name}: ${b.stufeName??'noch nicht begonnen'} (${b.schritte} von ${b.noetig}), ${w.gebiete[b.gebiet]?.name??'nächstes Gebiet'}`);
  z.push('','Fertig:');
  if(!w.fertig.length)z.push('  noch nichts');
  for(const f of [...w.fertig].reverse())z.push(`  ${f.name} (${f.fertigAm}), ${w.gebiete[f.gebiet]?.name}`);
  z.push('',w.inArbeit.length?'* heute wird dort gearbeitet, das Ergebnis ist morgen zu sehen':'Heute noch nichts eingetragen.');
  return z.join('\n');
}
