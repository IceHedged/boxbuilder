// De vorm zwenkdoos (H27.31, ZN1–ZN4), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code
// van de zwenkdoos vraagt en waar de regels (regels.ts) niet voor nodig zijn. Geen DOM.
import type { Vorm } from "../../kern/contract/vorm";

export const ZWENKDOOS: Vorm = {
  rompen: "zwenk",
  inResultaat: (r) => !!r.modulair?.zwenk,
  // H27.31, ZN4 (0.9.6, stap E; V601): wat recht omhoog uit zijn vak gaat (een inzet), blijft in de beelden liggen. De inzet
  // in de doos gaat anders door de rand van de open zwenkbakken, en een inzet in een zwenkbak zweeft erboven
  openStand: (r, stand) => ({ ...stand, lades: { ...stand.lades, ...Object.fromEntries((r.lades ?? []).filter((l) => l.richting[1] > 0).map((l) => [l.id, 0])) } }),
};
