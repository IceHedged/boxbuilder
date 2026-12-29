// De vorm toren (H27.31, TO1–TO3), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code van
// de toren vraagt en waar de regels (regels.ts) niet voor nodig zijn. De maten komen uit de Bakkentoren (H17). Geen DOM.
import type { Vorm } from "../../kern/contract/vorm";

export const TOREN_VORM: Vorm = {
  rompen: "lagen",
  // (alleen een toren met inhoud heeft een plan; een lege toren is een Bakkentoren)
  inResultaat: (r) => !!r.modulair?.toren,
};
