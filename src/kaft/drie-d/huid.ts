// KaftCraft: de huid van een kaft: driehoeken in vlakke maten (s, y, n), per onderdeel. Bij een nieuwe stand verandert
// alleen de plaats (`standVan` in kern/omslag.ts). Zuiver: geen three.js. Alle maten in mm.
import type { Oppervlak, Rechthoek } from "../../boxbuilder/kern/bouwstenen/relief";
import { klem, zacht, type Keten } from "../kern/omslag";
import type { Kant } from "../kern/ontwerp";

export type Huiddeel = Kant | "strook" | "hoek" | "schut";
/** s, y, n en de normaal (nt, ny, nn) in het vlak van de kaft. */
export type Huidpunt = [number, number, number, number, number, number];
export interface Huidlijst {
  v: Huidpunt[];
  /** De maat op de kaft: 1 mm papier = 1 mm kaft (KC:KR7). Achter loopt u de andere kant op: van buiten gezien niet gespiegeld. */
  uv: [number, number][];
  i: number[];
}
export type Huid = Map<Huiddeel, Huidlijst>;
export interface Reliefhuid {
  R: Rechthoek;
  vlak: Oppervlak;
}
export interface Huidinvoer {
  c: number;
  kant: 1 | -1;
  plat: Kant;
  y0: number;
  y1: number;
  /** Breedte van het materiaal onder de binding, en de zijde van de hoekjes (0 = uit). */
  strook: number;
  hoek: number;
  relief: readonly Reliefhuid[];
}
type Vlakpunt = [number, number];
type Normaal = [number, number, number];
/** s, y, n en een andere plaats in het beeld (voor de rand). */
type Randpunt = [number, number, number, number?, number?];

/** Het deel van een veelhoek aan één kant van een lijn langs een as. */
function snij(p: readonly Vlakpunt[], as: 0 | 1, w: number, groter: boolean): Vlakpunt[] {
  const uit: Vlakpunt[] = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length]!;
    const u = groter ? a[as] - w : w - a[as];
    const v = groter ? b[as] - w : w - b[as];
    if (u >= -1e-9) uit.push(a);
    if ((u > 1e-9 && v < -1e-9) || (u < -1e-9 && v > 1e-9)) {
      const t = u / (u - v);
      uit.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return uit;
}
const oppervlakte = (p: readonly Vlakpunt[]) => p.reduce((s, a, i) => {
  const b = p[(i + 1) % p.length]!;
  return s + a[0] * b[1] - b[0] * a[1];
}, 0);
/** Een veelhoek zonder de rechthoek R: daar komt het reliëf. */
function buitenom(p: Vlakpunt[], R: Rechthoek): Vlakpunt[][] {
  const m = snij(snij(p, 0, R.x0, true), 0, R.x1, false);
  return [snij(p, 0, R.x0, false), snij(p, 0, R.x1, true), snij(m, 1, R.y0, false), snij(m, 1, R.y1, true)].filter((q) => q.length > 2 && Math.abs(oppervlakte(q)) > 1e-4);
}

class Bouwer {
  delen: Huid = new Map();
  constructor(readonly kant: 1 | -1) {}
  lijst(k: Huiddeel): Huidlijst {
    let l = this.delen.get(k);
    if (!l) this.delen.set(k, (l = { v: [], uv: [], i: [] }));
    return l;
  }
  /** Een veelhoek met één normaal, of een normaal per punt. */
  vlak(k: Huiddeel, p: readonly Randpunt[], norm: Normaal | readonly Normaal[]): void {
    const D = this.lijst(k);
    const o = D.v.length;
    const per = Array.isArray(norm[0]) ? (norm as readonly Normaal[]) : null;
    p.forEach((q, i) => {
      D.v.push([q[0], q[1], q[2], ...(per ? per[i]! : (norm as Normaal))]);
      D.uv.push([(q[3] ?? q[0]) * this.kant, q[4] ?? q[1]]);
    });
    for (let i = 1; i < p.length - 1; i++) D.i.push(o, o + i, o + i + 1);
  }
}

/** KC:RL8: het oppervlak van het reliëf in de huid; op de grens van twee materialen wordt een driehoek gesneden. */
function reliefIn(h: Bouwer, zones: readonly [Huiddeel, Vlakpunt[]][], v: Oppervlak): void {
  const punt = (i: number): Huidpunt => [v.p[i * 3]!, v.p[i * 3 + 1]!, -v.p[i * 3 + 2]!, v.n[i * 3]!, v.n[i * 3 + 1]!, v.n[i * 3 + 2]!];
  const n = v.p.length / 3;
  const Z = zones.map(([k, p]) => {
    const teken = oppervlakte(p) > 0 ? 1 : -1;
    const randen = p.map((a, i): Normaal => {
      const b = p[(i + 1) % p.length]!;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * teken;
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, ((b[1] - a[1]) * a[0] - (b[0] - a[0]) * a[1]) / l];
    });
    const in_ = new Uint8Array(n);
    for (let i = 0; i < n; i++) in_[i] = randen.every((q) => q[0] * v.p[i * 3]! + q[1] * v.p[i * 3 + 1]! + q[2] > -1e-4) ? 1 : 0;
    return { k, randen, D: h.lijst(k), nr: new Int32Array(n).fill(-1), in_ };
  });
  const zet = (z: (typeof Z)[number], i: number): number => {
    if (z.nr[i]! < 0) {
      const q = punt(i);
      z.nr[i] = z.D.v.length;
      z.D.v.push(q);
      z.D.uv.push([q[0] * h.kant, q[1]]);
    }
    return z.nr[i]!;
  };
  for (let t = 0; t < v.i.length; t += 3) {
    const [a, b, c] = [v.i[t]!, v.i[t + 1]!, v.i[t + 2]!];
    const heel = Z.find((z) => z.in_[a] && z.in_[b] && z.in_[c]);
    if (heel) {
      heel.D.i.push(zet(heel, a), zet(heel, b), zet(heel, c));
      continue;
    }
    for (const z of Z) {
      let p = [punt(a), punt(b), punt(c)];
      for (const q of z.randen) {
        const d = p.map((w) => q[0] * w[0] + q[1] * w[1] + q[2]);
        const u: Huidpunt[] = [];
        p.forEach((w, i) => {
          const j = (i + 1) % p.length;
          if (d[i]! >= 0) u.push(w);
          if (d[i]! >= 0 !== d[j]! >= 0) {
            const f = d[i]! / (d[i]! - d[j]!);
            u.push(w.map((x, e) => x + (p[j]![e]! - x) * f) as Huidpunt);
          }
        });
        p = u;
        if (p.length < 3) break;
      }
      if (p.length > 2) h.vlak(z.k, p.map((w): Randpunt => [w[0], w[1], w[2]]), p.map((w): Normaal => [w[3], w[4], w[5]]));
    }
  }
}

const uniek = (l: number[]) => [...l].sort((a, b) => a - b).filter((v, i, s) => !i || v - s[i - 1]! > 1e-6);
/** De omslag aan de binnenkant die je in het beeld ziet: het schutblad is 3 kleiner (KC:KE4). */
const RAND = 3;

export function maakHuid(keten: Keten, o: Huidinvoer): Huid {
  const h = new Bouwer(o.kant);
  const { c, y0, y1, plat } = o;
  const W = keten[keten.length - 1]!.b;
  // de ronding van de rand
  const e = Math.min(0.45, c * 0.4);
  const hk = o.hoek;
  const sw = Math.min(o.strook, W - hk - 1);
  const zones: [Huiddeel, Vlakpunt[]][] = [[plat, hk ? [[sw, y0], [W - hk, y0], [W, y0 + hk], [W, y1 - hk], [W - hk, y1], [sw, y1]] : [[sw, y0], [W, y0], [W, y1], [sw, y1]]]];
  if (sw) zones.push(["strook", [[0, y0], [sw, y0], [sw, y1], [0, y1]]]);
  if (hk) zones.push(["hoek", [[W - hk, y0], [W, y0], [W, y0 + hk]]], ["hoek", [[W, y1 - hk], [W, y1], [W - hk, y1]]]);
  const breuk = [e, W - e];
  for (const d of keten) {
    breuk.push(klem(d.a, e, W - e), klem(d.b, e, W - e));
    if (d.kneep) for (let i = 1; i < 20; i++) breuk.push(d.a + ((d.b - d.a) * i) / 20);
  }
  if (sw) breuk.push(sw);
  if (hk) breuk.push(W - hk);
  const S = uniek(breuk);
  /** De dikte op deze plaats: bij een kneep loopt de binnenkant schuin naar het linnen. */
  const dik = (s: number): number => {
    const d = keten.find((q) => q.kneep && s > q.a && s < q.b);
    if (!d) return c;
    const u = (s - d.a) / (d.b - d.a);
    return c - (c - Math.min(0.7, c)) * zacht(Math.min(u, 1 - u) / 0.24);
  };
  const zone = (s: number, y: number): Huiddeel => {
    const kopOfStaart = y > y1 - 0.01 || y < y0 + 0.01;
    if (hk && s > W - hk && kopOfStaart) return "hoek";
    if (hk && s > W - 0.01 && (y > y1 - hk || y < y0 + hk)) return "hoek";
    return sw && s < sw ? "strook" : plat;
  };
  // de buitenkant
  for (const [k, p0] of zones)
    for (let i = 0; i < S.length - 1; i++) {
      const p = snij(snij(snij(snij(p0, 0, S[i]!, true), 0, S[i + 1]!, false), 1, y0 + e, true), 1, y1 - e, false);
      if (p.length < 3) continue;
      for (const q of o.relief.reduce<Vlakpunt[][]>((l, r) => l.flatMap((u) => buitenom(u, r.R)), [p])) h.vlak(k, q.map(([s, y]): Randpunt => [s, y, 0]), [0, 0, 1]);
    }
  for (const r of o.relief) reliefIn(h, zones, r.vlak);
  // de rand rondom: een ronde kant (drie stukken) en de dikte van het bord (null = tot de onderkant)
  type Profiel = readonly [number, number | null];
  const profiel: Profiel[] = [[-e, 0], [-e * 0.29, -e * 0.29], [0, -e], [0, null]];
  const pn: Vlakpunt[] = [[0, 1], [0.7071, 0.7071], [1, 0], [1, 0]];
  const diepte = (b: Profiel, s: number) => (b[1] === null ? -dik(s) : b[1]);
  /** De plaats in het beeld loopt om de rand door. */
  const lang = (a: Profiel) => (a[1] === 0 ? 0 : e * 0.6 + (a[1] === null ? c : -a[1]) * (a[0] === 0 ? 1 : 0.5));
  for (const [y, r] of [[y1, 1], [y0, -1]] as const)
    for (let i = -1; i < S.length; i++) {
      const s0 = i < 0 ? 0 : S[i]!;
      const s1 = i === S.length - 1 ? W : S[i + 1]!;
      if (s1 - s0 < 1e-6) continue;
      for (let j = 0; j < 3; j++) {
        const [a, b, na, nb] = [profiel[j]!, profiel[j + 1]!, pn[j]!, pn[j + 1]!];
        const ks = (s: number, p: Profiel) => klem(s, -p[0], W + p[0]);
        const pt = (s: number, p: Profiel): Randpunt => [ks(s, p), y + r * p[0], diepte(p, s), ks(s, p), y + r * lang(p)];
        h.vlak(zone((s0 + s1) / 2, y), [pt(s0, a), pt(s1, a), pt(s1, b), pt(s0, b)], [[0, r * na[0], na[1]], [0, r * na[0], na[1]], [0, r * nb[0], nb[1]], [0, r * nb[0], nb[1]]]);
      }
    }
  for (const [s, r] of [[W, 1], [0, -1]] as const) {
    const Y = [y0, ...(hk && r > 0 ? [y0 + hk, y1 - hk] : []), y1];
    for (let i = 0; i < Y.length - 1; i++)
      for (let j = 0; j < 3; j++) {
        const [a, b, na, nb] = [profiel[j]!, profiel[j + 1]!, pn[j]!, pn[j + 1]!];
        const pt = (y: number, p: Profiel): Randpunt => [s + r * p[0], klem(y, y0 - p[0], y1 + p[0]), diepte(p, s), s + r * lang(p)];
        const k = r < 0 && !sw ? plat : zone(r > 0 ? W : 0, (Y[i]! + Y[i + 1]!) / 2);
        h.vlak(k, [pt(Y[i]!, a), pt(Y[i + 1]!, a), pt(Y[i + 1]!, b), pt(Y[i]!, b)], [[r * na[0], 0, na[1]], [r * na[0], 0, na[1]], [r * nb[0], 0, nb[1]], [r * nb[0], 0, nb[1]]]);
      }
  }
  // de binnenkant: een rand van de omslag en het schutblad
  const T = uniek([...S, 0, W, RAND, W - RAND]);
  for (let i = 0; i < T.length - 1; i++) {
    const [a, b] = [T[i]!, T[i + 1]!];
    const sm = (a + b) / 2;
    const dek = (k: Huiddeel, p: number, q: number) => h.vlak(k, [[a, p, -dik(a), -a], [b, p, -dik(b), -b], [b, q, -dik(b), -b], [a, q, -dik(a), -a]], [0, 0, -1]);
    const om = zone(sm, (y0 + y1) / 2);
    if (sm > W - RAND || sm < RAND) dek(om, y0, y1);
    else {
      dek(om, y0, y0 + RAND);
      dek("schut", y0 + RAND, y1 - RAND);
      dek(om, y1 - RAND, y1);
    }
  }
  return h.delen;
}
