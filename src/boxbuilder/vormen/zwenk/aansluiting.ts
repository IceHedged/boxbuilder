// De aansluiting van de regels van de zwenkdoos op de gedeelde code (kern/contract/vorm.ts, register vormen-regels.ts): bouwen
// (H2) en bedienen (H3). De regels zelf staan in regels.ts. Geen DOM.
import type { VormRegels } from "../../kern/contract/vorm";
import { ZWENKDOOS } from ".";
import { zwenkPlafond } from "./beeld";
import { bouwZwenk, zwenkBouwplan } from "./regels";

/** Wat de gedeelde code van de regels van de zwenkdoos vraagt (kern/contract/vorm.ts). */
export const ZWENK_REGELS: VormRegels = {
  vorm: ZWENKDOOS,
  // 27.31, ZN1–ZN4 (0.9.6): de zwenkniveaus: de doos en elke bak door dezelfde motor, daarna de bakken op de rand en de armen
  bouw: (o, h) => bouwZwenk(o, h.berekenRomp, h.voegHulpmiddel),
  // ZN1 (0.9.6): als de bakken gebouwd zijn (anders staat er een gewone doos)
  bouwplan: (r) => (r.modulair?.zwenk?.bakken.length ? zwenkBouwplan(r) : undefined),
  plafond: zwenkPlafond,
  // RP6, ZN1 (0.9.6, V521): naar de zwenkniveaus: de ruimte van de doos blijft de doos (de eerste romp), de bakken zijn
  // leeg; Li, Wi en Hi blijven, alleen de hoogte van de bakken en de splitpen krijgen hun standaard (`basisMaat`).
  // Ontbreken Li, Wi of Hi (een toren uit een bestand): de invoer van de Lege basisdoos
  wissel(o, rest, basis, par) {
    const mist = (["Li", "Wi", "Hi"] as const).filter((k) => o.parameters[k] === undefined);
    const standaard = { Li: 200, Wi: 130, Hi: 70 };
    const parameters = mist.length ? { ...o.parameters, ...Object.fromEntries(mist.map((k) => [k, par(standaard[k])])) } : o.parameters;
    return { ontwerp: { ...o, parameters, modulair: { ...rest, basis } }, meldingen: [{ code: "basisMaat", waarden: { maten: [...mist, "hb", "splitpen"].join(", ") } }] };
  },
};
