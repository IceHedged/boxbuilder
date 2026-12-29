// De vorm zwenkdoos (H27.31, ZN1–ZN4), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code
// van de zwenkdoos vraagt en waar de regels (regels.ts) niet voor nodig zijn. Geen DOM.
import type { Vorm } from "../../kern/contract/vorm";

export const ZWENKDOOS: Vorm = {
  rompen: "zwenk",
  inResultaat: (r) => !!r.modulair?.zwenk,
};
