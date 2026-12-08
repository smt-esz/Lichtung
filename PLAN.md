# Lichtung (Arbeitstitel): Bauplan für Claude Code

## Worum es geht
Persönliche PWA fürs iPhone. Was ich tue, lässt eine Pixel-Landschaft von schräg oben langsam wachsen. Ruhig, ohne Druck, in unter einer Minute am Tag bedient.

## Feste Entscheidungen
- Keine Punkte, Balken, Streaks, Schilder oder Schrift in der Landschaft.
- Nichts stirbt oder verfällt bei Pausen.
- Kein Server. Daten bleiben auf dem Gerät. Hosting über GitHub Pages.
- Aktivitäten (antippen): Gitarre, Yoga, Radfahren, Lesen, Putzen, Bad putzen.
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
- Die Welt wächst über den Rand hinaus: Ist ein Gebiet voll, öffnet sich daneben ein neues. Alte Gebiete bleiben und sind erreichbar. Details siehe Offene Fragen.

## Stil (entschieden in Paket 0)
- 32-px-Kacheln.
- Draufsicht von schräg oben wie in klassischen Rollenspielen, aber einen Ticken steiler als im Stiltest: senkrechte Flächen (Wände, Dachfront) etwas kürzer, Dachflächen und Böden etwas tiefer.
- Farben und Stimmung wie im Stiltest.
- Grafiken selbst als Pixel im Code gezeichnet, keine fremden Dateien.

## Ansichten
1. Ort: Landschaft, Datum, ein Knopf zum Eintragen, ein Tagesvorschlag.
2. Eintragen: Stimmung, Aktivitäten, Nicht vergessen, Gedanke.
3. Rückblick: Woche, umschaltbar nach Tagen oder nach Aktivität mit Anzahl. Nachtragen möglich.

## Tagesvorschlag
Den ganzen Tag sichtbar. Genau einer: die Aktivität, die am längsten her ist und heute noch nicht eingetragen wurde. "Heute nicht" blendet ihn bis morgen aus. Freundlich formuliert, kein Vorwurf.

## Regeln für jede Sitzung
- Ein Arbeitspaket pro Sitzung. Erst Vorschlag zeigen, nach meinem Okay bauen.
- Vanilla JavaScript, ES-Module, kein Build-Schritt.
- Keine erfundenen Funktionen oder APIs. Bei Unsicherheit in der Doku prüfen und es sagen.
- Nach jedem Paket testen, committen, kurz notieren, was offen ist.
- Keine persönlichen Daten oder Exportdateien ins Repository.
- Fremde Grafiken nur mit geprüfter Lizenz, Quelle in CREDITS.md. Bevorzugt CC0.

## Arbeitspakete
Die Modellzuordnung ist eine Einschätzung. Wenn ein Paket hakt, eine Stufe höher gehen.

| Nr. | Paket | Inhalt | Modell | Fertig, wenn |
|---|---|---|---|---|
| 0 | Stiltest | Eine Szene in zwei Pixelgrößen (16 und 32 px): Wiese, Fluss, 3 Pflanzen, Reh, Hausbaustelle mit hämmernder Figur, Rauch | Opus 5.5 | ich mich für einen Stil entschieden habe |
| 1 | Grundgerüst | Dateistruktur, Manifest, Service Worker, 3 leere Ansichten | Sonnet 5.5 | die App vom Home-Bildschirm offline startet |
| 2 | Daten | Datenmodell, lokaler Speicher, Export und Import als JSON, Import einer Zieldatei (Aktivitäten) | Opus 5.5 | Export, Löschen, Import denselben Stand ergibt |
| 3 | Wachstumslogik | Baustellen, Stufen, Tagesgrenze, Zufall, Nachtragen (Vorschlag machen), neue Gebiete öffnen | Opus 5.5 | Tests über 60 simulierte Tage laufen |
| 4 | Zeichenfläche | Canvas, Ebenen, Sprite-Animationen, scharfe Skalierung, Verschieben und Zoomen über mehrere Gebiete | Opus 5.5 | die Szene auf dem iPhone flüssig läuft |
| 5 | Grafiken | Sprites in kleinen Schüben: Pflanzen, Tiere, Bauwerke in Stufen, Arbeitsanimationen | Opus 5.5 | jeder Schub von mir abgenickt ist |
| 6 | Eintragen | Ansicht 2 mit Datum | Sonnet 5.5 | ein Eintrag unter 1 Minute dauert |
| 7 | Rückblick | Beide Wochenansichten, Nachtragen | Sonnet 5.5 | Zahlen mit Testdaten stimmen |
| 8 | Tagesvorschlag | Regel und Formulierungen | Sonnet 5.5, Texte Haiku 5.5 | Regel mit Tests abgedeckt ist |
| 9 | Jahreszeiten | Farbwechsel, Abendlicht, fallende Blätter, Schnee | Sonnet 5.5 | alle 4 Jahreszeiten testbar sind |
| 10 | Veröffentlichen | GitHub Pages, Test auf dem iPhone, Kurzanleitung | Sonnet 5.5 | ich sie eine Woche benutzt habe |

Reihenfolge: 0, 1, 2, 3, 6, 4, 5, 7, 8, 9, 10. So kann ich früh eintragen, auch wenn die Grafik noch grob ist.

## Offene Fragen
- Name der App.
- Neue Gebiete: Wann öffnet sich eins, wie sieht der Rand vorher aus, wo startet die Ansicht?
- Zählen nachgetragene Aktivitäten fürs Wachstum?

## Startprompt für die erste Sitzung
> Lies PLAN.md. Wir machen nur Arbeitspaket 0. Beschreibe mir zuerst in wenigen Sätzen, wie du den Stiltest bauen willst, und warte auf mein Okay.
