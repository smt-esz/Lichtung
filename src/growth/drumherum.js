/* Drumherum wächst (Paket 26). Reine Rechnung ohne Zeichnen, in Node testbar.

   Um ein fertiges Bauwerk entsteht mit der Zeit, was dazugehört. Nur Zeichnung: die Welt (welt.js) bleibt, wie sie ist,
   und dieselbe Sicherung ergibt am selben Tag dasselbe Bild. Nichts verschwindet wieder, es kommt nur dazu.

   Drei Gruppen in der Standardwelt (Nutzer, 2026-12-19):
   hof  (Scheune, Kornspeicher, Bienenhaus): Zaun ums Feld oder Bienenkörbe, Obstbäume, später ein breiteres Feld.
   hang (Hütten in der Höhe): Holzstapel, später ein Beet oder bei der Schäferhütte ein Gatter mit Schaf.
   ufer (Stege, Bootshaus, Fischerhütte): Netze und Fässer, an der Fischerhütte ein Boot im Wasser (Stege haben ihr Boot schon).
   Die anderen Welten bleiben vorerst, wie sie sind (Paket 28 und 29).

   Wo: plaetze.js hält neben jedem Haus dieser Gruppen je eine Spalte frei (zwei Kacheln hoch, links und rechts,
   bei einem Hof mit Feld nur auf der anderen Seite), dazu beim Hof einen Streifen außen am Feld und beim Ufer eine Kachel Wasser.
   Die Plätze sind ab dem Planen frei, auch bevor dort etwas steht. So muss später nichts weichen. */

export const GRUPPE=Object.freeze({
  'Scheune':'hof','Kornspeicher':'hof','Bienenhaus':'hof',
  'Hütte mit Kamin':'hang','Schäferhütte':'hang','Berghütte':'hang',
  'Forsthaus':'hang','Waldschänke':'hang','Moorkate':'hang','Heidehof':'hang','Schafstall in der Heide':'hang',   // v161
  'Steg':'ufer','Steg am Fluss':'ufer','Bootshaus':'ufer','Fischerhütte':'ufer'
});
export const gruppeVon=name=>GRUPPE[name]??null;

/* Was nach wie vielen Tagen seit dem Fertigwerden dazukommt. wo: spalte0, spalte1 (die freien Spalten neben dem Haus),
   feld (um das Feld), aussen (Streifen außen am Feld), wasser (die Kachel Wasser). */
const FOLGE={
  hof:[[0,'zaun','feld'],[21,'obstbaum','spalte0'],[42,'obstbaum','spalte1'],[70,'feldbreit','aussen']],
  bienen:[[0,'bienenkoerbe','spalte0'],[21,'obstbaum','spalte1'],[70,'feldbreit','aussen']],
  hang:[[0,'holzstapel','spalte0'],[28,'beet','spalte1']],
  schaefer:[[0,'holzstapel','spalte0'],[28,'gatter','spalte1']],
  ufer:[[0,'netze','spalte0'],[28,'faesser','spalte1']],
  fischer:[[0,'boot','wasser'],[35,'holzstapel','spalte0']]
};
/* Stege bringen ihr Boot schon mit, die Fischerhütte ihre Netze und ein Fass: dort kommt dazu, was noch fehlt */
const folgeVon=name=>name==='Bienenhaus'?FOLGE.bienen:name==='Schäferhütte'||name==='Schafstall in der Heide'?FOLGE.schaefer:name==='Fischerhütte'?FOLGE.fischer:FOLGE[gruppeVon(name)]??[];

/* Ganze Tage zwischen zwei Tagesschlüsseln (JJJJ-MM-TT), b minus a */
export function tageZwischen(a,b){
  const z=k=>{const [j,m,t]=k.split('-').map(Number);return Date.UTC(j,m-1,t)};
  return Math.round((z(b)-z(a))/864e5);
}

/* name: Bauwerk, tage: seit es fertig ist (null: noch nicht fertig). Ergebnis: [{teil, wo}] in der Reihenfolge des Entstehens.
   Ein Teil, dessen Platz es am Bauwerk nicht gibt, fällt beim Zeichnen weg (das entscheidet der Plan, nicht die Zeit). */
export function drumherumVon(name,tage){
  if(tage==null||tage<0)return [];
  return folgeVon(name).filter(([ab])=>tage>=ab).map(([,teil,wo])=>({teil,wo}));
}

/* Welche Plätze eine Gruppe braucht: Spalten neben dem Haus, Streifen am Feld, Wasser */
export function brauchtPlatz(name){
  const f=folgeVon(name);
  return {spalten:f.filter(x=>x[2].startsWith('spalte')).length,aussen:f.some(x=>x[2]==='aussen'),wasser:f.some(x=>x[2]==='wasser')};
}
