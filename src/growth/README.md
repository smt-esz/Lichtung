Paket 3: Wachstumslogik. Nur Logik, keine Grafik. In Node testbar ohne Browser.

- `zufall.js`: fester Zufall (FNV-1a als Startwert, mulberry32), feste Mischung, Auswahl nach Gewicht. Kein `Math.random`.
- `tag.js`: Tagesgrenze 4 Uhr (`logischerTag`), Tage weiterzählen im lokalen Kalender.
- `katalog.js`: Regel 1 mit den fünf Plätzen, Gewichten, Dingen, Schritten und Stufen. Seit Paket 4 dazu Regel 2 mit eigenen Dingen pro Gebietsart (Küste, Schneeberge, Feld usw.). Eingefroren, Änderungen nur als neue Regelversion. Seit Paket 34 zählt Regel 5 (Standard) und 3 (andere Welten) je Art von Check-in einen Schritt (`QUELLEN`).
- `weltkarte.js` (Paket 4, Teil von Regel 2): die feste Weltkarte. `gelaende(x, y)` sagt, was an einem Punkt liegt (Fluss, See, Meer, Schnee, Feld, Wald ...), `zellenArt(gx, gy)` gibt die Art eines Gebiets, `lageDerWelt(n)` die Lage der ersten n Gebiete. Wer daran rechnet, ordnet bestehende Welten um: nur als neue Regelversion.
- `aufbau.js` (Paket 34): nur für die Anzeige. Kommt viel Fertiges auf einmal dazu, zeigt die Karte es nacheinander (Merker `aufbau` in der Meta).
- `welt.js`: `berechneWelt(stand, heute)` rechnet die Welt aus den Einträgen. `weltAlsText` für die Werkstatt. `hebeRegelAn` stellt eine Welt nach Regel 1, die noch im ersten Gebiet ist, auf Regel 2 um (dort sind beide gleich).

Ergebnis von `berechneWelt`:
`{heute, regelVersion, gebiete:[{nr, art, name, geoeffnetAm}], aktuellesGebiet, baustellen:[5 x {id, platz, art, name, gebiet, schritte, noetig, stufe, stufeName, begonnenAm, inArbeit}], fertig:[{id, platz, art, name, gebiet, begonnenAm, fertigAm}], inArbeit:[platz], schritteGesamt}`

Die ids (`bauwerk-0`, `pflanze-a-3`) sind fest. Paket 4 und 5 können daraus den Platz in der Landschaft ableiten.
Zahlen wie `schritte` sind nur für Logik und Werkstatt da, nie für die Landschaft.

Tests: `node --test tests/wachstum.test.mjs` (bis Regel 4), `tests/alleszaehlt.test.mjs` (Regel 5 und Aufbau)
