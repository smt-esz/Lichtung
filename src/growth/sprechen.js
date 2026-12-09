/* Lebendige Karte (Paket 12): was Dinge und Tiere sagen, wenn man sie antippt. Reine Logik, in Node testbar.
   Pro Welt ein Vorrat aus ruhigen Sätzen, kleinen Witzen und Rätseln (mindestens 40). Tiere haben dazu ihr Geräusch.
   Ein Rätsel löst sich beim zweiten Tipp auf dasselbe Ding. Truhen und Flaschenpost öffnen sich und zeigen ein Fundstück:
   einen eigenen Gedanken aus einem früheren Eintrag, sonst einen ruhigen Satz. Alles bleibt auf dem Gerät.
   Ton: freundlich, kein Druck, kein Lob für Leistung, keine Ausrufezeichen. */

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

/* Seit Paket 13: die Urzeit. Warm, ein bisschen dampfig, sehr viel Zeit. */
const URZEIT={
  saetze:[
    'Der Farn hier ist älter als jede Geschichte.','Ich habe heute einem Langhals beim Kauen zugesehen. Eine Stunde lang.','Der Boden ist warm. Der Berg schläft nur.',
    'Hier hat es niemand eilig. Die Steine schon gar nicht.','Im Sumpf blubbert es. Das ist seine Art, Hallo zu sagen.','Ein Flugsaurier hat vorhin seinen Schatten über mich gelegt. Kurz war es kühl.',
    'Die Libellen hier sind so groß wie Hände.','Eine Million Jahre sind auch nur viele Mittwoche.','Heute muss nichts versteinern.',
    'Ich höre den Berg atmen. Ganz langsam.','Die Eier im Nest werden gewärmt. Von der Erde selbst.','Jemand hat hier eine Hand an die Wand gemalt. Sie passt genau auf deine.',
    'Es riecht nach Regen auf heißem Stein.','Der Dampf steigt auf, und mit ihm ein bisschen Sorge.','Ein Ammonit hat Geduld. Ich übe noch.',
    'Großkopf ist eigentlich schüchtern. Er hat nur einen großen Kopf.','Ich bin aus Stein. Ich habe Zeit.','Schön, dass du da bist. Die Farne haben sich etwas aufgerichtet.',
    'Hier wachsen Dinge, die es woanders nicht mehr gibt.','Wenn die Erde grummelt, ist das kein Ärger. Nur Verdauung.'
  ],
  witze:[
    ['Warum hat der Langhals so einen langen Hals?','Weil seine Füße so weit unten sind.'],['Was sagt ein Dinosaurier, wenn er sich verläuft?','Ich bin ganz versteinert.'],
    ['Was ist am Abend größer als ein Langhals?','Sein Schatten.'],['Warum gehen Dinosaurier nicht ins Kino?','Die Sitze sind zu klein und die Filme zu neu.'],
    ['Was macht ein Dreihorn auf dem Spielplatz?','Es rutscht. Sehr vorsichtig.'],['Was ist grün, groß und macht Pause?','Ein Langhals im Farn.'],
    ['Warum fliegen Flugsaurier im Kreis?','Geradeaus kennen sie schon.'],['Was sagt der Vulkan zum anderen Vulkan?','Ich glüh für dich.'],
    ['Warum war der Trilobit immer pünktlich?','Er hatte schon so viele Jahrmillionen Übung.'],['Was ist das Lieblingsfach eines Dinosauriers?','Ur-Geschichte.'],
    ['Wie passt ein Langhals in eine Höhle?','Gar nicht. Er lässt den Kopf draußen.'],['Warum ist der Riesenfrosch so entspannt?','Er hat schon alle Mücken der Welt gesehen.']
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
    'Langhals':'Mmmmh. Von ganz oben.','Dreihorn':'Hrrumpf.','Kleiner Flitzer':'Tschip tschip, schon weg.','Entenschnabel':'Tröööt. Wie ein Horn.',
    'Panzerechse':'Klonk.','Plattenrücken':'Hmpf. Ganz gemütlich.','Flugsaurier':'Kraaa.','Meeresechse':'Platsch.','Urkrokodil':'Ein sehr langes Gähnen.',
    'Riesenfrosch':'Quoooak.','Urlibelle':'Sssirr.','Riesentausendfüßer':'Tippel tippel tippel tippel.','Urfisch':'Blubb.','Trilobit':'Krabbel.',
    'Urschildkröte':'Ganz. Ganz. Langsam.','Lavaechse':'Zisch. Warm hier.','Großkopf':'Grooaar. Entschuldigung, das war laut.'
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
    'Blaufußtölpel':'Pfiff. Schau mal, meine Füße.','Fregattvogel':'Brrrr. Der rote Sack ist für dich.','Rote Klippenkrabbe':'Tick tick, quer über den Stein.'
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

/* Vorrat einer Welt als eine Liste: Sätze, Witze und Rätsel. Für Welten ohne eigenen Vorrat gilt der Standard. */
export function vorrat(welt='standard'){
  const v=SPRECHEN[welt]??STANDARD;
  return [...v.saetze.map(t=>({art:'satz',text:t})),...v.witze.map(([f,a])=>({art:'witz',text:f,aufloesung:a})),...v.raetsel.map(([f,a])=>({art:'raetsel',text:f,aufloesung:a}))];
}

/* Datum eines Eintrags als ruhiger Text, etwa "3. Dezember" */
const MONATE=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
export const datumText=d=>{const [,m,t]=d.split('-').map(Number);return `${t}. ${MONATE[m-1]}`};

/* Fundstück: ein Gedanke aus einem früheren Eintrag (vor heute), sonst ein ruhiger Satz. n zählt die Fundstücke durch. */
export function fundstueck(stand,heute,n=0){
  const gedanken=Object.values(stand?.eintraege??{}).filter(e=>e.datum<heute&&typeof e.gedanke==='string'&&e.gedanke.trim()).sort((a,b)=>a.datum<b.datum?-1:1);
  if(gedanken.length){const e=gedanken[Math.floor(misch(n,zahl(heute),gedanken.length)*gedanken.length)];
    return {art:'fund',eigen:true,text:`Ein Zettel von dir, vom ${datumText(e.datum)}:`,gedanke:e.gedanke.trim()}}
  return {art:'fund',eigen:false,text:RUHIGE_FUNDE[Math.floor(misch(n,zahl(heute),7)*RUHIGE_FUNDE.length)]};
}

/* Wer gerade spricht. Merkt sich, wie oft getippt wurde und welches Rätsel offen ist.
   tippe({id, name, art, stufe, fertig}, jetzt) gibt {art, text, aufloesung?, gedanke?, bewegung} zurück.
   bewegung: 'huepfen' (Tiere drehen sich dabei), 'wackeln' oder 'oeffnen'. */
export function erstelleSprecher(welt='standard',{stand=null,heute=''}={}){
  const v=SPRECHEN[welt]??STANDARD,liste=vorrat(welt),gesehen=new Map();
  let n=0,offen=null,funde=0;
  /* Reihenfolge: jede Welt mischt ihren Vorrat einmal fest durch und geht ihn dann der Reihe nach durch, damit sich nichts schnell wiederholt */
  const folge=liste.map((_,i)=>i).sort((a,b)=>misch(a,zahl(welt))-misch(b,zahl(welt)));
  return {
    setzeStand(s,h){stand=s;heute=h},
    tippe(d,jetzt=Date.now()){
      const bewegung=d.art==='tier'?'huepfen':OEFFNEN.has(d.name)&&d.art==='ueberraschung'&&d.stufe>=1?'oeffnen':'wackeln';
      /* Zweiter Tipp auf dasselbe Ding: die Auflösung */
      if(offen&&offen.id===d.id&&jetzt-offen.t<60000){const a=offen;offen=null;return {art:'aufloesung',text:a.aufloesung,bewegung}}
      offen=null;
      const mal=(gesehen.get(d.id)??0)+1;gesehen.set(d.id,mal);
      if(bewegung==='oeffnen'&&mal%2===1)return {...fundstueck(stand,heute,funde++),bewegung};
      if(d.art==='tier'&&v.geraeusche[d.name]&&mal%3===1)return {art:'geraeusch',text:v.geraeusche[d.name],bewegung};
      const e=liste[folge[n++%folge.length]];
      if(e.art!=='satz')offen={id:d.id,t:jetzt,aufloesung:e.aufloesung};
      return {...e,bewegung,aufloesung:undefined,offen:e.art!=='satz'};
    }
  };
}
