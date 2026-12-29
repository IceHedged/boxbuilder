// De vorm ladetoren (H27.31, LO1–LO3), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code
// van de ladetoren vraagt en waar de regels (regels.ts) niet voor nodig zijn. Geen DOM.
import type { Vorm } from "../../kern/contract/vorm";
import { BASIS } from "../../kern/modulair/basis";

/** RP1, LO1 (0.9.6): de naam van de rechter romp van de ladetoren in het veld `rompen`. */
export const ROMP_RECHTS = "rompRechts";
/** LO1: de ids van de scharnieren van de linker en de rechter romp. */
export const ROMP_SCHARNIER = { links: "rompLinks", rechts: "rompRechts" } as const;
/** LO1 (H11.4, H11.5): de id van de beweging van de lade onderin het middendeel. */
export const MIDDEN_LADE = "middenLade";

export const LADETOREN_VORM: Vorm = {
  rompen: "twee",
  inResultaat: (r) => !!r.modulair?.ladetoren,
  // LO1 (0.9.6): de linker romp (`modulair.ruimte`, het segment "bak") en de rechter
  rompNamen: (_o, segment) => [segment, ROMP_RECHTS],
  rompPlaatsen: (r) => r.modulair?.ladetoren?.rompen ?? [],
  maxHoek: (r) => Object.fromEntries((r.modulair?.ladetoren?.rompen ?? []).map((x) => [x.scharnier, r.modulair!.ladetoren!.maxHoek])),
  // LO2: het scharnier van de linker romp heet "rompLinks"; haar romp is de eerste (het segment "bak")
  rompVanScharnier: (_o, scharnier) => (scharnier === ROMP_SCHARNIER.links ? BASIS.ladetoren.segment : undefined),
  schuifNaam: (lade) => (lade === MIDDEN_LADE ? "box.schuif.middenLade" : undefined),
  sluitingOverNaad: true,
  lusBand: true,
  stukVoorStuk: true,
  korteStrook: true,
  ladeTerug: (r) => r.modulair?.ladetoren?.ladeTerug,
  gedraaid: true,
  // V599, V613: meer dan 45 kartondelen in een ladetoren: elk deel één keer op de tafel
  eenKeerOpTafel: "veel",
  maatNamen: { dm: "box.ladetoren.dm" },
  binnenGroep: "bb.groep.romp",
  ladeReeks: true,
  // (de rechter romp heeft in elke basis haar naam: `rompNaam`, romp-bediening.ts)
  rompNaam: () => ({ sleutel: "box.romp.links" }),
  // V552, V554: twee gelijke rompen zijn één soort (× 2)
  gelijkeRompen: "onderdeel.ladetorenRomp",
  letters: [[/^(.+)R$/, "box.romp.rechts"]],
};
