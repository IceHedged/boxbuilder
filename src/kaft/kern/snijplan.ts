// KaftCraft, KC:KE9: de snijvolgorde voor een stapelsnijder met aanslag (Acropaq): alleen sneden over de volle breedte
// van het stuk. De aanslag is de afstand tot de rand die tegen de aanslag ligt. Geen DOM. Alle maten in mm.
import type { Aftekening } from "../../boxbuilder/kern/aftekenen";

export interface Snijdeel {
  label: string;
  x: number;
  y: number;
  b: number;
  h: number;
}
interface Rechthoek {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
/** Wat er na een snede ligt: een deel op maat, een stuk dat nog gesneden wordt, of een rest. */
export type Stuknaam = { soort: "deel"; deel: string } | { soort: "stuk"; stuk: number; met: string[] } | { soort: "rest" };
export type Resultaat = Stuknaam & { b: number; h: number };
export interface Snijstap {
  /** Het stuk dat je snijdt; null = het vel. */
  van: Stuknaam | null;
  /** "x": de linkerrand ligt tegen de aanslag; "y": de bovenrand. */
  as: "x" | "y";
  /** De plaats van de snede op het vel, en het stuk op het vel. */
  c: number;
  r: Rechthoek;
  aanslag: number;
  /** De lengte van de snede. */
  lengte: number;
  voor: Resultaat;
  achter: Resultaat;
}
/** KC:KE9: een langere snede past niet in de machine. */
export const SNEDE_MAX = 305;
const E = 1e-3;

export const snijdelenVan = (a: Aftekening): Snijdeel[] => a.delen.map((d) => ({ label: d.label, x: d.x, y: d.y, b: d.breedte, h: d.hoogte }));

/** De stappen; `lukt` = false als het vel niet in rechte doorlopende sneden te verdelen is. */
export function snijplan(vel: { breedte: number; hoogte: number }, delen: readonly Snijdeel[]): { stappen: Snijstap[]; lukt: boolean } {
  type Keus = { n: number; as?: "x" | "y"; c?: number; w: number };
  const geheugen = new Map<string, Keus>();
  const helften = (r: Rechthoek, as: "x" | "y", c: number): [Rechthoek, Rechthoek] => (as === "x" ? [{ ...r, x1: c }, { ...r, x0: c }] : [{ ...r, y1: c }, { ...r, y0: c }]);
  const begin = (d: Snijdeel, as: "x" | "y") => d[as];
  const eind = (d: Snijdeel, as: "x" | "y") => d[as] + (as === "x" ? d.b : d.h);
  const isHeel = (r: Rechthoek, d: Snijdeel) => Math.abs(d.x - r.x0) < E && Math.abs(d.y - r.y0) < E && Math.abs(d.x + d.b - r.x1) < E && Math.abs(d.y + d.h - r.y1) < E;
  const zoek = (r: Rechthoek, ds: readonly Snijdeel[]): Keus => {
    if (!ds.length || (ds.length === 1 && isHeel(r, ds[0]!))) return { n: 0, w: 0 };
    const s = JSON.stringify([r, ds.map((d) => d.label)]);
    const oud = geheugen.get(s);
    if (oud) return oud;
    let best: Keus = { n: Infinity, w: -Infinity };
    for (const as of ["x", "y"] as const) {
      const [lo, hi] = as === "x" ? [r.x0, r.x1] : [r.y0, r.y1];
      for (const c of new Set(ds.flatMap((d) => [begin(d, as), eind(d, as)]))) {
        if (c <= lo + E || c >= hi - E || ds.some((d) => begin(d, as) < c - E && eind(d, as) > c + E)) continue;
        const [A, B] = helften(r, as, c);
        const a = ds.filter((d) => eind(d, as) <= c + E);
        const b = ds.filter((d) => begin(d, as) >= c - E);
        const n = 1 + zoek(A, a).n + zoek(B, b).n;
        // gelijk aantal: eerst de snede die een leeg stuk van het vel wegneemt, dan de kortste snede
        const w = (b.length ? 0 : 1e6) - (as === "x" ? r.y1 - r.y0 : r.x1 - r.x0);
        if (n < best.n || (n === best.n && w > best.w)) best = { n, as, c, w };
      }
    }
    geheugen.set(s, best);
    return best;
  };
  const stappen: Snijstap[] = [];
  let nr = 0;
  let lukt = true;
  const naam = (r: Rechthoek, ds: readonly Snijdeel[]): Stuknaam =>
    !ds.length ? { soort: "rest" } : zoek(r, ds).n === 0 ? { soort: "deel", deel: ds[0]!.label } : { soort: "stuk", stuk: ++nr, met: ds.map((d) => d.label) };
  const maat = (q: Rechthoek) => ({ b: q.x1 - q.x0, h: q.y1 - q.y0 });
  const doe = (r: Rechthoek, ds: readonly Snijdeel[], van: Stuknaam | null): void => {
    const k = zoek(r, ds);
    if (!k.n) return;
    const { as, c } = k;
    if (as === undefined || c === undefined || !Number.isFinite(k.n)) {
      lukt = false;
      return;
    }
    const [A, B] = helften(r, as, c);
    const a = ds.filter((d) => eind(d, as) <= c + E);
    const b = ds.filter((d) => !a.includes(d));
    const na = naam(A, a);
    const nb = naam(B, b);
    stappen.push({ van, as, c, r, aanslag: c - (as === "x" ? r.x0 : r.y0), lengte: as === "x" ? r.y1 - r.y0 : r.x1 - r.x0, voor: { ...na, ...maat(A) }, achter: { ...nb, ...maat(B) } });
    doe(A, a, na);
    doe(B, b, nb);
  };
  doe({ x0: 0, y0: 0, x1: vel.breedte, y1: vel.hoogte }, delen, null);
  return { stappen, lukt };
}
