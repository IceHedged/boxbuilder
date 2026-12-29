// De aansluiting van de regels van de ladetoren op de gedeelde code (kern/contract/vorm.ts, register vormen-regels.ts): bouwen
// (H2) en bedienen (H3). De regels zelf staan in regels.ts. Geen DOM.
import type { VormRegels } from "../../kern/contract/vorm";
import { LADETOREN_INVOER } from "../../kern/modulair/boom";
import { metKlepTegenWand } from "../../kern/modulair/klep-wand";
import { dikten } from "../../kern/templates/gemeen";
import { LADETOREN_VORM } from ".";
import { bouwLadetoren, ladetorenBouwplan } from "./regels";

/** Wat de gedeelde code van de regels van de ladetoren vraagt (kern/contract/vorm.ts). */
export const LADETOREN_REGELS: VormRegels = {
  vorm: LADETOREN_VORM,
  // 27.31, LO1, LO2 (0.9.6): elke romp door dezelfde motor, daarna op haar plaats
  // V633 (O-096-61): een klep onder de rand die naar een wand scharniert, gaat open tot waar zij de wand raakt
  bouw: (o, h) => metKlepTegenWand(o, bouwLadetoren(o, h.berekenRomp, h.voegHulpmiddel), dikten(o).p),
  bouwplan: ladetorenBouwplan,
  // RP6, LO1 (0.9.6): naar de ladetoren: de ruimte van de doos wordt de linker romp, de rechter is leeg; Li, Wi en Hi
  // krijgen de standaard van de Ladetoren (één romp van binnen 100 × 80 × 132) en de app meldt het (`basisMaat`)
  wissel(o, rest, basis, par) {
    const maten = Object.fromEntries(Object.entries(LADETOREN_INVOER).map(([k, w]) => [k, par(w)]));
    return { ontwerp: { ...o, parameters: { ...o.parameters, ...maten }, modulair: { ...rest, basis } }, meldingen: [{ code: "basisMaat", waarden: { maten: Object.keys(LADETOREN_INVOER).join(", ") } }] };
  },
};
