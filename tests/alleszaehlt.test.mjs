/* Tests für Paket 34, Alles zählt (Regel 5 der Standardwelt, Regel 3 der anderen Welten).
   Aufruf: node --test tests/alleszaehlt.test.mjs   Mit TEMPO=1 druckt der Tempo-Test seine Zahlen. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {leererStand} from '../src/data/modell.js';
import {beispielStand} from '../src/data/beispiel.js';
import {berechneWelt,schritteAmTag,quellenVon,wachstumFuerWelt} from '../src/growth/welt.js';
import {regel,QUELLEN,MEER_QUELLEN,AKTUELLE_REGEL} from '../src/growth/katalog.js';
import {tagPlus} from '../src/growth/tag.js';
import {mulberry32} from '../src/growth/zufall.js';

const IDS=leererStand().aktivitaeten.map(a=>a.id);
const eintrag=(datum,{n=0,stimmung=null,gedanke=''}={})=>({datum,stimmung,erledigt:IDS.slice(0,n),gedanke,geaendert:'2027-01-01T00:00:00.000Z'});
const WELTEN=['standard','fantasy','urzeit','meer'];

test('Quellen eines Eintrags: Vorhaben, Gedanke, Stimmung, in dieser Reihenfolge',()=>{
  assert.deepEqual(quellenVon(undefined),[]);
  assert.deepEqual(quellenVon(eintrag('2027-01-01')),[]);
  assert.deepEqual(quellenVon(eintrag('2027-01-01',{stimmung:0})),['stimmung'],'Stimmung 0 zählt auch');
  assert.deepEqual(quellenVon(eintrag('2027-01-01',{gedanke:'   '})),[],'nur Leerzeichen ist kein Gedanke');
  assert.deepEqual(quellenVon(eintrag('2027-01-01',{n:5,stimmung:3,gedanke:'Hallo'})),['vorhaben','gedanke','stimmung']);
});

test('Je Art ein Schritt: viele Vorhaben zählen einmal, höchstens 3 am Tag',()=>{
  const R=regel(5);
  assert.equal(schritteAmTag(R,'2027-01-01',eintrag('2027-01-01',{n:1})).length,1);
  assert.equal(schritteAmTag(R,'2027-01-01',eintrag('2027-01-01',{n:7})).length,1);
  assert.equal(schritteAmTag(R,'2027-01-01',eintrag('2027-01-01',{stimmung:2})).length,1);
  assert.equal(schritteAmTag(R,'2027-01-01',eintrag('2027-01-01',{n:7,stimmung:2,gedanke:'x'})).length,3);
  /* Der Schritt einer Art hängt nicht an den anderen: ein Nachtrag fügt nur hinzu */
  const nur=schritteAmTag(R,'2027-01-01',eintrag('2027-01-01',{n:2}))[0];
  const alle=schritteAmTag(R,'2027-01-01',eintrag('2027-01-01',{n:2,stimmung:1,gedanke:'x'}));
  assert.equal(alle[0],nur);
});

test('Jede Art hat ihre Lieblingsrichtung, alles bleibt möglich (auch mit zwei Tierplätzen in der Urzeit)',()=>{
  for(const welt of WELTEN){
    const R=regel(AKTUELLE_REGEL[welt],welt),Q=welt==='meer'?MEER_QUELLEN:QUELLEN;   // seit Paket 29: im Meer öfter Tiere
    assert.equal(R.quellen,Q);
    for(const [q,an] of Object.entries(Q)){
      const e={vorhaben:{n:1},gedanke:{gedanke:'x'},stimmung:{stimmung:2}}[q], zaehl={};
      for(let i=0;i<20000;i++){const t=tagPlus('2020-01-01',i);for(const p of schritteAmTag(R,t,eintrag(t,e)))zaehl[p.art]=(zaehl[p.art]??0)+1}
      for(const [art,prozent] of Object.entries(an)){
        const ist=(zaehl[art]??0)/200;
        assert.ok(Math.abs(ist-prozent)<1.5,`${welt}, ${q}, ${art}: ${ist.toFixed(1)} % statt ${prozent} %`);
      }
    }
  }
});

test('Ein Tag nur mit Stimmung bringt etwas, ohne Schreiben wachsen trotzdem Pflanzen',()=>{
  const s=leererStand();s.wachstum.start={x:219,y:3848};
  for(let i=0;i<120;i++){const k=tagPlus('2027-01-01',i);s.eintraege[k]=eintrag(k,{stimmung:i%5,n:i%3?1:0})}
  const w=berechneWelt(s,tagPlus('2027-01-01',120));
  assert.equal(w.schritteGesamt,120+80);
  assert.ok(w.fertig.some(f=>f.art==='pflanze'),'Pflanzen ohne einen einzigen Gedanken');
  assert.ok(w.fertig.some(f=>f.art==='ueberraschung')&&w.fertig.some(f=>f.art==='tier')&&w.fertig.some(f=>f.art==='bauwerk'));
});

test('Nachtrag: was fertig war, bleibt fertig, höchstens früher',()=>{
  const s=beispielStand({tage:200,saat:4}),heute='2026-12-09';
  const vorher=berechneWelt(s,heute);
  /* an zehn alten Tagen nachträglich etwas schreiben */
  const tage=Object.keys(s.eintraege).sort().filter(k=>!s.eintraege[k].gedanke.trim()).slice(0,10);
  for(const k of tage)s.eintraege[k]={...s.eintraege[k],gedanke:'Nachgetragen.'};
  const nachher=berechneWelt(s,heute);
  assert.equal(nachher.schritteGesamt,vorher.schritteGesamt+tage.length);
  const fertigAm=new Map(nachher.fertig.map(f=>[f.id,f]));
  for(const f of vorher.fertig){
    const n=fertigAm.get(f.id);
    assert.ok(n,`${f.name} ist nicht mehr fertig`);
    assert.ok(f.fertigAm==null||n.fertigAm<=f.fertigAm,`${f.name} ist später fertig`);
  }
});

test('Heute zeigt sich als Arbeit, fertig erst morgen',()=>{
  const s=leererStand();s.wachstum.start={x:219,y:3848};
  s.eintraege['2027-01-01']=eintrag('2027-01-01',{n:1,stimmung:2,gedanke:'x'});
  const w=berechneWelt(s,'2027-01-01');
  assert.equal(w.schritteGesamt,0);
  assert.ok(w.inArbeit.length>=1&&w.inArbeit.length<=3);
  assert.equal(berechneWelt(s,'2027-01-02').schritteGesamt,3);
});

/* Tempo (Nutzer, 2026-12-18): an einem typischen Tag mit Stimmung und einem Vorhaben, manchmal einem Gedanken, soll die Welt
   schneller wachsen als nach Regel 4 mit einem Vorhaben am Tag, an sehr vollen Tagen dagegen etwas langsamer. Zahlen mit TEMPO=1. */
function tageBisGebiet(version,machTag,n=3){
  const s=leererStand();s.wachstum={regelVersion:version,start:{x:219,y:3848}};
  const r=mulberry32(9);
  for(let i=0;i<800;i++){const k=tagPlus('2027-01-01',i);s.eintraege[k]=machTag(k,r)}
  const w=berechneWelt(s,tagPlus('2027-01-01',800)), g=w.gebiete[n];
  if(!g)return Infinity;
  return Math.round((new Date(g.geoeffnetAm)-new Date('2027-01-01'))/864e5/n);
}
test('Tempo: typische Tage schneller als vorher, sehr volle etwas langsamer',()=>{
  const typisch=(k,r)=>eintrag(k,{n:1,stimmung:2,gedanke:r()<0.3?'x':''});
  const einVorhaben=(k)=>eintrag(k,{n:1,stimmung:2});
  const voll=(k)=>eintrag(k,{n:3,stimmung:2,gedanke:'x'});
  const z={alt_typisch:tageBisGebiet(4,einVorhaben),neu_typisch:tageBisGebiet(5,typisch),alt_voll:tageBisGebiet(4,voll),neu_voll:tageBisGebiet(5,voll)};
  if(process.env.TEMPO)console.log('Tage je Gebiet',z);
  assert.ok(z.neu_typisch<z.alt_typisch*0.75,JSON.stringify(z));
  assert.ok(z.neu_voll>=z.alt_voll,JSON.stringify(z));
});

/* Feste Prüfsummen für Regel 6, 5 und 3 (standard: Regel 5, standard6: seit v161 mit neuen Landschaften). Ändert sich eine, wächst eine Welt anders: bewusst entscheiden und hier eintragen. */
const SUMMEN={standard:["a6a9a12dba7edfd8","024903424ca42918"],standard6:["a51a918e04bd2ba3","750063778bacc69b"],fantasy:["5243ca9f21dbe318","b7e84f05ec6409ad"],urzeit:["96452713cc217ab8","14a79b2c98e695cd"],meer:["75175b4e1e275b5f","55e44e88abd06f3f"],meer4:["a20131dbd2915698","cb6b36ec2ae1f3ae"],urzeit4:["68185a57b06ada97","801cae1024e11ade"],meer5:["ce5621dc39c0984a","28d687742891bf39"]};
const pruefsumme=w=>createHash('sha256').update(JSON.stringify({g:w.gebiete,f:w.fertig,b:w.baustellen})).digest('hex').slice(0,16);
test('Regel 6, 5 und 3 wachsen fest (je Welt zwei Beispielwelten über 240 Tage)',()=>{
  const jetzt={};
  for(const welt of WELTEN)jetzt[welt]=[3,11].map(saat=>{const s=beispielStand({tage:240,saat});
    s.wachstum={...wachstumFuerWelt(s.wachstum,welt),...(welt==='standard'?{regelVersion:5}:welt==='meer'||welt==='urzeit'?{regelVersion:3}:{})};return pruefsumme(berechneWelt(s,'2026-12-09'))});
  const mit=(welt,v)=>[3,11].map(saat=>{const s=beispielStand({tage:240,saat});s.wachstum={...wachstumFuerWelt(s.wachstum,welt),...(v?{regelVersion:v}:{})};return pruefsumme(berechneWelt(s,'2026-12-09'))});
  /* Seit Paket 29: Meer Regel 4 (Meer 2) hat eigene Summen. Seit Paket 35: Urzeit 4 und Meer 5 mit Herden */
  jetzt.meer4=mit('meer',4);jetzt.standard6=mit('standard');
  jetzt.urzeit4=mit('urzeit');jetzt.meer5=mit('meer');
  assert.deepEqual(jetzt,SUMMEN);
});

/* ---------- Nachträgliches baut sich auf (growth/aufbau.js) ---------- */
import {aufbau,aufbauStufe,schluessel,AUFBAU_JE,AUFBAU_MAX} from '../src/growth/aufbau.js';
const fWelt=n=>({fertig:Array.from({length:n},(_,i)=>({id:`pflanze-a-${i}`,art:'pflanze',name:`P${i}`,fertigAm:tagPlus('2027-01-01',i)}))});
const H=Date.UTC(2027,0,1,12);

test('Aufbau: ohne Merker gilt alles als gesehen, ein normaler Morgen erscheint sofort',()=>{
  const a=aufbau(null,fWelt(10),H);
  assert.equal(a.welt.fertig.length,10);assert.equal(a.laeuft,false);assert.equal(a.merker.gesehen.length,10);
  const b=aufbau(a.merker,fWelt(13),H+1000);
  assert.equal(b.welt.fertig.length,13,'drei neue erscheinen sofort');assert.equal(b.laeuft,false);
});

test('Aufbau: viel Neues entsteht nacheinander, 20 Minuten je Ding, höchstens 6 Stunden',()=>{
  const a=aufbau(null,fWelt(5),H);
  const b=aufbau(a.merker,fWelt(15),H);
  assert.equal(b.laeuft,true);assert.equal(b.merker.reihe.length,10);assert.equal(b.merker.dauer,10*AUFBAU_JE);
  /* am Anfang wächst das erste, die anderen fehlen noch */
  assert.equal(b.welt.fertig.length,6);assert.equal(b.welt.fertig[5].aufbau,0);
  assert.equal(b.naechste,H+AUFBAU_JE);
  /* eine Stunde später: drei fertig, das vierte wächst */
  const c=aufbau(b.merker,fWelt(15),H+3*AUFBAU_JE+AUFBAU_JE/2);
  assert.equal(c.welt.fertig.length,9);assert.equal(c.welt.fertig.filter(f=>f.aufbau!=null).length,1);assert.ok(Math.abs(c.welt.fertig[8].aufbau-.5)<1e-9);
  /* am Ende steht alles, die Reihe ist leer */
  const d=aufbau(c.merker,fWelt(15),H+10*AUFBAU_JE);
  assert.equal(d.welt.fertig.length,15);assert.equal(d.laeuft,false);assert.equal(d.merker.reihe.length,0);assert.equal(d.merker.gesehen.length,15);
  /* sehr viel: höchstens 6 Stunden */
  assert.equal(aufbau(a.merker,fWelt(200),H).merker.dauer,AUFBAU_MAX);
});

test('Aufbau: nach einer neuen Regel gilt die Welt von vorher als gesehen, ein Platz mit neuem Ding ist neu',()=>{
  const vorher=fWelt(8).fertig.map(schluessel);
  const neu=fWelt(8);neu.fertig[2]={...neu.fertig[2],name:'Anders'};
  const a=aufbau(null,neu,H,vorher);
  assert.deepEqual(a.merker.reihe,[],'ein neues Ding erscheint sofort');
  const viel=fWelt(8);for(const f of viel.fertig.slice(0,5))f.name+='x';
  const b=aufbau(null,viel,H,vorher);
  assert.equal(b.merker.reihe.length,5);assert.equal(b.welt.fertig.length,4);
});

test('Aufbau: kommt während einer Reihe etwas dazu, entsteht der Rest mit dem Neuen weiter; Gelöschtes fällt weg',()=>{
  const a=aufbau(null,fWelt(2),H),b=aufbau(a.merker,fWelt(12),H);
  const c=aufbau(b.merker,fWelt(14),H+2*AUFBAU_JE);
  assert.equal(c.merker.gesehen.length,4);assert.equal(c.merker.reihe.length,10);assert.equal(c.merker.start,H+2*AUFBAU_JE);
  const d=aufbau(c.merker,fWelt(6),H+2*AUFBAU_JE);
  assert.ok(d.merker.reihe.every(k=>fWelt(6).fertig.map(schluessel).includes(k)));
});

test('Aufbau: das Geschenk zählt nie, die Stufe bleibt bis zum Schluss unter der letzten',()=>{
  const w={fertig:[{id:'geschenk-3',art:'bauwerk',name:'Hütte mit Kamin',geschenk:true}]};
  assert.deepEqual(aufbau({gesehen:[],reihe:[],start:0,dauer:0},w,H).welt.fertig,w.fertig);
  assert.equal(aufbauStufe(0,3),0);assert.equal(aufbauStufe(.5,3),1);assert.equal(aufbauStufe(.99,3),2);assert.equal(aufbauStufe(.99,1),0);
});
