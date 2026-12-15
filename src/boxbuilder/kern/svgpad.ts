// H29.9, SV1–SV5, SV10 (hotfix 0.9.1): een SVG-pad lezen en omzetten naar een veelhoek in mm. De parser kent de inzet
// niet: ronde "vrije vorm" gebruikt hem zonder wijziging voor een gat, een venster, een spiegel en een bed (VV7). Het
// lezen van het XML (de elementen, de groepen, de attributen) gebeurt in de bediening met DOMParser
// (`ui/svg-lezen.ts`); deze kern krijgt alleen `d`, de lijst van transformaties, `width`, `height` en `viewBox`.
// Geen DOM, geen bibliotheek (W7).
//
// Twee stappen:
//  1. `leesSvgPad`: de commando's lezen (SV1), één deelpad (SV2), de transformaties toepassen en de eenheden (SV3), de
//     controles (SV4: gesloten, geen kruising, oppervlak > 0). Uitkomst: de segmenten in de eenheden van de wortel en
//     de maat van één eenheid in mm (of null: zonder eenheid).
//  2. `svgVeelhoek`: op de maat bij "Plaatsen" de curven en bogen tot een veelhoek met een afwijking ≤ 0,2 mm, dan
//     Douglas–Peucker (0,2; tot 0,5 in stappen van 0,1) tot ten hoogste 120 punten (SV5, HK2).
// Uitvoer van stap 2: punten in mm, ten opzichte van het midden van de omvattende rechthoek, y naar boven (de y van SVG
// gespiegeld, zoals de vorm op het scherm stond), tegen de klok in (voorlopig, V291).

export type Punt = [number, number];

/** SV1–SV5: de grenzen van de parser. */
export const SVG = {
  /** SV5: de grootste afwijking van een curve of boog tot de veelhoek (mm). */
  afwijking: 0.2,
  /** SV5: de tolerantie van Douglas–Peucker: begin, stap en eind (mm). */
  tolerantie: { begin: 0.2, stap: 0.1, eind: 0.5 },
  /** SV5, HK2: ten hoogste zoveel punten na vereenvoudiging. */
  maxPunten: 120,
  /** SV4: het eindpunt ligt binnen zoveel (eenheden van `d`) van het beginpunt: gesloten. */
  sluiten: 0.01,
  /** SV3: de beginmaat zonder eenheid: dit deel van de kleinste zijde van het plateau (V289). */
  zonderEenheid: 0.8,
} as const;

/** SV3: de eenheden in mm. */
export const EENHEDEN: Readonly<Record<string, number>> = { mm: 1, cm: 10, in: 25.4, pt: 25.4 / 72, pc: (12 * 25.4) / 72, px: 25.4 / 96 };

/** SV10: wat de kern krijgt. `transformaties`: het attribuut `transform` van het pad en van elke groep erboven, van binnen naar buiten. */
export interface SvgInvoer {
  d: string;
  transformaties?: readonly string[];
  width?: string | null;
  height?: string | null;
  viewBox?: string | null;
}

/** SV2–SV5: de redenen van een weigering (elk met een tekst en een remedie in de bediening). */
export type SvgReden = "geenPad" | "meerVormen" | "leesfout" | "open" | "kruist" | "geenOppervlak" | "teVeelDetail" | "useClip";

export interface SvgWeigering {
  reden: SvgReden;
  /** SV4: het segment (1, 2, …) waar het misgaat; bij een kruising twee. */
  segmenten?: number[];
  /** SV4: het eindpunt van een open pad (eenheden van `d`). */
  punt?: Punt;
  /** Leesfout: de plaats in de tekst. */
  teken?: number;
}

/** Een segment na de transformaties. `nr` = het nummer van het tekenende commando (SV4). */
export type Segment =
  | { soort: "lijn"; nr: number; a: Punt; b: Punt }
  | { soort: "curve"; nr: number; a: Punt; c1: Punt; c2: Punt; b: Punt }
  /** Een stuk ellips: punt(t) = c + M · (cos t, sin t), t van t0 tot t1. */
  | { soort: "boog"; nr: number; c: Punt; m: [number, number, number, number]; t0: number; t1: number; a: Punt; b: Punt };

/** SV1–SV4: een gelezen pad. */
export interface SvgVorm {
  segmenten: Segment[];
  /** SV3: de maat van één eenheid (na de transformaties) in mm; null = zonder eenheid (V289). */
  mmPerEenheid: number | null;
  /** De omvattende rechthoek in de eenheden van de wortel. */
  min: Punt;
  breedte: number;
  hoogte: number;
}

export type SvgUitkomst<T> = { ok: true; waarde: T } | { ok: false; weigering: SvgWeigering };

// ---------------------------------------------------------------------------------------------------------------
// SV1: de commando's lezen

type Commando = { letter: string; args: number[]; teken: number };

const LETTERS = "MmLlHhVvCcSsQqTtAaZz";
const AANTAL: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

class Leesfout extends Error {
  constructor(readonly teken: number) {
    super(`SV1: leesfout op teken ${teken}`);
  }
}

/** SV1: de tekst van `d` als commando's met hun getallen (een getal na de laatste set herhaalt het commando). */
function leesD(d: string): Commando[] {
  const uit: Commando[] = [];
  let i = 0;
  const n = d.length;
  const wit = () => {
    while (i < n && /[\s,]/.test(d[i]!)) i++;
  };
  const getal = (): number | null => {
    wit();
    const m = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(d.slice(i, i + 64));
    if (!m) return null;
    i += m[0].length;
    return Number(m[0]);
  };
  // een vlag van een boog: precies één teken 0 of 1 (ook zonder scheiding: "a10 10 0 1110 10")
  const vlag = (): number | null => {
    wit();
    if (d[i] === "0" || d[i] === "1") return Number(d[i++]);
    return null;
  };
  wit();
  while (i < n) {
    const letter = d[i]!;
    if (!LETTERS.includes(letter)) throw new Leesfout(i);
    const teken = i;
    i++;
    const k = letter.toLowerCase();
    const aantal = AANTAL[k]!;
    if (aantal === 0) {
      uit.push({ letter, args: [], teken });
      wit();
      continue;
    }
    let eerste = true;
    for (;;) {
      wit();
      if (i >= n || LETTERS.includes(d[i]!)) {
        if (eerste) throw new Leesfout(i);
        break;
      }
      const args: number[] = [];
      for (let j = 0; j < aantal; j++) {
        const w = k === "a" && (j === 3 || j === 4) ? vlag() : getal();
        if (w === null || !Number.isFinite(w)) throw new Leesfout(i);
        args.push(w);
      }
      // SV1: een M met meer paren is een M gevolgd door L's (zoals SVG)
      const l = eerste ? letter : k === "m" ? (letter === "M" ? "L" : "l") : letter;
      uit.push({ letter: l, args, teken });
      eerste = false;
    }
  }
  return uit;
}

// ---------------------------------------------------------------------------------------------------------------
// SV3: transformaties (matrix a b c d e f: x' = a x + c y + e, y' = b x + d y + f)

type Matrix = [number, number, number, number, number, number];
const EEN: Matrix = [1, 0, 0, 1, 0, 0];
/** m ∘ n: eerst n, dan m. */
const maal = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const pas = (m: Matrix, [x, y]: Punt): Punt => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const rad = (g: number) => (g * Math.PI) / 180;

/** SV3: één attribuut `transform` (een lijst; de laatste werkt het eerst, zoals SVG). */
export function leesTransform(t: string): Matrix {
  let m: Matrix = EEN;
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
  const rest = t.replace(re, "").replace(/[\s,]/g, "");
  if (rest) throw new Leesfout(0);
  for (const [, naam, inhoud] of t.matchAll(re)) {
    const a = (inhoud!.match(/[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/g) ?? []).map(Number);
    let n: Matrix;
    switch (naam) {
      case "matrix":
        if (a.length !== 6) throw new Leesfout(0);
        n = a as Matrix;
        break;
      case "translate":
        n = [1, 0, 0, 1, a[0] ?? 0, a[1] ?? 0];
        break;
      case "scale":
        n = [a[0] ?? 1, 0, 0, a[1] ?? a[0] ?? 1, 0, 0];
        break;
      case "rotate": {
        const [c, s] = [Math.cos(rad(a[0] ?? 0)), Math.sin(rad(a[0] ?? 0))];
        const [cx, cy] = [a[1] ?? 0, a[2] ?? 0];
        n = maal(maal([1, 0, 0, 1, cx, cy], [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -cx, -cy]);
        break;
      }
      case "skewX":
        n = [1, 0, Math.tan(rad(a[0] ?? 0)), 1, 0, 0];
        break;
      default:
        n = [1, Math.tan(rad(a[0] ?? 0)), 0, 1, 0, 0];
    }
    m = maal(m, n);
  }
  return m;
}

/** SV3: een lengte met eenheid in mm; null zonder eenheid (een kaal getal of %). */
export function lengteMm(w: string | null | undefined): number | null {
  const m = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*([a-z%]*)\s*$/i.exec(w ?? "");
  if (!m) return null;
  const f = EENHEDEN[m[2]!.toLowerCase()];
  const v = Number(m[1]);
  return f !== undefined && v > 0 ? v * f : null;
}

/** SV3: de maat van één eenheid van de wortel in mm (viewBox en width/height; "meet": de kleinste). */
export function mmPerEenheid(width?: string | null, height?: string | null, viewBox?: string | null): number | null {
  const w = lengteMm(width);
  const h = lengteMm(height);
  const vb = (viewBox ?? "").trim().split(/[\s,]+/).map(Number);
  const heeftVb = vb.length === 4 && vb.every(Number.isFinite) && vb[2]! > 0 && vb[3]! > 0;
  if (heeftVb) {
    const s = [w !== null ? w / vb[2]! : null, h !== null ? h / vb[3]! : null].filter((x): x is number => x !== null);
    return s.length ? Math.min(...s) : null;
  }
  // zonder viewBox is één eenheid één px
  return w !== null || h !== null ? EENHEDEN.px! : null;
}

// ---------------------------------------------------------------------------------------------------------------
// SV1, SV2: de segmenten in absolute coördinaten (met de transformatie)

/** SVG F.6.5: een boog van eindpunt tot eindpunt als middelpunt, matrix en hoeken (in de eenheden van `d`). */
function boogMidden(p1: Punt, rx: number, ry: number, phi: number, groot: boolean, zin: boolean, p2: Punt): { c: Punt; m: [number, number, number, number]; t0: number; t1: number } | null {
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  if (rx < 1e-12 || ry < 1e-12) return null;
  const [cf, sf] = [Math.cos(rad(phi)), Math.sin(rad(phi))];
  const dx = (p1[0] - p2[0]) / 2;
  const dy = (p1[1] - p2[1]) / 2;
  const x1 = cf * dx + sf * dy;
  const y1 = -sf * dx + cf * dy;
  const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lam > 1) {
    rx *= Math.sqrt(lam);
    ry *= Math.sqrt(lam);
  }
  const teller = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const noemer = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  let k = Math.sqrt(Math.max(0, teller / noemer));
  if (groot === zin) k = -k;
  const cx1 = (k * rx * y1) / ry;
  const cy1 = (-k * ry * x1) / rx;
  const c: Punt = [cf * cx1 - sf * cy1 + (p1[0] + p2[0]) / 2, sf * cx1 + cf * cy1 + (p1[1] + p2[1]) / 2];
  const hoek = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t0 = hoek(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let dt = hoek((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!zin && dt > 0) dt -= 2 * Math.PI;
  if (zin && dt < 0) dt += 2 * Math.PI;
  return { c, m: [cf * rx, sf * rx, -sf * ry, cf * ry], t0, t1: t0 + dt };
}

/** SV1, SV2: de commando's als segmenten (eenheden van `d`), het begin- en eindpunt, en of het pad op Z eindigt. */
function segmentenVan(cmds: Commando[]): SvgUitkomst<{ seg: Segment[]; dicht: boolean; begin: Punt; eind: Punt }> {
  const seg: Segment[] = [];
  let p: Punt = [0, 0];
  let start: Punt = [0, 0];
  let vorigC: Punt | null = null; // S: het laatste controlepunt van C of S
  let vorigQ: Punt | null = null; // T: het laatste controlepunt van Q of T
  let deelpaden = 0;
  let tekent = false; // tekent het huidige deelpad al?
  let dicht = false;
  let nr = 0;
  const nieuwDeel = () => {
    if (!tekent) {
      deelpaden++;
      tekent = true;
    }
  };
  for (const c of cmds) {
    const rel = c.letter === c.letter.toLowerCase();
    const k = c.letter.toLowerCase();
    const a = c.args;
    const abs = (x: number, y: number): Punt => (rel ? [p[0] + x, p[1] + y] : [x, y]);
    if (k === "m") {
      p = abs(a[0]!, a[1]!);
      start = p;
      tekent = false;
      dicht = false;
      vorigC = vorigQ = null;
      continue;
    }
    if (k === "z") {
      if (tekent) {
        dicht = true;
        // SV4: Z trekt een lijn terug naar het begin; die telt als segment
        if (Math.hypot(p[0] - start[0], p[1] - start[1]) >= 1e-12) seg.push({ soort: "lijn", nr: ++nr, a: p, b: start });
      }
      p = start;
      // SV2: na Z begint een tekenend commando zonder M een nieuw deelpad op hetzelfde punt
      tekent = false;
      vorigC = vorigQ = null;
      continue;
    }
    nieuwDeel();
    dicht = false;
    nr++;
    let q: Punt;
    switch (k) {
      case "l":
        q = abs(a[0]!, a[1]!);
        seg.push({ soort: "lijn", nr, a: p, b: q });
        vorigC = vorigQ = null;
        break;
      case "h":
        q = [rel ? p[0] + a[0]! : a[0]!, p[1]];
        seg.push({ soort: "lijn", nr, a: p, b: q });
        vorigC = vorigQ = null;
        break;
      case "v":
        q = [p[0], rel ? p[1] + a[0]! : a[0]!];
        seg.push({ soort: "lijn", nr, a: p, b: q });
        vorigC = vorigQ = null;
        break;
      case "c":
      case "s": {
        const c1: Punt = k === "c" ? abs(a[0]!, a[1]!) : vorigC ? [2 * p[0] - vorigC[0], 2 * p[1] - vorigC[1]] : p;
        const o = k === "c" ? 2 : 0;
        const c2 = abs(a[o]!, a[o + 1]!);
        q = abs(a[o + 2]!, a[o + 3]!);
        seg.push({ soort: "curve", nr, a: p, c1, c2, b: q });
        vorigC = c2;
        vorigQ = null;
        break;
      }
      case "q":
      case "t": {
        const cq: Punt = k === "q" ? abs(a[0]!, a[1]!) : vorigQ ? [2 * p[0] - vorigQ[0], 2 * p[1] - vorigQ[1]] : p;
        q = k === "q" ? abs(a[2]!, a[3]!) : abs(a[0]!, a[1]!);
        // een kwadratische curve is precies een kubische
        const c1: Punt = [p[0] + (2 / 3) * (cq[0] - p[0]), p[1] + (2 / 3) * (cq[1] - p[1])];
        const c2: Punt = [q[0] + (2 / 3) * (cq[0] - q[0]), q[1] + (2 / 3) * (cq[1] - q[1])];
        seg.push({ soort: "curve", nr, a: p, c1, c2, b: q });
        vorigQ = cq;
        vorigC = null;
        break;
      }
      default: {
        // a: rx ry rotatie large-arc sweep x y
        q = abs(a[5]!, a[6]!);
        const b = Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-12 ? null : boogMidden(p, a[0]!, a[1]!, a[2]!, a[3] === 1, a[4] === 1, q);
        // SVG: een boog met straal 0 is een lijn; een boog naar hetzelfde punt valt weg
        if (b) seg.push({ soort: "boog", nr, ...b, a: p, b: q });
        else if (Math.hypot(q[0] - p[0], q[1] - p[1]) >= 1e-12) seg.push({ soort: "lijn", nr, a: p, b: q });
        vorigC = vorigQ = null;
      }
    }
    p = q;
  }
  if (deelpaden === 0) return { ok: false, weigering: { reden: "geenPad" } };
  if (deelpaden > 1) return { ok: false, weigering: { reden: "meerVormen" } };
  return { ok: true, waarde: { seg, dicht, begin: start, eind: p } };
}

/** SV3: een segment met een transformatie (een curve blijft een curve, een boog een boog). */
function transformeer(s: Segment, m: Matrix): Segment {
  if (s.soort === "lijn") return { ...s, a: pas(m, s.a), b: pas(m, s.b) };
  if (s.soort === "curve") return { ...s, a: pas(m, s.a), c1: pas(m, s.c1), c2: pas(m, s.c2), b: pas(m, s.b) };
  const [a, b, c, d] = s.m;
  return { ...s, c: pas(m, s.c), m: [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d], a: pas(m, s.a), b: pas(m, s.b) };
}

// ---------------------------------------------------------------------------------------------------------------
// SV5: segmenten tot punten met een afwijking van ten hoogste `tol` (in de eenheden van de segmenten)

/** De grootste halve as van een ellips met matrix m (de grootste singuliere waarde). */
function grootsteAs([a, b, c, d]: [number, number, number, number]): number {
  const s = a * a + b * b + c * c + d * d;
  const det = a * d - b * c;
  return Math.sqrt((s + Math.sqrt(Math.max(0, s * s - 4 * det * det))) / 2);
}

/** De afstand van p tot de lijn door a en b (tot a als a = b). */
function afstandLijn(p: Punt, a: Punt, b: Punt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  if (l < 1e-15) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  return Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / l;
}

/** SV5: de punten van een segment na het beginpunt (het eindpunt erbij), elk met het nummer van het segment. */
function vlak(s: Segment, tol: number, uit: Punt[], nrs: number[]): void {
  if (s.soort === "lijn") {
    uit.push(s.b);
    nrs.push(s.nr);
    return;
  }
  if (s.soort === "boog") {
    const r = grootsteAs(s.m);
    // SV5: een boog met straal r: stappen van ten hoogste 2 · acos(1 − tol ÷ r)
    const stap = tol >= r ? Math.PI / 2 : 2 * Math.acos(1 - tol / r);
    const n = Math.max(1, Math.ceil(Math.abs(s.t1 - s.t0) / stap - 1e-9));
    for (let i = 1; i <= n; i++) {
      const t = s.t0 + ((s.t1 - s.t0) * i) / n;
      uit.push(i === n ? s.b : [s.c[0] + s.m[0] * Math.cos(t) + s.m[2] * Math.sin(t), s.c[1] + s.m[1] * Math.cos(t) + s.m[3] * Math.sin(t)]);
      nrs.push(s.nr);
    }
    return;
  }
  // SV5: een curve: halveren tot de controlepunten binnen tol van de koorde liggen (de curve ligt dan ook binnen tol)
  const deel = (a: Punt, c1: Punt, c2: Punt, b: Punt, diep: number) => {
    if (diep >= 18 || Math.max(afstandLijn(c1, a, b), afstandLijn(c2, a, b)) <= tol) {
      uit.push(b);
      nrs.push(s.nr);
      return;
    }
    const m = (p: Punt, q: Punt): Punt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const ab = m(a, c1);
    const bc = m(c1, c2);
    const cd = m(c2, b);
    const abc = m(ab, bc);
    const bcd = m(bc, cd);
    const mid = m(abc, bcd);
    deel(a, ab, abc, mid, diep + 1);
    deel(mid, bcd, cd, b, diep + 1);
  };
  deel(s.a, s.c1, s.c2, s.b, 0);
}

/** De gesloten veelhoek van de segmenten (het laatste punt valt weg als het op het eerste ligt), met de segmentnummers. */
function veelhoekVan(seg: Segment[], tol: number): { p: Punt[]; nrs: number[] } {
  const p: Punt[] = [seg[0]!.a];
  const nrs: number[] = [seg[0]!.nr];
  for (const s of seg) vlak(s, tol, p, nrs);
  // dubbele punten na elkaar weg
  const q: Punt[] = [];
  const n2: number[] = [];
  p.forEach((x, i) => {
    const v = q[q.length - 1];
    if (!v || Math.hypot(x[0] - v[0], x[1] - v[1]) > tol * 1e-6) {
      q.push(x);
      n2.push(nrs[i]!);
    }
  });
  while (q.length > 1 && Math.hypot(q[0]![0] - q[q.length - 1]![0], q[0]![1] - q[q.length - 1]![1]) <= Math.max(tol * 1e-6, 1e-9)) {
    q.pop();
    // de rand naar het eerste punt hoort bij het segment dat daar eindigt
    n2[0] = n2.pop()!;
  }
  return { p: q, nrs: n2 };
}

/** De oppervlakte met teken (tegen de klok in, y naar boven: positief). */
export function oppervlakte(p: readonly Punt[]): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % p.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}

const kruisP = (a: Punt, b: Punt, c: Punt) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** Snijden twee lijnstukken elkaar (ook raken of overlappen telt)? */
function snijden(a: Punt, b: Punt, c: Punt, d: Punt, eps: number): boolean {
  const d1 = kruisP(c, d, a);
  const d2 = kruisP(c, d, b);
  const d3 = kruisP(a, b, c);
  const d4 = kruisP(a, b, d);
  if (((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) && ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps))) return true;
  // samenvallend of rakend: een eindpunt op het andere stuk
  const op = (p: Punt, q: Punt, r: Punt, w: number) => Math.abs(w) <= eps && Math.min(p[0], q[0]) - eps <= r[0] && r[0] <= Math.max(p[0], q[0]) + eps && Math.min(p[1], q[1]) - eps <= r[1] && r[1] <= Math.max(p[1], q[1]) + eps;
  return op(c, d, a, d1) || op(c, d, b, d2) || op(a, b, c, d3) || op(a, b, d, d4);
}

/**
 * SV4: de eerste kruising van een gesloten veelhoek met zichzelf: de indexen van twee randen (rand i van p[i] naar
 * p[i+1]), of null. Buren tellen niet. Een rooster van vakken houdt het snel (een pad van 2000 segmenten, SV11 e).
 */
export function kruising(p: readonly Punt[]): [number, number] | null {
  const n = p.length;
  if (n < 4) return null;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of p) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  const groot = Math.max(x1 - x0, y1 - y0) || 1;
  const eps = groot * groot * 1e-12;
  const k = Math.max(1, Math.ceil(Math.sqrt(n)));
  const cel = groot / k;
  const vakken = new Map<number, number[]>();
  const vak = (v: number) => Math.min(k - 1, Math.max(0, Math.floor(v / cel)));
  for (let i = 0; i < n; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % n]!;
    const [ia, ib] = [vak(Math.min(a[0], b[0]) - x0), vak(Math.max(a[0], b[0]) - x0)];
    const [ja, jb] = [vak(Math.min(a[1], b[1]) - y0), vak(Math.max(a[1], b[1]) - y0)];
    for (let ii = ia; ii <= ib; ii++)
      for (let jj = ja; jj <= jb; jj++) {
        const sleutel = ii * k + jj;
        const lijst = vakken.get(sleutel);
        if (lijst) lijst.push(i);
        else vakken.set(sleutel, [i]);
      }
  }
  let beste: [number, number] | null = null;
  for (const lijst of vakken.values())
    for (let x = 0; x < lijst.length; x++)
      for (let y = x + 1; y < lijst.length; y++) {
        const i = Math.min(lijst[x]!, lijst[y]!);
        const j = Math.max(lijst[x]!, lijst[y]!);
        if (j - i <= 1 || (i === 0 && j === n - 1)) continue;
        if (beste && (i > beste[0] || (i === beste[0] && j >= beste[1]))) continue;
        if (snijden(p[i]!, p[(i + 1) % n]!, p[j]!, p[(j + 1) % n]!, eps)) beste = [i, j];
      }
  return beste;
}

/** SV4: de omvattende rechthoek van punten. */
function omvat(p: readonly Punt[]): { min: Punt; breedte: number; hoogte: number } {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of p) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { min: [x0, y0], breedte: x1 - x0, hoogte: y1 - y0 };
}

/**
 * SV1–SV4, SV10: lees een pad. De segmenten zijn na de transformaties (eenheden van de wortel); `mmPerEenheid` uit
 * width, height en viewBox (SV3). Weigert met een reden en (bij SV4) het nummer van het segment.
 */
export function leesSvgPad(invoer: SvgInvoer): SvgUitkomst<SvgVorm> {
  let cmds: Commando[];
  let m: Matrix = EEN;
  try {
    cmds = leesD(invoer.d);
    // SV3: van binnen naar buiten: het pad eerst, dan elke groep erboven
    for (const t of invoer.transformaties ?? []) if (t && t.trim()) m = maal(leesTransform(t), m);
  } catch (e) {
    if (e instanceof Leesfout) return { ok: false, weigering: { reden: "leesfout", teken: e.teken } };
    throw e;
  }
  const r = segmentenVan(cmds);
  if (!r.ok) return r;
  const { seg, dicht, begin, eind } = r.waarde;
  // SV4: gesloten: Z, of het eindpunt binnen 0,01 van het beginpunt (in de eenheden van `d`)
  if (!dicht && Math.hypot(eind[0] - begin[0], eind[1] - begin[1]) > SVG.sluiten) return { ok: false, weigering: { reden: "open", segmenten: [seg[seg.length - 1]!.nr], punt: eind } };
  // binnen 0,01: het laatste segment eindigt precies op het begin
  if (!dicht) seg[seg.length - 1] = { ...seg[seg.length - 1]!, b: begin };
  const segT = seg.map((s) => transformeer(s, m));
  // SV4: geen oppervlak en geen kruising, op een fijne veelhoek (een duizendste van de omvattende maat)
  const ruw = omvat(segT.flatMap((s) => (s.soort === "curve" ? [s.a, s.c1, s.c2, s.b] : s.soort === "boog" ? [s.a, s.b, [s.c[0] - grootsteAs(s.m), s.c[1] - grootsteAs(s.m)] as Punt, [s.c[0] + grootsteAs(s.m), s.c[1] + grootsteAs(s.m)] as Punt] : [s.a, s.b])));
  const fijn = veelhoekVan(segT, Math.max(ruw.breedte, ruw.hoogte, 1e-9) * 1e-3);
  const o = omvat(fijn.p);
  // eerst de kruising: een strik heeft samen oppervlak 0
  const k = kruising(fijn.p);
  if (k) {
    const nr = (i: number) => fijn.nrs[(i + 1) % fijn.p.length]!;
    return { ok: false, weigering: { reden: "kruist", segmenten: [...new Set([nr(k[0]), nr(k[1])])].sort((a, b) => a - b) } };
  }
  if (fijn.p.length < 3 || Math.abs(oppervlakte(fijn.p)) <= Math.max(o.breedte, o.hoogte) ** 2 * 1e-9) return { ok: false, weigering: { reden: "geenOppervlak" } };
  return { ok: true, waarde: { segmenten: segT, mmPerEenheid: mmPerEenheid(invoer.width, invoer.height, invoer.viewBox), min: o.min, breedte: o.breedte, hoogte: o.hoogte } };
}

// ---------------------------------------------------------------------------------------------------------------
// SV5: Douglas–Peucker op een gesloten veelhoek

// RS3 (SV11 e): met een stapel in plaats van recursie, en met een teller: komen er meer punten dan `max`, dan stopt het
// vereenvoudigen (de tolerantie is dan toch te klein, SV5). Dezelfde punten als Douglas–Peucker met recursie.
function dpKeten(p: readonly Punt[], van0: number, tot0: number, tol: number, houd: boolean[], teller: { n: number; max: number }): boolean {
  const n = p.length;
  const stapel: number[] = [van0, tot0];
  while (stapel.length > 0) {
    const tot = stapel.pop()!;
    const van = stapel.pop()!;
    const a = p[van]!;
    const b = p[tot]!;
    let max = -1;
    let k = -1;
    for (let i = (van + 1) % n; i !== tot; i = (i + 1) % n) {
      const d = afstandSegment(p[i]!, a, b);
      if (d > max) {
        max = d;
        k = i;
      }
    }
    if (k >= 0 && max > tol) {
      houd[k] = true;
      if (++teller.n > teller.max) return false;
      stapel.push(k, tot, van, k);
    }
  }
  return true;
}

function afstandSegment(p: Punt, a: Punt, b: Punt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

/**
 * SV5: Douglas–Peucker op een gesloten veelhoek: begin bij het eerste punt en het punt dat het verst ervan ligt. Met
 * `max`: null zodra de uitkomst meer dan `max` punten zou hebben.
 */
export function vereenvoudig(p: readonly Punt[], tol: number): Punt[];
export function vereenvoudig(p: readonly Punt[], tol: number, max: number): Punt[] | null;
export function vereenvoudig(p: readonly Punt[], tol: number, max = Infinity): Punt[] | null {
  const n = p.length;
  if (n <= 3) return [...p];
  let ver = 0;
  let maxA = -1;
  for (let i = 1; i < n; i++) {
    const a = Math.hypot(p[i]![0] - p[0]![0], p[i]![1] - p[0]![1]);
    if (a > maxA) {
      maxA = a;
      ver = i;
    }
  }
  const houd = p.map((_, i) => i === 0 || i === ver);
  const teller = { n: houd.filter(Boolean).length, max };
  if (!dpKeten(p, 0, ver, tol, houd, teller) || !dpKeten(p, ver, 0, tol, houd, teller)) return null;
  return p.filter((_, i) => houd[i]);
}

/** SV5: de uitkomst van het omzetten. */
export interface SvgVeelhoek {
  /** In mm, rond het midden van de omvattende rechthoek, y naar boven, tegen de klok in (V291). */
  punten: Punt[];
  /** De maat in mm (breedte × hoogte). */
  l: number;
  b: number;
  /** De tolerantie van Douglas–Peucker die het werd (0,2 … 0,5). */
  tolerantie: number;
  /** Het aantal punten vóór het vereenvoudigen. */
  voor: number;
}

/**
 * SV5: de vorm op de maat `breedteMm` (de verhouding blijft) als veelhoek: curven en bogen met een afwijking van ten
 * hoogste 0,2 mm, dan Douglas–Peucker 0,2 … 0,5 tot ten hoogste 120 punten; anders "te veel detail". Na het
 * vereenvoudigen kruist de veelhoek zichzelf niet (anders: weigering "kruist", zonder segment; V291).
 */
export function svgVeelhoek(vorm: SvgVorm, breedteMm: number): SvgUitkomst<SvgVeelhoek> {
  const s = breedteMm / vorm.breedte;
  const midden: Punt = [vorm.min[0] + vorm.breedte / 2, vorm.min[1] + vorm.hoogte / 2];
  const { p } = veelhoekVan(vorm.segmenten, SVG.afwijking / s);
  // in mm, rond het midden, y gespiegeld (SVG: y naar onder; het plateau: y naar achter = naar boven op het scherm)
  let mm: Punt[] = p.map(([x, y]) => [(x - midden[0]) * s, -(y - midden[1]) * s]);
  if (oppervlakte(mm) < 0) mm = [mm[0]!, ...mm.slice(1).reverse()];
  const t = SVG.tolerantie;
  for (let k = 0; t.begin + k * t.stap <= t.eind + 1e-9; k++) {
    const tol = Math.round((t.begin + k * t.stap) * 10) / 10;
    const v = vereenvoudig(mm, tol, SVG.maxPunten);
    if (v) {
      if (kruising(v)) return { ok: false, weigering: { reden: "kruist" } };
      // SV6: het midden is het midden van de omvattende rechthoek van de punten zelf (een afgevlakte boog ligt tot 0,2
      // binnen de echte boog), zodat "Plaatsen" de veelhoek precies in het midden van het plateau zet (V292)
      const xs = v.map((q) => q[0]);
      const ys = v.map((q) => q[1]);
      const [cx, cy] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      const punten = v.map(([x, y]) => [x - cx + 0, y - cy + 0] as Punt);
      return { ok: true, waarde: { punten, l: breedteMm, b: vorm.hoogte * s, tolerantie: tol, voor: mm.length } };
    }
  }
  return { ok: false, weigering: { reden: "teVeelDetail" } };
}

/** SV3, V289: de beginmaat in mm (breedte, hoogte): met een eenheid de echte maat; zonder 80 % van de kleinste zijde van het plateau voor de langste zijde. */
export function beginMaat(vorm: Pick<SvgVorm, "mmPerEenheid" | "breedte" | "hoogte">, plateau: { lengte: number; breedte: number }): { l: number; b: number } {
  if (vorm.mmPerEenheid !== null) return { l: vorm.breedte * vorm.mmPerEenheid, b: vorm.hoogte * vorm.mmPerEenheid };
  const lang = SVG.zonderEenheid * Math.min(plateau.lengte, plateau.breedte);
  const f = lang / Math.max(vorm.breedte, vorm.hoogte);
  return { l: vorm.breedte * f, b: vorm.hoogte * f };
}
