/* Tests für Paket 25 (Sinn der Orte). Aufruf: node --test tests/orte.test.mjs
   Jedes Bauwerk hat einen Ort. Ein Bauwerk mit hartem Ort (über dem Wasser, am Ufer, an der Küste, im Wasser, an der Teergrube)
   entsteht nur in einem Gebiet, das diesen Ort hat, und steht dort an einer passenden Stelle. Brücken stehen über Wasser.
   Kleine Dinge, die ans Wasser gehören, gibt es nur in Gebieten mit Wasser. Alte Welten wachsen weiter, Format bleibt 2. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {leererStand,FORMAT_VERSION} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung} from '../src/data/format.js';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,hebeRegelAn,bauwerkeImGebiet,wachstumFuerWelt,GESCHENK} from '../src/growth/welt.js';
import {regel,AKTUELLE_REGEL} from '../src/growth/katalog.js';
import {setzeKarte,waehleStart,lageDerWelt,zellenArt,gelaende} from '../src/growth/weltkarte.js';
import {mulberry32} from '../src/growth/zufall.js';
import {planeGebiet,wegZwischen,FELD_AN,VORLIEBE,WASSERTIER} from '../src/canvas/plaetze.js';
import {ORT,HART,ortVon,ortImGebiet,orteImGebiet,passtOrt,brueckeBei,querBei,amWasser,fuss,meidetFels} from '../src/growth/orte.js';

const WELTEN=['standard','fantasy','urzeit','meer'];
const alleNamen=R=>{const n=new Set();for(const t of Object.values(R.themen))for(const b of t.bauwerk)n.add(b.name);return n};

test('Jedes Bauwerk jeder Welt hat einen Ort, nur bekannte Orte',()=>{
  const ORTE=new Set([...HART,'hoehe','tal','wald','fels','offen']);
  for(const w of WELTEN){const R=regel(AKTUELLE_REGEL[w],w);
    for(const n of alleNamen(R))assert.ok(ORT[n],`${w}: ${n} hat keinen Ort`);}
  for(const [n,o] of Object.entries(ORT))assert.ok(ORTE.has(o),`${n}: ${o}`);
  /* Stichproben aus dem Auftrag: Brücke über Wasser, Steg am Wasser, Hütte oben, Haus im Tal */
  assert.equal(ORT['Holzbrücke'],'ueber');assert.equal(ORT['Steg am Fluss'],'ufer');
  assert.equal(ORT['Hütte mit Kamin'],'hoehe');assert.equal(ORT['Scheune'],'tal');assert.equal(ORT['Pfahlhaus'],'imwasser');
});

test('Regeln mit Orten: Standard 4, die anderen Welten 2 (seit Paket 34 auch 5 und 3, seit v161 Standard 6); die alten bleiben wie sie waren',()=>{
  assert.equal(AKTUELLE_REGEL.standard,6);   // seit v161: neue Landschaften
  assert.equal(AKTUELLE_REGEL.fantasy,3);
  assert.equal(AKTUELLE_REGEL.urzeit,4);   // seit Paket 35: Urzeit mit Herden
  assert.equal(AKTUELLE_REGEL.meer,5);   // seit Paket 29 wie Urzeit, seit Paket 35 mit einer Herde je Gebiet
  for(const w of WELTEN){const o=w==='standard'?4:2;assert.ok(regel(o,w).orte);assert.ok(regel(AKTUELLE_REGEL[w],w).orte);assert.ok(!regel(o-1,w).orte)}
});

/* Viele Welten: je Welt sechs Starts mit je 14 Gebieten, so wie die Karte sie plant (Wege zu den Nachbarn, Rand zum Unerforschten) */
function gebieteVon(welt,start,n){
  const R=regel(AKTUELLE_REGEL[welt],welt);setzeKarte({start,felder:false,merkmale:R.merkmale??null,flut:R.flut??1});
  const alle=lageDerWelt(n+1),lage=alle.slice(0,n),nx=alle[n];
  const verb=[...lage.slice(1).map(g=>[lage[g.von],g]),[lage[nx.von],nx]];
  const offen=new Set(lage.map(g=>`${g.gx},${g.gy}`)),sichtbar=(x,y)=>offen.has(`${x},${y}`)||zellenArt(x,y)==null;
  return lage.map(g=>{const wege=verb.filter(([a,b])=>a===g||b===g).map(([a,b])=>wegZwischen(a,b));
    const namen=bauwerkeImGebiet(AKTUELLE_REGEL[welt],g.nr,welt);
    const alleN=g.nr===0?[...namen,GESCHENK[welt]]:namen;
    const orte=alleN.map((n,i)=>i<3?ortVon(n):ortImGebiet(g.gx,g.gy,n));
    return {g,namen:alleN,orte,plan:planeGebiet(g,{sichtbar,wege,regel3:true,feldNoetig:namen.map(x=>!!FELD_AN[x]),geschenk:g.nr===0,orte,namen:alleN})}});
}
const STARTS=Array.from({length:6},(_,i)=>waehleStart(mulberry32(250+i)));

test('Bauwerke mit hartem Ort entstehen nur, wo es den Ort gibt, und nie mehr, als Platz ist',()=>{
  for(const w of WELTEN)for(const s of STARTS){
    const R=regel(AKTUELLE_REGEL[w],w);setzeKarte({start:s,felder:false,merkmale:R.merkmale??null,flut:R.flut??1});
    for(const g of lageDerWelt(14)){const namen=bauwerkeImGebiet(AKTUELLE_REGEL[w],g.nr,w),o=orteImGebiet(g.gx,g.gy);
      assert.equal(namen.length,3);
      const zahl={};for(const n of namen){const ort=ortVon(n);if(!HART.has(ort))continue;
        assert.ok(o[ort],`${w}: ${n} in Gebiet ${g.nr} ohne Ort ${ort}`);zahl[ort]=(zahl[ort]??0)+1}
      for(const [ort,z] of Object.entries(zahl))assert.ok(z<=o.anzahl[ort],`${w}: ${z} mal ${ort} in Gebiet ${g.nr}`);
      assert.ok(Object.values(zahl).reduce((a,b)=>a+b,0)<=o.anzahl.alle);
    }}
});

test('Jedes Bauwerk steht an seinem Ort: Brücken über Wasser, Stege am Ufer, Pfahlhäuser im Wasser',()=>{
  let hart=0,bruecken=0,quer=0;
  for(const w of WELTEN)for(const s of STARTS)for(const {g,namen,orte,plan} of gebieteVon(w,s,14)){
    assert.equal(plan.bauplaetze.length,namen.length);
    plan.bauplaetze.forEach((b,i)=>{const [tx,ty,,ex]=b,X=g.gx*18+tx,Y=g.gy*15+ty,ort=orte[i];
      assert.equal(ex?.ort,ort);
      if(!HART.has(ort))return;hart++;
      assert.ok(!ex.ohneOrt,`${w}: ${namen[i]} in Gebiet ${g.nr} ohne passenden Platz`);
      if(ort==='ueber'){bruecken++;
        if(ex.quer!=null){quer++;assert.equal(querBei(X,Y),ex.quer)}else assert.equal(brueckeBei(X,Y),ex.v);
        return}
      assert.ok(passtOrt(ort,X,Y),`${w}: ${namen[i]} (${ort}) bei ${X},${Y}`);
      if(ort==='ufer'||ort==='imwasser')assert.ok(amWasser(...fuss(X,Y)),`${namen[i]} ohne Wasser`);
    })}
  assert.ok(hart>150,`nur ${hart} Bauwerke mit hartem Ort geprüft`);
  assert.ok(bruecken>=8&&quer>=2,`Brücken: ${bruecken}, quer: ${quer}`);
});

test('Weiche Orte: Hütten stehen im Schnitt höher als Häuser im Tal',()=>{
  let oben=[],unten=[];
  for(const w of ['standard','urzeit','meer'])for(const s of STARTS.slice(0,4))for(const {g,orte,plan} of gebieteVon(w,s,12))
    plan.bauplaetze.forEach((b,i)=>{const h=gelaende(...fuss(g.gx*18+b[0],g.gy*15+b[1])).hoehe;if(orte[i]==='hoehe')oben.push(h);if(orte[i]==='tal')unten.push(h)});
  const m=l=>l.reduce((a,b)=>a+b,0)/l.length;
  assert.ok(oben.length>20&&unten.length>20);
  assert.ok(m(oben)>m(unten)+.05,`oben ${m(oben).toFixed(2)}, unten ${m(unten).toFixed(2)}`);
});

test('Kleine Dinge, die ans Wasser gehören, nur in Gebieten mit Wasser',()=>{
  for(const welt of WELTEN)for(const saat of [3,7]){
    const s=beispielStand({tage:300,saat});if(welt!=='standard')s.wachstum=wachstumFuerWelt(s.wachstum,welt);
    const w=berechneWelt(s,'2026-12-09');
    const R=regel(w.regelVersion,welt);setzeKarte({start:w.start,felder:false,merkmale:R.merkmale??null,flut:R.flut??1});
    const lage=lageDerWelt(w.gebiete.length+1);
    for(const d of [...w.fertig,...w.baustellen]){if(d.art==='bauwerk'||d.art==='pfad'||d.gebiet==null)continue;
      const g=lage[d.gebiet],nassDing=VORLIEBE[d.name]==='wasser'||WASSERTIER.has(d.name);
      if(nassDing&&!orteImGebiet(g.gx,g.gy).wasser)assert.fail(`${welt}: ${d.name} in Gebiet ${d.gebiet} ohne Wasser`)}
  }
});

test('Alte Welten wachsen weiter: Regel 3 wird die aktuelle, Regel 1 der Meereswelt auch, Start und Einträge bleiben, Format 2',()=>{
  const s=beispielStand({tage:120,saat:5});s.wachstum={...s.wachstum,regelVersion:3};
  /* Seit v161 merkt sich die Welt dabei, wie viele Gebiete schon offen waren: die bleiben ohne neue Landschaften */
  assert.deepEqual(hebeRegelAn(s,'2026-12-09',mulberry32(1)),{regelVersion:AKTUELLE_REGEL.standard,start:s.wachstum.start,altGebiete:berechneWelt(s,'2026-12-09').gebiete.length});
  const alt=berechneWelt(s,'2026-12-09'),neu=berechneWelt({...s,wachstum:{...s.wachstum,regelVersion:4}},'2026-12-09');
  assert.equal(neu.schritteGesamt,alt.schritteGesamt);assert.equal(neu.gebiete.length>0,true);
  const m={...s,wachstum:{welt:'meer',regelVersion:1,start:s.wachstum.start}};
  assert.deepEqual(hebeRegelAn(m,'2026-12-09',mulberry32(1)),{welt:'meer',regelVersion:AKTUELLE_REGEL.meer,start:s.wachstum.start});
  /* Eine Sicherung mit Regel 3 liest sich wie vorher */
  const {stand}=leseSicherung(sicherungAlsText(s));assert.equal(stand.wachstum.regelVersion,3);assert.equal(FORMAT_VERSION,2);
  assert.deepEqual(berechneWelt(stand,'2026-12-09'),alt);
});

/* v159, Bild vom iPhone (2026-12-22): ein Kornspeicher halb auf Fels. Häuser suchen Boden ohne Fels unter Haus und Tür. */
test('Häuser stehen nicht auf Fels, Höhlen und Eiswall dürfen',()=>{
  assert.ok(meidetFels('Kornspeicher')&&meidetFels('Berghütte')&&meidetFels('Wassermühle'));
  assert.ok(!meidetFels('Schatzhöhle')&&!meidetFels('Höhle am Hang')&&!meidetFels('Holzbrücke')&&!meidetFels('Triceratops'));
  for(const w of ['standard','fantasy']){let n=0,auf=0;
    for(const s of STARTS)for(const {g,namen,plan} of gebieteVon(w,s,14))plan.bauplaetze.forEach(([tx,ty],i)=>{if(!meidetFels(namen[i]))return;n++;
      let f=0,z=0;for(let y=-.65;y<1.45;y+=.15)for(let x=-.7;x<=1.7;x+=.15){z++;if(gelaende(g.gx*18+tx+x,g.gy*15+ty+y).art==='fels')f++}
      if(f/z>.1)auf++});
    assert.ok(n>150&&auf<=n*.015,`${w}: ${auf} von ${n} Häusern auf Fels`)}
});

/* Feste Prüfsummen für Regel 4 und 2 (Paket 25), Regel 5 und 3 in alleszaehlt.test.mjs. Ändert sich eine, wächst eine Welt anders: bewusst entscheiden und hier eintragen. */
const SUMMEN={standard:['64fa8b19fd673663','a92a26edad5162c3'],fantasy:['b694d6de98318a21','260b6d2e83861575'],urzeit:['2f4129f0bcee20b9','87c3058fd89870b9'],meer:['3b3260ca003e9a3e','93d711a3f220de46']};
const pruefsumme=w=>createHash('sha256').update(JSON.stringify({g:w.gebiete,f:w.fertig,b:w.baustellen})).digest('hex').slice(0,16);
test('Die Regeln mit Orten wachsen fest (je Welt zwei Beispielwelten über 240 Tage)',()=>{
  const jetzt={};
  for(const welt of WELTEN)jetzt[welt]=[3,11].map(saat=>{const s=beispielStand({tage:240,saat});
    s.wachstum=welt==='standard'?{...s.wachstum,regelVersion:4}:{...wachstumFuerWelt(s.wachstum,welt),regelVersion:2};return pruefsumme(berechneWelt(s,'2026-12-09'))});
  assert.deepEqual(jetzt,SUMMEN);
});
