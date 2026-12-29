// De aansluiting van de regels van de toren op de gedeelde code (kern/contract/vorm.ts, register vormen-regels.ts): bouwen
// (H2) en bedienen (H3). De regels zelf staan in regels.ts en bouwen.ts. Geen DOM.
import type { VormRegels } from "../../kern/contract/vorm";
import { metKlepTegenWand } from "../../kern/modulair/klep-wand";
import { BAKKENTOREN, BAKKENTOREN_INVOER, BAKKENTOREN_NIEUW } from "../../kern/templates/bakkentoren";
import { dikten } from "../../kern/templates/gemeen";
import { TOREN_VORM } from ".";
import { berekenToren, torenBakBasis, torenOntwerp } from "./bouwen";
import { torenBouwplan, torenFouten, torenKaderRemedie } from "./regels";

/** RP6, H17.2: de invoer van de toren die geen standaardwaarde in het ontwerp heeft (ontbreekt = de standaard van H17.2). */
const TOREN_EIGEN = new Set(["bovenkant", "scharnierhoek", "vast", "hb", "c", "v", "j", "sd"]);

/** TO1 (V574): de basis toren heeft in Eigenschappen het paneel van de Bakkentoren. */
export type TorenInvoer = { soort: "toren" };

/** Wat de gedeelde code van de regels van de toren vraagt (kern/contract/vorm.ts). */
export const TOREN_REGELS: VormRegels = {
  vorm: TOREN_VORM,
  // TO1: de invoer van H17.2 (het paneel van de Bakkentoren), niet Li, Wi en Hi
  invoer: () => ({ soort: "toren" }),
  // TO1: de remedie van een kader in een torenbak
  kaderRemedie(uit) {
    const code = /^weiger\.(.+)\.reden$/.exec(uit.reden)?.[1];
    const remedie = code ? torenKaderRemedie(code, uit.waarden) : undefined;
    return remedie ? { ...uit, remedie: `weiger.${remedie}.remedie` } : undefined;
  },
  // TO2: de regels van de toren
  fouten: (o) => torenFouten(o).map((f) => ({ sleutel: `${f.code}|${f.pad}`, weigering: { reden: `weiger.${f.code}.reden`, remedie: f.remedie ?? `weiger.${f.code}.remedie`, waarden: f.waarden } })),
  // V633 (O-096-61): een klep onder de rand die naar een wand scharniert, gaat open tot waar zij de wand raakt
  bouw: (o, hulp) => metKlepTegenWand(o, berekenToren(o, hulp), dikten(o).p),
  basisOntwerp: torenOntwerp,
  rompBasis: torenBakBasis,
  // TO1, RP5 (0.9.6, stap C deel 3): een toren met inhoud: de onderdelen van de Bakkentoren en de bakken met inhoud
  bouwplan: (r, bekleding) => torenBouwplan(r, BAKKENTOREN.bouwplan(r, bekleding)),
  wissel(o, rest, basis, par) {
    // naar de toren: de standaard van H17.2 en van een nieuw ontwerp (BA3)
    const invoer: Record<string, number> = { ...BAKKENTOREN_INVOER, ...BAKKENTOREN_NIEUW };
    // RP6: de toren krijgt zijn STANDAARD (H17.2: dak, de hoogte H vast, de scharnierhoek achter, de helften om en om):
    // wat een eerdere toren in het ontwerp liet staan (deksel, vaste bakhoogte, een omgewisselde helft, eigen c, v, j,
    // sd), vervalt, anders is de toren half de standaard en half de oude. `hd` blijft: het is ook de rand van het losse
    // deksel van de basis bak (MR15)
    const oud = Object.fromEntries(Object.entries(o.parameters).filter(([k]) => !TOREN_EIGEN.has(k) && !/^helft\d+$/.test(k)));
    const parameters = { ...oud, ...Object.fromEntries(Object.entries(invoer).map(([k, w]) => [k, par(w)])) };
    return {
      ontwerp: { ...o, parameters, modulair: { ...rest, basis } },
      meldingen: [{ code: "basisMaat", waarden: { maten: Object.keys(BAKKENTOREN_INVOER).join(", ") } }],
    };
  },
};
