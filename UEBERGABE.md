# Übergabe: Lichtung, nächste Sitzung

Diesen ganzen Text als erste Nachricht in eine neue Claude-Code-Sitzung im Repository `smt-esz/Lichtung` kopieren.
Empfohlenes Modell für dieses Paket: **Sonnet 5.5**

---

## Teil A: Ablauf (bleibt in jeder Übergabe gleich)

Du arbeitest mit mir an "Lichtung", einer persönlichen Pixel-Landschafts-PWA fürs iPhone. Der vollständige Plan steht in `PLAN.md`. Ich spreche meine Ideen oft vom Handy aus ein, deshalb kurze Rückfragen und kurze Antworten.

1. **Plan lesen.** Lies `PLAN.md` im Repository. Falls die Datei fehlt oder älter ist als Teil C unten, nimm Teil C als gültigen Stand, lege `PLAN.md` damit an und sag mir das.
2. **Paket vorstellen.** Wir machen nur das Paket aus Teil B. Zeig mir in wenigen Sätzen:
   - Ziel und "Fertig, wenn" des Pakets.
   - Deine Aufgabenliste, in kleinen Schritten.
   - Wie es zur Gesamtidee passt (ruhig, kein Druck, nichts stirbt, mystische, stimmige Oberfläche).
   - Höchstens 3 Rückfragen, jeweils mit deinem Vorschlag.
   Dann wartest du auf mein Okay.
3. **Bauen mit Rücksprache.** Nach meinem Okay baust du Schritt für Schritt. Bei Entscheidungen, die man später sieht oder schwer zurückdreht, fragst du kurz nach. Kleinkram entscheidest du selbst und sagst es.
4. **Zum Ansehen.** Alles, was ich sehen soll, veröffentlichst du als privates Claude-Artefakt und gibst mir den Link, damit ich es sofort auf dem Handy sehe. Ich will dafür nichts hochladen müssen. Nur was Service Worker oder Home-Bildschirm braucht, geht über GitHub Pages. Das sagst du mir dann vorher.
5. **Zweitmeinung.** Wenn eine andere KI helfen könnte (z. B. Formel prüfen, Pixel-Grafik, iPhone-Eigenheiten), schlägst du das vor und schreibst mir eine fertige Frage zum Kopieren.
6. **Ehrlich bleiben.** Keine erfundenen Funktionen oder APIs. Wenn du dir nicht sicher bist, prüfst du in der Doku und sagst es. Tests laufen lassen und das Ergebnis ehrlich berichten.
7. **Abschluss.** Wenn das Paket fertig ist:
   - Testen, committen, pushen. Scheitert der Push, sag es klar.
   - In `PLAN.md` den Status aktualisieren und neue Entscheidungen eintragen.
   - `UEBERGABE.md` neu schreiben, nach genau dieser Vorlage: Teil A wortgleich übernehmen. Teil B für das nächste Paket der Reihenfolge neu schreiben, mit dem empfohlenen Modell aus der Tabelle oben. Teil C ist die vollständige aktuelle `PLAN.md`.
   - Mir den kompletten Inhalt der neuen `UEBERGABE.md` am Ende im Chat ausgeben, als einen Codeblock zum Kopieren. Zusätzlich als Artefakt veröffentlichen, damit ich ihn auf dem Handy leicht kopieren kann.
   - Kurz sagen, was offen geblieben ist.

Schreibstil: Deutsch, direkt, ruhig. Keine Gedankenstriche, keine Ausrufezeichen, keine Werbesprache.

---

## Teil B: Dieses Paket

**Paket 7: Rückblick**

Ziel: Ansicht 3 wird ein ruhiger Blick zurück. Eine Woche, umschaltbar nach Tagen oder nach Aktivität mit Anzahl, dazu ein Logbuch mit allen Einträgen. Nachtragen ist von hier aus möglich. Der Bereich "Sichern" bekommt einen festen Platz.

Fertig, wenn: die Zahlen mit Testdaten stimmen.

Vorab:
- Der aktuelle Stand ist am Link "Lichtung Arbeitsstand" zu sehen: https://claude.ai/artifact/7SvAZgn49gNcSNCjXAwgYG. Zwischenstände von Paket 7 kommen dort hinein (siehe Regeln in Teil C). In der Werkstatt (Rückblick, ganz unten) lassen sich Beispieldaten für 90 Tage laden (`beispielStand` in `src/data/beispiel.js`).
- Arbeitsbranch für dieses Paket anlegen, mit der Paketnummer im Namen. Er startet von `main`. Am Ende in `main` übernehmen, der Arbeitsbranch bleibt stehen.
- Der Rückblick ist bisher fast leer: `src/views/rueckblick.js` zeigt eine Überschrift und darunter den Bereich "Sichern" aus `src/ui/sichern.js` (mit Werkstatt-Knöpfen und dem Hinweis zur letzten Sicherung).
- Datenmodell und Tagesgrenze stehen in Teil C (Abschnitte "Daten" und "Wachstum"). Die Woche und das Logbuch rechnen mit dem logischen Tag (Tagesgrenze 4 Uhr, `logischerTag` in `src/growth/tag.js`, `logischesDatumText` in `src/ui/datum.js`).
- Eintragen für einen anderen Tag gibt es schon in Ansicht 2 (Wechsel mit ‹ und ›). Nachtragen aus dem Rückblick kann dorthin springen, statt eine zweite Eingabe zu bauen. Ein Nachtrag fügt nur Schritte hinzu (siehe "Nachträge" in Teil C).

Was dazugehört:
- Woche nach Tagen: sieben Tage, je Tag Mondphase und erledigte Aktivitäten. Die Mondphasen gibt es als kleine SVGs in `src/views/eintragen.js`, wiederverwenden statt neu zeichnen.
- Woche nach Aktivität: jede Aktivität mit Anzahl in dieser Woche. Ruhig darstellen, keine Balken, keine Streaks, kein Vergleich mit Zielen. `proWoche` bleibt ungenutzt (offene Frage in Teil C).
- Wochenwechsel zurück (nie in die Zukunft).
- Logbuch: alle Einträge, neueste zuerst, mit Datum, Mondphase, Aktivitäten als kleine Symbole und dem Gedanken in Kurzform. Symbole für Gitarre, Yoga, Radfahren, Lesen, Putzen, Bad putzen, Frühstück im Code zeichnen, für neue Aktivitäten ein neutrales Ersatzsymbol, etwa der Anfangsbuchstabe. Bei vielen Einträgen nicht alles auf einmal bauen.
- Ausgeblendete Aktivitäten: In alten Einträgen bleiben sie sichtbar, sie werden nie gelöscht.
- Bereich "Sichern" umziehen: Schlag einen Ort vor (z. B. ein ruhiger Eintrag ganz unten im Rückblick oder ein kleines Menü). Der Hinweis "Zuletzt gesichert vor ..." soll weiter auffindbar sein, die Werkstatt-Knöpfe ebenso.
- Optik: Glas-Optik und Farben wie in Teil C ("Oberfläche" und "Glas-Optik"), passend zu Eintragen.
- Tests: Alle bisherigen Tests müssen weiter laufen (`node --test tests/daten.test.mjs tests/wachstum.test.mjs`, dazu mit `NODE_PATH=$(npm root -g)`: `node tests/browser.mjs`, `node tests/eintragen.mjs`, `node tests/karte.mjs`, `node tests/grafiken.mjs`). Neu: ein Test, der mit festen Testdaten die Zahlen der Woche (nach Tagen und nach Aktivität) und die Reihenfolge im Logbuch prüft, auch über die Tagesgrenze um 4 Uhr und einen Monatswechsel.
- Wenn sich Dateien ändern: `VERSION` in `sw.js` erhöhen und `node tools/pruefe-cache.mjs` laufen lassen. Neue Dateien gehören in die Liste `DATEIEN`.

Wichtig:
- Kein Druck: keine Punkte, Balken, Streaks oder Vorwürfe. Eine leere Woche ist einfach eine leere Woche.
- Keine persönlichen Daten oder Exportdateien ins Repository. Testdaten nur aus `beispielStand` oder fest im Test.
- Bei Dingen, die zu einem späteren Paket gehören, sag mir, in welches, und beantworte es trotzdem kurz. Der Tagesvorschlag ist zum Beispiel Paket 8. Der Wunsch "Antippen von Tieren und Gebäuden" aus Paket 5 hat noch kein Paket (siehe Offene Fragen in Teil C).
- Für den Test auf dem iPhone reicht das Artefakt.

---

## Teil C: PLAN.md (Stand bei Übergabe)

# Lichtung (Arbeitstitel): Bauplan für Claude Code

## Worum es geht
Persönliche PWA fürs iPhone. Was ich tue, lässt eine Pixel-Landschaft von schräg oben langsam wachsen. Ruhig, ohne Druck, in unter einer Minute am Tag bedient.

## Feste Entscheidungen
- Keine Punkte, Balken, Streaks, Schilder oder Schrift in der Landschaft.
- Nichts stirbt oder verfällt bei Pausen.
- Kein Server. Daten bleiben auf dem Gerät. Hosting über GitHub Pages.
- Aktivitäten (antippen): Gitarre, Yoga, Radfahren, Lesen, Putzen, Bad putzen. Die Liste lässt sich über eine Zieldatei ändern (siehe Daten).
- "Nicht vergessen" (eigener Bereich): Frühstück vorbereiten.
- Stimmung mit 5 Stufen, optional ein Gedanke. Stimmung verändert die Landschaft nicht.
- Datum sichtbar.
- Erinnerung: eine tägliche in der Apple-Erinnerungen-App.
- Nicht in Version 1: To-dos, Rätsel, Übungen, KI in der App.

## Wachstum
- Immer 5 Baustellen: 1 großes Bauwerk (ca. 12 Schritte), 2 Pflanzen (ca. 3), 1 Tier, 1 Überraschung.
- Jede Aktivität bringt eine zufällige Baustelle einen Schritt weiter, höchstens 3 Schritte pro Tag.
- Sofort sichtbar: dort wird gearbeitet. Ergebnis: erst am nächsten Tag.
- Fertiges bleibt und lebt weiter, Neues rückt nach.
- Jahreszeit folgt dem Kalender.
- Die Welt wächst über den Rand hinaus, in Gebieten so groß wie die Stiltest-Szene:
  - Ein neues Gebiet öffnet sich, wenn das aktuelle voll ist (Richtwert: 3 fertige Bauwerke).
  - Vorher ist der Rand dichter Wald mit Nebel. Ein Pfad wächst hinein, am nächsten Morgen ist die neue Lichtung offen.
  - Neue Gebiete dürfen anders aussehen: Fluss geht weiter, Seeufer, Hügel, Feld.
  - Alte Gebiete bleiben. Die Ansicht startet immer dort, wo gerade gebaut wird. Herauszoomen und Wischen führt zu den alten.
- **Entschieden in Paket 3** (Code in `src/growth/`, Regel 1 in `katalog.js`):
  - Die Welt wird bei jedem Start aus den Einträgen neu berechnet, nicht gespeichert. Gespeichert wird nur `wachstum.regelVersion`. Eine Sicherung ergibt so automatisch dieselbe Welt.
  - Fester Zufall statt `Math.random`: Welche Baustelle ein Schritt trifft, hängt nur an Datum und Nummer des Schritts an diesem Tag (FNV-1a und mulberry32). Die Reihenfolge der Aktivitäten spielt keine Rolle.
  - Gewichte: Bauwerk 40 Prozent, die beiden Pflanzen, das Tier und die Überraschung je 15 Prozent. Bei gleicher Verteilung hätte ein Haus etwa einen Monat gebraucht.
  - Schritte: Bauwerke 10 bis 14, Pfad 4, Pflanzen 3, Tiere 4, Überraschungen 2. Jedes erledigte Häkchen zählt, auch "Nicht vergessen" und ausgeblendete Aktivitäten, doppelte nur einmal.
  - Tagesgrenze 4 Uhr: Was bis 3:59 eingetragen wird, zählt für den Vortag. Das Ergebnis der Nacht ist ab 4 Uhr zu sehen (`logischerTag` in `tag.js`).
  - Nachträge zählen für den Tag, an dem du es gemacht hast, mit der Grenze von 3 Schritten an diesem Tag. Ein Nachtrag fügt nur Schritte hinzu: Was fertig war, bleibt fertig, höchstens früher (mit Test). Halb Fertiges kann dadurch in einem anderen Gebiet landen, wenn sich der Gebietswechsel verschiebt.
  - Gebietswechsel: Nach 3 Bauwerken baut der Bauwerk-Platz einen Pfad in den Wald. Am Morgen nach seinem letzten Schritt ist das nächste Gebiet offen. Was im alten Gebiet begonnen wurde, wird dort fertig.
  - Gebiete: erst "Lichtung am Fluss", danach in fester gemischter Folge Flusslauf, Seeufer, Hügel, Feld. Nie zweimal dasselbe hintereinander, auch nicht bei den Dingen auf einem Platz.
  - Tempo laut Simulation: Bei 2 Aktivitäten am Tag steht etwa alle 16 Tage ein Bauwerk und alle 45 Tage öffnet sich ein Gebiet, bei 1 am Tag etwa alle 3 Monate. Pro Gebiet entstehen dabei rund 20 kleine Dinge (Pflanzen, Tiere, Überraschungen).
  - Erste Liste: Bauwerke Hütte mit Kamin, Steg am Fluss, Brunnen, Holzbrücke, Laube, Laternenturm (Stufen Grund, Wände, Dach, fertig). Pflanzen Sonnenblumen, Lavendel, Farn, Seerosen, Fingerhut, Holunder (Keim, jung, blüht). Tiere Reh, Fuchs, Igel, Ente, Eule, Hase (Spuren, Unterschlupf, scheu, bleibt). Überraschungen Pilzring, Glühwürmchen, Steinkreis, Laterne am Weg, Vogelhaus, Bienenstock (Hinweis, da).
  - Der Katalog ist eingefroren, sobald er benutzt wird. Neue Dinge (z. B. in Paket 5) kommen in eine neue Regelversion, sonst ordnet sich eine bestehende Welt still um.
- **Entschieden in Paket 4: Regel 2 und die Weltkarte** (Code in `src/growth/weltkarte.js` und `katalog.js`):
  - Die Welt ist eine einzige große, feste Karte, die Gebiet für Gebiet aufgeht. Flüsse, Seen, Meer, Strand, Hügel, Schneeberge, Felder und Waldstücke kommen aus Rechnungen über die ganze Welt. Deshalb läuft ein Fluss über die Grenze zweier Gebiete einfach weiter.
  - Ein Gebiet ist eine Zelle von 18 x 15 Kacheln. Seine Art ergibt sich aus dem, was darin liegt: Lichtung, Flusslauf, Seeufer, Hügel, Feld, Küste, Schneeberge. Fast reines Meer wird nie ein Gebiet. Das erste Gebiet ist immer die Lichtung am Fluss.
  - Lage: Jedes neue Gebiet schließt an das vorige an, auf einer freien Seite, die der feste Zufall wählt. Ich muss nicht wissen, was als Nächstes kommt.
  - Jede Gebietsart hat eigene Dinge, schlicht und ein bisschen verspielt. Küste: Leuchtturm, Robbe, Möwen, Strandkorb. Schneeberge: Iglu, Berghütte, Yeti, Pinguine, Schneemann, Nordlicht. Feld: Scheune, Bienenhaus, Kuh, Vogelscheuche. Dazu Flusslauf, Seeufer und Hügel (volle Liste in `katalog.js`). Die Lichtung behält die Dinge aus Regel 1.
  - Regel 2 ist bis zum zweiten Gebiet gleich wie Regel 1. Eine Welt nach Regel 1, die noch im ersten Gebiet ist, wird beim Start still auf Regel 2 umgestellt (`hebeRegelAn`). Welten, die schon weiter sind, bleiben bei Regel 1. Die Regel "nie zweimal dieselbe Gebietsart hintereinander" gilt nur in Regel 1, in Regel 2 bestimmt die Karte die Art.
  - Wunsch für später (aus Paket 4): Mehr Überraschung in der Landschaft, z. B. eine Vulkanlandschaft oder hinter neuem Wald ein Schneegebiet, das sich weiter erstreckt. Neue Landschaftsarten ändern die Weltkarte und brauchen deshalb eine neue Regelversion. Passt am ehesten zu Paket 5 oder einem eigenen Paket danach.

## Eintragen (entschieden in Paket 6)
- Code in `src/views/eintragen.js`, Test in `tests/eintragen.mjs`.
- Vorgewählt ist der logische Tag (Tagesgrenze 4 Uhr). Wechsel mit ‹ und › (nie in die Zukunft) und "Zu heute". Nach mehr als 10 Minuten Pause oder nach "Fertig" steht wieder heute da. Die Karte zeigt ebenfalls den logischen Tag (`logischesDatumText` in `src/ui/datum.js`).
- Jede Änderung wird sofort gespeichert, in fester Reihenfolge. Der Gedanke nach etwa 0,9 Sekunden Tippruhe, beim Verlassen des Feldes und beim Tageswechsel. Ein leerer Tag wird nicht angelegt. Es gibt keinen Speichern-Knopf.
- Stimmung: fünf Mondphasen als kleine SVGs im Code (keine Emojis), mit den Wörtern aus dem ersten Stimmungsbild: schwer (0), zäh (1), still (2), leicht (3), hell (4). Optional, nochmal antippen wählt ab.
- Aktivitäten und "Nicht vergessen" als Tippflächen in zwei Spalten. Eine ausgeblendete Aktivität bleibt sichtbar, wenn sie an dem Tag schon angehakt war.
- Rückmeldung beim Antippen: lila Schimmer und Halo über dem Feld, drei bis vier sanfte Lichtpunkte, die aufsteigen. Bewusst leise gehalten.
- "Fertig" ist nur der Weg zur Karte: ein durchscheinender lila Schleier steigt auf, bleibt beim Wechsel stehen und löst sich auf der Karte auf (insgesamt etwa 2 Sekunden). Kein Text. Bei reduzierter Bewegung nur der Sprung.
- Ein fester Satz ("Heute wird gebaut ...") wurde ausprobiert und wieder entfernt. Das Wachstum ist bis Paket 4 und 5 nur in der Werkstatt als Text zu sehen.

## Tageszeit
- Keine Uhrzeit sichtbar. Das Licht folgt der Gerätezeit.
- Sonnenaufgang, Tag mit wandernden Schatten, Sonnenuntergang, Dämmerung, Nacht (Fenster leuchten, Sterne oder Mond, Glühwürmchen im Sommer).
- Sonnenstand aus Datum und Uhrzeit berechnet, mit einem festen Breitengrad als Einstellung. Kein GPS. Die Formel vor dem Einbau prüfen und die Quelle nennen.

## Stil (entschieden in Paket 0)
- 32-px-Kacheln.
- Draufsicht von schräg oben wie in klassischen Rollenspielen, aber einen Ticken steiler als im Stiltest: senkrechte Flächen (Wände, Dachfront) etwas kürzer, Dachflächen und Böden etwas tiefer.
- Farben und Stimmung wie im Stiltest.
- Grafiken selbst als Pixel im Code gezeichnet, keine fremden Dateien.
- Die Bedienoberfläche ist eher mystisch und passt zur Landschaft: dunkel, warm, etwas märchenhaft, nichts Technisches.
- **Oberfläche (entschieden in Paket 1):** Mischung aus Variante A (Dämmerwald) und B (Mondlaterne). Waldgrün als Grund, dezentes Nachtlila in Flächen, Linien und Nebel, ein einziger Akzent in Perlflieder (Knöpfe, gewählte Zustände, aktiver Tab). Das Warme steckt in der Schriftfarbe und im Licht der Landschaft, nicht in Bernstein-Knöpfen (das wirkte neben dem Lila uneinheitlich). Schriften: Cormorant Garamond (Überschriften, Datum) und Figtree (Text), selbst eingebunden, kein Abruf von Google. Weiche runde Formen, kein Pixelrahmen. Stimmung später als fünf Mondphasen.
- **Glas-Optik (entschieden in Paket 6):** Flächen sind durchscheinendes "Liquid Glass": heller Verlauf mit wenig Deckkraft, `backdrop-filter: blur(16px) saturate(1.5)`, feiner heller Lichtrand oben, weicher Schatten. Dahinter treibt langsam eine Aura aus Lila und Grün (`.aura` in `index.html`), damit etwas durchscheint. Der Tab-Streifen unten ist Glas und liegt über dem Inhalt (die Karte scheint durch), die Ansichten haben dafür unten Abstand (`--tabsH`). Gewählte Zustände sind lila getönt mit Schein. Auf der Karte (Paket 4) bekommen auch der Knopf "Eintragen" und die Kopfzeile diese Optik. Ob das Glas auf älteren iPhones flüssig läuft, ist offen. Wenn es ruckelt: Unschärfe zurücknehmen.
- Kleine Feinheiten in der Landschaft sind ausdrücklich gewollt und dürfen mitwachsen: Glühwürmchen, Nebelbänke, wandernde Lichtflecken, Tau am Morgen, Glitzern auf dem Wasser, Seerosen, Schilf, Pilze, Blumengruppen, Gras im Wind, Vogelschatten am Tag, flackernde Laterne.
- **Kontrast (Wunsch aus Paket 4, gilt für Paket 5):** Dinge, Tiere und Bauwerke brauchen genug Kontrast zum Boden, und die Gebiete müssen sich klar voneinander unterscheiden (Wiese, Sand, Schnee, Wasser, Fels). Die Platzhalter aus Paket 4 sind dafür nicht der Maßstab.
- **Wege (entschieden in Paket 4):** Die Wegart gehört zur Verbindung, nicht zum Gebiet. Ein Weg sieht auf beiden Seiten einer Gebietsgrenze gleich aus und geht nahtlos weiter (`src/sprites/weg.js`). Seit Paket 5 gibt es Schotter und Pflaster als Arten (`WEGARTEN`), benutzt wird bisher nur Schotter. Weitere Arten gelten dann für die ganze Verbindung. Wo ein Weg über Wasser führt, liegt eine Bohlenbrücke mit Geländer.
- **Wald und Nebel (entschieden in Paket 4):** Wo ich noch nicht war, ist dichter Wald mit Nebel. Zwischen zwei offenen Gebieten gibt es keinen Waldstreifen und keine Kante, die Karte geht einfach weiter. Am Übergang zum Unerforschten liegt ein weicher, unregelmäßiger Saum aus Baumkronen. Seit Paket 5 liegt der Nebel nur über dem Unerforschten. Er läuft auf beiden Seiten der Grenze weich aus (draußen etwa 3 Kacheln, drinnen etwa 7), und der Boden wird zum Wald hin über knapp zwei Kacheln langsam deckend. So gibt es keine harte Linie und keinen Schleier über den offenen Gebieten. Meer neben einem offenen Gebiet ist zu sehen, weil es nie Wald wird. Das aktive Gebiet wird nicht hervorgehoben, Doppeltippen führt dorthin zurück.
- **Polieren (Wunsch aus Paket 4):** In Paket 5 erledigt, siehe Grafiken. Feinschliff (etwa am Nebel und am Waldsaum) darf später noch kommen.
- **Grafiken (entschieden in Paket 5):**
  - Alle 112 Namen aus beiden Katalogen haben eigene Pixel-Grafiken in allen Stufen, der Platzhalter aus Paket 4 ist nur noch Rückfall. Die Karte fragt nur `src/sprites/zeichner.js` (`ZEICHNER[art][stufe]`, `zeichneTier`, `lichterVon`, `rauchVon`, `breiteVon`).
  - Pixel in 2-px-Einheiten (16 pro Kachel), Details in halben Einheiten. Jede Grafik wird einmal in ein eigenes Bild vorgezeichnet und dann nur noch gestempelt (`spriteBild` und `stempel` in `src/sprites/pinsel.js`).
  - Dunkle Kontur um alles, was steht (Bauwerke, Pflanzen, Tiere, Dinge), Schatten und Wasser ohne Kontur. Gefällt gut, Richtung irgendwo zwischen Zelda, Minecraft und Terraria.
  - Dinge am Wasser (Seerosen, Steg, Ente, Biber und so weiter) bringen ihr eigenes kleines Wasser mit. So bleiben Weltkarte und Plätze unverändert, keine neue Regelversion.
  - Bauwerke in den Schneebergen haben Schnee auf dem Dach, Tiere dort ein Winterfell, wo es passt. Das ist die Gebietsart, nicht die Jahreszeit (die kommt in Paket 9).
  - Vorschau: Wird heute an etwas gearbeitet, das noch keine Stufe hat, steht seine erste Stufe durchscheinend da. Man sieht also gleich, was dort entsteht.
  - Arbeitsfigur: An Bauwerken und Wegen arbeitet eine kleine hämmernde Figur mit fliegenden Spänen (`src/sprites/arbeit.js`), im Schnee mit Mütze. An kleinen Dingen bleibt der warme Schein. Bei reduzierter Bewegung steht sie still.
  - Tierspuren sind kräftig und gut sichtbar, auf Gras, Sand und Schnee in eigenen Farben.
  - Werkstatt: "Grafiken ansehen" zeigt alle Dinge pro Gebietsart in allen Stufen auf ihrem Boden, mit Arbeitsfigur (`src/views/musterbogen.js`).
  - Landschaft poliert: Blüten in der Wiese, Schaum und helle Kante am Ufer, Kiesel, nasser Sand am Wasser, Risse im Fels, Grasstreifen zwischen Feldparzellen, Glitzern im Schnee, Rauch aus Kaminen.
- **Wunsch für später (aus Paket 5): Antippen.** Beim Antippen von Tieren, Bauwerken und Dingen soll etwas passieren, z. B. eine kleine Bewegung (das Reh hebt den Kopf, der Hase hoppelt ein Stück, eine Tür geht auf, Rauch pufft), eine Sprechblase mit Geräusch, eine Infotafel zum Gebäude oder mal ein Rätsel. Eine Bewegung passt ohne Weiteres zu den festen Entscheidungen. Achtung, zwei feste Entscheidungen berühren das: "keine Schrift in der Landschaft" (eine Sprechblase mit Text wäre Schrift, ein Geräusch als kleines Bild oder Notenzeichen nicht) und "Nicht in Version 1: Rätsel". Eine Infotafel könnte als Glasfläche über der Karte erscheinen statt in der Landschaft. Noch keinem Paket zugeordnet, siehe Offene Fragen.
- Stimmungsbild der Oberfläche: https://claude.ai/artifact/R6MmosJWiWFiMz7FVbDb75 (Version 2, noch mit dem ersten Bernstein-Akzent)
- Stiltest zum Nachsehen: https://claude.ai/artifact/1eoh6u3L1qe7dTmsY5TcCn (Code in `stiltest/index.html`)

## Daten (entschieden in Paket 2)
- Speicher: IndexedDB, ein Datensatz pro Tag. Speichern eines Eintrags dauert im Test etwa 2 ms. Beim Start fragt die App einmal `navigator.storage.persist()` an, ob der Browser zustimmt, entscheidet er.
- Ein Stand besteht aus `aktivitaeten` (id, name, bereich `aktivitaet` oder `nicht-vergessen`, aktiv, optional `proWoche`), `eintraege` (Schlüssel `JJJJ-MM-TT` im lokalen Kalender, Stimmung 0 bis 4 oder leer, Liste `erledigt` mit ids, Gedanke, Zeitpunkt der Änderung) und `wachstum` (seit Paket 3 nur `{regelVersion}`, neue Welten seit Paket 4 mit Regel 2, die Welt selbst wird berechnet).
- Aktivitäten werden nie gelöscht, nur ausgeblendet. Alte Einträge bleiben so lesbar.
- Sicherung: JSON-Datei mit `app`, `art: sicherung`, `formatVersion` (seit Paket 3: 2) und `exportiertAm`. Sicherungen der Version 1 werden beim Einspielen umgestellt (wachstum bekommt Regel 1). Ändert ein Paket das Format, wird `FORMAT_VERSION` in `src/data/modell.js` erhöht und in `src/data/format.js` ein Umstellschritt ergänzt.
- Sicherung erstellen läuft auf dem iPhone über das Teilen-Menü ("In Dateien sichern", AirDrop, Mail), sonst als Download. Auf dem iPhone getestet am 2026-12-08: Teilen-Menü kommt, Einspielen klappt.
- Zieldatei: JSON mit `art: ziele`. Ich spreche bei Claude ein, was ich will, Claude gibt den Textblock aus, ich füge ihn in der App unter "Ziele einspielen" ein (oder wähle eine Datei). Beispiel:
  `{"app":"lichtung","art":"ziele","formatVersion":1,"aktivitaeten":[{"name":"Gitarre"},{"name":"Yoga","proWoche":3},{"name":"Frühstück vorbereiten","bereich":"nicht-vergessen"}]}`
  Die Reihenfolge der Liste ist die Reihenfolge in der App. `proWoche` wird gespeichert, aber noch nicht benutzt.
- Bereich "Sichern" sitzt vorerst unten im Rückblick, mit ruhigem Hinweis "Zuletzt gesichert vor 5 Tagen". Zieht in Paket 7 um.
- Werkstatt: Mit `?werkstatt` in der Adresse (nur in Safari, nicht in der Home-App) oder im Arbeitsstand-Artefakt erscheinen Testknöpfe (Beispieldaten für 90 Tage, Heute eintragen, Alles löschen) und seit Paket 3 eine schlichte Textansicht des Wachstums. Safari und Home-App haben getrennte Speicher, Testdaten landen also nicht in der echten App.

## iOS und PWA (Stand 2026-12-08, aus Sekundärquellen, vor Entscheidungen in der Doku von WebKit prüfen)
- Seit iOS 26 öffnet Safari jede zum Home-Bildschirm hinzugefügte Seite standardmäßig als Web-App. Manifest, Icons und `display: standalone` bleiben sinnvoll.
- Daten werden bei Seiten im normalen Safari nach etwa 7 Tagen ohne Besuch gelöscht. Für Home-Bildschirm-Apps gilt das laut Quellen nicht, Persistenz lässt sich aber nicht erzwingen. Deshalb seit Paket 2: ruhiger Hinweis zur letzten Sicherung, Export mit einem Antippen.
- WebKit gewährt `navigator.storage.persist()` nach eigenen Regeln, unter anderem wenn die Seite als Home-Bildschirm-App läuft (WebKit-Blog "Updates to Storage Policy", webkit.org/blog/14403, von 2023, für iOS 26 nicht geprüft). Meine bisherigen Web-Apps haben ihre Daten auch nach längeren Pausen behalten.
- Die Angaben zur Speichergröße widersprechen sich (50 MB bis 60 Prozent des Speichers). Nicht darauf bauen, Datenmenge klein halten.
- Service Worker laufen auf iOS, werden aber schneller beendet als am Desktop. Cache-first, kein Hintergrund-Sync.
- Quellen: WebKit-Blog "WebKit Features in Safari 26.0" (webkit.org/blog/17333), MobiLoud und MagicBell zu PWA-Grenzen, jeweils nicht primär.

## Ansichten
1. Ort: Landschaft (füllt den Bildschirm, Nebel läuft in den Text), Datum mit kleinem Zeichen für Morgen, Tag, Abend oder Nacht, ein Knopf zum Eintragen, ein Tagesvorschlag.
2. Eintragen: Stimmung, Aktivitäten, Nicht vergessen, Gedanke.
3. Rückblick: Woche, umschaltbar nach Tagen oder nach Aktivität mit Anzahl. Nachtragen möglich. Dazu (Wunsch aus Paket 6) ein Logbuch: alle Einträge, neueste zuerst, mit Datum, Mondphase, Aktivitäten als kleine Symbole und dem Gedanken in Kurzform. Die Symbole (Gitarre, Yoga, Radfahren, Lesen, Putzen, Bad putzen, Frühstück) werden im Code gezeichnet, für neue Aktivitäten gibt es ein neutrales Ersatzsymbol, etwa den Anfangsbuchstaben.

## Karte: Zoomen und Verschieben (entschieden in Paket 6, gebaut in Paket 4)
- Alle bisher erschlossenen Gebiete bleiben sichtbar und liegen im Zoomfeld.
- Kein Endlos-Zoom: Zoomen und Verschieben sind begrenzt auf die Fläche aller erschlossenen Gebiete plus 25 Prozent Rand. Öffnet sich ein neues Gebiet, wächst die Grenze mit.
- Die Ansicht startet dort, wo gerade gebaut wird.
- **Gebaut in Paket 4** (Code in `src/canvas/`, Test in `tests/karte.mjs`):
  - Ein Finger verschiebt (mit sanftem Auslaufen), zwei Finger zoomen, Doppeltippen springt zwischen Überblick und Nahansicht der heutigen Baustelle. Am Rechner Mausrad und Ziehen. Nach dem Loslassen rastet der Zoom auf ganze Pixelstufen ein, damit die Pixel scharf bleiben.
  - Zoomstufen: kleinste Stufe zeigt alle Gebiete, Nahansicht ist 1 Kartenpixel pro Bildschirmpunkt, die größte das Doppelte.
  - Ebenen von unten nach oben: Wald, Boden der Gebiete (am Rand zum Unerforschten durchsichtig), Wege, Dinge, Tiere, Feinheiten (Glitzern, Gras, Glühwürmchen, Vogelschatten), Rauch, Nebel, Arbeitsfigur oder Arbeitsschein an den heutigen Baustellen, Lichtebene (`src/canvas/licht.js`, Hook für Paket 9).
  - Platzhalter pro Art und Stufe in `src/sprites/platzhalter.js` (`ZEICHNER[art][stufe]`). Seit Paket 5 kommen die Grafiken aus `src/sprites/zeichner.js`, der Platzhalter ist nur noch Rückfall.
  - Höchstens 30 Bilder pro Sekunde. Bei reduzierter Bewegung wird nur bei Berührung neu gezeichnet. Kein Text und keine Zahlen in der Landschaft.
  - Auf dem iPhone geprüft am 2026-12-08: 25 bis 30 Bilder pro Sekunde, konstant. Zwei Finger zoomen nur die Karte, nicht die Seite. Die Anzeige der Bildrate gibt es nur in der Werkstatt.
  - Kleine Dinge pro Gebiet: Mit Beispieldaten entstehen 17 bis 25. Sie passen. Was keinen eigenen freien Platz mehr findet, rückt als kleine Gruppe dicht zusammen. Keine neue Regelversion nötig.

## Tagesvorschlag
Den ganzen Tag sichtbar. Genau einer: die Aktivität, die am längsten her ist und heute noch nicht eingetragen wurde. "Heute nicht" blendet ihn bis morgen aus. Freundlich formuliert, kein Vorwurf.

## Regeln für jede Sitzung
- Wenn ich etwas klären will, das zu einem späteren Paket gehört, weist Claude darauf hin, in welches Paket es gehört, und beantwortet es trotzdem kurz, statt es mit "kommt noch" abzutun.
- Ein Arbeitspaket pro Sitzung. Erst Vorschlag zeigen, nach meinem Okay bauen.
- Vanilla JavaScript, ES-Module, kein Build-Schritt.
- Keine erfundenen Funktionen oder APIs. Bei Unsicherheit in der Doku prüfen und es sagen.
- Nach jedem Paket testen, committen, kurz notieren, was offen ist.
- Keine persönlichen Daten oder Exportdateien ins Repository.
- Fremde Grafiken nur mit geprüfter Lizenz, Quelle in CREDITS.md. Bevorzugt CC0.
- Zum Ansehen auf dem Handy: Zwischenstände als privates Claude-Artefakt veröffentlichen und den Link geben. Ausnahme: Was einen Service Worker oder den Home-Bildschirm braucht, geht nur über GitHub Pages.
- Wenn eine Zweitmeinung einer anderen KI sinnvoll ist (z. B. Sonnenformel, Pixel-Grafik, iPhone-Eigenheiten), schlägt Claude das vor und schreibt eine fertige Frage zum Kopieren.
- Branches: `main` enthält nur fertigen Code, GitHub Pages veröffentlicht von `main`. Jedes Paket arbeitet auf einem eigenen Branch mit der Paketnummer im Namen und wird am Ende in `main` übernommen. Der Arbeitsbranch bleibt als Sicherung des Arbeitsstands stehen.
- Ein Artefakt für alle Sitzungen: "Lichtung Arbeitsstand", https://claude.ai/artifact/7SvAZgn49gNcSNCjXAwgYG. Jede Sitzung veröffentlicht ihren Zwischenstand dort hinein (Slug `343530b3-5b36-4c50-a56a-aee37f824751`, aus Dateien, `index.html` mit `data-werkstatt` am `<html>`), damit ich immer am selben Link den aktuellen Stand sehe. Eigene Artefakte nur für Dinge, die nicht in die App gehören (z. B. Übergabe, Stilvergleiche).
- Tests: `node --test tests/daten.test.mjs tests/wachstum.test.mjs`, `node tests/browser.mjs`, `node tests/eintragen.mjs`, `node tests/karte.mjs` und seit Paket 5 `node tests/grafiken.mjs` (Chromium über Playwright). Playwright ist global installiert, die Browser-Tests brauchen `NODE_PATH=$(npm root -g)`. `tests/eintragen.mjs` stellt die Uhr auf 0:30 (Tagesgrenze). Neue Pakete ergänzen eigene Tests in `tests/`.
- Am Ende jeder Sitzung: Status unten aktualisieren und `UEBERGABE.md` für das nächste Paket neu schreiben (Ablauf steht in `UEBERGABE.md`, Teil A).

## Arbeitspakete
Die Modellzuordnung ist eine Einschätzung. Wenn ein Paket hakt, eine Stufe höher gehen.

| Nr. | Paket | Inhalt | Modell | Fertig, wenn |
|---|---|---|---|---|
| 0 | Stiltest | Eine Szene in zwei Pixelgrößen (16 und 32 px): Wiese, Fluss, 3 Pflanzen, Reh, Hausbaustelle mit hämmernder Figur, Rauch | Opus 5.5 | ich mich für einen Stil entschieden habe |
| 1 | Grundgerüst | Dateistruktur, Manifest, Service Worker, 3 leere Ansichten | Sonnet 5.5 | die App vom Home-Bildschirm offline startet |
| 2 | Daten | Datenmodell, lokaler Speicher, Export und Import als JSON, Import einer Zieldatei (Aktivitäten) | Opus 5.5 | Export, Löschen, Import denselben Stand ergibt |
| 3 | Wachstumslogik | Baustellen, Stufen, Tagesgrenze, Zufall, Nachtragen (Vorschlag machen), neue Gebiete öffnen | Opus 5.5 | Tests über 60 simulierte Tage laufen |
| 4 | Zeichenfläche | Canvas, Ebenen (auch eine Lichtebene für später), Sprite-Animationen, scharfe Skalierung, Verschieben und Zoomen über mehrere Gebiete (begrenzt auf erschlossene Fläche plus 25 Prozent), Glas-Optik für Kopfzeile und Knopf auf der Karte, Anbindung an `berechneWelt` | Opus 5.5 | die Szene auf dem iPhone flüssig läuft |
| 5 | Grafiken | Sprites in kleinen Schüben: Pflanzen, Tiere, Bauwerke in Stufen, Arbeitsanimationen | Opus 5.5 | jeder Schub von mir abgenickt ist |
| 6 | Eintragen | Ansicht 2 mit Datum | Sonnet 5.5 | ein Eintrag unter 1 Minute dauert |
| 7 | Rückblick | Beide Wochenansichten, Logbuch mit Symbolen, Nachtragen, Bereich Sichern umziehen | Sonnet 5.5 | Zahlen mit Testdaten stimmen |
| 8 | Tagesvorschlag | Regel und Formulierungen | Sonnet 5.5, Texte Haiku 5.5 | Regel mit Tests abgedeckt ist |
| 9 | Jahreszeiten und Tageszeit | Farbwechsel, fallende Blätter, Schnee, Sonnenstand, Schatten, Dämmerung, Nacht | Opus 5.5 | alle 4 Jahreszeiten und alle Tageszeiten testbar sind |
| 10 | Veröffentlichen | GitHub Pages, Test auf dem iPhone, Kurzanleitung | Sonnet 5.5 | ich sie eine Woche benutzt habe |

Reihenfolge: 0, 1, 2, 3, 6, 4, 5, 7, 8, 9, 10. So kann ich früh eintragen, auch wenn die Grafik noch grob ist.

## Offene Fragen
- Name der App.
- Breitengrad für den Sonnenstand.
- Soll `proWoche` (z. B. Yoga 3x pro Woche) etwas bewirken? Am ehesten im Tagesvorschlag (Paket 8), nie als Druck.
- Den Standardbranch des Repositorys in den GitHub-Einstellungen auf `main` stellen? Er steht noch auf `claude/lichtung-bauplan-repo-rcvc27`. Nicht dringend.
- Werkstatt-Knöpfe vor Paket 10 entfernen oder behalten?
- Läuft das Glas auch auf älteren iPhones flüssig? Auf dem eigenen iPhone läuft die Karte mit Glas flüssig (Paket 4). Auf älteren Geräten nicht geprüft.
- Die Angaben zu Touch und Seitenzoom auf dem iPhone (`touch-action`, `gesturestart`) konnte ich in Paket 4 nicht in der Doku von WebKit nachlesen, die Seite war nicht erreichbar. Auf dem iPhone funktioniert es. Beim nächsten iOS-Update kurz prüfen.
- Welche weiteren Landschaftsarten (z. B. Vulkan) und wann? Braucht eine neue Regelversion.
- Sollen die Aktivitäten-Symbole auch auf den Tippflächen beim Eintragen stehen oder nur im Logbuch? Vorschlag: erst nur im Logbuch (Paket 7).
- Soll der Knopf "Fertig" auch Glas werden? Er ist bewusst voll lila.
- Antippen von Tieren, Bauwerken und Dingen (Wunsch aus Paket 5): Wann und in welchem Paket? Vorschlag: ein eigenes Paket nach Paket 9, und vorher klären, ob Geräusche als Bild statt als Text erscheinen, ob die Infotafel eine Glasfläche über der Karte wird und ob Rätsel doch in Version 1 sollen. Bewegungen beim Antippen wären der einfachste Anfang.
- Paket 5: Die Bildrate mit dem neuen Nebel und den Grafiken ist auf dem iPhone noch nicht gemessen (im Test bei 4-fach gedrosselter CPU etwa 27 bis 28 Bilder pro Sekunde).
- Paket 6 ist noch nicht auf dem iPhone gegen die Uhr geprüft ("ein Eintrag unter 1 Minute"). Das ist deine Prüfung in der echten Nutzung.

## Status
| Nr. | Stand | Notiz |
|---|---|---|
| 0 | fertig (2026-12-08) | 32 px, etwas steiler als im Test, Farben bleiben |
| 1 | fertig (2026-12-08) | Auf dem iPhone vom Home-Bildschirm im Flugmodus getestet. Landschaft ist eine Skizze statt des Stiltests, Tageszeit nur grob nach Stunde (Platzhalter bis Paket 9). Baustelle sieht noch komisch aus (Paket 5). |
| 2 | fertig (2026-12-08) | 12 Logik-Tests und 13 Browser-Prüfungen grün, Export, Löschen, Import ergibt denselben Stand. Auf dem iPhone: Teilen-Menü und Einspielen klappen. Eingefügter Zieltext verträgt typografische Anführungszeichen und Codeblock-Zeichen. |
| 3 | fertig (2026-12-08) | 13 neue Logik-Tests, darunter 60 simulierte Tage mit Lücke, leeren und vollen Tagen, Nachträgen und Gebietswechsel. Gleiche Eingabe ergibt gleiche Welt, auch nach Sicherung und aus einer alten Sicherung (Version 1). Insgesamt 26 Logik-Tests und 14 Browser-Prüfungen grün. Werkstatt zeigt das Wachstum als Text. |
| 6 | fertig (2026-12-08) | Ansicht 2 mit Tageswechsel, Mondphasen mit Wörtern, sofortigem Speichern, Glas-Optik, Schleier-Übergang. 26 Logik-Tests, Browser-Prüfungen und 30 Prüfungen in `tests/eintragen.mjs` grün. Optik und Ablauf auf dem iPhone angesehen und gut befunden, die Minutenprobe steht in der Nutzung aus. |
| 4 | fertig (2026-12-08) | Karte als eine große Weltkarte, die Gebiet für Gebiet aufgeht, mit Regel 2 (Gebietsarten aus der Karte, eigene Dinge pro Art). Wald mit Nebel am Unerforschten, Glas auf Kopfzeile und Knopf. 28 Logik-Tests, Browser-Prüfungen, 30 Prüfungen in `tests/eintragen.mjs` und 18 in `tests/karte.mjs` grün, bei 4-fach gedrosselter CPU etwa 27 Bilder pro Sekunde. Auf dem iPhone 25 bis 30 Bilder pro Sekunde, Pinch zoomt nur die Karte. Alles Sichtbare ist Platzhalter und soll in Paket 5 poliert werden. |
| 5 | fertig (2026-12-08) | Alle 112 Namen in allen Stufen als Pixel-Grafik mit Kontur, Arbeitsfigur, Vorschau der ersten Stufe, Brücken, kräftige Spuren, Nebel nur über dem Unerforschten mit weichem Übergang, Musterbogen in der Werkstatt. 28 Logik-Tests, Browser-Prüfungen, `tests/eintragen.mjs`, `tests/karte.mjs` und neu `tests/grafiken.mjs` (472 Zeichnungen, kein Platzhalter mehr, keine Konsolenfehler) grün. Bei 4-fach gedrosselter CPU etwa 27 bis 28 Bilder pro Sekunde. Auf dem iPhone im Artefakt angesehen, Bildrate dort nicht gemessen. Feinschliff später. |
| 7 | als Nächstes | |

GitHub: Push funktioniert seit 2026-12-08. Das Repository ist öffentlich, also keine persönlichen Daten hinein. Pages veröffentlicht seit 2026-12-08 von `main` (`https://smt-esz.github.io/Lichtung/`).

## Dateistruktur (seit Paket 1)
`index.html`, `manifest.webmanifest`, `sw.js` (Versionsnummer `VERSION` bei jeder Dateiänderung erhöhen, Liste `DATEIEN` pflegen, Prüfung mit `node tools/pruefe-cache.mjs`), `styles/`, `fonts/`, `icons/`, `src/` mit `main.js`, `views/` (ort, eintragen, rueckblick, seit Paket 5 musterbogen), `canvas/` (seit Paket 4: Karte, Lage, Kamera, Boden, Gesten, Licht, dazu Rauschen und Tageszeit), `sprites/` (seit Paket 4: Platzhalter, Weg, Himmel, seit Paket 5: Pinsel, Farben, Bauwerke, Bauwerke2, Pflanzen, Tiere, Überraschungen, Arbeit, Zeichner), `ui/` (datum, sichern), `data/` (Modell, Speicher, Sicherung, Zieldatei, Teilen, Beispieldaten), `growth/` (Zufall, Tagesgrenze, Katalog, Welt, seit Paket 4 Weltkarte). `tests/` mit Node- und Browser-Tests (`daten`, `wachstum`, `browser`, `eintragen`, `karte`, `grafiken`). Nur relative Pfade, damit die App unter jedem Unterpfad läuft (GitHub Pages: `/Lichtung/`). `CREDITS.md` führt Schriften und Lizenzen.


## Startprompt für die erste Sitzung (erledigt)
> Lies PLAN.md. Wir machen nur Arbeitspaket 0. Beschreibe mir zuerst in wenigen Sätzen, wie du den Stiltest bauen willst, und warte auf mein Okay.
