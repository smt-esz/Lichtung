/* Feste, erfundene Testdaten für den Rückblick (Paket 7). Keine echten Einträge.
   Woche Mo 30.11. bis So 6.12.2026 (Monatswechsel), davor Sa 28.11., danach Di 8.12. */
import {leererStand} from '../src/data/modell.js';

const eintrag=(datum,stimmung,erledigt,gedanke='')=>({datum,stimmung,erledigt,gedanke,geaendert:datum+'T20:00:00.000Z'});

export function testStand(){
  const s=leererStand();
  s.aktivitaeten.push({id:'schwimmen',name:'Schwimmen',bereich:'aktivitaet',aktiv:false});   // ausgeblendet, bleibt in alten Einträgen
  for(const e of [
    eintrag('2026-11-28',1,['lesen'],'Der letzte Tag im November, früh dunkel und sehr ruhig, mit Tee und einem langen Spaziergang am Fluss entlang bis es Abend wurde.'),
    eintrag('2026-11-30',2,['yoga','gitarre']),                                  // Reihenfolge des Antippens umgekehrt
    eintrag('2026-12-01',null,['lesen','lesen','schwimmen']),                    // doppelt, dazu eine ausgeblendete
    eintrag('2026-12-03',4,['gitarre','fruehstueck-vorbereiten','yoga'],'Hell.'),
    eintrag('2026-12-05',null,[]),                                               // leer, kommt nirgends vor
    eintrag('2026-12-06',null,[],'Nur ein Gedanke.'),
    eintrag('2026-12-08',3,['radfahren'])
  ])s.eintraege[e.datum]=e;
  return s;
}
