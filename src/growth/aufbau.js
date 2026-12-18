/* Paket 34: Nachträgliches baut sich auf. Reine Funktionen ohne DOM.

   Die Welt wird aus den Einträgen berechnet und ändert sich nicht dadurch. Nur die Karte zeigt neu Fertiges nacheinander,
   wenn viel auf einmal dazukommt (nach einer neuen Regel, einem langen Nachtrag, einem Einspielen).

   Merker je Welt in der Meta (aufbau: {Welt: {gesehen, reihe, start, dauer}}):
   - gesehen: Schlüssel "id|Name" der fertigen Dinge, die schon zu sehen waren. Der Name gehört dazu, weil ein Platz nach einer
     neuen Regel ein anderes Ding tragen kann.
   - reihe: was gerade entsteht, in der Reihenfolge, in der es fertig wurde. Jedes Ding hat einen gleich langen Abschnitt
     (dauer / Anzahl): davor ist es noch nicht da, darin wächst es durch seine Stufen, danach steht es fertig.
   Höchstens AUFBAU_SOFORT neue Dinge (ein normaler Morgen) erscheinen sofort. Kommt mehr dazu, entsteht alles Offene
   nacheinander, je AUFBAU_JE, zusammen höchstens AUFBAU_MAX. Kommt während einer Reihe etwas dazu, beginnt sie mit dem Rest neu. */

export const AUFBAU_SOFORT=3;
export const AUFBAU_JE=20*60000;
export const AUFBAU_MAX=6*3600000;

export const schluessel=f=>`${f.id}|${f.name}`;
const zaehlt=f=>!f.geschenk;

/* Wie weit ein Ding der Reihe ist: null (noch nicht da), 0 bis unter 1 (wächst) oder 1 (fertig) */
function anteil(m,i,jetzt){
  if(!m.reihe.length)return 1;
  const teil=m.dauer/m.reihe.length,a=m.start+i*teil;
  if(jetzt<a)return null;
  return Math.min(1,(jetzt-a)/teil);
}

/* alt: der gespeicherte Merker dieser Welt (oder nichts). basis: Schlüssel, die als gesehen gelten, wenn es noch keinen Merker gibt
   (nach dem Heben auf eine neue Regel die Welt von vorher). Ohne beides gilt alles Fertige als gesehen.
   Gibt {merker, welt, laeuft, naechste} zurück: der neue Merker (zum Speichern), die Welt für die Karte, ob gerade etwas entsteht,
   und wann sich das nächste Mal etwas ändert (ms, oder null). */
export function aufbau(alt,welt,jetzt,basis=null){
  const fertig=welt.fertig.filter(zaehlt),keys=fertig.map(schluessel),da=new Set(keys);
  const m=alt&&Array.isArray(alt.gesehen)&&Array.isArray(alt.reihe)
    ?{gesehen:alt.gesehen.filter(k=>da.has(k)),reihe:alt.reihe.filter(k=>da.has(k)),start:+alt.start||0,dauer:+alt.dauer||0}
    :{gesehen:(basis??keys).filter(k=>da.has(k)),reihe:[],start:0,dauer:0};
  if(alt&&m.reihe.length!==alt.reihe.length&&m.reihe.length)m.dauer=Math.min(AUFBAU_MAX,m.reihe.length*AUFBAU_JE);
  /* Fertig Gewordenes aus der Reihe ist ab jetzt gesehen */
  const fertigeDerReihe=m.reihe.filter((k,i)=>anteil(m,i,jetzt)===1);
  if(fertigeDerReihe.length===m.reihe.length){m.gesehen.push(...m.reihe);m.reihe=[];m.start=0;m.dauer=0}
  const bekannt=new Set([...m.gesehen,...m.reihe]),neu=keys.filter(k=>!bekannt.has(k));
  if(neu.length){
    if(!m.reihe.length&&neu.length<=AUFBAU_SOFORT)m.gesehen.push(...neu);
    else{
      const fertigJetzt=new Set(fertigeDerReihe);
      m.gesehen.push(...fertigeDerReihe);
      /* Was schon wächst, wächst weiter vorn in der Reihe. Die Reihenfolge folgt dem Fertigwerden in der Welt. */
      const offen=new Set([...m.reihe.filter(k=>!fertigJetzt.has(k)),...neu]);
      m.reihe=keys.filter(k=>offen.has(k));m.start=jetzt;m.dauer=Math.min(AUFBAU_MAX,m.reihe.length*AUFBAU_JE);
    }
  }
  /* Die Welt für die Karte: Dinge der Reihe fehlen noch oder wachsen (aufbau: Anteil von 0 bis unter 1) */
  const stelle=new Map(m.reihe.map((k,i)=>[k,i]));
  let naechste=null;
  const zeige=[];
  for(const f of welt.fertig){
    const i=zaehlt(f)?stelle.get(schluessel(f)):undefined;
    if(i===undefined){zeige.push(f);continue}
    const p=anteil(m,i,jetzt);
    if(p===null)continue;
    zeige.push(p<1?{...f,aufbau:p}:f);
  }
  if(m.reihe.length){const teil=m.dauer/m.reihe.length,schon=Math.max(0,jetzt-m.start);naechste=m.start+(Math.floor(schon/teil)+1)*teil}
  return {merker:m,welt:{...welt,fertig:zeige},laeuft:m.reihe.length>0,naechste};
}

/* Die Stufe, die ein wachsendes Ding zeigt: von der ersten bis zur vorletzten, die letzte erst, wenn es fertig ist */
export const aufbauStufe=(p,letzte)=>Math.max(0,Math.min(letzte-1,Math.floor(p*letzte)));
