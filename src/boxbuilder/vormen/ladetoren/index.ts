// De vorm ladetoren (H27.31, LO1–LO3), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code
// van de ladetoren vraagt en waar de regels (regels.ts) niet voor nodig zijn. Geen DOM.
import type { Vorm } from "../../kern/contract/vorm";

export const LADETOREN_VORM: Vorm = {
  rompen: "twee",
  inResultaat: (r) => !!r.modulair?.ladetoren,
};
