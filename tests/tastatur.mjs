/* Browser-Test: Schreibfeld mit nachgestellter Tastatur (v160). Das echte iOS verhält sich vielleicht anders, geprüft wird nur die Nachstellung.
   Aufruf: node tests/tastatur.mjs   (Bilder: BILDER=/ordner, Maße: ZEIG=1) */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');

const wurzel=new URL('..',import.meta.url).pathname;
const typen={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(q,a)=>{
  const p=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/Lichtung\//,'/');
  try{const d=await readFile(join(wurzel,p.endsWith('/')?p+'index.html':p));a.writeHead(200,{'content-type':typen[extname(p)]||'text/html'});a.end(d)}
  catch{a.writeHead(404);a.end()}
}).listen(0);
const basis=`http://localhost:${server.address().port}/Lichtung/`;
let fehler=0;
const pruefe=(ok,text)=>{console.log((ok?'ok   ':'FEHL ')+text);if(!ok)fehler++};
const browser=await chromium.launch();
/* v160 (Bild vom iPhone, 2026-12-23): Tastatur nachgestellt, einmal schrumpft die App, einmal liegt die Tastatur darüber,
   einmal erst das eine, dann das andere. Danach schiebt jemand die Seite bis ans Ende, wie iOS es tut. */
for(const art of ['schrumpft','darüber','beides']){
  const s=await browser.newPage({viewport:{width:375,height:762}});
  await s.addInitScript(()=>{localStorage.setItem('lichtung-ohne-onboarding','1');const v=new EventTarget();let h=null;
    Object.defineProperties(v,{height:{get:()=>h??innerHeight},offsetTop:{get:()=>0},width:{get:()=>innerWidth}});
    Object.defineProperty(window,'visualViewport',{value:v});window.tasten=x=>{h=x;v.dispatchEvent(new Event('resize'))}});
  await s.goto(basis+'#eintragen');await s.waitForSelector('#eintragen .chip');
  await s.evaluate(()=>document.querySelector('#eintragen textarea').scrollIntoView({block:'center'}));await s.click('#eintragen textarea',{position:{x:60,y:20}});
  if(art!=='schrumpft')await s.evaluate(()=>tasten(407));
  if(art!=='darüber')await s.setViewportSize({width:375,height:407});
  await s.waitForTimeout(700);
  const miss=()=>s.evaluate(()=>{const r=x=>document.querySelector('#eintragen '+x).getBoundingClientRect(),e=document.querySelector('#eintragen');return {kopf:r('.gedankekopf').top,feld:r('textarea').top,unten:r('textarea').bottom,fertig:r('.fuss .primary').bottom,rahmen:document.querySelector('#app').scrollTop+Math.abs(e.getBoundingClientRect().top),ende:e.scrollHeight-e.scrollTop-e.clientHeight}});
  await s.evaluate(()=>{const e=document.querySelector('#eintragen');e.scrollTop=e.scrollHeight});await s.waitForTimeout(150);
  const a=await miss();if(process.env.ZEIG)console.log(art,a);if(process.env.BILDER)await s.screenshot({path:`${process.env.BILDER}/tast-${art}.png`});
  pruefe(a.rahmen===0,`Tastatur ${art}: der Rahmen der App ist nicht verschoben`);
  pruefe(a.kopf>=20&&a.unten<387,`Tastatur ${art}: Überschrift und Feld sind ganz zu sehen`);
  pruefe(a.fertig<=407&&407-a.fertig<40,`Tastatur ${art}: unter Fertig klafft keine Lücke (${Math.round(407-a.fertig)} px)`);
  for(let i=0;i<9;i++){await s.keyboard.type('Zeile '+i);if(i<8)await s.keyboard.press('Enter')}
  await s.waitForTimeout(150);const b=await miss();if(process.env.ZEIG)console.log(art,b);if(process.env.BILDER)await s.screenshot({path:`${process.env.BILDER}/tastlang-${art}.png`});
  pruefe(b.unten-12<=390&&b.unten>200,`Tastatur ${art}: nach neun Zeilen ist die Zeile mit dem Cursor frei`);
  /* v163: langer Gedanke. Das Feld bleibt stehen, der Text läuft darin, die Zeile mit dem Cursor ist zu sehen. */
  const text=()=>s.evaluate(()=>{const t=document.querySelector('#eintragen textarea');return {hoch:t.clientHeight,ganz:t.scrollHeight,oben:t.scrollTop}});
  for(let i=0;i<8;i++){await s.keyboard.press('Enter');await s.keyboard.type('Noch eine '+i)}
  await s.waitForTimeout(150);const d=await miss(),t=await text();if(process.env.ZEIG)console.log(art,d,t);if(process.env.BILDER)await s.screenshot({path:`${process.env.BILDER}/tastvoll-${art}.png`});
  pruefe(t.ganz>t.hoch+100&&t.ganz-t.hoch-t.oben<24,`Tastatur ${art}: bei siebzehn Zeilen läuft der Text im Feld mit`);
  pruefe(d.kopf>=20&&d.unten<387&&d.fertig<=407,`Tastatur ${art}: Überschrift, Feld und Fertig bleiben dabei stehen`);
  await s.evaluate(()=>{document.querySelector('#eintragen textarea').setSelectionRange(0,0)});await s.keyboard.type('A');await s.waitForTimeout(80);
  pruefe((await text()).oben<8,`Tastatur ${art}: wer oben im Text weiterschreibt, sieht die erste Zeile`);
  await s.evaluate(()=>document.querySelector('#eintragen textarea').blur());await s.waitForTimeout(1300);
  const w=await text();pruefe(w.ganz<=w.hoch+1,`Tastatur ${art}: nach dem Schreiben steht der ganze Gedanke da`);
  await s.close();
}

await browser.close();server.close();
console.log(fehler?`${fehler} Fehler`:'alles ok');
process.exit(fehler?1:0);
