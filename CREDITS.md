# Quellen und Lizenzen

## Schriften (selbst eingebunden, kein Abruf von Google)
- **Cormorant Garamond**, SIL Open Font License 1.1. Dateien über das npm-Paket `@fontsource/cormorant-garamond` 5.3.1 (Latin-Teilmenge, Schnitte 600 und 700). Lizenztext: `fonts/OFL-Cormorant-Garamond.txt`.
- **Figtree**, SIL Open Font License 1.1. Dateien über das npm-Paket `@fontsource/figtree` 5.3.1 (Latin-Teilmenge, Schnitte 400 und 600). Lizenztext: `fonts/OFL-Figtree.txt`.

## Grafiken
Alle Pixelgrafiken (Landschaft, Icons, Himmelszeichen) sind selbst im Code bzw. per Skript gezeichnet. Keine fremden Bilddateien.

## Symbole für Aktivitäten (seit Paket 7b)
- **Phosphor Icons**, MIT-Lizenz, Copyright (c) 2023 Phosphor Icons. Quelle: npm-Paket `@phosphor-icons/core` 2.1.1 (Phosphor ist ein Projekt von Helena Zhang und Tobias Fried, laut Projektseite phosphoricons.com, hier nicht nachgeprüft). Verwendet wird das Gewicht "light". Der Lizenztext steht in `src/ui/LICENSE-Phosphor-Icons.txt`, die Datei `LICENSE` des Pakets, wörtlich kopiert.
- Eingebaut sind 148 Symbole in `src/ui/bibliothek.js`. Die Datei wird mit `tools/baue-bibliothek.mjs` aus den SVG-Dateien des Pakets erzeugt, die Auswahl steht in `src/ui/symbolliste.js`. Geändert wird nur die Genauigkeit der Zahlen (eine Nachkommastelle statt zwei). Die Formen sind unverändert.
- Die deutschen und englischen Stichwörter in `src/ui/symbolliste.js` sind selbst geschrieben und gehören nicht zu Phosphor.
- Geprüft und nicht verwendet: Lucide (ISC) und Tabler Icons (MIT). Der Stilvergleich fiel auf Phosphor.
- Die sieben selbst gezeichneten Symbole aus Paket 7 sind durch Phosphor-Symbole ersetzt. Ihre Schlüssel (`gitarre`, `yoga`, `radfahren`, `lesen`, `putzen`, `bad-putzen`) gibt es in der Bibliothek weiter, `fruehstueck-vorbereiten` zeigt über einen Alias auf `fruehstueck`.
