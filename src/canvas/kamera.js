/* Kamera der Karte (Paket 4). Reine Rechnung, in Node testbar.

   z: Gerätepixel pro Kartenpixel. Ganze Zahlen ab 1 ergeben gleich große, scharfe Pixel.
   Beim Loslassen rastet der Zoom deshalb auf eine ganze Zahl ein. Nur ganz weit draußen (Überblick über viele Gebiete)
   gibt es Werte unter 1, dort wird weich verkleinert.
   x, y: Kartenpunkt in der Mitte des Bildschirms.
   Grenze: Fläche der erschlossenen Gebiete plus 25 Prozent Rand. Weiter heraus zoomen als "alle Gebiete passen hinein" geht nicht. */

/* vw, vh: Größe des Bildschirms in Gerätepixeln. gebiete: Fläche ohne Rand. grenze: Fläche mit Rand. dpr: Gerätepixel pro CSS-Pixel. */
export function zoomStufen(vw,vh,gebiete,dpr=1){
  const passt=Math.min(vw/(gebiete.x1-gebiete.x0),vh/(gebiete.y1-gebiete.y0));
  const min=passt>=1?Math.floor(passt):Math.max(.01,Math.floor(passt*100)/100);   // nie 0 (Paket 16: sonst zeichnet die Karte endlos)
  const max=Math.max(min,Math.round(2*dpr));
  const nah=Math.min(max,Math.max(min,Math.round(dpr)));
  return {min,max,nah};
}

/* Nächste Raststufe: ganze Zahlen zwischen min und max, dazu min selbst (auch wenn es keine ganze Zahl ist) */
export function rasten(z,st){
  if(z<=st.min)return st.min;
  if(z>=st.max)return st.max;
  if(z<1)return z<(st.min+1)/2?st.min:1;
  return Math.min(st.max,Math.max(st.min,Math.round(z)));
}

/* Hält die Mitte so, dass der sichtbare Ausschnitt in der Grenze bleibt. Ist der Ausschnitt größer als die Grenze, steht sie mittig. */
/* frei: zusätzliches Spiel oben und unten als Anteil der Bildschirmhöhe (seit 21c), damit Dinge am Rand nicht unter
   den Leisten oben und unten bleiben. In Bildschirmpunkten, also nah herangezoomt weniger Karte als weit draußen. */
export function begrenze(k,vw,vh,grenze,st,frei=null){
  const z=Math.min(st.max,Math.max(st.min,k.z));   // beim Ziehen gibt der Aufrufer etwas Spiel (st.min kleiner), danach rastet es ein
  const hw=vw/(2*z),hh=vh/(2*z);
  if(frei)grenze={...grenze,y0:grenze.y0-frei.o*vh/z,y1:grenze.y1+frei.u*vh/z};
  const achse=(v,a0,a1,h)=>2*h>=a1-a0?(a0+a1)/2:Math.min(a1-h,Math.max(a0+h,v));
  return {x:achse(k.x,grenze.x0,grenze.x1,hw),y:achse(k.y,grenze.y0,grenze.y1,hh),z};
}

/* Zoomen um einen festen Punkt (px, py in Gerätepixeln vom Bildschirmrand): der Kartenpunkt unter dem Finger bleibt stehen */
export function zoomUm(k,neuZ,px,py,vw,vh){
  const wx=k.x+(px-vw/2)/k.z, wy=k.y+(py-vh/2)/k.z;
  return {x:wx-(px-vw/2)/neuZ, y:wy-(py-vh/2)/neuZ, z:neuZ};
}

/* Sichtbarer Kartenausschnitt */
export function ausschnitt(k,vw,vh){
  const hw=vw/(2*k.z),hh=vh/(2*k.z);
  return {x0:k.x-hw,y0:k.y-hh,x1:k.x+hw,y1:k.y+hh};
}
