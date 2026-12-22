/* Ton der Landschaft (Idee vom 10. Dezember, gebaut mit v158). Von Haus aus aus.
   Alles wird im Gerät erzeugt (Web Audio): Rauschen für Regen, Wind und Wellen, ein kleiner Ton für die Grillen. Keine fremden Aufnahmen.
   pegelVon ist reine Rechnung und in Node testbar. Der AudioContext entsteht erst nach einer Berührung, das verlangen die Browser. */
const klemme=x=>Math.max(0,Math.min(1,x));
const rund=x=>Math.round(klemme(x)*1000)/1000;
/* wetter: aus wetterVon. licht: aus lichtZustand. wasser: Anteil Meer und Süßwasser am Bild {meer, wasser} (0 bis 1).
   Grillen zirpen im Sommer von der Dämmerung an, nicht bei Regen und nicht auf offenem Meer. In Urzeit und Meer ist es immer warm. */
export function pegelVon({wetter={},licht={},welt='standard',wasser={meer:0,wasser:0}}={}){
  const h=licht.sonne?.hoehe??30,nacht=klemme((4-h)/8),sommer=welt==='urzeit'||welt==='meer'?1:klemme((licht.jahreszeit?.sommer??0)*1.2);
  const regen=wetter.regen??0,schnee=wetter.schnee??0,meer=klemme((wasser.meer??0)*1.6),see=klemme((wasser.wasser??0)*2);
  const wind=Math.max(wetter.wind??0,(wetter.sand??0)*.9,schnee*.25,(wetter.gewitter??0)*.6);
  return {
    regen:rund(regen*.9),
    wind:rund(wind*.7),
    wellen:rund(Math.max(meer*(.55+.35*wind),see*.22)),
    grillen:rund(nacht*sommer*(1-klemme(regen*3))*(1-klemme(schnee*4))*(1-meer*.8)*.6)
  };
}
export const STILL=Object.freeze({regen:0,wind:0,wellen:0,grillen:0});
const LAUT=.5;   // Gesamtlautstärke, bewusst leise

export function erstelleTon(){
  const Klasse=globalThis.AudioContext??globalThis.webkitAudioContext;
  let ctx=null,haupt=null,spuren=null,an=false,pause=null,ziel=STILL;
  function rauschen(sek){const n=Math.floor(ctx.sampleRate*sek),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);
    let r=0;for(let i=0;i<n;i++){r=r*.7+(Math.random()*2-1)*.3;d[i]=r*1.6}
    /* Ende und Anfang überblenden, sonst knackt die Schleife */
    const u=Math.floor(ctx.sampleRate*.2);for(let i=0;i<u;i++){const t=i/u;d[n-u+i]=d[n-u+i]*(1-t)+d[i]*t}
    return b}
  /* Zirpen: drei kurze Stöße, dann Pause, zwei Grillen leicht versetzt */
  function zirpen(){const s=ctx.sampleRate,n=Math.floor(s*2.7),b=ctx.createBuffer(1,n,s),d=b.getChannelData(0);
    for(const [ab,f,laut] of [[0,4300,.5],[1.15,4620,.3]])for(let k=0;k<3;k++){const a=Math.floor((ab+k*.075)*s),l=Math.floor(.045*s);
      for(let i=0;i<l&&a+i<n;i++)d[a+i]+=Math.sin(2*Math.PI*f*i/s)*Math.sin(Math.PI*i/l)**2*laut}
    return b}
  function schleife(puffer,ab=0){const q=ctx.createBufferSource();q.buffer=puffer;q.loop=true;q.start(0,ab);return q}
  const filter=(typ,f,q=.7)=>{const x=ctx.createBiquadFilter();x.type=typ;x.frequency.value=f;x.Q.value=q;return x};
  const regler=v=>{const g=ctx.createGain();g.gain.value=v;return g};
  const reihe=(...k)=>{for(let i=1;i<k.length;i++)k[i-1].connect(k[i]);return k.at(-1)};
  /* Langsames An- und Abschwellen: ein tiefer Schwinger bewegt den Regler um seine Mitte */
  const schwelle=(g,takt,tiefe)=>{const o=ctx.createOscillator(),t=regler(tiefe);o.frequency.value=1/takt;reihe(o,t);t.connect(g.gain);o.start()};
  function baue(){
    /* Auf dem iPhone soll der Ton sich dem Stummschalter fügen und Musik nicht unterbrechen (Audio Session API, wo es sie gibt) */
    try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}
    ctx=new Klasse();haupt=regler(0);haupt.connect(ctx.destination);
    const r=rauschen(5),r2=rauschen(7.3);
    spuren={regen:regler(0),wind:regler(0),wellen:regler(0),grillen:regler(0)};
    for(const g of Object.values(spuren))g.connect(haupt);
    reihe(schleife(r),filter('highpass',900),filter('lowpass',7500),regler(.55),spuren.regen);
    const w=regler(.6);reihe(schleife(r2,2),filter('bandpass',420,.5),w,spuren.wind);schwelle(w,11,.3);
    /* zwei Wellen mit verschiedenem Takt, damit es nicht gleichmäßig schnauft */
    for(const [takt,f,ab] of [[8.5,620,1],[13,380,4]]){const g=regler(.45);reihe(schleife(r2,ab),filter('lowpass',f),g,spuren.wellen);schwelle(g,takt,.4)}
    reihe(schleife(zirpen()),regler(.16),spuren.grillen);
  }
  const fahre=(param,v,dauer)=>param.setTargetAtTime(v,ctx.currentTime,dauer);
  function wende(){if(!ctx)return;for(const k of Object.keys(spuren))fahre(spuren[k].gain,ziel[k]??0,1.2)}
  return {
    moeglich:!!Klasse,
    istAn:()=>an,
    laeuft:()=>!!ctx&&ctx.state==='running',
    pegel:()=>({...ziel}),
    setze(p){const neu={...STILL,...p};if(Object.keys(neu).every(k=>neu[k]===ziel[k]))return;ziel=neu;wende()},
    /* Nur aus einer Berührung heraus rufen */
    start(){if(!Klasse)return false;an=true;clearTimeout(pause);
      try{if(!ctx)baue();ctx.resume?.()?.catch?.(()=>{});fahre(haupt.gain,LAUT,.8);wende();return true}catch(f){console.warn('Ton:',f.message);return false}},
    stop(){an=false;if(!ctx)return;fahre(haupt.gain,0,.25);clearTimeout(pause);pause=setTimeout(()=>{ctx.suspend?.()?.catch?.(()=>{})},1200)}
  };
}
