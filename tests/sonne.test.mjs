/* Paket 9: Sonnenstand und Mondphase gegen eine zweite Rechnung und feste Werte prüfen. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sonnenstand,sonnenBahn,mondphase,laengeAusZeitzone} from '../src/canvas/sonne.js';

const rad=Math.PI/180;
const nahe=(a,b,tol,was)=>assert.ok(Math.abs(a-b)<=tol,`${was}: ${a} statt ${b} (Toleranz ${tol})`);

/* Zweite, unabhängige Näherung: Spencer (1971), Fourier-Reihe für Deklination und Zeitgleichung */
function spencer(datum){
  const anfang=Date.UTC(datum.getUTCFullYear(),0,1),tag=Math.floor((datum-anfang)/864e5)+1,stunde=datum.getUTCHours()+datum.getUTCMinutes()/60;
  const g=2*Math.PI/365*(tag-1+(stunde-12)/24);
  const zg=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const d=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  return {dekl:d/rad,zeitgleichung:zg};
}

/* Zeitpunkte 2026 in UTC (Tagundnachtgleichen und Sonnenwenden, gerundet auf die Minute). Bitte bei Zweifel gegen eine
   Ephemeride prüfen. Deklination dort 0 bzw. plus minus 23,44 Grad. */
test('Deklination an Tagundnachtgleichen und Sonnenwenden 2026',()=>{
  for(const [t,soll] of [['2026-03-20T14:46Z',0],['2026-06-21T08:24Z',23.44],['2026-09-23T00:05Z',0],['2026-12-21T20:50Z',-23.44]])
    nahe(sonnenBahn(new Date(t)/864e5+2440587.5).dekl,soll,.02,t);
});

/* Spencer ist gröber (in diesem Vergleich bis etwa 0,45 Grad Unterschied, vor allem um die Tagundnachtgleichen).
   Die Gegenprobe fängt grobe Fehler wie vertauschte Vorzeichen oder Einheiten. */
test('Deklination und Zeitgleichung stimmen das ganze Jahr grob mit Spencer überein',()=>{
  for(let t=0;t<365;t+=5){const d=new Date(Date.UTC(2026,0,1,12)+t*864e5),a=sonnenBahn(d/864e5+2440587.5),b=spencer(d);
    nahe(a.dekl,b.dekl,.5,`Deklination Tag ${t}`);nahe(a.zeitgleichung,b.zeitgleichung,1,`Zeitgleichung Tag ${t}`)}
});

/* Wahrer Mittag bei 10 Grad Ost: 12 Uhr UTC minus 40 Minuten minus Zeitgleichung */
function mittag(j,m,t){const d=new Date(Date.UTC(j,m,t,12)),{zeitgleichung}=sonnenBahn(d/864e5+2440587.5);return new Date(d.getTime()-(40+zeitgleichung)*6e4)}

test('Mittagshöhe bei 51 Grad Nord: Sommer 62,4, Winter 15,6, Tagundnachtgleiche etwa 39 Grad',()=>{
  const so=sonnenstand(mittag(2026,5,21),51,10),wi=sonnenstand(mittag(2026,11,21),51,10),fr=sonnenstand(mittag(2026,2,20),51,10);
  nahe(so.hoehe,90-51+23.44,.2,'Sommer');nahe(wi.hoehe,90-51-23.44,.25,'Winter');nahe(fr.hoehe,39,.5,'Frühling');
  for(const s of [so,wi,fr])nahe(s.richtung,180,.5,'Mittags im Süden');
});

test('Vormittags im Osten, nachmittags im Westen, nachts unter dem Horizont',()=>{
  const m=mittag(2026,5,21);
  const vor=sonnenstand(new Date(m-4*36e5),51,10),nach=sonnenstand(new Date(+m+4*36e5),51,10),nacht=sonnenstand(new Date(+m+12*36e5),51,10);
  assert.ok(vor.richtung>60&&vor.richtung<150,`Vormittag ${vor.richtung}`);
  assert.ok(nach.richtung>210&&nach.richtung<300,`Nachmittag ${nach.richtung}`);
  assert.ok(vor.stundenwinkel<0&&nach.stundenwinkel>0);
  nahe(vor.hoehe,nach.hoehe,.6,'symmetrisch um Mittag');
  assert.ok(nacht.hoehe<-10,`Mitternacht ${nacht.hoehe}`);
});

test('Tageslänge am längsten und kürzesten Tag wie aus der Formel für den Stundenwinkel',()=>{
  for(const [m,t] of [[5,21],[11,21]]){
    const mi=mittag(2026,m,t),d=sonnenstand(mi,51,10).dekl*rad,b=51*rad;
    const h0=Math.acos((Math.sin(-.833*rad)-Math.sin(b)*Math.sin(d))/(Math.cos(b)*Math.cos(d)))/rad,erwartet=2*h0*4;
    /* Abtasten: Minuten mit Sonnenmitte über -0,833 Grad (Halbmesser plus Brechung, hier ohne Brechung in der Rechnung) */
    let n=0;for(let x=-12*60;x<12*60;x++){const s=sonnenstand(new Date(+mi+x*6e4),51,10);if(s.hoehe>-.833+.57)n++}
    nahe(n,erwartet,6,`Tageslänge ${m+1}/${t}`);
  }
  /* Grob: im Juni etwa 16,5 Stunden, im Dezember etwa 7,9 Stunden Tag bei 51 Grad Nord */
});

test('Mondphase an bekannten Finsternissen: Neumond bei Sonnenfinsternis, Vollmond bei Mondfinsternis',()=>{
  const neu=[Date.UTC(2017,7,21,18,25),Date.UTC(2024,3,8,18,17)],voll=[Date.UTC(2019,0,21,5,12),Date.UTC(2022,10,8,11,0)];
  for(const t of neu){const p=mondphase(new Date(t));assert.ok(p<.03||p>.97,`Neumond ${new Date(t).toISOString()}: ${p}`)}
  for(const t of voll)nahe(mondphase(new Date(t)),.5,.03,`Vollmond ${new Date(t).toISOString()}`);
});

test('Länge aus der Zeitzone ist eine Zahl zwischen -180 und 180',()=>{
  const l=laengeAusZeitzone(new Date(2026,0,1));assert.ok(l>=-180&&l<=180);
});
