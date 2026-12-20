/* Paket 36: Wetter. Reine Logik ohne DOM, in Node testbar.

   Jeder Kalendertag hat ein Wetter, gewürfelt aus dem Datum und der Welt (wie alles in Lichtung: dieselbe Uhr ergibt
   dasselbe Wetter auf jedem Gerät). Es passt zur Jahreszeit und zur Welt und ist nur Anzeige: es gehört nicht zur Welt,
   ändert keine Regel und keine Prüfsumme. Der Schneefall von früher (jahreszeit().schneefall) ist hier der Schneetag.

   wetterVon(datum, welt, {aufgerissen}) gibt für einen Zeitpunkt Werte von 0 bis 1:
     wolken      Bedeckung: dunkelt die Karte, Wolkenschatten, weniger Schatten der Dinge
     regen       Niederschlag (im Zauberland Funkelregen, im Meer auch Regenvorhänge)
     schnee      Schneefall
     nebel       Dunst über allem, auch den offenen Gebieten
     gewitter    wie oft es blitzt
     nachRegen   der Regen hat gerade aufgehört: Regenbogen, wenn die Sonne passt, in der Urzeit Dampf
     wind        Böen (Meer), Sturm (Urzeit)
     sand        Sandsturm (Urzeit)
     sternschnuppen  in klaren Nächten (Zauberland, Mitte August überall außer der Urzeit)
   dazu art: der Name des Tageswetters (für die Werkstatt).

   Übergang um Mitternacht: in den ersten 90 Minuten eines Tages wird der Vortag noch eingeblendet, damit nichts springt.
   aufgerissen (Paket 36, nach dem ersten Check-in des Tages): der Rest des Tages ist etwas heller. */
import {hash} from './rauschen.js';
import {jahreszeit,jahrestag} from './tageszeit.js';

const klemme=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const glatt=(a,b,x)=>{const t=klemme((x-a)/(b-a));return t*t*(3-2*t)};
const misch=(a,b,t)=>a+(b-a)*t;
/* weicher Hügel: 1 bei x=0, 0 ab |x|>=1 */
const huegel=x=>Math.abs(x)>=1?0:(1-x*x)**2;

export const FELDER=['wolken','regen','schnee','nebel','gewitter','nachRegen','wind','sand','sternschnuppen'];
const leer=()=>Object.fromEntries(FELDER.map(f=>[f,0]));

/* Welche Wetter es in welcher Welt gibt, und wie oft (Anteile je Jahreszeit; Welten ohne Winter haben eine Liste fürs ganze Jahr).
   schnee kommt nicht aus diesen Anteilen, sondern wie bisher aus dem Schneetag (etwa 45 Prozent der Wintertage).
   Die Zahlen sind gewählt, nicht gemessen: meist freundlich, ab und zu ein ganzer Regentag. */
const LAND={
  fruehling:{klar:30,wolkig:28,schauer:24,landregen:10,gewitter:4,nebel:4},
  sommer:{klar:38,wolkig:24,schauer:12,landregen:6,gewitter:18,nebel:2},
  herbst:{klar:22,wolkig:24,schauer:14,landregen:14,gewitter:1,nebel:25},
  winter:{klar:30,wolkig:35,schauer:3,landregen:7,gewitter:0,nebel:25}
};
export const ANTEILE={
  standard:LAND,
  fantasy:LAND,
  urzeit:{jahr:{klar:35,wolkig:15,sandsturm:20,schauer:20,gewitter:10}},
  meer:{jahr:{klar:30,wolkig:25,nebel:15,schauer:15,boeen:8,gewitter:4,landregen:3}}
};
/* Was die Werkstatt zur Wahl anbietet (dazu "regenbogen" und "sternschnuppen" als Augenblick) */
export const ARTEN={
  standard:['klar','wolkig','schauer','landregen','gewitter','nebel','schnee','regenbogen','sternschnuppen'],
  fantasy:['klar','wolkig','schauer','landregen','gewitter','nebel','schnee','regenbogen','sternschnuppen'],
  urzeit:['klar','wolkig','sandsturm','schauer','gewitter','regenbogen'],
  meer:['klar','wolkig','nebel','schauer','boeen','landregen','gewitter','regenbogen','sternschnuppen']
};
export const ARTNAME={klar:'Klar',wolkig:'Wolkig',schauer:'Schauer',landregen:'Regen den ganzen Tag',gewitter:'Gewitter',nebel:'Nebel',schnee:'Schnee',
  sandsturm:'Sandsturm',boeen:'Böen',regenbogen:'Regenbogen',sternschnuppen:'Sternschnuppen'};
const OHNE_WINTER=new Set(['urzeit','meer']);

/* Kalendertag als fortlaufende Zahl (Ortszeit) */
const tagNr=d=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const ausTagNr=n=>{const u=new Date(n*864e5);return new Date(u.getUTCFullYear(),u.getUTCMonth(),u.getUTCDate(),12)};

/* Der Schneetag wie in jahreszeit() (tageszeit.js), damit es dieselben Tage bleiben */
function istSchneetag(mittag){
  const d=jahrestag(mittag);
  return hash(Math.floor(mittag.getFullYear()*400+d),mittag.getFullYear(),77)<.45;
}

/* Art des Tages. mittag: 12 Uhr des Tages. */
export function tageswetter(mittag,welt='standard'){
  const w=ANTEILE[welt]?welt:'standard',n=tagNr(mittag);
  const jz=jahreszeit(mittag);
  if(!OHNE_WINTER.has(w)&&jz.winter>.3&&istSchneetag(mittag))return 'schnee';
  const tab=ANTEILE[w];
  const anteile={};
  if(tab.jahr)Object.assign(anteile,tab.jahr);
  else for(const s of ['winter','fruehling','sommer','herbst'])for(const [k,v] of Object.entries(tab[s]))anteile[k]=(anteile[k]??0)+v*jz[s];
  const summe=Object.values(anteile).reduce((a,b)=>a+b,0);
  let r=hash(n,WELT_SALZ[w],361)*summe;
  for(const [k,v] of Object.entries(anteile)){r-=v;if(r<0)return k}
  return 'klar';
}
const WELT_SALZ={standard:1,fantasy:2,urzeit:3,meer:4};

/* Verlauf eines Tages. h: Stunde (0 bis 25,5; über 24 für den Übergang in den nächsten Tag). */
function verlauf(art,n,welt,h,mittag){
  const r=k=>hash(n,k,WELT_SALZ[welt]??1);
  const v=leer();
  /* ein leichter, langsamer Wolkengang an jedem Tag */
  const gang=.5+.5*Math.sin(h*.45+r(1)*6.3);
  if(art==='klar'){v.wolken=.06+.12*gang}
  else if(art==='wolkig'){v.wolken=.38+.3*gang}
  else if(art==='schauer'||art==='gewitter'){
    /* Schauer: zwei bis vier, je etwa eine bis knapp zwei Stunden. Gewitter: einer am Nachmittag oder Abend, davor schwül. */
    const schauer=[];
    if(art==='schauer'){const k=2+Math.floor(r(2)*3);
      for(let i=0;i<k;i++)schauer.push({c:6+r(10+i)*15,b:.8+r(20+i)*.9,a:.5+r(30+i)*.5})}
    else schauer.push({c:14+r(10)*6,b:.9+r(20)*.9,a:1});
    let re=0,wo=0;
    for(const s of schauer){re=Math.max(re,s.a*huegel((h-s.c)/s.b));wo=Math.max(wo,huegel((h-s.c)/(s.b*2.6)))}
    v.regen=re;v.wolken=klemme((art==='gewitter'?.12:.32)+.66*wo);
    if(art==='gewitter'){const s=schauer[0];v.gewitter=huegel((h-s.c)/(s.b*1.1))}
    /* ein, zwei Stunden nach dem Regen */
    let nach=0;for(const s of schauer){const x=(h-s.c)/s.b;if(x>.55)nach=Math.max(nach,s.a*huegel((x-1.4)/.9))}
    v.nachRegen=nach;
  }
  else if(art==='landregen'){
    /* Regen den ganzen Tag. An der Hälfte dieser Tage hört er gegen Abend auf. */
    const ende=r(3)<.5?17+r(4)*5:99;
    v.regen=(.45+.3*(.5+.5*Math.sin(h*.6+r(5)*6.3)))*(1-glatt(ende-.8,ende+.8,h));
    v.wolken=.92-.5*glatt(ende,ende+2.5,h);
    v.nachRegen=ende<99?huegel((h-ende-1.2)/1.1):0;
  }
  else if(art==='nebel'){
    /* Nebel am Morgen bis in den Vormittag, im Herbst und Winter abends oft wieder */
    const bis=9+r(6)*3;
    v.nebel=1-glatt(bis-1.5,bis+1,h)+.55*glatt(19,23,h)*(r(7)<.6?1:0);
    v.nebel=klemme(v.nebel);v.wolken=.2+.3*v.nebel+.15*gang;
  }
  else if(art==='schnee'){
    v.schnee=jahreszeit(zuStunde(mittag,h)).schneefall;
    v.wolken=.55+.35*v.schnee;
  }
  else if(art==='sandsturm'){
    const c=11+r(8)*5,b=2.5+r(9)*2;
    v.sand=huegel((h-c)/b);v.wind=v.sand;v.wolken=.1+.25*v.sand;
  }
  else if(art==='boeen'){
    v.wind=.55+.35*(.5+.5*Math.sin(h*.8+r(11)*6.3));v.wolken=.35+.25*gang;
  }
  /* solange es noch regnet, ist nicht "nach dem Regen" (zwei Schauer können sich überlappen) */
  v.nachRegen*=1-glatt(0,.4,v.regen);
  /* Sternschnuppen in klaren Nächten: im Zauberland oft, sonst nur um den 12. August (Perseiden, ungefähr 9. bis 15.) */
  const klar=1-glatt(.3,.7,v.wolken);
  if(welt==='fantasy')v.sternschnuppen=klar;
  else if(welt!=='urzeit'){const m=mittag.getMonth(),t=mittag.getDate();if(m===7&&t>=9&&t<=15)v.sternschnuppen=.7*klar}
  return v;
}
const zuStunde=(mittag,h)=>new Date(mittag.getFullYear(),mittag.getMonth(),mittag.getDate(),0,Math.round(h*60));

/* Feste Wahl der Werkstatt (null: das Wetter des Tages) */
let fest=null;
export function stelleWetter(art){fest=art||null}
export const wetterGestellt=()=>fest;

/* Höhepunkt einer Art, für die Werkstatt */
export function festesWetter(art,welt='standard'){
  const v=leer();
  switch(art){
    case 'klar':v.wolken=.1;break;
    case 'wolkig':v.wolken=.6;break;
    case 'schauer':v.wolken=.8;v.regen=.75;break;
    case 'landregen':v.wolken=.92;v.regen=.6;break;
    case 'gewitter':v.wolken=.95;v.regen=1;v.gewitter=1;break;
    case 'nebel':v.wolken=.4;v.nebel=1;break;
    case 'schnee':v.wolken=.85;v.schnee=1;break;
    case 'sandsturm':v.wolken=.3;v.sand=1;v.wind=1;break;
    case 'boeen':v.wolken=.5;v.wind=.9;break;
    case 'regenbogen':v.wolken=.35;v.nachRegen=1;break;
    case 'sternschnuppen':v.wolken=.05;v.sternschnuppen=1;break;
  }
  if(welt==='urzeit'||welt==='meer')v.schnee=0;
  return {art,...v};
}

export function wetterVon(datum,welt='standard',{aufgerissen=false}={}){
  const w=ANTEILE[welt]?welt:'standard';
  let erg;
  if(fest)erg=festesWetter(fest,w);
  else{
    const n=tagNr(datum),h=datum.getHours()+datum.getMinutes()/60+datum.getSeconds()/3600;
    const heute=ausTagNr(n),art=tageswetter(heute,w);
    let v=verlauf(art,n,w,h,heute);
    if(h<1.5){
      const gestern=ausTagNr(n-1),alt=verlauf(tageswetter(gestern,w),n-1,w,h+24,gestern),t=glatt(0,1.5,h);
      v=Object.fromEntries(FELDER.map(f=>[f,misch(alt[f],v[f],t)]));
    }
    erg={art,...v,tag:n};
  }
  if(aufgerissen&&!fest){erg.wolken*=.7;erg.regen*=.55;erg.gewitter*=.6;erg.nebel*=.7;erg.sand*=.7}
  return erg;
}
