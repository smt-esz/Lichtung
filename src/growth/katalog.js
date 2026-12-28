/* Was in den Baustellen steht. Namen und Stufen, noch keine Bilder (die kommen in Paket 5).

   Wichtig: Ein Katalog ist eingefroren, sobald er benutzt wird. Die Welt wird bei jedem Start aus den Einträgen
   neu berechnet. Würde man hier etwas umstellen, ordnete sich eine bestehende Welt still um.
   Neue Dinge kommen deshalb in eine neue Regelversion (REGELN[2] = ...), und AKTUELLE_REGEL_VERSION wird erhöht.
   Ein Stand merkt sich in wachstum.regelVersion, nach welcher Regel seine Welt wächst. */

export const AKTUELLE_REGEL_VERSION=6;

const BAU_STUFEN=['Grund','Wände','Dach','fertig'];
const PFLANZEN_STUFEN=['Keim','jung','blüht'];
export const TIER_STUFEN=['Spuren','Unterschlupf','scheu','bleibt'];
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

/* Regel 2 (Paket 4): Jedes Gebiet bringt eigene Landschaftszüge mit, und was dort entsteht, passt dazu.
   Die Gebiete liegen auf einer festen Weltkarte (weltkarte.js), ihre Art kommt aus der Landschaft an dieser Stelle.
   Im ersten Gebiet (Lichtung am Fluss) ist alles genau wie in Regel 1: gleiche Dinge, gleiche Reihenfolge.
   Eine Welt, die noch im ersten Gebiet ist, kann deshalb ohne sichtbare Änderung auf Regel 2 wechseln (hebeRegelAn in welt.js).
   Kleine Dinge (Pflanzen, Tiere, Überraschungen) richten sich nach dem Gebiet, in dem sie begonnen werden.
   Bauwerke gehören fest zu ihrem Gebiet. */
const thema=(bauwerk,pflanze,tier,ueberraschung)=>({
  bauwerk:bauwerk.map(([name,schritte])=>({name,schritte,stufen:BAU_STUFEN})),
  pflanze:pflanze.map(name=>({name,schritte:3,stufen:PFLANZEN_STUFEN})),
  tier:tier.map(name=>({name,schritte:4,stufen:TIER_STUFEN})),
  ueberraschung:ueberraschung.map(name=>({name,schritte:2,stufen:UEBERRASCHUNG_STUFEN}))
});
const REGEL_2=Object.freeze({
  maxSchritteProTag:3,
  bauwerkeProGebiet:3,
  plaetze:REGEL_1.plaetze,
  pfad:REGEL_1.pfad,
  /* Für das erste Gebiet und als Rückfall: die Listen aus Regel 1 */
  bauwerk:REGEL_1.bauwerk,pflanze:REGEL_1.pflanze,tier:REGEL_1.tier,ueberraschung:REGEL_1.ueberraschung,
  erstesGebiet:REGEL_1.erstesGebiet,
  /* Gebiete kommen aus der festen Weltkarte (weltkarte.js), nicht aus einer Folge. Hier nur die Namen je Art. */
  karte:true,
  gebiete:[
    {art:'lichtung',name:'Lichtung'},
    {art:'flusslauf',name:'Flusslauf'},
    {art:'seeufer',name:'Seeufer'},
    {art:'huegel',name:'Hügel'},
    {art:'feld',name:'Feld'},
    {art:'kueste',name:'Küste'},
    {art:'berge',name:'Schneeberge'}
  ],
  themen:{
    lichtung:{bauwerk:REGEL_1.bauwerk,pflanze:REGEL_1.pflanze,tier:REGEL_1.tier,ueberraschung:REGEL_1.ueberraschung},
    flusslauf:thema([['Wassermühle',13],['Holzbrücke',14],['Fischerhütte',11],['Steg am Fluss',10]],
      ['Seerosen','Schilf','Trauerweide','Sumpfdotterblumen'],['Biber','Ente','Fischotter','Eisvogel'],['Trittsteine','Floß','Glühwürmchen','Flaschenpost']),
    seeufer:thema([['Bootshaus',12],['Pavillon am Wasser',11],['Steg',10],['Badehaus',13]],
      ['Seerosen','Rohrkolben','Schwertlilien','Birke'],['Schwan','Frosch','Reiher','Libellen'],['Ruderboot','Laterne am Steg','Nebelinsel','Angel']),
    huegel:thema([['Windmühle',13],['Schäferhütte',11],['Aussichtsturm',12],['Kapelle',12]],
      ['Heidekraut','Mohn','Wacholder','Apfelbaum'],['Schafe','Ziege','Dachs','Murmeltier'],['Drachen im Wind','Hünengrab','Bank am Hang','Picknickdecke']),
    feld:thema([['Scheune',12],['Kornspeicher',11],['Bienenhaus',10],['Gewächshaus',12]],
      ['Kornblumen','Weizen','Kürbisse','Sonnenblumen'],['Hühner','Kuh','Feldhase','Storch'],['Vogelscheuche','Heuballen','Kornkreis','Brotkorb']),
    kueste:thema([['Leuchtturm',14],['Fischerhütte',11],['Hafensteg',10],['Muschelhaus',12]],
      ['Strandhafer','Strandflieder','Palme','Seegras'],['Robbe','Möwen','Krabbe','Schildkröte'],['Sandburg','Flaschenpost','Schatztruhe','Strandkorb']),
    berge:thema([['Iglu',10],['Berghütte',13],['Seilbrücke',12],['Sternwarte',14]],
      ['Edelweiß','Latschenkiefer','Enzian','Eisblumen'],['Yeti','Pinguine','Schneehase','Steinbock','Schneeeule'],['Schneemann','Eishöhle','Nordlicht','Schlitten'])
  }
});

/* Regel 3 (Paket 10d): Alles wächst aus den Einträgen. Die Welt beginnt an einer eigenen Stelle (wachstum.start),
   das Gelände hat keine Felder mehr, das erste Gebiet bekommt seine Art aus dem Gelände dort (startFrei).
   Felder bringen Bauwerke selbst mit (FELD_AN in canvas/plaetze.js: Scheune, Kornspeicher, Bienenhaus).
   Eine Gebietsart "Feld" entsteht darum nicht mehr: Scheune, Kornspeicher und Bienenhaus stehen auf der Lichtung und
   an den Hügeln, Kuh, Hühner und Vogelscheuche kommen mit. Was Wasser braucht (Steg, Seerosen, Ente), bleibt am Fluss und am See.
   Die anderen Gebietsarten wie in Regel 2. */
const REGEL_3=Object.freeze({
  ...REGEL_2,
  startFrei:true,
  gebiete:REGEL_2.gebiete,
  themen:{...REGEL_2.themen,
    lichtung:thema([['Hütte mit Kamin',12],['Scheune',12],['Brunnen',11],['Bienenhaus',10],['Laube',10],['Laternenturm',13],['Gewächshaus',12]],
      ['Sonnenblumen','Lavendel','Farn','Fingerhut','Holunder','Kornblumen','Kürbisse'],['Reh','Fuchs','Igel','Hase','Eule','Kuh','Hühner'],
      ['Pilzring','Glühwürmchen','Steinkreis','Laterne am Weg','Vogelhaus','Bienenstock','Vogelscheuche','Heuballen']),
    huegel:thema([['Windmühle',13],['Schäferhütte',11],['Kornspeicher',11],['Aussichtsturm',12],['Kapelle',12],['Scheune',12]],
      ['Heidekraut','Mohn','Wacholder','Apfelbaum','Weizen'],['Schafe','Ziege','Dachs','Murmeltier','Kuh'],['Drachen im Wind','Hünengrab','Bank am Hang','Picknickdecke','Vogelscheuche'])
  }
});

/* Regel 4 (Paket 25, Sinn der Orte): dieselben Dinge wie Regel 3, aber jedes Bauwerk braucht einen Grund für seinen Ort
   (growth/orte.js). In einem Gebiet entsteht nur, wofür es dort einen Ort gibt: keine Brücke ohne Wasser, kein Steg ohne Ufer.
   Kleine Dinge, die ans Wasser gehören (Seerosen, Fischotter), entstehen nur in Gebieten mit Wasser. Die Platzierung sucht
   den Bauplatz nach dem Ort (Hütte oben, Haus im Tal, Steg an der Kante). Die anderen Welten bekommen dafür ihre Regel 2. */
const mitOrten=R=>Object.freeze({...R,orte:true});
const REGEL_4=mitOrten(REGEL_3);

/* Regel 5 (Paket 34, Alles zählt, Nutzer 2026-12-18): Nicht mehr jedes Vorhaben ist ein Schritt. Am Tag zählt je ein Schritt für
   Vorhaben (eins oder mehr abgehakt, auch "Nicht vergessen"), für einen geschriebenen Gedanken und für die Stimmung, höchstens 3.
   Jede Art hat eine Lieblingsrichtung (QUELLEN, Anteile in Prozent je Art von Ding): Vorhaben bauen aus, Schreiben bringt
   Pflanzen, Stimmung Kleines und Lebendiges. Alles bleibt aus jeder Art möglich. Gibt es von einer Art mehrere Plätze
   (zwei Pflanzen, in der Urzeit zwei Tiere), teilen sie sich den Anteil nach ihrem Gewicht. Gleiche Dinge wie Regel 4.
   Die anderen Welten bekommen dafür ihre Regel 3. */
export const QUELLEN=Object.freeze({
  vorhaben:Object.freeze({bauwerk:60,pflanze:10,tier:20,ueberraschung:10}),
  gedanke:Object.freeze({bauwerk:10,pflanze:60,tier:15,ueberraschung:15}),
  stimmung:Object.freeze({bauwerk:10,pflanze:25,tier:25,ueberraschung:40})
});
const allesZaehlt=R=>Object.freeze({...R,quellen:QUELLEN});
const REGEL_5=allesZaehlt(REGEL_4);
/* Regel 6 (v161, Nutzer 2026-12-23): vier neue Landschaften in der Standardwelt, jede mit eigenen Bauwerken, Pflanzen, Tieren und Funden.
   lande: die Karte legt sie über das Gelände (LANDE in weltkarte.js), nur in Gebieten, die nach dem Wechsel freigelegt werden.
   Alles andere wie Regel 5. Die neuen Themen stehen am Ende, damit der Ersatz für fehlende Orte (dreiMitOrt) gleich bleibt. */
const REGEL_6=Object.freeze({...REGEL_5,lande:true,
  gebiete:[...REGEL_5.gebiete,{art:'feuerberg',name:'Vulkan'},{art:'heide',name:'Heide'},{art:'altwald',name:'Alter Wald'},{art:'canyon',name:'Roter Canyon'}],
  themen:{...REGEL_5.themen,
    feuerberg:thema([['Badehaus an der Quelle',13],['Haus aus schwarzem Stein',12],['Vulkanwarte',13],['Schmiede',12]],
      ['Weidenröschen','Rentierflechte','Hauswurz','Feuerlilie'],['Islandpferd','Feuersalamander','Kolkrabe','Turmfalke'],['Geysir','Basaltsäulen','Achat','Warme Steine']),
    heide:thema([['Moorkate',11],['Heidehof',13],['Bohlensteg im Moor',10],['Schafstall in der Heide',11]],
      ['Heidekraut','Wollgras','Sonnentau','Wacholder','Birke'],['Heidschnucken','Kranich','Birkhuhn','Moorfrosch'],['Findling','Torfstapel','Honigkorb','Wegweiser im Moor']),
    altwald:thema([['Forsthaus',13],['Hochsitz',10],['Köhlerhütte',11],['Waldschänke',12]],
      ['Steinpilze','Hagebutte','Ahorn','Brombeeren'],['Hirsch','Eichhörnchen','Wildschwein','Specht'],['Kastanien','Hohler Baumstamm','Holzstoß','Pilzkorb']),
    canyon:thema([['Lehmhaus',12],['Haus in der Felswand',13],['Windrad am Brunnen',11],['Handelsposten',12]],
      ['Säulenkaktus','Feigenkaktus','Agave','Dattelpalme'],['Wüstenfuchs','Dromedar','Gürteltier','Wegekuckuck'],['Felsbogen','Tonkrug','Wagenrad','Lagerfeuer'])
  }
});
export const REGELN=Object.freeze({1:REGEL_1,2:REGEL_2,3:REGEL_3,4:REGEL_4,5:REGEL_5,6:REGEL_6});

/* Fantasy, Regel 1 (Paket 11a): wächst wie die Standardwelt nach Regel 3 (eigener Start, keine Felder im Gelände,
   erstes Gebiet aus dem Gelände), nur mit eigenen Namen und Dingen. Die Gebietsarten sind dieselben Schlüssel wie in der
   Standardwelt, weil sie aus derselben Weltkarte kommen (weltkarte.js). Nur ihre Namen und Themen sind anders.
   Eingefroren seit Paket 11b (2026-12-09), wie jeder Katalog: Änderungen nur als neue Regel (fantasy 2). */
const FANTASY_ELFENHAIN=thema([['Baumhaus der Elfen',12],['Hügelhaus mit runder Tür',11],['Pilzhaus',11],['Mondbrunnen',11],['Gasthaus am Hügel',13],['Feenturm',13],['Rosenlaube',10],['Zauberwerkstatt',12]],
  ['Leuchtpilze','Mondblumen','Feenglocken','Silberfarn','Sternmoos','Traumrose'],['Einhorn','Fee','Kobold','Elfenhirsch','Mondhase','Weise Eule'],
  ['Feenring','Irrlichter','Wunschstein','Elfenlaterne','Zauberstab im Moos','Schatztruhe']);
const FANTASY_1=Object.freeze({
  maxSchritteProTag:3,
  bauwerkeProGebiet:3,
  plaetze:REGEL_1.plaetze,
  pfad:{name:'Pfad in den Zauberwald',schritte:4,stufen:['Spur','Pfad','Lichtung dahinter']},
  ...FANTASY_ELFENHAIN,
  erstesGebiet:{art:'lichtung',name:'Elfenhain'},
  karte:true,
  startFrei:true,
  merkmale:'fantasy',   // eigene Schicht über dem Gelände (weltkarte.js): Inseln, Zauberwald, Hexenmoor, Kristallberge
  gebiete:[
    {art:'lichtung',name:'Elfenhain'},
    {art:'zauberwald',name:'Zauberwald'},
    {art:'hexenmoor',name:'Hexenmoor'},
    {art:'insel',name:'Feeninsel'},
    {art:'flusslauf',name:'Feenbach'},
    {art:'seeufer',name:'Mondsee'},
    {art:'huegel',name:'Drachenhügel'},
    {art:'feld',name:'Wichtelwiese'},
    {art:'kueste',name:'Sirenenküste'},
    {art:'berge',name:'Kristallberge'}
  ],
  themen:{
    lichtung:FANTASY_ELFENHAIN,
    zauberwald:thema([['Baumschloss',14],['Elfentor',11],['Turm im Efeu',13],['Lichterlaube',10]],
      ['Lichtglocken','Riesenpilze','Leuchtmoos','Sprechender Baum'],['Waldgeist','Einhorn','Glühfuchs','Baumtroll'],['Irrlichter','Zaubertrank','Verwunschener Brunnen','Feenring']),
    hexenmoor:thema([['Hexenhaus',12],['Turm der Hexe',14],['Moorsteg',10],['Kräuterhütte',11]],
      ['Schnappblume','Moorlilien','Nebelkraut','Krummbaum'],['Kröte mit Krone','Schwarzer Kater','Rabe','Moorgeist'],['Hexenkessel','Besen im Moor','Zauberbuch','Irrlicht']),
    insel:thema([['Inselturm',14],['Muschelhaus',11],['Leuchtturm der Feen',13],['Schatzhöhle',12]],
      ['Sternpalme','Perlenblumen','Korallenfarn','Muschelbaum'],['Seedrache','Riesenschildkröte','Papagei','Meerjungfrau'],['Schatztruhe','Flaschenpost','Schatzkarte','Wunschmuschel']),
    flusslauf:thema([['Trollbrücke',14],['Elfenhaus am Wasserfall',13],['Nixenhaus',12],['Mühle mit Runenrad',13],['Steg der Wassergeister',10]],
      ['Silberschilf','Nixenlilien','Weinende Weide','Wasserkristalle'],['Nixe','Wasserpferd','Glühlibellen','Froschkönig'],['Goldene Kugel','Zauberboot','Flaschenpost','Sprechender Stein']),
    seeufer:thema([['Elfenpavillon',11],['Sternenhof',13],['Mondsteg',10],['Seeschlösschen',14],['Nachtpalast',14],['Sternwarte am Wasser',13]],
      ['Mondlilien','Kristallschilf','Sternrosen','Silberbirke'],['Seeschlange','Schwanenprinz','Leuchtfische','Feenmotten'],['Nebelinsel','Schwert im Stein','Zauberspiegel','Lichtboot']),
    huegel:thema([['Burg',14],['Drachenreiter-Festung',14],['Zauberturm',13],['Drachenhort',12],['Zwergenstollen',11]],
      ['Feuerblumen','Drachenwurz','Goldklee','Runenbaum'],['Drache','Kleiner Drache','Greif','Zwerg','Goldschaf'],['Runenstein','Drachenei','Drachenschuppe','Goldmünzen','Riesenhelm']),
    /* Wichtelwiese: kleine Höfe und Gärten wie im Hügelland der Vorbilder, mit Dingen, die es schon gibt */
    feld:thema([['Hügelhaus mit runder Tür',11],['Gasthaus am Hügel',13],['Pilzhaus',11],['Kräuterhütte',11],['Zauberwerkstatt',12]],
      ['Goldklee','Mondblumen','Feenglocken','Sternrosen','Traumrose'],['Goldschaf','Mondhase','Kobold','Zwerg','Glühfuchs'],['Feenring','Schatzkarte','Zauberstab im Moos','Zaubertrank','Wunschstein']),
    kueste:thema([['Leuchtturm der Magier',14],['Muschelpalast',13],['Piratenwrack',11],['Felsen der Meerjungfrau',10]],
      ['Perlengras','Korallenbaum','Meeresleuchten','Sternpalme'],['Meerjungfrau','Krake','Riesenschildkröte','Seepferdchen'],['Schatzkarte','Perlenmuschel','Muschelhorn','Flaschenpost']),
    berge:thema([['Eispalast',14],['Eiswall',14],['Wachturm am Eiswall',13],['Zwergenhalle',13],['Kristallhöhle',12],['Sternwarte der Magier',14]],
      ['Eisrosen','Kristallblumen','Frostfarn','Schneelilie','Weißer Wächterbaum'],['Eisdrache','Yeti','Eisriese','Schneegreif','Frostwolf','Schattenwolf'],['Nordlicht','Eiskrone','Gefrorener Wasserfall','Schneekristall'])
  }
});

/* Urzeit, Regel 1 (Paket 13, Nachtschicht 2026-12-09): wächst wie Fantasy (eigener Start, keine Felder, erstes Gebiet aus dem
   Gelände). Statt Häusern wachsen Höhlen, Felsdächer, Nester und Steinzeichen. Dinosaurier, Flugsaurier und Meeresreptilien (seit Paket 18 mit echten Namen),
   alte Pflanzen (Baumfarne, Schachtelhalme, Palmfarne, Ginkgo). Eigene Gebietsarten: Feuerberge (vulkan), Farnwald,
   Urwaldsumpf, Teergruben. Kein Schnee: aus den Schneebergen der Standardkarte werden Feuerberge.
   Seit Paket 18 eingefroren (Prüfsumme in tests/urzeit.test.mjs), wie Fantasy und Meer. Änderungen nur mit neuer Regelversion. */
const URZEIT_LICHTUNG=thema([['Felsdach',11],['Höhle am Hang',12],['Steinkreis der Urzeit',11],['Wand mit Felsbildern',12],['Großes Nest',10],['Steinbogen',13]],
  ['Baumfarn','Schachtelhalme','Palmfarn','Ginkgo','Bärlapp','Cooksonia'],['Brachiosaurus','Triceratops','Compsognathus','Lessemsaurus','Rhamphorhynchus','Ankylosaurus'],
  ['Dinosaurier-Ei','Fußabdruck im Stein','Bernstein','Ammonit','Feuerstein','Federfund']);
const URZEIT_1=Object.freeze({
  maxSchritteProTag:3,
  bauwerkeProGebiet:3,
  /* Seit Paket 18: In der Urzeit stehen die Tiere im Mittelpunkt. Statt eines zweiten Pflanzenplatzes gibt es einen zweiten Tierplatz,
     und ein Schritt landet öfter bei den Tieren als beim Bauwerk (Bauwerk 34 %, Tiere 40 %, Pflanze 14 %, Fund 12 %). */
  plaetze:[
    {platz:'bauwerk',art:'bauwerk',gewicht:34},
    {platz:'pflanze-a',art:'pflanze',gewicht:14},
    {platz:'tier',art:'tier',gewicht:22},
    {platz:'tier-b',art:'tier',gewicht:18},
    {platz:'ueberraschung',art:'ueberraschung',gewicht:12}
  ],
  pfad:{name:'Pfad durch die Steppe',schritte:4,stufen:['Spur','Pfad','Lichtung dahinter']},
  ...URZEIT_LICHTUNG,
  erstesGebiet:{art:'lichtung',name:'Steppenlichtung'},
  karte:true,
  startFrei:true,
  merkmale:'urzeit',   // eigene Schicht über dem Gelände (weltkarte.js): Feuerberge mit Lava, Farnwald, Sumpf, Teergruben
  gebiete:[
    {art:'lichtung',name:'Steppenlichtung'},
    {art:'farnwald',name:'Farnwald'},
    {art:'sumpf',name:'Urwaldsumpf'},
    {art:'teergrube',name:'Teergruben'},
    {art:'flusslauf',name:'Urstrom'},
    {art:'seeufer',name:'Schachtelhalmsee'},
    {art:'huegel',name:'Rote Felsen'},
    {art:'feld',name:'Sandebene'},
    {art:'kueste',name:'Urmeerküste'},
    {art:'vulkan',name:'Feuerberge'},
    {art:'berge',name:'Aschegipfel'}   // nur Rückfall: die Urzeit-Karte macht aus allen Bergen Feuerberge
  ],
  themen:{
    lichtung:URZEIT_LICHTUNG,
    farnwald:thema([['Höhle unter Wurzeln',12],['Felsenturm im Farn',13],['Riesenknochen-Bogen',12],['Moosgrotte',11]],
      ['Baumfarn','Tempskya','Cooksonia','Lepidodendron'],['Brachiosaurus','Compsognathus','Arthropleura','Meganeura'],['Dinosaurier-Ei','Federfund','Schlafnest','Bernstein']),
    sumpf:thema([['Pfahlnest im Sumpf',11],['Sumpfgrotte',12],['Steinpfad im Sumpf',10],['Dampfquelle',11]],
      ['Schachtelhalme','Metasequoia','Calamites','Archaefructus'],['Parasaurolophus','Deinosuchus','Beelzebufo','Meganeura'],['Sumpfgas','Fußabdruck im Stein','Ammonit','Schlafnest']),
    teergrube:thema([['Teergrube mit Steg',11],['Felsdach',11],['Knochenhügel',12],['Steinmal',12]],
      ['Palmfarn','Ginkgo','Glossopteris','Williamsonia'],['Ankylosaurus','Triceratops','Argentinosaurus','Compsognathus'],['Riesenknochen','Bernstein','Teerblase','Fußabdruck im Stein']),
    flusslauf:thema([['Steinbrücke',13],['Höhle hinter dem Wasserfall',13],['Furt aus Steinen',10],['Nest am Ufer',10]],
      ['Schachtelhalme','Metasequoia','Calamites','Cooksonia'],['Parasaurolophus','Deinosuchus','Hybodus','Beelzebufo'],['Ammonit','Feuerstein','Glatter Flussstein','Fußabdruck im Stein']),
    seeufer:thema([['Steinsteg',10],['Felsenhöhle am See',12],['Nistfelsen',12],['Steinkreis am Wasser',11]],
      ['Archaefructus','Schachtelhalme','Calamites','Ginkgo'],['Rhamphorhynchus','Dunkleosteus','Beelzebufo','Meganeura'],['Ammonit','Dinosaurier-Ei','Glatter Flussstein','Federfund']),
    huegel:thema([['Höhle am Hang',12],['Felsnadel mit Zeichen',13],['Steinbogen',13],['Ausguck der Flugsaurier',12],['Wand mit Felsbildern',12]],
      ['Palmfarn','Ginkgo','Williamsonia','Araukarie'],['Pteranodon','Triceratops','Lessemsaurus','Stegosaurus','Tyrannosaurus'],['Feuerstein','Fußabdruck im Stein','Riesenknochen','Bernstein']),
    feld:thema([['Großes Nest',10],['Steinkreis der Urzeit',11],['Steinmal',12],['Felsdach',11],['Knochenhügel',12]],
      ['Palmfarn','Glossopteris','Williamsonia','Araukarie','Cooksonia'],['Triceratops','Stegosaurus','Quetzalcoatlus','Argentinosaurus','Brachiosaurus'],['Dinosaurier-Ei','Riesenknochen','Federfund','Fußabdruck im Stein','Feuerstein']),
    kueste:thema([['Klippenhöhle',12],['Nistfelsen',12],['Felsentor am Meer',13],['Muschelbank',10]],
      ['Calamites','Stromatolith','Araukarie','Weichselia'],['Plesiosaurus','Thililua','Pteranodon','Archelon','Trilobit'],['Ammonit','Riesenmuschel','Glatter Flussstein','Federfund']),
    vulkan:thema([['Vulkankegel',14],['Lavahöhle',13],['Dampfquelle',11],['Obsidianfelsen',12],['Felsnadel mit Zeichen',13]],
      ['Osmunda','Magnolie','Schachtelhalme','Araukarie','Williamsonia'],['Pteranodon','Ankylosaurus','Stegosaurus','Dimetrodon','Tyrannosaurus'],['Obsidian','Feuerstein','Vulkanbombe','Dinosaurier-Ei','Fußabdruck im Stein']),
    get berge(){return this.vulkan}
  }
});

/* Meer, Regel 1 (Paket 14, Nachtschicht 2026-12-09): wächst wie Fantasy und Urzeit. Das Wasser überwiegt: Inseln, Riffe,
   Lagunen, Kelpwälder, Kreideklippen statt Schneebergen. Pfahlhäuser, Stege, Leuchttürme und Wracks, Fische, Wale,
   Schildkröten, Korallen und Muscheln. Kein Schnee. Eingefroren, sobald die Welt für alle wählbar auf main liegt. */
const MEER_LICHTUNG=thema([['Strandhütte',10],['Pfahlhaus',11],['Netzschuppen',10],['Holzsteg ins Meer',10],['Hütte aus Treibholz',11],['Leuchtfeuer am Hafen',12]],
  ['Kokospalme','Strandwinde','Dünenrose','Strandnelke','Meerkohl','Strandkiefer'],['Einsiedlerkrebs','Pelikan','Seestern','Kormoran','Sanderling','Papageitaucher'],   // Sanderling statt Delfin seit Paket 17: die Dünenlichtung hat oft kein Wasser
  ['Jakobsmuschel','Seeglas','Treibholz','Kompass im Sand','Sanddollar','Möwenfeder']);
const MEER_1=Object.freeze({
  maxSchritteProTag:3,
  bauwerkeProGebiet:3,
  plaetze:REGEL_1.plaetze,
  pfad:{name:'Pfad über die Dünen',schritte:4,stufen:['Spur','Pfad','Lichtung dahinter']},
  ...MEER_LICHTUNG,
  erstesGebiet:{art:'lichtung',name:'Dünenlichtung'},
  karte:true,
  startFrei:true,
  merkmale:'meer',   // eigene Schicht über dem Gelände (weltkarte.js): höheres Meer, Inseln, Riffe, Kelp, Lagunen, Kreide
  gebiete:[
    {art:'lichtung',name:'Dünenlichtung'},
    {art:'insel',name:'Inseln'},
    {art:'lagune',name:'Türkise Lagune'},
    {art:'riff',name:'Korallenriff'},
    {art:'kelpwald',name:'Kelpwald'},
    {art:'kueste',name:'Weite Küste'},
    {art:'flusslauf',name:'Flussmündung'},
    {art:'huegel',name:'Dünenhügel'},
    {art:'berge',name:'Kreideklippen'},
    {art:'vulkaninsel',name:'Vulkaninsel'},
    {art:'seeufer',name:'Salzsee'},
    {art:'feld',name:'Strandwiese'}
  ],
  themen:{
    lichtung:MEER_LICHTUNG,
    insel:thema([['Inselhaus',11],['Hängebrücke zur Insel',12],['Leuchtboje',10],['Taucherhütte',11],['Muschelturm',13]],
      ['Kokospalme','Schraubenpalme','Mangrove','Strandwinde'],['Meeresschildkröte','Einsiedlerkrebs','Delfin','Seestern','Papageitaucher'],['Seemannskiste','Buddelschiff','Kaurischnecke','Jakobsmuschel']),
    lagune:thema([['Lagunenhaus',11],['Pfahlhaus',11],['Floßhaus',11],['Haus auf Stelzen',12],['Gezeitenbecken',10]],
      ['Lagunenlilie','Mangrove','Seeanemone','Schraubenpalme'],['Kugelfisch','Anemonenfisch','Rochen','Seekuh'],['Seeglas','Spiralmuschel','Kaurischnecke','Sanddollar']),
    riff:thema([['Wrack im Riff',12],['Korallenbogen',12],['Taucherhütte',11],['Gezeitenbecken',10],['Leuchtboje',10]],
      ['Hirnkoralle','Fächerkoralle','Geweihkoralle','Seeanemone'],['Anemonenfisch','Rochen','Kugelfisch','Meeresschildkröte','Qualle'],['Spiralmuschel','Kaurischnecke','Jakobsmuschel','Glaskugel vom Netz']),
    kelpwald:thema([['Schiffswrack',11],['Hafenmauer',11],['Wellenbrecher',10],['Leuchtfeuer am Hafen',12]],
      ['Riesentang','Seetang','Seeanemone','Fächerkoralle'],['Seeotter','Wal','Qualle','Fischschwarm','Hummer'],['Anker im Sand','Schiffsglocke','Glaskugel vom Netz','Buddelschiff']),
    kueste:thema([['Leuchtturm auf der Klippe',14],['Schiffswrack',11],['Werft am Strand',13],['Segelboot am Steg',11],['Wellenbrecher',10]],
      ['Kokospalme','Strandwinde','Seetang','Strandnelke'],['Wal','Delfin','Meeresschildkröte','Seestern','Einsiedlerkrebs'],['Anker im Sand','Seemannskiste','Buddelschiff','Schiffsglocke','Jakobsmuschel']),
    flusslauf:thema([['Bootssteg mit Kahn',11],['Fischräucherei',12],['Hafenmauer',11],['Haus auf Stelzen',12]],
      ['Mangrove','Queller','Strandwinde','Lagunenlilie'],['Seeotter','Kormoran','Seekuh','Fischschwarm'],['Treibholz','Seeglas','Glaskugel vom Netz','Spiralmuschel']),
    seeufer:thema([['Lagunenhaus',11],['Holzsteg ins Meer',10],['Floßhaus',11],['Strandhütte',10]],
      ['Lagunenlilie','Queller','Mangrove','Schraubenpalme'],['Pelikan','Seekuh','Kugelfisch','Anemonenfisch'],['Seeglas','Sanddollar','Spiralmuschel','Kaurischnecke']),
    huegel:thema([['Ausguck auf Stelzen',12],['Kapelle am Meer',13],['Vogelfelsen',11],['Hütte aus Treibholz',11]],
      ['Dünenrose','Strandkiefer','Strandnelke','Meerkohl'],['Papageitaucher','Kormoran','Pelikan','Einsiedlerkrebs'],['Fernrohr','Möwenfeder','Kompass im Sand','Treibholz']),
    berge:thema([['Leuchtturm auf der Klippe',14],['Klippenhaus',13],['Kreidehöhle',12],['Vogelfelsen',11],['Kapelle am Meer',13]],
      ['Strandkiefer','Strandnelke','Meerkohl','Dünenrose'],['Papageitaucher','Kormoran','Basstölpel','Pelikan'],['Fernrohr','Schiffsglocke','Möwenfeder','Anker im Sand']),   // Basstölpel statt Seeotter seit Paket 17
    /* Seit Paket 17: Vulkaninsel mit dunklem Kegel, Lavastrom, schwarzem Strand */
    vulkaninsel:thema([['Hütte aus Lavastein',11],['Dampfbad an der Quelle',10],['Wetterwarte am Krater',13],['Taucherhütte',11],['Leuchtboje',10]],
      ['Silberschwert','Ohia-Baum','Lavakaktus','Kokospalme'],['Blaufußtölpel','Fregattvogel','Rote Klippenkrabbe','Meeresschildkröte'],['Bimsstein','Vulkanglas','Schwefelkristall','Buddelschiff']),
    feld:thema([['Netzschuppen',10],['Strandhütte',10],['Fischräucherei',12],['Werft am Strand',13]],
      ['Meerkohl','Strandnelke','Dünenrose','Queller'],['Einsiedlerkrebs','Pelikan','Seestern','Kormoran'],['Treibholz','Möwenfeder','Kompass im Sand','Sanddollar'])
  }
});

/* Meer, Regel 4 (Paket 29, Nutzer 2026-12-19: "Meer wie Urzeit"). Die Karte ist Meer 2 (weltkarte.js, flut 2): eine kleine Startinsel,
   sonst fast nur Wasser, etwa jedes dritte Gebiet mit Insel, dazu Korallenriff, Kelpwald, offene See und Tiefsee ganz aus Wasser.
   Wie in der Urzeit stehen die Tiere im Mittelpunkt: zwei Tierplätze, und die Anteile der Check-ins (MEER_QUELLEN) gehen öfter
   zu den Tieren als in den anderen Welten (Vorhaben 35 statt 20 Prozent, Gedanke 30 statt 15, Stimmung 45 statt 25).
   Bauwerke in den Wassergebieten stehen auf offenem Wasser (Ort 'see' in orte.js): Boote vor Anker, Flöße, Tonnen, ein Feuerschiff.
   Gleich in allen Gebieten mit Land wie Regel 3. Eingefroren, sobald eine Welt damit wächst. */
export const MEER_QUELLEN=Object.freeze({
  vorhaben:Object.freeze({bauwerk:45,pflanze:10,tier:35,ueberraschung:10}),
  gedanke:Object.freeze({bauwerk:10,pflanze:45,tier:30,ueberraschung:15}),
  stimmung:Object.freeze({bauwerk:5,pflanze:20,tier:45,ueberraschung:30})
});
const MEER_STARTINSEL=thema([['Strandhütte',10],['Pfahlhaus',11],['Netzschuppen',10],['Holzsteg ins Meer',10],['Hütte aus Treibholz',11],['Leuchtfeuer am Hafen',12]],
  ['Kokospalme','Strandwinde','Dünenrose','Strandnelke','Seetang','Strandkiefer'],['Einsiedlerkrebs','Seehund','Silbermöwe','Delfin','Seestern','Pelikan'],
  ['Jakobsmuschel','Seeglas','Treibholz','Kompass im Sand','Sanddollar','Möwenfeder']);
const MEER_2=Object.freeze({
  maxSchritteProTag:3,
  bauwerkeProGebiet:3,
  plaetze:[
    {platz:'bauwerk',art:'bauwerk',gewicht:34},
    {platz:'pflanze-a',art:'pflanze',gewicht:14},
    {platz:'tier',art:'tier',gewicht:22},
    {platz:'tier-b',art:'tier',gewicht:18},
    {platz:'ueberraschung',art:'ueberraschung',gewicht:12}
  ],
  pfad:{name:'Steg übers Wasser',schritte:4,stufen:['Pfähle','Steg','Weite dahinter']},
  ...MEER_STARTINSEL,
  erstesGebiet:{art:'lichtung',name:'Kleine Insel'},
  karte:true,
  startFrei:true,
  merkmale:'meer',
  flut:2,   // Meer 2 (weltkarte.js)
  orte:true,
  quellen:MEER_QUELLEN,
  gebiete:[
    {art:'lichtung',name:'Kleine Insel'},
    {art:'insel',name:'Insel'},
    {art:'vulkaninsel',name:'Vulkaninsel'},
    {art:'riff',name:'Korallenriff'},
    {art:'kelpwald',name:'Kelpwald'},
    {art:'hochsee',name:'Offene See'},
    {art:'tiefsee',name:'Tiefsee'}
  ],
  themen:{
    lichtung:MEER_STARTINSEL,
    insel:thema([['Inselhaus',11],['Hängebrücke zur Insel',12],['Leuchtboje',10],['Taucherhütte',11],['Muschelturm',13],['Fischerboot vor Anker',11]],
      ['Kokospalme','Mangrove','Seetang','Hirnkoralle'],['Meeresschildkröte','Einsiedlerkrebs','Delfin','Seestern','Papageitaucher','Seehund','Silbermöwe'],['Seemannskiste','Buddelschiff','Treibholz','Jakobsmuschel']),
    vulkaninsel:thema([['Hütte aus Lavastein',11],['Dampfbad an der Quelle',10],['Wetterwarte am Krater',13],['Taucherhütte',11],['Leuchtboje',10]],
      ['Silberschwert','Ohia-Baum','Lavakaktus','Seetang'],['Blaufußtölpel','Fregattvogel','Rote Klippenkrabbe','Meeresschildkröte','Mantarochen'],['Bimsstein','Vulkanglas','Treibholz','Buddelschiff']),
    riff:thema([['Taucherfloß',11],['Taucherglocke',12],['Fischerboot vor Anker',11],['Fahrwassertonne',10]],
      ['Hirnkoralle','Fächerkoralle','Geweihkoralle','Seeanemone'],['Anemonenfisch','Rochen','Kugelfisch','Muräne','Gemeiner Krake','Langschnäuziges Seepferdchen','Mantarochen','Meeresschildkröte'],['Spiralmuschel','Kaurischnecke','Glaskugel vom Netz','Jakobsmuschel']),
    kelpwald:thema([['Muschelfarm',11],['Fischerboot vor Anker',11],['Taucherfloß',11],['Fahrwassertonne',10]],
      ['Riesentang','Seetang','Seeanemone','Fächerkoralle'],['Seeotter','Fischschwarm','Sardinenschwarm','Seehund','Langschnäuziges Seepferdchen','Qualle','Gemeiner Krake'],['Glaskugel vom Netz','Treibholz','Schiffsglocke','Buddelschiff']),
    hochsee:thema([['Feuerschiff',13],['Fischerboot vor Anker',11],['Fahrwassertonne',10],['Muschelfarm',11]],
      ['Riesentang','Seetang','Seeanemone','Fächerkoralle'],['Delfin','Sardinenschwarm','Schwertwal','Mantarochen','Silbermöwe','Qualle','Meeresschildkröte'],['Treibholz','Glaskugel vom Netz','Buddelschiff','Schiffsglocke']),
    tiefsee:thema([['Feuerschiff',13],['Taucherglocke',12],['Fahrwassertonne',10],['Fischerboot vor Anker',11]],
      ['Riesentang','Seeanemone','Seetang','Fächerkoralle'],['Buckelwal','Walhai','Wal','Schwertwal','Qualle','Sardinenschwarm'],['Schiffsglocke','Glaskugel vom Netz','Buddelschiff','Treibholz'])
  }
});

/* Paket 35 (Nutzer, 2026-12-20): Welten, in denen es wenig Bauwerke gibt, öffnen sich über ihre Tiere. Auf dem Bauwerk-Platz
   wechseln sich Bauwerke und Herden ab (folge), danach kommt wie immer der Pfad. Eine Herde ist ein Tier mit herde: true, das
   wie ein Bauwerk Schritte braucht und am Bauplatz wohnt. Urzeit: ein Bauwerk, zwei Herden, dann ein Wildwechsel.
   Meer: zwei Bauten, eine Herde, dann der Steg. herden: Herdentiere je Gebietsart, die ersten aus der Mischung ziehen ein. */
const HERDE_SCHRITTE=10;
const mitHerden=(R,folge,herden,pfad)=>{
  const t=Object.fromEntries(Object.keys(R.themen).filter(k=>k!=='berge').map(k=>[k,Object.freeze({...R.themen[k],
    herde:(herden[k]??herden.lichtung).map(name=>({name,schritte:HERDE_SCHRITTE,stufen:TIER_STUFEN}))})]));
  if('berge' in R.themen)t.berge=t.vulkan??t.lichtung;   // die Urzeit macht aus allen Bergen Feuerberge
  return Object.freeze({...R,folge,...(pfad?{pfad}:{}),themen:Object.freeze(t)})};
const URZEIT_4=mitHerden(allesZaehlt(mitOrten(URZEIT_1)),['bauwerk','herde','herde'],{
  lichtung:['Triceratops','Parasaurolophus','Brachiosaurus'],farnwald:['Brachiosaurus','Lessemsaurus'],sumpf:['Parasaurolophus','Lessemsaurus'],
  teergrube:['Triceratops','Argentinosaurus'],flusslauf:['Parasaurolophus','Brachiosaurus'],seeufer:['Parasaurolophus','Lessemsaurus'],
  huegel:['Triceratops','Stegosaurus','Lessemsaurus'],feld:['Triceratops','Argentinosaurus','Stegosaurus'],kueste:['Parasaurolophus','Triceratops'],
  vulkan:['Stegosaurus','Triceratops']},
  {name:'Wildwechsel',schritte:4,stufen:['Fährte','Wildwechsel','Weite dahinter']});
const MEER_5=mitHerden(MEER_2,['bauwerk','bauwerk','herde'],{
  lichtung:['Seehund','Delfin'],insel:['Seehund','Delfin'],vulkaninsel:['Delfin','Seehund'],riff:['Delfin'],kelpwald:['Seehund','Delfin'],
  hochsee:['Delfin','Schwertwal'],tiefsee:['Schwertwal','Delfin']});

/* Kataloge pro Welt (Paket 11a). Jede Welt zählt ihre Regeln selbst ab 1. Die Standardwelt behält 1, 2 und 3 unverändert.
   Ein Stand merkt sich die Welt in wachstum.welt (fehlt es, gilt 'standard') und die Regel in wachstum.regelVersion. */
export const STANDARDWELT='standard';
export const KATALOGE=Object.freeze({standard:REGELN,
  fantasy:Object.freeze({1:FANTASY_1,2:mitOrten(FANTASY_1),3:allesZaehlt(mitOrten(FANTASY_1))}),
  urzeit:Object.freeze({1:URZEIT_1,2:mitOrten(URZEIT_1),3:allesZaehlt(mitOrten(URZEIT_1)),4:URZEIT_4}),
  meer:Object.freeze({1:MEER_1,2:mitOrten(MEER_1),3:allesZaehlt(mitOrten(MEER_1)),4:MEER_2,5:MEER_5})});
export const AKTUELLE_REGEL=Object.freeze({standard:AKTUELLE_REGEL_VERSION,fantasy:3,urzeit:4,meer:5});
export const aktuelleRegelVon=(welt=STANDARDWELT)=>AKTUELLE_REGEL[welt]??AKTUELLE_REGEL_VERSION;

export function regel(version=AKTUELLE_REGEL_VERSION,welt=STANDARDWELT){
  const k=KATALOGE[welt??STANDARDWELT];
  if(!k)throw new Error(`Die Welt "${welt}" kennt diese Version der App nicht. Bitte die App neu laden.`);
  const r=k[version];
  if(!r)throw new Error(`Die Wachstumsregel ${version} kennt diese Version der App nicht. Bitte die App neu laden.`);
  return r;
}
/* Die Regel eines Stands (wachstum: {welt?, regelVersion}) */
export const regelVon=w=>regel(w?.regelVersion??aktuelleRegelVon(w?.welt),w?.welt??STANDARDWELT);

/* Stufe aus den bisherigen Schritten. null heißt: Platz ist da, aber noch nichts begonnen.
   Der erste Schritt zeigt die erste Stufe, der letzte immer die letzte ("fertig"). */
export function stufeAus(schritte,noetig,stufen){
  if(schritte<=0)return null;
  if(schritte>=noetig)return stufen.length-1;
  if(noetig<=1)return stufen.length-1;
  return Math.min(stufen.length-2,Math.floor((schritte-1)*(stufen.length-1)/(noetig-1)));
}
