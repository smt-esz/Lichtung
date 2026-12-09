/* Seit Paket 18: Was die Dinge der Urzeit wirklich waren und wann sie lebten. Das Schild zeigt es klein unter dem Namen.
   Die Zeitalter sind nachgeschlagen (Wikipedia und Fachartikel, Stand Dezember 2026) und bewusst grob: nur das Erdzeitalter,
   keine Millionen Jahre. Auf einer Karte leben sie gemischt (entschieden vor Paket 18). */
export const ZEITALTER=Object.freeze({
  /* Tiere */
  'Brachiosaurus':'Dinosaurier, Jura','Stegosaurus':'Dinosaurier, Jura','Compsognathus':'Dinosaurier, Jura',
  'Triceratops':'Dinosaurier, Kreide','Tyrannosaurus':'Dinosaurier, Kreide','Ankylosaurus':'Dinosaurier, Kreide','Parasaurolophus':'Dinosaurier, Kreide',
  'Pteranodon':'Flugsaurier, Kreide','Plesiosaurus':'Meeresreptil, Jura','Deinosuchus':'Riesenkrokodil, Kreide','Archelon':'Meeresschildkröte, Kreide',
  'Beelzebufo':'Riesenfrosch, Kreide','Meganeura':'Rieseninsekt, Karbon','Arthropleura':'Tausendfüßer, Karbon','Dunkleosteus':'Panzerfisch, Devon',
  'Trilobit':'Gliederfüßer, Kambrium bis Perm','Dimetrodon':'Verwandter der Säugetiere, Perm',
  'Argentinosaurus':'Dinosaurier, Kreide','Lessemsaurus':'Dinosaurier, Trias','Rhamphorhynchus':'Flugsaurier, Jura','Quetzalcoatlus':'Flugsaurier, Kreide',
  'Thililua':'Meeresreptil, Kreide','Hybodus':'Urhai, Trias bis Kreide',
  /* Pflanzen: wer heute noch lebt, steht so da */
  'Baumfarn':'lebt bis heute','Schachtelhalme':'leben bis heute','Palmfarn':'lebt bis heute','Ginkgo':'lebt bis heute','Araukarie':'lebt bis heute',
  'Metasequoia':'Urweltmammutbaum, lebt bis heute','Osmunda':'Königsfarn, lebt bis heute','Bärlapp':'lebt bis heute','Magnolie':'Blütenpflanze, seit der Kreide',
  'Lepidodendron':'Schuppenbaum, Karbon','Calamites':'Riesenschachtelhalm, Karbon','Tempskya':'Baumfarn, Kreide','Cooksonia':'frühe Landpflanze, Silur',
  'Archaefructus':'frühe Blütenpflanze, Kreide','Glossopteris':'Samenfarn, Perm','Williamsonia':'Samenpflanze, Jura','Weichselia':'Farn, Jura und Kreide',
  'Stromatolith':'aus Bakterien, bis heute'
});
export const zeitalterVon=name=>ZEITALTER[name]??null;
