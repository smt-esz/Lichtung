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
   - Den kompletten Inhalt der neuen `UEBERGABE.md` in das Übergabe-Artefakt schreiben (immer dasselbe Artefakt überschreiben, Link steht in `PLAN.md` unter "Regeln für jede Sitzung"), mit einem Knopf zum Kopieren. Nicht im Chat als Codeblock ausgeben, das dauert zu lange.
   - Kurz sagen, was offen geblieben ist.

Schreibstil: Deutsch, direkt, ruhig. Keine Gedankenstriche, keine Ausrufezeichen, keine Werbesprache.


---


## Teil B: Dieses Paket

**Paket 29: Meer wie Urzeit.**

Stand: v143 liegt auf dem Arbeitszweig und im Artefakt, `main` hat v142 (Freigabe für den Glanz steht aus) und im Artefakt "Lichtung Arbeitsstand". Darin Paket 28, der neue Grafikstil (v138 bis v143): alle Bauwerke, Tiere, Pflanzen und Überraschungen in allen vier Welten mit Licht von oben links. Werkzeuge dafür in `src/sprites/neustil.js` (`mauer`, `kegel`, `kuppel`, `figur` für Zeichenbilder, `schattiere` als Rasterpinsel für ältere Zeichnungen), Tierbilder in `src/sprites/tierbilder.js`. Dazu der Glanz nach Sonnenstand (v143, `glanzform` in `pinsel.js`, `glanzVon` in `karte.js`). Davor Paket 27 Berge und Hügel (v137) und Erinnerungen ruhiger (v136). Alles nur in Chromium getestet, mein Test am iPhone steht für v130 bis v143 und für einen Tag mit "Vorhaben des Tages" noch aus. Zweig für das nächste Paket von `main` abzweigen.

### Zuerst
- Frag mich, wie der neue Grafikstil, Berge und Hügel, Schreibfeld, Keim, Drumherum und die ruhigeren Fragen auf der Karte am iPhone waren, und ob der Tag mit "Vorhaben des Tages" schon gelaufen ist. Kleinkram daraus zuerst beheben, Größeres als Notiz in `PLAN.md`.
- Vor dem Veröffentlichen ins Artefakt "Lichtung Arbeitsstand" mit `get_artifact` und `list_files` prüfen, ob die Live-Version noch deine letzte ist. Schreibt doch ein anderer Chat hinein: geänderte fremde Dateien erst lesen und die eigenen Änderungen dort einsetzen, nie überschreiben. `VERSION` immer über der höchsten Nummer wählen, im Artefakt und auf allen Branches (zuletzt v143).
- Ich prüfe nebenbei die iPhone-Prüfliste, dort stehen jetzt die Gruppen "Neu in v138 bis v141: neuer Grafikstil" und "Neu in v137: Berge und Hügel". Frag kurz, ob es dort Neues gibt.
- Die Paketübersicht "Lichtung Pakete" am Paketende mitpflegen. Ich trage dort manchmal selbst Ideen ein: vor dem Veröffentlichen das Artefakt lesen und neue Einträge in `pakete/index.html` und `PLAN.md` übernehmen.
- Dann Paket 29 kurz mit Aufgabenliste vorstellen und auf mein Okay warten.

### Regeln
- Arbeite auf einem eigenen Branch. Nach `main` erst, wenn ich das Paket abgenickt habe. Zuerst ins Artefakt, dann `main`.
- Nach jedem Paket: Tests nach der Regel "Tests, vier Stufen" in `PLAN.md` (`node tools/teste.mjs`): nach jeder Änderung `immer` und `bereich`, vor dem Push `kern`, vor dem Merge nach `main` `voll`. Dann `VERSION` in `sw.js` erhöhen, neue Dateien in `DATEIEN`, `node tools/pruefe-cache.mjs`, Commit und Push, Status in `PLAN.md`, neuer Stand der App ins Artefakt "Lichtung Arbeitsstand". Vorher und Nachher zeigst du mir im Chat. Keine Paketberichte und keine Links darauf in der App im Artefakt, sie verdecken die Reiter. Nur das Endergebnis der Tests melden, nicht jedes einzeln.
- Beta: Jede Änderung ist erlaubt, auch an der Standardwelt und an eingefrorenen Welten. Prüfsummen werden dann bewusst neu gesetzt, die Änderung steht im Chat und in `PLAN.md`. Nicht vorher um Erlaubnis fragen.
- Zieldatei abwärtskompatibel (`art: ziele`, `formatVersion` 1), Sicherungsformat unverändert (`formatVersion` 2). Eine neue Regelversion ändert nur, was aus den Einträgen wächst, nie die Einträge selbst. Eine alte Sicherung muss weiter laufen. Die Welt liest den Tagesplan (`tagesplan`, Paket 30) nie, sie wächst nur aus Erledigtem.
- Was neu auf der Karte steht, verändert Welten: neue Regelversion (Standardwelt Regel 5, die anderen Welten Regel 3) oder bewusst neue Prüfsummen, im Chat und in `PLAN.md` gesagt. `hebeRegelAn` hebt alte Welten beim Start an.
- Repository öffentlich: keine persönlichen Daten, auch nicht in Testdateien. Eine Sicherung des Nutzers nie ins Repository legen, Testdaten erfinden. Texte ruhig, ohne Ausrufezeichen, ohne Gedankenstriche. Keine Namen aus Büchern, Filmen oder Spielen.
- Tests lesen Konsolenwarnungen mit. Eine Fläche nicht mehrfach mit `getImageData` auslesen, sonst warnt Chrome und mehrere Browser-Tests schlagen fehl (auch über `planeten.js`, das `erzeugeWald` aufruft). `rodung.js` merkt sich die Pixel der Bäume darum in `boden.daten.baumPixel`.
- Bildrate: `tests/jahreszeiten.mjs` braucht mindestens 24, gemessen 26 bis 27, `tests/karte.mjs` mindestens 25. Beide schwanken unter Last (bei `voll` laufen Tests parallel). Unter Last einzeln wiederholen und ehrlich berichten. Was neu gezeichnet wird, gehört in die fertigen Bilder der Gebiete (`erzeugeBoden`), nicht in jedes Bild.
- Seit v136 stellt die Karte höchstens eine Frage am Tag (`frageDesTages` in `src/growth/vorschlag.js`, Merker `frageHeute`). Browser-Tests, die nacheinander mehrere Fragen am selben Tag brauchen, setzen `frageHeute` in der Meta zurück (siehe `tests/vorschlag.mjs`).
- Diese Tests wackeln manchmal und sind einzeln grün: `tests/vorschlag.mjs` ("Eine Stunde später ruht sie noch"), `tests/eintragen.mjs` ("Mischen: die Kiste bleibt 68 px hoch" und "Schleier"). Einzeln wiederholen und ehrlich berichten.
- Startzeiten messen: Playwrights `clock.setFixedTime` verfälscht `performance.now` und die Navigation. Für Zeitmessungen des Starts die Uhr nicht stellen (Paket 33). Unter der gestellten Uhr kommen Scroll-Ereignisse erst mit echtem Warten (`waitForTimeout`) an.
- Die Karte erscheint erst nach dem ersten Bild (`#ort.sichtbar`). `data-bereit` kommt vorher. Neue Tests, die Bilder der Oberfläche vergleichen, warten auf `#ort.sichtbar` und die halbe Sekunde des Einblendens.
- Die Planeten der Weltwahl (`src/ui/planeten.js`) und die Story (`src/ui/geschichte.js`) zeichnen mit denselben Grafiken. Der Zoom am Ende der Story muss genau beim Bild der Lichtung in der Weltwahl ankommen (Test in `onboarding.mjs`). Eine kleinere Startinsel im Meer betrifft auch diesen Planeten.
- Bäume auf der Lichtung (`mitBaeumen` in `plaetze.js`) halten Abstand zu Bauplätzen und Dingen und lassen freie Wiesen. Bäume aus Wald und Saum vor Bauplätzen, ihren Feldern und dem Platz fürs Drumherum fallen weg (`vorBauplatz` in `boden.js`). An Wegen fallen Bäume ganz (`ganzeBaeume` in `rodung.js`).
- Seit Paket 25: Jedes Bauwerk hat einen Ort (`ORT` in `src/growth/orte.js`). Ein neues Bauwerk braucht dort einen Eintrag, sonst schlägt `tests/orte.test.mjs` fehl.
- Seit Paket 28: Farben in Grafiken immer als `#rrggbb`, `heller` und `dunkler` rechnen nur damit, `schattiere` lässt andere Farben unschattiert. Fantasy-Grafiken werden zum Teil über HSL umgefärbt (`gefaerbt` in `fantasy.js`). Ein Bild mit `figur` nicht zusätzlich durch `schattiere` schicken, sonst bekommt die Kante doppelt Licht (`FERTIG` in `fantasywesen.js`).
- Seit Paket 26: Drumherum gibt es nur in der Standardwelt (`GRUPPE` in `src/growth/drumherum.js`). Der Platz dafür (`planeHof` in `plaetze.js`) hängt nur an Gelände und Namen, nie am Fortschritt. Wer dem Meer Drumherum gibt (etwa Boot an Meeresbauten), nutzt dieselbe Stelle, `tests/drumherum.mjs` prüft, dass andere Welten bisher ohne sind.

### Paket 29: Meer wie Urzeit
Die Meereswelt soll sich mehr wie Meer anfühlen, ähnlich wie die Urzeit ihre Welt geworden ist: viel mehr Meerestiere, viel weniger Insel und Land, eine kleinere Startinsel.
- **Wo es steckt:** Karte der Welten in `src/growth/weltkarte.js` (Gebiete aus dem Gelände), Katalog in `src/growth/katalog.js`, Grafiken in `src/sprites/meer*.js`, Plätze in `src/canvas/plaetze.js`, Weltwahl und Planet in `src/ui/planeten.js`. Vorher nachlesen, wie die Urzeit es gelöst hat (Archiv "Urzeit echt" in `docs/archiv/PLAN-bis-v121.md`).
- **Vor dem Bau klären (höchstens 3 Rückfragen, jeweils mit Vorschlag):**
  - Wie viel Land bleibt: Startinsel wie groß, wie viele Inseln auf der Karte, Gebiete ganz aus Wasser?
  - Welche Tiere neu oder öfter: Schwärme, große Tiere, Tiere am Grund? Was davon zeigt sich nur als Schatten unter Wasser?
  - Was aus Bauwerken an Land wird, wenn Land fehlt: auf Pfählen, auf dem Wasser, unter Wasser? Was passiert mit bestehenden Meereswelten (neue Regelversion, Bauwerke bleiben an ihrem Platz oder ordnen sich neu)?
- **Bildrate:** Mehr Tiere heißt mehr bewegte Dinge in jedem Bild. Vorher messen, nachher messen, beides nennen. Was sich nicht bewegt, gehört ins Bild der Gebiete.
- **Grundsätze:** Die Welt wird weiter aus den Einträgen berechnet, dieselbe Sicherung ergibt dieselbe Welt. Neue Grafiken im Stil aus Paket 28: Licht von oben links, Tiere als Zeichenbilder mit `figur` (siehe `tierbilder.js`), Bauten mit den Werkzeugen aus `neustil.js`, Kontur kommt von selbst.

Fertig, wenn das Meer sich wie Meer anfühlt.

### Danach
- Reihenfolge (Nutzer, 2026-12-11): nach 29 kommen 31 Onboarding als Pflicht, zum Schluss 32 die 1.0 einfrieren. Verschönerung nach der 1.0. Alles in `PLAN.md` unter "Weg zur 1.0".

---


## Teil C: PLAN.md (Stand bei Übergabe)

# Lichtung: Bauplan für Claude Code

Aufgeräumt am 2026-12-11 bei v121. Die alte, lange Fassung mit allen Einzelheiten der Pakete 0 bis 25 liegt vollständig in `docs/archiv/PLAN-bis-v121.md`. Was gebaut ist, fasst `CHANGELOG.md` zusammen, wie es entstanden ist, zeigt `docs/ENTWICKLUNG.md`. Diese Datei hält nur, was für die nächsten Sitzungen gilt.

## Worum es geht
Persönliche PWA fürs iPhone. Was ich tue, lässt eine Pixel-Landschaft von schräg oben langsam wachsen. Ruhig, ohne Druck, in unter einer Minute am Tag bedient (am iPhone bestätigt, 2026-12-11).

## Feste Entscheidungen
- Keine Punkte, Balken, Streaks. Schrift in der Landschaft nur beim Antippen (Schild, Sprechblase) und als kleine Texte auf der Karte.
- Nichts stirbt oder verfällt bei Pausen. Was nicht geklappt hat, wird nie rot oder vorwurfsvoll.
- Kein Server. Daten bleiben auf dem Gerät (IndexedDB), Sicherung als Datei. Hosting über GitHub Pages von `main` (`https://smt-esz.github.io/Lichtung/`).
- Vorhaben (früher Ziele oder Aktivitäten) richtet jede Person selbst ein, im Onboarding oder im Rückblick. "Nicht vergessen" ist ein eigener Bereich dafür.
- Stimmung mit 5 Stufen, optional ein Gedanke. Seit Paket 34 (Nutzer, 2026-12-18) zählt jeder Check-in: Vorhaben, Gedanke und Stimmung bringen je einen Schritt am Tag, jede Art mit eigener Lieblingsrichtung.
- Datum sichtbar, keine Uhrzeit. Licht, Tageszeit und Jahreszeit folgen der Gerätezeit.
- Die Welt wird bei jedem Start aus den Einträgen berechnet, nicht gespeichert. Gespeichert werden Einträge, Vorhaben, Merker und die Regelversion der Welt. Dieselbe Sicherung ergibt dieselbe Welt.
- Am Anfang steht schon ein Haus, das Geschenk zum Anfang (Leitbau der Welt). Hat sich bewährt (Nutzer, 2026-12-11).
- Nicht in der App: To-dos, KI.

## Regeln für jede Sitzung
- **Beta:** Es gibt noch keine Version 1.0. Jede Änderung ist erlaubt, auch an eingefrorenen Welten. Prüfsummen werden dann bewusst neu gesetzt, die Änderung steht im Chat und hier. Nicht vorher um Erlaubnis fragen. Ab der 1.0 gilt das nicht mehr (siehe Weg zur 1.0).
- Ein Paket pro Sitzung. Erst Vorschlag zeigen, nach meinem Okay bauen. Wenn ich etwas zu einem späteren Paket frage, kurz antworten und sagen, wohin es gehört.
- Wünsche während der Arbeit: Kleinkram direkt bauen und es sagen. Was zu einem späteren Paket gehört, hier unter Offen oder beim Paket notieren. Größeres wird ein eigenes Paket mit höchstens drei Rückfragen.
- Vanilla JavaScript, ES-Module, kein Build-Schritt. Nur relative Pfade (Pages läuft unter `/Lichtung/`).
- Keine erfundenen Funktionen oder APIs. Bei Unsicherheit in der Doku prüfen und es sagen. Zweitmeinung einer anderen KI vorschlagen, wenn sie hilft, mit fertiger Frage zum Kopieren.
- Repository ist öffentlich: keine persönlichen Daten, keine Sicherungen oder Exportdateien, auch nicht in Tests. Testdaten erfinden.
- Fremde Grafiken nur mit geprüfter Lizenz, Quelle in `CREDITS.md`.
- **Tests, vier Stufen (seit 2026-12-18, beschlossen vom Nutzer), Aufruf `node tools/teste.mjs <Stufe>`:**
  1. `immer`, nach jeder Änderung: Logik-Tests, Cache-Prüfung (`pruefe-cache`), Rauchtest im Browser (Seite lädt, drei Ansichten, keine Konsolenmeldung). Etwa 20 Sekunden.
  2. `bereich`, nach jeder Änderung: nur die Browser-Tests des Bereichs, an dem gerade gearbeitet wird. Ein Bereich ist eine Testdatei in `tests/*.mjs`: wer am Onboarding arbeitet, lässt `onboarding.mjs` laufen, wer am Rückblick arbeitet, `rueckblick.mjs`. Ohne Namen leitet das Skript die Bereiche aus `git diff` ab, die Zuordnung steht als `BEREICHE` in `tools/teste.mjs`. Eine Datei ohne Zuordnung wird breit getestet (feinschliff, karte, start, eintragen, rueckblick) und gemeldet, dann in `BEREICHE` eintragen. Von Hand: `node tools/teste.mjs bereich onboarding welten`.
  3. `kern`, vor jedem Push: `browser`, `einspielen`, `neubeginn`, `start`. Das sind Daten (Speichern, Sichern, Einspielen, Neubeginn) und Start. Das Onboarding gehört nicht zum Kern, es ist ein Bereich.
  4. `voll`, nur vor dem Merge nach `main`: `immer` und alle Browser-Tests, 3 gleichzeitig, `jahreszeiten` allein (misst die Bildrate). Ein roter Test läuft einmal einzeln nach. Wird er dann grün, steht er als WACKELT im Ergebnis und wird dem Nutzer genannt. Bleibt er rot, ist er rot.
  Browser-Tests setzen `localStorage['lichtung-ohne-onboarding']='1'`, nur `onboarding.mjs` nicht (Playwright global, Chromium vorinstalliert, `NODE_PATH` setzt das Skript selbst). Im Chat nur das Endergebnis nennen. Neue Pakete bringen eigene Tests mit, Aussehen-Prüfungen nur dort, wo ein Fehler dem Nutzer etwas kostet. Alle Tests laufen nur in Chromium: iPhone-Fehler fängt nur der Test des Nutzers am Handy.
- **Service Worker:** Bei jeder Dateiänderung `VERSION` in `sw.js` erhöhen, höher als alles auf Artefakt und allen Branches. Neue Dateien in `DATEIEN`, dann `node tools/pruefe-cache.mjs`.
- **Branches:** Jedes Paket auf eigenem Branch. `main` enthält nur Freigegebenes, Pages veröffentlicht von dort. Erst Artefakt, dann `main`, nach meiner Freigabe. Vor dem Push nach `main` den Stand von `main` hereinholen, es arbeiten manchmal zwei Chats gleichzeitig.
- **Artefakte** (immer dieselben überschreiben):
  - "Lichtung Arbeitsstand", https://claude.ai/artifact/7SvAZgn49gNcSNCjXAwgYG (Slug `343530b3-5b36-4c50-a56a-aee37f824751`). Aus Dateien veröffentlichen, nur geänderte Dateien und `sw.js`. Die `index.html` dort ist die des Repositorys plus `data-werkstatt` am `<html>` und das `claude:search`-Meta. Keine Paketberichte und keine Links darauf in der App. Vorher und Nachher zeige ich im Chat.
  - "Lichtung Übergabe", https://claude.ai/artifact/L6DA3aeQjHgxPj2QNiR5ft (Slug `9a97d841-c5d2-406c-ae12-e7ef8883a30f`). Die neue `UEBERGABE.md` nur dorthin, mit Knopf zum Kopieren, nie als Codeblock in den Chat.
  - "Lichtung Pakete", https://claude.ai/artifact/HrG8JikmPZmm8tbamq2Fij (Slug `8872fc28-71b1-48a1-841e-43ac6782b254`, Quelle `pakete/index.html`). Am Paketende mitpflegen, jede neue Idee dort und hier eintragen. Ich wähle dort das nächste Paket.
  - "Lichtung iPhone-Prüfliste", https://claude.ai/artifact/JUZ4RUUt3M8LKRUJ7K7MUt (Slug `8d843231-a71b-4bce-990f-4cec7f018cb1`, Quelle nur im Artefakt, Punkte in `GRUPPEN`). Am Paketende auf den neuen Stand bringen. Abgehakte Punkte behalten ihre Kennung, sonst gehen die Haken verloren.
- **Abschluss eines Pakets:** Stand und Pakete hier aktualisieren, Entscheidungen kurz unter "Wie die App gebaut ist" eintragen, eine Zeile in `CHANGELOG.md`, `UEBERGABE.md` neu schreiben (Teil A wortgleich, Teil B nächstes Paket, Teil C diese Datei).

## Stand
- **v143** (2026-12-19): Paket 28h Glanz nach Sonnenstand ("Na dann den Sonnenbrand"). Kanten, die zur Sonne zeigen, leuchten leicht auf: Oberkanten immer, dazu morgens die rechten und abends die linken Seiten, golden bei tiefer Sonne, fast weiß am Mittag, nachts nichts. `glanzform(s, seite, warm)` in `pinsel.js` rechnet den Glanz einmal pro Grafik und Lage aus der Maske, die `umreissen` beim Zeichnen ohnehin hat (kein zweites `getImageData`). `glanzVon(T)` in `karte.js` leitet Stärke, Seite und Farbe aus Sonnenkraft und Schattenrichtung ab. Der Glanz liegt wie die Schatten im fertigen Bild des Gebiets, was davor steht, löscht den Glanz dahinter. Laufende Tiere bekommen ihn je Bild, nur in der Rast. Bildrate gemessen (Chromium, gedrosselt): neu 26 bis 28, alter Stand im selben Lauf 26 bis 28. Paket 28 ist damit fertig.
- **v142** (2026-12-19): Rest aus Paket 28 nach "Weiter machen". Bäume und Büsche der Pflanzen (Apfelbaum, Birke, Trauerweide, die Bäume der anderen Welten) mit Kronen in halben Einheiten (`feinBaum` in `pflanzen.js`, rechnet `krone.js` doppelt so groß) und rundem Stamm mit Rinde. Die freien Bäume der Lichtung und der Wald im Boden bleiben bei ganzen Einheiten, damit sie zum Boden passen. Palme neu gezeichnet (`palmeFein`): gebogener Stamm mit Ringen, Wedel als Bögen mit Fiedern. Bauphasen der Standardwelt laufen durch `schattiere` (`bauphasenLicht` in `neustil.js`), Rückwände im Bau aus Brettern (`bretterwand`). Nur Zeichnung, Welt und Prüfsummen unverändert.
- **v141** (2026-12-19): Paket 28 fertig bis auf den Glanz. 28e Zauberland, 28f Urzeit, 28g Meer und Vulkaninsel nach "Sieht top aus. Mehr davon" am Stück. Fantasy-Bauwerke mit den Werkzeugen aus `neustil.js` (Mauern, Kegeldächer, Kuppeln, Fenster), Eispalast mit Eiswand, Baumschloss mit Krone aus `krone.js`. Neu in `neustil.js`: `schattiere(o, zeichne)`, ein Rasterpinsel, der eine alte Zeichnung aus R, P, E, D, L als Halbeinheiten-Raster abfängt und wie `figur` schattiert (kleine Farbflecken flach, halbdurchsichtige Farben obenauf, dünne Striche ohne doppeltes Licht). Damit laufen alle Wesen, Pflanzen und Funde von Zauberland, Urzeit, Meer und Vulkaninsel und die fertigen Stufen der Urzeit-Bauwerke. Von Hand neu: Pferdekörper für Einhorn und Wasserpferd (`pferd` in `fantasytiere.js`), Schattenwolf und Frostwolf. Weise Eule, Elfenhirsch und Mondhase nutzen `euleNeu`, `rehNeu` (jetzt mit Palette) und `haseNeu`, die alten Zeichner reh, hase, eule werden von keiner Welt mehr gebraucht. Felsen in Urzeit und Meer als beleuchtete Kuppeln. Nur Zeichnung, Welt und Prüfsummen unverändert. Bäume, Palme und Bauphasen folgen in v142. Bildrate in Chromium gedrosselt 28 bis 29 Bilder pro Sekunde (vorher 26 bis 27). Glanz folgt in v143.
- **v127** in `main` und im Arbeitsstand-Artefakt (2026-12-12): Schild und Blase hängen am Ding und wandern beim Verschieben mit.
- **v126** in `main` (2026-12-12): Vorhaben des Tages in drei Stufen statt Umschalter, Tagname und "Zu heute" nebeneinander, Schild und Blase ruhen 3,5 s, Gedankenanstoß schrumpft beim Schreiben (alles aus der Prüfliste vom 2026-12-12).
- **v139** (2026-12-19): Paket 28a bis 28d, neuer Grafikstil für die ganze Standardwelt. Probe 28a vom Nutzer abgenickt ("Ja das sieht besser aus. Schöne Details. Mach es fein und neat"), danach 28b Bauwerke, 28c Tiere, 28d Pflanzen und Überraschungen am Stück. Werkzeuge in `src/sprites/neustil.js` (misch, heller, dunkler, quer, flaeche, mauer, kegel, kuppel, pixel, figur, verschiebe), Tierbilder in `src/sprites/tierbilder.js`. Die alten Zeichner reh, hase, eule bleiben für die Fantasywelt. Nur Zeichnung, Welt und Prüfsummen unverändert. Alle Sprites der Bauwerke und Tiere einmal zu zeichnen dauert etwa 130 statt 80 ms (Chromium), danach aus dem Zwischenspeicher. 28e bis 28g folgen in v140 und v141.
- **v137** (2026-12-19): Paket 27 Berge und Hügel, vom Nutzer abgenickt ("Sieht gut aus"). Licht aus der Höhe der Karte, Fels in Schichten und Stufen mit Wänden, weicher Schnee, eigener Fels je Welt, Winterschnee auf hellem Fels (siehe "Berge und Hügel" unten). Nur Zeichnung: Gelände, Plätze, Welt und Prüfsummen unverändert, keine neue Regelversion. Bildrate gleich, Aufbau eines Gebiets mit Bergen oder Hügeln etwa 5 bis 10 ms länger (55 bis 70 statt 50 bis 60 ms, Chromium). Dazu: Der Satz am Keim steht beim Schreiben, wenn daneben kein Platz ist, drei Sekunden an der Stelle der Überschrift (Foto vom iPhone).
- **v136** (2026-12-19, in `main` am 2026-12-19): Erinnerungen ruhiger (Nutzer, 2026-12-19). Die Karte stellt höchstens eine Frage am Tag, die Frage am Morgen zählt mit. "Heute nicht" bei einer Erinnerung lässt sie drei Tage ruhen. Ist der Wochenwert erreicht, wird nichts mehr vorgeschlagen. Ein Schalter "Fragen auf der Karte" im Fach Vorhaben stellt alles ab, er gilt für das Gerät. Welt unverändert.
- **v135** (2026-12-19, in `main` am 2026-12-19): Paket 26 Drumherum wächst. Um fertige Höfe, Hütten und Stege der Standardwelt entsteht mit der Zeit, was dazugehört (siehe "Drumherum" unten). Kleine Dinge und freie Bäume ordnen sich dafür einmal neu, Bauwerke bleiben (Nutzer, 2026-12-19). Welt und Prüfsummen unverändert. Bildrate gemessen: 26 bis 27 statt 24 bis 27, also gleich.
- **v134** (2026-12-19, in `main` am 2026-12-19): Bäume an der Schneise fallen ganz, keine waagerecht zerteilten Kronen mehr. Bäume dahinter werden an der frei gewordenen Stelle neu gezeichnet, der dunkle Rand bleibt nur an der Schneise selbst. Die Schneise wird dadurch etwas breiter.
- **v133** (2026-12-19, in `main` am 2026-12-19): Wer beim Schreiben Mischen, × oder Gedankenanstoß tippt, bleibt im Feld, die Tastatur bleibt offen (Nutzer). Der Keim in Heute sagt beim Keimen und beim Antippen gut drei Sekunden lang "zählt heute für deine Welt", daneben oder, wenn kein Platz ist, darüber (Prüfliste: "Verstehe ihn aber nicht").
- **v132** (2026-12-19, in `main` am 2026-12-19): Nach dem Video vom iPhone lief das Schreibfeld ab der fünften Zeile davon, bis nur ein halbes "Fertig" oben stand. Jetzt hält eine Sperre beim Schreiben Frage und Feld im Bild, solange die Zeile mit dem Cursor sichtbar bleibt, egal wer die Seite schiebt (vermutlich iOS selbst). In Chromium nur nachgestellt, am iPhone offen.
- **v131** (2026-12-18, in `main` am 2026-12-19): Beim Schreiben wandert der Stift neben die Überschrift, der Knopf Gedankenanstoß in die Überschriftzeile, Text in voller Breite mit 27 px Zeilenabstand. Mit Frage bleibt die Frage beim Nachrücken stehen.
- **v130** (2026-12-18, in `main` am 2026-12-19): Schreibfeld nach dem Video vom iPhone. Beim Schreiben ist die Reiterleiste weg, mit Frage bleibt das Feld sichtbar, die Seite rückt nur so weit, dass die Cursorzeile frei ist, höchstens bis das Feld oben anstößt (nur in Chromium getestet, am iPhone offen).
- **v129** (2026-12-18, in `main`): Paket 34 Alles zählt. Regel 5 der Standardwelt, Regel 3 der anderen Welten. Viel Neues entsteht nacheinander, ein Keim in Heute zeigt, was heute zählt. Schreibfeld: gemessen wird die Zeile mit dem Cursor, mit Platz für die Vorschlagsleiste (am iPhone offen).
- **v128** (2026-12-17, in `main` am 2026-12-18): Die Pille in Heute ist zweigeteilt. Der Kreis hakt direkt ab, der Name merkt vor. Das Schreibfeld bleibt beim Tippen über der Tastatur (nur in Chromium getestet, am iPhone offen).
- **v125** (2026-12-12): Paket 30 Vorhaben des Tages, freigegeben vor dem Test am iPhone. Der Nutzer plant einen Tag damit und meldet sich. Regel 4 der Standardwelt, Regel 2 für Zauberland, Urzeit und Meer. 262 Logik-Tests und 21 Browser-Tests grün.
- Ich benutze die App seit einigen Tagen im Alltag. Ein Eintrag dauert unter einer Minute, die Arbeitsweise passt. Ziel jetzt: ein Stand, der im Alltag nicht stört.
- Sicherung: Der ganze Verlauf liegt auf GitHub, in `main` und in allen Arbeitsbranches (Stand 2026-12-11: 34, alle vollständig in `main` enthalten).

## Weg zur 1.0 (entschieden, Nutzer, 2026-12-11)
- **Für wen:** erst einmal für mich und eine Person im Haushalt.
- **Vor die 1.0:** alles, was die Karte noch einmal verändert oder das Grundprinzip ändert, dazu ein ruhiger Start.
- **Neu (Nutzer, 2026-12-19):** 27 Berge und Hügel und 28 Tiere und Dinge im neuen Stil kommen jetzt, vor 29, 31 und 32.
- **Reihenfolge (Nutzer, 2026-12-11):** 33 Ruhiger Start (fertig, v123), 30 Vorhaben des Tages (in `main`, v128, Test am iPhone steht aus), 34 Alles zählt (v129, Nutzer 2026-12-18), 26 Drumherum wächst (v135, in `main` am 2026-12-19, Test am iPhone steht aus), dann 29 Meer wie Urzeit, 31 Onboarding als Pflicht, zum Schluss 32 die 1.0 einfrieren. Start und Vorhaben-Modus sind mir gerade am wichtigsten.
- **Nach der 1.0:** Verschönerung. 28 Tiere und Dinge im neuen Stil, 23 Bewegung, 24 Umzug als Vorgang, Wetter, Bauwerke wachsen weiter.
- **Vorschlag, noch nicht entschieden:** Ab der 1.0 ordnen sich bestehende Welten nicht mehr neu. Eine neue Regel gilt dann nur so, dass Bauwerke, Wege und Tiere an ihrem Platz bleiben.
- **Was ein Update mit einem Bauwerk macht:** Ein Bauwerk ist ein nummerierter Platz (`bauwerk-N`), der Fortschritt gehört zum Platz. Mit einer neuen Regel wird die Welt beim nächsten Start neu berechnet (`hebeRegelAn`). Ein Steg ohne Wasser im Gebiet wird ein Bauwerk, das auf Land passt, gleich weit gebaut. Am iPhone bestätigt: Das Steghaus wurde ein Kornspeicher.

## Pakete, die noch kommen
| Nr. | Paket | Inhalt | Modell | Fertig, wenn |
|---|---|---|---|---|
| 29 | Meer wie Urzeit | Viel mehr Meerestiere, viel weniger Insel und Land, kleinere Startinsel. Vor dem Bau klären: wie viel Land, welche Tiere neu, was aus den Bauwerken an Land wird | Opus 5.5 | das Meer sich wie Meer anfühlt |
| 31 | Onboarding als Pflicht | Beim ersten Öffnen nicht überspringbar, nur die Vorhaben dürfen auf später, mit Hinweis, dass die Welt Vorhaben braucht. Bis dahin bleibt "Später" in allen Schritten | Sonnet 5.5 | eine zweite Person die App ohne Hilfe einrichtet |
| 32 | 1.0 einfrieren | Sichern, Einspielen und Update am iPhone ganz durch, Prüfliste leer, Regel für bestehende Welten festhalten | Opus 5.5 | die zweite Person die App eine Woche benutzt hat |
| 23 | Bewegung | Laufzyklen, Kopf und Schwanz, Fressen, Trinken, Schlafen, Schwimmen, Fliegen je nach Tier und Welt. Vor dem Bau klären: welche Tiere zuerst, wie viele Bilder, Herden, was die Bildrate verträgt | Opus 5.5 | Tiere sich wie Tiere bewegen |
| 24 | Umzug als Vorgang | Statt Aufdecken eine kurze Baustelle von ein paar Stunden, bevor die neue Welt steht. Dabei die Bildrate direkt nach dem Umzug (2 Bilder pro Sekunde, vermutlich weil alle Böden und Lichtkarten auf einmal gebaut werden) | Opus 5.5 | der Umzug sich wie ein Vorgang anfühlt und nicht ruckelt |

## Offen
- **Neuer Grafikstil und Glanz am iPhone** (Paket 28, v138 bis v143): Glanz morgens, mittags und abends ansehen, Bildrate am Tag messen. alle vier Welten ansehen, besonders Einhorn, Wölfe, Felsen der Urzeit. Seit v142 auch Bäume, Palme und Bauphasen. Die freien Bäume der Lichtung und der Wald bleiben bewusst gröber, passend zum Boden. Das erste Zeichnen aller Sprites dauert länger (Standardwelt etwa 130 statt 80 ms in Chromium), danach aus dem Zwischenspeicher.
- **Alles zählt am iPhone** (Paket 34, v129): Aufbau nach dem Update ansehen (etwa 6 Stunden, beim Öffnen weiter), Keim in Heute, Tempo im Alltag. Gemessen mit erfundenen Daten: typischer Tag (Stimmung, ein Vorhaben, manchmal ein Gedanke) etwa 49 Tage je Gebiet statt 91, sehr volle Tage 46 statt 29.
- **Erinnerungen ruhiger am iPhone** (v136): eine Frage am Tag, "Heute nicht" ruht drei Tage, Wochenwert, Schalter "Fragen auf der Karte". Nur in Chromium getestet.
- **Drumherum und Schreibfeld am iPhone** (v132 bis v135): Schreibfeld ab der fünften Zeile und beim Wechsel der Frage, Keim mit Erklärung, Schneise ohne halbe Kronen, Drumherum um Höfe, Hütten und Stege, einmalige Neuordnung kleiner Dinge und Bäume. Nur in Chromium getestet.
- **Start noch weicher** (Nutzer, 2026-12-11): "klappt schon ganz gut", später gern noch etwas glatter. Größter Rest ist der Aufbau der Böden je Gebiet (siehe "Start" unten).
- **Vorhaben des Tages am iPhone** (Paket 30): einen Tag damit planen, Schalter und die drei Stufen prüfen. Fertig, wenn das geklappt hat und es ohne Modus ruhig bleibt.
- **Am iPhone prüfen:** alles in der Prüfliste (Artefakt oben). Dort stehen auch die offenen Blicke auf 15, 15b, 21, 21d, 21e, 21f und 25.
- **Aus 25:** Steinbrücke quer ist schlicht. Eine Brücke steht manchmal neben der Plankenbrücke eines Wegs. Stege bringen ihren kleinen Teich mit, am Ufer wirkt das wie ein zweiter Teich. Sehr selten (etwa 6 von 7.300 Bauwerken) findet eine Brücke keinen Platz und steht trocken.
- **Aus 21e:** Kleine Pflanzen mit eigenem Tümpel stehen auf der Wiese, wenn kein Wasser nah ist. Entscheidung nach dem Blick am iPhone.
- **Bruch im Nebel bei Zoom 6** (Zauberland, Screenshot 2026-12-10): harter senkrechter Sprung im Nebel am Rand eines Gebiets. In Chromium nicht nachgestellt. Vor dem Bau die Stelle mit mir bestimmen.
- **Der Strich am Leuchtturm** (Bild nach 21e) ist nicht wieder aufgetaucht. Falls doch, melde ich mich.
- **Wartet auf mich:** die Fragesätze beim Tagesvorschlag, die Symbolliste zum Prüfen durch eine andere KI.
- **Bildrate:** am iPhone 25 bis 32 Bilder pro Sekunde, je nach Stand gemessen. Wenig Luft nach oben, jedes Paket mit mehr Dingen auf der Karte daran messen.
- Glas auf älteren iPhones nicht geprüft. `touch-action` und `gesturestart` nicht in der WebKit-Doku nachgelesen, funktionieren am iPhone.
- Name bleibt Lichtung. Marke und Domain ungeprüft.

## Ideen, noch keinem Paket zugeordnet
- **Wetter** als großes Thema. Offen, was es zeigt und ob es mit echtem Wetter oder Stimmung zu tun hat.
- **Bauwerke wachsen weiter:** über lange Zeit größer werden, Ausbaustufen. Für die Zeit nach der 1.0.
- **Urzeit passend zur Welt:** Pflanzenfresser in kleinen Herden, Gebiete öffnen sich über Tiere statt über Höhlen und Nester.
- **Viele Vorhaben:** ab etwa zehn in drei Spalten, dann nur mit Symbol. Vorher klären, wie man den Namen erfährt und was im Raster passiert.
- **Weitere Landschaftsarten** wie Vulkan in der Standardwelt. Brauchen eine neue Regelversion.
- **Story überarbeiten,** wenn die neuen Grafiken da sind.

## Wie die App gebaut ist
Kurz und zum Nachschlagen. Die Gründe und alle Einzelheiten stehen im Archiv unter dem genannten Abschnitt.

- **Daten** (`src/data/`): Stand mit Einträgen je logischem Tag, Vorhaben, Merkern in der Meta. Sicherungsformat 2, Rundreise in allen Welten getestet. Zieldatei für Vorhaben (`art: ziele`). Einspielen an allen Stellen über `src/ui/einspielen.js`, mit Rückfrage zur Welt. "Ganz von vorn anfangen" im Fach Sichern. Archiv: Daten, Namen und Texte (Einspielen).
- **Tagesgrenze** 4 Uhr (`logischerTag` in `src/growth/tag.js`). Nachträge zählen für ihren Tag.
- **Wachstum** (`src/growth/welt.js`, `katalog.js`): immer 5 Baustellen (Bauwerk, zwei Pflanzen, Tier, Überraschung). Seit Regel 5 (Paket 34) je ein Schritt für Vorhaben, Gedanke und Stimmung (`quellenVon`), jede Art mit eigenen Anteilen (`QUELLEN`: Vorhaben 60 % Bauwerk, Gedanke 60 % Pflanzen, Stimmung 40 % Überraschung), Zufall nach Datum und Art. Bis Regel 4 jede Aktivität ein Schritt, höchstens 3 am Tag, fester Zufall nach Datum (FNV-1a, mulberry32). Nach 3 Bauwerken baut der Platz einen Pfad, am Morgen danach ist das nächste Gebiet offen. Kataloge sind je Regelversion eingefroren. Archiv: Wachstum, Alles wächst.
- **Aufbau** (`src/growth/aufbau.js`, Paket 34): nur Anzeige. Merker `aufbau` je Welt in der Meta (gesehen, reihe, start, dauer). Bis 3 neue fertige Dinge erscheinen sofort, mehr entsteht nacheinander, 20 Minuten je Ding, höchstens 6 Stunden, weiter beim Öffnen der Karte. Nach dem Heben auf eine neue Regel gilt die Welt von vorher als gesehen. `ersetzeStand` (Einspielen, Beispieldaten) löscht den Merker, alles steht sofort. Ein Umzug zeigt alles sofort (eigener Merker je Welt), der Umzug als Baustelle bleibt Paket 24.
- **Regeln:** Standardwelt Regel 5 (Regel 4 mit Quellen, Regel 4 ist Regel 3 mit Orten), andere Welten Regel 3 (Regel 2 mit Quellen). `hebeRegelAn` hebt Welten beim Start auf die aktuelle Regel. Start pro Person zufällig an Land, Wald lichtet sich nach dem Onboarding. Archiv: Alles wächst, Sinn der Orte.
- **Weltkarte** (`src/growth/weltkarte.js`): eine feste große Karte je Welt, Gebiete von 18 x 15 Kacheln, Art aus dem Gelände. Archiv: Wachstum (Regel 2), Welten, Urzeit echt, Meer, Inseln und Wege.
- **Orte** (`src/growth/orte.js`, `ORT` für alle 138 Bauwerke): harte Orte (über Wasser, Ufer, Küste, im Wasser, Teer) und weiche (Höhe, Tal, Wald, Fels, offen). Was in einem Gebiet entsteht, hängt vom Gelände ab. Archiv: Sinn der Orte.
- **Platzierung** (`src/canvas/plaetze.js`, `PLATZIERUNG`, `PLATZIERUNG_ORTE`): Bauplätze, Wege, Felder nur an Scheune, Kornspeicher und Bienenhaus, Brücken quer über Flüsse (`src/sprites/bruecken.js`). Archiv: Platzierung und Tierbewegung, Sinn der Orte.
- **Welten:** Lichtung (Standard), Zauberland, Urzeit, Meer. Jede mit Katalog, Karte, Farben, Nebel, Stimmungswörtern, eigenen Grafiken. Umzug im Fach Welt, frühere Welten bleiben gemerkt (`wachstum.frueher`). Archiv: Welten, Weltwahl und Umzug, Urzeit, Urzeit echt, Meer, Inseln und Wege.
- **Karte** (`src/canvas/karte.js` und Nachbarn): Canvas mit Boden, Dingen, Licht und Nebel in Ebenen, Zoom und Verschieben über erschlossene Fläche, Doppeltippen zurück zur Baustelle. Archiv: Karte: Zoomen und Verschieben.
- **Licht und Zeit** (`sonne.js`, `tageszeit.js`, `licht.js`): Sonnenstand nach NOAA und Meeus für 51 Grad Nord, fließende Tageszeit, Schatten, Nacht mit Mond in echter Phase, Lichtinseln an Fenstern, Laternen und Feuern. Jahreszeit nach Kalender mit langsamen Übergängen, Schnee ab Ende November. Archiv: Jahreszeiten und Tageszeit, Licht.
- **Boden, Wasser, Bäume** (`boden.js`, `src/sprites/krone.js`): Wiese als Farbreihe mit Büscheln und Blumen, Wasser als Tiefenreihe mit Uferkante je Welt, Bäume in Schichten, die mit dem Alter der Gebiete wachsen. Archiv: Farben und Boden, Ufer und Wasser, Bäume.
- **Grafiken** (`src/sprites/`): alles als Pixel-Grafik im Code, 32 px, mit Kontur. Werkzeuge `tools/zeige-*.mjs` für Bilder. Archiv: Stil.
- **Tiere** (`src/canvas/bewegung.js`): Arten mit erlaubtem Boden, Zuhause sichtbar, Schlaf nach Tag- oder Nachtaktivität, Wassertiere nur im Wasser. Archiv: Tiere ziehen über die Karte.
- **Antippen** (`src/growth/sprechen.js`): Schild mit Namen, Sprechblase mit Geräusch, stoischem Gedanken, belegtem Zitat, Witz oder Rätsel, Fundstücke aus eigenen Einträgen. Seit v127 hängen Schild und Blase an ihrem Ding und wandern beim Verschieben und Zoomen mit (`karte.beiJedemBild`, `karte.aufSchirm`, Anker beim Tipp). Verschieben schließt sie nicht mehr, nur ihre Zeit, ein anderes Ding oder ein Tipp ins Leere nach 3,5 s (`BLASE_RUHT` in `src/views/ort.js`) (Nutzer, 2026-12-12). Archiv: Lebendige Karte, Schild und Stimmen.
- **Eintragen** (`src/views/eintragen.js`, Reiter "Heute"): Stimmung, Vorhaben, Nicht vergessen, Gedanke mit Gedankenanstoß (39 Schreibanlässe). Seit v126 schrumpft der Gedankenanstoß zum Zeichen, sobald ohne Frage geschrieben wird (Klasse `geschrieben`), und Tagname und "Zu heute" stehen in einer Zeile. Sofort gespeichert, kein Speichern-Knopf, "Fertig" führt zur Karte. Archiv: Eintragen, Schreibanlässe.
- **Vorhaben des Tages (Paket 30)** (`src/growth/tagesplan.js`): Schalter im Fach Vorhaben (Rückblick). Gespeichert als freiwilliges Feld `tagesplan: {an?, tage: {Tag: [ids]}}` neben den Einträgen, in IndexedDB unter `werte/tagesplan`, mit in der Sicherung, Format 2 bleibt, alte Sicherungen laufen ohne Feld. Die Welt liest es nie. "Ja" beim Tagesvorschlag und "Ja, mach ich" bei einer Erinnerung schreiben auch ohne Modus in den Tagesplan (die Merker in der Meta bleiben für die Fragen), Eintragen liest nur den Tagesplan. Mit Modus: einmal am Tag auf der Karte "Was nimmst du dir heute vor?" (Merker `planFrage`), solange heute nichts vorgemerkt ist. Seit v126 (Wunsch des Nutzers, 2026-12-12) kein Umschalter mehr: heute hat ein Vorhaben mit Modus drei Stufen, erster Tipp Schimmer (vorgenommen), zweiter Tipp Haken (getan), dritter Tipp leer. "Nicht vergessen" und vergangene Tage bleiben beim Haken. Vorwärts bis 7 Tage, dort nur die Vorhaben (keine Stimmung, kein Gedanke), ein Tipp schimmert. Zeichen ist nur der Schimmer (`.chip.vor`), kein Haken, keine Stecknadel (Nutzer, 2026-12-11). Abends schimmert, was noch offen ist. Vergangene Tage fallen beim nächsten Schreiben weg, nichts wird übertragen. Ausschalten löscht nichts.
- **Tagesvorschlag und Erinnerung** (`src/growth/vorschlag.js`): erst "Nicht vergessen" mit Haken (ja, mach ich), zZz (90 Minuten später) und X (heute nicht), dann eine Aktivität. Seit v136 höchstens eine Frage am Tag (`frageDesTages`, Merker `frageHeute` in der Meta): die erste gezeigte bleibt die einzige, beantwortet oder abgehakt ist bis morgen Ruhe, zZz zählt nicht als Antwort. X bei einer Erinnerung ruht drei Tage (`erinnerungRuht`). Was die Woche (ab Montag) schon `proWoche` mal hatte, kommt nicht mehr. `kartenFragenAus` in der Meta stellt alles ab, nicht in der Sicherung. Archiv: Tagesvorschlag, Namen und Texte (Erinnerung).
- **Rückblick** (`src/views/rueckblick.js`): Wochenraster mit Punkten, Tagesfenster, Rückschau ("Vor einem Monat"), Einstellungen als Gruppe (Vorhaben, Welt, Stimmung, Sichern). Archiv: Rückblick, Feinschliff nach der ersten Benutzung.
- **Stimmung** (`src/ui/stimmungswahl.js`): fünf Zeichenreihen und fünf Wortreihen, getrennt wählbar. Archiv: Stimmungs-Set.
- **Symbole:** Phosphor Icons (MIT), 151 Symbole, deutsche Schlüssel für immer. `symbolliste.js` ist die Quelle, `bibliothek.js` wird mit `tools/baue-bibliothek.mjs` erzeugt. Archiv: Symbol-Bibliothek.
- **Onboarding** (`src/views/onboarding.js`, `src/ui/geschichte.js`): Story mit sieben Szenen und wachsender Hütte, Zoom zum Planeten, Weltwahl als Planeten, Stimmung, Vorhaben auf drei Wegen (von Hand, Text einfügen, Prompt für die eigene KI). Archiv: Onboarding, Namen und Texte.
- **Oberfläche:** Glas ohne `backdrop-filter` auf der Karte (Safari zog nicht mit), Farben je Welt, Schriften Cormorant Garamond und Figtree (lokal in `fonts/`). Reiter Karte, Heute, Rückblick. In der Home-App hängt die App fest an den Rändern, die Reiterleiste läuft in den unteren Streifen aus (iOS zeichnete dort bis 2026-12-11 nichts). Seit v124: Reicht die Seite bis an den unteren Rand (Klasse `volle-hoehe`, `src/main.js`), stehen die Reiter mit `env(safe-area-inset-bottom)` plus 16 px Luft darüber, wie früher über dem Streifen. Am 2026-12-11 bemerkt: die Reiter lagen plötzlich auf dem Home-Balken, Ursache vermutlich eine Änderung in iOS, nicht geprüft. Archiv: Stil, Platzierung und Tierbewegung (Oberfläche), Nachträge aus der Benutzung.
- **Start (Paket 33):** Die vier Schriften sind in `index.html` vorgeladen. Karte, Datum, Knopf und Hinweise sind unsichtbar, bis das erste Bild der Karte steht (`karte.nachBild`) und die Schrift da ist (`src/ui/schrift.js`, höchstens 300 ms), dann blenden sie zusammen in 0,5 s ein, die Aura danach (Klasse `gestartet` am `<html>`). Die Planeten im Fach Welt zeichnen sich erst, wenn sie zu sehen sind (`planetBild(id,{spaet:true})`). Die Karte wird nur neu aufgebaut, wenn sich die Welt geändert hat (Kennung aus Tag, Welt und Ergebnis von `berechneWelt`), sonst bleibt sie bei der Rückkehr, wo sie war. Gemessen, vierfach gedrosselt: Karte stand vorher nach 4,9 s, jetzt nach 3,6 s, ungedrosselt nach 0,9 statt 1,4 s. Der Rest ist der Aufbau der Böden je Gebiet; schneller ginge nur mit einem tieferen Umbau.
- **Drumherum (Paket 26)** (`src/growth/drumherum.js`, `src/sprites/drumherum.js`): nur Zeichnung, aus Name und Tagen seit `fertigAm` (das Geschenk: Alter des Gebiets), kommt nur dazu. Hof (Scheune, Kornspeicher): Zaun ums Feld, nach 21 und 42 Tagen Obstbäume, nach 70 ein Streifen breiteres Feld. Bienenhaus: Bienenkörbe, Obstbaum, breiteres Feld. Hang (Hütte mit Kamin, Berghütte): Holzstapel, nach 28 Tagen ein Beet, Schäferhütte statt Beet ein Gatter mit Schaf. Ufer (Steg, Steg am Fluss, Bootshaus): Netze, nach 28 Tagen Fässer (Stege haben ihr Boot schon). Fischerhütte: Boot im Wasser, nach 35 Tagen Holzstapel (Netze und Fass hat sie schon). Platz: `planeHof` in `plaetze.js` hält neben jedem solchen Haus Spalten zu zwei Kacheln frei (erst direkt daneben, dann eine weiter, zur Not schräg vor der Ecke), beim Hof einen Streifen außen am Feld, beim Ufer eine Kachel Wasser. Nur nach Gelände und Namen, nie nach Fortschritt, darum muss später nichts weichen. Wege, kleine Plätze und Bäume aus Wald und Saum (`vorBauplatz`) halten Abstand. In den Beispielwelten bekommen etwa drei von vier dieser Häuser Platz, in Welten mit viel Wald und Wasser weniger. Andere Welten bleiben vorerst ohne (Paket 28 und 29).
- **Bäume vor Bauplätzen (Paket 33):** Bäume aus Wald und Saum liegen im Bodenbild, also unter Bauwerken und Feldern. Ein solcher Baum fehlt, wenn er vor einem Bauplatz oder in dessen Feld steht und seine Krone hineinragt (`vorBauplatz` in `boden.js`), auch bei leeren Plätzen, damit später nichts verschwindet. Etwa 2 bis 9 Prozent der Bäume. Prüfsummen unverändert. Die freien Bäume der Lichtung (`mitBaeumen`) liegen bei den Dingen und waren schon richtig sortiert.
- **Berge und Hügel (Paket 27)** (`bergFeld` und Nachbarn in `boden.js`, `rohHoehe` und `felsig` in `weltkarte.js`): nur Zeichnung. Die Höhe der Karte auf einem groben Raster, daraus Licht von oben links (fest, die Tageszeit macht die Lichtschicht). Wiese mit Farbreihe rückt am Hang eine Stufe heller oder dunkler, Steppe wird heller oder dunkler gemischt. Fels (`FELS`, fünf Töne je Art: granit, zauber, basalt, sandstein, kreide, klippe) mit Beulen nach dem Wert, nach dem die Karte Fels setzt, Geröll, Moos, Schnee ab Höhe .79 (nicht in Urzeit und Meer). Stufen je .06 Höhe ab .64, darunter eine Wand von 6 Einheiten (12 px) und 2 Einheiten Schatten. Lava, Teer und Eiswall behalten ihre alte Zeichnung. Helle Felstöne (`FELS_OBEN`) bekommen im Winter Schnee (`jahreszeitfarben.js`). Der Aufbau eines Gebiets mit Hang kostet etwa 10 Prozent mehr.
- **Update:** Service Worker mit `skipWaiting` und `clients.claim`, holt beim Ablegen frisch vom Server, Knopf "Auf neue Version prüfen" im Fach Sichern. Archiv: Feinschliff nach der ersten Benutzung.
- **Werkstatt:** nur im Arbeitsstand-Artefakt und in Tests (Merker `lichtung-werkstatt` plus `?werkstatt`, `src/data/testhaken.js`): Beispieldaten, Uhr und Jahreszeit, Bildrate.

## Dateien
`index.html`, `manifest.webmanifest`, `sw.js`, `styles/`, `fonts/`, `icons/`. In `src/`: `main.js`, `views/` (Ansichten), `canvas/` (Karte, Boden, Licht, Bewegung, Plätze), `sprites/` (Grafiken je Welt), `ui/` (Bausteine der Oberfläche), `data/` (Speicher, Sicherung, Beispieldaten), `growth/` (Wachstum, Katalog, Karte, Orte, Texte). `tests/` mit Logik- und Browser-Tests, `tools/` mit Cache-Prüfung, Bildwerkzeugen und Übergabe-Helfern, `pakete/` für die Paketübersicht, `docs/` für Entwicklung und Archiv. `CREDITS.md` führt Schriften, Symbole und Lizenzen, `ANLEITUNG.md` ist die Kurzanleitung.
