/* Die Symbol-Bibliothek: Schlüssel, Quelle in Phosphor Icons (Weight "light"), Kategorie und Stichwörter.
   Die gezeichneten Pfade stehen in bibliothek.js und werden mit tools/baue-bibliothek.mjs aus dieser Liste erzeugt.
   Schlüssel sind für immer: Sie stehen in Sicherungen und Zieldateien. Neue Symbole hinten anhängen, bestehende Schlüssel nie umbenennen.
   Stichwörter: das erste ist das Hauptwort. Deutsch und Englisch, jeweils durch Komma getrennt. */

export const KATEGORIEN=[
  ['bewegung','Bewegung'],['kreatives','Musik und Kreatives'],['haushalt','Haushalt'],['essen','Essen und Trinken'],
  ['lernen','Lernen und Lesen'],['gesundheit','Gesundheit und Ruhe'],['natur','Natur und Tiere'],
  ['soziales','Soziales'],['arbeit','Arbeit und Geld'],['unterwegs','Unterwegs']
];

/* [Schlüssel, Phosphor-Name, Kategorie, deutsche Stichwörter, englische Stichwörter] */
const ZEILEN=[
// Bewegung
['radfahren','bicycle','bewegung','Radfahren, Rad, Fahrrad, Radtour, Biken, Velo','cycling, bike, bicycle, ride, biking'],
['yoga','person-simple-tai-chi','bewegung','Yoga, Dehnen, Dehnübung, Beweglichkeit, Tai Chi, Asana','yoga, stretching, tai chi, flexibility'],
['laufen','person-simple-run','bewegung','Laufen, Joggen, Rennen, Lauf, Dauerlauf, Sprint','running, jogging, run, sprint'],
['gehen','person-simple-walk','bewegung','Spazieren, Spaziergang, Gehen, Walking, Schritte','walking, walk, stroll, steps'],
['wandern','person-simple-hike','bewegung','Wandern, Wanderung, Trekking, Bergtour','hiking, hike, trekking'],
['schwimmen','person-simple-swim','bewegung','Schwimmen, Bahnen, Kraulen, Baden gehen','swimming, swim, laps'],
['skifahren','person-simple-ski','bewegung','Skifahren, Ski, Langlauf, Skilanglauf','skiing, ski, cross-country'],
['krafttraining','barbell','bewegung','Krafttraining, Hanteln, Gewichte, Fitnessstudio, Kraft, Muskeln, Training','strength training, weights, barbell, gym, workout, lifting'],
['boxen','boxing-glove','bewegung','Boxen, Kampfsport, Sparring, Boxtraining','boxing, martial arts, sparring'],
['fussball','soccer-ball','bewegung','Fußball, Kicken, Bolzen','soccer, football'],
['basketball','basketball','bewegung','Basketball, Korbball','basketball'],
['tennis','tennis-ball','bewegung','Tennis, Padel, Squash','tennis, padel, squash'],
['tanzen','disco-ball','bewegung','Tanzen, Disco, Tanzkurs, Club','dancing, dance, disco, club'],
['sport','sneaker','bewegung','Sport, Turnschuhe, Fitness, Bewegung, Workout, Ausdauer','sport, sneakers, fitness, exercise, movement'],
['reiten','horse','bewegung','Reiten, Pferd, Reitstunde, Stall','horse riding, horse, riding lesson, stable'],
// Musik und Kreatives
['gitarre','guitar','kreatives','Gitarre, Gitarrenübung, Saiten, Instrument, Akkorde, Musik','guitar, strings, instrument, chords, music'],
['klavier','piano-keys','kreatives','Klavier, Piano, Keyboard, Tasten, Flügel','piano, keyboard, keys'],
['musik','music-notes','kreatives','Musik, Noten, Lied, Musizieren, Üben','music, notes, song, playing music, practice'],
['singen','microphone-stage','kreatives','Singen, Gesang, Chor, Karaoke, Bühne','singing, vocals, choir, karaoke, stage'],
['kopfhoerer','headphones','kreatives','Hören, Kopfhörer, Hörbuch, Musik hören','listening, headphones, audiobook, listen to music'],
['malen','paint-brush','kreatives','Malen, Pinsel, Aquarell, Gemälde','painting, paint, brush, watercolor'],
['zeichnen','pencil-line','kreatives','Zeichnen, Skizzieren, Skizze, Stift','drawing, sketch, pencil'],
['kunst','palette','kreatives','Kunst, Farben, Gestalten, Kreativ','art, colors, creative, design'],
['schreiben','pen-nib','kreatives','Schreiben, Dichten, Kalligrafie, Füller, Geschichte, Roman schreiben','writing, calligraphy, poetry, fountain pen, story'],
['tagebuch','notebook','kreatives','Tagebuch, Journal, Notizbuch, Journaling','journal, diary, notebook, journaling'],
['fotografieren','camera','kreatives','Fotografieren, Fotos, Kamera, Fotografie','photography, camera, photos, taking pictures'],
['film','film-slate','kreatives','Film, Video, Dreh, Videoschnitt, Kino','film, video, movie, editing, cinema'],
['stricken','yarn','kreatives','Stricken, Häkeln, Wolle, Handarbeit','knitting, crochet, yarn, needlework'],
['naehen','scissors','kreatives','Nähen, Schneidern, Basteln, Schere, Ausschneiden','sewing, tailoring, crafts, cutting'],
['werkeln','hammer','kreatives','Werkeln, Handwerk, Hammer, Bauen, Heimwerken','DIY, handicraft, hammer, building, woodwork'],
['puzzle','puzzle-piece','kreatives','Puzzle, Rätsel, Knobeln, Denksport','puzzle, jigsaw, riddle, brain teaser'],
['zocken','game-controller','kreatives','Zocken, Videospiel, Spielen, Konsole, Gaming','gaming, video game, console, playing'],
['wuerfeln','dice-five','kreatives','Würfeln, Brettspiel, Spieleabend, Gesellschaftsspiel','dice, board game, game night'],
// Haushalt
['putzen','spray-bottle','haushalt','Putzen, Reinigen, Sauber machen, Wischen, Reiniger, Hausputz','cleaning, clean, wipe, spray, housework'],
['bad-putzen','bathtub','haushalt','Bad putzen, Badezimmer putzen, Badewanne, Bad reinigen, Wanne','cleaning the bathroom, bath, tub, bathroom'],
['fegen','broom','haushalt','Fegen, Kehren, Besen, Staub, Staubsaugen','sweeping, broom, dust, vacuuming'],
['waschen','washing-machine','haushalt','Wäsche, Waschen, Waschmaschine, Wäsche waschen','laundry, washing, washing machine'],
['waesche-falten','shirt-folded','haushalt','Wäsche falten, Kleiderschrank, Kleidung wegräumen, Sachen sortieren','folding laundry, clothes, wardrobe'],
['muell','trash','haushalt','Müll, Mülleimer, Abfall, Müll rausbringen, Tonne','trash, garbage, rubbish, bin'],
['recycling','recycle','haushalt','Recycling, Altpapier, Gelber Sack, Pfand, Mülltrennung','recycling, sort waste, paper, bottles'],
['toilette','toilet','haushalt','Toilette, WC, Klo','toilet, restroom, loo'],
['abwasch','hand-soap','haushalt','Abwasch, Spülen, Geschirr, Hände waschen, Seife','dishes, washing up, soap, hand washing'],
['zuhause','house','haushalt','Zuhause, Haus, Wohnung, Aufräumen, Haushalt','home, house, apartment, tidy up, household'],
['ordnen','archive','haushalt','Ordnen, Ausmisten, Aufräumen, Kiste, Entrümpeln, Keller','organizing, declutter, tidy up, box, basement'],
['bett','bed','haushalt','Bett machen, Bettwäsche, Bett beziehen, Bett','making the bed, bed linen, bed'],
['einkaufen','shopping-cart','haushalt','Einkaufen, Einkauf, Supermarkt, Wocheneinkauf, Lebensmittel','shopping, groceries, supermarket'],
['besorgungen','tote','haushalt','Besorgungen, Markt, Tasche, Beutel, Erledigungen','errands, market, bag'],
['reparieren','wrench','haushalt','Reparieren, Schrauben, Werkzeug, Handwerker, Instandsetzen','repair, fix, tools, mending'],
['post','mailbox','haushalt','Post, Briefkasten, Briefe, Post holen','mail, mailbox, letters, collect mail'],
// Essen und Trinken
['fruehstueck','coffee','essen','Frühstück, Frühstück vorbereiten, Kaffee kochen, Morgenkaffee, Tasse','breakfast, prepare breakfast, morning coffee, cup'],
['kaffee','coffee-bean','essen','Kaffee, Espresso, Kaffeebohnen, Bohnen, Barista','coffee, espresso, beans, barista'],
['tee','tea-bag','essen','Tee, Teepause, Tee trinken, Kräutertee','tea, tea time, herbal tea'],
['wasser','drop','essen','Wasser, Trinken, Wasser trinken, Flüssigkeit, Hydration','water, drinking, hydration, fluids'],
['kochen','cooking-pot','essen','Kochen, Mittagessen kochen, Abendessen kochen, Eintopf, Vorkochen','cooking, cook, dinner, stew, meal prep'],
['backen','cake','essen','Backen, Kuchen, Torte, Geburtstagskuchen','baking, cake, bake'],
['brot','bread','essen','Brot, Brötchen, Sauerteig, Bäcker','bread, rolls, sourdough, bakery'],
['salat','bowl-food','essen','Salat, Bowl, Schüssel, Gesund essen, Müsli','salad, bowl, healthy meal, muesli'],
['suppe','bowl-steam','essen','Suppe, Nudeln, Heißes Essen, Ramen, Eintopf','soup, noodles, hot meal, ramen'],
['gemuese','carrot','essen','Gemüse, Möhre, Karotte, Gemüse schneiden, Rohkost','vegetables, carrot, chopping, raw veg'],
['obst','orange','essen','Obst, Früchte, Apfel, Orange, Obstsalat','fruit, apple, orange, fruit salad'],
['essen','fork-knife','essen','Essen, Mahlzeit, Abendessen, Restaurant, Mittagessen','eating, meal, dinner, restaurant, lunch'],
['eis','ice-cream','essen','Eis, Nachtisch, Dessert, Eiscreme','ice cream, dessert, sweet'],
['wein','wine','essen','Wein, Glas Wein, Rotwein, Weißwein','wine, glass of wine'],
['picknick','picnic-table','essen','Picknick, Grillen, Draußen essen, Grillabend','picnic, barbecue, eating outdoors'],
// Lernen und Lesen
['lesen','book-open','lernen','Lesen, Buch, Roman, Lektüre, Bücher lesen, Schmökern','reading, book, novel, read books'],
['buecher','books','lernen','Bücher, Bibliothek, Bücherregal, Bücherei, Buchclub','books, library, bookshelf, book club'],
['studieren','graduation-cap','lernen','Studieren, Studium, Uni, Prüfung, Abschluss, Seminararbeit','studying, university, exam, degree, thesis'],
['lernen','student','lernen','Lernen, Hausaufgaben, Schule, Vokabeln lernen, Nachhilfe','learning, homework, school, tutoring'],
['sprachen','translate','lernen','Sprachen, Vokabeln, Englisch, Spanisch, Übersetzen, Sprachkurs','languages, vocabulary, English, Spanish, translating, language course'],
['kurs','chalkboard-teacher','lernen','Kurs, Unterricht, Vorlesung, Seminar, Weiterbildung','course, class, lecture, seminar, training'],
['notizen','note-pencil','lernen','Notizen, Mitschrift, Zusammenfassung, Aufschreiben','notes, summary, jotting down'],
['karteikarten','cards','lernen','Karteikarten, Wiederholen, Abfragen','flashcards, review, quiz'],
['rechnen','calculator','lernen','Rechnen, Mathe, Mathematik, Aufgaben rechnen','math, mathematics, calculating'],
['programmieren','code','lernen','Programmieren, Code, Coden, Entwickeln, Software','programming, coding, code, developing, software'],
['denken','brain','lernen','Denken, Gedächtnis, Gehirntraining, Konzentration, Grübeln','thinking, memory, brain training, concentration'],
['ideen','lightbulb','lernen','Idee, Ideen, Brainstorming, Einfall, Nachdenken','idea, ideas, brainstorming, inspiration'],
// Gesundheit und Ruhe
['meditieren','flower-lotus','gesundheit','Meditieren, Meditation, Achtsamkeit, Stille, Innehalten','meditation, mindfulness, stillness, calm'],
['atmen','wind','gesundheit','Atmen, Atemübung, Durchatmen, Frische Luft, Lüften','breathing, breath exercise, fresh air, airing out'],
['schlafen','moon-stars','gesundheit','Schlafen, Schlaf, Früh ins Bett, Nachtruhe, Gute Nacht','sleep, sleeping, bedtime, good night'],
['ausruhen','armchair','gesundheit','Ausruhen, Pause machen, Sessel, Entspannen, Nichtstun, Erholen','resting, taking a break, relaxing, doing nothing'],
['herz','heart','gesundheit','Herz, Selbstfürsorge, Liebe, Gutes tun, Dankbarkeit','heart, self care, love, kindness, gratitude'],
['puls','heartbeat','gesundheit','Puls, Kardio, Herzfrequenz, Ausdauer','pulse, cardio, heart rate, endurance'],
['arzt','stethoscope','gesundheit','Arzt, Arzttermin, Vorsorge, Check-up, Untersuchung','doctor, doctor appointment, check-up, examination'],
['tabletten','pill','gesundheit','Tabletten, Medikamente, Vitamine, Einnahme, Nahrungsergänzung','pills, medication, vitamins, supplements'],
['zaehne','tooth','gesundheit','Zähne, Zähne putzen, Zahnseide, Zahnarzt, Zahnpflege','teeth, brushing teeth, dental floss, dentist'],
['laecheln','smiley','gesundheit','Lächeln, Gute Laune, Stimmung, Zufrieden, Freude','smile, good mood, happy, joy'],
['sonne','sun','gesundheit','Sonne, Sonnenlicht, Draußen sein, Vitamin D, Sonne tanken','sun, sunlight, being outside, vitamin D'],
['morgen','sun-horizon','gesundheit','Morgenroutine, Sonnenaufgang, Früh aufstehen, Morgen, Abendroutine','morning routine, sunrise, getting up early, evening routine'],
['wecker','alarm','gesundheit','Wecker, Aufstehen, Früh aufstehen, Aufwachen','alarm, wake up, getting up'],
['wellness','towel','gesundheit','Baden, Sauna, Wellness, Handtuch, Entspannungsbad','bathing, sauna, wellness, towel, relaxing bath'],
['dusche','shower','gesundheit','Duschen, Dusche, Körperpflege','showering, shower, personal hygiene'],
['pause','hourglass','gesundheit','Pause, Zeit nehmen, Geduld, Warten, Auszeit','pause, taking time, patience, waiting, time out'],
['augen','eye','gesundheit','Augen, Bildschirmpause, Augen ausruhen, Sehen, Augentropfen','eyes, screen break, resting eyes, seeing'],
// Natur und Tiere
['baum','tree','natur','Baum, Wald, Waldspaziergang, Bäume, Waldbaden','tree, forest, forest walk, trees, forest bathing'],
['tanne','tree-evergreen','natur','Tanne, Nadelwald, Fichte, Weihnachtsbaum','pine, evergreen, spruce, christmas tree'],
['pflanze','plant','natur','Pflanze, Pflanzen, Setzling, Gärtnern, Keimling, Aussaat','plant, plants, seedling, gardening, sowing'],
['zimmerpflanze','potted-plant','natur','Zimmerpflanze, Blumen gießen, Gießen, Topfpflanze','houseplant, watering plants, potted plant'],
['tulpe','flower-tulip','natur','Tulpe, Frühling, Garten, Blumenbeet','tulip, spring, garden, flower bed'],
['laub','leaf','natur','Laub, Blatt, Herbst, Blätter, Natur','leaf, leaves, autumn, nature'],
['gartenarbeit','shovel','natur','Gartenarbeit, Garten, Spaten, Beet, Umgraben, Unkraut jäten','gardening, garden, shovel, digging, weeding'],
['berge','mountains','natur','Berge, Klettern, Bouldern, Gipfel, Gebirge, Alpen','mountains, climbing, bouldering, summit, alps'],
['meer','waves','natur','Meer, Wellen, Strand, Surfen, See, Schwimmen im See','sea, waves, beach, surfing, lake'],
['wolken','cloud','natur','Wolken, Himmel, Himmel gucken, Bewölkt','clouds, sky, sky watching, cloudy'],
['regen','cloud-rain','natur','Regen, Schauer, Regenwetter, Regenspaziergang','rain, shower, rainy weather, rainy walk'],
['schnee','snowflake','natur','Schnee, Winter, Schneeflocke, Schlitten, Schneemann','snow, winter, snowflake, sledding, snowman'],
['mond','moon','natur','Mond, Nacht, Mondschein, Nachthimmel','moon, night, moonlight, night sky'],
['sterne','shooting-star','natur','Sterne, Sternschnuppe, Sterne gucken, Astronomie, Sternenhimmel','stars, shooting star, stargazing, astronomy'],
['lagerfeuer','campfire','natur','Lagerfeuer, Feuer, Feuerstelle, Ofen anmachen','campfire, fire, fire pit, lighting the stove'],
['zelt','tent','natur','Zelt, Camping, Zelten, Übernachten draußen','tent, camping, sleeping outside'],
['fernglas','binoculars','natur','Fernglas, Vögel beobachten, Beobachten, Vogelbeobachtung','binoculars, birdwatching, observing'],
['vogel','bird','natur','Vogel, Vögel, Singvögel, Vögel füttern, Futterhaus','bird, birds, songbirds, feeding birds, bird feeder'],
['hund','dog','natur','Hund, Gassi gehen, Gassi, Hundetraining, Hundespaziergang','dog, walking the dog, dog training, dog walk'],
['katze','cat','natur','Katze, Kater, Katzenpflege, Streicheln, Katzenklo','cat, kitten, cat care, petting'],
['haustier','paw-print','natur','Haustier, Tiere, Tierarzt, Pfote, Tierpflege','pet, animals, vet, paw, animal care'],
['fisch','fish','natur','Fisch, Angeln, Aquarium, Fische füttern','fish, fishing, aquarium, feeding fish'],
// Soziales
['freunde','users-three','soziales','Freunde, Freunde treffen, Treffen, Gruppe, Verein, Stammtisch','friends, meeting friends, meetup, group, club'],
['zu-zweit','users','soziales','Zu zweit, Partner, Zeit zu zweit, Paar, Beziehung','together, partner, couple time, relationship'],
['allein','user','soziales','Allein, Zeit für mich, Ich, Auszeit, Selbst','alone, me time, myself, time out, self'],
['kinder','baby-carriage','soziales','Kinder, Familie, Baby, Kinderwagen, Spielplatz','kids, family, baby, stroller, playground'],
['telefonieren','phone-call','soziales','Telefonieren, Anrufen, Telefonat, Oma anrufen, Eltern anrufen','phone call, calling, phone, calling grandma'],
['nachrichten','chat-circle-dots','soziales','Nachrichten, Schreiben, Messenger, Antworten, Chat','messages, texting, messenger, replying, chat'],
['brief','envelope','soziales','Brief, E-Mail, Mails, Karte schreiben, Briefe schreiben','letter, email, mails, writing cards'],
['geschenk','gift','soziales','Geschenk, Geburtstag, Überraschung, Schenken, Mitbringsel','gift, birthday, surprise, giving, present'],
['feiern','confetti','soziales','Feiern, Party, Fest, Konfetti, Jubiläum','party, celebrating, celebration, anniversary'],
['helfen','handshake','soziales','Helfen, Ehrenamt, Unterstützen, Vereinbarung, Nachbarschaft','helping, volunteering, supporting, agreement, neighbors'],
['beten','hands-praying','soziales','Beten, Gebet, Andacht, Dankbarkeit, Segen','praying, prayer, devotion, gratitude'],
['kirche','church','soziales','Kirche, Gottesdienst, Gemeinde, Kirchenchor','church, service, congregation'],
['gespraech','chats','soziales','Gespräch, Reden, Unterhalten, Austausch, Aussprache','conversation, talking, exchange, heart-to-heart'],
// Arbeit und Geld
['arbeit','briefcase','arbeit','Arbeit, Job, Büro, Arbeiten, Projekt, Beruf','work, job, office, working, project, career'],
['laptop','laptop','arbeit','Laptop, Homeoffice, Am Computer, Computer, E-Mails bearbeiten','laptop, home office, computer, working on the computer'],
['schreibtisch','desk','arbeit','Schreibtisch, Arbeitsplatz, Ordnung, Schreibtisch aufräumen','desk, workspace, tidy desk'],
['besprechung','presentation-chart','arbeit','Besprechung, Präsentation, Meeting, Vortrag','meeting, presentation, talk'],
['aufgaben','list-checks','arbeit','Aufgaben, To-do, Liste, Erledigen, Checkliste, Abhaken','tasks, to-do, list, getting things done, checklist'],
['kalender','calendar-check','arbeit','Kalender, Planen, Termine, Wochenplanung, Planung','calendar, planning, appointments, weekly planning'],
['ordner','folder','arbeit','Ordner, Ablage, Dokumente, Abheften','folder, filing, documents'],
['papierkram','file-text','arbeit','Papierkram, Formulare, Unterlagen, Bürokratie, Anträge','paperwork, forms, documents, bureaucracy, applications'],
['belege','receipt','arbeit','Steuer, Belege, Rechnung, Buchhaltung, Steuererklärung','taxes, receipts, invoice, bookkeeping, tax return'],
['geld','wallet','arbeit','Geld, Budget, Haushaltsbuch, Finanzen, Ausgaben','money, budget, finances, expenses'],
['sparen','piggy-bank','arbeit','Sparen, Sparschwein, Rücklagen, Sparplan','saving, savings, piggy bank, savings plan'],
['ziel','target','arbeit','Ziel, Fokus, Konzentration, Ziele','goal, focus, concentration, goals'],
['pokal','trophy','arbeit','Pokal, Erfolg, Preis, Wettkampf, Gewonnen','trophy, success, award, competition, won'],
// Unterwegs
['reisen','suitcase','unterwegs','Reisen, Koffer, Urlaub, Packen, Verreisen, Koffer packen','travel, suitcase, vacation, packing, holiday'],
['flug','airplane','unterwegs','Flug, Flugzeug, Fliegen, Flughafen','flight, airplane, flying, airport'],
['zug','train','unterwegs','Zug, Bahn, Bahnfahrt, Pendeln','train, rail, commuting'],
['auto','car','unterwegs','Auto, Autofahrt, Fahren, Autowaschen, Auto putzen','car, drive, driving, car wash, cleaning the car'],
['karte','map-trifold','unterwegs','Karte, Route, Orientierung, Ausflug planen','map, route, orientation, planning a trip'],
['ausflug','map-pin','unterwegs','Ausflug, Ort, Besuch, Standort, Unterwegs','trip, place, visit, location, out and about'],
['kompass','compass','unterwegs','Kompass, Erkunden, Abenteuer, Neues Ausprobieren','compass, exploring, adventure, trying something new']
];

/* Alte oder abweichende Schlüssel, die auf ein Bibliothekssymbol zeigen. Bleibt für immer erhalten. */
export const ALIASE={'fruehstueck-vorbereiten':'fruehstueck'};

export const SYMBOLE=ZEILEN.map(([k,phosphor,kat,de,en])=>({
  k,phosphor,kat,
  de:de.split(',').map(s=>s.trim()).filter(Boolean),
  en:en.split(',').map(s=>s.trim()).filter(Boolean)
}));

/* Text zum Kopieren: Damit kann Claude beim Einsprechen der Ziele passende Schlüssel nennen. */
export function schluesselText(){
  const kopf=['Symbole der App Lichtung. In der Zieldatei kann bei jeder Aktivität "symbol":"schluessel" stehen.',
    '"symbol":"keins" bedeutet bewusst kein Symbol. Pro Zeile: Schlüssel, dann Stichwörter (deutsch, englisch).',''];
  const zeilen=SYMBOLE.map(s=>`${s.k}: ${s.de.slice(0,4).join(', ')} / ${s.en.slice(0,3).join(', ')}`);
  return [...kopf,...zeilen].join('\n');
}
