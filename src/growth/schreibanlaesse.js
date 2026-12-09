/* Schreibanlässe für den Gedanken zum Tag (Paket 19b).
   Ein Vorrat an Fragen in Gruppen. Die erste Frage eines Tages kommt per festem Zufall nach dem Datum
   und bleibt den ganzen Tag dieselbe. "Andere Frage" geht den Vorrat in einer festen, gemischten
   Reihenfolge weiter. Reine Funktionen ohne DOM.
   Gespeichert wird beim Eintrag der Text der Frage (freiwilliges Feld `frage`), nicht ihre Nummer.
   So bleibt ein alter Eintrag lesbar, auch wenn sich der Vorrat später ändert. */
import {mische,zahlAus} from './zufall.js';

export const GRUPPEN=[
  {name:'Der Tag',fragen:[
    'Was war heute dein schönster Moment des Tages?',
    'Was hat dich heute glücklich gemacht?',
    'Welcher Augenblick von heute soll noch eine Weile bleiben?',
    'Was hat dich heute überrascht?',
    'Worüber hast du heute gelacht?',
    'Was war heute leichter als gedacht?',
    'Was hat dich heute Kraft gekostet?',
    'Was würdest du heute noch einmal genauso machen?',
    'Was ist heute liegen geblieben, und darf das so sein?',
  ]},
  {name:'Dankbarkeit',fragen:[
    'Wofür bist du heute dankbar?',
    'Wer hat dir heute gutgetan?',
    'Welche Kleinigkeit hat dir heute gefallen?',
    'Was hattest du heute, das nicht selbstverständlich ist?',
    'Was hat heute einfach funktioniert?',
    'Welches Essen, welcher Geruch oder welches Geräusch war heute schön?',
  ]},
  {name:'Du selbst',fragen:[
    'Worauf bist du heute ein bisschen stolz?',
    'Wo warst du heute freundlich zu dir?',
    'Was hast du heute über dich gelernt?',
    'Was hat dich heute beschäftigt?',
    'Was würdest du jemandem sagen, den du magst und der so einen Tag hatte wie du?',
    'Was brauchst du gerade?',
    'Wie geht es deinem Körper heute?',
    'Wann warst du heute ganz bei der Sache?',
  ]},
  {name:'Menschen',fragen:[
    'Mit wem hast du heute gern Zeit verbracht?',
    'Wem möchtest du bald einmal schreiben?',
    'Wem hast du heute geholfen, und sei es nur ein wenig?',
    'Welches Gespräch geht dir noch nach?',
  ]},
  {name:'Draußen',fragen:[
    'Was hast du heute draußen gesehen?',
    'Wie war das Licht heute?',
    'Welches Wetter hatte dein Tag, auch innen?',
    'Wo warst du heute gern?',
  ]},
  {name:'Loslassen',fragen:[
    'Was darf heute zu Ende sein?',
    'Was lag heute nicht in deiner Hand?',
    'Was nimmst du nicht mit in die Nacht?',
    'Was hat dich geärgert, und wie wichtig ist es in einem Jahr?',
  ]},
  {name:'Morgen',fragen:[
    'Worauf freust du dich morgen?',
    'Was willst du morgen ein kleines bisschen anders machen?',
    'Welcher eine Satz soll morgen früh dein erster Gedanke sein?',
    'Was wäre morgen ein guter Tag, ganz schlicht?',
  ]},
];

export const FRAGEN=GRUPPEN.flatMap(g=>g.fragen);

/* Feste Mischung des ganzen Vorrats. Für jeden Tag beginnt sie an einer anderen Stelle. */
const FOLGE=mische(FRAGEN.map((_,i)=>i),'schreibanlass');
const anfang=tag=>Math.floor(zahlAus('schreibanlass|'+tag)*FOLGE.length);

/* Die n-te Frage für einen Tag (n=0 ist die Frage des Tages). Nach dem ganzen Vorrat beginnt es von vorn. */
export function frageFuer(tag,n=0){
  const i=((anfang(tag)+n)%FOLGE.length+FOLGE.length)%FOLGE.length;
  return FRAGEN[FOLGE[i]];
}

/* Bei welchem Schritt steht eine gespeicherte Frage an diesem Tag? -1, wenn sie nicht (mehr) im Vorrat ist. */
export function schrittVon(tag,frage){
  const j=FRAGEN.indexOf(frage);
  if(j<0)return -1;
  return ((FOLGE.indexOf(j)-anfang(tag))%FOLGE.length+FOLGE.length)%FOLGE.length;
}
