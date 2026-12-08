/* Prüft, dass die Liste im Service Worker zu den Dateien der App passt.
   Aufruf: node tools/pruefe-cache.mjs */
import {readFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {join,relative} from 'node:path';
const wurzel=new URL('..',import.meta.url).pathname;
const sw=readFileSync(join(wurzel,'sw.js'),'utf8');
const liste=[...sw.slice(sw.indexOf('const DATEIEN=['),sw.indexOf('];',sw.indexOf('const DATEIEN=['))).matchAll(/'([^']+)'/g)].map(m=>m[1]).filter(p=>p!=='./');
let fehler=0;
for(const p of liste){if(!existsSync(join(wurzel,p))){console.log('FEHLT auf der Platte:',p);fehler++}}
const lauf=(d)=>readdirSync(d).flatMap(n=>{const p=join(d,n);return statSync(p).isDirectory()?lauf(p):[p]});
const sollen=['src','styles','fonts','icons'].flatMap(d=>lauf(join(wurzel,d))).map(p=>relative(wurzel,p)).filter(p=>!/\.(md|txt)$/.test(p));
for(const p of sollen){if(!liste.includes(p)){console.log('NICHT im Cache:',p);fehler++}}
for(const p of ['index.html','manifest.webmanifest']){if(!liste.includes(p)){console.log('NICHT im Cache:',p);fehler++}}
console.log(fehler?`${fehler} Problem(e)`:`ok, ${liste.length} Dateien im Cache, alle vorhanden`);
process.exit(fehler?1:0);
