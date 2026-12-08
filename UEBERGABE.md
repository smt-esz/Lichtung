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

**Paket 3: Wachstumslogik**

Ziel: Baustellen, Stufen, Tagesgrenze, Zufall, Nachtragen (Vorschlag machen), neue Gebiete öffnen. Nur Logik und Tests, noch keine Grafik.

Fertig, wenn: Tests über 60 simulierte Tage laufen.

Vorab:
- Der aktuelle Stand ist am Link "Lichtung Arbeitsstand" zu sehen: https://claude.ai/artifact/7SvAZgn49gNcSNCjXAwgYG. Zwischenstände von Paket 3 kommen dort hinein (siehe Regeln in Teil C), zum Beispiel eine schlichte Textansicht der Baustellen in der Werkstatt.
- Arbeitsbranch für dieses Paket anlegen, mit der Paketnummer im Namen. Er startet von `main`. Am Ende in `main` übernehmen, der Arbeitsbranch bleibt stehen.

Was dazugehört:
- Regeln aus dem Abschnitt "Wachstum" in Teil C: immer 5 Baustellen (1 Bauwerk ca. 12 Schritte, 2 Pflanzen ca. 3, 1 Tier, 1 Überraschung), jede Aktivität bringt eine zufällige Baustelle einen Schritt weiter, höchstens 3 Schritte pro Tag, Ergebnis erst am nächsten Tag sichtbar, Fertiges bleibt, Neues rückt nach, neues Gebiet nach etwa 3 fertigen Bauwerken.
- Code nach `src/growth/`, Tests nach `tests/`. Vanilla JavaScript, in Node testbar ohne Browser.
- Anbindung an die Daten aus Paket 2: Das Feld `wachstum` im Stand ist bisher leer. Wenn sich das Format ändert, `FORMAT_VERSION` in `src/data/modell.js` erhöhen und in `src/data/format.js` einen Umstellschritt ergänzen, mit Test, dass eine alte Sicherung (Version 1) sauber umgestellt wird.
- Schlag mir vor, ob das Wachstum gespeichert oder bei jedem Start aus den Einträgen neu berechnet wird. Neu berechnen hätte den Vorteil, dass eine Sicherung automatisch dieselbe Welt ergibt und Nachtragen einfach wird. Dafür muss der Zufall fest an Datum und Eintrag hängen (fester Startwert statt `Math.random`).
- Tagesgrenze: Was gilt als "nächster Tag"? Mitternacht ist naheliegend, aber wer um 0:30 noch einträgt, meint meist den Vortag. Vorschlag machen.
- Nachtragen: Offene Frage aus Teil C, ob nachgetragene Aktivitäten fürs Wachstum zählen. Mach einen Vorschlag mit Begründung und frag mich.
- Was in den Baustellen konkret steht (welche Bauwerke, Pflanzen, Tiere, Überraschungen), braucht Namen und Stufen, aber noch keine Bilder. Die Grafik kommt in Paket 5. Schlag eine kleine erste Liste vor, passend zum Stiltest.
- Tests: 60 simulierte Tage mit Lücken, Tagen ohne Aktivität, Tagen mit vielen Aktivitäten, Nachträgen und einem Gebietswechsel. Gleiche Eingabe ergibt gleiche Welt.
- Wenn sich Dateien ändern: `VERSION` in `sw.js` erhöhen und `node tools/pruefe-cache.mjs` laufen lassen. Alle bisherigen Tests müssen weiter laufen.

Wichtig:
- Nichts stirbt, nichts verfällt bei Pausen. Kein Fortschrittsbalken, keine Zahlen in der Landschaft.
- Bei Dingen, die zu einem späteren Paket gehören, sag mir, in welches, und beantworte es trotzdem kurz.
- Eine Zweitmeinung zur Zufallslogik (fester Startwert, Verteilung der Schritte) wäre sinnvoll, falls du unsicher bist.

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
- Kleine Feinheiten in der Landschaft sind ausdrücklich gewollt und dürfen mitwachsen: Glühwürmchen, Nebelbänke, wandernde Lichtflecken, Tau am Morgen, Glitzern auf dem Wasser, Seerosen, Schilf, Pilze, Blumengruppen, Gras im Wind, Vogelschatten am Tag, flackernde Laterne.
- Stimmungsbild der Oberfläche: https://claude.ai/artifact/R6MmosJWiWFiMz7FVbDb75 (Version 2, noch mit dem ersten Bernstein-Akzent)
- Stiltest zum Nachsehen: https://claude.ai/artifact/1eoh6u3L1qe7dTmsY5TcCn (Code in `stiltest/index.html`)

## Daten (entschieden in Paket 2)
- Speicher: IndexedDB, ein Datensatz pro Tag. Speichern eines Eintrags dauert im Test etwa 2 ms. Beim Start fragt die App einmal `navigator.storage.persist()` an, ob der Browser zustimmt, entscheidet er.
- Ein Stand besteht aus `aktivitaeten` (id, name, bereich `aktivitaet` oder `nicht-vergessen`, aktiv, optional `proWoche`), `eintraege` (Schlüssel `JJJJ-MM-TT` im lokalen Kalender, Stimmung 0 bis 4 oder leer, Liste `erledigt` mit ids, Gedanke, Zeitpunkt der Änderung) und `wachstum` (noch leer, für Paket 3).
- Aktivitäten werden nie gelöscht, nur ausgeblendet. Alte Einträge bleiben so lesbar.
- Sicherung: JSON-Datei mit `app`, `art: sicherung`, `formatVersion` (jetzt 1) und `exportiertAm`. Ändert ein Paket das Format, wird `FORMAT_VERSION` in `src/data/modell.js` erhöht und in `src/data/format.js` ein Umstellschritt ergänzt.
- Sicherung erstellen läuft auf dem iPhone über das Teilen-Menü ("In Dateien sichern", AirDrop, Mail), sonst als Download. Auf dem iPhone getestet am 2026-12-08: Teilen-Menü kommt, Einspielen klappt.
- Zieldatei: JSON mit `art: ziele`. Ich spreche bei Claude ein, was ich will, Claude gibt den Textblock aus, ich füge ihn in der App unter "Ziele einspielen" ein (oder wähle eine Datei). Beispiel:
  `{"app":"lichtung","art":"ziele","formatVersion":1,"aktivitaeten":[{"name":"Gitarre"},{"name":"Yoga","proWoche":3},{"name":"Frühstück vorbereiten","bereich":"nicht-vergessen"}]}`
  Die Reihenfolge der Liste ist die Reihenfolge in der App. `proWoche` wird gespeichert, aber noch nicht benutzt.
- Bereich "Sichern" sitzt vorerst unten im Rückblick, mit ruhigem Hinweis "Zuletzt gesichert vor 5 Tagen". Zieht in Paket 6 oder 7 um.
- Werkstatt: Mit `?werkstatt` in der Adresse (nur in Safari, nicht in der Home-App) oder im Arbeitsstand-Artefakt erscheinen Testknöpfe (Beispieldaten, Heute eintragen, Alles löschen). Safari und Home-App haben getrennte Speicher, Testdaten landen also nicht in der echten App.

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
3. Rückblick: Woche, umschaltbar nach Tagen oder nach Aktivität mit Anzahl. Nachtragen möglich.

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
- Tests: `node --test tests/daten.test.mjs` und `node tests/browser.mjs` (Chromium über Playwright). Neue Pakete ergänzen eigene Tests in `tests/`.
- Am Ende jeder Sitzung: Status unten aktualisieren und `UEBERGABE.md` für das nächste Paket neu schreiben (Ablauf steht in `UEBERGABE.md`, Teil A).

## Arbeitspakete
Die Modellzuordnung ist eine Einschätzung. Wenn ein Paket hakt, eine Stufe höher gehen.

| Nr. | Paket | Inhalt | Modell | Fertig, wenn |
|---|---|---|---|---|
| 0 | Stiltest | Eine Szene in zwei Pixelgrößen (16 und 32 px): Wiese, Fluss, 3 Pflanzen, Reh, Hausbaustelle mit hämmernder Figur, Rauch | Opus 5.5 | ich mich für einen Stil entschieden habe |
| 1 | Grundgerüst | Dateistruktur, Manifest, Service Worker, 3 leere Ansichten | Sonnet 5.5 | die App vom Home-Bildschirm offline startet |
| 2 | Daten | Datenmodell, lokaler Speicher, Export und Import als JSON, Import einer Zieldatei (Aktivitäten) | Opus 5.5 | Export, Löschen, Import denselben Stand ergibt |
| 3 | Wachstumslogik | Baustellen, Stufen, Tagesgrenze, Zufall, Nachtragen (Vorschlag machen), neue Gebiete öffnen | Opus 5.5 | Tests über 60 simulierte Tage laufen |
| 4 | Zeichenfläche | Canvas, Ebenen (auch eine Lichtebene für später), Sprite-Animationen, scharfe Skalierung, Verschieben und Zoomen über mehrere Gebiete | Opus 5.5 | die Szene auf dem iPhone flüssig läuft |
| 5 | Grafiken | Sprites in kleinen Schüben: Pflanzen, Tiere, Bauwerke in Stufen, Arbeitsanimationen | Opus 5.5 | jeder Schub von mir abgenickt ist |
| 6 | Eintragen | Ansicht 2 mit Datum | Sonnet 5.5 | ein Eintrag unter 1 Minute dauert |
| 7 | Rückblick | Beide Wochenansichten, Nachtragen | Sonnet 5.5 | Zahlen mit Testdaten stimmen |
| 8 | Tagesvorschlag | Regel und Formulierungen | Sonnet 5.5, Texte Haiku 5.5 | Regel mit Tests abgedeckt ist |
| 9 | Jahreszeiten und Tageszeit | Farbwechsel, fallende Blätter, Schnee, Sonnenstand, Schatten, Dämmerung, Nacht | Opus 5.5 | alle 4 Jahreszeiten und alle Tageszeiten testbar sind |
| 10 | Veröffentlichen | GitHub Pages, Test auf dem iPhone, Kurzanleitung | Sonnet 5.5 | ich sie eine Woche benutzt habe |

Reihenfolge: 0, 1, 2, 3, 6, 4, 5, 7, 8, 9, 10. So kann ich früh eintragen, auch wenn die Grafik noch grob ist.

## Offene Fragen
- Name der App.
- Breitengrad für den Sonnenstand.
- Zählen nachgetragene Aktivitäten fürs Wachstum?
- Soll `proWoche` (z. B. Yoga 3x pro Woche) etwas bewirken? Am ehesten im Tagesvorschlag (Paket 8), nie als Druck.
- Den Standardbranch des Repositorys in den GitHub-Einstellungen auf `main` stellen? Er steht noch auf `claude/lichtung-bauplan-repo-rcvc27`. Nicht dringend.
- Werkstatt-Knöpfe vor Paket 10 entfernen oder behalten?

## Status
| Nr. | Stand | Notiz |
|---|---|---|
| 0 | fertig (2026-12-08) | 32 px, etwas steiler als im Test, Farben bleiben |
| 1 | fertig (2026-12-08) | Auf dem iPhone vom Home-Bildschirm im Flugmodus getestet. Landschaft ist eine Skizze statt des Stiltests, Tageszeit nur grob nach Stunde (Platzhalter bis Paket 9). Baustelle sieht noch komisch aus (Paket 5). |
| 2 | fertig (2026-12-08) | 12 Logik-Tests und 13 Browser-Prüfungen grün, Export, Löschen, Import ergibt denselben Stand. Auf dem iPhone: Teilen-Menü und Einspielen klappen. Eingefügter Zieltext verträgt typografische Anführungszeichen und Codeblock-Zeichen. |
| 3 | als Nächstes | |

GitHub: Push funktioniert seit 2026-12-08. Das Repository ist öffentlich, also keine persönlichen Daten hinein. Pages veröffentlicht seit 2026-12-08 von `main` (`https://smt-esz.github.io/Lichtung/`).

## Dateistruktur (seit Paket 1)
`index.html`, `manifest.webmanifest`, `sw.js` (Versionsnummer `VERSION` bei jeder Dateiänderung erhöhen, Liste `DATEIEN` pflegen, Prüfung mit `node tools/pruefe-cache.mjs`), `styles/`, `fonts/`, `icons/`, `src/` mit `main.js`, `views/` (ort, eintragen, rueckblick), `canvas/` (Skizze, Rauschen, Tageszeit), `sprites/`, `ui/`, `data/` (Modell, Speicher, Sicherung, Zieldatei, Teilen, Beispieldaten), `growth/` (Paket 3). `tests/` mit Node- und Browser-Tests. Nur relative Pfade, damit die App unter jedem Unterpfad läuft (GitHub Pages: `/Lichtung/`). `CREDITS.md` führt Schriften und Lizenzen.


## Startprompt für die erste Sitzung (erledigt)
> Lies PLAN.md. Wir machen nur Arbeitspaket 0. Beschreibe mir zuerst in wenigen Sätzen, wie du den Stiltest bauen willst, und warte auf mein Okay.
