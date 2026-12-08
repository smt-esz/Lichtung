/* Hilfe beim Zeichnen (Paket 11b): rendert Dinge in allen Stufen auf ihrem Boden als PNG, damit man sie ansehen kann.
   Aufruf: NODE_PATH=$(npm root -g) node tools/zeige-grafiken.mjs <ausgabe.png> <gebietArt> <art:Name> [<art:Name> ...]
   art ist bauwerk, pflanze, tier oder ueberraschung. Zoom 3. */
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const wurzel=new URL('..',import.meta.url).pathname;
const typen={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=createServer(async(q,a)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);
  try{const d=await readFile(join(wurzel,p.endsWith('/')?p+'index.html':p));a.writeHead(200,{'content-type':typen[extname(p)]||'text/html'});a.end(d)}catch{a.writeHead(404);a.end()}}).listen(0);
const [aus,gebietArt,...dinge]=process.argv.slice(2);
const b=await chromium.launch();const s=await b.newPage();
s.on('pageerror',e=>console.log('Seitenfehler',e.message));
await s.goto(`http://localhost:${server.address().port}/tools/leer.html`);
const png=await s.evaluate(async({gebietArt,dinge})=>{
  const Z=await import('/src/sprites/zeichner.js');const {hash}=await import('/src/canvas/rauschen.js');
  const BODEN={wiese:['#6f9b3d','#5c8833','#88b04c','#4b7329'],sand:['#e2cf9a','#d3bd84','#efe0b2','#c4ab70'],schnee:['#e8eef2','#d6e0e8','#f7f9fb','#c6d3de'],
    moor:['#4e5e3a','#44532f','#5e6e44','#3a4628'],zauber:['#4f7a46','#446c3e','#628c52','#3a5c36'],kristall:['#c8d4e4','#b8c6da','#dce4f0','#a8b4ca']};
  const bv={kueste:'sand',insel:'sand',berge:'schnee',hexenmoor:'moor',zauberwald:'zauber'}[gebietArt]??'wiese';
  const ST={bauwerk:4,pflanze:3,tier:4,ueberraschung:2},Z2={bauwerk:[120,130],pflanze:[50,50],tier:[56,50],ueberraschung:[50,50]};
  const zw=Math.max(...dinge.map(d=>Z2[d.split(':')[0]][0]*ST[d.split(':')[0]]))+6;
  const hs=dinge.map(d=>Z2[d.split(':')[0]][1]);const H=hs.reduce((a,b)=>a+b,0);
  const cv=document.createElement('canvas');cv.width=zw;cv.height=H;const c=cv.getContext('2d');
  const P=BODEN[bv];for(let y=0;y<H;y+=2)for(let x=0;x<zw;x+=2){const n=hash(x,y,7);c.fillStyle=n<.08?P[3]:n>.93?P[2]:n<.5?P[0]:P[1];c.fillRect(x,y,2,2)}
  let y0=0;
  for(const d of dinge){const [art,name]=d.split(':');const [w,h]=Z2[art];const info={name,gebietArt,farbe:Z.farbeVon(name)};
    for(let st=0;st<ST[art];st++){const x=st*w+w/2,y=y0+h-(art==='bauwerk'?10:6);
      if(art==='tier'&&st>=2)Z.zeichneTier(c,x,y,info,st,0);else Z.ZEICHNER[art][st]?.(c,x,y,info)}
    if(art==='tier'){Z.zeichneTier(c,ST.tier*w+w/2,y0+h-6,info,3,1)}
    y0+=h}
  const g=document.createElement('canvas');g.width=cv.width*3;g.height=cv.height*3;const gc=g.getContext('2d');gc.imageSmoothingEnabled=false;gc.drawImage(cv,0,0,g.width,g.height);
  return g.toDataURL('image/png');
},{gebietArt,dinge});
await writeFile(aus,Buffer.from(png.split(',')[1],'base64'));
await b.close();server.close();
