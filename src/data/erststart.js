/* Erster Start: Das Onboarding erscheint nur, wenn der Merker `onboardingFertig` in der Meta fehlt
   UND der Stand keinen einzigen Eintrag hat. Wer Einträge hat, bekommt es nie.
   Der Merker liegt in der Meta und ändert das Sicherungsformat nicht. */
export const hatEintraege=stand=>!!stand&&Object.keys(stand.eintraege||{}).length>0;

export function brauchtOnboarding(stand,meta){
  if(meta?.onboardingFertig)return false;
  return !hatEintraege(stand);
}

/* Muss beim Start der Merker nachgetragen werden? Ja, wenn schon Einträge da sind (z. B. bei Nutzern von vor Paket 7c),
   damit das Onboarding auch nach "Alles löschen" nicht plötzlich erscheint. */
export const brauchtMerker=(stand,meta)=>!meta?.onboardingFertig&&hatEintraege(stand);
