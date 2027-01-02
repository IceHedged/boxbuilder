// KaftCraft, KC:RL4, KC:RL5, KC:RL15, KC:RL16: vormen toevoegen, wijzigen, groeperen en op hun vlak houden.
// Zuiver: elke functie geeft een nieuwe lijst terug. Alle maten in mm.
import { begrens, begrensGroep, bewerkGroep, groepMaat, randVan, verhouding, type ReliefVorm } from "../../boxbuilder/kern/bouwstenen/relief";
import type { Kaftvorm } from "./ontwerp";

interface Veld {
  id: string;
  l: number;
  b: number;
}
const r1 = (v: number) => Math.round(v * 10) / 10;
const r2 = (v: number) => Math.round(v * 100) / 100;
export const graad = (v: number) => ((((Math.round(v) + 180) % 360) + 360) % 360) - 180;
const netjes = (r: Kaftvorm): Kaftvorm => ({ ...r, l: r1(r.l), b: r1(r.b), x: r1(r.x), y: r1(r.y) });
const fijn = (r: Kaftvorm): Kaftvorm => ({ ...r, l: r2(r.l), b: r2(r.b), x: r2(r.x), y: r2(r.y), ...(r.straal ? { straal: r2(r.straal) } : {}), draai: graad(r.draai ?? 0) });
const vervang = (lijst: readonly Kaftvorm[], nieuw: readonly Kaftvorm[]) => lijst.map((r) => nieuw.find((x) => x.id === r.id) ?? r);

/** De grootste maat van een vorm op een veld (KC:RL5). */
export const ruimteVan = (v: Omit<Veld, "id">) => ({ l: v.l - 2 * randVan(v.l), b: v.b - 2 * randVan(v.b) });

/** KC:RL15: alles wat met deze vorm meegaat: haar groep, of zij alleen. */
export const eenheidVan = (lijst: readonly Kaftvorm[], r: Kaftvorm | undefined): number[] =>
  !r ? [] : r.groep ? lijst.filter((x) => x.groep === r.groep && x.vlak === r.vlak).map((x) => x.id) : [r.id];
/** Een groep van één vorm is geen groep. */
export const ruimGroepenOp = (lijst: readonly Kaftvorm[]): Kaftvorm[] =>
  lijst.map((r) => {
    if (!r.groep || eenheidVan(lijst, r).length > 1) return r;
    const { groep: _, ...rest } = r;
    return rest;
  });

/** De maat van een vorm met haar eigen verhouding, met `groot` als langste zijde. */
export function maatVan(v: Pick<ReliefVorm, "vorm" | "hoeken" | "binnen"> & { paden?: unknown; l?: number; b?: number }, groot: number): { l: number; b: number } {
  const k = v.paden && v.l && v.b ? v.l / v.b : verhouding(v);
  return k >= 1 ? { l: groot, b: groot / k } : { l: groot * k, b: groot };
}

/** KC:RL1: een nieuwe vorm midden op het vlak. Ligt er al een vorm, dan is de nieuwe kleiner, zodat zij erin past. */
export function nieuweVorm(lijst: readonly Kaftvorm[], veld: Veld, v: Omit<ReliefVorm, "x" | "y" | "l" | "b"> & { l?: number; b?: number }, id: number, hoog: boolean): Kaftvorm {
  const op = lijst.filter((r) => r.vlak === veld.id);
  const vrij = ruimteVan(veld);
  const ruim = Math.min(vrij.l, vrij.b);
  let groot = ruim * (ruim < 40 ? 0.85 : 0.6);
  if (op.length) groot = Math.max(Math.min(8, ruim), Math.min(...op.map((r) => Math.min(r.l, r.b))) * 0.42);
  const maat = v.vorm === "rechthoek" || v.vorm === "afgerond" ? { l: groot, b: groot * 0.7 } : maatVan(v, groot);
  const nieuw: Kaftvorm = {
    id, vlak: veld.id, x: 0, y: 0, draai: 0,
    vast: v.vorm === "svg", // KC:RL4: bij een SVG staat de verhouding vast
    ...(hoog ? { hoog: true } : {}),
    ...(v.vorm === "ster" ? { diep: Math.round((1 - (v.binnen ?? 0.5)) * 100) } : {}),
    ...(v.vorm === "veelhoek" || v.vorm === "ster" ? { straal: 0 } : {}),
    ...v,
    l: r1(maat.l),
    b: r1(maat.b),
  };
  return netjes(begrens(nieuw, veld));
}

/** KC:RL4: één vorm wijzigen; bij een vaste verhouding volgt de andere maat. De vorm blijft op de plaat (KC:RL5). */
export function wijzigVorm(lijst: readonly Kaftvorm[], id: number, nieuw: Partial<Kaftvorm>, veld: Veld): Kaftvorm[] {
  const r = lijst.find((x) => x.id === id);
  if (!r) return [...lijst];
  const u: Kaftvorm = { ...r, ...nieuw };
  if (r.vast) {
    if (nieuw.l !== undefined && nieuw.b === undefined) u.b = (r.b * nieuw.l) / r.l;
    if (nieuw.b !== undefined && nieuw.l === undefined) u.l = (r.l * nieuw.b) / r.b;
  }
  if (nieuw.diep !== undefined) u.binnen = 1 - nieuw.diep / 100;
  if (nieuw.hoeken !== undefined) u.hoeken = Math.round(nieuw.hoeken);
  return vervang(lijst, [netjes(begrens(u, veld))]);
}

export interface Groepwijziging {
  l?: number;
  b?: number;
  x?: number;
  y?: number;
  /** Erbij, per 90°. */
  draai?: number;
  hoog?: boolean;
}
/** KC:RL15: een groep wijzigen: l of b = in verhouding groter of kleiner. `was` = de groep aan het begin van het slepen. */
export function wijzigGroep(lijst: readonly Kaftvorm[], was: readonly Kaftvorm[], nieuw: Groepwijziging, veld: Veld): Kaftvorm[] {
  if (!was.length) return [...lijst];
  const m = groepMaat(was);
  // de kleinste vorm in de groep blijft ten minste 2
  const klein = Math.min(1, 2 / Math.min(...was.flatMap((r) => [r.l, r.b])));
  const schaal = Math.max(klein, nieuw.l ? nieuw.l / m.l : nieuw.b ? nieuw.b / m.b : 1);
  let u = bewerkGroep(was, { schaal, dx: (nieuw.x ?? m.x) - m.x, dy: (nieuw.y ?? m.y) - m.y, draai: nieuw.draai ?? 0 });
  if (nieuw.hoog !== undefined) u = u.map((r) => ({ ...r, hoog: nieuw.hoog! }));
  return vervang(lijst, begrensGroep(u, veld).map(fijn));
}

/** KC:RL16: wordt een vlak kleiner, dan schuift of krimpt een vorm of groep, in verhouding. Geeft dezelfde lijst als er niets verandert. */
export function pasOpVlakken(lijst: Kaftvorm[], velden: readonly Veld[]): Kaftvorm[] {
  let uit = lijst;
  const ver = (a: Kaftvorm, b: Kaftvorm) => (["x", "y", "l", "b"] as const).some((k) => Math.abs(a[k] - b[k]) > 0.11);
  for (const q of velden) {
    const gehad = new Set<number>();
    for (const r of uit.filter((x) => x.vlak === q.id)) {
      if (gehad.has(r.id)) continue;
      const ids = eenheidVan(uit, r);
      for (const x of ids) gehad.add(x);
      const l = uit.filter((x) => ids.includes(x.id));
      const u = l.length > 1 ? begrensGroep(l, q) : [{ ...begrens({ ...r, vast: true }, q), vast: r.vast }];
      if (u.some((x, i) => ver(x, l[i]!))) uit = vervang(uit, u.map(fijn));
    }
  }
  return uit;
}
