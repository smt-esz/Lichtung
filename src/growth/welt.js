/* Wachstum: Die Welt wird bei jedem Start aus den Einträgen neu berechnet. Nichts davon wird gespeichert,
   außer der Regelversion (stand.wachstum.regelVersion). So ergibt eine Sicherung automatisch dieselbe Welt.

   Regeln (Regel 1, Werte in katalog.js):
   - Immer 5 Baustellen: Bauwerk, zwei Pflanzen, Tier, Überraschung.
   - Jede erledigte Aktivität eines Tages ist ein Schritt, höchstens 3 pro Tag. Auch "Nicht vergessen" zählt.
     Seit Regel 5 (Paket 34): je ein Schritt für Vorhaben, Gedanke und Stimmung, siehe QUELLEN in katalog.js.
   - Welche Baustelle ein Schritt trifft, hängt nur an Datum und Nummer des Schritts an diesem Tag
     (fester Zufall aus "JJJJ-MM-TT|0", "|1", "|2"), nicht an der Reihenfolge der Aktivitäten.
     Ein Nachtrag fügt deshalb nur Schritte hinzu: Was vorher fertig war, bleibt fertig, höchstens früher.
   - Ergebnis erst am nächsten Tag: Zum Zustand zählen nur Tage vor "heute". Die Schritte von heute
     stehen in "inArbeit" (dort wird sichtbar gearbeitet).
   - Fertiges bleibt. Auf dem Platz rückt das nächste Ding nach.
   - Nach 3 fertigen Bauwerken in einem Gebiet wird auf dem Bauwerk-Platz ein Pfad in den Wald gebaut.
     Am Morgen nach seinem letzten Schritt ist das nächste Gebiet offen. Halb Fertiges im alten Gebiet bleibt dort.
   - Pausen ändern nichts. Es gibt keinen Verfall. */
import {regel,regelVon,stufeAus,aktuelleRegelVon,STANDARDWELT} from './katalog.js';
import {zahlAus,mische,nachGewicht} from './zufall.js';
import {logischerTag,naechsterTag} from './tag.js';
import {lageDerWelt,setzeKarte,waehleStart} from './weltkarte.js';
import {gibtOrt,orteImGebiet,ortImGebiet,istHart,ortVon,HART} from './orte.js';
import {VORLIEBE,WASSERTIER} from '../canvas/plaetze.js';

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
  if(nr===0&&!R.startFrei)return {...R.erstesGebiet};
  if(R.karte){const art=lageDerWelt(nr+1)[nr].art;return {art,name:R.gebiete.find(g=>g.art===art)?.name??art}}
  const i=nr-1, n=R.gebiete.length;
  return {...runde(R.gebiete,'gebiete',Math.floor(i/n))[i%n]};
}

/* Regel 2: das Bauwerk mit der Nummer rest (0 bis 2) im Gebiet nr. Im ersten Gebiet genau wie in Regel 1.
   In späteren Gebieten eine eigene Mischung je Vorkommen der Gebietsart. Wäre das erste gleich dem letzten
   Bauwerk des Gebiets davor, rückt es ans Ende (es werden nur 3 von 4 gebraucht). */
function bauwerkThema(R,nr,rest,merk){
  const key=nr*10+rest;if(merk.has(key))return merk.get(key);
  if(R.folge&&R.startFrei)return mitHerdenThema(R,nr,rest,merk);
  let d;
  if(nr===0&&!R.startFrei)d=dingAufPlatz(R,R.plaetze[0],rest);
  else{
    const art=gebietNr(R,nr).art,liste=R.orte?bauwerkeMitOrt(R,nr,art):R.themen[art]?.bauwerk??R.bauwerk;
    let vorkommen=0;for(let k=1;k<nr;k++)if(gebietNr(R,k).art===art)vorkommen++;
    let folge=mische(liste,`bauwerk|${art}|${vorkommen}`);
    const vorher=nr>0?bauwerkThema(R,nr-1,R.bauwerkeProGebiet-1,merk).name:null;
    if(folge[0].name===vorher)folge=[...folge.slice(1),folge[0]];
    d=R.orte?{...dreiMitOrt(R,nr,folge)[rest],art:'bauwerk',gebiet:nr}:{...folge[rest%folge.length],art:'bauwerk',gebiet:nr};
  }
  merk.set(key,d);return d;
}

/* Paket 35: Auf dem Bauwerk-Platz wechseln sich Bauwerke und Herden nach R.folge ab. Die Bauwerke wie bisher (mit Orten),
   die Herden aus der Mischung der Gebietsart, nie dieselbe zuerst wie zuletzt im Gebiet davor. Alle Plätze eines Gebiets
   werden zusammen bestimmt und gemerkt. */
function mitHerdenThema(R,nr,rest,merk){
  const art=gebietNr(R,nr).art,nb=R.folge.filter(f=>f==='bauwerk').length,nh=R.folge.length-nb;
  let vorkommen=0;for(let k=1;k<nr;k++)if(gebietNr(R,k).art===art)vorkommen++;
  const letzte=(was)=>{if(nr===0)return null;const i=R.folge.lastIndexOf(was);return i<0?null:bauwerkThema(R,nr-1,i,merk).name};
  const liste=R.orte?bauwerkeMitOrt(R,nr,art,nb):R.themen[art]?.bauwerk??R.bauwerk;
  let folge=mische(liste,`bauwerk|${art}|${vorkommen}`);
  const vb=letzte('bauwerk');if(folge[0].name===vb)folge=[...folge.slice(1),folge[0]];
  const bau=R.orte?dreiMitOrt(R,nr,folge,nb):folge.slice(0,nb);
  const th=R.themen[art]??R.themen.lichtung,herden=[...th.herde];
  for(const h of R.themen.lichtung.herde)if(herden.length<nh&&!herden.some(x=>x.name===h.name))herden.push(h);
  let hf=mische(R.orte?kleineMitOrt(R,nr,herden):herden,`herde|${art}|${vorkommen}`);   // Herden, die ans Wasser gehören, nur wo Wasser ist
  const vh=letzte('herde');if(hf.length>1&&hf[0].name===vh)hf=[...hf.slice(1),hf[0]];
  let bi=0,hi=0;
  R.folge.forEach((f,i)=>merk.set(nr*10+i,f==='bauwerk'?{...bau[bi++%bau.length],art:'bauwerk',gebiet:nr}:{...hf[hi++%hf.length],art:'tier',herde:true,gebiet:nr}));
  return merk.get(nr*10+rest);
}

/* Regel 4 (Paket 25): Nur Bauwerke, deren Ort es im Gebiet gibt (orte.js). Bleiben weniger als drei, kommen Bauwerke mit weichem Ort
   (Höhe, Tal, Wald, Fels, offen) aus den anderen Themen der Welt dazu, in fester Reihenfolge. So steht nie eine Brücke ohne Wasser. */
function bauwerkeMitOrt(R,nr,art,n=R.bauwerkeProGebiet){
  const {gx,gy}=lageDerWelt(nr+1)[nr],eigen=R.themen[art]?.bauwerk??R.bauwerk;
  const liste=eigen.filter(b=>gibtOrt(gx,gy,b.name));
  if(liste.length>=n)return liste;
  const schon=new Set(liste.map(b=>b.name));
  for(const t of [R.themen.lichtung,...Object.values(R.themen)])for(const b of t?.bauwerk??[]){
    if(liste.length>=n)break;
    if(!schon.has(b.name)&&!istHart(b.name)){liste.push(b);schon.add(b.name)}}
  return liste;
}
/* Regel 4: die drei Bauwerke eines Gebiets zusammen. Der Reihe nach aus der Mischung, aber nur so viele mit demselben harten Ort,
   wie das Gebiet Stellen dafür hat (drei Stege brauchen drei Plätze am Ufer). Fehlt dann eins, kommt eins mit weichem Ort dazu. */
function dreiMitOrt(R,nr,folge,n=R.bauwerkeProGebiet){
  const {gx,gy}=lageDerWelt(nr+1)[nr],platz=orteImGebiet(gx,gy).anzahl,frei={...platz},out=[];
  /* Im ersten Gebiet bleibt eine Stelle für das Geschenk frei, wenn es einen harten Ort braucht (das Pfahlhaus der Meereswelt) */
  if(nr===0){const o=ortImGebiet(gx,gy,GESCHENK[R.merkmale??STANDARDWELT]??'');if(HART.has(o)){frei[o]--;frei.alle--}}
  for(const b of folge){if(out.length>=n)break;const o=ortVon(b.name);
    if(HART.has(o)){if(!(frei[o]>0)||!(frei.alle>0))continue;frei[o]--;frei.alle--}out.push(b)}
  for(const t of [R.themen[gebietNr(R,nr).art],R.themen.lichtung,...Object.values(R.themen)])for(const b of t?.bauwerk??[]){
    if(out.length>=n)break;
    if(!istHart(b.name)&&!out.some(x=>x.name===b.name))out.push(b)}
  return out;
}
/* Kleine Dinge, die ans Wasser gehören, entstehen in Regel 4 nur in Gebieten mit Wasser */
const wasserDing=name=>VORLIEBE[name]==='wasser'||WASSERTIER.has(name);
function kleineMitOrt(R,nr,liste){
  const {gx,gy}=lageDerWelt(nr+1)[nr];
  if(orteImGebiet(gx,gy).wasser)return liste;
  const l=liste.filter(d=>!wasserDing(d.name));
  return l.length?l:liste;
}

/* Die drei Bauwerke eines Gebiets in ihrer Reihenfolge (Bauplatz 0, 1, 2). Steht fest, bevor sie begonnen werden.
   Gebraucht in Regel 3, damit nur die Bauplätze Platz für ein Feld bekommen, auf die ein Bauwerk mit Feld kommt. */
export function bauwerkeImGebiet(version,nr,welt=STANDARDWELT){
  const R=regel(version,welt),merk=new Map();
  if(!R.themen)return [0,1,2].map(rest=>dingAufPlatz(R,R.plaetze[0],nr*(R.bauwerkeProGebiet+1)+rest).name);
  return Array.from({length:R.bauwerkeProGebiet},(_,rest)=>bauwerkThema(R,nr,rest,merk).name);
}

/* Was als Nächstes auf einem Platz entsteht. s: Zustand des Platzes, nr: Gebiet, in dem es begonnen wird.
   zaehlen=false: nur nachsehen (für Baustellen, die noch nicht begonnen sind). */
function naechstesDing(R,s,nr,merk,zaehlen=true){
  if(!R.themen)return dingAufPlatz(R,s.p,s.j);
  if(s.p.art==='bauwerk'){
    const proGebiet=R.bauwerkeProGebiet+1,g=Math.floor(s.j/proGebiet),rest=s.j%proGebiet;
    if(rest===R.bauwerkeProGebiet)return {...R.pfad,art:'pfad',gebiet:g};
    return bauwerkThema(R,g,rest,merk);
  }
  const art=gebietNr(R,nr).art,roh=R.themen[art]?.[s.p.art]??R[s.p.art],liste=R.orte?kleineMitOrt(R,nr,roh):roh,n=liste.length;
  const text=art==='lichtung'&&!R.startFrei?s.p.platz:`${s.p.platz}|${art}`;
  let k=s.zaehler[art]??0,d=runde(liste,text,Math.floor(k/n))[k%n];
  /* Beim Wechsel in ein anderes Gebiet nicht dasselbe wie zuletzt (z. B. Seerosen am Fluss und am See) */
  if(d.name===s.letzter){k++;d=runde(liste,text,Math.floor(k/n))[k%n]}
  if(zaehlen)s.zaehler[art]=k+1;
  return {...d,art:s.p.art,gebiet:null};
}

/* Welche Arten von Check-in ein Eintrag zählt (Regel mit Quellen, Paket 34). Reihenfolge fest: Vorhaben, Gedanke, Stimmung. */
export const quellenVon=e=>[
  (e?.erledigt?.length??0)>0&&'vorhaben',
  typeof e?.gedanke==='string'&&e.gedanke.trim()&&'gedanke',
  e?.stimmung!=null&&'stimmung'].filter(Boolean);

/* Die Plätze mit den Gewichten einer Quelle: Anteil der Art, geteilt nach dem Gewicht der Plätze dieser Art */
const gewichteCache=new WeakMap();
function plaetzeFuer(R,quelle){
  let m=gewichteCache.get(R);if(!m){m={};gewichteCache.set(R,m)}
  if(m[quelle])return m[quelle];
  const summe={};for(const p of R.plaetze)summe[p.art]=(summe[p.art]??0)+p.gewicht;
  return m[quelle]=R.plaetze.map(p=>({p,gewicht:(R.quellen[quelle][p.art]??0)*p.gewicht/summe[p.art]}));
}

/* Welche Plätze die Schritte eines Tages treffen. eintrag: der Eintrag des Tages (oder bei alten Regeln eine Anzahl).
   Alte Regeln: jede erledigte Aktivität ein Schritt, höchstens maxSchritteProTag. Regel mit Quellen: je Art ein Schritt,
   der Zufall hängt an Datum und Art ("JJJJ-MM-TT|gedanke"), ein Nachtrag fügt also nur seinen Schritt hinzu. */
export function schritteAmTag(R,tag,eintrag){
  if(R.quellen)return quellenVon(eintrag).slice(0,R.maxSchritteProTag).map(q=>nachGewicht(plaetzeFuer(R,q),zahlAus(`${tag}|${q}`)).p);
  const anzahl=typeof eintrag==='number'?eintrag:new Set(eintrag?.erledigt??[]).size;
  const n=Math.min(R.maxSchritteProTag,anzahl), r=[];
  for(let k=0;k<n;k++)r.push(nachGewicht(R.plaetze,zahlAus(`${tag}|${k}`)));
  return r;
}

/* stand: wie in data/modell.js. heute: Tagesschlüssel des logischen Tages (Tagesgrenze 4 Uhr). */
/* Welche Karte zu einem Stand gehört. Regel 3 ohne gespeicherten Start (sollte nur kurz nach dem ersten Start sein,
   bevor ort.js ihn zieht) nimmt einen festen Ersatzstart. */
export const ERSATZSTART=Object.freeze({x:219,y:3848});
export function karteVon(stand){
  const R=regelVon(stand?.wachstum);
  if(!R.startFrei)return {start:null,felder:true};
  const k={start:stand?.wachstum?.start??ERSATZSTART,felder:false};
  /* Seit v161 (Regel 6): die Gebiete, die beim Wechsel schon offen waren, bleiben ohne die neuen Landschaften. Das erste Gebiet immer:
     dort muss Platz für die ersten Häuser sein, und jede Welt beginnt vertraut. */
  if(R.lande)return {...k,lande:true,alt:Math.max(1,stand?.wachstum?.altGebiete??1)};
  return R.merkmale?{...k,merkmale:R.merkmale,...(R.flut>1?{flut:R.flut}:{})}:k;
}
/* Welche Welt ein Stand hat. Fehlt das Feld, gilt die Standardwelt (Paket 11a). */
export const weltVon=stand=>stand?.wachstum?.welt??STANDARDWELT;

/* Paket 22: das erste Haus als Geschenk aus dem Onboarding. Es steht schon fertig im ersten Gebiet, ohne Eintrag,
   und zählt nicht zu den drei Bauwerken eines Gebiets (der Rhythmus bis zum Pfad bleibt gleich). Es ist der Leitbau der Welt,
   derselbe wie auf der Weltkachel. Gespeichert wird nur der Merker wachstum.geschenk, er gilt in jeder Welt, auch nach Umzug
   und neuem Startpunkt. Nur Welten mit eigenem Start (Regel 3 und die anderen Welten) bekommen es, dort hat es einen eigenen Bauplatz. */
export const GESCHENK=Object.freeze({standard:'Hütte mit Kamin',fantasy:'Feenturm',urzeit:'Höhle am Hang',meer:'Pfahlhaus'});
export const GESCHENK_ID='geschenk-3';            // Bauplatz 3 im ersten Gebiet (0 bis 2 sind die drei Bauwerke)
const mitGeschenk=(neu,alt)=>neu&&alt?.geschenk?{...neu,geschenk:true}:neu;

export function berechneWelt(stand,heute=logischerTag()){
  const welt=weltVon(stand), version=stand?.wachstum?.regelVersion??aktuelleRegelVon(welt), R=regel(version,welt);
  setzeKarte(karteVon(stand));
  const eintraege=stand?.eintraege??{};
  const tage=Object.keys(eintraege).filter(k=>k<heute).sort();

  const gebiete=[{nr:0,...gebietNr(R,0),geoeffnetAm:null}];   // das erste Gebiet ist immer da
  const fertig=[],merk=new Map();
  const geschenk=!!stand?.wachstum?.geschenk&&!!R.startFrei&&!!GESCHENK[welt];
  if(geschenk)fertig.push({id:GESCHENK_ID,platz:'bauwerk',art:'bauwerk',name:GESCHENK[welt],gebiet:0,begonnenAm:null,fertigAm:null,geschenk:true});
  const plaetze=R.plaetze.map(p=>({p,j:0,schritte:0,begonnenAm:null,gebiet:null,ding:null,zaehler:{},letzter:null}));
  const offenAm=tag=>{let g=0;for(const x of gebiete)if(x.geoeffnetAm==null||x.geoeffnetAm<=tag)g=x.nr;return g};
  let schritteGesamt=0;

  for(const tag of tage){
    const treffer=schritteAmTag(R,tag,eintraege[tag]);
    for(const p of treffer){
      const s=plaetze.find(x=>x.p===p);
      if(!s.ding){
        const offen=offenAm(tag);
        s.ding=naechstesDing(R,s,offen,merk);
        s.begonnenAm=tag;s.gebiet=s.ding.gebiet??offen;
      }
      const ding=s.ding;
      s.schritte++;schritteGesamt++;
      if(s.schritte>=ding.schritte){
        fertig.push({id:`${p.platz}-${s.j}`,platz:p.platz,art:ding.art,name:ding.name,gebiet:s.gebiet,begonnenAm:s.begonnenAm,fertigAm:tag,...(ding.herde?{herde:true}:{})});
        if(ding.art==='pfad'){const nr=s.gebiet+1;gebiete.push({nr,...gebietNr(R,nr),geoeffnetAm:naechsterTag(tag)})}
        if(ding.art!=='pfad')s.letzter=ding.name;
        s.j++;s.schritte=0;s.begonnenAm=null;s.gebiet=null;s.ding=null;
      }
    }
  }
  const aktuellesGebiet=gebiete.at(-1).nr;

  const heuteTreffer=new Set(schritteAmTag(R,heute,eintraege[heute]).map(p=>p.platz));
  const baustellen=plaetze.map(s=>{
    const d=s.ding??naechstesDing(R,s,aktuellesGebiet,merk,false), st=stufeAus(s.schritte,d.schritte,d.stufen);
    return {id:`${s.p.platz}-${s.j}`,platz:s.p.platz,art:d.art,name:d.name,
      gebiet:s.gebiet??d.gebiet??aktuellesGebiet,schritte:s.schritte,noetig:d.schritte,
      stufe:st,stufeName:st==null?null:d.stufen[st],begonnenAm:s.begonnenAm,inArbeit:heuteTreffer.has(s.p.platz),...(d.herde?{herde:true}:{})};
  });
  return {heute,welt,regelVersion:version,startFrei:!!R.startFrei,orte:!!R.orte,start:R.startFrei?karteVon(stand).start:null,
    gebiete,aktuellesGebiet,baustellen,fertig,inArbeit:[...heuteTreffer],schritteGesamt,...(geschenk?{geschenk:true}:{})};
}

/* Eine Welt nach Regel 1, die noch im ersten Gebiet ist, sieht nach Regel 2 genau gleich aus.
   Sie wechselt deshalb auf Regel 2, damit ihre späteren Gebiete eigene Landschaften bekommen.
   Gibt den neuen Wachstums-Wert zurück oder null, wenn sich nichts ändert. Der Aufrufer speichert ihn. */
export function hebeRegelAn(stand,heute=logischerTag(),zufall=null){
  const neu=hebeRegelAnOhneFruehere(stand,heute,zufall),frueher=stand?.wachstum?.frueher;
  return mitGeschenk(neu&&frueher?{...neu,frueher}:neu,stand?.wachstum);   // die gemerkten anderen Welten (Paket 16) und das Geschenk bleiben
}
/* Seit v161 (Nutzer 2026-12-23: "Nur neue Gebiete"): kommt eine Standardwelt zu den neuen Landschaften, merkt sie sich, wie viele Gebiete
   schon offen sind. Die sehen danach genauso aus wie vorher. Eins ist immer alt, das steht darum nicht im Speicher. */
function altGebieteVon(stand,heute,alt,neu){
  if(!neu.lande)return {};
  const n=alt.lande?stand.wachstum.altGebiete??1:berechneWelt(stand,heute).gebiete.length;
  return n>1?{altGebiete:n}:{};
}
function hebeRegelAnOhneFruehere(stand,heute,zufall){
  const welt=weltVon(stand), AKTUELL=aktuelleRegelVon(welt), v=stand?.wachstum?.regelVersion??AKTUELL;
  /* Andere Welten (Paket 11a) beginnen schon mit eigenem Start. Es fehlt höchstens der Start. Die Welt bleibt im Ergebnis stehen. */
  /* Paket 25 (Beta): Eine Welt mit eigenem Start wächst ab jetzt nach der neuesten Regel derselben Art (Sinn der Orte).
     Start und Welt bleiben, die Dinge ordnen sich neu. */
  if(v<AKTUELL&&stand?.wachstum?.start&&regel(v,welt).startFrei&&regel(AKTUELL,welt).startFrei)
    return welt===STANDARDWELT?{regelVersion:AKTUELL,start:{...stand.wachstum.start},...altGebieteVon(stand,heute,regel(v,welt),regel(AKTUELL,welt))}:{welt,regelVersion:AKTUELL,start:{...stand.wachstum.start}};
  if(welt!==STANDARDWELT){
    if(stand?.wachstum?.start||!zufall||!regel(v,welt).startFrei)return null;
    return {welt,regelVersion:regel(AKTUELL,welt).startFrei?Math.max(AKTUELL,v):v,start:waehleStart(zufall)};
  }
  /* Regel 3 (Paket 10d): Eine Welt ganz ohne Einträge ist noch leer und darf neu beginnen, an einer eigenen Stelle.
     Eine Welt nach Regel 3 ohne Start bekommt ihren Start. zufall fehlt: kein Start ziehen (nur prüfen). */
  const leer=!Object.values(stand?.eintraege??{}).some(e=>(e.erledigt??[]).length);
  if(AKTUELL>=3&&(v>=3?!stand?.wachstum?.start:leer)){
    if(!zufall)return null;
    return {regelVersion:Math.max(AKTUELL,v),start:waehleStart(zufall)};
  }
  if(v!==1||AKTUELL<2)return null;
  const w=berechneWelt(stand,heute);
  if(w.gebiete.length>1)return null;
  return {regelVersion:2};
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

/* Paket 11a: Das Wachstum für eine gewählte Welt. Nur für eine Welt, in der noch nichts gewachsen ist (Weltwahl beim ersten Start).
   Ein schon gezogener Start bleibt: Er ist nur eine Stelle auf derselben Weltkarte. Die Standardwelt bekommt kein Feld welt. */
export function wachstumFuerWelt(wachstum,welt=STANDARDWELT){
  const start=wachstum?.start?{start:{...wachstum.start}}:{};
  const regelVersion=aktuelleRegelVon(welt);
  regel(regelVersion,welt);   // unbekannte Welt: Fehler, statt still etwas Falsches zu speichern
  return mitGeschenk(welt===STANDARDWELT?{regelVersion,...start}:{welt,regelVersion,...start},wachstum);
}

/* Paket 16: Umzug in eine andere Welt. Einträge und Ziele bleiben, sie liegen nicht im Wachstum.
   Die Welt, aus der man auszieht, wird unter frueher gemerkt (Regelversion und Start). Zieht man später zurück,
   gilt wieder genau das, und die Landschaft sieht aus wie vorher. Eine Welt, in der man noch nie war,
   bekommt die aktuelle Regel und einen neuen zufälligen Start. Die Standardwelt bekommt nie ein Feld welt. */
export function umzug(wachstum,ziel,zufall){
  const von=wachstum?.welt??STANDARDWELT;
  regel(aktuelleRegelVon(ziel),ziel);                  // unbekannte Welt: Fehler
  if(von===ziel)return wachstum;
  const {frueher={},welt:_w,geschenk:_g,...jetzt}=wachstum??{};
  const gemerkt={...frueher,[von]:{regelVersion:jetzt.regelVersion??aktuelleRegelVon(von),...(jetzt.start?{start:{...jetzt.start}}:{}),...(jetzt.altGebiete?{altGebiete:jetzt.altGebiete}:{})}};
  const alt=gemerkt[ziel];delete gemerkt[ziel];
  const basis=alt?(ziel===STANDARDWELT?{...alt}:{welt:ziel,...alt}):wachstumFuerWelt({start:waehleStart(zufall)},ziel);
  return mitGeschenk({...basis,frueher:gemerkt},wachstum);
}

/* Paket 16: Welt neu beginnen. Neuer Start in derselben Welt, die gemerkten anderen Welten bleiben. */
export function neuBeginnen(wachstum,zufall){
  const neu=wachstumFuerWelt({start:waehleStart(zufall)},wachstum?.welt??STANDARDWELT);
  return mitGeschenk(wachstum?.frueher?{...neu,frueher:wachstum.frueher}:neu,wachstum);
}
