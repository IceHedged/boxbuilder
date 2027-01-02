// KaftCraft: de omslag als keten van borden en knepen, in doorsnede (x = diepte vanaf de rug, z = dikte).
// Elk punt van de kaft heeft vlakke maten: s = afstand vanaf de rug, y = hoogte, n = diepte onder het linnen (n ≤ 0).
// Een stand (de hoeken van de knepen) geeft de plaats in de ruimte. Geen DOM, geen three.js. Alle maten in mm.
import type { Scharniersoort } from "./ontwerp";

export type Bordnaam = "strook" | "klapdeel" | "rugdeel" | "plat";
export interface Bord {
  naam: Bordnaam;
  kneep?: false;
  /** Begin en eind vanaf de rug. */
  a: number;
  b: number;
}
export interface Kneep {
  naam: "kneep";
  kneep: true;
  a: number;
  b: number;
  /** 0 = aan de bindstrook; 1 en 2 = om de rug (Notebook). */
  nr: number;
}
export type Schakel = Bord | Kneep;
export type Keten = Schakel[];
/** `smalplat`: KC:KR13; `dunblok`: KC:KR4. */
export type Ketenfout = "smalplat" | "dunblok";

/** KC:KR13: het plat is ten minste zo breed. */
export const PLAT_MIN = 25;

export const klem = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const zacht = (t: number): number => {
  const k = klem(t, 0, 1);
  return k * k * (3 - 2 * k);
};
const bord = (naam: Bordnaam, a: number, b: number): Bord => ({ naam, a, b });
const kneep = (a: number, b: number, nr: number): Kneep => ({ naam: "kneep", kneep: true, a, b, nr });
/** Naar boven op een halve mm: zo is het bord te snijden. */
const halveOp = (v: number) => Math.ceil(v * 2 - 1e-6) / 2;

export interface Ketenmaten {
  /** De breedte van de kaft. */
  breedte: number;
  /** S: de bindstrook. */
  S: number;
  k: number;
  c: number;
  T: number;
  /** KC:KR4: ruimte voor de draad. */
  h: number;
  /** KC:KR10: zoveel breder wordt het rugdeel, en zoveel langer het klapdeel. */
  erbij?: number;
  rug?: number;
}

/** De delen van één kant van de kaft, vanaf de rug. */
export function ketenVan(soort: Scharniersoort, m: Ketenmaten): { keten: Keten; fout: Ketenfout[] } {
  const { breedte: W, S, k, c, T, h } = m;
  const fout: Ketenfout[] = [];
  // KC:KR2: Vast is één bord
  if (soort === "geen") return { keten: [bord("plat", 0, W)], fout };
  if (soort === "enkel") {
    // KC:KR2: strook S, kneep, plat
    if (W - S - k < PLAT_MIN) fout.push("smalplat");
    return { keten: [bord("strook", 0, S), kneep(S, S + k, 0), bord("plat", S + k, Math.max(W, S + k + 10))], fout };
  }
  // KC:KR3, KC:KR4: een bocht van 90° neemt R in beide richtingen
  const R = (2 * k) / Math.PI;
  let klap = S + h - R;
  let rug = T + 2 * c + 2 * h - 2 * R;
  // KC:KR10: ruimte voor een verhoogde vorm; een rugdeel onder 9 heeft zelf geen reliëf (KC:RL5)
  rug += m.erbij ?? 0;
  if (rug >= 9) klap += m.rug ?? 0;
  if (rug < 4) {
    fout.push("dunblok");
    rug = 4;
  }
  klap = halveOp(Math.max(5, klap));
  rug = halveOp(rug);
  const a0 = S + k;
  const a1 = a0 + klap;
  const b0 = a1 + k;
  const b1 = b0 + rug;
  const c0 = b1 + k;
  if (W - c0 < PLAT_MIN) fout.push("smalplat");
  return {
    keten: [bord("strook", 0, S), kneep(S, a0, 0), bord("klapdeel", a0, a1), kneep(a1, b0, 1), bord("rugdeel", b0, b1), kneep(b1, c0, 2), bord("plat", c0, Math.max(W, c0 + 10))],
    fout,
  };
}

/** De hoeken van de knepen in graden, bij stand 0 (dicht) tot 1 (open of omgeslagen). KC:KB2: eerst open, dan om de rug. */
export function hoekenVan(soort: Scharniersoort, p: number): [number, number, number] {
  if (soort === "geen") return [0, 0, 0];
  if (soort === "enkel") return [180 * zacht(p), 0, 0];
  const a = 90 * zacht((p - 0.4) / 0.6);
  return [180 * zacht(p / 0.52), a, a];
}

/** Een knip van 180° ligt als een lus: q trekt de twee benen naar elkaar toe, tot de afstand `ver` (als deel van de kneep). */
const lussen = new Map<string, number>();
function lusQ(ver: number): number {
  const sleutel = ver.toFixed(3);
  const oud = lussen.get(sleutel);
  if (oud !== undefined) return oud;
  const afstand = (q: number) => {
    let t = 0;
    for (let i = 0; i < 80; i++) {
      const u = (i + 0.5) / 80;
      t += Math.sin(Math.PI * (u - (q / 2 / Math.PI) * Math.sin(2 * Math.PI * u))) / 80;
    }
    return t;
  };
  let a = 0;
  let b = 2.6;
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (afstand(m) > ver) a = m;
    else b = m;
  }
  lussen.set(sleutel, a);
  return a;
}

/** Een punt van de buitenkant van de kaft: de plaats, de raaklijn (t) en de normaal naar buiten (n). */
export interface Kaftpunt {
  x: number;
  z: number;
  tx: number;
  tz: number;
  nx: number;
  nz: number;
}
export type Standfunctie = (s: number) => Kaftpunt;
const STAPPEN = 28;

/** De plaats van de hele keten in een stand. kant 1 = voor (normaal naar boven), −1 = achter; z0 = de hoogte bij de rug. */
export function standVan(keten: Keten, hoeken: readonly number[], m: { c: number; h: number; klap?: number }, kant: 1 | -1, z0: number): Standfunctie {
  type Deel = { d: Schakel; x: number; z: number; c: number; s: number; P?: undefined } | { d: Schakel; P: [number, number][] };
  let x = 0;
  let z = z0;
  let f = 0;
  const delen: Deel[] = [];
  const diep = Math.max(0, m.c - 0.7);
  for (const d of keten) {
    const L = d.b - d.a;
    if (!d.kneep) {
      const c = Math.cos(f);
      const s = Math.sin(f);
      delen.push({ d, x, z, c, s });
      x += c * L;
      z += s * L;
      continue;
    }
    const th = (((hoeken[d.nr] ?? 0) * Math.PI) / 180) * kant;
    const q = lusQ(klem((m.h + (d.nr ? 0 : (m.klap ?? 0))) / L, 0.05, 0.63)) * zacht((Math.abs(th) - 1.7) / 1.4);
    // dicht ligt het linnen in de kneep; open komt het strak
    const dal = diep * klem(1 - Math.abs(th) / 1.1, 0, 1);
    const P: [number, number][] = [];
    const begin = f;
    const richting = (u: number) => begin + th * (u - (q / 2 / Math.PI) * Math.sin(2 * Math.PI * u));
    for (let i = 0; i <= STAPPEN; i++) {
      const u = i / STAPPEN;
      if (i) {
        const h = richting(u - 0.5 / STAPPEN);
        x += (Math.cos(h) * L) / STAPPEN;
        z += (Math.sin(h) * L) / STAPPEN;
      }
      const h = richting(u);
      const g = -dal * zacht(u / 0.26) * zacht((1 - u) / 0.26) * kant;
      P.push([x - Math.sin(h) * g, z + Math.cos(h) * g]);
    }
    f += th;
    delen.push({ d, P });
  }
  const meng = (p: number, q: number, w: number) => p + (q - p) * w;
  return (s) => {
    const e = delen.find((q) => s <= q.d.b + 1e-6) ?? delen[delen.length - 1]!;
    if (!e.P) {
      const v = s - e.d.a;
      return { x: e.x + e.c * v, z: e.z + e.s * v, tx: e.c, tz: e.s, nx: -e.s * kant, nz: e.c * kant };
    }
    const u = klem((s - e.d.a) / (e.d.b - e.d.a), 0, 1) * STAPPEN;
    const i = Math.min(STAPPEN - 1, Math.floor(u));
    const w = u - i;
    const a = e.P[i]!;
    const b = e.P[i + 1]!;
    const v = e.P[Math.max(0, i - 1)]!;
    const y = e.P[Math.min(STAPPEN, i + 2)]!;
    let tx = meng(b[0] - v[0], y[0] - a[0], w);
    let tz = meng(b[1] - v[1], y[1] - a[1], w);
    const l = Math.hypot(tx, tz) || 1;
    tx /= l;
    tz /= l;
    return { x: meng(a[0], b[0], w), z: meng(a[1], b[1], w), tx, tz, nx: -tz * kant, nz: tx * kant };
  };
}
