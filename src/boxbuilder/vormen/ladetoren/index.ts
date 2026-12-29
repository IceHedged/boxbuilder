// De vorm ladetoren (H27.31, LO1–LO3), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code
// van de ladetoren vraagt en waar de regels (regels.ts) niet voor nodig zijn. Geen DOM.
import type { Vorm } from "../../kern/contract/vorm";

import { BASIS } from "../../kern/modulair/basis";

/** LO1: de ids van de scharnieren van de linker en de rechter romp. */
export const ROMP_SCHARNIER = { links: "rompLinks", rechts: "rompRechts" } as const;
/** LO1 (H11.4, H11.5): de id van de beweging van de lade onderin het middendeel. */
export const MIDDEN_LADE = "middenLade";

export const LADETOREN_VORM: Vorm = {
  rompen: "twee",
  inResultaat: (r) => !!r.modulair?.ladetoren,
  maxHoek: (r) => Object.fromEntries((r.modulair?.ladetoren?.rompen ?? []).map((x) => [x.scharnier, r.modulair!.ladetoren!.maxHoek])),
  // LO2: het scharnier van de linker romp heet "rompLinks"; haar romp is de eerste (het segment "bak")
  rompVanScharnier: (_o, scharnier) => (scharnier === ROMP_SCHARNIER.links ? BASIS.ladetoren.segment : undefined),
  schuifNaam: (lade) => (lade === MIDDEN_LADE ? "box.schuif.middenLade" : undefined),
  // (de rechter romp heeft in elke basis haar naam: `rompNaam`, romp-bediening.ts)
  rompNaam: () => ({ sleutel: "box.romp.links" }),
  // V552, V554: twee gelijke rompen zijn één soort (× 2)
  gelijkeRompen: "onderdeel.ladetorenRomp",
  letters: [[/^(.+)R$/, "box.romp.rechts"]],
};
