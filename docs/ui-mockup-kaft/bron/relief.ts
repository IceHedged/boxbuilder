// Reliëf (RL1–RL14, eerst gebouwd voor KaftCraft): een vorm in of op een plaat. Verdiept: de plaat bestaat uit twee lagen
// grijsbord en de vorm is uit de bovenlaag gesneden. Verhoogd (RL13): de vorm ligt als extra laag op de volle plaat. Daarna gaat de bekleding eroverheen en wrijft het
// vouwbeen haar in de vorm.
//
// Geen DOM en geen three.js. Het bestand kent geen kaft en geen doos: de aanroeper geeft een vlak (breedte × hoogte, van
// buiten gezien, oorsprong in het midden, x naar rechts, y naar boven) en krijgt contouren, een oppervlak en sneden terug.
// Overnemen in Boxbuilder: zet dit bestand in `src/boxbuilder/kern/bouwstenen/relief.ts` en pas de twee imports aan.
import { leesSvgPad, leesTransform, mmPerEenheid, type Segment, type SvgWeigering } from "@bb/kern/svgpad";
import { afgerondeRechthoek, afgerondeVeelhoek, draaiP, ellips, BOOG_VV2, type Punt } from "@bb/kern/bouwstenen/vorm";

export type { Punt };

export const RELIEF = {
  /** RL3: de bovenlaag zonder eigen keuze (mm); de onderlaag is de rest van de plaat. */
  laag: 1,
  /** RL3: een onderlaag is ten minste zo dik. */
  onderlaag: 0.5,
  /** RL5: afstand van een vorm tot de rand van de plaat: 5, op een smal bord 20 % van de maat, ten minste 2. */
  rand: 5,
  randDeel: 0.2,
  randMin: 2,
  /** RL5: de kleinste maat van een vorm. */
  kleinste: 5,
  /** RL8: over deze breedte (× de laag) daalt de bekleding van de rand van de vorm naar de bodem. */
  helling: 1.9,
  /** RL13: bij een verhoogde vorm ligt de bekleding op deze afstand (× de laag) weer plat. */
  hellingHoog: 1.4,
  /** RL8: de schuine kant krijgt in het beeld iets meer licht en schaduw dan berekend, zodat 1 mm diepte te zien is. */
  beeld: 1.6,
} as const;

/** RL1: de vormen: die van VV1, een ster, en een ingelezen SVG (`paden`). */
export type ReliefSoort = "cirkel" | "rechthoek" | "afgerond" | "veelhoek" | "ster" | "svg";

/** RL1, RL2: één vorm op een vlak. `x`, `y`: het midden, vanaf het midden van het veld. `l` × `b`: breedte × hoogte vóór het draaien. */
export interface ReliefVorm {
  vorm: ReliefSoort;
  x: number;
  y: number;
  l: number;
  b: number;
  /** Graden, tegen de klok in. */
  draai?: number;
  /** RL13: verhoogd; zonder dit veld verdiept. */
  hoog?: boolean;
  /** Afgeronde rechthoek, veelhoek en ster: de straal van de hoeken. */
  straal?: number;
  /** Veelhoek: het aantal hoeken. Ster: het aantal punten. */
  hoeken?: number;
  /** Ster: de straal van de binnenste hoeken als deel van de buitenste (0,2–0,9). */
  binnen?: number;
  /** SVG: gesloten contouren in een vierkant van 1 × 1 rond (0, 0), y naar boven. */
  paden?: Punt[][];
  naam?: string;
}
export interface Rechthoek { x0: number; y0: number; x1: number; y1: number }

// ── RL1, RL2: van vorm naar contouren ───────────────────────────────────────────────────────────────────────────────

const omvat = (p: readonly Punt[]): Rechthoek => {
  const r = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const [x, y] of p) { if (x < r.x0) r.x0 = x; if (x > r.x1) r.x1 = x; if (y < r.y0) r.y0 = y; if (y > r.y1) r.y1 = y; }
  return r;
};
/** De punten passend in een vierkant van 1 × 1 rond (0, 0). */
const eenheid = (paden: Punt[][]): Punt[][] => {
  const o = omvat(paden.flat()), w = o.x1 - o.x0 || 1, h = o.y1 - o.y0 || 1;
  return paden.map((p) => p.map(([x, y]) => [(x - o.x0) / w - 0.5, (y - o.y0) / h - 0.5] as Punt));
};
/** Een regelmatige veelhoek met een vlakke onderkant, of een ster met een punt naar boven. */
function straalvorm(v: Pick<ReliefVorm, "vorm" | "hoeken" | "binnen">): Punt[] {
  const n = Math.max(3, Math.min(24, Math.round(v.hoeken ?? 5))), ster = v.vorm === "ster", k = ster ? 2 * n : n;
  const a0 = ster ? Math.PI / 2 : -Math.PI / 2 + Math.PI / n, f = Math.max(0.2, Math.min(0.9, v.binnen ?? 0.5));
  return Array.from({ length: k }, (_, i) => { const a = a0 + (2 * Math.PI * i) / k, r = ster && i % 2 ? f : 1; return [r * Math.cos(a), r * Math.sin(a)] as Punt; });
}
/** RL4: de natuurlijke verhouding breedte ÷ hoogte van een vorm. */
export function verhouding(v: Pick<ReliefVorm, "vorm" | "hoeken" | "binnen">): number {
  if (v.vorm !== "veelhoek" && v.vorm !== "ster") return 1;
  const o = omvat(straalvorm(v)); return (o.x1 - o.x0) / (o.y1 - o.y0);
}
/** RL2: de gesloten contouren van een vorm in mm, op haar plaats in het vlak. */
export function contouren(v: ReliefVorm): Punt[][] {
  const schaal = (p: Punt[]) => p.map(([x, y]) => [x * v.l, y * v.b] as Punt);
  const p: Punt[][] =
    v.vorm === "svg" ? (v.paden ?? []).map(schaal)
    : v.vorm === "cirkel" ? [ellips(v.l, v.b, BOOG_VV2)]
    : v.vorm === "rechthoek" ? [afgerondeRechthoek(v.l, v.b, 0, BOOG_VV2)]
    : v.vorm === "afgerond" ? [afgerondeRechthoek(v.l, v.b, v.straal ?? 5, BOOG_VV2)]
    : [afgerondeVeelhoek(schaal(eenheid([straalvorm(v)])[0]!), v.straal ?? 0, BOOG_VV2)];
  const a = ((v.draai ?? 0) * Math.PI) / 180;
  return p.map((q) => q.map((w) => { const d = a ? draaiP(w, a) : w; return [d[0] + v.x, d[1] + v.y] as Punt; }));
}
/** RL5: de omvattende rechthoek van een vorm op haar plaats. */
export const omtrek = (v: ReliefVorm): Rechthoek => omvat(contouren(v).flat());

/** RL5: de vrije rand langs een maat van de plaat. */
export const randVan = (maat: number) => Math.max(RELIEF.randMin, Math.min(RELIEF.rand, maat * RELIEF.randDeel));
/** RL13: de contouren van alle vormen op een vlak, verdiept en verhoogd apart. */
export const verdeel = (v: readonly ReliefVorm[]) => ({ laag: v.filter((q) => !q.hoog).flatMap(contouren), hoog: v.filter((q) => q.hoog).flatMap(contouren) });

/** RL5: houd een vorm binnen het veld (met de rand vrij): eerst kleiner als zij niet past, dan verschoven. */
export function begrens<T extends ReliefVorm>(v: T, veld: { l: number; b: number }): T {
  const ruimte = { l: Math.max(1, veld.l - 2 * randVan(veld.l)), b: Math.max(1, veld.b - 2 * randVan(veld.b)) };
  let u = { ...v, l: Math.max(Math.min(RELIEF.kleinste, ruimte.l), v.l), b: Math.max(Math.min(RELIEF.kleinste, ruimte.b), v.b) }, o = omtrek(u);
  const f = Math.min(1, ruimte.l / (o.x1 - o.x0), ruimte.b / (o.y1 - o.y0));
  if (f < 1 - 1e-9) {
    // een rechte vorm verliest alleen de maat die niet past, tenzij de verhouding vast is of de vorm gedraaid staat
    const vrij = !(u as { vast?: boolean }).vast && !((u.draai ?? 0) % 180);
    u = vrij ? { ...u, l: Math.min(u.l, ruimte.l), b: Math.min(u.b, ruimte.b) } : { ...u, l: u.l * f, b: u.b * f }; o = omtrek(u);
  }
  const dx = Math.max(0, -ruimte.l / 2 - o.x0) - Math.max(0, o.x1 - ruimte.l / 2), dy = Math.max(0, -ruimte.b / 2 - o.y0) - Math.max(0, o.y1 - ruimte.b / 2);
  return { ...u, x: u.x + dx, y: u.y + dy };
}

// ── RL15: een groep vormen ──────────────────────────────────────────────────────────────────────────────────────────

/** RL15: de omvattende rechthoek van een groep, als midden en maat. */
export function groepMaat(v: readonly ReliefVorm[]): { x: number; y: number; l: number; b: number } {
  const o = omvat(v.flatMap(contouren).flat()); return { x: (o.x0 + o.x1) / 2, y: (o.y0 + o.y1) / 2, l: o.x1 - o.x0, b: o.y1 - o.y0 };
}
/** RL15: een groep samen verplaatsen, in verhouding vergroten en draaien, om het midden van de groep. */
export function bewerkGroep<T extends ReliefVorm>(v: readonly T[], w: { schaal?: number; dx?: number; dy?: number; draai?: number }): T[] {
  const m = groepMaat(v), s = w.schaal ?? 1, a = ((w.draai ?? 0) * Math.PI) / 180;
  return v.map((r) => { const d = draaiP([(r.x - m.x) * s, (r.y - m.y) * s], a); return { ...r, x: m.x + d[0] + (w.dx ?? 0), y: m.y + d[1] + (w.dy ?? 0), l: r.l * s, b: r.b * s, ...(r.straal ? { straal: r.straal * s } : {}), ...(w.draai ? { draai: (r.draai ?? 0) + w.draai } : {}) }; });
}
/** RL5, RL15: houd een groep binnen het veld; de onderlinge plaats en verhouding blijven gelijk. */
export function begrensGroep<T extends ReliefVorm>(v: readonly T[], veld: { l: number; b: number }): T[] {
  const ruimte = { l: veld.l - 2 * randVan(veld.l), b: veld.b - 2 * randVan(veld.b) }, m0 = groepMaat(v), f = Math.min(1, ruimte.l / m0.l, ruimte.b / m0.b), u = f < 1 - 1e-9 ? bewerkGroep(v, { schaal: f }) : [...v], m = groepMaat(u);
  const naar = (x: number, maat: number, r: number) => Math.max(-(r - maat) / 2, Math.min((r - maat) / 2, x)) - x; return bewerkGroep(u, { dx: naar(m.x, m.l, ruimte.l), dy: naar(m.y, m.b, ruimte.b) });
}

// ── RL6: SVG, met meer paden en deelpaden ───────────────────────────────────────────────────────────────────────────

/**
 * Splits `d` in deelpaden die elk met een absolute M beginnen. `leesSvgPad` (SV1–SV4) leest precies één deelpad; een reliëf
 * heeft er vaak meer (een oog met een pupil). De tekst van de commando's blijft gelijk.
 */
export function splitsPad(d: string): string[] {
  const uit: string[] = [], re = /([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g, N: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7 };
  let p: Punt = [0, 0], start: Punt = [0, 0], nu = "";
  const klaar = () => { if (/[a-z]/i.test(nu.slice(1))) uit.push(nu); nu = ""; };
  for (const [, letter, rest] of d.matchAll(re)) {
    const k = letter!.toLowerCase(), rel = letter === k;
    if (k === "z") { nu += "Z"; p = start; klaar(); nu = `M${p[0]} ${p[1]}`; continue; }
    // een vlag van een boog mag aan het volgende getal vastzitten
    const g = k === "a" ? [...rest!.matchAll(/([+-]?[\d.]+(?:e[+-]?\d+)?)[\s,]*([+-]?[\d.]+(?:e[+-]?\d+)?)[\s,]*([+-]?[\d.]+(?:e[+-]?\d+)?)[\s,]*([01])[\s,]*([01])[\s,]*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)[\s,]*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)/gi)].flatMap((m) => m.slice(1, 8).map(Number)) : (rest!.match(/[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/gi) ?? []).map(Number), n = N[k]!;
    if (k === "m") {
      klaar(); p = rel ? [p[0] + (g[0] ?? 0), p[1] + (g[1] ?? 0)] : [g[0] ?? 0, g[1] ?? 0]; start = p; nu = `M${p[0]} ${p[1]}`;
      if (g.length > 2) nu += (rel ? "l" : "L") + g.slice(2).join(" ");
      for (let i = 2; i + 1 < g.length; i += 2) p = rel ? [p[0] + g[i]!, p[1] + g[i + 1]!] : [g[i]!, g[i + 1]!];
      continue;
    }
    if (!nu) nu = `M${p[0]} ${p[1]}`;
    nu += letter + rest!;
    for (let i = 0; i + n <= g.length; i += n) {
      const x = g[i + n - 2]!, y = g[i + n - 1]!;
      p = k === "h" ? [rel ? p[0] + y : y, p[1]] : k === "v" ? [p[0], rel ? p[1] + y : y] : rel ? [p[0] + x, p[1] + y] : [x, y];
    }
  }
  klaar(); return uit;
}
/** Een segment als punten, met een afwijking van ten hoogste `tol`. */
function punten(s: Segment, tol: number, uit: Punt[]): void {
  if (s.soort === "lijn") return void uit.push(s.b);
  if (s.soort === "boog") {
    const r = Math.max(Math.hypot(s.m[0], s.m[1]), Math.hypot(s.m[2], s.m[3])), n = Math.max(2, Math.ceil(Math.abs(s.t1 - s.t0) / (2 * Math.acos(Math.max(0, 1 - tol / r)))));
    for (let i = 1; i <= n; i++) { const t = s.t0 + ((s.t1 - s.t0) * i) / n; uit.push(i === n ? s.b : [s.c[0] + s.m[0] * Math.cos(t) + s.m[2] * Math.sin(t), s.c[1] + s.m[1] * Math.cos(t) + s.m[3] * Math.sin(t)]); }
    return;
  }
  const m = (p: Punt, q: Punt): Punt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const ver = (p: Punt, a: Punt, b: Punt) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return l < 1e-12 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / l; };
  const deel = (a: Punt, c: Punt, d: Punt, b: Punt, diep: number): void => {
    if (diep > 12 || Math.max(ver(c, a, b), ver(d, a, b)) <= tol) return void uit.push(b);
    const ab = m(a, c), cd = m(c, d), db = m(d, b), l = m(ab, cd), r = m(cd, db), mid = m(l, r); deel(a, ab, l, mid, diep + 1); deel(mid, r, db, b, diep + 1);
  };
  deel(s.a, s.c1, s.c2, s.b, 0);
}
export type SvgRelief = { ok: true; paden: Punt[][]; l: number; b: number; eenheid: boolean; overgeslagen: number } | { ok: false; weigering: SvgWeigering };
/**
 * RL6: alle paden van een SVG als één vorm. Elk deelpad gaat door de controles van SV1–SV4. Een open lijn of een lijn
 * zonder oppervlak doet niet mee (`overgeslagen`). De vulling telt niet: alleen de contouren. Maat: `width` en `viewBox`.
 */
export function leesRelief(paden: readonly { d: string; transformaties?: readonly string[] }[], wortel: { width?: string | null; height?: string | null; viewBox?: string | null }): SvgRelief {
  const alle: Segment[][] = []; let overgeslagen = 0, reden: SvgWeigering | null = null;
  for (const q of paden) for (const d of splitsPad(q.d)) {
    const r = leesSvgPad({ d, ...(q.transformaties ? { transformaties: q.transformaties } : {}) });
    if (r.ok) alle.push(r.waarde.segmenten);
    else { overgeslagen++; if (r.weigering.reden === "kruist" || r.weigering.reden === "leesfout") return r; reden ??= r.weigering; }
  }
  if (!alle.length) return { ok: false, weigering: reden ?? { reden: "geenPad" } };
  const ruw = omvat(alle.flatMap((s) => s.flatMap((q) => (q.soort === "curve" ? [q.a, q.c1, q.c2, q.b] : [q.a, q.b])))), tol = Math.max(ruw.x1 - ruw.x0, ruw.y1 - ruw.y0) / 4000;
  const p = alle.map((s) => { const u: Punt[] = []; for (const q of s) punten(q, tol, u); return u.filter((a, i) => { const b = u[(i + 1) % u.length]!; return Math.hypot(a[0] - b[0], a[1] - b[1]) > tol * 0.01; }).map(([x, y]) => [x, -y] as Punt); });
  const o = omvat(p.flat()), mm = mmPerEenheid(wortel.width, wortel.height, wortel.viewBox), f = mm ?? 1;
  return { ok: true, paden: eenheid(p).map((q) => q.map(([x, y]) => [Math.round(x * 1e5) / 1e5, Math.round(y * 1e5) / 1e5] as Punt)), l: (o.x1 - o.x0) * f, b: (o.y1 - o.y0) * f, eenheid: mm !== null, overgeslagen };
}
export { leesTransform };

// ── RL7: wat is laag, wat blijft hoog ───────────────────────────────────────────────────────────────────────────────

/** RL7: even-oneven over alle contouren van het vlak: in de buitenste vorm laag, een vorm daarin weer hoog, enzovoort. */
export function verdiept(p: Punt, c: readonly Punt[][]): boolean {
  let in_ = false;
  for (const q of c) for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i]!, b = q[j]!; if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) in_ = !in_; }
  return in_;
}
const binnen = (p: Punt, q: Punt[]) => verdiept(p, [q]);
/** RL7: de losse stukken die na het snijden weer op hun plaats moeten (de hoge delen binnen een laag deel). */
export const eilanden = (c: readonly Punt[][]): number => c.filter((q, i) => c.filter((r, j) => i !== j && binnen(q[0]!, r)).length % 2 === 1).length;
/** RL9: kruisen twee contouren elkaar? Dan is er geen schoon te snijden vorm. */
export function kruisen(c: readonly Punt[][]): boolean {
  const o = c.map(omvat), z = (a: Punt, b: Punt, p: Punt) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
    const A = o[i]!, B = o[j]!; if (A.x1 < B.x0 || B.x1 < A.x0 || A.y1 < B.y0 || B.y1 < A.y0) continue;
    for (let k = 0; k < c[i]!.length; k++) { const a = c[i]![k]!, b = c[i]![(k + 1) % c[i]!.length]!; for (let m = 0; m < c[j]!.length; m++) { const p = c[j]![m]!, q = c[j]![(m + 1) % c[j]!.length]!; if (z(a, b, p) > 0 !== z(a, b, q) > 0 && z(p, q, a) > 0 !== z(p, q, b) > 0) return true; } }
  }
  return false;
}

// ── RL8: het oppervlak van de bekleding ─────────────────────────────────────────────────────────────────────────────

/** `p`: x, y, diepte per punt (verhoogd = negatief); `n`: de normaal (x, y, naar buiten); `i`: driehoeken, tegen de klok in van buiten gezien. */
export interface Oppervlak { p: Float32Array; n: Float32Array; i: Uint32Array; diepst: number }
/**
 * RL8: de bekleding over het vlak `r`, met de contouren verdiept over `laag`. De bekleding begint op de rand van de vorm te
 * dalen en ligt na `RELIEF.helling` × laag op de bodem; in een smalle punt komt zij dus niet helemaal beneden, zoals
 * echt linnen. RL13: een verhoogde vorm (`hoog`) komt `laag` omhoog; de bekleding daalt buiten de vorm. Diepte en hoogte
 * tellen op: een verhoogd stuk in een verdiepte vorm ligt gelijk met de plaat. Fijne driehoeken (maat `h`) alleen langs de contouren. Op de rand van `r` is de diepte altijd 0.
 */
export function oppervlak(r: Rechthoek, c: readonly Punt[][], laag: number, h = 0.35, hoog: readonly Punt[][] = []): Oppervlak {
  const K = 5, V = 1 << K, W = r.x1 - r.x0, H = r.y1 - r.y0, wl = RELIEF.helling * laag, wh = RELIEF.hellingHoog * laag, w = hoog.length ? Math.max(wl, wh) : wl, nx = Math.max(1, Math.ceil(W / (h * V))), ny = Math.max(1, Math.ceil(H / (h * V))), ux = W / (nx * V), uy = H / (ny * V), B = nx * V + 1;
  const seg: number[][] = []; [c, hoog].forEach((g, soort) => { for (const q of g) q.forEach((a, i) => { const b = q[(i + 1) % q.length]!; if (a[0] !== b[0] || a[1] !== b[1]) seg.push([a[0], a[1], b[0], b[1], soort]); }); });
  // rijen voor de even-onevenregel
  const rij: number[][][] = Array.from({ length: ny * V + 1 }, () => []); for (const s of seg) { const a = Math.max(0, Math.ceil((Math.min(s[1]!, s[3]!) - r.y0) / uy - 1e-9)), b = Math.min(ny * V, Math.floor((Math.max(s[1]!, s[3]!) - r.y0) / uy + 1e-9)); for (let k = a; k <= b; k++) rij[k]!.push(s); }
  const kruisingen = [0, 1].map((soort) => rij.map((l, k) => { const y = r.y0 + k * uy; return l.filter((s) => s[4] === soort && s[1]! > y !== s[3]! > y).map((s) => s[0]! + ((s[2]! - s[0]!) * (y - s[1]!)) / (s[3]! - s[1]!)).sort((a, b) => a - b); }));
  const binnenHier = (soort: number, x: number, k: number) => { let n = 0; for (const v of kruisingen[soort]![k]!) { if (v > x) break; n++; } return n % 2 === 1; };
  const nr = new Map<number, number>(), P: number[] = [], N: number[] = [], I: number[] = []; let diepst = 0;
  const punt = (i: number, j: number, l: number[][]): number => {
    const id = j * B + i, oud = nr.get(id); if (oud !== undefined) return oud;
    const x = r.x0 + i * ux, y = r.y0 + j * uy; let d = 0, gx = 0, gy = 0;
    if (i && j && i < B - 1 && j < ny * V) for (const soort of [0, 1]) {
      // verdiept: de helling ligt binnen de vorm; verhoogd: erbuiten, en in de vorm is het vlak
      const in_ = binnenHier(soort, x, j), br = soort ? wh : wl; if (soort ? in_ : !in_) { if (soort) d -= laag; continue; }
      let best = br * br, qx = 0, qy = 0, dicht = false;
      for (const s of l) { if (s[4] !== soort) continue; const ax = s[0]!, ay = s[1]!, dx = s[2]! - ax, dy = s[3]! - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), ex = x - ax - t * dx, ey = y - ay - t * dy, e = ex * ex + ey * ey; if (e < best) { best = e; qx = ex; qy = ey; dicht = true; } }
      if (!dicht) { if (!soort) d += laag; continue; }
      const a = Math.sqrt(best), t = a / br, g = laag * t * t * (3 - 2 * t); d += soort ? g - laag : g; if (a > 1e-9) { const f = (RELIEF.beeld * laag * 6 * t * (1 - t)) / br / a; gx += f * qx; gy += f * qy; }
    }
    if (d > diepst) diepst = d; const m = Math.hypot(gx, gy, 1); nr.set(id, P.length / 3); P.push(x, y, d); N.push(gx / m, gy / m, 1 / m); return P.length / 3 - 1;
  };
  // alleen cellen bij een contour worden fijner
  const bij = (l: number[][], x0: number, y0: number, x1: number, y1: number) => l.filter((s) => { // lijnstuk tegen rechthoek (Liang–Barsky), met de helling eromheen
    let a = 0, b = 1; const dx = s[2]! - s[0]!, dy = s[3]! - s[1]!; for (const [p, q] of [[-dx, s[0]! - x0], [dx, x1 - s[0]!], [-dy, s[1]! - y0], [dy, y1 - s[1]!]] as const) { if (Math.abs(p) < 1e-12) { if (q < 0) return false; } else { const t = q / p; if (p < 0) { if (t > b) return false; if (t > a) a = t; } else { if (t < a) return false; if (t < b) b = t; } } } return true; });
  const cel: [number, number, number, number[][]][] = [];
  const deel = (i: number, j: number, s: number, l0: number[][]): void => {
    const l = l0.length ? bij(l0, r.x0 + i * ux - w, r.y0 + j * uy - w, r.x0 + (i + s) * ux + w, r.y0 + (j + s) * uy + w) : l0;
    if (l.length && s > 1) { const k = s / 2; for (const [a, b] of [[0, 0], [k, 0], [0, k], [k, k]] as const) deel(i + a, j + b, k, l); return; }
    for (const [a, b] of [[0, 0], [s, 0], [s, s], [0, s]] as const) punt(i + a, j + b, l); cel.push([i, j, s, l]);
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) deel(i * V, j * V, V, seg);
  // een grote cel sluit aan op de punten van haar fijnere buren
  for (const [i, j, s, l] of cel) {
    if (s === 1) { const a = punt(i, j, l), b = punt(i + 1, j, l), e = punt(i + 1, j + 1, l), f = punt(i, j + 1, l); Math.abs(P[a * 3 + 2]! - P[e * 3 + 2]!) < Math.abs(P[b * 3 + 2]! - P[f * 3 + 2]!) ? I.push(a, b, e, a, e, f) : I.push(a, b, f, b, e, f); continue; }
    const rand: number[] = []; for (const [x, y, dx, dy] of [[i, j, 1, 0], [i + s, j, 0, 1], [i + s, j + s, -1, 0], [i, j + s, 0, -1]] as const) for (let k = 0; k < s; k++) { const q = nr.get((y + dy * k) * B + x + dx * k); if (q !== undefined) rand.push(q); }
    if (rand.length === 4) { I.push(rand[0]!, rand[1]!, rand[2]!, rand[0]!, rand[2]!, rand[3]!); continue; }
    const m = punt(i + s / 2, j + s / 2, l); rand.forEach((q, k) => I.push(m, q, rand[(k + 1) % rand.length]!));
  }
  return { p: new Float32Array(P), n: new Float32Array(N), i: new Uint32Array(I), diepst };
}

// ── RL3, RL9: controles; RL10: sneden ───────────────────────────────────────────────────────────────────────────────

export type ReliefMelding = "plaatTeDun" | "vormenKruisen" | "laagOnderHoog" | "teSmal";
/** RL3, RL9: wat er mis is met het reliëf van één plaat. `diepst` komt van `oppervlak`. */
export function controleer(c: readonly Punt[][], dikte: number, laag: number, diepst?: number, hoog: readonly Punt[][] = []): ReliefMelding[] {
  const uit: ReliefMelding[] = [], alle = [...c, ...hoog];
  if (c.length && dikte - laag < RELIEF.onderlaag - 1e-9) uit.push("plaatTeDun");
  if (kruisen(alle)) uit.push("vormenKruisen");
  else if (c.some((q) => verdiept(q[0]!, hoog))) uit.push("laagOnderHoog");   // RL13: een gat onder een opgelegd stuk
  if (c.length && diepst !== undefined && diepst < laag * 0.9) uit.push("teSmal");
  return uit;
}
/** RL10: de contouren als snijlijnen op de bovenlaag: oorsprong linksboven, y omlaag, zoals `sneden` van een uitslag (CI2, CI15). */
export const sneden = (c: readonly Punt[][], plaat: { l: number; b: number }) => c.flatMap((q) => { const p = q.map(([x, y]) => ({ x: Math.round((x + plaat.l / 2) * 1e4) / 1e4, y: Math.round((plaat.b / 2 - y) * 1e4) / 1e4 })); return p.map((a, i) => ({ van: a, naar: p[(i + 1) % p.length]! })); });
