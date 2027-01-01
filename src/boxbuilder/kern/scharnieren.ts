// H21 (plan 0.5, SZ1–SZ6): elk linnen scharnier als één lijst uit de kern. 3D (stroken), stuklijst (linnen) en
// handleiding (HL6) lezen dezelfde lijst. Geen DOM.
import { getal, vertaal, type Taal } from "../../i18n";
import type { Bekledingsvlak } from "./bekleding/vlakken";
import type { Blok3D, Scharnier, Vec3 } from "./ruimte";
import { omhulling } from "./ruimte";
import type { TemplateResultaat } from "./templates/type";

/** SZ6: een linnen scharnier tussen twee platen. */
export interface LinnenScharnier {
  /** Bijv. "S1-P2.binnen". */
  id: string;
  /** Blok-ids van de twee platen (in 3D en in de stuklijst dezelfde codes). */
  platen: [string, string];
  /** SZ2: buitenscharnier (vol) of binnenscharnier (gearceerd). */
  zijde: "buiten" | "binnen";
  /** Maat van de strook: breedte over de spleet × lengte langs de as. */
  breedte: number;
  lengte: number;
  /**
   * Een losse strook in de stuklijst (binnenscharnier G5, scharnier van de templates van 0.4). Een buitenscharnier
   * van een kast is een deel van het linnen in één stuk (H2.1) en staat niet apart in de stuklijst.
   */
  apart: boolean;
  /** CH4: de strook binnenlinnen waar dit scharnier deel van is (bijv. "S1", "E1"); één strook dekt twee spleten. */
  strook?: string;
  /** Bekledingsvlak waar de strook bij hoort en de bouwstap waarin hij gemaakt wordt (SZ3, HL6). */
  vlak: string;
  stap: string;
  /** Draaias in de gesloten stand; `draai` = het scharnier van de beweging (hoofdstuk 9) dat om deze as draait. */
  as: { punt: Vec3; richting: Vec3 };
  draai?: string;
  /** BV5, N22: buitenstrook die onder het sierpapier ligt (vóór de buitenbekleding gelijmd). */
  onderPapier?: boolean;
  /** BB8: de spleet tussen de platen (mm); de strook ligt met zijn midden op het midden van de spleet. */
  spleet?: number;
  /** BB15: de platen staan evenwijdig tegen elkaar (D4): een buiten- en een binnenstrook, 10 mm op elk vlak. */
  evenwijdig?: boolean;
  /** 27.35, FA36 (0.9.12): geen scharnier maar een vaste strook linnen in een hoek: zij draait niet; haar tekst noemt geen scharnier en geen platen. */
  vast?: true;
  /** SZ2: de strook in 3D als twee helften; elke helft volgt zijn plaat (`volgt`). */
  stroken: [Blok3D, Blok3D];
}

/** SZ2: dikte van een strook in 3D (linnen + lijm, een beetje meer zodat hij zichtbaar is). */
const DIKTE = 0.4;

/** H2.1: het linnen in één stuk (kast buiten) loopt 15 voorbij de spleet; dat blijft (omslag, BB8). */
const SCHARNIER_OMSLAG = 15;

/** BB8 (STOP 1, besluit gebruiker): een losse scharnierstrook ligt 10 mm op elke plaat: breedte = spleet + 2 × 10. */
export const STROOK_PER_KANT = 10;

function lengteAs(b: Blok3D, i: number): number {
  return b.max[i]! - b.min[i]!;
}

/** De dunste as van een plaat (de dikte). */
function dikteAs(b: Blok3D): 0 | 1 | 2 {
  const m = [0, 1, 2].map((i) => lengteAs(b, i));
  return m.indexOf(Math.min(...m)) as 0 | 1 | 2;
}

/** Afstand van het midden van een blok tot een lijn. */
function afstandTotAs(b: Blok3D, punt: Vec3, richting: Vec3): number {
  const m = [0, 1, 2].map((i) => (b.min[i]! + b.max[i]!) / 2 - punt[i]!);
  const proj = m[0]! * richting[0] + m[1]! * richting[1] + m[2]! * richting[2];
  return Math.hypot(m[0]! - proj * richting[0], m[1]! - proj * richting[1], m[2]! - proj * richting[2]);
}

/** As tussen twee platen zonder beweging: langs de gemeenschappelijke lange as, op de gedeelde rand. */
function geometrischeAs(a: Blok3D, b: Blok3D): { punt: Vec3; richting: Vec3 } {
  const overlap = [0, 1, 2].map((i) => Math.min(a.max[i]!, b.max[i]!) - Math.max(a.min[i]!, b.min[i]!));
  const k = overlap.indexOf(Math.max(...overlap)) as 0 | 1 | 2;
  const punt: Vec3 = [0, 0, 0];
  const eps = 0.05;
  for (let i = 0; i < 3; i++) {
    if (i === k) punt[i] = (Math.max(a.min[i]!, b.min[i]!) + Math.min(a.max[i]!, b.max[i]!)) / 2;
    else if (Math.abs(a.min[i]! - b.min[i]!) < eps) punt[i] = a.min[i]!;
    else if (Math.abs(a.max[i]! - b.max[i]!) < eps) punt[i] = a.max[i]!;
    else if (Math.abs(a.max[i]! - b.min[i]!) < eps) punt[i] = a.max[i]!;
    else if (Math.abs(b.max[i]! - a.min[i]!) < eps) punt[i] = b.max[i]!;
    else punt[i] = (Math.max(a.min[i]!, b.min[i]!) + Math.min(a.max[i]!, b.max[i]!)) / 2;
  }
  const richting: Vec3 = [0, 0, 0];
  richting[k] = 1;
  return { punt, richting };
}

/** Het scharnier van de beweging dat bij een paar platen hoort: het kind (dat zijn ouder heeft in het andere). */
function draaiVan(beweging: Scharnier[], a: string, b: string): Scharnier | undefined {
  // F9 (plan 0.6.1): een beweging die beide platen meeneemt (het L-deksel K3 + K4 van het kabinet) is niet hun scharnier
  const bij = beweging.filter((s) => s.blokken.includes(a) !== s.blokken.includes(b));
  if (bij.length === 1) return bij[0];
  if (bij.length === 2) {
    const [x, y] = bij as [Scharnier, Scharnier];
    if (x.ouder === y.id) return x;
    if (y.ouder === x.id) return y;
  }
  return undefined;
}

/**
 * SZ2: de helft van een strook op één plaat: op de buitenkant (buiten) of de binnenkant (binnen) van de plaat,
 * vanaf de rand bij de as, breedte/2 de plaat in, de lengte langs de as gecentreerd.
 */
function halveStrook(id: string, plaat: Blok3D, as: { punt: Vec3; richting: Vec3 }, breedte: number, lengte: number, zijde: "buiten" | "binnen", midden: Vec3, spleet?: number, opVast?: number, vel?: string): Blok3D {
  const d = dikteAs(plaat);
  const k = as.richting.map(Math.abs).indexOf(Math.max(...as.richting.map(Math.abs))) as 0 | 1 | 2;
  const u = ([0, 1, 2] as const).find((i) => i !== d && i !== k) ?? ((3 - d - k) as 0 | 1 | 2);
  const min: Vec3 = [...plaat.min] as Vec3;
  const max: Vec3 = [...plaat.max] as Vec3;
  // langs de as: gecentreerd, niet langer dan de plaat
  const mk = (plaat.min[k]! + plaat.max[k]!) / 2;
  const lk = Math.min(lengte, lengteAs(plaat, k));
  min[k] = mk - lk / 2;
  max[k] = mk + lk / 2;
  // over de plaat: vanaf de rand die het dichtst bij de as ligt
  // BB8: met een bekende spleet ligt (breedte − spleet)/2 op de plaat en spleet/2 over de rand (tot het midden van de
  // spleet): de twee helften sluiten op elkaar aan. Zonder spleet (CH4): breedte/2 de plaat in, zoals vóór 0.8.
  // BB12: een doorlopende strook heeft per plaat een vaste maat (10 op een buitenste plaat, de helft van een middelste)
  const op = opVast !== undefined ? Math.min(opVast, lengteAs(plaat, u)) : spleet === undefined ? Math.min(breedte / 2, lengteAs(plaat, u)) : Math.min((breedte - spleet) / 2, lengteAs(plaat, u));
  const over = spleet === undefined ? 0 : spleet / 2;
  if (Math.abs(plaat.min[u]! - as.punt[u]!) <= Math.abs(plaat.max[u]! - as.punt[u]!)) {
    min[u] = plaat.min[u]! - over;
    max[u] = plaat.min[u]! + op;
  } else {
    min[u] = plaat.max[u]! - op;
    max[u] = plaat.max[u]! + over;
  }
  // buitenkant = de kant van de plaat die het verst van het midden van de doos ligt
  const buitenIsMax = Math.abs(plaat.max[d]! - midden[d]!) >= Math.abs(plaat.min[d]! - midden[d]!);
  const opMax = zijde === "buiten" ? buitenIsMax : !buitenIsMax;
  if (opMax) {
    min[d] = plaat.max[d]!;
    max[d] = plaat.max[d]! + DIKTE;
  } else {
    min[d] = plaat.min[d]! - DIKTE;
    max[d] = plaat.min[d]!;
  }
  return { id, code: "scharnier", groep: zijde === "buiten" ? "scharnier-buiten" : "scharnier-binnen", materiaal: "papier", min, max, volgt: plaat.id, ...(vel ? { vel } : {}) };
}

interface Paar {
  a: string;
  b: string;
  zijde: "buiten" | "binnen";
  breedte: number;
  lengte: number;
  apart: boolean;
  vlak: string;
  stap: string;
  draai?: Scharnier;
  strook?: string;
  /** BB8: de spleet tussen de platen. */
  spleet?: number;
  /** BB12: de maat van de strook op plaat a en op plaat b (doorlopende strook). */
  op?: [number, number];
  /** BB12: het vel waar deze strook een deel van is. */
  vel?: string;
  /** BB15: de platen staan evenwijdig tegen elkaar (D4). */
  evenwijdig?: boolean;
  /** LO1, V596 (0.9.6): de binnenstrook van een romp van de ladetoren (platen haaks op elkaar, met de hoek binnen). */
  hoek?: true;
}

/**
 * 27.31, LO1, V596 (0.9.6, stap E; BB16): de binnenstrook van een romp van de ladetoren in de dichte stand: 10 mm op de
 * wand van de romp tegen het middendeel (a, op de kant van het middendeel) en 10 mm op de binnenkant van de zijwand van
 * het middendeel (b), vanaf zijn voorrand. Hij wordt gelegd met de romp open.
 */
function hoekHelften(id: string, A: Blok3D, B: Blok3D, lengte: number): [Blok3D, Blok3D] {
  const S = STROOK_PER_KANT;
  const teken = (A.min[0] + A.max[0]) / 2 > (B.min[0] + B.max[0]) / 2 ? 1 : -1;
  const binnen = teken > 0 ? B.max[0] : B.min[0];
  const m = (A.min[1] + A.max[1]) / 2;
  const blok = (volgt: string, x: [number, number], z: [number, number]): Blok3D => ({ id: `${id}:${volgt}`, code: "scharnier", groep: "scharnier-binnen", materiaal: "papier", min: [Math.min(...x), m - lengte / 2, z[0]], max: [Math.max(...x), m + lengte / 2, z[1]], volgt });
  return [blok(A.id, [binnen, binnen + teken * S], [A.min[2] - DIKTE, A.min[2]]), blok(B.id, [binnen, binnen + teken * DIKTE], [B.max[2] - S, B.max[2]])];
}

/**
 * O-097-11 (0.9.7, stap C2; V762): de speling tussen twee platen die tegen elkaar liggen, door de afronding op 0,5 (H1.1): de
 * bak staat in het midden en is ten hoogste 0,5 kleiner of groter dan zijn exacte maat, dus aan elke kant ten hoogste 0,25.
 */
const RAAK = 0.25 + 1e-6;

/** BB15: twee platen met dezelfde dunne as die met een groot vlak tegen elkaar liggen (op de afronding na: `RAAK`). */
function evenwijdig(a: Blok3D, b: Blok3D): boolean {
  const d = dikteAs(a);
  if (dikteAs(b) !== d) return false;
  const raak = Math.abs(a.max[d]! - b.min[d]!) <= RAAK || Math.abs(b.max[d]! - a.min[d]!) <= RAAK;
  const overlap = [0, 1, 2].filter((i) => i !== d).every((i) => Math.min(a.max[i]!, b.max[i]!) - Math.max(a.min[i]!, b.min[i]!) > 5);
  return raak && overlap;
}

/**
 * BB15: de twee helften van een strook tussen evenwijdige platen. a = de deksel (draait om de as op zijn buitenste
 * onderribbe), b = de wand van de bak. Buiten: helft op de buitenkant van a (10 hoog) en helft onder a en de bak
 * (van de buitenkant van a tot 10 voorbij b). Binnen: helft op de binnenkant van a en op de zijkant van b (elk 10).
 */
function evenwijdigeHelften(id: string, A: Blok3D, B: Blok3D, as: { punt: Vec3; richting: Vec3 }, zijde: "buiten" | "binnen", lengte: number): [Blok3D, Blok3D] {
  const d = dikteAs(A);
  const k = as.richting.map(Math.abs).indexOf(Math.max(...as.richting.map(Math.abs))) as 0 | 1 | 2;
  const u = ([0, 1, 2] as const).find((i) => i !== d && i !== k)!;
  // de kant van de as (onder) en de buitenkant van a (van b af)
  const laag = Math.abs(A.min[u]! - as.punt[u]!) <= Math.abs(A.max[u]! - as.punt[u]!) ? A.min[u]! : A.max[u]!;
  const op = laag === A.min[u]! ? 1 : -1;
  const n = (A.min[d]! + A.max[d]!) / 2 < (B.min[d]! + B.max[d]!) / 2 ? -1 : 1;
  const aBuiten = n < 0 ? A.min[d]! : A.max[d]!;
  const aBinnen = n < 0 ? A.max[d]! : A.min[d]!;
  // (V762: de kant van b tegen a; bij een afgeronde maat ligt hij niet precies op de binnenkant van a)
  const bKant = n < 0 ? B.min[d]! : B.max[d]!;
  const m = (A.min[k]! + A.max[k]!) / 2;
  const lk = Math.min(lengte, A.max[k]! - A.min[k]!);
  const blok = (bid: string, volgt: string, dd: [number, number], uu: [number, number]): Blok3D => {
    const min: Vec3 = [0, 0, 0];
    const max: Vec3 = [0, 0, 0];
    min[d] = Math.min(...dd);
    max[d] = Math.max(...dd);
    min[u] = Math.min(...uu);
    max[u] = Math.max(...uu);
    min[k] = m - lk / 2;
    max[k] = m + lk / 2;
    return { id: bid, code: "scharnier", groep: zijde === "buiten" ? "scharnier-buiten" : "scharnier-binnen", materiaal: "papier", min, max, volgt };
  };
  const S = STROOK_PER_KANT;
  if (zijde === "buiten") {
    return [
      blok(`${id}:${A.id}`, A.id, [aBuiten, aBuiten + n * DIKTE], [laag, laag + op * S]),
      blok(`${id}:${B.id}`, B.id, [aBuiten, aBinnen - n * S], [laag, laag - op * DIKTE]),
    ];
  }
  return [
    blok(`${id}:${A.id}`, A.id, [aBinnen, aBinnen - n * DIKTE], [laag, laag + op * S]),
    blok(`${id}:${B.id}`, B.id, [bKant, bKant + n * DIKTE], [laag, laag + op * S]),
  ];
}

function maak(p: Paar, blokPerId: Map<string, Blok3D>, midden: Vec3, beweging: Scharnier[]): LinnenScharnier | null {
  const A = blokPerId.get(p.a);
  const B = blokPerId.get(p.b);
  if (!A || !B) return null;
  const draai = p.draai ?? draaiVan(beweging, p.a, p.b);
  const as = draai ? { punt: [...draai.punt] as Vec3, richting: [...draai.as] as Vec3 } : geometrischeAs(A, B);
  const n = Math.hypot(...as.richting);
  as.richting = as.richting.map((x) => x / n) as Vec3;
  const id = `${p.a}-${p.b}.${p.zijde}`;
  return {
    id,
    platen: [p.a, p.b],
    zijde: p.zijde,
    breedte: p.breedte,
    lengte: p.lengte,
    apart: p.apart,
    ...(p.strook ? { strook: p.strook } : {}),
    vlak: p.vlak,
    stap: p.stap,
    as,
    ...(draai ? { draai: draai.id } : {}),
    ...(p.spleet !== undefined ? { spleet: p.spleet } : {}),
    ...(p.evenwijdig ? { evenwijdig: true } : {}),
    stroken: p.hoek ? hoekHelften(id, A, B, p.lengte) : p.evenwijdig ? evenwijdigeHelften(id, A, B, as, p.zijde, p.lengte) : [halveStrook(`${id}:${p.a}`, A, as, p.breedte, p.lengte, p.zijde, midden, p.spleet, p.op?.[0], p.vel), halveStrook(`${id}:${p.b}`, B, as, p.breedte, p.lengte, p.zijde, midden, p.spleet, p.op?.[1], p.vel)],
  };
}

/** Kast en platenrij (H2.1, G5): de rij en (chitsu B, C) de kolom van het linnen in één stuk. */
function kastParen(kast: Bekledingsvlak, blokken: Blok3D[]): Paar[] {
  const x = kast.extra!;
  const g = x.g ?? 3;
  const rijStuk = x.stukken?.[0];
  if (!rijStuk) return [];
  // de blokken van het vlak staan in de volgorde van de rij (kastVlakken, chitsu)
  const codes = kast.blokken.map((b) => b.id).slice(0, rijStuk.rij.length);
  const paren: Paar[] = [];
  for (let i = 0; i + 1 < codes.length; i++) {
    const [a, b] = [codes[i]!, codes[i + 1]!];
    // H2.1: buitenscharnier = het linnen in één stuk over de spleet g
    paren.push({ a, b, zijde: "buiten", breedte: (rijStuk.spleten?.[i] ?? g) + 2 * SCHARNIER_OMSLAG, spleet: rijStuk.spleten?.[i] ?? g, lengte: rijStuk.lengte, apart: false, vlak: kast.id, stap: kast.stap });
  }
  // G5, BB8: binnenscharnier (g + 2 × 10) × (plaatlengte − 4), één per spleet van de rij
  // N3: een vaste hoek (L-deksel O4) heeft binnen een hoekversterking van 2 × 15 (geen scharnier; blijft)
  const aantal = x.scharnieren?.aantal ?? 0;
  const doorlopend = new Set(x.scharnieren?.doorlopend ?? []);
  for (const keten of binnenKetens(aantal, codes.length, doorlopend)) {
    const lengte = x.scharnieren!.lengte - 4;
    if (keten.length === 1) {
      const i = keten[0]!;
      const spleet = rijStuk.spleten?.[i] ?? g;
      const breedte = x.scharnieren!.breedtes?.[i] ?? g + 2 * STROOK_PER_KANT;
      paren.push({ a: codes[i]!, b: codes[i + 1]!, zijde: "binnen", breedte, ...(breedte >= spleet ? { spleet } : {}), lengte, apart: true, vlak: kast.id, stap: kast.stap });
      continue;
    }
    // BB12: één strook over de platen tussen de scharnieren van de keten: 10 · g · plaat · g · 10; elke middelste
    // plaat half onder het ene en half onder het andere scharnier, zodat elke helft op zijn eigen plaat ligt
    const midden = keten.slice(1).map((i) => codes[i]!);
    const breedte = keten.reduce((s, i) => s + (rijStuk.spleten?.[i] ?? g), 0) + keten.slice(1).reduce((s, i) => s + rijStuk.rij[i]!, 0) + 2 * STROOK_PER_KANT;
    const vel = `${kast.id}:${midden.join("+")}`;
    keten.forEach((i, n) => {
      const spleet = rijStuk.spleten?.[i] ?? g;
      const opA = n === 0 ? STROOK_PER_KANT : rijStuk.rij[i]! / 2;
      const opB = n === keten.length - 1 ? STROOK_PER_KANT : rijStuk.rij[i + 1]! / 2;
      paren.push({ a: codes[i]!, b: codes[i + 1]!, zijde: "binnen", breedte, spleet, op: [opA, opB], vel, strook: midden.join("+"), lengte, apart: n === 0, vlak: kast.id, stap: kast.stap });
    });
  }
  // chitsu met kopkleppen (CH2): kolom F1 – E – P2 – E – F2 in hetzelfde stuk linnen (kruis)
  if (rijStuk.kolom && rijStuk.kolomBreedte) {
    const ids = new Set(blokken.map((b) => b.id));
    for (const [a, b] of KOLOM.filter(([a, b]) => ids.has(a) && ids.has(b))) {
      paren.push({ a, b, zijde: "buiten", breedte: g + 2 * SCHARNIER_OMSLAG, spleet: g, lengte: rijStuk.kolomBreedte, apart: false, vlak: kast.id, stap: kast.stap });
    }
  }
  return paren;
}

/**
 * BB12: de binnenscharnieren van een rij als ketens. Spleet i ligt tussen plaat i en i + 1; een middelste plaat in
 * `doorlopend` (zonder binnenbekleding, tussen twee scharnieren) verbindt spleet i − 1 en i tot één strook.
 */
export function binnenKetens(aantal: number, platen: number, doorlopend: ReadonlySet<number>): number[][] {
  const uit: number[][] = [];
  for (let i = 0; i < aantal && i + 1 < platen; i++) {
    const vorige = uit[uit.length - 1];
    if (vorige && vorige[vorige.length - 1] === i - 1 && doorlopend.has(i)) vorige.push(i);
    else uit.push([i]);
  }
  return uit;
}

/** De kolom van een chitsu met kopkleppen: paren van platen met een spleet. */
const KOLOM: [string, string][] = [["E1", "P2"], ["E2", "P2"], ["F1", "E1"], ["F2", "E2"]];

/**
 * CH4: binnenlinnen op elke dunne plaat: één strook over de plaat en beide spleten. Per spleet een binnenscharnier;
 * de strook staat één keer in de stuklijst (bij de eerste spleet: `apart`), de tweede spleet hoort bij dezelfde strook.
 */
function binnenlinnenParen(v: Bekledingsvlak, blokken: Blok3D[]): Paar[] {
  const ids = new Set(blokken.map((b) => b.id));
  const paren: Paar[] = [];
  const spleten: Record<string, [string, string][]> = {
    S1: [["P1", "S1"], ["S1", "P2"]],
    S2: [["P2", "S2"], ["S2", "P3"]],
    E1: [["F1", "E1"], ["E1", "P2"]],
    E2: [["F2", "E2"], ["E2", "P2"]],
  };
  for (const s of v.extra?.stroken ?? []) {
    const platen = s.code === "E" ? ["E1", "E2"].slice(0, s.aantal) : [s.code];
    for (const plaat of platen) {
      (spleten[plaat] ?? []).filter(([a, b]) => ids.has(a) && ids.has(b)).forEach(([a, b], i) => {
        paren.push({ a, b, zijde: "binnen", breedte: s.breedte, lengte: s.lengte, apart: i === 0, strook: plaat, vlak: v.id, stap: v.stap });
      });
    }
  }
  return paren;
}

/** Templates van 0.4 met een vlak "scharnier": één losse strook per draaias, met de maat uit het vlak. */
function strookParen(vlak: Bekledingsvlak, blokken: Blok3D[], beweging: Scharnier[], schuivend: Set<string> = new Set(), template = ""): Paar[] {
  const maten = (vlak.extra?.polygonen ?? []).flatMap((d) => {
    const xs = d.punten.map((p) => p[0]);
    const ys = d.punten.map((p) => p[1]);
    const b = Math.max(...xs) - Math.min(...xs);
    const h = Math.max(...ys) - Math.min(...ys);
    return Array.from({ length: d.aantal ?? 1 }, () => ({ breedte: Math.min(b, h), lengte: Math.max(b, h) }));
  });
  const paren: Paar[] = [];
  beweging.forEach((s, i) => {
    const maat = maten[i];
    if (!maat) return;
    const bewegend = new Set(s.blokken);
    // de plaat langs de as (de volle lengte van de strook), daarvan de dichtste bij de as (bakkentoren: de wand, niet een bak)
    const langs = (b: Blok3D) => Math.abs(s.as[0]) * (b.max[0] - b.min[0]) + Math.abs(s.as[1]) * (b.max[1] - b.min[1]) + Math.abs(s.as[2]) * (b.max[2] - b.min[2]);
    const dichtst = (lijst: Blok3D[]) => {
      const max = Math.max(0, ...lijst.map(langs));
      return [...lijst].filter((b) => langs(b) >= max * 0.5).sort((x, y) => afstandTotAs(x, s.punt, s.as) - afstandTotAs(y, s.punt, s.as))[0];
    };
    const karton = blokken.filter((b) => b.materiaal === "karton");
    // 27.31, LO1 (0.9.6): het vlak noemt de platen zelf (de romp van de ladetoren: de wand met het scharnier en de
    // zijwand van het middendeel liggen in één vlak, BB8); een scharnier zonder platen in die lijst heeft geen strook
    const eigen = vlak.extra?.strookPlaten;
    if (eigen) {
      const [pa, pb] = eigen[i] ?? [];
      if (pa && pb && karton.some((x) => x.id === pa) && karton.some((x) => x.id === pb)) paren.push({ a: pa, b: pb, zijde: "buiten", ...maat, spleet: Math.max(0, maat.breedte - 2 * STROOK_PER_KANT), apart: true, vlak: vlak.id, stap: vlak.stap, draai: s });
      // LO1, V596 (0.9.6, stap E; BB16): de binnenstrook, met zijn eigen twee platen (het recept van BB15: 10 op elk vlak)
      const [qa, qb] = vlak.extra?.strookBinnen?.[i] ?? [];
      const binnen = maten[i + eigen.length];
      if (qa && qb && binnen && karton.some((x) => x.id === qa) && karton.some((x) => x.id === qb)) paren.push({ a: qa, b: qb, zijde: "binnen", ...binnen, apart: true, vlak: vlak.id, stap: vlak.stap, draai: s, evenwijdig: true, hoek: true });
      return;
    }
    const a = dichtst(karton.filter((b) => bewegend.has(b.id)));
    // de vaste plaat: niet in een ander scharnier en niet in een lade of kap (die schuift; plan 0.6: D2, D7)
    const b = dichtst(karton.filter((b) => !bewegend.has(b.id) && !schuivend.has(b.id) && !beweging.some((x) => x !== s && x.blokken.includes(b.id))));
    if (!a || !b) return;
    // BB15 (besluit gebruiker): twee evenwijdige platen tegen elkaar (D4: de zijwand van de schaal tegen de wand van
    // de middenbak): per as twee stroken, 10 mm op elk vlak: buiten (buitenkant deksel · onder de dikte door ·
    // onderkant bak) en binnen (zijkant bak · binnenkant deksel)
    // (besluiten gebruiker: D4 en D2, BB15, BB16)
    if ((template === "d4" || template === "d2") && evenwijdig(a, b)) {
      const binnen = maten[i + beweging.length];
      paren.push({ a: a.id, b: b.id, zijde: "buiten", breedte: maat.breedte, lengte: maat.lengte, apart: true, vlak: vlak.id, stap: vlak.stap, draai: s, evenwijdig: true });
      paren.push({ a: a.id, b: b.id, zijde: "binnen", breedte: binnen?.breedte ?? 2 * STROOK_PER_KANT, lengte: binnen?.lengte ?? maat.lengte, apart: true, vlak: vlak.id, stap: vlak.stap, draai: s, evenwijdig: true });
      return;
    }
    // BB8: de strook = spleet + 2 × 10; de spleet volgt uit de breedte van de template
    paren.push({ a: a.id, b: b.id, zijde: "buiten", ...maat, spleet: Math.max(0, maat.breedte - 2 * STROOK_PER_KANT), apart: true, vlak: vlak.id, stap: vlak.stap, draai: s });
  });
  return paren;
}

/** N22, BB8: een buitenscharnier van het linnen in één stuk als losse strook (onder sierpapier): spleet + 2 × 10. */
export function alsLosseStrook(s: LinnenScharnier, r: TemplateResultaat): LinnenScharnier {
  const spleet = s.spleet ?? Math.max(0, s.breedte - 2 * SCHARNIER_OMSLAG);
  const breedte = spleet + 2 * STROOK_PER_KANT;
  const karton = r.blokken.filter((b) => b.materiaal === "karton");
  const om = omhulling(karton);
  const midden: Vec3 = [0, 1, 2].map((i) => (om.min[i]! + om.max[i]!) / 2) as Vec3;
  const per = new Map(r.blokken.map((b) => [b.id, b]));
  const [a, b] = s.platen.map((id) => per.get(id)!) as [Blok3D, Blok3D];
  return { ...s, breedte, spleet, apart: true, onderPapier: true, stroken: [halveStrook(s.stroken[0].id, a, s.as, breedte, s.lengte, s.zijde, midden, spleet), halveStrook(s.stroken[1].id, b, s.as, breedte, s.lengte, s.zijde, midden, spleet)] };
}

/** SZ6: alle linnen scharnieren van een template (gesloten stand). */
export function linnenScharnierenVan(r: TemplateResultaat): LinnenScharnier[] {
  const karton = r.blokken.filter((b) => b.materiaal === "karton");
  if (karton.length === 0) return [];
  const om = omhulling(karton);
  const midden: Vec3 = [0, 1, 2].map((i) => (om.min[i]! + om.max[i]!) / 2) as Vec3;
  const blokPerId = new Map(r.blokken.map((b) => [b.id, b]));
  const beweging = r.scharnieren ?? [];
  const paren: Paar[] = [];
  const kast = r.bekleding.find((v) => v.id === "kast.buiten" && v.type === "kast-buiten");
  if (kast) paren.push(...kastParen(kast, r.blokken));
  const binnenlinnen = r.bekleding.find((v) => v.id === "binnenlinnen");
  if (binnenlinnen) paren.push(...binnenlinnenParen(binnenlinnen, r.blokken));
  const strook = r.bekleding.find((v) => v.id === "scharnier");
  if (strook) paren.push(...strookParen(strook, r.blokken, beweging, new Set((r.lades ?? []).flatMap((l) => [...l.blokken, ...(l.tegen ?? [])])), r.template));
  return paren.map((p) => maak(p, blokPerId, midden, beweging)).filter((s): s is LinnenScharnier => s !== null);
}

/** SZ3: tekst bij hover, bijv. "Binnenscharnier S1–P2 · linnen 33 × 208" (teksten uit i18n). */
export function scharnierTekst(s: LinnenScharnier, taal: Taal): string {
  if (s.vast) return `${vertaal(taal, "scharnier.vast")} · ${vertaal(taal, "scharnier.linnen")} ${getal(taal, s.breedte)} × ${getal(taal, s.lengte)}`;
  const naam = `${vertaal(taal, s.zijde === "buiten" ? "scharnier.buiten" : "scharnier.binnen")} ${s.platen[0]}–${s.platen[1]}`;
  // CH4: een binnenscharnier van een chitsu is een deel van de strook binnenlinnen op de dunne plaat
  if (s.strook) return `${naam} · ${vertaal(taal, "scharnier.binnenlinnen")} ${s.strook} ${getal(taal, s.breedte)} × ${getal(taal, s.lengte)}`;
  return s.apart ? `${naam} · ${vertaal(taal, "scharnier.linnen")} ${getal(taal, s.breedte)} × ${getal(taal, s.lengte)}` : `${naam} · ${vertaal(taal, "scharnier.inKast")}`;
}
