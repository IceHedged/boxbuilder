// De vorm ladetoren (H27.31, LO1–LO3), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code
// van de ladetoren vraagt en waar de regels (regels.ts) niet voor nodig zijn. Geen DOM.
import type { Vorm } from "../../kern/contract/vorm";

export const LADETOREN_VORM: Vorm = {
  rompen: "twee",
  inResultaat: (r) => !!r.modulair?.ladetoren,
  // (de rechter romp heeft in elke basis haar naam: `rompNaam`, romp-bediening.ts)
  rompNaam: () => ({ sleutel: "box.romp.links" }),
  // V552, V554: twee gelijke rompen zijn één soort (× 2)
  gelijkeRompen: "onderdeel.ladetorenRomp",
  letters: [[/^(.+)R$/, "box.romp.rechts"]],
};
