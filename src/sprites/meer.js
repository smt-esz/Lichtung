/* Grafiken der Meereswelt (Paket 14). Alle Dinge sind eigens gezeichnet, nichts ist abgeleitet.
   Seit Paket 17 dazu die Dinge der Vulkaninsel und zwei Küstenvögel (vulkaninsel.js). */
import {MEER_BAUWERKE} from './meerbauten.js';
import {MEER_PFLANZEN} from './meerpflanzen.js';
import {MEER_TIERE} from './meertiere.js';
import {MEER_FUNDE} from './meerfunde.js';
import {VULKAN} from './vulkaninsel.js';
export const MEER={bauwerk:{...MEER_BAUWERKE,...VULKAN.bauwerk},pflanze:{...MEER_PFLANZEN,...VULKAN.pflanze},
  tier:{...MEER_TIERE,...VULKAN.tier},ueberraschung:{...MEER_FUNDE,...VULKAN.ueberraschung}};
