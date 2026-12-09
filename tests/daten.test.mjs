/* Tests für Datenmodell, Sicherungsformat und Zieldatei. Aufruf: node --test tests/daten.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {leererStand,pruefeStand,tagesSchluessel,idAusName,FORMAT_VERSION} from '../src/data/modell.js';
import {sicherungAlsText,leseSicherung,dateiName} from '../src/data/format.js';
import {leseZiele,wendeZieleAn,zieleAlsText} from '../src/data/ziele.js';
import {beispielStand} from '../src/data/beispiel.js';
import {hinweisText} from '../src/ui/sichern.js';

test('Export und Import ergeben denselben Stand',()=>{
  const s=beispielStand({tage:90});
  assert.ok(Object.keys(s.eintraege).length>50);
  const {stand}=leseSicherung(sicherungAlsText(s));
  assert.deepEqual(stand,pruefeStand(s));
});

test('Zweimal hin und zurück ändert nichts',()=>{
  const s=beispielStand();
  const a=leseSicherung(sicherungAlsText(s)).stand;
  const b=leseSicherung(sicherungAlsText(a)).stand;
  assert.deepEqual(a,b);
});

test('Sicherung trägt Versionsnummer und Datum',()=>{
  const roh=JSON.parse(sicherungAlsText(leererStand(),new Date('2026-12-08T10:00:00Z')));
  assert.equal(roh.app,'lichtung');assert.equal(roh.art,'sicherung');
  assert.equal(roh.formatVersion,FORMAT_VERSION);assert.equal(roh.exportiertAm,'2026-12-08T10:00:00.000Z');
  assert.match(dateiName(new Date(2026,11,8)),/^lichtung-sicherung-2026-12-08\.json$/);
});

test('Kaputte und fremde Dateien werden ruhig abgelehnt',()=>{
  assert.throws(()=>leseSicherung('{kaputt'),/nicht lesen/);
  assert.throws(()=>leseSicherung('{"app":"andere"}'),/keine Sicherung/);
  assert.throws(()=>leseSicherung(JSON.stringify({app:'lichtung',art:'ziele'})),/Liste mit Vorhaben/);
  assert.throws(()=>leseSicherung(JSON.stringify({app:'lichtung',art:'sicherung',formatVersion:99,daten:{}})),/neueren Version/);
  const s=JSON.parse(sicherungAlsText(beispielStand()));
  const k=Object.keys(s.daten.eintraege)[0];
  s.daten.eintraege[k].stimmung=7;
  assert.throws(()=>leseSicherung(JSON.stringify(s)),/zwischen 0 und 4/);
});

test('Alte Sicherung (Version 1) wird sauber auf Version 2 umgestellt',()=>{
  /* So sah eine Sicherung aus Paket 2 aus: formatVersion 1, wachstum leer */
  const s=beispielStand({tage:20});
  const {formatVersion,wachstum,...rest}=pruefeStand(s);
  const alt=JSON.stringify({app:'lichtung',art:'sicherung',formatVersion:1,exportiertAm:'2026-12-08T10:00:00.000Z',daten:{...rest,wachstum:null}});
  const {stand,exportiertAm}=leseSicherung(alt);
  assert.equal(FORMAT_VERSION,2);
  assert.equal(stand.formatVersion,2);
  assert.deepEqual(stand.wachstum,{regelVersion:1});
  assert.deepEqual(stand.eintraege,rest.eintraege);
  assert.deepEqual(stand.aktivitaeten,rest.aktivitaeten);
  assert.equal(exportiertAm,'2026-12-08T10:00:00.000Z');
  /* und wieder hinaus: jetzt als Version 2 */
  assert.equal(JSON.parse(sicherungAlsText(stand)).formatVersion,2);
});

test('Umstellschritte: fehlender Schritt wird gemeldet, kaputtes Wachstum abgelehnt',()=>{
  const alt=JSON.stringify({app:'lichtung',art:'sicherung',formatVersion:1,daten:{aktivitaeten:[],eintraege:{},wachstum:null}});
  assert.throws(()=>leseSicherung(alt,{}),/Umstellschritt/);
  const neu=JSON.parse(sicherungAlsText(leererStand()));
  neu.daten.wachstum={regelVersion:'eins'};
  assert.throws(()=>leseSicherung(JSON.stringify(neu)),/Wachstum/);
});

test('Unbekannte Aktivität in einem Eintrag geht nicht verloren',()=>{
  const s=leererStand();
  s.eintraege['2026-12-01']={datum:'2026-12-01',stimmung:2,erledigt:['toepfern'],gedanke:''};
  const p=pruefeStand(s);
  assert.deepEqual(p.aktivitaeten.at(-1),{id:'toepfern',name:'toepfern',bereich:'aktivitaet',aktiv:false});
});

test('Tagesschlüssel folgt dem lokalen Kalender',()=>{
  assert.equal(tagesSchluessel(new Date(2026,0,5,0,30)),'2026-01-05');
  assert.equal(idAusName('Frühstück vorbereiten'),'fruehstueck-vorbereiten');
  assert.equal(idAusName('Bad putzen'),'bad-putzen');
});

test('Zieldatei: neu, gleich, ausgeblendet, nichts gelöscht',()=>{
  const ziele=leseZiele(JSON.stringify({app:'lichtung',art:'ziele',formatVersion:1,aktivitaeten:[
    {name:'yoga',proWoche:3},{name:'Gitarre'},{name:'Spazieren gehen'},{name:'Frühstück vorbereiten',bereich:'nicht-vergessen'},{name:'Wasser trinken',bereich:'nicht-vergessen'}]}));
  const {aktivitaeten,uebersicht}=wendeZieleAn(leererStand().aktivitaeten,ziele);
  assert.deepEqual(uebersicht.neu,['Spazieren gehen','Wasser trinken']);
  assert.deepEqual(uebersicht.ausgeblendet,['Radfahren','Lesen','Putzen','Bad putzen']);
  const yoga=aktivitaeten.find(a=>a.id==='yoga');
  assert.equal(yoga.proWoche,3);assert.equal(yoga.name,'yoga');assert.equal(aktivitaeten[0].id,'yoga');
  assert.equal(aktivitaeten.length,9);
  assert.equal(aktivitaeten.filter(a=>!a.aktiv).length,4);
  /* Wieder einspielen holt Ausgeblendetes mit alter id zurück */
  const zurueck=wendeZieleAn(aktivitaeten,leseZiele('["Lesen"]')).aktivitaeten;
  assert.equal(zurueck[0].id,'lesen');assert.ok(zurueck[0].aktiv);
});

test('Zieldatei: Fehler werden verständlich gemeldet',()=>{
  assert.throws(()=>leseZiele('Gitarre, Yoga'),/nicht lesen/);
  assert.throws(()=>leseZiele('["Yoga","yoga"]'),/doppelt/);
  assert.throws(()=>leseZiele('[{"name":"Yoga","bereich":"irgendwo"}]'),/Bereich/);
  assert.throws(()=>leseZiele('[{"name":"Yoga","proWoche":9}]'),/1 bis 7/);
  assert.throws(()=>leseZiele('[]'),/keine Vorhaben/);
});

test('Ziele lassen sich als Text ausgeben und wieder lesen',()=>{
  const t=zieleAlsText(leererStand().aktivitaeten);
  const z=leseZiele(t);
  assert.equal(z.length,7);
  assert.equal(z.at(-1).bereich,'nicht-vergessen');
});

test('Hinweis zur letzten Sicherung ist ruhig',()=>{
  const jetzt=new Date(2026,11,8,9);
  assert.equal(hinweisText(null,0,jetzt),'Noch nichts zu sichern.');
  assert.equal(hinweisText(null,3,jetzt),'Noch keine Sicherung. Ein Antippen reicht.');
  assert.equal(hinweisText(new Date(2026,11,8,7).toISOString(),0,jetzt),'Zuletzt gesichert heute.');
  assert.equal(hinweisText(new Date(2026,11,7,22).toISOString(),1,jetzt),'Zuletzt gesichert gestern. Seitdem ist ein Tag dazugekommen.');
  assert.equal(hinweisText(new Date(2026,11,1).toISOString(),4,jetzt),'Zuletzt gesichert vor 7 Tagen. Seitdem sind 4 Tage dazugekommen.');
});

test('Zieldatei: eingefügter Text mit iPhone-Anführungszeichen und Codeblock geht',()=>{
  const t='Hier deine Ziele:\n```json\n{\u201Capp\u201D:\u201Clichtung\u201D,\u201Cart\u201D:\u201Cziele\u201D,\u201CformatVersion\u201D:1,\u201Caktivitaeten\u201D:[{\u201Cname\u201D:\u201CGitarre\u201D}]}\n```';
  assert.deepEqual(leseZiele(t),[{name:'Gitarre',bereich:'aktivitaet'}]);
});

test('Symbol-Schlüssel (Paket 7): bleibt in Sicherung und Zieldatei erhalten, ungültige werden abgelehnt',()=>{
  const s=leererStand();
  s.aktivitaeten.push({id:'tanzen',name:'Tanzen',bereich:'aktivitaet',aktiv:true,symbol:'musik-note'});
  const {stand}=leseSicherung(sicherungAlsText(s));
  assert.equal(stand.aktivitaeten.find(a=>a.id==='tanzen').symbol,'musik-note');
  assert.equal(stand.aktivitaeten.find(a=>a.id==='yoga').symbol,undefined);          // ohne Feld bleibt alles wie vorher
  /* Zieldatei erneut einspielen: ein vorhandenes Symbol geht nicht verloren, ein neues darf mitkommen */
  const ziele=leseZiele(JSON.stringify({app:'lichtung',art:'ziele',formatVersion:1,aktivitaeten:[{name:'Tanzen'},{name:'Malen',symbol:'pinsel'}]}));
  const {aktivitaeten}=wendeZieleAn(stand.aktivitaeten,ziele);
  assert.equal(aktivitaeten.find(a=>a.id==='tanzen').symbol,'musik-note');
  assert.equal(aktivitaeten.find(a=>a.name==='Malen').symbol,'pinsel');
  assert.equal(aktivitaeten.find(a=>a.id==='yoga').aktiv,false);
  assert.throws(()=>pruefeStand({...s,aktivitaeten:[{id:'x',name:'X',bereich:'aktivitaet',aktiv:true,symbol:'Böse Zeichen!'}]}),/symbol/);
});
