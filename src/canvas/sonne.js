/* Sonnenstand und Mondphase (Paket 9). Reine Funktionen ohne DOM.

   Quelle der Sonnenrechnung: die Rechnung des "NOAA Solar Calculator" (NOAA Global Monitoring Laboratory),
   die auf Jean Meeus, "Astronomical Algorithms", aufbaut. Übernommen aus der quelloffenen Python-Bibliothek
   astral 3.2 (Apache-2.0, github.com/sffjunkie/astral, Datei astral/sun.py), die diese Rechnung Schritt für Schritt umsetzt.
   Die NOAA-Seite selbst war beim Bau nicht erreichbar. Geprüft in tests/sonne.test.mjs gegen eine zweite, unabhängige
   Näherung (Spencer 1971, Fourier-Reihe für Deklination und Zeitgleichung) und gegen feste geometrische Werte.
   Genauigkeit laut NOAA etwa eine Minute bei Auf- und Untergang, für das Licht der Landschaft mehr als genug.

   Mondphase: Elongation des Mondes von der Sonne mit den größten Störgliedern, wie in astral 3.2 (astral/moon.py).
   Ergebnis 0 bis 1: 0 Neumond, 0,25 erstes Viertel, 0,5 Vollmond, 0,75 letztes Viertel. */

/* Ort: fester Breitengrad, kein GPS. 51 Grad Nord ist etwa die Mitte Deutschlands.
   Die Länge spielt nur für die Uhrzeit des Sonnenstands eine Rolle. In der mitteleuropäischen Zone gilt 10 Grad Ost,
   sonst der Mittelmeridian der Zeitzone des Geräts (Abweichung höchstens etwa eine halbe Stunde). */
export const BREITENGRAD=51;
export const LAENGE_MITTELEUROPA=10;

const rad=Math.PI/180,deg=180/Math.PI;
const jdAus=datum=>datum.getTime()/86400000+2440587.5;

/* Länge aus der Zeitzone des Geräts: Standardzeit ohne Sommerzeit (die kleinere Verschiebung von Januar und Juli) */
export function laengeAusZeitzone(datum=new Date()){
  const j=datum.getFullYear(),a=new Date(j,0,1).getTimezoneOffset(),b=new Date(j,6,1).getTimezoneOffset();
  const std=Math.max(a,b);   // Minuten westlich von UTC, z. B. -60 für MEZ
  return std===-60?LAENGE_MITTELEUROPA:-std/4;
}

/* Deklination (Grad) und Zeitgleichung (Minuten) nach NOAA/Meeus */
export function sonnenBahn(jd){
  const t=(jd-2451545)/36525;
  const l0=(280.46646+t*(36000.76983+.0003032*t))%360;
  const m=357.52911+t*(35999.05029-.0001537*t);
  const e=.016708634-t*(.000042037+.0000001267*t);
  const mr=m*rad;
  const c=Math.sin(mr)*(1.914602-t*(.004817+.000014*t))+Math.sin(2*mr)*(.019993-.000101*t)+Math.sin(3*mr)*.000289;
  const omega=125.04-1934.136*t;
  const lambda=l0+c-.00569-.00478*Math.sin(omega*rad);
  const sek=21.448-t*(46.815+t*(.00059-t*.001813));
  const eps=23+(26+sek/60)/60+.00256*Math.cos(omega*rad);
  const dekl=Math.asin(Math.sin(eps*rad)*Math.sin(lambda*rad))*deg;
  const y=Math.tan(eps*rad/2)**2,l2=2*l0*rad;
  const zg=4*deg*(y*Math.sin(l2)-2*e*Math.sin(mr)+4*e*y*Math.sin(mr)*Math.cos(l2)-.5*y*y*Math.sin(2*l2)-1.25*e*e*Math.sin(2*mr));
  return {dekl,zeitgleichung:zg};
}

/* Lichtbrechung in der Luft (Grad), hebt die Sonne am Horizont um etwa ein halbes Grad (NOAA) */
function brechung(h){
  if(h>=85)return 0;
  const te=Math.tan(h*rad);let k;
  if(h>5)k=58.1/te-.07/te**3+.000086/te**5;
  else if(h>-.575)k=1735+h*(-518.2+h*(103.4+h*(-12.79+h*.711)));
  else k=-20.774/te;
  return k/3600;
}

/* Sonnenstand: hoehe (Grad über dem Horizont, mit Brechung), richtung (Azimut, 0 Nord, 90 Ost, 180 Süd),
   stundenwinkel (Grad, negativ am Vormittag). */
export function sonnenstand(datum,breite=BREITENGRAD,laenge=laengeAusZeitzone(datum)){
  const {dekl,zeitgleichung}=sonnenBahn(jdAus(datum));
  const utcMin=datum.getUTCHours()*60+datum.getUTCMinutes()+datum.getUTCSeconds()/60+datum.getUTCMilliseconds()/60000;
  let wahr=((utcMin+zeitgleichung+4*laenge)%1440+1440)%1440;
  let ha=wahr/4-180;if(ha<-180)ha+=360;
  const b=Math.max(-89.8,Math.min(89.8,breite))*rad,d=dekl*rad;
  const cz=Math.max(-1,Math.min(1,Math.cos(b)*Math.cos(d)*Math.cos(ha*rad)+Math.sin(b)*Math.sin(d)));
  const zen=Math.acos(cz)*deg;
  let az;const nenner=Math.cos(b)*Math.sin(zen*rad);
  if(Math.abs(nenner)>.001){const q=Math.max(-1,Math.min(1,(Math.sin(b)*Math.cos(zen*rad)-Math.sin(d))/nenner));
    az=180-Math.acos(q)*deg;if(ha>0)az=-az}
  else az=breite>0?180:0;
  az=(az+360)%360;
  const h0=90-zen;
  return {hoehe:h0+brechung(h0),richtung:az,stundenwinkel:ha,dekl,zeitgleichung};
}

/* Mondphase 0 bis 1 aus der Elongation (Grad). Datum mit Uhrzeit, Ergebnis gleitet über den Tag. */
export function mondphase(datum){
  const jd=jdAus(datum),dt=(jd-2382148)**2/(41048480*86400),t=(jd+dt-2451545)/36525;
  const D=(297.85+445267.1115*t-.00163*t*t+t**3/545868)%360*rad;
  const M=(357.53+35999.0503*t)%360*rad;
  const M1=(134.96+477198.8676*t+.008997*t*t+t**3/69699)%360*rad;
  let el=D*deg+6.29*Math.sin(M1)-2.1*Math.sin(M)+1.27*Math.sin(2*D-M1)+.66*Math.sin(2*D);
  el=((el%360)+360)%360;
  return el/360;
}
/* Wie hell der Mond ist: 0 bei Neumond, 1 bei Vollmond */
export const mondHelligkeit=p=>(1-Math.cos(p*2*Math.PI))/2;
