/* Browser-Test (v158): Herkunft auf dem Schild, Zurückspulen, Postkarte, Ton, Bauwerke im Ausbau, viele Vorhaben, kein Bruch im Nebel. */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const wurzel=new URL('..',import.meta.url).pathname;
const TYP={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=createServer(async(q,a)=>{
  let p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');if(p.endsWith('/'))p+='index.html';
  try{a.writeHead(200,{'content-type':TYP[extname(p)]??'application/octet-stream'});a.end(await readFile(join(wurzel,p)))}catch{a.writeHead(404);a.end()}
});
await new Promise(r=>server.listen(0,r));
const basis=`http://localhost:${server.address().port}/Lichtung/`;
let fehler=0;
const pruefe=(ok,text)=>{console.log((ok?'ok   ':'FEHL ')+text);if(!ok)fehler++};
const browser=await chromium.launch();

async function welt(name,{tage=420,saat=19,vorhaben=0,bewegt=false}={}){
  const k=await browser.newContext({viewport:{width:390,height:780},deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:bewegt?'no-preference':'reduce',acceptDownloads:true});
  await k.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');localStorage.setItem('lichtung-werkstatt','1')});
  const s=await k.newPage();s.setDefaultTimeout(20000);
  s.on('pageerror',e=>{console.log('Seitenfehler:',e.message);fehler++});
  s.on('console',m=>{if((m.type()==='warning'||m.type()==='error')&&!/Service Worker/.test(m.text())){console.log('Konsole:',m.text().slice(0,200));fehler++}});
  await s.clock.setFixedTime(new Date('2026-07-15T13:30:00+02:00'));
  await s.goto(basis+'?werkstatt#rueckblick');
  await s.evaluate(async([name,tage,saat,vorhaben])=>{const sp=await import('./src/data/speicher.js'),b=await import('./src/data/beispiel.js'),w=await import('./src/growth/welt.js');
    const st=b.beispielStand({tage,saat,bis:new Date(2026,6,14)});
    if(name!=='standard')st.wachstum={...w.wachstumFuerWelt({},name),start:st.wachstum.start};
    const vor=st.aktivitaeten.find(a=>a.bereich==='aktivitaet');
    for(let i=0;st.aktivitaeten.filter(a=>a.bereich==='aktivitaet'&&a.aktiv).length<vorhaben;i++)st.aktivitaeten.push({...vor,id:'probe-'+i,name:'Probe '+(i+1),aktiv:true});
    await sp.ersetzeStand(st);await sp.setzeMeta({onboardingFertig:true,waldGelichtet:true,wetterAuf:'2026-07-15'})},[name,tage,saat,vorhaben]);
  await s.goto(basis+'?werkstatt#ort');await s.reload();await s.waitForSelector('#ort[data-bereit="1"]');await s.waitForSelector('#ort.sichtbar');await s.waitForTimeout(300);
  return {k,s};
}
const fertig=s=>s.waitForFunction(()=>window.lichtungSpule.istFertig());
{
  /* v164: beim Zurückspulen geht ein Bild ins nächste über, langsamer als vorher */
  const {k,s}=await welt('standard',{tage:200,bewegt:true});
  await s.click('.mehrknopf');await s.click('[data-spulen]');await fertig(s);await s.waitForTimeout(500);
  const m=await s.evaluate(()=>new Promise(r=>{const txt=document.querySelector('#ort .date .txt'),t0=performance.now();let vor='',n=0,mit=0,alle=0;document.querySelector('[data-spielen]').click();
    const f=()=>{const t=performance.now()-t0;if(t>1500){alle++;if(document.querySelector('.scene canvas.blende'))mit++;if(txt.textContent!==vor){n++;vor=txt.textContent}}t<6500?requestAnimationFrame(f):r({n,mit,alle})};f()}));
  pruefe(m.mit>m.alle*.8&&m.n>=3&&m.n<=9,`Abspielen: die Bilder gehen ineinander über (${m.mit} von ${m.alle} Bildern im Übergang, ${m.n} Schritte in fünf Sekunden)`);
  await s.click('[data-spielen]');await fertig(s);await s.waitForFunction(()=>!window.lichtungKarte.blendet());
  const h=await s.evaluate(()=>+document.querySelector('.zurueckspulen input').value);await s.waitForTimeout(400);
  pruefe(h>0&&h===await s.evaluate(()=>+document.querySelector('.zurueckspulen input').value),`Anhalten bleibt stehen (Tag ${h})`);
  await s.click('[data-spielen]');await s.waitForTimeout(900);await s.click('.zurueckspulen [data-spule-zu]');await s.waitForFunction(()=>!window.lichtungKarte.spultZurueck());await s.waitForTimeout(300);
  pruefe(!await s.evaluate(()=>window.lichtungKarte.blendet())&&await s.isVisible('#ort .primary')&&/Juli/.test(await s.textContent('#ort .date .txt')),'Fertig mitten im Abspielen: wieder heute, nichts liegt mehr über der Karte');
  const b0=await s.evaluate(()=>window.lichtungKarte.info().leinwand[0]);pruefe(b0>0,'die Karte zeichnet weiter');
  await k.close();
}
{
  const {k,s}=await welt('standard');
  /* Ausbau */
  const aus=await s.evaluate(()=>window.lichtungKarte.info().gezeichnet.ausbau);
  pruefe(aus.some(x=>x.startsWith('3:')),`Alte Bauwerke sind weitergewachsen (${aus.length}, davon Stufe 3: ${aus.filter(x=>x.startsWith('3:')).length})`);
  /* Herkunft */
  let schild=null;
  for(let y=300;y<620&&!schild;y+=24)for(let x=50;x<350&&!schild;x+=30){await s.mouse.click(x,y);
    await s.waitForTimeout(380);const t=await s.evaluate(()=>{const e=document.querySelector('#ort .schild');return e.hidden?null:[e.querySelector('.sn').textContent,e.querySelector('.sh').textContent,e.querySelector('.sh').offsetHeight]});if(t?.[1])schild=t}
  pruefe(schild&&/^(am|da seit|entsteht seit|von Anfang|\d+\.)/.test(schild[1])&&schild[2]>8,`Das Schild nennt die Herkunft: ${schild?.slice(0,2).join(', ')}`);
  /* Zurückspulen */
  await s.click('.mehrknopf');pruefe(await s.isVisible('.ortmenue'),'Das Menü geht auf');
  const heute=await s.textContent('#ort .date .txt');
  await s.click('[data-spulen]');await fertig(s);
  pruefe(!await s.isVisible('#ort .primary')&&await s.isVisible('.zurueckspulen input'),'Beim Zurückspulen steht nur der Regler unten');
  const zeit=[],dinge=[];
  for(const teil of [0,.25,.5,.75,1]){const t=await s.evaluate(async teil=>{const r=document.querySelector('.zurueckspulen input'),t0=performance.now();r.value=Math.round(r.max*teil);r.dispatchEvent(new Event('input'));
      while(!window.lichtungSpule.istFertig())await new Promise(x=>setTimeout(x,5));const i=window.lichtungKarte.info();return [performance.now()-t0,i.gebiete.length,document.querySelector('#ort .date .txt').textContent,i.gezeichnet.ausbau.length]},teil);zeit.push(Math.round(t[0]));dinge.push(t)}
  pruefe(dinge[0][1]===1&&dinge[4][1]>dinge[1][1]&&dinge.every((d,i)=>!i||d[1]>=dinge[i-1][1]),`Die Welt wächst: ${dinge.map(d=>d[1]).join(', ')} Gebiete (${zeit.join(', ')} ms je Schritt)`);
  pruefe(dinge[0][3]===0&&dinge[4][3]>0,'Am Anfang ist nichts ausgebaut, am Ende schon');
  pruefe(/2025$/.test(dinge[0][2]),`Oben steht der gezeigte Tag: ${dinge[0][2]}`);
  await s.click('[data-spielen]');await s.waitForTimeout(2500);
  const lauf=await s.evaluate(()=>+document.querySelector('.zurueckspulen input').value);
  await s.click('[data-spielen]');await fertig(s);pruefe(lauf>0,`Abspielen läuft (Tag ${lauf})`);
  await s.click('.zurueckspulen [data-spule-zu]');await s.waitForFunction(()=>!window.lichtungKarte.spultZurueck());await s.waitForTimeout(200);
  pruefe(await s.textContent('#ort .date .txt')===heute&&await s.isVisible('#ort .primary'),'Danach ist wieder heute');
  const wieder=await s.evaluate(()=>window.lichtungKarte.info().gezeichnet.ausbau);
  pruefe(JSON.stringify([...wieder].sort())===JSON.stringify([...aus].sort()),'und die Karte ist wie vorher');
  /* Postkarte */
  await s.click('.mehrknopf');await s.click('[data-postkarte]');await s.waitForSelector('.postkarte img');
  const bild=await s.$eval('.postkarte img',async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight,i.alt]});
  pruefe(bild[0]>=900&&bild[1]>bild[0]&&/15\. Juli 2026/.test(bild[2]),`Postkarte ${bild[0]} mal ${bild[1]}, ${bild[2]}`);
  const [dl]=await Promise.all([s.waitForEvent('download'),s.click('.postkarte [data-sichern]')]);
  pruefe(dl.suggestedFilename()==='lichtung-2026-07-15.png','Sichern legt eine Bilddatei ab');
  const vor=await s.evaluate(()=>JSON.stringify(window.lichtungKarte.info().kamera));
  await s.click('[data-bild=ganz]');await s.waitForFunction(()=>/ganzen/.test(document.querySelector('.postkarte img').alt));
  const gz=await s.$eval('.postkarte img',async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight]}),fl=await s.evaluate(()=>window.lichtungKarte.info().flaeche);
  pruefe(gz[0]>bild[0]&&gz[0]*gz[1]<12e6&&Math.abs(gz[0]/gz[1]-(fl.x1-fl.x0)/(fl.y1-fl.y0))<.25,`Postkarte vom ganzen Gebiet ${gz[0]} mal ${gz[1]}`);
  pruefe(await s.evaluate(()=>JSON.stringify(window.lichtungKarte.info().kamera))===vor,'die Karte dahinter bleibt, wo sie war');
  const [dg]=await Promise.all([s.waitForEvent('download'),s.click('.postkarte [data-sichern]')]);
  pruefe(dg.suggestedFilename()==='lichtung-2026-07-15-ganz.png','auch sie lässt sich sichern');
  if(process.env.BILDER){await s.screenshot({path:process.env.BILDER+'/pk-fenster.png'});await dg.saveAs(process.env.BILDER+'/pk-ganz.png')}
  await s.keyboard.press('Escape');pruefe(!await s.$('.postkarte'),'Escape schließt die Postkarte');
  /* Ton */
  await s.click('.mehrknopf');pruefe(await s.getAttribute('[data-ton]','aria-checked')==='false'&&!await s.evaluate(()=>window.lichtungTon.istAn()),'Der Ton ist von Haus aus aus');
  await s.click('[data-ton]');await s.waitForFunction(()=>window.lichtungTon.laeuft());pruefe(true,'Ein Tipp schaltet ihn an');
  await s.evaluate(()=>{location.hash='#rueckblick'});await s.waitForFunction(()=>!window.lichtungTon.istAn());pruefe(true,'Außerhalb der Karte ist er still');
  await s.goto(basis+'?werkstatt#ort');await s.reload();await s.waitForSelector('#ort.sichtbar');await s.click('.mehrknopf');
  pruefe(await s.getAttribute('[data-ton]','aria-checked')==='true','Der Schalter ist gemerkt');
  await k.close();
}
{
  const {k,s}=await welt('fantasy',{tage:60,vorhaben:11});
  await s.goto(basis+'?werkstatt#eintragen');await s.waitForSelector('[data-bereich=aktivitaet] .chip');
  const m=()=>s.evaluate(()=>{const b=[...document.querySelectorAll('[data-bereich=aktivitaet] .chip')];return {n:b.length,spalten:new Set(b.map(x=>Math.round(x.getBoundingClientRect().left))).size,name:b[0].querySelector('.name').offsetWidth>0,aria:b.every(x=>x.getAttribute('aria-label')),klein:Math.min(...b.map(x=>x.offsetHeight))}});
  let a=await m();pruefe(a.n===11&&a.spalten===3&&!a.name&&a.aria&&a.klein>=44,`Elf Vorhaben: ${a.spalten} Spalten, nur Symbole, vorlesbar`);
  await s.click('[data-bereich=aktivitaet] .chip:nth-child(11)');
  pruefe(await s.textContent('.dichtname')===await s.getAttribute('[data-bereich=aktivitaet] .chip:nth-child(11)','aria-label'),'Beim Antippen steht der Name darunter');
  await s.click('[data-namen]');a=await m();pruefe(a.spalten===2&&a.name,'Namen zeigen: wieder zwei Spalten mit Namen');
  await s.click('[data-namen]');a=await m();pruefe(a.spalten===3,'und zurück');
  await s.goto(basis+'?werkstatt#rueckblick');await s.waitForSelector('.raster.dicht button.name');
  await s.click('.raster button.name >> nth=2');
  pruefe(await s.textContent('.rasterhinweis')===await s.getAttribute('.raster button.name >> nth=2','aria-label'),'Im Raster steht der Name nach dem Antippen darunter');
  await k.close();
}
{
  /* Nebel: das Bild einer Zelle reicht mit seinem Rand in die Nachbarn, dort muss dasselbe stehen wie beim Nachbarn selbst */
  const {k,s}=await welt('fantasy',{tage:30});
  const ab=await s.evaluate(async()=>{const {erzeugeAhnung,AHNUNG_RAND:R}=await import('./src/canvas/boden.js');
    const lies=(gx,gy)=>{const c=erzeugeAhnung(gx,gy,'fantasy');return {w:c.width,h:c.height,d:c.getContext('2d').getImageData(0,0,c.width,c.height).data}};
    let max=0,n=0;
    for(const [gx,gy] of [[4,3],[5,3],[-3,6]]){const a=lies(gx,gy),b=lies(gx+1,gy),c=lies(gx,gy+1),at=(z,x,y)=>z.d.slice((y*z.w+x)*4,(y*z.w+x)*4+3);
      const diff=(p,q)=>{for(let i=0;i<3;i++)max=Math.max(max,Math.abs(p[i]-q[i]));n++};
      for(let y=R;y<a.h-R;y++)for(let i=0;i<R;i++)diff(at(a,a.w-R+i,y),at(b,R+i,y));
      for(let x=R;x<a.w-R;x++)for(let i=0;i<R;i++)diff(at(a,x,a.h-R+i),at(c,x,R+i))}
    return {R,max,n}});
  pruefe(ab.R>=1&&ab.max<=2,`Im Nebel passen benachbarte Bilder am Rand zusammen (größter Unterschied ${ab.max} bei ${ab.n} Punkten)`);
  /* Kein Balkon und kein Rundgang verdeckt ein Fenster (Wunsch des Nutzers). Gezählt werden Bildpunkte in Fensterfarbe, die unter dem Geländer verschwinden. */
  const zu=await s.evaluate(async()=>{const {TEILE}=await import('./src/sprites/ausbauteile.js'),{AUSBAUPLAN}=await import('./src/sprites/ausbauplan.js'),Z=await import('./src/sprites/zeichner.js');
    const alt2d=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(a,o){return alt2d.call(this,a,{...o,willReadFrequently:true})};
    const glas=(r,g,b)=>r>215&&g>165&&g<240&&r-b>75&&b>90||r>150&&r<225&&g>130&&g<205&&b>235||g>225&&r<190&&b<130;
    let name='',erg=[];
    for(const teil of ['balkon','ring']){const alt=TEILE[teil].male;
      TEILE[teil].male=(q,w,F)=>{const c=q.flaeche,k=2*(q.k??1),[x,y,b]=w,rect=[Math.round(q.fx+(x-b/2)*k),Math.round(q.fy+(y-5)*k),Math.round(b*k),Math.round(8*k)];
        const v=c.getImageData(...rect).data;alt(q,w,F);if(w[3])return;const n=c.getImageData(...rect).data;let z=0;
        for(let i=0;i<v.length;i+=4)if(v[i+3]>200&&glas(v[i],v[i+1],v[i+2])&&(v[i]!==n[i]||v[i+1]!==n[i+1]||v[i+2]!==n[i+2]))z++;
        erg.push([name,teil,z])}}
    const c=document.createElement('canvas').getContext('2d');
    for(name of Object.keys(AUSBAUPLAN))Z.ZEICHNER.bauwerk[3](c,0,0,{name,ausbau:3});
    return erg});
  pruefe(zu.length>40&&zu.every(x=>x[2]<=4),`Geländer lassen die Fenster frei (${zu.length} geprüft)${zu.filter(x=>x[2]>4).map(x=>'\n     '+x.join(' ')).join('')}`);
  await k.close();
}
await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles grün');process.exit(fehler?1:0);
