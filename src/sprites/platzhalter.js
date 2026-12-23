/* Platzhalter für alles, was wächst (Paket 4). Schlichte Pixelformen je Art und Stufe, damit man sieht, was wächst.
   Die schönen Sprites kommen in Paket 5. Zum Austauschen reicht es, in ZEICHNER einen Eintrag zu ersetzen:
     ZEICHNER[art][stufe](c, x, y, info)
   c: 2D-Kontext des Gebiets, x/y: Fußpunkt unten in der Mitte (Pixel im Gebiet), info: {name, gebietArt, farbe}.
   Gezeichnet wird in Einheiten von 2 Pixeln wie der Boden. Keine Schrift, keine Zahlen.
   Tiere, die schon zu sehen sind, zeichnet TIER_FIGUR, weil sie sich leicht bewegen (Ebene "Tiere"). */
import {fnv1a} from '../growth/zufall.js';

/* Farben nach Name: [Hauptfarbe, Akzent]. Fehlt ein Name, kommt eine feste Farbe aus dem Namen. */
const FARBE={
  'Sonnenblumen':['#f2c230','#6a4020'],'Lavendel':['#9a7ad0','#c8b0f0'],'Farn':['#4f8a34','#8cc05a'],'Seerosen':['#f2b0c8','#ffffff'],
  'Fingerhut':['#c060a0','#f0c0e0'],'Holunder':['#f4ecd0','#4a2a5a'],'Schilf':['#a08a4a','#6e4a2a'],'Trauerweide':['#8cc05a','#5a8f36'],
  'Sumpfdotterblumen':['#f2d030','#4f8a34'],'Rohrkolben':['#6e4a2a','#5d8a38'],'Schwertlilien':['#6a5ad0','#f2d488'],'Birke':['#f0ece0','#8cc05a'],
  'Heidekraut':['#b070b8','#e0a0e0'],'Mohn':['#d8382c','#2a2320'],'Wacholder':['#2f6a4a','#5a8aa0'],'Apfelbaum':['#d84a3a','#4f8a34'],
  'Kornblumen':['#4a6ad8','#8aa0f0'],'Weizen':['#e0c060','#b08f38'],'Kürbisse':['#e07a2a','#4f8a34'],
  'Strandhafer':['#c8c080','#8a9a5a'],'Strandflieder':['#a08ad0','#d0c0f0'],'Palme':['#3f8a3a','#8a6a3a'],'Seegras':['#3a7a5a','#6ab08a'],
  'Edelweiß':['#f7f9fb','#e0d060'],'Latschenkiefer':['#2f5a3c','#5a7a4a'],'Enzian':['#2a4ad0','#6a8af0'],'Eisblumen':['#cfe6f2','#ffffff'],
  /* Neue Landschaften (v161) */
  'Weidenröschen':['#c84a90','#5f8a4c'],'Rentierflechte':['#d4d8c4','#8f9a80'],'Hauswurz':['#6f9a62','#a84a4e'],'Feuerlilie':['#e8622a','#4f7f40'],'Wollgras':['#f4f2ea','#7a8a4a'],'Sonnentau':['#c83e44','#8aa04c'],
  'Steinpilze':['#8a5430','#efe4cc'],'Hagebutte':['#d8302a','#6a7a3a'],'Ahorn':['#4f8a44','#6e4a2e'],'Brombeeren':['#3a2450','#4a6a34'],'Säulenkaktus':['#4f8a4a','#e8e6c0'],'Feigenkaktus':['#5f9a50','#e04a5a'],'Agave':['#7fa890','#e8c850'],'Dattelpalme':['#3f7a34','#a8501e'],
  'Islandpferd':['#9a5a32','#e8d4a8'],'Feuersalamander':['#26222a','#f2c030'],'Kolkrabe':['#2c2c3a','#5a5a62'],'Turmfalke':['#b86a38','#8a96a4'],'Heidschnucken':['#b0aaa2','#26221f'],'Kranich':['#a8b0b8','#d8302a'],'Birkhuhn':['#26283c','#e03a34'],'Moorfrosch':['#6a8fd0','#dce8f8'],
  'Hirsch':['#9a5630','#d8c096'],'Eichhörnchen':['#c8602e','#f4ead6'],'Wildschwein':['#5c4838','#a88478'],'Specht':['#26242c','#d8302a'],'Wüstenfuchs':['#dcb078','#fbf2de'],'Dromedar':['#c89a5e','#b83a2c'],'Gürteltier':['#b0987c','#86705a'],'Wegekuckuck':['#6a5240','#e8dcc4'],
  'Haus aus schwarzem Stein':['#5e575c','#6f8f3e'],'Schmiede':['#5e575c','#f08a30'],'Vulkanwarte':['#5e575c','#4a8a80'],'Badehaus an der Quelle':['#7a5236','#4fb8bc'],'Moorkate':['#f0ece2','#a89058'],'Heidehof':['#a8583e','#a89058'],'Bohlensteg im Moor':['#a77947','#2f4a4e'],'Schafstall in der Heide':['#7a5236','#a89058'],
  'Forsthaus':['#a77947','#4f7a5a'],'Hochsitz':['#a77947','#6e5a48'],'Köhlerhütte':['#6a5638','#4c4038'],'Waldschänke':['#d9c9a8','#9a4632'],'Lehmhaus':['#d49a68','#3a8a8c'],'Haus in der Felswand':['#b86c42','#d49a68'],'Windrad am Brunnen':['#8a6040','#e8ecef'],'Handelsposten':['#a8744a','#a83c30'],
  'Reh':['#b56a38','#e3bb90'],'Fuchs':['#d0702a','#f4ecd0'],'Igel':['#6a5040','#b09070'],'Ente':['#5a8a4a','#e0c060'],'Eule':['#8a6a4a','#f2d488'],'Hase':['#a89070','#f0e8d8'],
  'Biber':['#7a5030','#4a3020'],'Fischotter':['#6a4a30','#c0a080'],'Eisvogel':['#2a8ad0','#e07a2a'],'Schwan':['#f7f9fb','#e07a2a'],'Frosch':['#5aa040','#2a5020'],
  'Reiher':['#a0a8b0','#f0f0f0'],'Libellen':['#3ab0d0','#a0e0f0'],'Schafe':['#f0ece0','#3a3430'],'Ziege':['#d8d0c0','#6a5a4a'],'Dachs':['#6a6a6a','#f0f0f0'],
  'Murmeltier':['#a07850','#d0b090'],'Hühner':['#f0e8d8','#d8382c'],'Kuh':['#f4f0ea','#3a3430'],'Feldhase':['#a08060','#e8dcc8'],'Storch':['#f7f9fb','#d8382c'],
  'Robbe':['#7a8590','#a8b4c0'],'Möwen':['#f7f9fb','#a0a8b0'],'Krabbe':['#d8502c','#f2a080'],'Schildkröte':['#5a7a3a','#8a6a3a'],
  'Yeti':['#f4f6f8','#7ab0d0'],'Pinguine':['#2a2c34','#f7f9fb'],'Schneehase':['#f7f9fb','#c6d3de'],'Steinbock':['#8a7660','#4a3a2c'],'Schneeeule':['#f7f9fb','#e0c060'],
  'Hütte mit Kamin':['#d9c9a8','#9a4632'],'Iglu':['#f4f8fb','#b9d4e2'],'Leuchtturm':['#f4f0ea','#c8382c'],'Windmühle':['#e0d4bc','#8a5a3a'],
  'Scheune':['#a8442e','#f0e8d8'],'Gewächshaus':['#cfe6f2','#7a9a5a'],'Kapelle':['#e8e0d0','#5a6a8a'],'Sternwarte':['#c8ccd8','#3a4a7a'],
  'Bootshaus':['#8a6040','#3a6a8a'],'Badehaus':['#c8b090','#6a8aa0'],'Muschelhaus':['#f2d8c8','#d8908a'],'Berghütte':['#8a6040','#9a4632']
};
export function farbeVon(name){
  if(FARBE[name])return FARBE[name];
  const h=fnv1a(name)%360;return [`hsl(${h} 45% 62%)`,`hsl(${(h+40)%360} 40% 40%)`];
}

/* Grobe Form nach Name, nur für die Platzhalter */
export function formVon(name){
  if(/Iglu|Pavillon|Laube|Eishöhle/.test(name))return 'kuppel';
  if(/turm|Leuchtturm|Sternwarte|Kapelle/.test(name))return 'turm';
  if(/Steg|Brücke|Seilbrücke/.test(name))return 'steg';
  if(/Brunnen/.test(name))return 'rund';
  if(/Mühle/.test(name))return 'muehle';
  return 'haus';
}

const HOLZ=['#a77947','#7a5634','#c29262','#583720'],STEIN=['#8d887d','#68645b','#aca79c'],SCHATTEN='rgba(20,30,20,.28)';
const mal=(c,x,y)=>(ux,uy,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x+ux*2),Math.round(y+uy*2),w*2,h*2)};

/* ---------- Bauwerke: Grund, Wände, Dach, fertig ---------- */
function bau(stufe){return (c,x,y,info)=>{
  const R=mal(c,x,y),[haupt,akzent]=info.farbe,form=formVon(info.name);
  R(-13,-1,28,3,SCHATTEN);
  if(form==='steg'){
    const n=[3,6,10,12][stufe];
    for(let i=0;i<12;i++)if(i<n){R(-12+i*2,-6,2,8,i%2?HOLZ[0]:HOLZ[2]);R(-12+i*2,1,2,1,HOLZ[3])}
    if(stufe>=1){R(-13,-8,1,10,HOLZ[3]);R(11,-8,1,10,HOLZ[3])}
    if(stufe>=2)R(-13,-8,25,1,HOLZ[1]);
    if(stufe>=3){R(-13,-9,1,1,akzent);R(11,-9,1,1,akzent)}
    return}
  if(form==='rund'){
    for(let k=0;k<[3,6,8,8][stufe];k++){const a=k/8*Math.PI*2;R(Math.round(Math.cos(a)*6)-1,Math.round(Math.sin(a)*3)-5,3,2,STEIN[k%3])}
    if(stufe>=2){R(-7,-17,1,12,HOLZ[1]);R(6,-17,1,12,HOLZ[1]);R(-8,-18,16,2,HOLZ[0])}
    if(stufe>=3){R(-3,-6,6,2,'#2e638b');R(-1,-16,2,5,akzent)}
    return}
  /* Fundament */
  R(-12,-12,24,12,STEIN[1]);R(-11,-11,22,10,stufe===0?HOLZ[2]:STEIN[0]);
  if(stufe===0){for(let i=0;i<5;i++)R(-10+i*4,-8,1,1,HOLZ[1]);R(14,-4,4,2,HOLZ[1]);R(14,-2,4,1,HOLZ[3]);return}
  const hoch=form==='turm'?22:form==='kuppel'?0:10;
  if(form==='kuppel'){
    const hRows=stufe===1?4:stufe===2?8:10;
    for(let r=0;r<hRows;r++){const w=Math.round(Math.sqrt(1-((r)/10)**2)*11);R(-w,-2-r,w*2,1,r%3?haupt:akzent)}
    if(stufe>=3){R(-2,-6,4,4,'#3a3430');R(-1,-6,2,1,akzent)}
    return}
  /* Wände */
  R(-11,-2-hoch,22,hoch,stufe===1?HOLZ[0]:haupt);
  if(stufe===1){for(let k=0;k<4;k++)R(-11+k*7,-4-hoch,2,hoch+2,HOLZ[3]);R(-12,-3-hoch,24,1,HOLZ[2]);return}
  R(-11,-2-hoch,22,1,'rgba(255,255,255,.18)');
  /* Dach: bei Stufe 2 nur das Gerüst */
  const dachY=-2-hoch;
  if(stufe===2){for(let k=0;k<6;k++)R(-11+k*4,dachY-8,1,8,HOLZ[1]);R(-12,dachY-9,24,1,HOLZ[2]);return}
  if(form==='turm'){for(let r=0;r<8;r++)R(-8+r,dachY-r-1,16-r*2,1,r%2?akzent:'#7a3426');R(-2,dachY+4,4,4,'#3a3430');R(-1,dachY-3+12,2,2,'#f2d488')}
  else{for(let r=0;r<9;r++){R(-13+r,dachY-r-1,26-r*2,1,akzent);if(r%2)R(-13+r,dachY-r-1,26-r*2,1,'rgba(0,0,0,.16)')}R(-13,dachY-1,26,1,'rgba(0,0,0,.25)')}
  R(-2,-8,4,6,'#5c3b22');
  R(5,-8,3,3,'#3a3430');R(-8,-8,3,3,'#3a3430');
  if(form==='muehle'){const mx=0,my=dachY-6;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])for(let k=1;k<7;k++)R(mx+dx*k,my+dy*k,1,1,HOLZ[2])}
  if(/Kamin/.test(info.name))R(6,dachY-8,3,5,STEIN[1]);
}}

/* ---------- Pflanzen: Keim, jung, blüht (als kleine Gruppe) ---------- */
const GRUPPE=[[0,0],[-3,-1],[3,-1],[-1,-3],[2,-4]];
function pflanze(stufe){return (c,x,y,info)=>{
  const R=mal(c,x,y),[haupt,akzent]=info.farbe,winter=info.gebietArt==='berge';
  const gruen=winter?'#4f7a5a':'#4f8a34',gruen2=winter?'#2f5a3c':'#3c6e2a';
  R(-5,0,10,1,SCHATTEN);
  if(stufe===0){for(const [dx,dy] of GRUPPE.slice(0,3)){R(dx,dy-1,1,1,gruen);R(dx-1,dy-2,1,1,'#8cc05a')}return}
  const n=stufe===1?4:5;
  for(const [dx,dy] of GRUPPE.slice(0,n)){R(dx-1,dy-2,3,2,gruen2);R(dx,dy-4,1,3,gruen);
    if(stufe===2){R(dx-1,dy-5,3,2,haupt);R(dx,dy-5,1,1,akzent)}else R(dx-1,dy-4,1,1,'#8cc05a')}
}}

/* ---------- Tiere: Spuren, Unterschlupf, scheu, bleibt ---------- */
function spuren(c,x,y){const R=mal(c,x,y);for(let k=0;k<4;k++){R(-6+k*3,-1-(k%2)*2,1,1,'rgba(60,40,30,.55)');R(-5+k*3,-1-(k%2)*2,1,1,'rgba(60,40,30,.4)')}}
function unterschlupf(c,x,y,info){const R=mal(c,x,y),winter=info.gebietArt==='berge';spuren(c,x+10,y+2);
  R(-5,-4,10,4,winter?'#c6d3de':'#5a4a30');R(-4,-5,8,1,winter?'#e8eef2':'#7a6040');R(-2,-3,4,3,'#2a2320')}
/* Einfache Figur, für "scheu" (halb hinter einem Busch) und "bleibt" */
export function TIER_FIGUR(c,x,y,info,hebung=0,scheu=false){
  const R=mal(c,x,y-hebung*2),[haupt,akzent]=info.farbe,name=info.name;
  mal(c,x,y)(-4,0,8,1,SCHATTEN);
  if(/Pinguin/.test(name)){for(const dx of [-3,2]){R(dx,-6,3,6,haupt);R(dx+1,-5,1,4,akzent);R(dx+1,-6,1,1,'#e0a030')}}
  else if(/Yeti/.test(name)){R(-3,-10,6,10,haupt);R(-4,-8,1,5,haupt);R(3,-8,1,5,haupt);R(-2,-9,4,2,akzent);R(-1,-9,1,1,'#2a2320');R(1,-9,1,1,'#2a2320')}
  else if(/Möwen|Ente|Schwan|Eisvogel|Storch|Reiher|Eule|Hühner|Schneeeule/.test(name)){R(-2,-4,5,3,haupt);R(2,-6,2,3,haupt);R(4,-5,1,1,akzent);R(-1,-3,3,1,akzent)}
  else if(/Libellen|Krabbe|Frosch/.test(name)){R(-2,-2,4,2,haupt);R(-3,-3,1,1,akzent);R(2,-3,1,1,akzent)}
  else{R(-3,-4,6,3,haupt);R(2,-6,2,3,haupt);R(-3,-1,1,1,haupt);R(2,-1,1,1,haupt);R(-1,-2,3,1,akzent);R(3,-5,1,1,'#2a2320')}
  if(scheu){const g=info.gebietArt==='berge'?['#c6d3de','#e8eef2']:['#2f5a2c','#3f7236'];mal(c,x,y)(-6,-4,6,4,g[0]);mal(c,x,y)(-5,-5,4,1,g[1])}
}

/* ---------- Überraschungen: Hinweis, da ---------- */
function hinweis(c,x,y){const R=mal(c,x,y);R(-2,-3,1,1,'rgba(240,230,200,.8)');R(2,-5,1,1,'rgba(240,230,200,.6)');R(0,-1,1,1,'rgba(205,187,240,.8)')}
function ueberraschungDa(c,x,y,info){const R=mal(c,x,y),[haupt,akzent]=info.farbe,name=info.name;R(-4,0,8,1,SCHATTEN);
  if(/Pilzring/.test(name)){for(let k=0;k<6;k++){const a=k/6*Math.PI*2,px=Math.round(Math.cos(a)*5),py=Math.round(Math.sin(a)*2)-2;R(px,py,1,2,'#e8dcc0');R(px-1,py-1,3,1,'#b8402e')}return}
  if(/Steinkreis|Hünengrab/.test(name)){for(let k=0;k<5;k++){const a=k/5*Math.PI*2;R(Math.round(Math.cos(a)*5)-1,Math.round(Math.sin(a)*2)-3,2,3,STEIN[k%3])}return}
  if(/Schneemann/.test(name)){R(-3,-5,6,5,'#f7f9fb');R(-2,-9,4,4,'#f7f9fb');R(0,-8,1,1,'#e07a2a');R(-2,-10,4,1,'#3a3430');return}
  if(/Laterne|Glühwürmchen|Nordlicht/.test(name)){R(0,-8,1,8,HOLZ[3]);R(-1,-10,3,3,'#ffd98a');R(-1,-10,3,1,'#fff0c0');return}
  if(/Vogelhaus|Bienenstock|Bienenhaus/.test(name)){R(0,-6,1,6,HOLZ[3]);R(-2,-10,5,4,haupt);R(-3,-11,7,1,akzent);R(0,-8,1,1,'#2a2320');return}
  R(-3,-4,6,4,haupt);R(-3,-5,6,1,akzent);R(-1,-3,2,1,'rgba(255,255,255,.4)');
}

export const ZEICHNER={
  bauwerk:[bau(0),bau(1),bau(2),bau(3)],
  pflanze:[pflanze(0),pflanze(1),pflanze(2)],
  tier:[spuren,unterschlupf,null,null],          // Stufe 2 und 3 zeichnet TIER_FIGUR in der Ebene "Tiere"
  ueberraschung:[hinweis,ueberraschungDa]
};

/* Was nachts leuchtet: Fenster fertiger Bauwerke, Laternen, Glühwürmchen. Liste von {x, y, r, farbe, flackern} */
export function lichterVon(art,stufe,name,x,y,letzte){
  if(art==='bauwerk'&&stufe===letzte){const form=formVon(name);
    if(form==='steg'||form==='rund')return [];
    if(form==='turm')return [{x,y:y-60,r:26,farbe:'255,214,140',flackern:.15}];
    return [{x:x+13,y:y-13,r:14,farbe:'255,205,130',flackern:.1},{x:x-13,y:y-13,r:14,farbe:'255,205,130',flackern:.1}]}
  if(art==='ueberraschung'&&stufe===letzte&&/Laterne|Glühwürmchen|Nordlicht|Leuchtturm/.test(name))return [{x,y:y-18,r:20,farbe:/Nordlicht/.test(name)?'150,240,200':'255,214,140',flackern:.35}];
  return [];
}
