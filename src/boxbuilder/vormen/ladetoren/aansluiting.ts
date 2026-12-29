// De aansluiting van de regels van de ladetoren op de gedeelde code (kern/contract/vorm.ts, register vormen-regels.ts): bouwen
// (H2) en bedienen (H3). De regels zelf staan in regels.ts. Geen DOM.
import type { VormRegels } from "../../kern/contract/vorm";
import { LADETOREN_INVOER } from "../../kern/modulair/boom";
import { metKlepTegenWand } from "../../kern/modulair/klep-wand";
import { dikten } from "../../kern/templates/gemeen";
import { LADETOREN_VORM } from ".";
import { bouwLadetoren, ladetorenBouwplan, ladetorenFouten, ladetorenStand, metLadetoren, type LadetorenWijziging } from "./regels";

/** LO1: het gereedschap van de basis ladetoren (`pasToe`). */
export type LadetorenGereedschap = { soort: "ladetoren" } & LadetorenWijziging;

/** Wat de gedeelde code van de regels van de ladetoren vraagt (kern/contract/vorm.ts). */
export const LADETOREN_REGELS: VormRegels = {
  vorm: LADETOREN_VORM,
  gereedschap: {
    // LO1: het middendeel hoort bij de basis ladetoren
    soort: "ladetoren",
    basis: "ladetorenBasis",
    pas(o, g) {
      const { soort: _s, ...wijziging } = g as LadetorenGereedschap;
      void _s;
      return metLadetoren(o, wijziging);
    },
  },
  // LO2 (V570, voorlopig): een deurtje of een gat in een dichte wand heeft zijn eigen woord in de remedie (`ladeTorenWand`)
  fouten: (o, weiger) => ladetorenFouten(o).map((f) => ({ sleutel: `${f.code}|${f.pad}`, weigering: { ...weiger(f.code, f.waarden), ...(f.reden ? { reden: f.reden } : {}), ...(f.remedie ? { remedie: f.remedie } : {}) } })),
  // RP6 (0.9.7, stap D; V842, O-096-30): de ladetoren heeft rompen, geen bakken
  basisRompen: { reden: "weiger.basisRompen.reden.ladetoren", remedie: "weiger.basisRompen.remedie.ladetoren" },
  // 27.31, LO1, LO2 (0.9.6): elke romp door dezelfde motor, daarna op haar plaats
  // V633 (O-096-61): een klep onder de rand die naar een wand scharniert, gaat open tot waar zij de wand raakt
  bouw: (o, h) => metKlepTegenWand(o, bouwLadetoren(o, h.berekenRomp, h.voegHulpmiddel), dikten(o).p),
  bouwplan: ladetorenBouwplan,
  rompenOpen: (r) => ladetorenStand(r, "open"),
  // RP6, LO1 (0.9.6): naar de ladetoren: de ruimte van de doos wordt de linker romp, de rechter is leeg; Li, Wi en Hi
  // krijgen de standaard van de Ladetoren (één romp van binnen 100 × 80 × 132) en de app meldt het (`basisMaat`)
  wissel(o, rest, basis, par) {
    const maten = Object.fromEntries(Object.entries(LADETOREN_INVOER).map(([k, w]) => [k, par(w)]));
    return { ontwerp: { ...o, parameters: { ...o.parameters, ...maten }, modulair: { ...rest, basis } }, meldingen: [{ code: "basisMaat", waarden: { maten: Object.keys(LADETOREN_INVOER).join(", ") } }] };
  },
};
