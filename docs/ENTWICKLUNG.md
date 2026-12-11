# Wie die Lichtung entstanden ist

Vier Tage, vom 8. bis zum 11. Dezember 2026. Gebaut in Sitzungen mit Claude Code, immer ein Paket pro Sitzung, getestet am iPhone zwischen den Sitzungen. Die Bilder sind mit erfundenen Beispieldaten aufgenommen, in einem Browser in iPhone-Größe.

## Mittag am ersten Tag: das Grundgerüst (Paket 1)

![Erster Stand: Karte als Skizze, Eintragen und Rückblick noch leer](entwicklung/1-anfang.png)

Eine PWA mit drei leeren Ansichten und einer Landschaftsskizze. Sie lief schon offline vom Home-Bildschirm. 9 JavaScript-Dateien, 192 Zeilen, noch keine Tests.

## Abend am ersten Tag: Karte, Eintragen, Rückblick (Paket 5)

![Abend des ersten Tages: erstes Gebiet mit Feldern und Teich, Eintragen mit Mondphasen, Rückblick mit dem Fach Sichern](entwicklung/2-erster-abend.png)

Daten, Wachstum, Eintragen und eine Karte, die Gebiet für Gebiet aufgeht. Alle Dinge schon als Pixel-Grafik. Im Rückblick die Knöpfe der Werkstatt, die es nur im Arbeitsstand gibt. 38 Dateien, etwa 3.000 Zeilen, 6 Testdateien.

## Heute: v121

![Heute: gewachsene Lichtung im Winter mit Erinnerung, Eintragen mit Symbolen, Wochenraster](entwicklung/3-heute.png)

Vier Welten, Licht nach Sonnenstand, Jahreszeiten, Tiere mit Zuhause, Antippen mit Schild und Sprechblase, eine Story als Onboarding, Bauwerke, die zu ihrem Ort passen. 105 Dateien, etwa 14.000 Zeilen, 47 Testdateien mit 247 Logik-Tests und 19 Browser-Tests. Rund 250 Commits.

## Wie gearbeitet wurde
- **Plan zuerst.** `PLAN.md` hielt jede Entscheidung fest, damit jede neue Sitzung weiß, was gilt. Am Ende war er über 200 KB groß und wurde aufgeräumt (alte Fassung in `archiv/`).
- **Ein Paket pro Sitzung.** Vorschlag, Okay, bauen, testen. Eine Übergabe trägt den Stand in die nächste Sitzung.
- **Erst ansehen, dann übernehmen.** Jeder Stand kam zuerst in ein privates Artefakt zum Ausprobieren am Handy und ging erst nach Freigabe nach `main` und damit auf GitHub Pages.
- **Rückmeldung aus der Benutzung.** Videos und Bilder vom iPhone haben die meisten Verbesserungen angestoßen: Glas, das in Safari stehen blieb, ein schwarzer Streifen unter der Reiterleiste, Stege ohne Wasser.
- **Zwei Chats nebeneinander.** Ab dem zweiten Tag lief oft ein zweiter Chat für Texte und Oberfläche. Das brachte Tempo, aber auch doppelte Versionsnummern und viel Zusammenführen.
- **Die Welt ist gerechnet.** Weil sie bei jedem Start aus den Einträgen entsteht, konnten Regeln sich ändern, ohne dass Daten verloren gingen. Mit der 1.0 soll das zur Ruhe kommen.

Was im Einzelnen drin ist, steht in `../CHANGELOG.md`.
