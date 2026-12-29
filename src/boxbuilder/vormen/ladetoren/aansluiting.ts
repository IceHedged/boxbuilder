// De aansluiting van de regels van de ladetoren op de gedeelde code (kern/contract/vorm.ts, register vormen-regels.ts): bouwen
// (H2) en bedienen (H3). De regels zelf staan in regels.ts. Geen DOM.
import type { VormRegels } from "../../kern/contract/vorm";
import { LADETOREN, LADETOREN_INVOER } from "../../kern/modulair/boom";
import { metKlepTegenWand } from "../../kern/modulair/klep-wand";
import type { BasisMaat } from "../../kern/modulair/romp-bediening";
import { dikten } from "../../kern/templates/gemeen";
import { LADETOREN_VORM } from ".";
import { bouwLadetoren, ladetorenBouwplan, ladetorenFouten, ladetorenKeuze, ladetorenStand, metLadetoren, type LadetorenWijziging } from "./regels";

/** LO1: het gereedschap van de basis ladetoren (`pasToe`). */
export type LadetorenGereedschap = { soort: "ladetoren" } & LadetorenWijziging;

/** LO1 (V574): de invoer van de basis ladetoren in Eigenschappen. */
export type LadetorenInvoer = { soort: "ladetoren"; dm: BasisMaat; lade: { aan: boolean; hoogte: BasisMaat; greep: "lusje" | "knop" }; sluiting: boolean };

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
  // LO1 (V574): de diepte Dm van het middendeel (standaard 60; 30 tot en met 300), de lade onderin (uit; het ladevak
  // standaard 42) en de sluiting (geen, of pen en lus)
  invoer(m, o) {
    const k = ladetorenKeuze(o);
    return {
      soort: "ladetoren",
      dm: { waarde: k.dm, vrij: m.ladetoren?.dm !== undefined, min: LADETOREN.dmMin, max: LADETOREN.dmMax },
      lade: { aan: !!k.lade, hoogte: { waarde: k.lade?.hoogte ?? LADETOREN.ladevak, vrij: k.lade?.hoogte !== undefined }, greep: k.lade?.greep ?? "lusje" },
      sluiting: k.sluiting === "penLus",
    };
  },
  // LO1 (stap D, V582): het middendeel van de ladetoren is geen romp; zijn lade onderin staat er wel, met haar greep
  eigenKnopen(o) {
    const { lade } = ladetorenKeuze(o);
    return lade ? [{ soort: "middendeel", kinderen: [{ soort: "middenLade", greep: lade.greep ?? "lusje", kinderen: [] }] }] : [];
  },
  // LO1, GP4 (0.9.6, stap D; V582): de greep van de lade onderin het middendeel wisselt (lusje ↔ knop)
  wisselGreep(o) {
    const nu = ladetorenKeuze(o).lade;
    return { soort: "ladetoren", lade: { ...(nu?.hoogte !== undefined ? { hoogte: nu.hoogte } : {}), greep: nu?.greep === "knop" ? "lusje" : "knop" } };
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
