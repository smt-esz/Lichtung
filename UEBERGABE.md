# Übergabe: Lichtung, nächste Sitzung

Diesen ganzen Text als erste Nachricht in eine neue Claude-Code-Sitzung im Repository `smt-esz/Lichtung` kopieren.
Empfohlenes Modell für dieses Paket: **Opus 5.5**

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

**Paket 10c: Platzierung (Regel 3), im Planungsmodus**

Arbeitsmodus: Seit Paket 10 ist die App auf GitHub Pages (https://smt-esz.github.io/Lichtung/, von `main`) und ich benutze sie. Ich schicke laufend Verbesserungen und Ideen zu allem. Du entscheidest bei jeder Idee, ob sie jetzt in dieses Paket passt, ob du sie sammelst (Abschnitt "Wünsche nach der ersten Benutzung" in `PLAN.md`) oder ob sie groß genug für ein eigenes Paket ist, und passt den Bauplan entsprechend an. Sag mir jedes Mal in einem Satz, wie du entschieden hast. Ausprobieren und Nachbessern ist ausdrücklich gewollt.

Ziel: Die Landschaft sieht stimmig aus. Tiere stehen nicht neben Brücken und Wegen, sondern passen zu ihrem Platz. Wege führen nie über Felder, nur über Grasflächen und an Feldern vorbei. Beispielfehler aus meiner Benutzung: Reh direkt neben der Brücke, Weg über einem Feld.

Fertig, wenn: ein Test über viele Zufallsstände keinen dieser Fehler mehr findet und ich es in der Vorschau am Link gesehen und freigegeben habe.

Vorab:
- Der aktuelle Stand ist am Link "Lichtung Arbeitsstand" zu sehen: https://claude.ai/artifact/7SvAZgn49gNcSNCjXAwgYG. Zwischenstände kommen zuerst dort hinein, erst nach meiner ausdrücklichen Freigabe in `main`. Nur im Artefakt gibt es die Werkstatt (Testknöpfe, Beispieldaten für 90 Tage), sie ist für echte Nutzer nicht in der App (`data-werkstatt` im Artefakt, Testhaken in `src/data/testhaken.js`).
- Der lokale Checkout kann hinter `main` zurückliegen. Zuerst `git fetch origin main` und den Arbeitsbranch auf `main` vorziehen, bevor du etwas liest oder baust.
- Arbeitsbranch: Wenn die Umgebung einen Branch vorgibt, arbeite dort und sag mir das. Sonst einen Branch mit der Paketnummer anlegen (z. B. `claude/paket-10c-platzierung`), Start von `main`. Kein Pull Request, außer ich bitte darum.
- Stand: Paket 10b (Feinschliff nach der ersten Benutzung) ist fertig und in `main`, siehe Teil C.

Was dazugehört (Vorschlag, bitte vorher mit mir abstimmen):
- **Erst prüfen, dann bauen:** Was setzt die Plätze? Schau in `src/growth/welt.js`, `weltkarte.js`, den Begriff `lage` und `weg.js`. Beschreibe mir kurz, warum Reh und Brücke zusammenkommen und warum ein Weg über ein Feld geht.
- **Regel 3** als neue Regelversion. Die Welt wird bei jedem Start aus den Einträgen neu berechnet, mit festem Zufall (`zahlAus`, `mische` in `src/growth/zufall.js`). Es gibt noch keinen echten Bestand (ich habe nichts Echtes in der Landschaft), also darf Regel 3 die Welt ohne Rücksicht umordnen. Trotzdem Regelversion sauber führen, damit es später nicht kippt.
- **Tests:** Ein Prüftest über viele Zufallsstände (Abstände Tier zu Brücke und Weg, kein Weg auf Feldern). Logik als reine Funktionen, damit `node --test` es prüft.
- **Planungsmodus nebenbei:** Neue Wünsche von mir einordnen. Offen sind unter anderem Paket 12 (Lebendige Karte: Tiere bewegen sich, Antippen mit Sprechblase, Witze, Rätsel, Truhen und Flaschenpost, ein tieferer Nutzen über das Wachsen hinaus), Paket 11 (Welten mit Stimmungsmarkern und Farben pro Welt, Fantasy-Welt) und der Onboarding-Text (ich finde ihn langweilig, ich nenne dir Wünsche).
- Wenn sich Dateien ändern: `VERSION` in `sw.js` erhöhen und `node tools/pruefe-cache.mjs` laufen lassen. Neue Dateien gehören in die Liste `DATEIEN`.
- Alle bisherigen Tests müssen weiter laufen (`node --test tests/*.test.mjs`, dazu mit `NODE_PATH=$(npm root -g)`: `node tests/browser.mjs`, `eintragen.mjs`, `karte.mjs`, `grafiken.mjs`, `rueckblick.mjs`, `symbole.mjs`, `onboarding.mjs`, `vorschlag.mjs`, `jahreszeiten.mjs`, `feinschliff.mjs`).

Rückfragen an mich (höchstens drei, mit deinem Vorschlag), zum Beispiel:
1. Soll die Platzierung auch alte Landschaften umordnen? Vorschlag: ja, weil ich noch nichts Echtes habe.
2. Wie viel Abstand soll ein Tier zu Brücken und Wegen mindestens haben? Vorschlag: du wählst einen Wert und zeigst mir Bilder davon im Artefakt.
3. Welche Wünsche aus meiner Woche Benutzung kommen vorher dran? Das sage ich dir dann.

Noch offen und nicht in diesem Paket:
- Prüfung am iPhone (meine Aufgabe): Bildrate mit Jahreszeiten, Schatten, Schnee und Blättern. Tagesspalten im Wochenraster gut antippbar (28 x 40 px)? Wirkt das Onboarding ruhig? Tagesvorschlag gut zu treffen? Ein Eintrag unter einer Minute?
- Standardbranch des Repositorys auf `main` stellen (GitHub-Einstellungen, mache ich selbst, sag mir wo).
- Zweitmeinungen: Sonnenformel (Frage steht in der Übergabe von Paket 10 und im Verlauf, Teil C unter Offene Fragen), Symbolliste, Probelauf des Prompts für die eigene KI mit einer echten KI nach der Prompt-Änderung in 10b.

Wichtig:
- Die Zieldatei bleibt abwärtskompatibel (`art: ziele`, `formatVersion` 1), das Sicherungsformat bleibt unverändert (`formatVersion` 2).
- Die App ist für mein iPhone gebaut. Das Repository ist öffentlich: keine persönlichen Daten, keine Exportdateien. Testdaten nur aus `beispielStand` oder fest im Test.
- Kein Druck und keine Werbesprache. Texte in der Oberfläche ruhig, ohne Ausrufezeichen und ohne Gedankenstriche.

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

## Onboarding und Welten (entschieden nach Paket 7b)
- **Idee:** Beim ersten Start öffnet man die App und wählt zuerst eine Welt, dann die Ziele. Die Welt, die es jetzt gibt, ist der Standard (alles gemischt: Häuser, Pflanzen, Tiere, Überraschungen, Gebiete wie Fluss, See, Hügel, Feld, Küste, Schneeberge). Dazu soll eine Fantasy-Welt kommen, die nur Fantasiesachen enthält (Elfen, Einhörner, Drachen, Burgen und so weiter). Später weitere.
- **Reihenfolge:** Teil 1 (Paket 7c, jetzt): Ziele einrichten, ohne Weltwahl. Teil 2 (Paket 11, nach Version 1): Weltwahl und Fantasy-Welt. Der Onboarding-Ablauf wird als Liste von Schritten gebaut, damit "Welt wählen" später vorne eingefügt werden kann.
- **Ziele im Onboarding:** drei Wege, ruhig und ohne Druck. (1) Von Hand eintippen: Name, optional `proWoche`, Symbol mit Vorschlag (`schlageVor`, `waehleSymbol`). (2) Text einfügen, den eine KI geliefert hat (Zieldatei, `leseZiele`). (3) Prompt-Generator: Ein Knopf kopiert einen fertigen Prompt für die KI des Nutzers. Der Prompt erklärt, dass man die eigenen Ziele aushandeln will, und gibt das Ausgabeformat der Zieldatei genau vor, mit Beispiel, erlaubten Feldern, `proWoche` von 1 bis 7 und den Symbolschlüsseln aus der Bibliothek, damit das Ergebnis ohne Nacharbeit eingefügt werden kann. Die Zieldatei bleibt `art: ziele`, `formatVersion` 1.
- **`proWoche` sichtbar:** Wer sich "3 mal die Woche" vornimmt, sieht es im Rückblick ruhig, etwa "2 von 3" statt "2×". Nur wo `proWoche` gesetzt ist, nie rot, nie ein Vorwurf, nichts in der Landschaft. Es bleibt optional. Ob es den Tagesvorschlag (Paket 8) beeinflusst, wird dort entschieden.
- **Welten (Paket 11), grobe Richtung:** Die Welt ist Teil des Stands (Feld `welt`, fehlt es, gilt `standard`), jede Welt hat eigenen Katalog, eigene Grafiken und eigene Gebietsarten, die Weltkarte kann pro Welt anders sein. Eine bestehende Welt bleibt unberührt. Neue Welten brauchen eine eigene Regelversion. Der Umfang einer zweiten Welt entspricht etwa den Paketen 4 und 5 zusammen, deshalb nach Version 1.

## Onboarding, Teil Ziele (entschieden in Paket 7c)
- Code: `src/views/onboarding.js` (Schicht, Schrittliste `SCHRITTE`, `oeffneOnboarding`, `pruefeErststart`), `src/data/erststart.js` (reine Funktionen `brauchtOnboarding`, `brauchtMerker`, `hatEintraege`), `src/ui/zielprompt.js` (`zielPrompt`, `BEISPIEL`), `src/ui/zielfeld.js` (Textfeld mit Dateiweg, auch von "Ziele einspielen" unter Sichern benutzt), `src/ui/kopieren.js`. Tests: `tests/onboarding.test.mjs`, `tests/onboarding.mjs`.
- **Erster Start:** Das Onboarding erscheint nur ohne Merker `onboardingFertig` in der Meta und ohne einen einzigen Eintrag. Sind Einträge da, wird der Merker beim Start nachgetragen (so erscheint es auch nach "Alles löschen" nicht). Das Einspielen einer Sicherung setzt den Merker. Der Merker liegt nur in der Meta, das Sicherungsformat bleibt 2. Die sieben Standard-Aktivitäten in `leererStand` sind unverändert, das Onboarding ersetzt die Liste erst beim Abschluss. Wer schon Einträge hat (Werkstatt-Knopf "Onboarding erneut zeigen"), behält seine alten Aktivitäten (nur ausgeblendet, über `wendeZieleAn`).
- **Ablauf:** Eine Schicht über der App (`#app` ist dahinter `inert`), Schritte als Liste: Begrüßung, Ziele, Fertig. Zurück, Weiter, "Später" (nicht im letzten Schritt), kein Fortschrittsbalken. Weiter ist im Schritt Ziele gesperrt, solange die Liste leer ist. Die Weltwahl (Paket 11) kommt als Eintrag vorne in `SCHRITTE`.
- **Später:** Leere Liste, Merker gesetzt. Karte und Eintragen zeigen den ruhigen Hinweis "Noch keine Ziele" mit Knopf "Ziele einrichten", der das Onboarding wieder öffnet. Hat jemand schon Einträge, ändert "Später" die Liste nicht.
- **Drei Wege:** Von Hand (Name, Symbol mit Vorschlag und `waehleSymbol`, Bereich, Wochenzahl, Hinzufügen, doppelte Namen werden abgewiesen), Text einfügen (`leseZiele`, unbekannte Symbolschlüssel werden gemeldet und durch einen Vorschlag ersetzt, ein kaputter Text ändert nichts), Prompt kopieren (Zwischenablage, sonst markiertes Feld). Die Liste oben gilt für alle Wege, ein Symbol ist dort antippbar, ein Ziel lässt sich entfernen.
- **Prompt:** Auf Deutsch. Die KI fragt eine Sache nach der anderen, drängt nicht, schlägt etwa 3 bis 8 Ziele vor, fragt freiwillig nach der Wochenzahl, trennt "nicht-vergessen", gibt am Ende genau einen Codeblock aus. Der Prompt nennt das Format, ein Beispiel und die Symbolschlüssel in Kurzform (Schlüssel und drei deutsche Stichwörter). Das Beispiel wird im Test von `leseZiele` gelesen.
- **`proWoche`:** Im Rückblick steht in der Summenspalte "2 von 3", wenn die Wochenzahl gesetzt ist und die Anzahl zwischen 1 und der Wochenzahl liegt. Bei 0 bleibt das Feld leer, bei mehr als der Wochenzahl steht "4×". Ruhige Textfarbe, nie rot. Ändern in der Liste "Aktivitäten und Symbole" über eine kleine Auswahl pro Zeile. Es wirkt nur auf die Anzeige.
- **Symbole in Eintragen:** 20 px, zwischen Haken und Name, Tippfläche weiter mindestens 54 px hoch. Gezeichnet wird mit `symbol(id, name, a.symbol)`, so gilt auch `keins`.
- **Testhaken:** `localStorage['lichtung-ohne-onboarding']='1'` unterdrückt das Onboarding beim Start. Nur für Tests gedacht, der Werkstatt-Knopf öffnet es trotzdem.

## Eintragen (entschieden in Paket 6)
- Code in `src/views/eintragen.js`, Test in `tests/eintragen.mjs`.
- Vorgewählt ist der logische Tag (Tagesgrenze 4 Uhr). Wechsel mit ‹ und › (nie in die Zukunft) und "Zu heute". Nach mehr als 10 Minuten Pause oder nach "Fertig" steht wieder heute da. Die Karte zeigt ebenfalls den logischen Tag (`logischesDatumText` in `src/ui/datum.js`).
- Jede Änderung wird sofort gespeichert, in fester Reihenfolge. Der Gedanke nach etwa 0,9 Sekunden Tippruhe, beim Verlassen des Feldes und beim Tageswechsel. Ein leerer Tag wird nicht angelegt. Es gibt keinen Speichern-Knopf.
- Stimmung: fünf Mondphasen als kleine SVGs im Code (keine Emojis), mit den Wörtern aus dem ersten Stimmungsbild: schwer (0), zäh (1), still (2), leicht (3), hell (4). Optional, nochmal antippen wählt ab.
- Aktivitäten und "Nicht vergessen" als Tippflächen in zwei Spalten. Eine ausgeblendete Aktivität bleibt sichtbar, wenn sie an dem Tag schon angehakt war.
- Rückmeldung beim Antippen: lila Schimmer und Halo über dem Feld, drei bis vier sanfte Lichtpunkte, die aufsteigen. Bewusst leise gehalten.
- "Fertig" ist nur der Weg zur Karte: ein durchscheinender lila Schleier steigt auf, bleibt beim Wechsel stehen und löst sich auf der Karte auf (insgesamt etwa 2 Sekunden). Kein Text. Bei reduzierter Bewegung nur der Sprung.
- Ein fester Satz ("Heute wird gebaut ...") wurde ausprobiert und wieder entfernt. Das Wachstum ist bis Paket 4 und 5 nur in der Werkstatt als Text zu sehen.

## Rückblick (entschieden in Paket 7)
- Code: Rechenkern `src/growth/rueckblick.js` (`wochenStart`, `woche`, `fruehesterWochenStart`, `logbuch`, `kurz`, reine Funktionen ohne DOM), Ansicht `src/views/rueckblick.js`, Symbole `src/ui/symbole.js`, Mondphasen gemeinsam mit Eintragen in `src/ui/mond.js`, Datumstexte in `src/ui/datum.js`. Tests: `tests/rueckblick.test.mjs` (Rechenkern), `tests/rueckblick.mjs` (Oberfläche), feste erfundene Daten in `tests/testdaten-rueckblick.mjs`.
- Woche von Montag bis Sonntag. Einträge liegen schon unter dem logischen Tag (Tagesgrenze 4 Uhr), der Rückblick liest nur. Um 3:59 gilt noch die alte Woche, ab 4:00 die neue. Titel "Diese Woche", "Letzte Woche", sonst "Woche vom 23. November". Wochenwechsel mit ‹ und ›, nie in die Zukunft, zurück nur bis zur Woche des ältesten Eintrags.
- **Raster statt zwei Modi** (aus dem Stimmungsbild übernommen, auf Wunsch aus der Sitzung): Spalten sind die sieben Tage, Zeilen die Aktivitäten mit Symbol und Name. Ein lila leuchtender Punkt heißt "an dem Tag getan", sonst ein blasser. Rechts die Summe ("2×", seit Paket 7c bei gesetztem `proWoche` "2 von 3"). Ganz oben pro Tag die Mondphase. Es gibt keine Balken, keine Serien, keine Ziele. Der erste Entwurf mit Umschalter Tage und Aktivität wurde verworfen.
- Zeilen im Raster: alle aktiven Aktivitäten, auch ohne Eintrag in der Woche (damit die Plätze gleich bleiben und eine leere Woche einfach blasse Punkte zeigt). Ausgeblendete Aktivitäten nur in Wochen, in denen sie vorkamen. Tage nach heute sind gedimmt und nicht antippbar.
- **Tagesfenster:** Ein Tag antippen (Kopf, Mond oder Punkt) klappt darunter sein Fenster auf, nochmal antippen schließt es. Es zeigt Stimmung, Aktivitäten und den Gedanken als Textfeld. Der Gedanke lässt sich ergänzen oder ändern, gespeichert wird sofort wie in Eintragen (nach etwa 0,9 Sekunden Tippruhe und beim Verlassen des Feldes). Ein Tag ohne Eintrag wird nur angelegt, wenn Text drinsteht. Aktivitäten ändern geht über "In Eintragen öffnen", es gibt keine zweite Eingabe. Der Tag wird per Merker in `src/ui/wunsch.js` übergeben, nicht über die Adresse, weil im Artefakt nur ein einfaches `#name` durchgeht.
- **Logbuch:** Alle Einträge mit Inhalt, neueste zuerst, 30 auf einmal, dann "Ältere zeigen". Datum mit Wochentag, Mondphase, Aktivitäten als kleine Symbole, Gedanke in Kurzform (etwa 90 Zeichen, am Wortende gekürzt). Antippen springt in die Woche des Tages und öffnet sein Fenster.
- **Symbole:** Gezeichnet wird nach dem Schlüssel `symbol` der Aktivität, sonst nach der `id`. Fehlt beides, steht der Anfangsbuchstabe in einem Ring. Seit Paket 7b kommen die Zeichnungen aus der Symbol-Bibliothek (siehe unten), die sieben Linienzeichnungen aus Paket 7 sind ersetzt. Symbole stehen im Rückblick (Raster, Tagesfenster, Logbuch, Liste im Fach), seit Paket 7c auch klein auf den Tippflächen in Eintragen.
- **Fach "Sichern":** eingeklapptes `details` ganz unten im Rückblick. Änderungen darin (Beispieldaten, Einspielen, Löschen) laden die Woche sofort neu. Das war in der ersten Fassung ein Fehler: die Woche blieb leer stehen, bis man die Ansicht wechselte.
- Glas-Optik wie bei Eintragen. Das Raster hat schmale Tagesspalten (etwa 28 px). Ob das Antippen auf dem iPhone angenehm ist, ist offen.

## Symbol-Bibliothek (entschieden in Paket 7b)
- **Sammlung:** Phosphor Icons 2.1.1 (MIT, npm-Paket `@phosphor-icons/core`), Gewicht "light". Nach einem Stilvergleich mit Lucide und Tabler (Artefakt "Symbolstile im Vergleich") fiel die Wahl auf Phosphor. Lizenztext in `src/ui/LICENSE-Phosphor-Icons.txt`, Quelle in `CREDITS.md`. Die sieben eigenen Zeichnungen aus Paket 7 sind ersetzt. Die Symbole sind gefüllte Umrisse auf einem 256er Raster (nicht Linien wie vorher), `fill: currentColor`. Darum sind sie bei 20 bis 30 px etwas feiner als die alten (Linienstärke etwa 1,1 px bei 24 px).
- **Dateien:** `src/ui/symbolliste.js` ist die handgepflegte Quelle (Schlüssel, Phosphor-Name, Kategorie, Stichwörter deutsch und englisch). `src/ui/bibliothek.js` wird daraus mit `node tools/baue-bibliothek.mjs <Ordner assets/light>` erzeugt, nicht von Hand ändern. Danach `VERSION` in `sw.js` erhöhen. 148 Symbole in 10 Kategorien (Bewegung, Musik und Kreatives, Haushalt, Essen und Trinken, Lernen und Lesen, Gesundheit und Ruhe, Natur und Tiere, Soziales, Arbeit und Geld, Unterwegs). Größe von `bibliothek.js`: etwa 75 KB (der Richtwert von 60 KB ist überschritten, weil Phosphor Umrisse statt Linien liefert), gezippt etwa 26 KB. Die Zahlen sind auf eine Nachkommastelle gerundet, die Formen unverändert.
- **Schlüssel** sind deutsch, nur `[a-z0-9-]` (ae, oe, ue, ss) und gelten für immer, denn sie stehen in Sicherungen und Zieldateien. Neue Symbole kommen hinten in die Liste, bestehende Schlüssel werden nie umbenannt. `ALIASE` lässt alte Schlüssel auf ein Symbol zeigen (`fruehstueck-vorbereiten` zeigt auf `fruehstueck`). Der reservierte Schlüssel `keins` heißt "bewusst kein Symbol" und zeigt den Anfangsbuchstaben, auch wenn die `id` ein Symbol hätte. Er ist kein Bibliothekssymbol.
- **Stichwörter:** Zu jedem Symbol deutsche und englische, selbst geschrieben. Das erste ist das Hauptwort. Englisch ist für eine spätere Übersetzung der App gedacht, die Oberfläche bleibt vorerst deutsch.
- **`schlageVor(name, sprache='de')`** (`src/ui/vorschlag.js`, reine Funktion) gibt bis zu drei Schlüssel zurück, sonst eine leere Liste. Es normalisiert (klein, ä zu ae, ß zu ss, zusätzlich eine Faltung ä zu a für "Läufe") und vergleicht in dieser Reihenfolge: ganzer Name, Mehrwort-Stichwort im Namen, Wort gleich Stichwort, gleicher Wortstamm (einfache Endungen weg), Wort ist Anfang eines Stichworts ("Lauf" zu laufen), Name beginnt mit Stichwort ("Gitarrenübung"). Hauptwörter zählen etwas mehr, die andere Sprache etwas weniger, allgemeine Wörter wie "lernen" etwas weniger ("Spanisch lernen" ergibt Sprachen vor Lernen). Schwelle 60. Bekannte Grenzen: Wortenden in Zusammensetzungen ("Fensterputzen") werden nicht erkannt, "Küche putzen" bringt als dritten Vorschlag Backen (Küche und Kuchen sehen ohne Umlaute gleich aus). Es wird nie alles treffen, dann bleibt die Auswahl von Hand oder der Anfangsbuchstabe. `suche(text, sprache)` ist die Suche im Auswahlfenster (Wortanfang und Enthaltenes zählen).
- **`waehleSymbol(name, aktuell, {sprache})`** (`src/ui/symbolwahl.js`) öffnet ein Glas-Fenster von unten: Vorschläge, Suchfeld, Kategorien als Raster mit großen Tippflächen, "Kein Symbol". Ergebnis: Schlüssel, `null` für "Kein Symbol", `undefined` für Schließen oder Escape (nichts ändern). Das Onboarding (7c) kann es unverändert benutzen. Ein Tipp auf ein Symbol setzt es sofort.
- **Wo man es benutzt:** (1) Liste "Aktivitäten und Symbole" im Fach unten im Rückblick (`src/ui/aktivitaetenliste.js`), ausgeblendete Aktivitäten stehen darunter und behalten ihr Symbol. (2) Beim Einspielen einer Zieldatei zeigt die zweite Rückfrage für jede neue Aktivität ohne Symbol den Vorschlag, antippen ändert ihn. Bei Aktivitäten ohne Vorschlag steht "Wählen". (3) Der Knopf "Symbolschlüssel kopieren" in der Liste gibt eine Zeile pro Symbol aus (Schlüssel, vier deutsche und drei englische Stichwörter), damit Claude beim Einsprechen der Ziele passende Schlüssel nennen kann. Wenn die Zwischenablage nicht erlaubt ist, steht der Text markiert in einem Feld.
- **Unbekannter Schlüssel in einer Zieldatei:** kein Absturz. Die Rückfrage nennt ihn ("Bei X kennt die App das Symbol Y nicht"), die Aktivität bekommt den Vorschlag oder den Anfangsbuchstaben, der unbekannte Schlüssel wird nicht gespeichert. Ein Schlüssel, den die App kennt, gilt und bleibt. Ein vorhandenes Symbol bleibt erhalten, wenn die Zieldatei keins nennt.
- Code und Tests: `src/ui/bibliothek.js`, `symbolliste.js`, `vorschlag.js`, `symbolwahl.js`, `aktivitaetenliste.js`, `symbole.js` (zeichnen, `symbolVon`, `KEIN_SYMBOL`), `tools/baue-bibliothek.mjs`, Logik-Test `tests/symbole.test.mjs`, Browser-Test `tests/symbole.mjs`.

## Tageszeit
- Keine Uhrzeit sichtbar. Das Licht folgt der Gerätezeit.
- Sonnenaufgang, Tag mit wandernden Schatten, Sonnenuntergang, Dämmerung, Nacht (Fenster leuchten, Sterne oder Mond, Glühwürmchen im Sommer).
- Sonnenstand aus Datum und Uhrzeit berechnet, mit einem festen Breitengrad als Einstellung. Kein GPS. Die Formel vor dem Einbau prüfen und die Quelle nennen.

## Jahreszeiten und Tageszeit (entschieden in Paket 9)
- Code: `src/canvas/sonne.js` (Sonnenstand, Mondphase, reine Funktionen), `src/canvas/tageszeit.js` (`jahreszeit`, `naturVon`, `schneemenge`, `lichtZustand`, reine Funktionen), `src/canvas/uhr.js` (Uhr für das Licht, Werkstatt kann sie stellen), `src/canvas/jahreszeitfarben.js` (Anstrich für Boden, Laub und Wald), Schatten und Feinheiten in `src/canvas/karte.js`, Mond in `src/sprites/himmel.js` (`himmelsZeichen(t, phase)`, `mondBild`), Werkstatt-Fach in `src/views/ort.js`. Tests: `tests/sonne.test.mjs`, `tests/jahreszeit.test.mjs`, `tests/jahreszeiten.mjs`.
- **Sonnenformel:** Rechnung des NOAA Solar Calculator nach Meeus ("Astronomical Algorithms"), übernommen aus dem Quellcode der Bibliothek astral 3.2 (Apache-2.0, `astral/sun.py`), weil die NOAA-Seite aus der Sitzung nicht erreichbar war. Mit Lichtbrechung am Horizont. Geprüft: Deklination an Tagundnachtgleichen und Sonnenwenden 2026 auf 0,02 Grad (Zeitpunkte aus dem Gedächtnis, nicht gegen eine Ephemeride geprüft), Mittagshöhe bei 51 Grad (62,4 und 15,6 Grad), Richtung am Mittag Süd, Tageslänge gegen die Formel für den Stundenwinkel. Die Gegenprobe mit Spencer (1971) weicht bis etwa 0,45 Grad ab (Grund nicht geklärt, Zweitmeinung offen).
- **Mondphase:** Elongation des Mondes mit den größten Störgliedern wie in astral 3.2 (`astral/moon.py`). Geprüft an vier Finsternissen (Neumond bei Sonnenfinsternis, Vollmond bei Mondfinsternis).
- **Ort:** Breitengrad fest 51 Grad Nord (`BREITENGRAD` in `sonne.js`), in der Werkstatt zum Ausprobieren änderbar. Länge: in der mitteleuropäischen Zeitzone 10 Grad Ost, sonst der Mittelmeridian der Zeitzone des Geräts. Kein GPS.
- **Tageszeit fließend:** Tönung, Lichter, Nebel und Feinheiten werden nach der Sonnenhöhe zwischen Stützstellen gemischt (-18, -9, -3, 2, 8, 20 Grad), Vormittag und Abend mit eigenen Farben. Das Zeichen im Datum zeigt Morgen, Tag, Abend oder Nacht (nachts den Mond in seiner echten Phase). Keine Uhrzeit sichtbar. Die Karte bekommt alle 20 Sekunden einen neuen Zustand. `zeichneLicht(c, sicht, tod, lichter, zeit)` ist gleich geblieben, `tod` ist jetzt ein Zustand (die vier alten Namen gehen weiter).
- **Schatten:** Jedes Ding und Tier wirft die Form seiner Grafik, am Fußpunkt geschert, weg von der Sonne. Länge aus der Sonnenhöhe (begrenzt), blass kurz nach Aufgang, nachts keine. Die Schatten werden mit Boden und Dingen nur neu zusammengesetzt, wenn sich die Sonne merklich bewegt, nicht in jedem Bild. Am Mittag liegen sie meist hinter den Dingen. Gefällt so.
- **Nacht:** Fenster und Laternen leuchten wie bisher. Sterne und Mond spiegeln sich im Wasser (die Karte ist Draufsicht, es gibt keinen Himmel). Bei Vollmond ist die Nacht etwas heller und silbriger. Glühwürmchen nur im Sommer und nur bei Dunkelheit. Tau als kleine Funken im Gras am Morgen.
- **Jahreszeit:** Folgt dem Kalender, meteorologische Grenzen (1. März, 1. Juni, 1. September, 1. Dezember) mit je zwei Wochen Übergang. Sie ist nur Anzeige: Weltkarte, Regelversion und Datenformat bleiben unberührt. Die Schneeberge bleiben eine Gebietsart.
- **Natur nach und nach (Wunsch aus der Sitzung):** Die Farben hängen nicht an den vier Jahreszeiten, sondern an langsamen Kurven nach dem Datum (`naturVon`). Jeder Fleck wechselt zu seiner eigenen Zeit, so färbt sich nichts auf einmal. Frühling: Austrieb von Mitte März bis Mitte Mai, Blüten ab Mitte März, am meisten Ende April, bis Anfang Juni vorbei. Spätsommer: Wiese ab Ende Juli etwas trockener. Herbst: Laub färbt sich ab Anfang September, am buntesten um den 20. Oktober, wird von Ende Oktober bis Anfang Dezember kahl (mehr und mehr Zweige). Fallende Blätter vor allem Ende Oktober bis Ende November. Winter: Wiese ruht (blass), Bäume kahl und heller.
- **Schnee wächst (Wunsch aus der Sitzung):** `schneemenge` ab dem 25. November von ersten Flecken bis fast alles weiß Ende Januar, am meisten bis Mitte Februar, getaut bis etwa 10. März. Mehr Schnee auf Dächern und Kronen, je mehr liegt. Wege bleiben frei. An manchen Wintertagen schneit es (fester Zufall nach Datum, nicht durchgehend).
- **Unerforschter Wald folgt der Jahreszeit (Wunsch aus der Sitzung):** Der Wald unter dem Nebel bekommt denselben Anstrich wie das Laub (Herbstfarben etwas schwächer, weil dort auch Nadelbäume stehen). Schnee liegt in Klumpen auf der beleuchteten Seite der Kronen und nimmt mit der Schneemenge zu, ebenso am Waldsaum der offenen Gebiete. Der Nebel wird im Winter etwas weißer.
- **Anstrich statt neuer Grafiken:** Nur grüne Pixel (Wiese, Laub) und Acker werden verändert, Wasser, Holz, Dächer und Wege bleiben. Er läuft einmal, wenn sich die Natur merklich ändert (etwa alle paar Tage), nicht in jedem Bild. Der Musterbogen bleibt ohne Jahreszeit.
- **Werkstatt:** Fach "Zeit und Jahreszeit" auf der Karte: Datum, Uhrzeit, Knöpfe Winter, Frühling, Sommer, Herbst (jeweils der 15.), Zeitraffer (ein Tag in einer Minute), Gerätezeit, Breitengrad. Die Uhr gilt nur für das Licht, das Datum oben und die Einträge bleiben bei der Gerätezeit.
- **Bildrate:** Im Test bei 4-fach gedrosselter CPU 26 bis 27 Bilder pro Sekunde, auch bei Schneefall, Herbstnacht und Sommernacht. Auf dem iPhone noch nicht gemessen.

## Feinschliff nach der ersten Benutzung (Paket 10b)
- **Kopfzeile Ort:** Die Pille mit Tageszeit-Zeichen und Datum steht mittig. Das Zeichen (`src/sprites/himmel.js`, 16 x 16, skaliert) hat eine dunkle Kontur: Morgen halbe Sonne mit Pfeil nach oben, Abend orange Sonne mit Pfeil nach unten, Tag Vollsonne mit dicken Strahlen, Nacht Mond in echter Phase mit zwei Sternen.
- **Versionsprüfung:** `src/ui/aktualisieren.js`. Der Service Worker (`sw.js`) antwortet auf die Nachricht `'version'` mit seiner `VERSION`. Der Knopf "Auf neue Version prüfen" im Fach "Sichern" ruft `registration.update()` auf und sagt "aktuell", "Neue Version geladen, öffne die App einmal neu" oder "keine Verbindung". Der Fall "neue Version gefunden" ist nur im Code geprüft, nicht im Test.
- **Eintragen-Knopf** auf der Karte: durchsichtiger (Deckkraft des lila Verlaufs etwa halbiert).
- **Fächer im Rückblick:** "Ziele" (Liste "Aktivitäten und Symbole", Plus-Knopf, "Ziele einspielen") und "Sichern" (Sicherung, Version) sind getrennt (`.fach-ziele`, `.fach-sichern`). `erstelleSichern({modus})` kennt `'sichern'` und `'ziele'`. Eine Zeile pro Ziel: Name mit Symbol links (antippen ändert das Symbol), rechts die Auswahl "Ohne Ziel" bis "7× pro Woche".
- **Ziele später hinzufügen:** Das Plus im Ziele-Fach öffnet ein Fenster mit denselben drei Wegen wie das Onboarding (`src/ui/zieleingabe.js`, geteilt, `src/ui/zielfenster.js`). Jedes Ziel wird sofort gespeichert (nacheinander, sonst geht eins verloren). `fuegeZielHinzu` in `src/data/ziele.js` ergänzt, ohne etwas auszublenden, und holt einen ausgeblendeten Namen zurück.
- **Namen höchstens zwei Zeilen** (`src/ui/passeein.js`): Klasse `passe`, Wörter werden nie mitten im Wort umgebrochen, die Schrift schrumpft in 0,5-px-Schritten bis 10 px, sonst Kürzung mit "…" nach zwei Zeilen. Gilt in Eintragen, Wochenraster, Zielliste und beim Tagesvorschlag.
- **Kürzen-Hilfe** (`src/ui/kuerzen.js`): Ab 28 Zeichen erscheint im Namensfeld "Kürzer passt besser in die Fläche" mit dem Knopf "Kürzen". Regel: am ersten Trennwort ("und", "danach", "dann", "oder", "sowie"), Komma, Semikolon, Doppelpunkt, Bindestrich mit Leerzeichen, Schrägstrich oder Plus abschneiden, sonst am Wortende kappen. Keine KI. Der Prompt für die KI nennt "höchstens 25 Zeichen" und bekam einen Schritt für "Nicht vergessen" und eine Rückfrage vor dem JSON.
- **Tagesvorschlag mit "Ja":** Neben "Heute nicht" steht ein voller Knopf "Ja" (wechselt nach Datum: Ja, Jo, Mach ich, `jaWort`). Er führt nach Eintragen, die Aktivität leuchtet dort (`.chip.vor`, lila getönt, atmet), ist aber nicht abgehakt. Weitergabe über `merkeAktivitaet` in `src/ui/wunsch.js`. Neue Fragen: "Magst du heute {name}?", "Willst du heute noch {name}?", "Hättest du heute Lust auf {name}?".
- **Rückschau statt Logbuch** (`src/growth/rueckschau.js`, Ansicht in `src/views/rueckblick.js`, Tests `tests/rueckschau.test.mjs`): Karte "Vor einem Monat" (derselbe Tag vor 1, 3, 6 oder 12 Monaten, nur mit Gedanke), vier Gedankenblasen aus den letzten 35 Tagen (fester Zufall nach Tag, "Neu mischen"), Monatsmosaik (Mondphase der Stimmung pro Tag, lila Punkt bei Gedanke, Ring für heute, ‹ und › nur bis zum ältesten Eintrag), Suche in Gedanken und Aktivitätsnamen (ab zwei Zeichen, acht Treffer). Antippen öffnet den Tag im Wochenraster.
- **Artefakt:** Die Werkstatt gibt es nur im Arbeitsstand-Artefakt (`data-werkstatt`), siehe Arbeitsmodus.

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
- Ein Stand besteht aus `aktivitaeten` (id, name, bereich `aktivitaet` oder `nicht-vergessen`, aktiv, optional `proWoche`, seit Paket 7 optional `symbol`), `eintraege` (Schlüssel `JJJJ-MM-TT` im lokalen Kalender, Stimmung 0 bis 4 oder leer, Liste `erledigt` mit ids, Gedanke, Zeitpunkt der Änderung) und `wachstum` (seit Paket 3 nur `{regelVersion}`, neue Welten seit Paket 4 mit Regel 2, die Welt selbst wird berechnet).
- Aktivitäten werden nie gelöscht, nur ausgeblendet. Alte Einträge bleiben so lesbar.
- Das Feld `symbol` (Paket 7) ist freiwillig, ein Schlüssel aus `[a-z0-9-]`, höchstens 40 Zeichen (Bibliothek und reservierter Schlüssel `keins` siehe Symbol-Bibliothek). Es ändert das Sicherungsformat nicht (`formatVersion` bleibt 2): Sicherungen ohne das Feld gelten unverändert.
- Sicherung: JSON-Datei mit `app`, `art: sicherung`, `formatVersion` (seit Paket 3: 2) und `exportiertAm`. Sicherungen der Version 1 werden beim Einspielen umgestellt (wachstum bekommt Regel 1). Ändert ein Paket das Format, wird `FORMAT_VERSION` in `src/data/modell.js` erhöht und in `src/data/format.js` ein Umstellschritt ergänzt.
- Sicherung erstellen läuft auf dem iPhone über das Teilen-Menü ("In Dateien sichern", AirDrop, Mail), sonst als Download. Auf dem iPhone getestet am 2026-12-08: Teilen-Menü kommt, Einspielen klappt.
- Zieldatei: JSON mit `art: ziele`. Ich spreche bei Claude ein, was ich will, Claude gibt den Textblock aus, ich füge ihn in der App unter "Ziele einspielen" ein (oder wähle eine Datei). Beispiel:
  `{"app":"lichtung","art":"ziele","formatVersion":1,"aktivitaeten":[{"name":"Gitarre"},{"name":"Yoga","proWoche":3},{"name":"Frühstück vorbereiten","bereich":"nicht-vergessen"}]}`
  Die Reihenfolge der Liste ist die Reihenfolge in der App. `proWoche` wird gespeichert und seit Paket 7c im Rückblick ruhig als "2 von 3" angezeigt, sonst nirgends benutzt. Seit Paket 7 darf ein Eintrag auch `"symbol":"schluessel"` tragen (siehe Rückblick). Beim erneuten Einspielen bleibt ein vorhandenes Symbol erhalten, wenn die Zieldatei keins nennt.
- Bereich "Sichern" sitzt seit Paket 7 als eingeklapptes Fach ganz unten im Rückblick. Die Kopfzeile zeigt den ruhigen Hinweis "Zuletzt gesichert vor 5 Tagen", aufgeklappt erscheinen die Knöpfe und in der Werkstatt die Testknöpfe.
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
3. Rückblick: Wochenraster mit leuchtenden Punkten, aufklappbarer Tag mit Gedanke und Nachtrag, Logbuch, Fach "Sichern" (entschieden in Paket 7, siehe Abschnitt Rückblick).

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

## Tagesvorschlag (entschieden in Paket 8)
Den ganzen Tag sichtbar. Genau einer: die Aktivität, die am längsten her ist und heute noch nicht eingetragen wurde. "Heute nicht" blendet ihn bis morgen aus. Freundlich formuliert, kein Vorwurf.
- Code: Regel in `src/growth/vorschlag.js` (`tagesvorschlag(stand, tag, meta)`, `merkerFuerHeuteNicht`, `vorschlagSatz`, `SAETZE`, reine Funktionen ohne DOM), Anzeige in `src/views/ort.js` (`.vorschlag` über dem Knopf "Eintragen", Stil in `styles/app.css`). Tests: `tests/vorschlag.test.mjs` (15 Logik-Tests), `tests/vorschlag.mjs` (Oberfläche). Nicht verwechseln mit `src/ui/vorschlag.js` (Symbolvorschlag aus 7b).
- **Regel:** Es zählen nur aktive Aktivitäten im Bereich `aktivitaet` ("Nicht vergessen" nicht). Vorgeschlagen wird die mit dem ältesten letzten Eintrag, die am gewählten logischen Tag noch nicht angehakt ist. Aktivitäten ohne je einen Eintrag kommen erst nach denen mit Eintrag, bei gleichem Abstand gilt die Listenreihenfolge. Solange noch kein einziger Haken eingetragen ist, wird nichts vorgeschlagen (kein Drängen am ersten Tag). Sind alle Aktivitäten heute getan, steht nichts da.
- **`proWoche` beeinflusst den Vorschlag nicht** (Entscheidung mit dem Nutzer).
- **"Heute nicht":** Merker `vorschlagAusBis` in der Meta (nächster logischer Tag, `ladeMeta`/`setzeMeta`). Vorher bleibt es still, und es rückt kein zweiter Kandidat nach. Er ändert das Sicherungsformat nicht (bleibt 2). Tagesgrenze 4 Uhr gilt: Um 3:59 ist es noch derselbe Tag, ab 4:00 kommt der Vorschlag wieder.
- **Anzeige:** Glas-Fläche (56 px hoch) über dem Knopf "Eintragen", Symbol der Aktivität, eine kurze Frage, "Heute nicht" als leiser Knopf (44 px). Keine Zahl, kein "seit 9 Tagen nicht". Ohne Ziele steht dort nur der Hinweis aus 7c.
- **Sätze:** Immer Fragen, kurz, ohne Bedingung und ohne Vorwurf ("wenn dir danach ist" wollte der Nutzer ausdrücklich nicht). Acht Varianten, Wahl per festem Zufall nach Datum (`zahlAus`), bleibt den ganzen Tag gleich: "Heute {name}?", "Wie wäre es mit {name}?", "Lust auf {name}?", "Zeit für {name}?", "Passt heute {name}?", "Und heute {name}?", "Wäre {name} heute etwas?", "Heute mal {name}?". Der Name wird nie gebeugt, steht so, wie er in der Liste steht.

## Arbeitsmodus (seit Paket 10, entschieden 2026-12-08)
- **Planungsmodus, fortlaufend.** Nach Veröffentlichung läuft die Arbeit als Trial and Error: Der Nutzer benutzt die App und nennt Wünsche, Ideen und Fehler, jederzeit und gemischt. Claude entscheidet bei jedem Punkt selbst: (1) passt es in das laufende Paket oder ist es ein Kleinkram, dann direkt bauen und es sagen, (2) gehört es zu einem späteren Paket, dann dort in `PLAN.md` notieren (Abschnitt "Wünsche nach der ersten Benutzung" oder beim Paket) und kurz beantworten, (3) ist es eine größere Änderung, dann daraus ein eigenes Paket machen, den Bauplan (Pakettabelle, Reihenfolge) anpassen und einen Vorschlag mit höchstens drei Rückfragen machen.
- **Erst Artefakt, dann `main`.** Jeder Stand kommt zuerst ins Arbeitsstand-Artefakt, der Nutzer probiert es dort. Nach `main` (und damit auf GitHub Pages) geht er erst, wenn der Nutzer es ausdrücklich freigibt. Die Werkstatt (Beispieldaten, Uhr, Testknöpfe) gibt es nur im Artefakt, über `data-werkstatt` am `<html>` der Artefakt-Fassung der `index.html`. Im Repository und auf Pages steht das Attribut nicht.
- **Hinweis zur Artefakt-Veröffentlichung:** Es wird aus Dateien veröffentlicht (`publish_files`, Slug siehe unten), nur geänderte Dateien, dazu `sw.js`. Die Artefakt-`index.html` ist die Repository-`index.html` plus `data-werkstatt` und das `claude:search`-Meta.
- Zweitmeinungen anderer KIs sind Hilfe, keine Pflicht. Was nicht belegt ist, bleibt als offen notiert.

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
- Tests: `node --test tests/daten.test.mjs tests/wachstum.test.mjs tests/rueckblick.test.mjs tests/symbole.test.mjs`, `node tests/browser.mjs`, `node tests/eintragen.mjs`, `node tests/karte.mjs`, seit Paket 5 `node tests/grafiken.mjs`, seit Paket 7 `node tests/rueckblick.mjs` und seit Paket 7b `node tests/symbole.mjs` (Chromium über Playwright), dazu `tests/symbole.test.mjs` bei den Logik-Tests, seit Paket 7c `node tests/onboarding.mjs` und `tests/onboarding.test.mjs`, seit Paket 8 `node tests/vorschlag.mjs` und `tests/vorschlag.test.mjs`, seit Paket 9 `node tests/jahreszeiten.mjs` (feste Uhr, Zeitzone Berlin) und `tests/sonne.test.mjs`, `tests/jahreszeit.test.mjs`. Am einfachsten alle Logik-Tests mit `node --test tests/*.test.mjs`. Alle Browser-Tests setzen mit `addInitScript` den Merker `localStorage['lichtung-ohne-onboarding']='1'`, sonst läge das Onboarding über der leeren App (nur `tests/onboarding.mjs` lässt es weg). Playwright ist global installiert, die Browser-Tests brauchen `NODE_PATH=$(npm root -g)`. `tests/eintragen.mjs` stellt die Uhr auf 0:30 (Tagesgrenze). Neue Pakete ergänzen eigene Tests in `tests/`.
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
| 7 | Rückblick | Wochenraster mit leuchtenden Punkten, aufklappbarer Tag mit Gedanke und Nachtrag, Logbuch mit Symbolen, Bereich Sichern umziehen, Feld `symbol` im Datenmodell | Sonnet 5.5 | Zahlen mit Testdaten stimmen |
| 7b | Symbol-Bibliothek | Mitgelieferte Symbolsammlung mit geprüfter Lizenz, deutsche Stichwörter, automatischer Vorschlag, Auswahlfenster, Symbol je Aktivität ändern | Sonnet 5.5, bei Haken Opus 5.5 | Vorschläge und Auswahl getestet sind, das Symbol Sicherung und Zieldatei übersteht |
| 7c | Onboarding: Ziele | Erster Start führt durch die Einrichtung: Ziele von Hand eintippen oder einfügen, Prompt-Generator für das Aushandeln mit einer KI, Symbole zuordnen, optional `proWoche` mit ruhiger Anzeige im Rückblick, Symbole klein auf den Tippflächen in Eintragen | Sonnet 5.5 | ein neuer Nutzer ohne Hilfe seine Ziele und Symbole einrichten kann, und ich das Onboarding nicht sehe |
| 8 | Tagesvorschlag | Regel und Formulierungen | Sonnet 5.5, Texte Haiku 5.5 | Regel mit Tests abgedeckt ist |
| 9 | Jahreszeiten und Tageszeit | Farbwechsel, fallende Blätter, Schnee, Sonnenstand, Schatten, Dämmerung, Nacht | Opus 5.5 | alle 4 Jahreszeiten und alle Tageszeiten testbar sind |
| 10 | Veröffentlichen | GitHub Pages, Test auf dem iPhone, Kurzanleitung | Sonnet 5.5 | ich sie eine Woche benutzt habe |
| 11 | Welten (nach Version 1) | Weltwahl im Onboarding, Fantasy-Welt mit Elfen, Einhörnern, Drachen, Burgen und allem Fantastischen, eigener Katalog und eigene Grafiken pro Welt, Feld `welt` im Stand. Später weitere Welten. In zwei Schüben: 11a Gerüst (Welt im Datenmodell, Katalog pro Welt, Weltwahl), 11b Fantasy-Grafiken | 11a Opus 5.5, 11b Opus 5.5 | ich beim ersten Start eine Welt wählen kann und die Fantasy-Welt wächst wie die Standardwelt |

Reihenfolge: 0, 1, 2, 3, 6, 4, 5, 7, 7b, 7c, 8, 9, 10, 11. Das Onboarding ist in zwei Teile geteilt (siehe Onboarding und Welten): Der Teil Ziele (7c) kommt jetzt, weil er `proWoche` und eigene Aktivitäten liefert, die der Tagesvorschlag (8) braucht, und weil die Bausteine aus 7b noch frisch sind. Die Welten (11) kommen nach Version 1 und einer Woche Benutzung, denn eine zweite Welt ist von der Größe wie Paket 5.

## Wünsche nach der ersten Benutzung (laufend, Stand 2026-12-08)
Erledigt in Paket 10b (siehe Abschnitt "Feinschliff nach der ersten Benutzung (Paket 10b)"): Datum mittig, klarere Tageszeit-Zeichen, Knopf "Auf neue Version prüfen", Eintragen-Knopf durchsichtiger, Ziele und Sichern getrennt, Ziele in einer Zeile, Namen höchstens zwei Zeilen, Plus im Ziele-Fach, Tagesvorschlag mit "Ja", Kürzen-Hilfe, Rückschau statt Logbuch.

Noch offen:
- **Paket 10c, Platzierung (braucht Regel 3):** Tiere stehen nicht neben Brücken und Wegen, sie passen zu ihrem Platz. Wege führen nie über Felder, nur über Grasflächen und an Feldern vorbei. Es gibt noch keinen Bestand (der Nutzer hat nichts Echtes in der Landschaft), also kann Regel 3 die Welt ohne Rücksicht umordnen. Beispielfehler aus der Benutzung: Reh direkt neben der Brücke, Weg über einem Feld. Vor dem Bau prüfen, was die Plätze setzt (`src/growth/welt.js`, `weltkarte.js`, `lage` und `weg.js`).
- **Paket 12, Lebendige Karte:** Tiere bewegen sich im Gebiet (nur Darstellung, keine Datenänderung). Antippen: Sprechblase mit Geräusch ("Muh"), Pflanzen erzählen Witze, Truhen und Flaschenpost enthalten Rätsel oder Fundstücke. Die festen Entscheidungen "keine Schrift in der Landschaft" und "Rätsel nicht in Version 1" sind für Antippen und Fundstücke aufgehoben (Nutzer, 2026-12-08). Fundstücke aus den eigenen Einträgen ("Damals schriebst du ...", "An diesem Tag hast du Yoga gemacht") bleiben auf dem Gerät und passen zur Rückschau ("Vor einem Monat"). Witze und Rätsel sind feste Texte im Code, von Claude geschrieben (ein paar Dutzend am Anfang). Der Nutzer will einen tieferen Nutzen über das Wachsen hinaus: "Was macht man dann damit?"
- **Paket 11, Welten, geschärft:** Das Gerüst (Symbole, Eintragen, Rückblick, Ablauf) bleibt für alle Welten gleich. Eine Welt ist ein Thema darüber: eigene Stimmungsmarker, Gebietsarten, Bauwerke, Tiere, Pflanzen, Überraschungen und eigene Farbgebung für Knöpfe und Pillen.
- **Stimmungs-Set zum Zusammenstellen (Wunsch 2026-12-08, gehört zu Paket 11):** Jede Welt bringt ein Standard-Set aus Stimmungssymbolen und Beschreibungen mit (Standardwelt: die fünf Mondphasen mit schwer, zäh, still, leicht, hell). Der Nutzer kann das Set im Onboarding und später in den Einstellungen nach Mix-and-Match ändern: Symbole und Beschreibungen getrennt wählbar, auch Symbole einer Welt mit Wörtern einer anderen. Hintergrund: Die Mondsymbole gefallen ihm, die Wörter passen für ihn, aber vermutlich nicht für alle. Offen vor dem Bau: Wo wird die Wahl gespeichert (Meta, nicht in den Einträgen, die Stufe 0 bis 4 bleibt gleich, damit alte Einträge gültig bleiben)? Eigene Wörter frei eintippbar oder nur aus Vorschlägen? Eine Einstellungsansicht gibt es noch nicht (Ort für Sichern und Ziele ist der Rückblick). Die Stimmung ändert die Landschaft weiterhin nicht.
- **Onboarding-Text:** Der Nutzer findet ihn langweilig. Er soll schöner formatiert und persönlicher werden (Du-Form, Wärme, ein Bild statt Erklärung, vielleicht größere Überschriften, Zwischentexte, eine kleine Illustration). Wartet auf Wünsche des Nutzers, ein Satz in seinen Worten hilft.
- **Tagesvorschlag, Sätze:** Der Nutzer wollte über die Fragesätze nochmal sprechen. Die neuen Varianten gefallen ihm besser, weitere Ideen sind willkommen.
- **Symbole pro Tag im Rückschau:** Das alte Logbuch zeigte pro Tag die Symbole der Aktivitäten, die Rückschau nicht (nur Stimmung, Gedanke). Falls es fehlt: Tagesfenster und Raster zeigen sie.
- **Werkstatt:** Für Benutzer entfernt. Nur noch ein Testhaken in `src/data/testhaken.js`.

## Offene Fragen
- Name der App.
- Sonnenformel (Paket 9): Zweitmeinung offen. Stimmen die Zeitpunkte der Tagundnachtgleichen und Sonnenwenden 2026, die im Test stehen? Warum weicht Spencer bis 0,45 Grad ab? Die Frage zum Kopieren steht in der Übergabe von Paket 10.
- Paket 9 auf dem iPhone: Bildrate mit Schatten, Schnee und Blättern messen (Werkstatt zeigt sie). Wenn es ruckelt, zuerst Schneefall und fallende Blätter zurücknehmen.
- Den Standardbranch des Repositorys in den GitHub-Einstellungen auf `main` stellen? Er steht noch auf `claude/lichtung-bauplan-repo-rcvc27`. Nicht dringend.
- Werkstatt-Knöpfe: entschieden in Paket 10, für Benutzer entfernt (kein `?werkstatt`, kein `data-werkstatt` mehr). Übrig ist nur ein Testhaken in `src/data/testhaken.js`: Die Werkstatt erscheint, wenn ein Test den Merker `lichtung-werkstatt` setzt und `?werkstatt` in der Adresse steht. Das Arbeitsstand-Artefakt zeigt sie damit nicht mehr.
- Läuft das Glas auch auf älteren iPhones flüssig? Auf dem eigenen iPhone läuft die Karte mit Glas flüssig (Paket 4). Auf älteren Geräten nicht geprüft.
- Die Angaben zu Touch und Seitenzoom auf dem iPhone (`touch-action`, `gesturestart`) konnte ich in Paket 4 nicht in der Doku von WebKit nachlesen, die Seite war nicht erreichbar. Auf dem iPhone funktioniert es. Beim nächsten iOS-Update kurz prüfen.
- Welche weiteren Landschaftsarten (z. B. Vulkan) und wann? Braucht eine neue Regelversion.
- Soll der Knopf "Fertig" auch Glas werden? Er ist bewusst voll lila.
- Antippen von Tieren, Bauwerken und Dingen (Wunsch aus Paket 5): Wann und in welchem Paket? Vorschlag: ein eigenes Paket nach Paket 9, und vorher klären, ob Geräusche als Bild statt als Text erscheinen, ob die Infotafel eine Glasfläche über der Karte wird und ob Rätsel doch in Version 1 sollen. Bewegungen beim Antippen wären der einfachste Anfang.
- Paket 5: Die Bildrate mit dem neuen Nebel und den Grafiken ist auf dem iPhone noch nicht gemessen (im Test bei 4-fach gedrosselter CPU etwa 27 bis 28 Bilder pro Sekunde).
- Paket 7: Sind die schmalen Tagesspalten im Raster (28 x 40 px, gemessen im Test bei 390 px Breite) auf dem iPhone gut antippbar? Unter den 44 px, die Apple empfiehlt, in der Breite. Falls nicht: Namen kürzen oder nur das Symbol zeigen, dann werden die Spalten breiter. Die Tagesköpfe und Punkte teilen sich eine Spalte, ein Tipp irgendwo darin öffnet den Tag.
- Symbole: Die Stichwortliste (148 Symbole, deutsch und englisch) ist von mir geschrieben und nicht von einer zweiten Person gegengelesen. Eine Zweitmeinung einer anderen KI (fehlende Aktivitäten, bessere Stichwörter) wäre sinnvoll. Neue Symbole kommen hinten in `symbolliste.js`, dann `tools/baue-bibliothek.mjs`.
- Prompt für die eigene KI (7c): Ob er mit ChatGPT, Gemini und anderen so funktioniert, dass das Ergebnis ohne Nacharbeit eingespielt wird, ist nur im Test mit dem Beispiel geprüft, nicht mit einer echten KI. Zweitmeinung und ein Probelauf stehen aus. Die Symbolliste im Prompt ist die Kurzform (Schlüssel und drei Stichwörter, etwa 6 KB).
- Onboarding (7c) auf dem iPhone: Optik nur in Chromium am Desktop gesehen. Im Arbeitsstand-Artefakt erscheint das Onboarding beim ersten Öffnen, weil dort kein Eintrag und kein Merker da ist (wer es nicht braucht, tippt "Später"). Die Tagesspalten im Raster blieben bei 28 px, dafür ist die Namensspalte auf 96 px und die Summenspalte auf 42 px geändert (wegen "2 von 3"). Ob "Frühstück vorbereiten" in 96 px gut lesbar bleibt, ist am Handy zu prüfen.
- Paket 8 auf dem iPhone: Ist die Fläche (56 px) und der Knopf "Heute nicht" (44 px) gut zu treffen? Klingen die Fragen bei den eigenen Zielen gut (z. B. "Heute Lesen?" mit großem L)? Wirkt der Vorschlag über dem Knopf ruhig und verdeckt die Landschaft nicht zu stark?
- Welten (11): Wechsel der Welt später möglich oder nur beim ersten Start? Vorschlag: nur beim ersten Start, ein Wechsel wäre ein Neuanfang mit eigener Sicherung. Was gehört in die Fantasy-Welt (Landschaftsarten, Bauwerke, Tiere, Pflanzen, Überraschungen), und gibt es Landschaftsarten, die nur dort vorkommen (Wolkeninsel, Zauberwald, Vulkan mit Drache)? Braucht eine eigene Regelversion und einen eigenen Katalog.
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
| 7 | fertig (2026-12-08) | Wochenraster mit leuchtenden Punkten, Tagesfenster mit änderbarem Gedanken, Logbuch, sieben gezeichnete Symbole, Sichern als Fach, Feld `symbol`. 40 Logik-Tests, davon 11 für den Rückblick, dazu `tests/browser.mjs`, `eintragen.mjs`, `karte.mjs`, `grafiken.mjs` und neu `rueckblick.mjs` grün. Der erste Entwurf (Umschalter, große Tagesliste) gefiel nicht und wurde durch das Raster ersetzt, dabei wurde ein Aktualisierungsfehler beim Laden von Beispieldaten behoben. Optik nur in Chromium am Desktop gesehen. Das Raster auf dem iPhone ist noch nicht geprüft. |
| 7b | fertig (2026-12-08) | Phosphor Icons (MIT) als Bibliothek, 148 Symbole in 10 Kategorien mit deutschen und englischen Stichwörtern, `schlageVor`, Auswahlfenster `waehleSymbol`, Liste "Aktivitäten und Symbole", Vorschlag beim Einspielen einer Zieldatei, Knopf "Symbolschlüssel kopieren", reservierter Schlüssel `keins`. 51 Logik-Tests (11 neu), Browser-Tests `browser`, `eintragen`, `karte`, `grafiken`, `rueckblick` und neu `symbole` (31 Prüfungen) grün, `pruefe-cache` ok. Optik nur in Chromium am Desktop gesehen, auf dem iPhone noch nicht. `bibliothek.js` hat etwa 75 KB (Richtwert 60 KB überschritten). Seit dem Abschluss in `main` übernommen. Symbole auf den Tippflächen in Eintragen sind entschieden, kommen in 7c. |
| 7c | fertig (2026-12-08) | Onboarding als Schicht über der App mit Schrittliste (Begrüßung, Ziele, Fertig), drei Wege für Ziele (von Hand mit Symbolvorschlag und Wochenzahl, Text einfügen, Prompt kopieren), "Später" lässt die Liste leer mit ruhigem Hinweis auf Karte und Eintragen. Erkennung über Merker `onboardingFertig` in der Meta und fehlende Einträge. Symbole klein in Eintragen, "2 von 3" im Rückblick, Wochenzahl in der Liste änderbar. 62 Logik-Tests (11 neu) und alle Browser-Tests grün, neu `tests/onboarding.mjs` (52 Prüfungen), `pruefe-cache` ok. Optik nur in Chromium am Desktop gesehen. |
| 8 | fertig (2026-12-08) | Regel als reine Funktion, "Heute nicht" per Merker in der Meta, acht kurze Fragen nach festem Zufall, Glas-Fläche auf der Karte über dem Knopf. 15 neue Logik-Tests (insgesamt 77) und neu `tests/vorschlag.mjs` (19 Prüfungen), alle Browser-Tests grün, `pruefe-cache` ok. Optik nur in Chromium am Desktop gesehen. |
| 9 | fertig (2026-12-08) | Sonnenstand nach NOAA/Meeus für 51 Grad Nord, fließende Tageszeit, wandernde Schatten, Nacht mit Mond und Sternen im Wasser, Jahreszeiten nach Kalender mit Übergängen, Natur und Schnee nach und nach, fallende Blätter, Schneefall, Werkstatt-Fach mit Datum, Uhrzeit und Zeitraffer. 90 Logik-Tests (13 neu) und alle Browser-Tests grün, neu `tests/jahreszeiten.mjs`, `pruefe-cache` ok. Bei 4-fach gedrosselter CPU 26 bis 27 Bilder pro Sekunde. Im Arbeitsstand-Artefakt angesehen und gut befunden, Bildrate auf dem iPhone noch nicht gemessen. Ein Wettlauf in `tests/vorschlag.mjs` (Neuladen vor dem Speichern) behoben. |

| 10 | begonnen (2026-12-08) | `ANLEITUNG.md` geschrieben, Cache-Prüfung (67 Dateien) und alle Tests grün (90 Logik-Tests, 9 Browser-Tests). Update-Weg geprüft im Code: `skipWaiting` und `clients.claim`, neuer Stand beim nächsten Start, Daten liegen in IndexedDB und bleiben. Pages aus der Sitzung nicht erreichbar (Proxy), Prüfung am iPhone steht aus. |
| 10b | fertig, in `main` (2026-12-08) | Feinschliff nach der ersten Benutzung, siehe Abschnitt "Feinschliff nach der ersten Benutzung (Paket 10b)". 101 Logik-Tests und alle Browser-Tests grün, neu `tests/feinschliff.mjs` und `tests/rueckschau.test.mjs`. Im Artefakt vom Nutzer angesehen und gut befunden (Rückschau, Kürzen, Fragen, Hervorheben). Auf dem iPhone Home-App noch nicht geprüft. |

GitHub: Push funktioniert seit 2026-12-08. Das Repository ist öffentlich, also keine persönlichen Daten hinein. Pages veröffentlicht seit 2026-12-08 von `main` (`https://smt-esz.github.io/Lichtung/`).

## Dateistruktur (seit Paket 1)
`index.html`, `manifest.webmanifest`, `sw.js` (Versionsnummer `VERSION` bei jeder Dateiänderung erhöhen, Liste `DATEIEN` pflegen, Prüfung mit `node tools/pruefe-cache.mjs`), `styles/`, `fonts/`, `icons/`, `src/` mit `main.js`, `views/` (ort, eintragen, rueckblick, seit Paket 5 musterbogen), `canvas/` (seit Paket 4: Karte, Lage, Kamera, Boden, Gesten, Licht, dazu Rauschen und Tageszeit, seit Paket 9 Sonne, Uhr, Jahreszeitfarben), `sprites/` (seit Paket 4: Platzhalter, Weg, Himmel, seit Paket 5: Pinsel, Farben, Bauwerke, Bauwerke2, Pflanzen, Tiere, Überraschungen, Arbeit, Zeichner), `ui/` (datum, sichern, seit Paket 7 mond, symbole, wunsch, seit Paket 7b bibliothek, symbolliste, vorschlag, symbolwahl, aktivitaetenliste, seit Paket 7c zielprompt, zielfeld, kopieren), `views/` zusätzlich seit Paket 7c `onboarding`, `data/` (Modell, Speicher, Sicherung, Zieldatei, Teilen, Beispieldaten, seit Paket 7c Erststart), `growth/` (Zufall, Tagesgrenze, Katalog, Welt, seit Paket 4 Weltkarte, seit Paket 7 Rückblick, seit Paket 8 Vorschlag). `tools/` (`pruefe-cache.mjs`, seit Paket 7b `baue-bibliothek.mjs`). `tests/` mit Node- und Browser-Tests (`daten`, `wachstum`, `browser`, `eintragen`, `karte`, `grafiken`, seit Paket 7 `rueckblick` mit `testdaten-rueckblick`, seit Paket 7b `symbole`, seit Paket 7c `onboarding`, seit Paket 8 `vorschlag`, seit Paket 9 `sonne`, `jahreszeit`, `jahreszeiten`). Nur relative Pfade, damit die App unter jedem Unterpfad läuft (GitHub Pages: `/Lichtung/`). `CREDITS.md` führt Schriften, Symbole und Lizenzen.


## Startprompt für die erste Sitzung (erledigt)
> Lies PLAN.md. Wir machen nur Arbeitspaket 0. Beschreibe mir zuerst in wenigen Sätzen, wie du den Stiltest bauen willst, und warte auf mein Okay.
