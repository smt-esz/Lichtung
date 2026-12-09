/* Prompt-Generator: Text, den man bei der eigenen KI einfügt, um die Ziele auszuhandeln.
   Am Ende gibt die KI einen Codeblock im Format der Zieldatei aus, der in der App unter "Text einfügen" landet.
   Reine Funktion, kein DOM. Die Symbolschlüssel kommen aus der Bibliothek, damit nur Schlüssel genannt werden, die es gibt. */
import {SYMBOLE} from './symbolliste.js';

/* Beispiel im Prompt. Der Test prüft, dass `leseZiele` es liest und alle Schlüssel existieren. */
export const BEISPIEL={
  app:'lichtung',art:'ziele',formatVersion:1,
  aktivitaeten:[
    {name:'Gitarre',symbol:'gitarre'},
    {name:'Yoga',proWoche:3,symbol:'yoga'},
    {name:'Frühstück vorbereiten',bereich:'nicht-vergessen',symbol:'fruehstueck'}
  ]
};

/* Kurzform der Symbolliste: Schlüssel und die ersten drei deutschen Stichwörter. Eine Zeile pro Symbol. */
export function symbolZeilen(){
  return SYMBOLE.map(s=>`${s.k}: ${s.de.slice(0,3).join(', ')}`);
}

export function zielPrompt(){
  return [
`Du hilfst mir, meine Vorhaben für eine ruhige Gewohnheits-App namens Lichtung auszuhandeln. In der App tippe ich jeden Tag an, was ich getan habe, und eine Landschaft wächst langsam mit. Es gibt keinen Druck, keine Serien und keine Strafen.`,
``,
`So gehst du vor:`,
`1. Frag mich nach dem, was mir wichtig ist, und stell immer nur eine Frage auf einmal. Dränge nicht.`,
`2. Schlag lieber wenige Vorhaben vor, etwa 3 bis 8. Kurze, alltägliche Namen mit höchstens 25 Zeichen wie "Gitarre", "Spazieren", "Bad putzen".`,
`3. Frag, ob ein Vorhaben eine Zahl pro Woche haben soll (zum Beispiel 3 mal pro Woche). Das ist freiwillig.`,
`4. Etwas, woran ich nur denken muss und das keine Gewohnheit ist, kommt in den Bereich "nicht-vergessen". Frag ruhig einmal nach, ob es so etwas gibt (zum Beispiel etwas, das am Abend vorher vorbereitet werden muss). Es ist in Ordnung, wenn es nichts gibt.`,
`5. Bevor du das JSON ausgibst, fass die Liste kurz in Worten zusammen und frag, ob sie so passt oder ob etwas fehlt oder geändert werden soll. Gib das JSON erst nach meiner Antwort aus.`,
`6. Wenn wir uns einig sind, gib genau einen Codeblock mit dem JSON aus. Davor höchstens ein ruhiger Satz. Nach dem Codeblock folgt kein weiterer Text.`,
``,
`Format des JSON:`,
`- "app": immer "lichtung", "art": immer "ziele", "formatVersion": immer 1.`,
`- "aktivitaeten": eine Liste. Die Reihenfolge ist die Reihenfolge in der App.`,
`- Jeder Eintrag hat "name" (Pflicht, kurz und alltäglich, höchstens 25 Zeichen) und freiwillig: "bereich" (nur "aktivitaet" oder "nicht-vergessen", Standard "aktivitaet"; bei normalen Vorhaben lässt du "bereich" weg), "proWoche" (eine ganze Zahl von 1 bis 7) und "symbol".`,
`- Für "symbol" nimm nur einen Schlüssel aus der Liste unten. Passt keiner, lass "symbol" einfach weg. Erfinde keine Schlüssel.`,
``,
`Beispiel:`,
'```json',
JSON.stringify(BEISPIEL,null,2),
'```',
``,
`Symbolschlüssel (Schlüssel, danach Stichwörter):`,
...symbolZeilen()
  ].join('\n');
}
