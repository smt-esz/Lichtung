/* Erzeugt src/ui/bibliothek.js aus src/ui/symbolliste.js und den SVG-Dateien von Phosphor Icons (Weight "light").
   Aufruf: node tools/baue-bibliothek.mjs <Ordner mit assets/light>
   Den Ordner liefert das npm-Paket @phosphor-icons/core (Version 2.1.1): npm pack @phosphor-icons/core, entpacken, package/assets/light.
   Gerundet wird auf eine Nachkommastelle. Bei 256 Einheiten pro Symbol und 24 Pixeln Anzeige ist das unsichtbar. */
import {readFileSync,writeFileSync} from 'node:fs';
import {SYMBOLE} from '../src/ui/symbolliste.js';

const ordner=process.argv[2];
if(!ordner){console.error('Ordner mit den Phosphor-Dateien (assets/light) angeben.');process.exit(1)}

const runde=s=>s.replace(/-?\d*\.\d+/g,z=>{const r=Math.round(parseFloat(z)*10)/10;return String(r)});
const pfade={};
for(const s of SYMBOLE){
  const svg=readFileSync(`${ordner}/${s.phosphor}-light.svg`,'utf8');
  const innen=svg.replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>[\s\S]*$/,'').trim();
  const einzel=innen.match(/^<path d="([^"]+)"\/>$/);
  if(einzel)pfade[s.k]=runde(einzel[1]);
  else pfade[s.k]=innen.replace(/ d="([^"]+)"/g,(_,d)=>` d="${runde(d)}"`).replace(/ (cx|cy|r|x|y|width|height|x1|x2|y1|y2)="([^"]+)"/g,(_,a,v)=>` ${a}="${runde(v)}"`);
}
const zeilen=Object.entries(pfade).map(([k,v])=>`  ${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n');
writeFileSync(new URL('../src/ui/bibliothek.js',import.meta.url),
`/* ERZEUGT mit tools/baue-bibliothek.mjs, nicht von Hand ändern. Quelle: Phosphor Icons 2.1.1, Weight "light", MIT-Lizenz (Text in LICENSE-Phosphor-Icons.txt neben dieser Datei, Quelle in CREDITS.md).
   Raster 256 x 256, gefüllte Umrisse. Wert ohne "<" ist der Pfad d eines einzelnen path, sonst fertiges SVG-Innere. */
export const PFADE={
${zeilen}
};
`);
console.log(Object.keys(pfade).length,'Symbole');
