Paket 3: Wachstumslogik. Nur Logik, keine Grafik. In Node testbar ohne Browser.

- `zufall.js`: fester Zufall (FNV-1a als Startwert, mulberry32), feste Mischung, Auswahl nach Gewicht. Kein `Math.random`.
- `tag.js`: Tagesgrenze 4 Uhr (`logischerTag`), Tage weiterzählen im lokalen Kalender.
- `katalog.js`: Regel 1 mit den fünf Plätzen, Gewichten, Dingen, Schritten und Stufen. Eingefroren, Änderungen nur als neue Regelversion.
- `welt.js`: `berechneWelt(stand, heute)` rechnet die Welt aus den Einträgen. `weltAlsText` für die Werkstatt.

Ergebnis von `berechneWelt`:
`{heute, regelVersion, gebiete:[{nr, art, name, geoeffnetAm}], aktuellesGebiet, baustellen:[5 x {id, platz, art, name, gebiet, schritte, noetig, stufe, stufeName, begonnenAm, inArbeit}], fertig:[{id, platz, art, name, gebiet, begonnenAm, fertigAm}], inArbeit:[platz], schritteGesamt}`

Die ids (`bauwerk-0`, `pflanze-a-3`) sind fest. Paket 4 und 5 können daraus den Platz in der Landschaft ableiten.
Zahlen wie `schritte` sind nur für Logik und Werkstatt da, nie für die Landschaft.

Tests: `node --test tests/wachstum.test.mjs`
