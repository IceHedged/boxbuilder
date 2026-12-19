// H27.27, VV1 (bouwplan 0.9, ronde 0.9.3, versie 0.9.4; V377): één vorm voor een vrij gat (VV5), een venster (VV6), een
// acrylspiegel (SPI1) en het gat van een plateau (BE2): de vormen van de uitsnede (IZ4, K6) of het SVG-pad (29.9, VV7).
// VV2, V364: de boog (`Boogregel`, `boogVan`) en de omtrek (`omtrekVan`); V367, SPI2, VV3: `verschuifOmtrek`. Niet te verwarren met `Vorm` van `kern/ruimte.ts` (AZ7,
// een doos of prisma in 3D). Geen DOM.
/** IZ4, K6, VV1: de vormen van een uitsnede, een voorwerp (MD20) en een vorm. */
export type UitsnedeVorm = "rechthoek" | "afgerond" | "cirkel" | "ovaal" | "veelhoek";

/**
 * VV1, MD19, MD20: een vorm. `x` en `y` zijn het midden (V380: de oorsprong hangt af van de plaats: de plaat, het
 * plateau of het dek); `l` × `b` de omvattende rechthoek. `straal` (afgeronde rechthoek, veelhoek), `punten` (veelhoek:
 * ten opzichte van het midden, in mm), `draai` (graden, tegen de klok in). SV6, SV8: `naam` en `bron: "svg"` van een
 * ingelezen vorm (de punten zijn de vorm; de SVG wordt niet bewaard, K12).
 */
export interface Vorm {
  vorm: UitsnedeVorm;
  x: number;
  y: number;
  l: number;
  b: number;
  straal?: number;
  punten?: [number, number][];
  draai?: number;
  /** SV6, SV8: de naam van een ingelezen vorm (≤ 80 tekens). */
  naam?: string;
  /** SV8: waar de vorm vandaan komt: "svg" = ingelezen. */
  bron?: "svg";
}

/** Een punt in mm. */
export type Punt = [number, number];

/**
 * VV2, V364: hoe een boog een veelhoek wordt; de aanroeper kiest. `stukken`: n stukken per volle cirkel (IZ5: de
 * uitsnede van de inzet, 64); `graden`: stappen van `stap`° (GP3: de halve maan en de duimuitsparing, 10°); `vv2`: stappen
 * van ten hoogste 10° en ten hoogste 3 mm per zijde (het vrije gat, het venster, de acrylspiegel, het gat van een plateau).
 */
export type Boogregel = { soort: "stukken"; n: number } | { soort: "graden"; stap: number } | { soort: "vv2" };

/** VV2: de grenzen van een boog. */
export const VV2 = {
  /** VV2: ten hoogste 10° per stap. */
  graden: 10,
  /** VV2: ten hoogste 3 mm per zijde. */
  zijde: 3,
} as const;

/** VV2: de boogregel van een vrije vorm. */
export const BOOG_VV2: Boogregel = { soort: "vv2" };

/** V146: de afgeronde rechthoek zonder eigen straal (ook `UITSNEDE.straal`). */
export const STANDAARD_STRAAL = 5;

/**
 * HS14, V146: de straal waarmee de kern een vorm tekent. Een afgeronde rechthoek zonder eigen straal: 5; een veelhoek
 * zonder eigen straal: 0; een rechthoek en een ellips hebben geen straal (0).
 */
export function straalVan(u: Pick<Vorm, "vorm" | "straal">): number {
  if (u.vorm === "afgerond") return u.straal ?? STANDAARD_STRAAL;
  if (u.vorm === "veelhoek") return u.straal ?? 0;
  return 0;
}

/**
 * VV2, V364: het aantal zijden van een boog over de hoek `hoek` (radialen, het teken telt niet) met straal `r`.
 * `vv2`: de grootste van ⌈hoek ÷ 10°⌉ en ⌈hoek ÷ 2·asin(1,5 ÷ r)⌉ (een zijde is de koorde 2·r·sin(stap ÷ 2) ≤ 3); voor een
 * volle cirkel is dat max(36, ⌈π ÷ asin(1,5 ÷ r)⌉). Een straal van ten hoogste 1,5 heeft alleen de grens van 10°.
 */
export function zijdenVan(hoek: number, r: number, regel: Boogregel): number {
  const a = Math.abs(hoek);
  if (regel.soort === "stukken") return Math.max(1, Math.ceil((a / (2 * Math.PI)) * regel.n - 1e-9));
  const graden = (a * 180) / Math.PI;
  if (regel.soort === "graden") return Math.max(1, Math.ceil(graden / regel.stap - 1e-9));
  const n10 = Math.ceil(graden / VV2.graden - 1e-9);
  const half = VV2.zijde / 2;
  const n3 = r > half ? Math.ceil(a / (2 * Math.asin(half / r)) - 1e-9) : 1;
  return Math.max(1, n10, n3);
}

/**
 * VV1, VV2, V364: een boog rond `c` met straal `r` van hoek `a0` tot `a1` (radialen, met de richting van a1 − a0), de
 * eindpunten erbij: zijdenVan + 1 punten. Zonder `assen` ligt hoek 0 langs x en 90° langs y; met `assen` = [u, n] is
 * het punt c + r·(cos·u + sin·n) (de halve maan in een rand van een plaat, SF3, V360). `graden` (GP3): de hoeken worden
 * in graden opgeteld (0°, 10°, … 180°), zoals D7 (H19.4); de andere regels delen de boog in gelijke stukken.
 */
export function boogVan(c: Punt, r: number, a0: number, a1: number, regel: Boogregel, assen?: [Punt, Punt]): Punt[] {
  const n = zijdenVan(a1 - a0, r, regel);
  const hoekVan = (i: number): number => {
    if (regel.soort !== "graden") return a0 + ((a1 - a0) * i) / n;
    const g0 = (a0 * 180) / Math.PI;
    const span = Math.round((((a1 - a0) * 180) / Math.PI) * 1e9) / 1e9;
    const g = g0 + Math.sign(span) * Math.min(i * regel.stap, Math.abs(span));
    return (g * Math.PI) / 180;
  };
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = hoekVan(i);
    if (!assen) return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)] as Punt;
    const [u, v] = assen;
    return [c[0] + r * (Math.cos(a) * u[0] + Math.sin(a) * v[0]), c[1] + r * (Math.cos(a) * u[1] + Math.sin(a) * v[1])] as Punt;
  });
}

/** Opeenvolgende punten die samenvallen weg (de lijst blijft open). */
export function ontdubbel(p: Punt[]): Punt[] {
  return p.filter((q, i) => i === 0 || Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]) > 1e-9);
}

/** Een punt gedraaid om de oorsprong over `a` radialen (tegen de klok in). */
export const draaiP = ([x, y]: Punt, a: number): Punt => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/** V146: de afgeronde rechthoek (L × B rond 0), tegen de klok in, vanaf het midden van de onderrand. */
export function afgerondeRechthoek(L: number, B: number, r: number, regel: Boogregel): Punt[] {
  const s = Math.min(r, L / 2, B / 2);
  if (s <= 1e-9)
    return [
      [-L / 2, -B / 2],
      [L / 2, -B / 2],
      [L / 2, B / 2],
      [-L / 2, B / 2],
    ];
  const h = Math.PI / 2;
  return ontdubbel([
    ...boogVan([L / 2 - s, -B / 2 + s], s, -h, 0, regel),
    ...boogVan([L / 2 - s, B / 2 - s], s, 0, h, regel),
    ...boogVan([-L / 2 + s, B / 2 - s], s, h, 2 * h, regel),
    ...boogVan([-L / 2 + s, -B / 2 + s], s, 2 * h, 3 * h, regel),
  ]).filter((p, i, a) => i < a.length - 1 || Math.hypot(p[0] - a[0]![0], p[1] - a[0]![1]) > 1e-9);
}

/**
 * VV2: de ellips (L × B rond 0), tegen de klok in, vanaf hoek 0, met gelijke stappen van de parameter; het aantal zijden
 * volgt de boogregel met de grootste halve as (met 64 stukken: een punt op elke 45°, de sneden van de stersnede).
 */
export function ellips(L: number, B: number, regel: Boogregel): Punt[] {
  const n = zijdenVan(2 * Math.PI, Math.max(L, B) / 2, regel);
  return Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    return [(L / 2) * Math.cos(t), (B / 2) * Math.sin(t)] as Punt;
  });
}

/** IZ4, V146: een veelhoek met afgeronde hoeken (straal r; een hoek met te korte zijden krijgt een kleinere boog). */
export function afgerondeVeelhoek(p: Punt[], r: number, regel: Boogregel): Punt[] {
  if (r <= 0 || p.length < 3) return p;
  const uit: Punt[] = [];
  p.forEach((q, i) => {
    const a = p[(i + p.length - 1) % p.length]!;
    const c = p[(i + 1) % p.length]!;
    const la = Math.hypot(a[0] - q[0], a[1] - q[1]);
    const lc = Math.hypot(c[0] - q[0], c[1] - q[1]);
    const e1: Punt = [(a[0] - q[0]) / la, (a[1] - q[1]) / la];
    const e2: Punt = [(c[0] - q[0]) / lc, (c[1] - q[1]) / lc];
    const hoek = Math.acos(Math.max(-1, Math.min(1, e1[0] * e2[0] + e1[1] * e2[1])));
    if (hoek > Math.PI - 1e-6 || hoek < 1e-6) return void uit.push(q);
    const t = Math.min(r / Math.tan(hoek / 2), la / 2, lc / 2);
    const s = t * Math.tan(hoek / 2);
    const bis = [e1[0] + e2[0], e1[1] + e2[1]];
    const lb = Math.hypot(bis[0]!, bis[1]!);
    const m: Punt = [q[0] + (bis[0]! / lb) * (s / Math.sin(hoek / 2)), q[1] + (bis[1]! / lb) * (s / Math.sin(hoek / 2))];
    const t1: Punt = [q[0] + e1[0] * t, q[1] + e1[1] * t];
    const t2: Punt = [q[0] + e2[0] * t, q[1] + e2[1] * t];
    const a0 = Math.atan2(t1[1] - m[1], t1[0] - m[0]);
    let a1 = Math.atan2(t2[1] - m[1], t2[0] - m[0]);
    while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI;
    while (a1 - a0 < -Math.PI) a1 += 2 * Math.PI;
    uit.push(...boogVan(m, s, a0, a1, regel));
  });
  return ontdubbel(uit);
}

/** VV1: een vorm uitgewerkt rond haar midden, nog niet gedraaid: de omvattende maat langs x (L) en y (B) en de hoek. */
export interface VormLokaal {
  /** De lange as langs x: een staande vorm (b > l, geen veelhoek) wordt liggend gemaakt en een kwart teruggedraaid. */
  L: number;
  B: number;
  /** De draaiing in radialen (draai + een kwart voor een staande vorm). */
  hoek: number;
  /** De omtrek rond (0, 0), tegen de klok in, vóór de draaiing. */
  punten: Punt[];
}

/**
 * VV1, VV2, V364: de omtrek van een vorm rond haar midden, vóór de draaiing (`hoek`). Rechthoek: 4 hoeken vanaf links
 * onder; afgeronde rechthoek: vanaf het midden van de onderrand; cirkel en ovaal: vanaf hoek 0; alle tegen de klok in.
 * Een veelhoek: haar punten (met afgeronde hoeken als zij een straal heeft); een vorm uit het SVG-pad zonder straal houdt
 * de punten van de parser (VV7). Dezelfde weg voor de uitsnede van de inzet (64 stukken) en een vrije vorm (VV2).
 */
export function vormLokaal(v: Pick<Vorm, "vorm" | "l" | "b" | "straal" | "punten" | "draai">, regel: Boogregel): VormLokaal {
  const staand = v.vorm !== "veelhoek" && v.b > v.l;
  const L = staand ? v.b : v.l;
  const B = staand ? v.l : v.b;
  const hoek = ((v.draai ?? 0) * Math.PI) / 180 + (staand ? Math.PI / 2 : 0);
  const punten =
    v.vorm === "veelhoek"
      ? afgerondeVeelhoek((v.punten ?? []).map(([x, y]) => [x, y] as Punt), straalVan(v), regel)
      : v.vorm === "rechthoek"
        ? afgerondeRechthoek(L, B, 0, regel)
        : v.vorm === "afgerond"
          ? afgerondeRechthoek(L, B, straalVan(v), regel)
          : ellips(L, B, regel);
  return { L, B, hoek, punten };
}

/** VV1: de omtrek van een vorm ten opzichte van haar midden, gedraaid (`draai`), tegen de klok in. */
export function omtrekLokaal(v: Pick<Vorm, "vorm" | "l" | "b" | "straal" | "punten" | "draai">, regel: Boogregel): Punt[] {
  const { hoek, punten } = vormLokaal(v, regel);
  return hoek === 0 ? punten : punten.map((p) => draaiP(p, hoek));
}

/**
 * VV1, VV2: de omtrek van een vorm in de coördinaten van haar plaats (de plaat, het plateau of het dek, V380): rond het
 * midden (x, y), gedraaid, tegen de klok in. `regel`: BOOG_VV2 voor een vrije vorm; de inzet houdt 64 stukken (V364).
 */
export function omtrekVan(v: Vorm, regel: Boogregel): Punt[] {
  const { hoek, punten } = vormLokaal(v, regel);
  return punten.map((p) => {
    const q = draaiP(p, hoek);
    return [q[0] + v.x, q[1] + v.y] as Punt;
  });
}

/**
 * V367, SPI2, VV3: de omtrek `d` naar buiten verschoven (d < 0: naar binnen). Elke rand schuift evenwijdig over |d|; elk
 * hoekpunt wordt het snijpunt van zijn twee verschoven randen (op de bissectrice). Werkt ook voor een niet-bolle vorm
 * (een hoek groter dan 180°). De volgorde en het aantal punten blijven; een punt dat dubbel staat of op een rechte lijn
 * ligt, schuift loodrecht op zijn rand. Een verschuiving naar binnen die groter is dan de vorm toelaat, is de zaak van de
 * aanroeper (de controle van de regel).
 */
export function verschuifOmtrek(punten: Punt[], d: number): Punt[] {
  const n = punten.length;
  if (n < 3 || d === 0) return punten.map(([x, y]) => [x, y] as Punt);
  const opp = punten.reduce((s, a, i) => s + a[0] * punten[(i + 1) % n]![1] - punten[(i + 1) % n]![0] * a[1], 0);
  // naar buiten: rechts van de rand bij tegen de klok in, links bij met de klok mee
  const z = opp >= 0 ? 1 : -1;
  const ver = (a: Punt, b: Punt) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-9;
  /** De normaal naar buiten van de rand van `a` naar `b`. */
  const normaal = (a: Punt, b: Punt): Punt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(z * (b[1] - a[1])) / l, (-z * (b[0] - a[0])) / l];
  };
  return punten.map((q, i) => {
    // het vorige en het volgende punt dat niet samenvalt met q
    let k = 1;
    while (k < n && !ver(punten[(i - k + n) % n]!, q)) k++;
    let m = 1;
    while (m < n && !ver(q, punten[(i + m) % n]!)) m++;
    const a = punten[(i - k + n) % n]!;
    const c = punten[(i + m) % n]!;
    const n1 = normaal(a, q);
    const n2 = normaal(q, c);
    const cos = n1[0] * n2[0] + n1[1] * n2[1];
    // VV3 (H19.4): het snijpunt van de twee verschoven randen ligt op de bissectrice, op d ÷ cos(halve hoek)
    if (cos < -1 + 1e-9) return [q[0] + d * n1[0], q[1] + d * n1[1]] as Punt;
    const f = d / (1 + cos);
    return [q[0] + f * (n1[0] + n2[0]), q[1] + f * (n1[1] + n2[1])] as Punt;
  });
}
