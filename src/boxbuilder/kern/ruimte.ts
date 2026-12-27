// Delen als blokken in de ruimte, voor 3D en de isometrische tekeningen (zonder Three.js, zonder DOM).
import type { LusjeMaat } from "./bouwstenen/lade";
import type { Schotgreep } from "./bouwstenen/vakindeling";

// Assen: x = lengte, y = omhoog, z = breedte (−z = rugkant). Oorsprong: midden onder de doos. Alle maten in mm.

export type Vec3 = [number, number, number];

export interface Blok3D {
  /** Bijv. "B1", "K3", "SK2". */
  id: string;
  /** Code van het kartondeel (A, B, K1, SL …) of "binnenbodem". */
  code: string;
  /** Groep voor kleur en beweging: bak, kraag, deksel, kast, schot, binnenbodem … */
  groep: string;
  materiaal: "karton" | "papier";
  min: Vec3;
  max: Vec3;
  /** H12.3: klik op dit blok kiest dit segment. */
  segment?: string;
  /** H12.5, SL9: dit blok is een schot dat je in het bovenaanzicht kunt slepen. */
  greep?: Schotgreep;
  /** B5: dit onderdeel houdt een eigen maat (uitzondering, met icoon) of staat los (vrij onderdeel). */
  uitzondering?: boolean;
  vrij?: boolean;
  /**
   * H19.1: prisma (gedeelde plaat): polygoon loodrecht op as `as`, in wereldcoördinaten van de twee andere
   * assen (as 1: (x, z); as 0: (y, z); as 2: (x, y)), van min[as] tot max[as]. min/max = omvattende doos.
   */
  prisma?: { as: 0 | 1 | 2; punten: [number, number][] };
  /** SZ2: dit blok beweegt mee met dat blok (een strook van een scharnier op zijn plaat). */
  volgt?: string;
  /** BB12: stroken met hetzelfde vel zijn één stuk linnen (een doorlopende strook over een plaat tussen twee scharnieren). */
  vel?: string;
  /** SG3: dit blok (pen, lus, lusje) is te verslepen langs één as. */
  sleep?: SleepAs;
  /**
   * AZ7 (plan 0.6): de echte vorm van een gedraaid blok: de doos (of het prisma) in de gesloten stand met de
   * matrix naar de huidige stand. min/max zijn dan de omvattende doos in de wereld. Zonder `vorm` is het blok
   * zelf de vorm (niet gedraaid).
   */
  vorm?: Vorm;
  /**
   * H30, OP7 (vanaf 0.8.6): blokken met hetzelfde stuk zijn één plaat (een plaat met een gat, in delen: `gatBlokken`).
   * 3D en de beelden tekenen ze zonder naad (kern/stuk.ts). Zonder `stuk`: elk blok is zijn eigen plaat (zoals vóór 0.8.6).
   */
  stuk?: string;
  /**
   * H27.31, SI3 (0.9.6, stap D; V581): dit bord (van een etiketvak) heeft een venster: een rechthoekig gat `rand` binnen
   * de omtrek van zijn twee grote maten. Alleen 3D tekent het gat; elke controle (botsing, baan, buitenmaat) rekent met
   * het dichte bord (strenger). Ontbreekt = een dicht blok (elk blok van vóór 0.9.6, G22).
   */
  venster?: { rand: number };
  /** V888 (0.9.7, stap F): de naam van dit exemplaar op de tekening en in de stuklijst (SK1a), als het id anders heet. */
  toon?: string;
}

/** AZ7: affiene matrix (3 × 4, rij voor rij): [r00 r01 r02 tx, r10 r11 r12 ty, r20 r21 r22 tz]. */
export type Mat = readonly [number, number, number, number, number, number, number, number, number, number, number, number];

/** AZ7: een doos of prisma in zijn eigen (gesloten) coördinaten, met de matrix naar de wereld. */
export interface Vorm {
  min: Vec3;
  max: Vec3;
  prisma?: Blok3D["prisma"];
  matrix: Mat;
}

export const EENHEID: Mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];

/** a ∘ b: eerst b, dan a. */
export function matMaal(a: Mat, b: Mat): Mat {
  const m = (r: number, k: number) => a[r * 4]! * b[k]! + a[r * 4 + 1]! * b[4 + k]! + a[r * 4 + 2]! * b[8 + k]!;
  const uit: number[] = [];
  for (let r = 0; r < 3; r++) {
    uit.push(m(r, 0), m(r, 1), m(r, 2), m(r, 3) + a[r * 4 + 3]!);
  }
  return uit as unknown as Mat;
}

export function matPunt(m: Mat, p: Vec3): Vec3 {
  // SD14 c (bouwplan 0.8.8): zonder tussenlijst; dezelfde som in dezelfde volgorde (G15)
  return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
}

export function matRichting(m: Mat, p: Vec3): Vec3 {
  // RS5, V617 (0.9.6): zonder tussenlijst; dezelfde som in dezelfde volgorde (G15)
  return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];
}

export function schuifMat(d: Vec3): Mat {
  return [1, 0, 0, d[0], 0, 1, 0, d[1], 0, 0, 1, d[2]];
}

/** Draaiing om de as door `punt` met eenheidsrichting `as` over `hoek` (radialen, rechterhand, Rodrigues). */
export function draaiMat(punt: Vec3, as: Vec3, hoek: number): Mat {
  const c = Math.cos(hoek);
  const s = Math.sin(hoek);
  const [x, y, z] = as;
  const k = 1 - c;
  const r: number[] = [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  const m: number[] = [];
  for (let i = 0; i < 3; i++) {
    const t = punt[i]! - (r[i * 3]! * punt[0] + r[i * 3 + 1]! * punt[1] + r[i * 3 + 2]! * punt[2]);
    m.push(r[i * 3]!, r[i * 3 + 1]!, r[i * 3 + 2]!, t);
  }
  return m as unknown as Mat;
}

/** De vorm van een blok (ook een ongedraaid blok). */
export function vormVan(b: Blok3D): Vorm {
  return b.vorm ?? { min: b.min, max: b.max, ...(b.prisma ? { prisma: b.prisma } : {}), matrix: EENHEID };
}

/** De hoekpunten van een vorm in zijn eigen coördinaten (doos: 8; prisma: 2 × n). */
function hoekenEigen(v: Pick<Vorm, "min" | "max" | "prisma">): Vec3[] {
  if (v.prisma) {
    const { as, punten } = v.prisma;
    const [a, b] = vlakAssen(as);
    return [v.min[as]!, v.max[as]!].flatMap((w) =>
      punten.map(([u, x]) => {
        const p: Vec3 = [0, 0, 0];
        p[a] = u;
        p[b] = x;
        p[as] = w;
        return p;
      }),
    );
  }
  const uit: Vec3[] = [];
  for (const x of [v.min[0], v.max[0]]) for (const y of [v.min[1], v.max[1]]) for (const z of [v.min[2], v.max[2]]) uit.push([x, y, z]);
  return uit;
}

/** AZ7: de hoekpunten van een blok in de wereld. */
export function hoekenVan(b: Blok3D): Vec3[] {
  const v = vormVan(b);
  // (RS5, V617: een blok zonder draaiing staat al in de wereld; `+ 0` maakt van −0 een 0, zoals de matrix)
  if (v.matrix === EENHEID) return hoekenEigen(v).map((p): Vec3 => [p[0] + 0, p[1] + 0, p[2] + 0]);
  return hoekenEigen(v).map((p) => matPunt(v.matrix, p));
}

/** AZ7: de drie maten van een blok langs zijn eigen assen (ook als het gedraaid is), van klein naar groot. */
export function blokMaten(b: Blok3D): [number, number, number] {
  const v = vormVan(b);
  const maten = [0, 1, 2].map((i) => {
    const r: Vec3 = [0, 0, 0];
    r[i] = v.max[i]! - v.min[i]!;
    return Math.hypot(...matRichting(v.matrix, r));
  });
  return maten.sort((a, c) => a - c) as [number, number, number];
}

const rond6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/** AZ7: een blok met een matrix toepassen; de vorm blijft (geen omvattende doos als vorm). */
/** De inverse van een starre matrix (draaiing + verschuiving). (Uit bekleden/index.ts; ook voor V103 in opening.ts.) */
export function inverseMat(m: Mat): Mat {
  const r = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
  const t = [m[3], m[7], m[11]];
  const ti = [0, 1, 2].map((i) => -(r[i * 3]! * t[0]! + r[i * 3 + 1]! * t[1]! + r[i * 3 + 2]! * t[2]!));
  return [r[0]!, r[1]!, r[2]!, ti[0]!, r[3]!, r[4]!, r[5]!, ti[1]!, r[6]!, r[7]!, r[8]!, ti[2]!];
}

export function transformeer(b: Blok3D, m: Mat): Blok3D {
  const v = vormVan(b);
  const matrix = matMaal(m, v.matrix);
  const hoeken = hoekenEigen(v).map((p) => matPunt(matrix, p));
  const min = [0, 1, 2].map((i) => rond6(Math.min(...hoeken.map((p) => p[i]!)))) as Vec3;
  const max = [0, 1, 2].map((i) => rond6(Math.max(...hoeken.map((p) => p[i]!)))) as Vec3;
  // een zuivere verschuiving houdt het blok (en zijn prisma) als eigen vorm
  if (isVerschuiving(matrix)) {
    const d: Vec3 = [matrix[3], matrix[7], matrix[11]];
    const basis = { ...b };
    delete basis.vorm;
    const plaats: Blok3D = { ...basis, min: [v.min[0] + d[0], v.min[1] + d[1], v.min[2] + d[2]], max: [v.max[0] + d[0], v.max[1] + d[1], v.max[2] + d[2]] };
    if (v.prisma) {
      const [a, c] = vlakAssen(v.prisma.as);
      plaats.prisma = { as: v.prisma.as, punten: v.prisma.punten.map(([u, w]) => [u + d[a], w + d[c]] as [number, number]) };
    } else delete plaats.prisma;
    return plaats;
  }
  const { prisma: _p, ...rest } = b;
  return { ...rest, min, max, vorm: { min: v.min, max: v.max, ...(v.prisma ? { prisma: v.prisma } : {}), matrix } };
}

function isVerschuiving(m: Mat): boolean {
  const e = 1e-9;
  return Math.abs(m[0] - 1) < e && Math.abs(m[5] - 1) < e && Math.abs(m[10] - 1) < e && [m[1], m[2], m[4], m[6], m[8], m[9]].every((x) => Math.abs(x) < e);
}

/** SG3: de as waarlangs een sluiting (of lusje) schuift, met het begin van de rand (gesloten stand). */
export interface SleepAs {
  /** niveau (H27, MU2): een steun, langs y; magneet (H28, MG12, MM10): over de voorwand, in x en y. */
  soort: "sluiting" | "lusje" | "niveau" | "magneet" | "vanger" | "venster" | "etiketvak";
  /** sluiting en magneet: index; lusje: lade-id; niveau: het pad van de cel (MA6); vanger (MU41): "i.n" (vanger i, paar n); venster (MU42) en etiketvak (SI3, V836): het blok-id. */
  sleutel: number | string;
  /** Wereldas (0 = x, 1 = y, 2 = z) en het begin van de rand op die as. */
  as: 0 | 1 | 2;
  begin: number;
  /** MM10: een tweede as: het deel schuift over een vlak. */
  as2?: 0 | 1 | 2;
}

/** H19.1: de twee assen van het vlak loodrecht op `as`, in de volgorde van Blok3D.prisma. */
export function vlakAssen(as: 0 | 1 | 2): [0 | 1 | 2, 0 | 1 | 2] {
  return as === 0 ? [1, 2] : as === 1 ? [0, 2] : [0, 1];
}

/** H19.1: prisma-blok uit een polygoon (wereldcoördinaten) en de zone langs de as. */
export function prismaBlok(id: string, code: string, groep: string, as: 0 | 1 | 2, punten: [number, number][], van: number, tot: number): Blok3D {
  const [a, b] = vlakAssen(as);
  const min: Vec3 = [0, 0, 0];
  const max: Vec3 = [0, 0, 0];
  min[as] = Math.min(van, tot);
  max[as] = Math.max(van, tot);
  min[a] = Math.min(...punten.map((p) => p[0]));
  max[a] = Math.max(...punten.map((p) => p[0]));
  min[b] = Math.min(...punten.map((p) => p[1]));
  max[b] = Math.max(...punten.map((p) => p[1]));
  return { id, code, groep, materiaal: "karton", min, max, prisma: { as, punten: punten.map((p) => [p[0], p[1]]) } };
}

/** Blok uit midden en maat. */
export function blok(
  id: string,
  code: string,
  groep: string,
  midden: Vec3,
  maat: Vec3,
  materiaal: Blok3D["materiaal"] = "karton",
): Blok3D {
  const half = maat.map((m) => m / 2) as Vec3;
  return {
    id,
    code,
    groep,
    materiaal,
    min: [midden[0] - half[0], midden[1] - half[1], midden[2] - half[2]],
    max: [midden[0] + half[0], midden[1] + half[1], midden[2] + half[2]],
  };
}

/** Blok uit twee hoekpunten. */
export function blokTussen(id: string, code: string, groep: string, a: Vec3, b: Vec3): Blok3D {
  return {
    id,
    code,
    groep,
    materiaal: "karton",
    min: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])],
    max: [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])],
  };
}

/** Verschuift blokken. */
export function verschuif(blokken: Blok3D[], d: Vec3): Blok3D[] {
  return blokken.map((b) => b.vorm ? transformeer(b, schuifMat(d)) : ({
    ...b,
    ...(b.prisma ? { prisma: { as: b.prisma.as, punten: b.prisma.punten.map(([u, v]) => [u + d[vlakAssen(b.prisma!.as)[0]], v + d[vlakAssen(b.prisma!.as)[1]]] as [number, number]) } } : {}),
    min: [b.min[0] + d[0], b.min[1] + d[1], b.min[2] + d[2]],
    max: [b.max[0] + d[0], b.max[1] + d[1], b.max[2] + d[2]],
  }));
}

/** Omhullende doos van een groep blokken. */
export function omhulling(blokken: Blok3D[]): { min: Vec3; max: Vec3 } {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const b of blokken) {
    for (let i = 0; i < 3; i++) {
      min[i] = Math.min(min[i]!, b.min[i]!);
      max[i] = Math.max(max[i]!, b.max[i]!);
    }
  }
  return { min, max };
}

/**
 * Plan 0.2, H9 (3D): een scharnier draait een groep blokken om een as door een punt.
 * Bij open = 0 is alles dicht (de blokken staan zoals gegeven); bij open = 1 staat elke klep op `hoek`.
 */
export interface Scharnier {
  id: string;
  /** Blokken die met dit scharnier meedraaien (en de scharnieren met dit scharnier als ouder). */
  blokken: string[];
  punt: Vec3;
  /** Eenheidsvector van de as. */
  as: Vec3;
  /** Hoek in radialen bij helemaal open. */
  hoek: number;
  /** Scharnier waaraan dit scharnier vastzit (chitsu: P1 aan S1). */
  ouder?: string;
  /** Volgorde van sluiten (1 = eerst dicht). Openen gaat andersom. */
  volgorde: number;
  /** MR29, KP7 (bouwplan 0.8.6): de klep van een module: zij opent na het deksel of de kast van de basisdoos. */
  module?: true;
  /**
   * 27.31, RP3 (a) (0.9.6, V518): de fase van openen (1 = eerst); de fasen openen na elkaar, in gelijke delen van de
   * schuif; binnen één fase geldt `volgorde`. Ontbreekt op elk scharnier en elke lade = de code van vóór 0.9.6 (G22).
   */
  fase?: number;
  /**
   * 27.31, RP3 (c), ZN4 (0.9.6, V518, V530): een scharnier met een ouder waarvan de hoek altijd min de hoek van de ouder
   * is: het deel blijft recht (de zwenkbak op zijn arm; een arm aan de bak draait zo weer met de eerste arm mee). Het
   * veld `hoek` en de stand van dit scharnier tellen dan niet. Ontbreekt = een vrij scharnier (G22).
   */
  recht?: true;
}

/**
 * 27.31, RP3 (c) (0.9.6, V518): de hoeken met de rechte scharnieren ingevuld: de hoek van een scharnier met `recht` is
 * min de hoek van zijn ouder (ouders eerst). Zonder rechte scharnieren: hetzelfde object (G22).
 */
export function rechteHoeken(scharnieren: readonly Scharnier[], hoeken: Record<string, number>): Record<string, number> {
  if (!scharnieren.some((s) => s.recht)) return hoeken;
  const perId = new Map(scharnieren.map((s) => [s.id, s]));
  const uit: Record<string, number> = { ...hoeken };
  const klaar = new Set<string>();
  const zet = (s: Scharnier, diepte = 0): number => {
    if (klaar.has(s.id) || diepte > scharnieren.length) return uit[s.id] ?? 0;
    klaar.add(s.id);
    const ouder = s.recht && s.ouder ? perId.get(s.ouder) : undefined;
    if (ouder) uit[s.id] = -zet(ouder, diepte + 1) + 0;
    return uit[s.id] ?? 0;
  };
  for (const s of scharnieren) zet(s);
  return uit;
}

/** Een lade die uitschuift langs een richting. */
export interface Ladebeweging {
  id: string;
  blokken: string[];
  richting: Vec3;
  afstand: number;
  /** 8.6 (D7): blokken die dezelfde afstand de andere kant op schuiven (de tweede kap). */
  tegen?: string[];
  /** 8.6, KB: de blokken tellen mee in de botsingscontrole, op de stand van de schuif. */
  botsing?: boolean;
  /** GP1 (bouwplan 0.8.6): een lade met een andere greep (halve maan, knop) heeft geen lusje. */
  zonderLusje?: true;
  /** LO1, V623 (0.9.6): in de ladetoren: de maten van het korte lusje (`kortLusje`). Ontbreekt = LT5 (elke andere doos, G22). */
  lusje?: LusjeMaat;
  /** MR29, KP2 (bouwplan 0.8.6): een dekseltje: het gaat helemaal omhoog, na het deksel of de kast van de basisdoos. */
  naDeksel?: true;
  /**
   * LN2, V445, V457 (bouwplan 0.9, 0.9.5): een lade in een losse bak: de id van de beweging van de bak (`bak.<pad>`);
   * de lade schuift pas als de bak boven is (volgorde 2). Ontbreekt = geen.
   */
  naBak?: string;
  /**
   * FP1, LR1, LK1 (0.9.5; herstel na de controle van stap F): een lade met een frontplaat, een ruimte of in een LK-groep:
   * het losse deksel ligt in de eindstand buiten haar baan (`dekselMaten`). Ontbreekt = zoals vóór 0.9.5 (G22, V455).
   */
  vrijVanDeksel?: true;
  /** 27.31, RP3 (a) (0.9.6, V518): de fase van openen, zoals `Scharnier.fase`. */
  fase?: number;
  /**
   * 27.31, RP3 (b), LO2 (0.9.6, V518): de id van het scharnier waarin deze lade zit (de romp van de ladetoren): de lade
   * schuift eerst in de assen van haar romp (`richting` in de dichte stand) en draait dan met de romp mee. Haar blokken
   * staan ook in dat scharnier (KB1: elk blok in ten hoogste één scharnier). Ontbreekt = geen.
   */
  inScharnier?: string;
}

/**
 * Hoek van elk scharnier bij een stand van de schuif "open – dicht" (0 = dicht, 1 = open).
 * Kleppen sluiten in de volgorde van `volgorde`; bij openen gaat de laatste het eerst open.
 */
export function scharnierHoeken(scharnieren: Scharnier[], open: number): Record<string, number> {
  const stappen = [...new Set(scharnieren.map((s) => s.volgorde))].sort((a, b) => a - b);
  const n = stappen.length;
  const uit: Record<string, number> = {};
  for (const s of scharnieren) {
    const i = stappen.indexOf(s.volgorde);
    const deel = Math.min(1, Math.max(0, open * n - (n - 1 - i)));
    uit[s.id] = s.hoek * deel + 0; // + 0: geen -0
  }
  return uit;
}


/**
 * H20, HL4: de blokken in een stand van de schuif "open – dicht" (0 = dicht, 1 = open), voor de tekeningen van de
 * handleiding (chitsu: de platen plat op het linnen). Elk blok draait met de keten van zijn scharnieren (eerst het
 * eigen scharnier, dan de ouders). AZ7: min/max is de omvattende doos; `vorm` houdt de echte (gedraaide) doos.
 */
export function blokkenInStand(blokken: Blok3D[], scharnieren: Scharnier[], open: number): Blok3D[] {
  if (open === 0 || scharnieren.length === 0) return blokken;
  // RP3 (c): een recht scharnier volgt zijn ouder
  const hoeken = rechteHoeken(scharnieren, scharnierHoeken(scharnieren, open));
  const perId = new Map(scharnieren.map((s) => [s.id, s]));
  const vanBlok = new Map<string, Scharnier>();
  for (const s of scharnieren) for (const b of s.blokken) vanBlok.set(b, s);
  const keten = (s: Scharnier | undefined): Scharnier[] => {
    const uit: Scharnier[] = [];
    for (let x = s; x; x = x.ouder ? perId.get(x.ouder) : undefined) uit.push(x);
    return uit;
  };
  return blokken.map((b) => {
    const k = keten(vanBlok.get(b.volgt ?? b.id));
    if (k.length === 0 || k.every((s) => (hoeken[s.id] ?? 0) === 0)) return b;
    // AZ7: eerst het eigen scharnier, dan de ouders; het blok houdt zijn vorm (dun blijft dun)
    const m = k.reduce<Mat>((acc, s) => matMaal(draaiMat(s.punt, s.as, hoeken[s.id] ?? 0), acc), EENHEID);
    return transformeer(b, m);
  });
}
