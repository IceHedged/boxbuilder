// Bouwplan 0.8.4, hoofdstuk 9: de rekenkant van de templatekaart, zonder WebGL (kaartrenderer.ts tekent).
// TK5: de vlakken komen uit de kern (kaartStand, standVan, vlakkenVan). TK8, TK11: kaartStand houdt de tafel en de
// volgorde. TK1: twee vaste kaders. TK3: de fasen van de hover. TK13: beweegt. TK14: duur per stap.
import type { Blok3D } from "../kern/ruimte";
import { kaartStand, standVan, tafelHoeken, type Beweging } from "../kern/stand";
import { vlakkenVan } from "../kern/zicht";

/** TK14: minstens 33 standen per template (t = 0 … 1). */
export const MIN_STANDEN = 33;

export interface KaartModel {
  /** per stand alle punten van alle vlakken achter elkaar (x, y, z) */
  standen: Float32Array[];
  /** aantal punten per vlak, in dezelfde volgorde */
  vlakken: number[];
  /** het blok (index in `ids`) van elk vlak */
  blokVanVlak: number[];
  ids: string[];
  groepen: string[];
  /** TK13: verschil tussen de standen > 0,05 mm */
  beweegt: boolean;
  /** TK14: aantal stappen in de volgorde */
  stappen: number;
}

/** TK14: één stap per `volgorde` van de scharnieren, plus één als een lade eerst schuift (D5, D7; TK12). */
export function stappenVan(r: Beweging): number {
  const sch = r.scharnieren ?? [];
  const volgorden = new Set(sch.map((s) => s.volgorde ?? 0)).size;
  const eerst = sch.length > 0 && (r.lades ?? []).some((l) => l.botsing || l.id === "deksel") ? 1 : 0;
  return Math.max(1, volgorden + eerst);
}

export interface Duur {
  krimp: number;
  open: number;
  stil: number;
  dicht: number;
}

/** TK3, TK14: krimpen 0,35 s, openen 0,9 s (+ 0,45 s per extra stap), stil 0,5 s, dichten als openen. */
export function duurVan(stappen: number): Duur {
  const extra = 450 * Math.max(0, stappen - 1);
  return { krimp: 350, open: 900 + extra, stil: 500, dicht: 900 + extra };
}

const zacht = (f: number) => f * f * (3 - 2 * f);

/** TK3: de stand t (0 dicht, 1 open) en het kader k (0 groot, 1 klein) op tijd d (ms) na het begin van de hover. */
export function faseBij(d: number, duur: Duur): { t: number; k: number; klaar: boolean } {
  const { krimp: K, open: O, stil: S, dicht: D } = duur;
  if (d < K) return { t: 0, k: zacht(Math.max(0, d) / K), klaar: false };
  if (d < K + O) return { t: zacht((d - K) / O), k: 1, klaar: false };
  if (d < K + O + S) return { t: 1, k: 1, klaar: false };
  if (d < K + O + S + D) return { t: 1 - zacht((d - K - O - S) / D), k: 1, klaar: false };
  if (d < K + O + S + D + K) return { t: 0, k: 1 - zacht((d - K - O - S - D) / K), klaar: false };
  return { t: 0, k: 0, klaar: true };
}

function puntenVan(blokken: Blok3D[]): number[] {
  return blokken.flatMap((b) => vlakkenVan(b).flatMap((v) => v.punten.flatMap((p) => [p[0], p[1], p[2]])));
}

/** TK5, TK8, TK11: de standen van de kaart (S + 1 standen, t = i / S). */
export function kaartModel(r: Beweging, S = MIN_STANDEN - 1): KaartModel {
  const tafel = tafelHoeken(r);
  const standen: Float32Array[] = [];
  let eerste: Blok3D[] = [];
  for (let i = 0; i <= S; i++) {
    const blokken = standVan(r, kaartStand(r, i / S, tafel));
    if (i === 0) eerste = blokken;
    standen.push(Float32Array.from(puntenVan(blokken)));
  }
  const vlakken: number[] = [];
  const blokVanVlak: number[] = [];
  eerste.forEach((b, i) => {
    for (const v of vlakkenVan(b)) {
      vlakken.push(v.punten.length);
      blokVanVlak.push(i);
    }
  });
  const nul = standen[0]!;
  const beweegt = standen.some((s) => s.some((x, i) => Math.abs(x - nul[i]!) > 0.05));
  return { standen, vlakken, blokVanVlak, ids: eerste.map((b) => b.id), groepen: eerste.map((b) => b.groep), beweegt, stappen: stappenVan(r) };
}

/** TK4: dezelfde kijkrichting als de mockup (van rechtsvoor, schuin boven). */
export const RICHTING: readonly [number, number, number] = (() => {
  const v = [1, 0.82, 1.32];
  const l = Math.hypot(...v);
  return [v[0]! / l, v[1]! / l, v[2]! / l] as const;
})();

/** Assen van de camera: x naar rechts, y omhoog op het scherm, z = RICHTING (naar de kijker). */
export function cameraAssen(): { x: number[]; y: number[]; z: number[] } {
  const z = [...RICHTING];
  // x = omhoog × z
  const x = [z[2]!, 0, -z[0]!];
  const lx = Math.hypot(...x);
  const xn = x.map((v) => v / lx);
  // y = z × x
  const y = [z[1]! * xn[2]! - z[2]! * xn[1]!, z[2]! * xn[0]! - z[0]! * xn[2]!, z[0]! * xn[1]! - z[1]! * xn[0]!];
  return { x: xn, y, z };
}

/** Het midden van alle standen (vast punt waar de camera naar kijkt). */
export function middenVan(m: KaartModel): [number, number, number] {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const s of m.standen)
    for (let i = 0; i < s.length; i += 3)
      for (let a = 0; a < 3; a++) {
        lo[a] = Math.min(lo[a]!, s[i + a]!);
        hi[a] = Math.max(hi[a]!, s[i + a]!);
      }
  return [(lo[0]! + hi[0]!) / 2, (lo[1]! + hi[1]!) / 2, (lo[2]! + hi[2]!) / 2];
}

export interface Kader {
  links: number;
  rechts: number;
  onder: number;
  boven: number;
}

/**
 * TK1: het kader (in camera-eenheden, rond het midden) dat de dichte stand (alleenDicht) of alle standen omvat, met
 * marge, in de verhouding b : h van de kaart.
 */
export function kader(m: KaartModel, b: number, h: number, marge: number, alleenDicht: boolean): Kader {
  const { x, y } = cameraAssen();
  const mid = middenVan(m);
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const s of alleenDicht ? [m.standen[0]!] : m.standen)
    for (let i = 0; i < s.length; i += 3) {
      const p = [s[i]! - mid[0], s[i + 1]! - mid[1], s[i + 2]! - mid[2]];
      const px = p[0]! * x[0]! + p[1]! * x[1]! + p[2]! * x[2]!;
      const py = p[0]! * y[0]! + p[1]! * y[1]! + p[2]! * y[2]!;
      x0 = Math.min(x0, px);
      x1 = Math.max(x1, px);
      y0 = Math.min(y0, py);
      y1 = Math.max(y1, py);
    }
  const w = (x1 - x0) * (1 + 2 * marge);
  const hh = (y1 - y0) * (1 + 2 * marge);
  const schaal = Math.max(w / b, hh / h);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  return { links: cx - (b * schaal) / 2, rechts: cx + (b * schaal) / 2, onder: cy - (h * schaal) / 2, boven: cy + (h * schaal) / 2 };
}

/** TK1: lineair tussen het kader groot (k = 0) en klein (k = 1). */
export function tussenKader(groot: Kader, klein: Kader, k: number): Kader {
  if (k <= 0) return { ...groot };
  if (k >= 1) return { ...klein };
  const l = (a: number, b: number) => a + (b - a) * k;
  return { links: l(groot.links, klein.links), rechts: l(groot.rechts, klein.rechts), onder: l(groot.onder, klein.onder), boven: l(groot.boven, klein.boven) };
}

/** Lineair tussen twee standen: de punten bij t (schrijft in `uit`). */
export function puntenBij(m: KaartModel, t: number, uit: Float32Array): Float32Array {
  const S = m.standen.length - 1;
  const x = Math.max(0, Math.min(1, t)) * S;
  const i = Math.min(S - 1, Math.floor(x));
  const f = x - i;
  const a = m.standen[Math.max(0, i)]!;
  const b = m.standen[Math.min(S, i + 1)]!;
  for (let k = 0; k < a.length; k++) uit[k] = a[k]! + (b[k]! - a[k]!) * f;
  return uit;
}
