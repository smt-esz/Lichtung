Paket 2: Daten.

- `modell.js`: Aufbau eines Stands (Aktivitäten, Einträge pro Tag, `wachstum` mit Regelversion), Prüfung.
- `speicher.js`: IndexedDB auf dem Gerät, ein Datensatz pro Tag.
- `format.js`: Sicherungsdatei mit `formatVersion` und Umstellschritten für spätere Versionen.
- `ziele.js`: Zieldatei (welche Aktivitäten die App anbietet), Format steht oben in der Datei.
- `teilen.js`: Sicherung über das Teilen-Menü oder als Download herausgeben, Datei wählen.
- `beispiel.js`: erfundene Beispieldaten für Tests und die Werkstatt.

Tests: `node --test tests/daten.test.mjs tests/wachstum.test.mjs` und `node tests/browser.mjs` (Chromium über Playwright).
