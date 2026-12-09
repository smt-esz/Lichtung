/* Paket 11b: eigene Grafiken der Fantasy-Welt und der fliegende Drache (Logik, ohne Browser) */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drachenFlug,DRACHE_TAKT,DRACHE_DAUER} from '../src/canvas/drache.js';
import {NEU} from '../src/sprites/fantasy.js';
import {KATALOGE} from '../src/growth/katalog.js';
import {ABLEITUNG} from '../src/sprites/fantasyliste.js';

const R={x0:0,y0:0,x1:576,y1:480};

test('Drache fliegt selten und fest aus der Uhr',()=>{
  let an=0;for(let z=0;z<DRACHE_TAKT*10;z+=.5)if(drachenFlug(z,R))an++;
  const anteil=an/(DRACHE_TAKT*20);
  assert.ok(anteil>.1&&anteil<.15,`Anteil ${anteil}`);
  assert.deepEqual(drachenFlug(1000.5,R),drachenFlug(1000.5,R));
  assert.equal(drachenFlug(DRACHE_TAKT*3+DRACHE_DAUER+1,R),null);
  assert.equal(drachenFlug(5,null),null);
});

test('Drache zieht über die offene Fläche und schlägt nur kurz mit den Flügeln',()=>{
  const k=7,a=drachenFlug(k*DRACHE_TAKT+.01,R),m=drachenFlug(k*DRACHE_TAKT+DRACHE_DAUER/2,R),e=drachenFlug(k*DRACHE_TAKT+DRACHE_DAUER-.01,R);
  const innen=p=>p.x>R.x0&&p.x<R.x1&&p.y>R.y0&&p.y<R.y1;
  assert.ok(!innen(a)&&!innen(e),'Anfang und Ende liegen außerhalb');
  assert.ok(innen(m),'Mitte liegt über den Gebieten');
  let gleiten=0,n=0;for(let t=0;t<DRACHE_DAUER;t+=.1){n++;if(drachenFlug(k*DRACHE_TAKT+t,R).spanne===1)gleiten++}
  assert.ok(gleiten/n>.7,'meist gleitet er');
});

test('Leitfiguren haben eigene Grafiken in allen Stufen',()=>{
  const bau=['Burg','Drachenreiter-Festung','Zauberturm','Hügelhaus mit runder Tür','Gasthaus am Hügel','Baumschloss','Elfenhaus am Wasserfall','Hexenhaus','Eiswall','Wachturm am Eiswall','Eispalast','Sternenhof','Nachtpalast'];
  const tiere=['Drache','Kleiner Drache','Eisdrache','Einhorn','Greif','Schattenwolf','Eisriese','Fee','Zwerg'];
  for(const n of bau)assert.equal(NEU.bauwerk[n]?.stufen?.length,4,n);
  for(const n of tiere){assert.equal(NEU.tier[n]?.stufen?.length,4,n);assert.equal(typeof NEU.tier[n].figur,'function',n)}
  const namen=new Set(Object.values(KATALOGE.fantasy[1].themen).flatMap(t=>[...t.bauwerk,...t.tier].map(d=>d.name)));
  for(const n of [...bau,...tiere])assert.ok(namen.has(n),`${n} steht im Katalog`);
});

test('Fantasy-Karte hat Eiswall und Drachenklippen, die Standardkarte nicht',async()=>{
  const WK=await import('../src/growth/weltkarte.js');
  const zaehle=()=>{const m={};for(let y=-300;y<300;y+=1.5)for(let x=-300;x<300;x+=1.5){const g=WK.gelaende(x,y);if(g.merkmal)m[g.merkmal]=(m[g.merkmal]??0)+1}return m};
  WK.setzeKarte({start:{x:219,y:3848},felder:false,merkmale:'fantasy'});
  const f=zaehle();
  assert.ok(f.eiswall>20,`Eiswall ${f.eiswall}`);assert.ok(f.klippe>20,`Klippen ${f.klippe}`);
  WK.setzeKarte({start:{x:219,y:3848},felder:false,merkmale:null});
  assert.deepEqual(zaehle(),{});
});

test('jedes Ding der Fantasy-Liste hat eine eigene Grafik, keine bloße Umfärbung mehr', ()=>{
  const eigen=new Set(Object.values(NEU).flatMap(Object.keys));
  const offen=Object.keys(ABLEITUNG).filter(n=>!eigen.has(n));
  assert.deepEqual(offen,[]);
  for(const [art,liste] of Object.entries(NEU))for(const [name,g] of Object.entries(liste)){
    const n={bauwerk:4,pflanze:3,tier:4,ueberraschung:2}[art];
    assert.equal(g.stufen.length,n,`${art} ${name}`);
  }
});

test('Fantasy-Katalog ist eingefroren (Regel 1, feste Prüfsumme)', async ()=>{
  const {createHash}=await import('node:crypto');
  assert.equal(createHash('sha256').update(JSON.stringify(KATALOGE.fantasy[1])).digest('hex').slice(0,16),'75c5c9cf6e8c1181');
});
