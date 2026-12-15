// H29 (bouwplan 0.8.7, stap E): de uitsnedes van de gevouwen inzet. De vormen (IZ4, K6), open of met lippen (IZ6, K10),
// de vingeruitsparing (IZ8), het voorwerp (IZ5, MD20) en de stukken van het plateau rond de gaten (3D). Alle maten in mm,
// in de coördinaten van het plateau: vanaf de rillijnen linksvoor (V148), x naar rechts, y naar achter. Geen DOM.
// SV1–SV10 (hotfix 0.9.1, H29.9): een SVG-pad inlezen als uitsnede; de parser staat in `kern/svgpad.ts`, een ingelezen
// vorm is een gewone veelhoek met `naam` en `bron: "svg"` (SV8). `Uitsnede.vorm` is een gesloten lijst die een waarde
// erbij kan krijgen; de veelhoek bewaart haar punten in mm (BL5).
import { knip, zonderDubbel } from "../polygoon";

export type Punt = [number, number];

/** IZ4, K6: de vormen van een uitsnede (en van een voorwerp, MD20). */
export type UitsnedeVorm = "rechthoek" | "afgerond" | "cirkel" | "ovaal" | "veelhoek";

/** MD20: een voorwerp uit de voorwerpenlijst (een kopie van de maten). */
export interface Voorwerp {
  id: string;
  naam: string;
  vorm: UitsnedeVorm;
  l: number;
  b: number;
  h: number;
}

/**
 * MD19: een uitsnede. `x` en `y` zijn het midden, gemeten vanaf de rillijnen linksvoor van het plateau (V148). `punten`
 * (veelhoek): ten opzichte van het midden, in mm. `draai`: graden, tegen de klok in. `speling` (IZ5): met een voorwerp
 * volgt de uitsnede het voorwerp (voorwerp + 2 × speling); zonder speling is zij vrijgegeven.
 */
export interface Uitsnede {
  vorm: UitsnedeVorm;
  x: number;
  y: number;
  l: number;
  b: number;
  straal?: number;
  punten?: [number, number][];
  draai?: number;
  soort: "open" | "lippen";
  vinger?: boolean;
  voorwerp?: Voorwerp;
  speling?: number;
  /** SV6, SV8: de naam van een ingelezen vorm (≤ 80 tekens). */
  naam?: string;
  /** SV8: waar de vorm vandaan komt: "svg" = ingelezen (de punten zijn de vorm; de SVG wordt niet bewaard, K12). */
  bron?: "svg";
}

/** IZ4–IZ6, IZ8: de standaardwaarden van een uitsnede. */
export const UITSNEDE = {
  /** V146: de afgeronde rechthoek, standaard straal 5. */
  straal: 5,
  /** IZ8: binnenstraal ten minste 1,5. */
  minStraal: 1.5,
  /** IZ8: de vingeruitsparing, een halve cirkel van Ø 15. */
  vinger: 15,
  /** IZ5: speling rond het voorwerp, per zijde. */
  spelingVoorwerp: 1,
  /** IZ6: een lip is ten hoogste de hoogte van het plateau − 2. */
  lipVrij: 2,
  /** Een boog wordt een veelhoek met zoveel stukken per volle cirkel. */
  stukken: 64,
} as const;

/**
 * HS14, V146: de straal waarmee de kern een uitsnede tekent. Een afgeronde rechthoek zonder eigen straal: 5; een veelhoek
 * zonder eigen straal: 0; een rechthoek en een ellips hebben geen straal (0). De uitsnede-editor toont deze waarde.
 */
export function straalVan(u: Pick<Uitsnede, "vorm" | "straal">): number {
  if (u.vorm === "afgerond") return u.straal ?? UITSNEDE.straal;
  if (u.vorm === "veelhoek") return u.straal ?? 0;
  return 0;
}

/** IZ6: een lip, plat in het plateau: de vouwlijn (de rillijn) en de vorm; `lengte` van de vouw tot de punt. */
export interface Lip {
  vouw: [Punt, Punt];
  vlak: Punt[];
  /** van de rillijn tot de punt (IZ6: "2 lippen van 122 × 21": lengte 21) */
  lengte: number;
  /** langs de rillijn, de omvattende maat (122) */
  breedte: number;
}

/** IZ4–IZ6, IZ8: een uitsnede uitgewerkt in het plateau. */
export interface UitsnedeGeometrie {
  /** De rand van de uitsnede met de vingeruitsparing: het gat in het plateau als de lippen omlaag zijn (3D). */
  omtrek: Punt[];
  /** Sneden (vol). Een gesloten snede herhaalt het eerste punt aan het eind. */
  snij: Punt[][];
  /** Rillijnen (gestreept) van de lippen. */
  ril: Punt[][];
  /** Wat eruit gaat (het uitgesneden stuk): open: de hele uitsnede; met lippen: de vingeruitsparing en het open midden. */
  gaten: Punt[][];
  lippen: Lip[];
  /** IZ6: de langste lip (de hoogte van het plateau − 2). */
  lipMax: number;
  /** V145: het open midden van een stersnede (Ø), als de lippen zijn ingekort. */
  midden?: number;
}

const draaiP = ([x, y]: Punt, a: number): Punt => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/** Een boog rond `c` met straal `r` van hoek `a0` tot `a1` (radialen, met de richting van a1 − a0), de eindpunten erbij. */
function boog(c: Punt, r: number, a0: number, a1: number): Punt[] {
  const n = Math.max(1, Math.ceil((Math.abs(a1 - a0) / (2 * Math.PI)) * UITSNEDE.stukken - 1e-9));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)] as Punt;
  });
}

/** Opeenvolgende punten die samenvallen weg (de lijst blijft open). */
function ontdubbel(p: Punt[]): Punt[] {
  return p.filter((q, i) => i === 0 || Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]) > 1e-9);
}

/** IZ5: de maat van de uitsnede: met een voorwerp en een speling volgt zij het voorwerp; anders haar eigen maat. */
export function uitsnedeMaat(u: Pick<Uitsnede, "l" | "b" | "voorwerp" | "speling">): { l: number; b: number } {
  if (u.voorwerp && u.speling !== undefined) return { l: u.voorwerp.l + 2 * u.speling, b: u.voorwerp.b + 2 * u.speling };
  return { l: u.l, b: u.b };
}

/** IZ5, MD20: een uitsnede voor een voorwerp: de vorm en de maat van het voorwerp + 2 × de speling (standaard 1,0). */
export function uitsnedeVanVoorwerp(v: Voorwerp, plaats: { x: number; y: number }, soort: Uitsnede["soort"], speling: number = UITSNEDE.spelingVoorwerp): Uitsnede {
  const voorwerp = { ...v };
  const l = v.l + 2 * speling;
  const b = v.b + 2 * speling;
  // een veelhoekig voorwerp zonder punten: de omvattende rechthoek als veelhoek
  const punten: [number, number][] | undefined = v.vorm === "veelhoek" ? [[-l / 2, -b / 2], [l / 2, -b / 2], [l / 2, b / 2], [-l / 2, b / 2]] : undefined;
  return { vorm: v.vorm, x: plaats.x, y: plaats.y, l, b, soort, voorwerp, speling, ...(punten ? { punten } : {}) };
}

/** IZ5: de uitsnede vrijgeven: zij houdt haar maat en volgt het voorwerp niet meer. */
export function geefVrij(u: Uitsnede): Uitsnede {
  const { speling: _s, ...rest } = u;
  return { ...rest, ...uitsnedeMaat(u) };
}

/** V146: de afgeronde rechthoek (L × B rond 0), tegen de klok in, vanaf het midden van de onderrand. */
function afgerondeRechthoek(L: number, B: number, r: number): Punt[] {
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
    ...boog([L / 2 - s, -B / 2 + s], s, -h, 0),
    ...boog([L / 2 - s, B / 2 - s], s, 0, h),
    ...boog([-L / 2 + s, B / 2 - s], s, h, 2 * h),
    ...boog([-L / 2 + s, -B / 2 + s], s, 2 * h, 3 * h),
  ]).filter((p, i, a) => i < a.length - 1 || Math.hypot(p[0] - a[0]![0], p[1] - a[0]![1]) > 1e-9);
}

/** De ellips (L × B rond 0), tegen de klok in, vanaf hoek 0 (een punt op elke 45°: de sneden van de stersnede). */
function ellips(L: number, B: number): Punt[] {
  return Array.from({ length: UITSNEDE.stukken }, (_, i) => {
    const t = (2 * Math.PI * i) / UITSNEDE.stukken;
    return [(L / 2) * Math.cos(t), (B / 2) * Math.sin(t)] as Punt;
  });
}

/** IZ4, V146: een veelhoek met afgeronde hoeken (straal r; een hoek met te korte zijden krijgt een kleinere boog). */
function afgerondeVeelhoek(p: Punt[], r: number): Punt[] {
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
    uit.push(...boog(m, s, a0, a1));
  });
  return ontdubbel(uit);
}

/** De snijpunten van het lijnstuk p → q met de cirkel (c, r): de parameter t in [0, 1]. */
function snijCirkel(p: Punt, q: Punt, c: Punt, r: number): number[] {
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const fx = p[0] - c[0];
  const fy = p[1] - c[1];
  const a = dx * dx + dy * dy;
  const b = 2 * (fx * dx + fy * dy);
  const k = fx * fx + fy * fy - r * r;
  const D = b * b - 4 * a * k;
  if (D < 0 || a < 1e-12) return [];
  const w = Math.sqrt(D);
  return [(-b - w) / (2 * a), (-b + w) / (2 * a)].filter((t) => t >= -1e-9 && t <= 1 + 1e-9);
}

/**
 * IZ8: de vingeruitsparing: een cirkel van Ø 15 met het midden op de rand van een convexe vorm `s` (tegen de klok in).
 * Geeft de vereniging (`rand`), de boog buiten `s` (een snede), het stuk van `s` binnen de cirkel (`binnen`, van het
 * eerste snijpunt naar het tweede), de rest van `s` als open lijn (`buiten`) en het gat (de halve cirkel buiten `s`).
 */
function metVinger(s: Punt[], c: Punt): { rand: Punt[]; boog: Punt[]; binnen: Punt[]; buiten: Punt[]; gat: Punt[] } {
  const r = UITSNEDE.vinger / 2;
  const n = s.length;
  const k0 = s.findIndex((p) => Math.hypot(p[0] - c[0], p[1] - c[1]) > r + 1e-9);
  if (k0 < 0) throw new Error("IZ8: de uitsnede is kleiner dan de vingeruitsparing");
  const snij: { i: number; p: Punt }[] = [];
  for (let k = 0; k < n && snij.length < 2; k++) {
    const i = (k0 + k) % n;
    const p = s[i]!;
    const q = s[(i + 1) % n]!;
    for (const t of snijCirkel(p, q, c, r).sort((x, y) => x - y)) {
      const pt: Punt = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      if (snij.length < 2 && !(snij.length === 1 && Math.hypot(pt[0] - snij[0]!.p[0], pt[1] - snij[0]!.p[1]) < 1e-9)) snij.push({ i, p: pt });
    }
  }
  if (snij.length < 2) throw new Error("IZ8: de vingeruitsparing raakt de rand van de uitsnede niet");
  const [P1, P2] = [snij[0]!.p, snij[1]!.p];
  const inI = snij[0]!.i;
  const uitI = snij[1]!.i;
  // de hoekpunten na rand `van` tot en met het begin van rand `tot` (rond: alle n als beide randen dezelfde zijn)
  const tussen = (van: number, tot: number, rond: boolean): Punt[] => {
    const aantal = (tot - van + n) % n || (rond ? n : 0);
    return Array.from({ length: aantal }, (_, k) => s[(van + 1 + k) % n]!);
  };
  // binnen: P1, de hoekpunten tussen de twee snijpunten, P2
  const binnen = ontdubbel([P1, ...tussen(inI, uitI, false), P2]);
  // buiten: P2, de rest van de rand, P1
  const buiten = ontdubbel([P2, ...tussen(uitI, inI, true), P1]);
  // de boog buiten s: tegen de klok in rond c van P1 naar P2
  const a1 = Math.atan2(P1[1] - c[1], P1[0] - c[0]);
  let a2 = Math.atan2(P2[1] - c[1], P2[0] - c[0]);
  while (a2 <= a1) a2 += 2 * Math.PI;
  const b = boog(c, r, a1, a2);
  b[0] = P1;
  b[b.length - 1] = P2;
  const rand = ontdubbel([...buiten.slice(0, -1), ...b.slice(0, -1)]);
  return { rand, boog: b, binnen, buiten, gat: ontdubbel([...b, ...[...binnen].reverse().slice(1, -1)]) };
}

/** Sluit een lijn: het eerste punt aan het eind. */
const dicht = (p: Punt[]): Punt[] => [...p, p[0]!];

/**
 * IZ4–IZ6, IZ8, K6, K10, V145, V146: een uitsnede uitgewerkt. `hoogte` = de hoogte van het plateau (IZ6: een lip is ten
 * hoogste de hoogte − 2). De vorm wordt gemaakt met de lange as langs x (de lippen langs de lange zijden, de vinger aan
 * een korte rand) en daarna gedraaid en verplaatst.
 */
export function uitsnedeGeometrie(u: Uitsnede, hoogte: number): UitsnedeGeometrie {
  const { l, b } = uitsnedeMaat(u);
  const lipMax = hoogte - UITSNEDE.lipVrij;
  // de lange as langs x: een staande vorm (b > l) wordt liggend gemaakt en een kwart teruggedraaid
  const staand = u.vorm !== "veelhoek" && b > l;
  const L = staand ? b : l;
  const B = staand ? l : b;
  const hoek = ((u.draai ?? 0) * Math.PI) / 180 + (staand ? Math.PI / 2 : 0);
  const naar = (p: Punt): Punt => {
    const q = draaiP(p, hoek);
    return [q[0] + u.x, q[1] + u.y];
  };
  const naarLijst = (p: Punt[]) => p.map(naar);
  const uit = (g: Omit<UitsnedeGeometrie, "lipMax">): UitsnedeGeometrie => ({
    omtrek: naarLijst(g.omtrek),
    snij: g.snij.map(naarLijst),
    ril: g.ril.map(naarLijst),
    gaten: g.gaten.map(naarLijst),
    lippen: g.lippen.map((x) => ({ ...x, vouw: [naar(x.vouw[0]), naar(x.vouw[1])], vlak: naarLijst(x.vlak) })),
    lipMax,
    ...(g.midden !== undefined ? { midden: g.midden } : {}),
  });

  // K10: een veelhoek is alleen open; de punten zijn ten opzichte van het midden
  if (u.vorm === "veelhoek") {
    const p = afgerondeVeelhoek((u.punten ?? []).map(([x, y]) => [x, y] as Punt), straalVan(u));
    // IZ8 (voorlopig, V159): de veelhoek krijgt geen vingeruitsparing (zij heeft geen vaste korte rand)
    return uit({ omtrek: p, snij: [dicht(p)], ril: [], gaten: [p], lippen: [] });
  }
  const s = u.vorm === "rechthoek" ? afgerondeRechthoek(L, B, 0) : u.vorm === "afgerond" ? afgerondeRechthoek(L, B, straalVan(u)) : ellips(L, B);
  const v = u.vinger ? metVinger(s, [L / 2, 0]) : undefined;
  const omtrek = v ? v.rand : s;

  if (u.soort === "open") return uit({ omtrek, snij: [dicht(omtrek)], ril: [], gaten: [omtrek], lippen: [] });

  const snij: Punt[][] = [];
  const gaten: Punt[][] = [];
  const ril: Punt[][] = [];
  const lippen: Lip[] = [];
  if (v) {
    // IZ8: met lippen gaat alleen de halve cirkel eruit; de boog en het stuk rand binnen de cirkel zijn sneden
    snij.push(v.boog);
    gaten.push(v.gat);
  }
  if (u.vorm === "rechthoek" || u.vorm === "afgerond") {
    // K10, IZ6: H-snede: twee lippen langs de lange zijden; rillijnen langs de rechte lange zijden
    const r = u.vorm === "afgerond" ? Math.min(straalVan(u), L / 2, B / 2) : 0;
    const lip = Math.min(B / 2, lipMax);
    const onder: [Punt, Punt] = [[-L / 2 + r, -B / 2], [L / 2 - r, -B / 2]];
    const boven: [Punt, Punt] = [[L / 2 - r, B / 2], [-L / 2 + r, B / 2]];
    ril.push([...onder], [...boven]);
    // de sneden: de rand zonder de twee rillijnen (de korte kanten met hun bogen)
    const n = s.length;
    const opRil = (p: Punt, q: Punt) => Math.abs(p[1] - q[1]) < 1e-9 && Math.abs(Math.abs(p[1]) - B / 2) < 1e-9 && Math.abs(p[0] - q[0]) > 1e-9;
    const start = s.findIndex((p, i) => opRil(p, s[(i + 1) % n]!));
    const runs: Punt[][] = [];
    let huidig: Punt[] = [];
    for (let k = 1; k <= n; k++) {
      const i = (start + k) % n;
      const p = s[i]!;
      const q = s[(i + 1) % n]!;
      if (opRil(p, q)) {
        if (huidig.length) runs.push([...huidig, p]);
        huidig = [];
      } else huidig.push(p);
    }
    if (huidig.length) runs.push(huidig);
    snij.push(...runs.filter((x) => x.length > 1));
    if (lip >= B / 2 - 1e-9) snij.push([[-L / 2, 0], [L / 2, 0]]);
    else {
      // V145: de lip wordt ingekort; het midden gaat eruit
      const h = B / 2 - lip;
      const midden = knip(knip(s, [0, -h], [1, -h], 1), [0, h], [1, h], -1) as Punt[];
      gaten.push(midden);
      snij.push(dicht(midden));
    }
    const vlakOnder = knip(knip(s, [0, 0], [1, 0], -1), [0, -B / 2 + lip], [1, -B / 2 + lip], -1) as Punt[];
    const vlakBoven = knip(knip(s, [0, 0], [1, 0], 1), [0, B / 2 - lip], [1, B / 2 - lip], 1) as Punt[];
    lippen.push({ vouw: onder, vlak: vlakOnder, lengte: lip, breedte: L }, { vouw: boven, vlak: vlakBoven, lengte: lip, breedte: L });
    return uit({ omtrek, snij, ril, gaten, lippen });
  }

  // K10, IZ6: cirkel en ovaal: stersnede, acht sneden van het midden naar de rand (om de 45°); een rillijn langs de rand
  const a = L / 2;
  const bb = B / 2;
  const lip = Math.min(a, lipMax);
  const ai = Math.max(0, a - lip);
  const bi = Math.max(0, bb - lip);
  const binnen = (t: number): Punt => [ai * Math.cos(t), bi * Math.sin(t)];
  const stap = UITSNEDE.stukken / 8;
  for (let k = 0; k < 8; k++) {
    const t = (k * Math.PI) / 4;
    snij.push([binnen(t), s[k * stap]!]);
    const rand = Array.from({ length: stap + 1 }, (_, j) => s[(k * stap + j) % s.length]!);
    const t2 = ((k + 1) * Math.PI) / 4;
    const binnenRand = ai > 1e-9 ? boogEllips(ai, bi, t2, t) : [[0, 0] as Punt];
    const vlak = ontdubbel([...rand, ...binnenRand]);
    // de vouw: evenwijdig aan de koorde, op de raaklijn aan de boog (zo staat de gevouwen lip buiten het voorwerp)
    const [P, Q] = [rand[0]!, rand[rand.length - 1]!];
    const lk = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    let no: Punt = [(Q[1] - P[1]) / lk, -(Q[0] - P[0]) / lk];
    if (no[0] * (P[0] + Q[0]) + no[1] * (P[1] + Q[1]) < 0) no = [-no[0], -no[1]];
    const pijl = Math.max(0, ...rand.map((p) => (p[0] - P[0]) * no[0] + (p[1] - P[1]) * no[1]));
    const vouw: [Punt, Punt] = [
      [P[0] + no[0] * pijl, P[1] + no[1] * pijl],
      [Q[0] + no[0] * pijl, Q[1] + no[1] * pijl],
    ];
    const tm = (t + t2) / 2;
    const lengte = Math.hypot((a - ai) * Math.cos(tm), (bb - bi) * Math.sin(tm)) || lip;
    lippen.push({ vouw, vlak, lengte: u.vorm === "cirkel" ? lip : lengte, breedte: lk });
  }
  // V145: is de lip ingekort, dan is het midden open
  let midden: number | undefined;
  if (ai > 1e-9) {
    midden = 2 * ai;
    if (bi > 1e-9) {
      const m = ellips(2 * ai, 2 * bi);
      gaten.push(m);
      snij.push(dicht(m));
    } else snij.push([[-ai, 0], [ai, 0]]);
  }
  // de rillijn langs de rand; met een vingeruitsparing alleen buiten de cirkel van de vinger (daar is de rand een snede)
  if (v) {
    ril.push(v.buiten);
    snij.push(v.binnen);
  } else ril.push(dicht(s));
  return uit({ omtrek, snij, ril, gaten, lippen, ...(midden !== undefined ? { midden } : {}) });
}

/** Een stuk ellips (halve assen a, b) van parameter t0 tot t1. */
function boogEllips(a: number, b: number, t0: number, t1: number): Punt[] {
  const n = Math.max(1, Math.round((Math.abs(t1 - t0) / (2 * Math.PI)) * UITSNEDE.stukken));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = t0 + ((t1 - t0) * i) / n;
    return [a * Math.cos(t), b * Math.sin(t)] as Punt;
  });
}

/** De oppervlakte (met teken: tegen de klok in positief). */
export function oppervlakte(p: Punt[]): number {
  return p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * a[1], 0) / 2;
}

/**
 * 3D (IZ1, IZ9): de stukken van een plaat met gaten. `buiten` is de rand (een gesloten veelhoek), `gaten` liggen erbinnen
 * en raken elkaar niet. De plaat wordt in verticale stroken gesneden (bij elk hoekpunt) en de stroken met dezelfde
 * boven- en onderrand worden weer één stuk. Elk stuk is een eenvoudige veelhoek (tegen de klok in).
 */
export function stukken(buiten: Punt[], gaten: Punt[][]): Punt[][] {
  const veelhoeken = [buiten, ...gaten];
  const randen = veelhoeken.flatMap((p) => p.map((a, i) => [a, p[(i + 1) % p.length]!] as [Punt, Punt]));
  const xs = [...new Set(veelhoeken.flat().map((p) => Math.round(p[0] * 1e7) / 1e7))].sort((a, b) => a - b);
  type Open = { onder: Punt[]; boven: Punt[]; eind: [number, number] };
  let open: Open[] = [];
  const klaar: Open[] = [];
  const yOp = ([p, q]: [Punt, Punt], x: number) => p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]);
  for (let k = 0; k + 1 < xs.length; k++) {
    const xa = xs[k]!;
    const xb = xs[k + 1]!;
    if (xb - xa < 1e-7) continue;
    const xm = (xa + xb) / 2;
    const door = randen.filter(([p, q]) => Math.min(p[0], q[0]) <= xa + 1e-7 && Math.max(p[0], q[0]) >= xb - 1e-7 && Math.abs(q[0] - p[0]) > 1e-9).sort((r, s) => yOp(r, xm) - yOp(s, xm));
    const nieuw: Open[] = [];
    for (let i = 0; i + 1 < door.length; i += 2) {
      const lo = door[i]!;
      const hi = door[i + 1]!;
      const begin: [number, number] = [yOp(lo, xa), yOp(hi, xa)];
      const eind: [number, number] = [yOp(lo, xb), yOp(hi, xb)];
      const vorig = open.findIndex((o) => Math.abs(o.eind[0] - begin[0]) < 1e-6 && Math.abs(o.eind[1] - begin[1]) < 1e-6);
      if (vorig >= 0) {
        const o = open.splice(vorig, 1)[0]!;
        o.onder.push([xb, eind[0]]);
        o.boven.push([xb, eind[1]]);
        o.eind = eind;
        nieuw.push(o);
      } else
        nieuw.push({
          onder: [
            [xa, begin[0]],
            [xb, eind[0]],
          ],
          boven: [
            [xa, begin[1]],
            [xb, eind[1]],
          ],
          eind,
        });
    }
    klaar.push(...open);
    open = nieuw;
  }
  klaar.push(...open);
  const veel = klaar
    .map((o) => zonderDubbel([...o.onder, ...[...o.boven].reverse()]) as Punt[])
    .filter((p) => p.length >= 3 && Math.abs(oppervlakte(p)) > 1e-6)
    .map((p) => (oppervlakte(p) < 0 ? [...p].reverse() : p));
  // OP7: twee stukken die aan elkaar grenzen, delen hun rand in dezelfde punten (een T-aansluiting krijgt een punt),
  // zodat 3D en de beelden de naad herkennen en niet tekenen (kern/stuk.ts)
  const alle = veel.flat();
  return veel.map((p) =>
    p.flatMap((a, i) => {
      const b = p[(i + 1) % p.length]!;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const op = alle
        .filter((q) => afstandPuntLijn(q, a, b) < 1e-6)
        .map((q) => ({ q, t: ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (l * l) }))
        .filter((x) => x.t > 1e-6 && x.t < 1 - 1e-6)
        .sort((x, y) => x.t - y.t)
        .map((x) => x.q)
        .filter((q, k, rij) => k === 0 || Math.hypot(q[0] - rij[k - 1]![0], q[1] - rij[k - 1]![1]) > 1e-6);
      return [a, ...op];
    }),
  );
}

/** 3D: de stukken van het plateau (L × B, vanaf de hoek linksvoor) rond de gaten. */
export function plateauStukken(L: number, B: number, gaten: Punt[][]): Punt[][] {
  return stukken(
    [
      [0, 0],
      [L, 0],
      [L, B],
      [0, B],
    ],
    gaten,
  );
}

/** De kleinste afstand van een punt tot een lijnstuk. */
function afstandPuntLijn(p: Punt, a: Punt, b: Punt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

const kruisP = (a: Punt, b: Punt, c: Punt) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const snijden = (a: Punt, b: Punt, c: Punt, d: Punt) => {
  const d1 = kruisP(c, d, a);
  const d2 = kruisP(c, d, b);
  const d3 = kruisP(a, b, c);
  const d4 = kruisP(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
};

/** Ligt p binnen de gesloten veelhoek? (pariteit) */
export function binnenVeelhoek(p: Punt, v: Punt[]): boolean {
  let binnen = false;
  for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
    const a = v[i]!;
    const b = v[j]!;
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) binnen = !binnen;
  }
  return binnen;
}

/** IZ8, IZ15: de afstand tussen twee gesloten veelhoeken; 0 als zij overlappen of elkaar raken. */
export function afstandVeelhoeken(a: Punt[], b: Punt[]): number {
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < b.length; j++) if (snijden(a[i]!, a[(i + 1) % a.length]!, b[j]!, b[(j + 1) % b.length]!)) return 0;
  if (binnenVeelhoek(a[0]!, b) || binnenVeelhoek(b[0]!, a)) return 0;
  let min = Infinity;
  for (const p of a) for (let j = 0; j < b.length; j++) min = Math.min(min, afstandPuntLijn(p, b[j]!, b[(j + 1) % b.length]!));
  for (const p of b) for (let i = 0; i < a.length; i++) min = Math.min(min, afstandPuntLijn(p, a[i]!, a[(i + 1) % a.length]!));
  return min;
}

/**
 * SV7 (hotfix 0.9.1, V290): de plaatsen waar een veelhoek smaller is dan `min` (3): twee randen zonder gedeeld
 * hoekpunt, tegenover elkaar (de richtingen verschillen meer dan 120°), op minder dan `min` van elkaar, met het midden
 * van de kortste verbinding binnen de vorm. Een scherpe punt van twee rechte randen is niet smal (het mes snijdt haar).
 * Geeft per smal stuk één plaats (het midden), de dichtstbijzijnde eerst; plaatsen binnen `min` van elkaar tellen één keer.
 */
export function smallePlaatsen(p: readonly Punt[], min = 3): { plaats: Punt; breedte: number }[] {
  const n = p.length;
  if (n < 4) return [];
  const rand = (i: number): [Punt, Punt] => [p[i]!, p[(i + 1) % n]!];
  const richting = (i: number) => {
    const [a, b] = rand(i);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as const;
  };
  // vakken van `min` groot: alleen randen in naburige vakken kunnen dichter dan `min` liggen
  const vakken = new Map<string, number[]>();
  for (let i = 0; i < n; i++) {
    const [a, b] = rand(i);
    for (let x = Math.floor(Math.min(a[0], b[0]) / min); x <= Math.floor(Math.max(a[0], b[0]) / min); x++)
      for (let y = Math.floor(Math.min(a[1], b[1]) / min); y <= Math.floor(Math.max(a[1], b[1]) / min); y++) {
        const k = `${x},${y}`;
        (vakken.get(k) ?? vakken.set(k, []).get(k)!).push(i);
      }
  }
  const gezien = new Set<string>();
  const uit: { plaats: Punt; breedte: number }[] = [];
  for (const [k, lijst] of vakken) {
    const [vx, vy] = k.split(",").map(Number) as [number, number];
    const buren: number[] = [];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) buren.push(...(vakken.get(`${vx + dx},${vy + dy}`) ?? []));
    for (const i of lijst)
      for (const j of buren) {
        if (j <= i) continue;
        const sleutel = `${i},${j}`;
        if (gezien.has(sleutel)) continue;
        gezien.add(sleutel);
        // buren (een gedeeld hoekpunt) tellen niet
        if (j - i <= 1 || (i === 0 && j === n - 1)) continue;
        const [ri, rj] = [richting(i), richting(j)];
        if (ri[0] * rj[0] + ri[1] * rj[1] > Math.cos((120 * Math.PI) / 180)) continue;
        const [a, b] = rand(i);
        const [c, d] = rand(j);
        const kort = kortsteVerbinding(a, b, c, d);
        if (kort.afstand >= min - 1e-9 || kort.afstand < 1e-9) continue;
        const m: Punt = [(kort.p[0] + kort.q[0]) / 2, (kort.p[1] + kort.q[1]) / 2];
        if (!binnenVeelhoek(m, p as Punt[])) continue;
        uit.push({ plaats: m, breedte: kort.afstand });
      }
  }
  uit.sort((x, y) => x.breedte - y.breedte || x.plaats[0] - y.plaats[0] || x.plaats[1] - y.plaats[1]);
  return uit.filter((x, i) => uit.slice(0, i).every((y) => Math.hypot(x.plaats[0] - y.plaats[0], x.plaats[1] - y.plaats[1]) >= min));
}

/** De kortste verbinding tussen twee lijnstukken (die elkaar niet snijden); bij evenwijdige stukken het midden van hun overlap. */
function kortsteVerbinding(a: Punt, b: Punt, c: Punt, d: Punt): { p: Punt; q: Punt; afstand: number } {
  const lab = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const lcd = Math.hypot(d[0] - c[0], d[1] - c[1]);
  if (lab > 1e-9 && lcd > 1e-9) {
    const e: Punt = [(b[0] - a[0]) / lab, (b[1] - a[1]) / lab];
    const f: Punt = [(d[0] - c[0]) / lcd, (d[1] - c[1]) / lcd];
    if (Math.abs(e[0] * f[1] - e[1] * f[0]) < 1e-9) {
      // evenwijdig: de overlap langs e
      const s = (q: Punt) => (q[0] - a[0]) * e[0] + (q[1] - a[1]) * e[1];
      const van = Math.max(0, Math.min(s(c), s(d)));
      const tot = Math.min(lab, Math.max(s(c), s(d)));
      if (tot > van + 1e-9) {
        const t = (van + tot) / 2;
        const p: Punt = [a[0] + e[0] * t, a[1] + e[1] * t];
        const w = (p[0] - c[0]) * f[0] + (p[1] - c[1]) * f[1];
        const q: Punt = [c[0] + f[0] * w, c[1] + f[1] * w];
        return { p, q, afstand: Math.hypot(p[0] - q[0], p[1] - q[1]) };
      }
    }
  }
  const op = (x: Punt, s: Punt, e: Punt): Punt => {
    const dx = e[0] - s[0];
    const dy = e[1] - s[1];
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? Math.max(0, Math.min(1, ((x[0] - s[0]) * dx + (x[1] - s[1]) * dy) / l2)) : 0;
    return [s[0] + t * dx, s[1] + t * dy];
  };
  const kandidaten: [Punt, Punt][] = [
    [a, op(a, c, d)],
    [b, op(b, c, d)],
    [op(c, a, b), c],
    [op(d, a, b), d],
  ];
  let beste = kandidaten[0]!;
  let min = Infinity;
  for (const [p, q] of kandidaten) {
    const l = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (l < min) {
      min = l;
      beste = [p, q];
    }
  }
  return { p: beste[0], q: beste[1], afstand: min };
}

