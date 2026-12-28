/* Lebendige Karte (Paket 12, neu geordnet in Paket 19): was Dinge und Tiere sagen, wenn man sie antippt. Reine Logik, in Node testbar.
   Seit Paket 19: Stoische Gedanken sind das Wichtigste. Dazu kurze Sprüche (eigene bei manchen Tieren und Gebäuden, sonst die ruhigen
   Sätze der Welt), kleine Rätsel, wenige Witze, und manchmal sagt etwas gar nichts (drei Punkte). Was noch entsteht, sagt nichts.
   Ein Zuhause sagt, ob sein Tier gerade schläft. Tiere haben ihr Geräusch. Ein Rätsel löst sich beim zweiten Tipp auf dasselbe Ding.
   Truhen und Flaschenpost öffnen sich und zeigen ein Fundstück: einen eigenen Gedanken aus einem früheren Eintrag, sonst einen
   ruhigen Satz. Alles bleibt auf dem Gerät.
   Ton: freundlich, kein Druck, kein Lob für Leistung, keine Ausrufezeichen. */
import {regungVon} from '../canvas/regung.js';
import {tagKnapp} from '../ui/datum.js';

/* Stoische Gedanken, eigene Worte, für alle Welten. Keine Zitate: die stehen in ZITATE, mit Name und Stelle. */
export const STOISCH=[
  'Was du nicht ändern kannst, darfst du liegen lassen.','Du musst heute nicht alles verstehen.','Ein Schritt reicht. Der nächste kommt morgen.',
  'Was andere denken, liegt nicht in deiner Hand. Was du tust, schon.','Ärger ist ein schwerer Rucksack. Du darfst ihn absetzen.',
  'Wie du antwortest, entscheidest du.','Gut reicht. Perfekt muss nichts sein.','Die meisten Sorgen treffen nie ein.',
  'Den Wind bestimmst du nicht. Nur, wie du dich hinstellst.','Frag dich: Liegt das bei mir? Wenn nicht, lass es ziehen.',
  'Du hast schon schwerere Tage geschafft als diesen.','Freundlich bleiben kostet weniger, als man denkt.',
  'Heute wäre ein guter Tag, eine Sache gut zu machen. Nur eine.','Nicht alles braucht eine Meinung von dir.',
  'Ruhe ist keine Belohnung. Du darfst sie dir einfach nehmen.','Du bist nicht deine Gedanken. Du kannst sie anschauen.',
  'Was dir heute passiert, ist Übungsstoff.','Wer wenig braucht, hat viel.','Du kannst etwas verlieren und trotzdem ganz bleiben.',
  'Erst atmen. Dann antworten.','Zufrieden wird man da, wo das Vergleichen aufhört.','Gestern ist erledigt. Morgen ist noch nicht da. Jetzt ist genug Platz.',
  'Ein Fehler ist ein Hinweis, kein Urteil.','Du darfst ein Ziel haben und den Weg trotzdem mögen.',
  'Was die anderen tun, ist ihre Sache. Wie du lebst, ist deine.','Wenn es stürmt, halt dich an dem fest, was in dir ruhig ist.',
  'Deine Gelassenheit kann dir niemand nehmen. Du kannst sie höchstens vergessen.','Ein guter Tag braucht keine Zuschauer.',
  'Alles, was kommt, geht auch wieder.','Du musst nicht gewinnen. Gut handeln reicht.','Abends fragen: Was war heute gut? Morgens: Was liegt bei mir?',
  'Was du hast, hast du jetzt. Schau es dir an.','Du darfst langsam sein und trotzdem ankommen.',
  'Was zählt, ist, wie du heute handelst. Wie es ausgeht, liegt nicht nur bei dir.','Du kannst nicht alles kontrollieren. Das ist auch eine Erleichterung.',
  'Wer sich selbst nicht hetzt, wird schwer gehetzt.'
];

/* Zitate echter Menschen. Nur die, die der Nutzer nach seinem Gegencheck aus ZITATE.md ausgewählt hat (2026-12-09:
   M4, M5, M8, M9, M11, E2, E3, S3, S4, S6, S7). Jede Stelle ist in einer gemeinfreien englischen Übersetzung nachgeschlagen
   (Long, Higginson, Gummere, Basore), der deutsche Satz ist eine eigene, sinngemäße Übertragung. Bei Brief 71 ist die
   Absatzzählung der Quelle unklar, darum ohne Absatz. {text, wer, stelle} */
export const ZITATE=[
  {text:'Lebe nicht, als hättest du zehntausend Jahre. Solange du lebst und es kannst, sei gut.',wer:'Mark Aurel',stelle:'Selbstbetrachtungen 4,17'},
  {text:'Sei wie der Felsen am Meer, an dem sich die Wellen brechen. Er steht fest, und um ihn wird das Wasser ruhig.',wer:'Mark Aurel',stelle:'Selbstbetrachtungen 4,49'},
  {text:'Schau nach innen. Dort ist die Quelle des Guten, und sie sprudelt immer, wenn du weiter gräbst.',wer:'Mark Aurel',stelle:'Selbstbetrachtungen 7,59'},
  {text:'Für ein glückliches Leben braucht es nur sehr wenig.',wer:'Mark Aurel',stelle:'Selbstbetrachtungen 7,67'},
  {text:'Rede nicht länger darüber, wie ein guter Mensch sein sollte. Sei einer.',wer:'Mark Aurel',stelle:'Selbstbetrachtungen 10,16'},
  {text:'Nicht die Dinge beunruhigen die Menschen, sondern ihre Sicht auf die Dinge.',wer:'Epiktet',stelle:'Handbüchlein 5'},
  {text:'Verlange nicht, dass alles geschieht, wie du willst. Wünsch dir, dass es geschieht, wie es geschieht, dann geht es dir gut.',wer:'Epiktet',stelle:'Handbüchlein 8'},
  {text:'Arm ist nicht, wer zu wenig hat, sondern wer mehr begehrt.',wer:'Seneca',stelle:'Briefe an Lucilius 2,6'},
  {text:'Was ich erreicht habe? Ich habe begonnen, mir selbst ein Freund zu sein.',wer:'Hekaton, bei Seneca',stelle:'Briefe an Lucilius 6,7'},
  {text:'Wer nicht weiß, welchen Hafen er ansteuert, für den ist kein Wind der richtige.',wer:'Seneca',stelle:'Briefe an Lucilius 71'},
  {text:'Wir haben nicht zu wenig Zeit. Wir verschwenden viel davon.',wer:'Seneca',stelle:'Von der Kürze des Lebens 1'}
];

/* Kurze Sprüche einzelner Tiere, Gebäude und Pflanzen, nach Namen. Wer hier fehlt, nimmt die ruhigen Sätze seiner Welt. */
export const SPRUECHE={
  /* Standard */
  'Hütte mit Kamin':['Ein warmer Ofen fragt nicht, was du heute geschafft hast.','Drinnen ist es still. Komm, wann du willst.'],
  'Brunnen':['Tief unten ist das Wasser ruhig, egal wie es oben aussieht.'],
  'Holzbrücke':['Ich verbinde zwei Ufer. Mehr muss ich nicht.'],
  'Laternenturm':['Ein kleines Licht reicht, um den nächsten Schritt zu sehen.'],
  'Wassermühle':['Das Wasser kommt und geht. Ich drehe mich einfach weiter.'],
  'Windmühle':['Den Wind mache ich nicht. Ich stelle nur die Flügel richtig.'],
  'Leuchtturm':['Ich stehe hier und leuchte. Wer kommt, der kommt.'],
  'Sternwarte':['Von weit weg sehen die meisten Sorgen sehr klein aus.'],
  'Kapelle':['Hier darf man einfach sitzen. Ohne Grund.'],
  'Aussichtsturm':['Von hier oben sieht man, wie weit du schon gegangen bist.'],
  'Bienenhaus':['Jede Biene trägt nur ein bisschen. Zusammen wird es Honig.'],
  'Bienenstock':['Jede Biene trägt nur ein bisschen. Zusammen wird es Honig.'],
  'Steg am Fluss':['Der Fluss nimmt mit, was du ihm gibst.'],
  'Berghütte':['Der Gipfel läuft nicht weg. Erst mal Tee.'],
  'Iglu':['Aus kaltem Schnee kann ein warmes Haus werden.'],
  'Reh':['Wenn ich nicht weiß, wohin, bleibe ich stehen. Das ist auch eine Antwort.'],
  'Fuchs':['Klug ist, wer weiß, wann er Pause macht.'],
  'Igel':['Stacheln sind in Ordnung. Darunter bin ich weich.'],
  'Eule':['Wer viel zuhört, muss wenig reden.'],
  'Schildkröte':['Mein Zuhause habe ich immer dabei. Du auch, irgendwie.'],
  'Biber':['Ein Ast nach dem anderen. So entsteht ein Damm.'],
  'Kuh':['Ich kaue alles zweimal. Gedanken auch.'],
  'Steinbock':['Steil heißt nur: langsamer gehen.'],
  'Apfelbaum':['Erst Blüte, dann Frucht. Dazwischen viel Warten.'],
  'Birke':['Ich biege mich im Wind und breche nicht.'],
  'Sonnenblumen':['Wir drehen uns zum Licht. Das darfst du auch.'],
  'Edelweiß':['Ich wachse da, wo es karg ist. Es geht.'],
  'Steinkreis':['Wir stehen schon sehr lange hier. Eile kennen wir nicht.'],
  'Schneemann':['Ich weiß, dass ich taue. Heute stehe ich trotzdem gern hier.'],
  'Bank am Hang':['Setz dich. Die Aussicht wartet nicht auf einen besseren Moment.'],
  /* Neue Landschaften (v161) */
  'Haus aus schwarzem Stein':['Der Stein war einmal flüssig. Jetzt hält er den Wind ab.'],
  'Schmiede':['Eisen wird weich, wenn man wartet. Hämmern kommt danach.'],
  'Vulkanwarte':['Ich schaue jeden Tag nach dem Berg. Meistens raucht er nur ein bisschen.'],
  'Badehaus an der Quelle':['Das Wasser ist schon warm. Du musst nur noch die Schuhe ausziehen.'],
  'Moorkate':['Dickes Dach, kleine Fenster. Mehr braucht ein nasser Tag nicht.'],
  'Heidehof':['Die Heide blüht spät im Jahr. Hier wartet man gern darauf.'],
  'Bohlensteg im Moor':['Brett für Brett kommt man trocken rüber.'],
  'Schafstall in der Heide':['Abends kommen alle zurück. Bis dahin steht die Tür offen.'],
  'Forsthaus':['Bäume denken in Jahrzehnten. Das färbt ab.'],
  'Hochsitz':['Hier oben muss man nur still sein. Der Rest kommt von allein vorbei.'],
  'Köhlerhütte':['Ein Meiler glimmt tagelang. Wer zu früh aufmacht, hat nur Asche.'],
  'Waldschänke':['Suppe ist fertig. Setz dich irgendwohin.'],
  'Lehmhaus':['Draußen ist es heiß, drinnen kühl. Dicke Wände helfen.'],
  'Haus in der Felswand':['Der Fels war zuerst da. Ich habe mich nur reingesetzt.'],
  'Windrad am Brunnen':['Kommt Wind, kommt Wasser. Kommt keiner, warte ich.'],
  'Handelsposten':['Tausche Gelassenheit gegen eine gute Geschichte.'],
  'Islandpferd':['Regen von der Seite kenne ich. Ich stelle mich einfach mit dem Rücken hin.'],
  'Kranich':['Im Herbst ziehe ich los, im Frühling bin ich wieder da. Mehr Plan habe ich nicht.'],
  'Hirsch':['Mein Geweih werfe ich jedes Jahr ab. Es kommt wieder.'],
  'Eichhörnchen':['Ich habe Nüsse vergraben. Wo, fällt mir bestimmt noch ein.'],
  'Dromedar':['Ich trinke, wenn es etwas gibt. Dazwischen gehe ich langsam.'],
  'Gürteltier':['Wenn es mir zu viel wird, mache ich mich klein. Danach gehe ich weiter.'],
  'Säulenkaktus':['Ich wachse sehr langsam. Beschwert hat sich noch keiner.'],
  'Findling':['Das Eis hat mich hergetragen. Seitdem liege ich hier ganz gut.'],
  /* Fantasy */
  'Feenturm':['Hoch oben ist es leiser. Unten auch, wenn man hinhört.'],
  'Hügelhaus mit runder Tür':['Ein gutes Zuhause hat immer einen Kessel auf dem Feuer.'],
  'Gasthaus am Hügel':['Jeder Weg wird kürzer mit einer Pause in der Mitte.'],
  'Zauberwerkstatt':['Die meisten Zauber sind Übung. Sehr viel Übung.'],
  'Sprechender Baum':['Ich spreche selten. Dann lohnt es sich.'],
  'Weise Eule':['Ich weiß vieles nicht. Das macht mich ruhig.'],
  'Einhorn':['Besonders sein heißt nicht, dass man sich beeilen muss.'],
  'Drache':['Auf seinem Gold schläft ein Drache auch nicht besser als du in deinem Bett.'],
  'Kleiner Drache':['Groß werde ich noch. Erst mal übe ich Rauchkringel.'],
  'Zwerg':['Gutes Gestein braucht Zeit. Gute Tage auch.'],
  'Burg':['Mauern schützen. Die Tür muss man trotzdem selbst aufmachen.'],
  'Weißer Wächterbaum':['Ich wache. Du darfst schlafen.'],
  'Schwert im Stein':['Manches löst man nicht mit Kraft.'],
  'Wunschstein':['Wünsch dir etwas, das in deiner Hand liegt.'],
  'Eisriese':['Ich bin groß und langsam. Das passt gut zusammen.'],
  'Mondbrunnen':['Im stillen Wasser sieht man den Mond erst, wenn es ruhig wird.'],
  'Zaubertrank':['Die Zutat für heute: ein Löffel Geduld.'],
  'Krummbaum':['Krumm gewachsen und trotzdem ein Baum.'],
  /* Urzeit (Paket 18: eigene Sprüche der Tiere mit echten Namen) */
  'Ankylosaurus':['Ich geb dir \'ne Keule auf die Nase. War nur Spaß. Meistens.','Mein Rücken ist aus Knochenplatten. Umarmen ist schwierig.'],
  'Brachiosaurus':['Von hier oben ist das meiste klein. Auch der Ärger.'],
  'Argentinosaurus':['Ich gehe langsam. Bei meiner Größe kommt man trotzdem weit.','Wie schwer ich war, weiß niemand genau. Gefunden hat man nur ein paar Knochen.'],
  'Tyrannosaurus':['Meine Arme sind kurz. Ich komme trotzdem zurecht.'],
  'Stegosaurus':['Wofür die Platten genau waren, weiß bis heute keiner sicher. Mir gefallen sie.'],
  'Triceratops':['Drei Hörner, ein Schild. Ich bleibe lieber ruhig.'],
  'Parasaurolophus':['Durch meinen Kamm klingt meine Stimme tief. So vermuten es die Forscher.'],
  'Quetzalcoatlus':['Ich konnte fliegen. Am Boden gehe ich auf allen vieren, wie eine sehr lange Giraffe.'],
  'Compsognathus':['Klein ist schnell. Schnell ist gut.'],
  'Dimetrodon':['Ich bin kein Dinosaurier. Ich war schon lange vor ihnen da.'],
  'Meganeura':['Die Luft war damals reicher an Sauerstoff. Vielleicht wurde ich deshalb so groß.'],
  'Lessemsaurus':['Ich war einer der ersten Großen. Die Langhälse kamen nach mir.'],
  'Hybodus':['Zwei Stacheln am Rücken. Fass lieber nicht an.'],
  'Ginkgo':['Ich habe schon viele Zeiten überstanden. Eilig hatte ich es nie.'],
  'Ammonit':['Ich wachse in Kreisen. Jeder Kreis ein bisschen weiter.'],
  /* Meer */
  'Leuchtturm auf der Klippe':['Ich stehe hier und leuchte. Wer kommt, der kommt.'],
  'Leuchtfeuer am Hafen':['Ein Licht am Hafen sagt nur: Hier ist Ruhe.'],
  'Strandhütte':['Sand an den Füßen, und heute muss nichts mehr.'],
  'Pfahlhaus':['Wenn die Flut kommt, bleibe ich trotzdem trocken. Dafür sind die Pfähle da.'],
  'Schiffswrack':['Ich fahre nicht mehr. Jetzt bin ich ein Zuhause für Fische.'],
  'Wellenbrecher':['Die Wellen kommen jeden Tag. Ich nehme sie nicht persönlich.'],
  'Meeresschildkröte':['Ich finde immer zurück. Lass dir Zeit.'],
  'Wal':['Tief unten ist es ruhig, egal wie hoch die Wellen sind.'],
  'Delfin':['Spielen ist auch ernst gemeint.'],
  'Seekuh':['Ich fresse langsam, ich schwimme langsam. Mir fehlt nichts.'],
  'Seeotter':['Halt dich an jemandem fest, wenn die Strömung zieht.'],
  'Buckelwal':['Ich singe lange Lieder. Wer zuhört, muss nicht antworten.'],
  'Walhai':['Ich bin riesig und esse nur ganz Kleines. Groß sein heißt nicht, viel zu brauchen.'],
  'Mantarochen':['Ich fliege unter Wasser. Langsam reicht.'],
  'Gemeiner Krake':['Acht Arme, und trotzdem mache ich eine Sache nach der anderen.'],
  'Langschnäuziges Seepferdchen':['Ich halte mich am Seegras fest, wenn es zieht. Das ist klug, nicht schwach.'],
  'Seehund':['Erst auf dem warmen Stein liegen. Dann weitersehen.'],
  'Einsiedlerkrebs':['Wird das Haus zu klein, zieht man um. Ganz ohne Drama.'],
  'Seestern':['Ich bewege mich kaum und komme trotzdem an.'],
  'Qualle':['Ich lasse mich treiben. Das ist kein Aufgeben.'],
  'Kokospalme':['Im Sturm biege ich mich. Danach stehe ich wieder.'],
  'Mangrove':['Meine Wurzeln halten das Ufer. Halt geben ist leise Arbeit.'],
  'Hirnkoralle':['Ich wachse jedes Jahr ein kleines Stück. Das reicht.'],
  'Gezeitenbecken':['Bei Ebbe sieht man, was sonst verborgen ist.']
};

/* Was ein Zuhause sagt, wenn man es antippt */
export const ZUHAUSE={schlaeft:'Schläft gerade.',weg:'Gerade unterwegs.'};

const STANDARD={
  saetze:[
    'Hier ist es gerade ganz still.','Der Wind riecht nach Regen.','Ich stehe einfach hier. Das reicht.','Hörst du das Summen im Gras?',
    'Rascheln. Dann wieder Ruhe.','Die Sonne hat mich vorhin gekitzelt.','Ich zähle Wolken. Bis jetzt sieben.','Schön, dass du vorbeischaust.',
    'Ein Käfer hat mir guten Morgen gesagt.','Langsam ist auch eine Geschwindigkeit.','Plitsch. Irgendwo ist ein Frosch ins Wasser gesprungen.',
    'Heute muss nichts Großes passieren.','Die Bienen haben viel zu erzählen.','Pssst. Da hinten schläft jemand.','Morgen wächst bestimmt wieder etwas.',
    'Im Wald knackt ein Ast.','Ich mag es, wenn es nach Holz riecht.','Einmal tief durchatmen. So.','Der Fluss hat heute leise Laune.','Ein Blatt ist mir auf den Kopf gefallen. Ich lasse es liegen.'
  ],
  witze:[
    ['Was sagt die Wiese zum Rasenmäher?','Bitte nur die Spitzen.'],['Warum summen Bienen?','Weil sie den Text vergessen haben.'],
    ['Was ist grün und klopft an die Tür?','Ein Klopfsalat.'],['Treffen sich zwei Schnecken. Sagt die eine:','Nicht so schnell, ich komme kaum mit.'],
    ['Was ist ein Keks unter einem Baum?','Ein schattiges Plätzchen.'],['Was liegt am Strand und spricht undeutlich?','Eine Nuschel.'],
    ['Wie nennt man einen Bumerang, der nicht zurückkommt?','Stock.'],['Was ist braun und sitzt hinter Gittern?','Eine Knastanie.'],
    ['Was sitzt auf dem Baum und ruft Aha?','Ein Uhu mit Sprachfehler.'],['Was essen Kühe am liebsten zum Frühstück?','Muhsli.'],
    ['Was sagt der große Stift zum kleinen Stift?','Wachs mal, Stift.'],['Warum können Seeräuber keinen Kreis berechnen?','Weil sie Pi raten.']
  ],
  raetsel:[
    ['Es hat Wurzeln, die niemand sieht, ist höher als jeder Baum und wächst doch nie. Was ist das?','Ein Berg.'],
    ['Je mehr du davon wegnimmst, desto größer wird es. Was ist das?','Ein Loch.'],['Was hat einen Hals, aber keinen Kopf?','Eine Flasche.'],
    ['Was läuft, hat aber keine Beine?','Das Wasser im Fluss.'],['Was wird nass, während es trocknet?','Ein Handtuch.'],
    ['Es hat Zähne, aber beißt nie. Was ist das?','Ein Kamm.'],['Was hat ein Bett, schläft aber nie?','Ein Fluss.'],
    ['Was gehört dir, wird aber von anderen öfter benutzt als von dir?','Dein Name.'],['Was kann man fangen, aber nicht werfen?','Einen Schnupfen.'],
    ['Morgens geht es auf vier Beinen, mittags auf zwei, abends auf drei. Wer ist das?','Der Mensch: als Kind, als Erwachsener und im Alter mit Stock.']
  ],
  geraeusche:{
    /* Neue Landschaften (v161) */
    'Islandpferd':'Brrr.','Feuersalamander':'Tapp tapp, ganz leise.','Kolkrabe':'Krrok.','Turmfalke':'Kikiki.','Heidschnucken':'Mäh.','Kranich':'Trru trru.','Birkhuhn':'Kuller kuller.',
    'Moorfrosch':'Blubb blubb.','Hirsch':'Ein tiefes Röhren.','Eichhörnchen':'Knack.','Wildschwein':'Grunz.','Specht':'Tok tok tok tok.','Wüstenfuchs':'Wiff.','Dromedar':'Mmmöh.',
    'Gürteltier':'Scharr scharr.','Wegekuckuck':'Tapp tapp tapp, schon weg.','Geysir':'Gluck. Gluck. Pschhh.','Lagerfeuer':'Knister.',
    'Ente':'Quak.','Kuh':'Muuh.','Schafe':'Mäh.','Ziege':'Meck meck.','Hühner':'Gack gack.','Frosch':'Quaak.','Eule':'Huhu.','Schneeeule':'Huhu.',
    'Fuchs':'Kek kek.','Hase':'Mümmel.','Feldhase':'Mümmel.','Schneehase':'Mümmel, im Schnee.','Biber':'Klopf klopf.','Möwen':'Kiäh.','Robbe':'Ouh ouh.',
    'Pinguine':'Watschel, watschel.','Igel':'Schnüffel.','Reh':'Tapp. Tapp.','Libellen':'Sirr.','Schwan':'Huff.','Storch':'Klapper klapper.','Reiher':'Kraak.',
    'Yeti':'Hmmm. Gemütlich hier.','Dachs':'Grummel.','Murmeltier':'Pfiff.','Steinbock':'Klack.','Krabbe':'Klick klick.','Schildkröte':'Ganz. Langsam.',
    'Eisvogel':'Tiit.','Fischotter':'Platsch.','Bienenstock':'Summ summ.','Glühwürmchen':'Ein kleines Leuchten.'
  }
};

const FANTASY={
  saetze:[
    'Der Nebel hat heute nach Zimt gerochen.','Ich habe einen Stern aufbewahrt. Für trübe Tage.','Die Irrlichter tanzen nur, wenn keiner hinschaut.',
    'Ein Drache ist vorhin über mich hinweggeflogen. Ganz leise.','Hier wohnt ein kleiner Zauber. Er schläft gerade.',
    'Die Feen flüstern. Ich verstehe nur jedes dritte Wort.','Funkel. Funkel. Pause.','Mein liebstes Geräusch ist das Knistern von Mondlicht.',
    'Heute muss niemand zaubern.','Die Pilze haben sich wieder etwas erzählt.','Psst, das Einhorn schläft.','Im Moor blubbert es freundlich.',
    'Ich habe einen Wunsch frei. Ich hebe ihn noch auf.','Der Wald leuchtet heute ein bisschen mehr als gestern.',
    'Wenn du ganz still bist, hörst du die Kristalle klingen.','Ein Zwerg hat hier vorhin Pause gemacht.','Schön, dass du da bist. Der Nebel hat schon gefragt.',
    'Kleine Zauber brauchen Zeit.','Ich bin aus Sternenstaub. Ein bisschen zumindest.','Hörst du das? Irgendwo summt eine Feenglocke.'
  ],
  witze:[
    ['Warum gehen Drachen früh schlafen?','Damit sie morgens Feuer und Flamme sind.'],['Was trinkt eine Hexe am liebsten?','Hexpresso.'],
    ['Wie nennt man ein Einhorn ohne Horn?','Ein Pferd mit Geheimnis.'],['Was sagt ein Gespenst, wenn ihm etwas gefällt?','Buh-ravo.'],
    ['Was macht eine Elfe um elf?','Elfenpause.'],['Wo kaufen Drachen ihre Streichhölzer?','Nirgends. Sie zünden alles selbst an.'],
    ['Warum fliegen Hexen auf Besen?','Weil Staubsauger zu kurze Kabel haben.'],['Was sagt ein Kristall zum anderen?','Bei dir sehe ich ganz klar.'],
    ['Was macht ein Drache beim Zahnarzt?','Er sagt Aaah, und alle gehen in Deckung.'],['Warum kann ein Gespenst nicht lügen?','Man sieht direkt durch es hindurch.'],
    ['Was steht in der Zeitung der Feen?','Nur Gutes, in sehr kleiner Schrift.'],['Warum sind Zwerge so gute Zuhörer?','Sie sind immer ganz Ohr, nur etwas weiter unten.']
  ],
  raetsel:[
    ['Ich habe keine Flügel und fliege doch, ich habe keine Augen und weine doch. Wer bin ich?','Eine Wolke.'],
    ['Was kann durch Glas gehen, ohne es zu zerbrechen?','Das Licht.'],['Ich bin kein Drache und spucke doch Feuer, wenn man mich reibt. Wer bin ich?','Ein Streichholz.'],
    ['Was hat viele Tasten, öffnet aber keine Tür?','Ein Klavier.'],['Was ist leichter als eine Feder, und doch kann es niemand lange halten?','Der Atem.'],
    ['Je mehr davon da ist, desto weniger sieht man. Was ist das?','Die Dunkelheit.'],['Was hat eine Krone und ist doch kein König?','Ein Baum.'],
    ['Was reist um die ganze Welt und bleibt doch in seiner Ecke?','Eine Briefmarke.'],['Ich habe einen Rücken, aber keinen Bauch, und viele Seiten. Was bin ich?','Ein Buch.'],
    ['Wer spricht alle Sprachen und hat doch keine gelernt?','Das Echo.']
  ],
  geraeusche:{
    'Drache':'Grrrumm. Ganz freundlich gemeint.','Eisdrache':'Fffff. Ein bisschen kalt.','Kleiner Drache':'Pff. Ein kleines Rauchwölkchen.',
    'Einhorn':'Ein Wiehern mit Glitzer.','Greif':'Kriiä.','Schneegreif':'Kriiä, leise im Wind.','Schattenwolf':'Auuu.','Frostwolf':'Auuu. Der Schnee knirscht.',
    'Eisriese':'Bumm. Bumm. Hallo.','Fee':'Kling.','Zwerg':'Hm. Gutes Gestein hier.','Kobold':'Hihi.','Rabe':'Krah.','Schwarzer Kater':'Miau.',
    'Kröte mit Krone':'Quaak. Majestätisch.','Froschkönig':'Quak. Mit Krone.','Weise Eule':'Huhu. Ich weiß es auch nicht.','Goldschaf':'Mäh. Golden.',
    'Papagei':'Hallo. Hallo.','Seedrache':'Blubb.','Seeschlange':'Sssplatsch.','Krake':'Blubb blubb.','Mondhase':'Mümmel im Mondschein.',
    'Glühfuchs':'Kek. Und ein bisschen Leuchten.','Baumtroll':'Hmmmmm.','Elfenhirsch':'Ein leises Klingen im Geweih.','Waldgeist':'Wuuusch.',
    'Moorgeist':'Huuu. Nur ein bisschen gruselig.','Meerjungfrau':'Ein Lied, das nach Salz klingt.','Nixe':'Plitsch.','Wasserpferd':'Ein Wiehern wie eine Welle.',
    'Riesenschildkröte':'Ganz. Ganz. Langsam.','Schwanenprinz':'Huff. Mit Haltung.','Seepferdchen':'Schwupp.','Leuchtfische':'Blubb, leuchtend.',
    'Glühlibellen':'Sirr, mit Licht.','Feenmotten':'Flatter.','Yeti':'Hmmm. Gemütlich hier.'
  }
};

/* Seit Paket 13: die Urzeit. Seit Paket 18 trocken und sachlich: was man weiß, und was man nicht genau weiß. Sehr viel Zeit. */
const URZEIT={
  saetze:[
    'Baumfarne gab es schon lange vor den Dinosauriern.','Ich habe heute einem Brachiosaurus beim Kauen zugesehen. Eine Stunde lang.','Der Boden ist trocken. Der nächste Regen kommt bestimmt.',
    'Hier hat es niemand eilig. Die Steine schon gar nicht.','Im Sumpf blubbert es. Das ist Gas aus dem Schlamm.','Ein Pteranodon hat vorhin seinen Schatten über mich gelegt. Kurz war es kühl.',
    'Die Libellen hier haben Flügel so lang wie dein Arm.','Eine Million Jahre sind auch nur viele Mittwoche.','Heute muss nichts versteinern.',
    'Gras gibt es hier kaum. Das kommt erst viel später.','Die Eier im Nest liegen warm im Sand.','Jemand hat hier eine Hand an die Wand gemalt. In echt kamen die Menschen viel später.',
    'Es riecht nach Regen auf heißem Stein.','Der Sand ist rot vom Eisen darin.','Ein Ammonit hat Geduld. Ich übe noch.',
    'Der Tyrannosaurus hatte einen sehr guten Geruchssinn. Wahrscheinlich riecht er dich schon.','Ich bin aus Stein. Ich habe Zeit.','Schön, dass du da bist. Die Farne haben sich etwas aufgerichtet.',
    'Hier wachsen Dinge, die es woanders nicht mehr gibt.','Zwischen dem Stegosaurus und dem Tyrannosaurus liegen mehr Jahre als zwischen dem Tyrannosaurus und dir.',
    'Der Ginkgo und der Urweltmammutbaum leben bis heute. Die haben einfach weitergemacht.','Wie die Dinosaurier wirklich aussahen, weiß niemand ganz genau. Die Farben schon gar nicht.'
  ],
  witze:[
    ['Warum hat der Brachiosaurus so einen langen Hals?','Weil seine Füße so weit unten sind.'],['Was sagt ein Dinosaurier, wenn er sich verläuft?','Ich bin ganz versteinert.'],
    ['Was ist am Abend größer als ein Brachiosaurus?','Sein Schatten.'],['Warum gehen Dinosaurier nicht ins Kino?','Die Sitze sind zu klein und die Filme zu neu.'],
    ['Was macht ein Triceratops auf dem Spielplatz?','Er rutscht. Sehr vorsichtig.'],['Was ist grün, groß und macht Pause?','Ein Brachiosaurus im Farn.'],
    ['Warum fliegt der Pteranodon im Kreis?','Geradeaus kennen sie schon.'],['Was sagt der Vulkan zum anderen Vulkan?','Ich glüh für dich.'],
    ['Warum war der Trilobit immer pünktlich?','Er hatte schon so viele Jahrmillionen Übung.'],['Was ist das Lieblingsfach eines Dinosauriers?','Ur-Geschichte.'],
    ['Wie passt ein Brachiosaurus in eine Höhle?','Gar nicht. Er lässt den Kopf draußen.'],['Warum ist der Beelzebufo so entspannt?','Er hat schon alle Mücken der Welt gesehen.']
  ],
  raetsel:[
    ['Ich bin gelb und hart, und in mir schläft ein Tropfen Zeit. Wer bin ich?','Bernstein.'],
    ['Ich war einmal ein Tier und bin jetzt ein Stein. Was bin ich?','Ein Fossil.'],['Ich habe einen Mund, aber keine Zähne, und ich spucke Feuer. Wer bin ich?','Ein Vulkan.'],
    ['Ich gehe immer mit dir und bleibe doch im Schlamm zurück. Was bin ich?','Ein Fußabdruck.'],['Was hat Ringe, aber keine Finger?','Ein Baumstamm.'],
    ['Ich bin rund, ich bin weiß, und ein Dinosaurier wartet in mir. Was bin ich?','Ein Ei.'],['Was wird nass, während es trocknet?','Ein Handtuch.'],
    ['Was läuft, hat aber keine Beine?','Ein Fluss.'],['Ich bin älter als die Berge und doch jeden Morgen neu. Was bin ich?','Die Sonne.'],
    ['Ich habe Schuppen, aber keinen Fisch, und Wedel, aber keinen Hund. Wer bin ich?','Ein Baumfarn.']
  ],
  geraeusche:{
    'Brachiosaurus':'Mmmmh. Von ganz oben.','Triceratops':'Hrrumpf.','Compsognathus':'Tschip tschip, schon weg.','Parasaurolophus':'Tröööt. Wie ein Horn.',
    'Ankylosaurus':'Klonk.','Stegosaurus':'Hmpf. Ganz gemütlich.','Pteranodon':'Kraaa.','Plesiosaurus':'Platsch.','Deinosuchus':'Ein sehr langes Gähnen.',
    'Beelzebufo':'Quoooak.','Meganeura':'Sssirr.','Arthropleura':'Tippel tippel tippel tippel.','Dunkleosteus':'Blubb.','Trilobit':'Krabbel.',
    'Archelon':'Ganz. Ganz. Langsam.','Dimetrodon':'Zisch. Warm hier.','Tyrannosaurus':'Grooaar. Entschuldigung, das war laut.',
    'Argentinosaurus':'Bumm. Bumm. Bumm.','Lessemsaurus':'Mampf.','Rhamphorhynchus':'Kik kik.','Quetzalcoatlus':'Klapp. Der Schnabel.',
    'Thililua':'Platsch. Dann ist er wieder weg.','Hybodus':'Ein stilles Gleiten.'
  }
};

/* Seit Paket 14: das Meer. Salzig, weit, ein bisschen verschlafen. */
const MEER={
  saetze:[
    'Die Flut kommt sowieso. Man muss ihr nicht entgegenlaufen.','Heute hat das Meer eine Muschel an den Strand gelegt. Für dich, glaube ich.',
    'Der Wal ist vorhin vorbeigezogen. Er hat nicht gewunken, aber er hat es gemeint.','Sand in den Schuhen ist ein gutes Zeichen.',
    'Im Riff wohnen so viele Farben, dass mir der Kopf summt.','Die Möwen streiten wieder. Um eine Pommes, die es nicht gibt.',
    'Ich habe heute dem Wasser beim Glitzern zugesehen. Das zählt als Arbeit.','Der Leuchtturm passt auf. Du darfst ruhig schlafen.',
    'Die Seekuh hat heute zwei Stunden gefrühstückt. Ich finde das richtig.','Wellen kommen immer wieder. Du darfst das auch.',
    'Am Steg riecht es nach Holz, Salz und ein bisschen nach Fisch.','Die Schildkröte ist schon hundert Mal hier vorbeigeschwommen. Sie mag den Weg.',
    'Hinter der Düne ist der Wind leiser. Komm kurz rein.','Das Wrack hat schon viele Stürme gesehen. Jetzt wohnen Fische darin.',
    'Ich habe eine Flaschenpost geschrieben. Es steht nur drin: alles gut.','Heute ist Ebbe. Man sieht, was sonst unter Wasser liegt.',
    'Die Seeotter halten sich beim Schlafen an den Pfoten. Damit keiner wegtreibt.','Ein bisschen Salz auf der Haut, und der Tag ist fertig.',
    'Schön, dass du da bist. Die Lagune ist gleich ein Stück türkiser.','Der Horizont ist weit weg. Das macht nichts, wir müssen da nicht hin.'
  ],
  witze:[
    ['Was sagt das Meer zum Strand?','Nichts, es winkt nur.'],['Warum ist das Meer so salzig?','Weil die Fische nicht ordentlich abtrocknen.'],
    ['Warum schwimmt der Kugelfisch nie schnell?','Er will nicht aus der Form geraten.'],['Was macht ein Krebs im Kino?','Er sitzt seitlich.'],
    ['Wie nennt man einen Fisch ohne Auge?','Fsch.'],['Warum lacht die Muschel nie?','Sie ist zu verschlossen.'],
    ['Was liest ein Wal am liebsten?','Die Wellenzeitung.'],['Wo telefonieren Fische am liebsten?','Im Netz.'],
    ['Warum ist der Leuchtturm so gut gelaunt?','Ihm geht ständig ein Licht auf.'],['Was sagt der Seestern zum Taucher?','Fünf gewinnt.'],
    ['Warum ist die Qualle nie aufgeregt?','Sie hat keine Nerven. Fast keine.'],['Warum gehen Pelikane nicht einkaufen?','Sie haben schon einen Beutel dabei.']
  ],
  raetsel:[
    ['Ich komme zweimal am Tag und gehe zweimal am Tag, und doch bin ich nie weg. Wer bin ich?','Die Flut.'],
    ['Ich habe ein Haus, aber keine Tür, und trage es überall hin. Wer bin ich?','Eine Schnecke.'],
    ['Ich stehe am Meer, habe ein Auge oben und schlafe nur am Tag. Wer bin ich?','Ein Leuchtturm.'],
    ['Ich bin voller Löcher und halte trotzdem Fische fest. Was bin ich?','Ein Netz.'],
    ['Ich habe fünf Arme und keinen Ellenbogen. Wer bin ich?','Ein Seestern.'],
    ['Man hört mich, wenn man mich ans Ohr hält, und doch bin ich still. Was bin ich?','Eine Muschel.'],
    ['Ich trage ein Schiff und habe es nie gesehen, denn ich bin in einer Flasche. Was bin ich?','Ein Buddelschiff.'],
    ['Was wird nass, während es trocknet?','Ein Handtuch.'],
    ['Ich bin schwer, ich bin aus Eisen, und das Schiff braucht mich, damit es bleibt. Was bin ich?','Ein Anker.'],
    ['Ich bin blau, ich bin groß, und auf mir fährt man, ohne dass ich mich bewege. Was bin ich?','Das Meer.']
  ],
  geraeusche:{
    'Wal':'Uuuuuuh. Ganz tief.','Delfin':'Ki ki ki, und hopp.','Meeresschildkröte':'Ganz in Ruhe.','Anemonenfisch':'Blubb, und zurück ins Haus.',
    'Fischschwarm':'Wusch. Alle auf einmal.','Rochen':'Fffft. Flach und leise.','Qualle':'Pulsier. Pulsier.','Seekuh':'Mmmpf, Seegras.',
    'Kugelfisch':'Pff. Ich bin gar nicht dick.','Seeotter':'Knack. Muschel offen.','Seestern':'Nichts. Ein Seestern sagt nichts.',
    'Einsiedlerkrebs':'Klack klack. Neues Haus.','Hummer':'Klapp. Klapp.','Pelikan':'Schlupp. Fisch im Beutel.',
    'Papageitaucher':'Örr örr.','Kormoran':'Grock. Flügel trocknen.',
    'Sanderling':'Tripp tripp tripp, vor der Welle weg.','Basstölpel':'Arr. Und dann kopfüber ins Meer.',
    'Blaufußtölpel':'Pfiff. Schau mal, meine Füße.','Fregattvogel':'Brrrr. Der rote Sack ist für dich.','Rote Klippenkrabbe':'Tick tick, quer über den Stein.',
    'Buckelwal':'Ooooo uuuuh, ein langes Lied.','Walhai':'Schlürf. Ganz viel Wasser, ganz wenig drin.','Schwertwal':'Klick klick. Pfiff.',
    'Mantarochen':'Wuuusch, ein großer Flügelschlag.','Sardinenschwarm':'Flirr. Alle gleichzeitig umdrehen.','Gemeiner Krake':'Blubb. Und weg in die Ritze.',
    'Langschnäuziges Seepferdchen':'Klick. Schwanz am Halm.','Muräne':'Maul auf, Maul zu. Ich atme nur.','Seehund':'Ouh. Ouh.','Silbermöwe':'Kjau kjau, ha ha ha.'
  }
};

export const SPRECHEN=Object.freeze({standard:STANDARD,fantasy:FANTASY,urzeit:URZEIT,meer:MEER});

/* Diese Dinge lassen sich öffnen und zeigen ein Fundstück (seit 13 auch Bernstein und Riesenmuschel der Urzeit, seit 14 Seemannskiste und Jakobsmuschel) */
export const OEFFNEN=new Set(['Schatztruhe','Flaschenpost','Wunschmuschel','Perlenmuschel','Zauberbuch','Schatzkarte','Bernstein','Riesenmuschel','Seemannskiste','Jakobsmuschel']);

const RUHIGE_FUNDE=[
  'Darin liegt ein glatter Stein, noch warm von der Sonne.','Darin liegt eine Feder. Sonst nichts. Das ist schön genug.',
  'Darin liegt ein Zettel: Heute darf es leicht sein.','Darin liegt ein kleiner Kiesel mit einem Loch. Man kann hindurchsehen.',
  'Darin liegt ein getrocknetes Kleeblatt. Es hat nur drei Blätter und ist trotzdem schön.','Darin liegt ein Zettel: Du musst heute gar nichts beweisen.'
];

/* Fester Zufall aus Zahlen (gleiche Eingabe, gleiches Ergebnis) */
const misch=(...z)=>{let h=2166136261;for(const n of z){h^=n>>>0;h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const zahl=t=>{let h=0;for(const ch of String(t))h=Math.imul(h,31)+ch.charCodeAt(0)|0;return h>>>0};

/* Vorrat einer Welt als eine Liste: stoische Gedanken, Zitate, ruhige Sätze, Witze und Rätsel. Für Welten ohne eigenen Vorrat gilt der Standard. */
export function vorrat(welt='standard'){
  const v=SPRECHEN[welt]??STANDARD;
  return [...STOISCH.map(t=>({art:'stoisch',text:t})),...ZITATE.map(z=>({art:'zitat',text:z.text,quelle:`${z.wer}, ${z.stelle}`})),
    ...v.saetze.map(t=>({art:'satz',text:t})),...v.witze.map(([f,a])=>({art:'witz',text:f,aufloesung:a})),...v.raetsel.map(([f,a])=>({art:'raetsel',text:f,aufloesung:a}))];
}

/* Mischung (Paket 19, mit dem Nutzer abgestimmt): auf 20 Tipps etwa 9 stoische Gedanken (davon ein Drittel Zitate, sobald es welche gibt),
   4 Sprüche, 3 Rätsel, 2 Witze und 2 stille. Die Folge ist fest gemischt, jede Sorte geht ihren eigenen Vorrat der Reihe nach durch. */
export const MISCHUNG=Object.freeze({stoisch:9,spruch:4,raetsel:3,witz:2,still:2});

/* Datum eines Eintrags als ruhiger Text, etwa "3. Dezember" */
const MONATE=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
export const datumText=d=>{const [,m,t]=d.split('-').map(Number);return `${t}. ${MONATE[m-1]}`};

/* Fundstück: ein Gedanke aus einem früheren Eintrag (vor heute), sonst ein ruhiger Satz. n zählt die Fundstücke durch. */
export function fundstueck(stand,heute,n=0){
  const gedanken=Object.values(stand?.eintraege??{}).filter(e=>e.datum<heute&&typeof e.gedanke==='string'&&e.gedanke.trim()).sort((a,b)=>a.datum<b.datum?-1:1);
  if(gedanken.length){const e=gedanken[Math.floor(misch(n,zahl(heute),gedanken.length)*gedanken.length)];
    return {art:'fund',eigen:true,text:`Ein Zettel von dir, vom ${tagKnapp(e.datum)}`,gedanke:e.gedanke.trim()}}
  return {art:'fund',eigen:false,text:RUHIGE_FUNDE[Math.floor(misch(n,zahl(heute),7)*RUHIGE_FUNDE.length)]};
}

/* Wer gerade spricht. Merkt sich, wie oft getippt wurde und welches Rätsel offen ist.
   tippe({id, name, art, stufe, fertig, schlaeft?}, jetzt) gibt {art, text, aufloesung?, gedanke?, quelle?, bewegung} zurück.
   art: stoisch, zitat, satz (Spruch), witz, raetsel, aufloesung, geraeusch, fund, still (drei Punkte), entsteht (keine Blase), zuhause.
   bewegung kommt aus regungVon (src/canvas/regung.js). */
/* Seit v150 (Wunsch des Nutzers: "Die Sprüche sollen wirklich zufällig kommen"): Die Reihenfolge wird bei jedem Start neu gemischt
   (saat, vorher fest nach der Welt, dann kam nach jedem Öffnen dieselbe Folge), und jeder Topf mischt sich neu, wenn er einmal durch ist.
   Was aufeinander aufbaut (Rätsel und Witz mit Auflösung, das Fundstück einer Truhe) bleibt zusammen. saat nur für Tests fest setzen. */
export function erstelleSprecher(welt='standard',{stand=null,heute='',saat=Math.floor(Math.random()*4294967296)}={}){
  const v=SPRECHEN[welt]??STANDARD,gesehen=new Map(),seed=(zahl(welt)^saat)>>>0;
  const gemischt=(liste,salz)=>liste.map((_,i)=>i).sort((a,b)=>misch(a,seed,salz)-misch(b,seed,salz)).map(i=>liste[i]);
  const topf={
    stoisch:gemischt(STOISCH.map(t=>({art:'stoisch',text:t})),1),
    zitat:gemischt(ZITATE.map(z=>({art:'zitat',text:z.text,quelle:`${z.wer}, ${z.stelle}`})),2),
    satz:gemischt(v.saetze.map(t=>({art:'satz',text:t})),3),
    witz:gemischt(v.witze.map(([f,a])=>({art:'witz',text:f,aufloesung:a})),4),
    raetsel:gemischt(v.raetsel.map(([f,a])=>({art:'raetsel',text:f,aufloesung:a})),5)
  };
  /* Ist ein Topf einmal durch, wird er neu gemischt. Der letzte Satz kommt dabei nicht gleich als erster wieder. */
  const runde={};
  const nimm=s=>{let l=topf[s];const i=zeiger[s]=(zeiger[s]??-1)+1;
    if(i>0&&i%l.length===0&&l.length>1){const letzt=l.at(-1);runde[s]=(runde[s]??0)+1;l=gemischt(l,100+runde[s]*7+s.length);
      if(l[0]===letzt)l.push(l.shift());topf[s]=l}
    return l[i%l.length]};
  const zeiger={};
  let folge=gemischt(Object.entries(MISCHUNG).flatMap(([s,n])=>Array(n).fill(s)),6),folgeRunde=0;
  const naechsteSorte=()=>{const i=n++;if(i>0&&i%folge.length===0)folge=gemischt(folge,200+ ++folgeRunde);return folge[i%folge.length]};
  let n=0,offen=null,funde=0,stoischN=0;
  const eigen=new Map();
  return {
    setzeStand(s,h){stand=s;heute=h},
    tippe(d,jetzt=Date.now()){
      const offnet=OEFFNEN.has(d.name)&&d.art==='ueberraschung'&&d.stufe>=1;
      const bewegung=offnet?'oeffnen':regungVon(d);
      /* Ein Zuhause: Schläft das Tier, sagt es das. Sonst ist es unterwegs. */
      if(d.art==='heim'){offen=null;return {art:'zuhause',text:d.schlaeft?ZUHAUSE.schlaeft:ZUHAUSE.weg,schlaeft:!!d.schlaeft,bewegung}}
      /* Was noch entsteht, sagt nichts. Es bewegt sich nur, das Schild zeigt den Namen. */
      if(d.fertig===false){offen=null;return {art:'entsteht',text:'',bewegung}}
      /* Zweiter Tipp auf dasselbe Ding: die Auflösung */
      if(offen&&offen.id===d.id&&jetzt-offen.t<60000){const a=offen;offen=null;return {art:'aufloesung',text:a.aufloesung,bewegung}}
      offen=null;
      const mal=(gesehen.get(d.id)??0)+1;gesehen.set(d.id,mal);
      if(offnet&&mal%2===1)return {...fundstueck(stand,heute,funde++),bewegung};
      if(d.art==='tier'&&v.geraeusche[d.name]&&mal%3===1)return {art:'geraeusch',text:v.geraeusche[d.name],bewegung};
      let sorte=naechsteSorte(),e;
      if(sorte==='still')return {art:'still',text:'…',bewegung};
      if(sorte==='stoisch')e=topf.zitat.length&&stoischN++%3===2?nimm('zitat'):nimm('stoisch');
      else if(sorte==='spruch'){const eig=SPRUECHE[d.name];
        if(eig){const k=eigen.get(d.name)??Math.floor(misch(zahl(d.name),seed,7)*eig.length*2);eigen.set(d.name,k+1);e={art:'satz',text:eig[k%eig.length]};
          /* Nach dem eigenen Spruch einmal ein Satz der Welt, damit es nicht immer dasselbe ist */
          if(k%2===1)e=nimm('satz')}
        else e=nimm('satz')}
      else e=nimm(sorte);
      if(e.aufloesung)offen={id:d.id,t:jetzt,aufloesung:e.aufloesung};
      return {...e,bewegung,aufloesung:undefined,offen:!!e.aufloesung};
    }
  };
}

/* v166: auf dem Schild steht die Einzahl, denn jedes gewachsene Tier ist eins. Die Namen im Katalog bleiben, daran hängt die Welt. */
const EINZAHL={'Schafe':'Schaf','Hühner':'Huhn','Pinguine':'Pinguin','Heidschnucken':'Heidschnucke'};
export const schildName=name=>EINZAHL[name]??name;
