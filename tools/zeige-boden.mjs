/* Hilfe beim Zeichnen (Paket 11b): zeigt Gebiete einer Welt als Bild, je eines pro gesuchter Gebietsart.
   Aufruf: NODE_PATH=$(npm root -g) node tools/zeige-boden.mjs <ausgabe.png> <welt> <art> [<art> ...] */
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const wurzel=new URL('..',import.meta.url).pathname;
const server=createServer(async(q,a)=>{const p=decodeURIComponent(new URL(q.url,'http://x').pathname);
  try{const d=await readFile(join(wurzel,p));a.writeHead(200,{'content-type':extname(p)==='.js'?'text/javascript':'text/html'});a.end(d)}catch{a.writeHead(404);a.end()}}).listen(0);
const [aus,welt,...arten]=process.argv.slice(2);
const b=await chromium.launch();const s=await b.newPage();s.on('pageerror',e=>console.log('Seitenfehler',e.message));
await s.goto(`http://localhost:${server.address().port}/tools/leer.html`);
const png=await s.evaluate(async({welt,arten})=>{
  const WK=await import('/src/growth/weltkarte.js');const B=await import('/src/canvas/boden.js');const {KATALOGE}=await import('/src/growth/katalog.js');
  const r=KATALOGE[welt]?Object.values(KATALOGE[welt]).at(-1):null;
  WK.setzeKarte({start:{x:219,y:3848},felder:false,merkmale:r?.merkmale??null});
  const funde=[];
  for(const art of arten){let f=null;
    for(let ring=0;ring<40&&!f;ring++)for(let gy=-ring;gy<=ring&&!f;gy++)for(let gx=-ring;gx<=ring&&!f;gx++){if(Math.max(Math.abs(gx),Math.abs(gy))!==ring)continue;if(art.startsWith('m:')){if(WK.zellenArt(gx,gy)==null)continue;let k=0;for(let y=0;y<15;y+=1.5)for(let x=0;x<18;x+=1.5)if(WK.gelaende(gx*18+x,gy*15+y).merkmal===art.slice(2))k++;if(k>12)f={gx,gy}}else if(WK.zellenArt(gx,gy)===art)f={gx,gy}}
    if(f)funde.push(f);else console.log('nicht gefunden',art)}
  const bilder=funde.map(g=>B.erzeugeBoden({...g,nr:0},{sichtbar:()=>true}).bild);
  const w=bilder[0].width,h=bilder[0].height,cv=document.createElement('canvas');cv.width=w*Math.min(3,bilder.length);cv.height=h*Math.ceil(bilder.length/3);
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false;bilder.forEach((bi,i)=>c.drawImage(bi,(i%3)*w,Math.floor(i/3)*h,w,h));
  return cv.toDataURL('image/png');
},{welt,arten});
await writeFile(aus,Buffer.from(png.split(',')[1],'base64'));await b.close();server.close();
