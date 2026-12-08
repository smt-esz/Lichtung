/* PLATZHALTER aus Paket 1: grobe Einteilung nach Stunde der Gerätezeit.
   Die echte Berechnung (Sonnenstand aus Datum und Breitengrad, fließende Übergänge) kommt in Paket 9. */
export function tageszeitJetzt(datum=new Date()){
  const h=datum.getHours();
  if(h>=5&&h<10)return 'morgen';
  if(h>=10&&h<17)return 'tag';
  if(h>=17&&h<21)return 'abend';
  return 'nacht';
}
