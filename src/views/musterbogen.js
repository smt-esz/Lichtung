/* Musterbogen (Werkstatt, Paket 5): alle Dinge aus den Katalogen (seit 11b auch der Fantasy-Welt, seit 13 der Urzeit, seit 14 des Meeres) in allen Stufen nebeneinander, auf dem Boden ihrer Gebietsart.
   Nur zum Ansehen und Abnicken der Grafiken. Schrift gibt es hier, weil es ein Werkzeug ist, nicht die Landschaft. */
import {REGELN,KATALOGE} from '../growth/katalog.js';
import {ZEICHNER,zeichneTier,farbeVon,hatGrafik,breiteVon} from '../sprites/zeichner.js';
import {zeichneArbeit} from '../sprites/arbeit.js';
import {hash} from '../canvas/rauschen.js';

const ARTEN=[['lichtung','Lichtung'],['flusslauf','Flusslauf'],['seeufer','Seeufer'],['huegel','Hügel'],['feld','Feld'],['kueste','Küste'],['berge','Schneeberge']];
const BODEN={wiese:['#6f9b3d','#5c8833','#88b04c','#4b7329'],sand:['#e2cf9a','#d3bd84','#efe0b2','#c4ab70'],schnee:['#e8eef2','#d6e0e8','#f7f9fb','#c6d3de'],
  moor:['#4e5e3a','#44532f','#5e6e44','#3a4628'],zauber:['#4f7a46','#446c3e','#628c52','#3a5c36'],
  basalt:['#4e484a','#423c3e','#5e5658','#2e2a2c'],farn:['#5a8a34','#4e7a2e','#6a9a3e','#3e6a28'],sumpf:['#5a6a3a','#4e5e32','#6a7a44','#3e4a2a'],teer:['#8a7a50','#7a6a44','#9a8a5c','#3a3430'],
  lagune:['#5cc0c8','#4aaab4','#7ad4d8','#3a9aa6'],riff:['#3a90b0','#2a7898','#5aa8c4','#226a88'],kelp:['#2e6a7a','#265a6a','#3a7a88','#1e4a58'],kreide:['#e4e0d6','#d4cfc2','#f0ede6','#b8b2a4'],
  heide:['#7a9048','#8a5a90','#a870b0','#5a6a34'],herbst:['#8a8a3c','#7a7a34','#c8702c','#5c6028'],rotsand:['#c0744a','#b06840','#d08a5a','#8f4a2c'],
  schwarzsand:['#4a464a','#3e3a3e','#5a565a','#2e2a2e']};
const bodenVon=art=>({feuerberg:BODEN.basalt,heide:BODEN.heide,herbstwald:BODEN.herbst,canyon:BODEN.rotsand,kueste:BODEN.sand,insel:BODEN.sand,berge:BODEN.schnee,hexenmoor:BODEN.moor,zauberwald:BODEN.zauber,vulkan:BODEN.basalt,farnwald:BODEN.farn,sumpf:BODEN.sumpf,teergrube:BODEN.teer,lagune:BODEN.lagune,riff:BODEN.riff,kelpwald:BODEN.kelp,kreide:BODEN.kreide,vulkaninsel:BODEN.schwarzsand})[art]??BODEN.wiese;
const ZELLE={bauwerk:[112,124],pflanze:[48,44],tier:[48,44],ueberraschung:[48,44]};
const STUFEN={bauwerk:4,pflanze:3,tier:4,ueberraschung:2};

function themaVon(art){const r=REGELN[2];return art==='lichtung'?{bauwerk:REGELN[1].bauwerk,pflanze:REGELN[1].pflanze,tier:REGELN[1].tier,ueberraschung:REGELN[1].ueberraschung}:r.themen[art]}

function boden(c,w,h,P,saat){for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const n=hash(x,y,saat);c.fillStyle=n<.08?P[3]:n>.93?P[2]:n<.5?P[0]:P[1];c.fillRect(x,y,2,2)}}

function zeile(art,gebietArt,dinge,bodenArt=gebietArt){
  const [zw,zh]=ZELLE[art],n=STUFEN[art],kopf=14;
  const cv=document.createElement('canvas');cv.width=zw*n+70;cv.height=dinge.length*zh;
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  boden(c,cv.width,cv.height,bodenVon(bodenArt),art.length);
  dinge.forEach((d,i)=>{
    const info={name:d.name,gebietArt,farbe:farbeVon(d.name)},y=i*zh+zh-(art==='bauwerk'?16:8);
    c.fillStyle='rgba(10,14,12,.55)';c.fillRect(0,i*zh,70,zh);
    c.fillStyle=hatGrafik(art,d.name)?'#efe6d2':'#9aa39a';c.font='600 9px system-ui,sans-serif';
    const worte=d.name.split(' ');let zeileText='',zy=i*zh+kopf;
    for(const w of worte){if((zeileText+' '+w).trim().length>12){c.fillText(zeileText.trim(),4,zy);zy+=11;zeileText=w}else zeileText+=' '+w}
    c.fillText(zeileText.trim(),4,zy);
    if(!hatGrafik(art,d.name)){c.fillStyle='#9aa39a';c.fillText('Platzhalter',4,zy+11)}
    for(let s=0;s<n;s++){const x=70+s*zw+zw/2;
      if(art==='tier'&&s>=2)zeichneTier(c,x,y,info,s);else ZEICHNER[art][s]?.(c,x,y,info)}
  });
  return cv;
}

export function zeigeMusterbogen(){
  const el=document.createElement('div');el.className='musterbogen';
  el.innerHTML=`<div class="mb-kopf"><strong>Musterbogen</strong>
    <button type="button" class="leise" data-a="zoom">Größer</button><button type="button" class="leise" data-a="zu">Schließen</button></div>
    <div class="mb-inhalt"><p>Baustelle von heute (die Figur hämmert)</p><canvas class="mb-anim" width="360" height="120"></canvas></div>`;
  const inhalt=el.querySelector('.mb-inhalt');
  const TITEL=[['bauwerk','Bauwerke: Grund, Wände, Dach, fertig'],['pflanze','Pflanzen: Keim, jung, blüht'],['tier','Tiere: Spuren, Unterschlupf, scheu, bleibt'],['ueberraschung','Überraschungen: Hinweis, da']];
  const gebiet=(art,name,t,bodenArt=art)=>{const h=document.createElement('h3');h.textContent=name;inhalt.append(h);
    for(const [k,titel] of TITEL){const p=document.createElement('p');p.textContent=titel;inhalt.append(p,zeile(k,art,t[k],bodenArt))}};
  for(const [art,name] of ARTEN){const t=themaVon(art);if(t)gebiet(art,name,t)}
  /* Seit v161: die neuen Landschaften der Standardwelt */
  for(const [art,name] of [['feuerberg','Vulkan'],['heide','Heide und Moor'],['herbstwald','Herbstwald'],['canyon','Roter Canyon']])gebiet(art,name,REGELN[6].themen[art]);
  /* Seit 11b: die Gebiete der Fantasy-Welt, jedes Thema einmal */
  const F=KATALOGE.fantasy[1],h2=document.createElement('h2');h2.textContent='Fantasy-Welt';inhalt.append(h2);
  for(const g of F.gebiete){const t=F.themen[g.art];if(t)gebiet(g.art,g.name,t)}
  /* Seit Paket 13: die Gebiete der Urzeit */
  const U=KATALOGE.urzeit[1],h2u=document.createElement('h2');h2u.textContent='Urzeit';inhalt.append(h2u);
  for(const g of U.gebiete){const t=U.themen[g.art];if(t&&g.art!=='berge')gebiet(g.art,g.name,t)}
  /* Seit Paket 14: die Gebiete des Meeres. Die Berge sind hier Kreideklippen. */
  const M=KATALOGE.meer[1],h2m=document.createElement('h2');h2m.textContent='Meer';inhalt.append(h2m);
  for(const g of M.gebiete){const t=M.themen[g.art];if(t)gebiet(g.art,g.name,t,g.art==='berge'?'kreide':g.art)}
  /* Bewegte Baustelle: Hütte in Stufe Wände mit Figur, daneben der Laternenturm */
  const anim=el.querySelector('.mb-anim'),ac=anim.getContext('2d'),grund=document.createElement('canvas');grund.width=360;grund.height=120;
  const gc=grund.getContext('2d');boden(gc,360,120,BODEN.wiese,3);
  const info=n=>({name:n,gebietArt:'lichtung',farbe:farbeVon(n)});
  ZEICHNER.bauwerk[1](gc,90,108,info('Hütte mit Kamin'));ZEICHNER.bauwerk[2](gc,260,108,info('Laternenturm'));
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;let raf=0;
  const male=t=>{ac.drawImage(grund,0,0);zeichneArbeit(ac,{x:90+breiteVon('bauwerk','Hütte mit Kamin')+4,y:110},t/1000,still);
    zeichneArbeit(ac,{x:260+breiteVon('bauwerk','Laternenturm')+4,y:110,versatz:2.3},t/1000,still);if(!still)raf=requestAnimationFrame(male)};
  raf=requestAnimationFrame(male);
  el.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;
    if(a==='zu'){cancelAnimationFrame(raf);el.remove()}
    if(a==='zoom'){const gross=el.classList.toggle('gross');e.target.textContent=gross?'Kleiner':'Größer';el.querySelectorAll('canvas').forEach(cv=>cv.style.width=cv.width*(gross?2:1)+'px')}});
  document.getElementById('app').append(el);
  return el;
}
