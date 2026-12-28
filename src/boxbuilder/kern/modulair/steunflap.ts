// H11.2, H27 MR2, V885 (0.9.7, stap F; STOP 2, vraag 6; PH-095-5): de flap van 8 aan het eind van een steun plakt op de wand
// ernaast. Is daar de opening van een lade (LC4, LK1), dan is er niets om op te plakken en zit de flap in de weg van de lade: de flap
// aan dat eind vervalt en het vel van die steun is 8 korter. Elk ander eind houdt zijn flap.
// V1005 (0.9.7, STOP 3, antwoord 9; O-097-58): bij een schot tussen twee vakken vervalt alleen de flap aan de kant van de lade; de
// maat van het vel blijft. Alleen met een lade aan beide kanten is het vel aan dat eind 8 korter. Geen DOM.
import type { Bekledingsvlak } from "../bekleding/vlakken";
import { SCHOT_FLAP } from "../bekleding/vormen";
import { gatRuimte } from "../bouwstenen/opening";
import type { OpenKant } from "../bouwstenen/schotten";
import type { Blok3D, Vec3 } from "../ruimte";
import { wandAssen } from "./bouw";
import type { ModulairPlan, WandOpening } from "./module/gedeeld";

/** Zoveel moet de flap minstens in de opening liggen (mm), zoveel mag het eind van de steun van de wand af liggen (papier, H1.1). */
const RAAKT = 0.5;
const BIJ_WAND = 4;

interface Ruimte {
  min: Vec3;
  max: Vec3;
  /** De as haaks op de wand. */
  as: 0 | 2;
}

/** De openingen van de lades (niet van een deurtje), in de wereld. */
export function ladeRuimten(plan: Pick<ModulairPlan, "lades">, openingen: readonly WandOpening[], wandVan: (o: WandOpening) => Blok3D | undefined): Ruimte[] {
  const lades = new Set((plan.lades ?? []).flatMap((l) => l.exemplaren.map((e) => e.pad)));
  return openingen.flatMap((o) => {
    const wand = o.lades || lades.has(o.pad) ? wandVan(o) : undefined;
    if (!wand) return [];
    const g = o.gebied ?? { x0: 0, x1: o.wand.lengte, y0: o.z0, y1: o.z1 };
    return gatRuimte(wand, [{ x: g.x0, y: g.y0, l: g.x1 - g.x0, b: g.y1 - g.y0 }], wandAssen(o.kant)).map((r) => ({ ...r, as: wandAssen(o.kant).u === 0 ? (2 as const) : (0 as const) }));
  });
}

type Doos = Pick<Blok3D, "min" | "max">;

/** Ligt de flap van 8 aan dit eind en aan deze kant van de plaat in de opening van een lade? */
function inOpening(b: Doos, as: 0 | 2, eind: "min" | "max", kant: "min" | "max", ruimten: readonly Ruimte[]): boolean {
  const dwars = as === 0 ? 2 : 0;
  const [d0, d1] = kant === "max" ? [b.max[dwars], b.max[dwars] + SCHOT_FLAP] : [b.min[dwars] - SCHOT_FLAP, b.min[dwars]];
  return ruimten.some((r) => {
    const af = eind === "min" ? b.min[as] - r.max[as] : r.min[as] - b.max[as];
    const over = (van: number, tot: number, i: 0 | 1 | 2) => Math.min(tot, r.max[i]) - Math.max(van, r.min[i]) > RAAKT;
    return r.as === as && af > -0.01 && af < BIJ_WAND && over(d0, d1, dwars) && over(b.min[1], b.max[1], 1);
  });
}

const eindNaam = (begin: boolean, eind: boolean) => (begin && eind ? "beide" : begin ? "begin" : "eind");

export function zonderFlapBijLade(bekleding: Bekledingsvlak[], plan: Pick<ModulairPlan, "steunen">, ruimten: readonly Ruimte[], blokken: readonly Blok3D[]): Bekledingsvlak[] {
  if (!ruimten.length) return bekleding;
  const perId = new Map(blokken.map((b) => [b.id, b]));
  const zonder = new Map<string, "begin" | "eind" | "beide">();
  for (const s of plan.steunen.flatMap((x) => x.exemplaren.flat())) {
    const b = perId.get(s.blok);
    if (!b) continue;
    // de steun ligt langs `as`; de flap gaat aan de vrije zijde (weg van zijn wand) haaks naar buiten
    const as = s.richting[0] !== 0 ? 2 : 0;
    const kant = s.richting[as === 0 ? 2 : 0] < 0 ? "max" : "min";
    const [begin, eind] = [inOpening(b, as, "min", kant, ruimten), inOpening(b, as, "max", kant, ruimten)];
    if (begin || eind) zonder.set(b.id, eindNaam(begin, eind));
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

/**
 * V1005 (0.9.7, STOP 3, antwoord 9; O-097-58; H11.2): de schotten (SK, SL, ook met een gat en in een losse bak). `blokken` zijn alle blokken
 * van de doos, na het maken van de openingen (een schot met een gat is meer blokken met `stuk`). `inLade`: de blokken die met een lade mee
 * bewegen: een schot in de lade zelf plakt op de wanden van de lade en houdt zijn flappen.
 */
export function schotFlapBijLade(bekleding: Bekledingsvlak[], ruimten: readonly Ruimte[], blokken: readonly Blok3D[], inLade: ReadonlySet<string> = new Set()): Bekledingsvlak[] {
  if (!ruimten.length) return bekleding;
  const perId = new Map(blokken.map((b) => [b.id, b]));
  return bekleding.map((v) => {
    if (v.type !== "schotpapier" || !v.extra?.schotten || !v.blokken.every((z) => perId.get(z.id)?.groep === "schot" && !inLade.has(z.id))) return v;
    // de hele schotten: de eerste zijde van elk schot, met de doos om al zijn stukken
    const platen = new Map<string, { zijde: number; code: string; min: Vec3; max: Vec3; ids: string[] }>();
    v.blokken.forEach((z, zijde) => {
      const b = perId.get(z.id)!;
      const p = platen.get(b.stuk ?? b.id);
      if (!p) platen.set(b.stuk ?? b.id, { zijde, code: b.code, min: [...b.min], max: [...b.max], ids: [b.id] });
      else {
        for (const i of [0, 1, 2] as const) [p.min[i], p.max[i]] = [Math.min(p.min[i], b.min[i]), Math.max(p.max[i], b.max[i])];
        p.ids.push(b.id);
      }
    });
    const over = new Set(platen.values());
    const schotten = v.extra.schotten.map((s) => {
      const lang = (p: Doos) => Math.max(p.max[0] - p.min[0], p.max[2] - p.min[2]);
      // (H1.1: het karton is op 0,5 naar beneden afgerond; twee maten met dezelfde code: elk vel bij zijn eigen schotten)
      const eigen = [...over].filter((p) => p.code === s.code && Math.abs(lang(p) + 2 * SCHOT_FLAP - 0.25 - s.lengte) < 0.35).slice(0, s.aantal);
      if (eigen.length !== s.aantal) return s;
      eigen.forEach((p) => over.delete(p));
      const exemplaren = eigen.map((p) => {
        const langs = p.max[0] - p.min[0] >= p.max[2] - p.min[2] ? (0 as const) : (2 as const);
        const open = (["min", "max"] as const).flatMap((eind) => (["min", "max"] as const).flatMap((kant): OpenKant[] => (inOpening(p, langs, eind, kant, ruimten) ? [{ langs, eind, kant }] : [])));
        const heel = (eind: "min" | "max") => open.filter((x) => x.eind === eind).length === 2;
        const los = open.filter((x) => !heel(x.eind));
        return { zijde: p.zijde, ...(p.ids.length > 1 ? { stukken: p.ids } : {}), ...(heel("min") || heel("max") ? { zonder: eindNaam(heel("min"), heel("max")) as "begin" | "eind" | "beide" } : {}), ...(los.length ? { open: los } : {}) };
      });
      return exemplaren.some((x) => x.zonder || x.open) ? { ...s, exemplaren } : s;
    });
    return { ...v, extra: { ...v.extra, schotten } };
  });
}
