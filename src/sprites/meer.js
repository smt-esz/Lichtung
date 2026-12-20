/* Grafiken der Meereswelt (Paket 14). Alle Dinge sind eigens gezeichnet, nichts ist abgeleitet.
   Seit Paket 17 dazu die Dinge der Vulkaninsel und zwei Küstenvögel (vulkaninsel.js). */
import {MEER_BAUWERKE} from './meerbauten.js';
import {MEER_PFLANZEN} from './meerpflanzen.js';
import {MEER_TIERE} from './meertiere.js';
import {MEER_FUNDE} from './meerfunde.js';
import {VULKAN} from './vulkaninsel.js';
import {MEER_TIERE_NEU,MEER_BAUWERKE_NEU} from './meerneu.js';   // seit Paket 29
export const MEER={bauwerk:{...MEER_BAUWERKE,...VULKAN.bauwerk,...MEER_BAUWERKE_NEU},pflanze:{...MEER_PFLANZEN,...VULKAN.pflanze},
  tier:{...MEER_TIERE,...VULKAN.tier,...MEER_TIERE_NEU},ueberraschung:{...MEER_FUNDE,...VULKAN.ueberraschung}};
