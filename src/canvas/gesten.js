/* Fingerbedienung der Karte (Paket 4), über Pointer Events.
   Ein Finger verschiebt, zwei Finger zoomen um ihre Mitte, Doppeltippen wechselt zwischen nah und Überblick.
   Ein einzelner Tipp (Paket 12) meldet sich erst, wenn kein zweiter mehr folgt, damit Doppeltippen unverändert bleibt.
   Am Rechner: Mausrad zoomt, Ziehen verschiebt.
   Damit Safari die Seite dabei nicht selbst zoomt oder scrollt, hat die Fläche touch-action: none (in app.css).
   Zusätzlich wird das WebKit-eigene Ereignis gesturestart abgefangen (gibt es nur in Safari). */
export function verbindeGesten(el,{verschiebe,zoome,ende,doppeltipp,tipp=null}){
  const finger=new Map();
  let letzterTipp=null,start=null,bewegt=false,warte=null;
  const pos=e=>{const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  const mitteUndAbstand=()=>{const [a,b]=[...finger.values()];return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1])}};
  let vorher=null;

  el.addEventListener('pointerdown',e=>{
    el.setPointerCapture?.(e.pointerId);
    finger.set(e.pointerId,pos(e));
    if(finger.size===1){start={p:pos(e),t:performance.now()};bewegt=false}else{bewegt=true;clearTimeout(warte)}
    vorher=finger.size===2?mitteUndAbstand():null;
  });
  el.addEventListener('pointermove',e=>{
    if(!finger.has(e.pointerId))return;
    const alt=finger.get(e.pointerId),neu=pos(e);
    if(finger.size===1){
      finger.set(e.pointerId,neu);
      if(start&&Math.hypot(neu[0]-start.p[0],neu[1]-start.p[1])>8)bewegt=true;
      verschiebe(neu[0]-alt[0],neu[1]-alt[1]);
    }else if(finger.size===2){
      finger.set(e.pointerId,neu);bewegt=true;
      const jetzt=mitteUndAbstand();
      if(vorher&&vorher.d>10){verschiebe(jetzt.x-vorher.x,jetzt.y-vorher.y);zoome(jetzt.d/vorher.d,jetzt.x,jetzt.y)}
      vorher=jetzt;
    }
  });
  const los=e=>{
    if(!finger.has(e.pointerId))return;
    finger.delete(e.pointerId);
    vorher=finger.size===2?mitteUndAbstand():null;
    if(finger.size===0){
      const p=pos(e),t=performance.now();
      if(!bewegt&&start&&t-start.t<300){
        if(letzterTipp&&t-letzterTipp.t<320&&Math.hypot(p[0]-letzterTipp.p[0],p[1]-letzterTipp.p[1])<30){clearTimeout(warte);letzterTipp=null;doppeltipp(p[0],p[1]);return}
        letzterTipp={p,t};
        if(tipp){clearTimeout(warte);warte=setTimeout(()=>{if(letzterTipp&&letzterTipp.t===t){tipp(p[0],p[1])}},330)}
      }else letzterTipp=null;
      ende();
    }
  };
  el.addEventListener('pointerup',los);
  el.addEventListener('pointercancel',los);
  el.addEventListener('wheel',e=>{e.preventDefault();const [x,y]=pos(e);zoome(Math.exp(-e.deltaY*0.002),x,y);clearTimeout(el._radEnde);el._radEnde=setTimeout(ende,160)},{passive:false});
  /* Safari: eigenes Zoomen der Seite bei zwei Fingern verhindern */
  for(const typ of ['gesturestart','gesturechange'])el.addEventListener(typ,e=>e.preventDefault());
}
