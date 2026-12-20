/* Paket 36: Wetter. Gleich auf jedem Gerät, passt zur Jahreszeit und zur Welt, springt nicht. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wetterVon,tageswetter,stelleWetter,festesWetter,FELDER,ARTEN} from '../src/canvas/wetterlage.js';
import {jahreszeit} from '../src/canvas/tageszeit.js';

const tage=(von,anzahl)=>Array.from({length:anzahl},(_,i)=>new Date(von.getFullYear(),von.getMonth(),von.getDate()+i,12));
const zaehle=(liste)=>liste.reduce((m,a)=>(m[a]=(m[a]??0)+1,m),{});

test('dasselbe Datum ergibt dasselbe Wetter',()=>{
  const d=new Date(2027,3,14,15,20);
  assert.deepEqual(wetterVon(d,'standard'),wetterVon(new Date(+d),'standard'));
});

test('alle Werte zwischen 0 und 1, über zwei Jahre in allen Welten',()=>{
  for(const w of ['standard','fantasy','urzeit','meer'])for(const t of tage(new Date(2026,0,1),730).filter((_,i)=>i%3===0))
    for(const h of [0,1,5,9.5,13,17.25,21,23.9]){
      const v=wetterVon(new Date(t.getFullYear(),t.getMonth(),t.getDate(),Math.floor(h),(h%1)*60),w);
      for(const f of FELDER)assert.ok(v[f]>=0&&v[f]<=1,`${w} ${t.toDateString()} ${h}: ${f}=${v[f]}`);
    }
});

test('Lichtung: meist freundlich, aber es gibt ganze Regentage, Gewitter vor allem im Sommer',()=>{
  const jahr=tage(new Date(2026,0,1),365*4).map(d=>[d,tageswetter(d,'standard')]);
  const alle=zaehle(jahr.map(x=>x[1]));
  const n=jahr.length,freundlich=(alle.klar+alle.wolkig)/n;
  assert.ok(freundlich>.5,`klar oder wolkig an ${Math.round(freundlich*100)} Prozent der Tage`);
  assert.ok(alle.landregen>20,`Regentage: ${alle.landregen}`);
  const sommer=jahr.filter(([d])=>jahreszeit(d).sommer>.9),gewSommer=sommer.filter(x=>x[1]==='gewitter').length/sommer.length;
  const winter=jahr.filter(([d])=>jahreszeit(d).winter>.9),gewWinter=winter.filter(x=>x[1]==='gewitter').length/winter.length;
  assert.ok(gewSommer>.08&&gewWinter===0,`Gewitter Sommer ${gewSommer.toFixed(2)}, Winter ${gewWinter.toFixed(2)}`);
  assert.ok(winter.some(x=>x[1]==='schnee'),'Schnee im Winter');
  assert.ok(!jahr.some(([d,a])=>a==='schnee'&&jahreszeit(d).winter<.3),'kein Schnee im Sommer');
});

test('Schneetage sind dieselben wie beim Schneefall von früher',()=>{
  for(const d of tage(new Date(2027,0,1),45)){
    const fiel=[8,11,14,17,20].some(h=>jahreszeit(new Date(d.getFullYear(),d.getMonth(),d.getDate(),h)).schneefall>.05);
    if(fiel)assert.equal(tageswetter(d,'standard'),'schnee',d.toDateString());
  }
});

test('Urzeit und Meer: kein Schnee, eigene Wetter',()=>{
  const u=zaehle(tage(new Date(2026,0,1),730).map(d=>tageswetter(d,'urzeit'))),m=zaehle(tage(new Date(2026,0,1),730).map(d=>tageswetter(d,'meer')));
  assert.ok(!u.schnee&&!m.schnee);
  assert.ok(u.sandsturm>50,`Sandstürme ${u.sandsturm}`);
  assert.ok(m.boeen>20&&m.nebel>40,`Böen ${m.boeen}, Seenebel ${m.nebel}`);
  for(const a of Object.keys(u))assert.ok(ARTEN.urzeit.includes(a),a);
  for(const a of Object.keys(m))assert.ok(ARTEN.meer.includes(a),a);
});

/* nachRegen darf schneller gehen: setzt ein neuer Schauer ein, verblasst der Regenbogen in wenigen Minuten */
test('kein Sprung: von Minute zu Minute ändert sich wenig, auch um Mitternacht',()=>{
  for(const w of ['standard','urzeit','meer'])for(const t of tage(new Date(2026,5,1),120)){
    let alt=wetterVon(new Date(new Date(t.getFullYear(),t.getMonth(),t.getDate(),0,0,0)-6e4),w);
    for(let m=0;m<24*60;m+=2){
      const v=wetterVon(new Date(t.getFullYear(),t.getMonth(),t.getDate(),0,m),w);
      for(const f of FELDER)if(f!=='schnee')assert.ok(Math.abs(v[f]-alt[f])<(f==='nachRegen'?.25:.08),`${w} ${t.toDateString()} ${m} min: ${f} ${alt[f].toFixed(3)} nach ${v[f].toFixed(3)}`);
      alt=v;
    }
  }
});

test('Regenbogen-Zeit kommt nach dem Regen, nicht im Regen',()=>{
  let gesehen=0;
  for(const t of tage(new Date(2026,3,1),200))for(let h=6;h<21;h+=.25){
    const v=wetterVon(new Date(t.getFullYear(),t.getMonth(),t.getDate(),Math.floor(h),(h%1)*60),'standard');
    if(v.nachRegen>.5){gesehen++;assert.ok(v.regen<.35,`${t.toDateString()} ${h}: Regen ${v.regen.toFixed(2)} bei nachRegen ${v.nachRegen.toFixed(2)}`)}
  }
  assert.ok(gesehen>50,`Zeiten nach dem Regen: ${gesehen}`);
});

test('nach dem Check-in ist der Tag heller',()=>{
  const d=new Date(2026,6,1,12);
  for(let i=0;i<60;i++){const x=new Date(+d+i*864e5);const a=wetterVon(x,'standard'),b=wetterVon(x,'standard',{aufgerissen:true});
    assert.ok(b.wolken<=a.wolken&&b.regen<=a.regen)}
});

test('Werkstatt stellt ein festes Wetter und gibt es wieder frei',()=>{
  stelleWetter('gewitter');
  const v=wetterVon(new Date(2026,0,3,9),'standard');
  assert.equal(v.art,'gewitter');assert.equal(v.gewitter,1);
  stelleWetter(null);
  assert.notEqual(wetterVon(new Date(2026,0,3,9),'standard').gewitter,1);
  assert.equal(festesWetter('schnee','meer').schnee,0);
});
