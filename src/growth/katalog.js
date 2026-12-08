/* Was in den Baustellen steht. Namen und Stufen, noch keine Bilder (die kommen in Paket 5).

   Wichtig: Ein Katalog ist eingefroren, sobald er benutzt wird. Die Welt wird bei jedem Start aus den Einträgen
   neu berechnet. Würde man hier etwas umstellen, ordnete sich eine bestehende Welt still um.
   Neue Dinge kommen deshalb in eine neue Regelversion (REGELN[2] = ...), und AKTUELLE_REGEL_VERSION wird erhöht.
   Ein Stand merkt sich in wachstum.regelVersion, nach welcher Regel seine Welt wächst. */

export const AKTUELLE_REGEL_VERSION=1;

const BAU_STUFEN=['Grund','Wände','Dach','fertig'];
const PFLANZEN_STUFEN=['Keim','jung','blüht'];
const TIER_STUFEN=['Spuren','Unterschlupf','scheu','bleibt'];
const UEBERRASCHUNG_STUFEN=['Hinweis','da'];

const REGEL_1=Object.freeze({
  maxSchritteProTag:3,
  bauwerkeProGebiet:3,
  /* Die fünf Baustellen. gewicht: wie oft ein Schritt dort landet (Bauwerk 40 %, die anderen je 15 %). */
  plaetze:[
    {platz:'bauwerk',art:'bauwerk',gewicht:40},
    {platz:'pflanze-a',art:'pflanze',gewicht:15},
    {platz:'pflanze-b',art:'pflanze',gewicht:15},
    {platz:'tier',art:'tier',gewicht:15},
    {platz:'ueberraschung',art:'ueberraschung',gewicht:15}
  ],
  bauwerk:[
    {name:'Hütte mit Kamin',schritte:12},
    {name:'Steg am Fluss',schritte:10},
    {name:'Brunnen',schritte:11},
    {name:'Holzbrücke',schritte:14},
    {name:'Laube',schritte:10},
    {name:'Laternenturm',schritte:13}
  ].map(x=>({...x,stufen:BAU_STUFEN})),
  pfad:{name:'Pfad in den Wald',schritte:4,stufen:['Spur','Pfad','Lichtung dahinter']},
  pflanze:['Sonnenblumen','Lavendel','Farn','Seerosen','Fingerhut','Holunder'].map(name=>({name,schritte:3,stufen:PFLANZEN_STUFEN})),
  tier:['Reh','Fuchs','Igel','Ente','Eule','Hase'].map(name=>({name,schritte:4,stufen:TIER_STUFEN})),
  ueberraschung:['Pilzring','Glühwürmchen','Steinkreis','Laterne am Weg','Vogelhaus','Bienenstock'].map(name=>({name,schritte:2,stufen:UEBERRASCHUNG_STUFEN})),
  /* Das erste Gebiet ist die Lichtung aus dem Stiltest, danach in fester gemischter Folge */
  erstesGebiet:{art:'lichtung',name:'Lichtung am Fluss'},
  gebiete:[
    {art:'flusslauf',name:'Flusslauf'},
    {art:'seeufer',name:'Seeufer'},
    {art:'huegel',name:'Hügel'},
    {art:'feld',name:'Feld'}
  ]
});

export const REGELN=Object.freeze({1:REGEL_1});

export function regel(version=AKTUELLE_REGEL_VERSION){
  const r=REGELN[version];
  if(!r)throw new Error(`Die Wachstumsregel ${version} kennt diese Version der App nicht. Bitte die App neu laden.`);
  return r;
}

/* Stufe aus den bisherigen Schritten. null heißt: Platz ist da, aber noch nichts begonnen.
   Der erste Schritt zeigt die erste Stufe, der letzte immer die letzte ("fertig"). */
export function stufeAus(schritte,noetig,stufen){
  if(schritte<=0)return null;
  if(schritte>=noetig)return stufen.length-1;
  if(noetig<=1)return stufen.length-1;
  return Math.min(stufen.length-2,Math.floor((schritte-1)*(stufen.length-1)/(noetig-1)));
}
