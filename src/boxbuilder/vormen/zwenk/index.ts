// De vorm zwenkdoos (H27.31, ZN1–ZN4), de lichte laag van het register (kern/contract/vorm.ts): alles wat de gedeelde code
// van de zwenkdoos vraagt en waar de regels (regels.ts) niet voor nodig zijn. Geen DOM.
import type { Vorm } from "../../kern/contract/vorm";
import { BASIS } from "../../kern/modulair/basis";

/** RP1, ZN1 (0.9.6): de namen van de twee zwenkbakken in het veld `rompen`. */
export const ZWENK_LINKS = "zwenkLinks";
export const ZWENK_RECHTS = "zwenkRechts";

export const ZWENKDOOS: Vorm = {
  rompen: "zwenk",
  inResultaat: (r) => !!r.modulair?.zwenk,
  rompNaam: (_o, romp) => (romp === BASIS.zwenk.segment ? undefined : { sleutel: romp === ZWENK_LINKS ? "box.romp.zwenkLinks" : "box.romp.zwenkRechts" }),
  // V552, V554: twee gelijke zwenkbakken zijn één soort (× 2)
  gelijkeRompen: "onderdeel.zwenkBak",
  letters: [
    [/^(.+)ZR$/, "box.romp.zwenkRechts"],
    [/^(.+)Z$/, "onderdeel.zwenkBak"],
  ],
  zwenkendeBakken: (r) => r.modulair?.zwenk?.bakken ?? [],
  // H27.31, ZN4 (0.9.6, stap E; V601): wat recht omhoog uit zijn vak gaat (een inzet), blijft in de beelden liggen. De inzet
  // in de doos gaat anders door de rand van de open zwenkbakken, en een inzet in een zwenkbak zweeft erboven
  openStand: (r, stand) => ({ ...stand, lades: { ...stand.lades, ...Object.fromEntries((r.lades ?? []).filter((l) => l.richting[1] > 0).map((l) => [l.id, 0])) } }),
};
