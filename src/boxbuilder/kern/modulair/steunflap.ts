// H11.2, H27 MR2, V885 (0.9.7, stap F; STOP 2, vraag 6; PH-095-5): de flap van 8 aan het eind van een steun plakt op de wand
// ernaast. Is daar de opening van een lade (LC4, LK1), dan is er niets om op te plakken en zit de flap in de weg van de lade: de flap
// aan dat eind vervalt en het vel van die steun is 8 korter. Elk ander eind houdt zijn flap. Geen DOM.
import type { Bekledingsvlak } from "../bekleding/vlakken";
import { SCHOT_FLAP } from "../bekleding/vormen";
import { gatRuimte } from "../bouwstenen/opening";
import type { Blok3D } from "../ruimte";
import { wandAssen } from "./bouw";
import type { ModulairPlan, WandOpening } from "./module/gedeeld";

/** Zoveel moet de flap minstens in de opening liggen (mm), zoveel mag het eind van de steun van de wand af liggen (papier, H1.1). */
const RAAKT = 0.5;
const BIJ_WAND = 4;

export function zonderFlapBijLade(bekleding: Bekledingsvlak[], plan: Pick<ModulairPlan, "steunen" | "lades">, openingen: readonly WandOpening[], wandVan: (o: WandOpening) => Blok3D | undefined, blokken: readonly Blok3D[]): Bekledingsvlak[] {
  const lades = new Set((plan.lades ?? []).flatMap((l) => l.exemplaren.map((e) => e.pad)));
  const ruimten = openingen.flatMap((o) => {
    const wand = o.lades || lades.has(o.pad) ? wandVan(o) : undefined;
    if (!wand) return [];
    const g = o.gebied ?? { x0: 0, x1: o.wand.lengte, y0: o.z0, y1: o.z1 };
    return gatRuimte(wand, [{ x: g.x0, y: g.y0, l: g.x1 - g.x0, b: g.y1 - g.y0 }], wandAssen(o.kant)).map((r) => ({ ...r, as: wandAssen(o.kant).u === 0 ? (2 as const) : (0 as const) }));
  });
  if (!ruimten.length) return bekleding;
  const perId = new Map(blokken.map((b) => [b.id, b]));
  const zonder = new Map<string, "begin" | "eind" | "beide">();
  for (const s of plan.steunen.flatMap((x) => x.exemplaren.flat())) {
    const b = perId.get(s.blok);
    if (!b) continue;
    // de steun ligt langs `as`; de flap gaat aan de vrije zijde (weg van zijn wand) haaks naar buiten
    const as = s.richting[0] !== 0 ? 2 : 0;
    const dwars = as === 0 ? 2 : 0;
    const naarMax = s.richting[dwars] < 0;
    const [d0, d1] = naarMax ? [b.max[dwars], b.max[dwars] + SCHOT_FLAP] : [b.min[dwars] - SCHOT_FLAP, b.min[dwars]];
    const open = (eind: "min" | "max") =>
      ruimten.some((r) => {
        const af = eind === "min" ? b.min[as] - r.max[as] : r.min[as] - b.max[as];
        const over = (van: number, tot: number, i: 0 | 1 | 2) => Math.min(tot, r.max[i]) - Math.max(van, r.min[i]) > RAAKT;
        return r.as === as && af > -0.01 && af < BIJ_WAND && over(d0, d1, dwars) && over(b.min[1], b.max[1], 1);
      });
    const [begin, eind] = [open("min"), open("max")];
    if (begin || eind) zonder.set(b.id, begin && eind ? "beide" : begin ? "begin" : "eind");
  }
  if (!zonder.size) return bekleding;
  return bekleding.map((v) => {
    if (!v.blokken.some((z) => zonder.has(z.id))) return v;
    const schotten = (v.extra?.schotten ?? []).map((s) => {
      const plaatsen = v.blokken.flatMap((z, zijde) => (perId.get(z.id)?.code === s.code ? [{ zijde, ...(zonder.has(z.id) ? { zonder: zonder.get(z.id)! } : {}) }] : []));
      return plaatsen.some((x) => x.zonder) ? { ...s, exemplaren: plaatsen } : s;
    });
    return { ...v, extra: { ...v.extra, schotten } };
  });
}
