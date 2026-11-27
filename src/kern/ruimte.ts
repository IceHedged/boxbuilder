// Delen als blokken in de ruimte, voor 3D en de isometrische tekeningen (zonder Three.js, zonder DOM).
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
  /** SG3: dit blok (pen, lus, lusje) is te verslepen langs één as. */
  sleep?: SleepAs;
}

/** SG3: de as waarlangs een sluiting (of lusje) schuift, met het begin van de rand (gesloten stand). */
export interface SleepAs {
  soort: "sluiting" | "lusje";
  /** sluiting: index; lusje: lade-id. */
  sleutel: number | string;
  /** Wereldas (0 = x, 1 = y, 2 = z) en het begin van de rand op die as. */
  as: 0 | 1 | 2;
  begin: number;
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
  return blokken.map((b) => ({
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

/** Draait punt p om de as (punt q, eenheidsrichting a) over hoek h (rechterhand, Rodrigues). */
function draaiPunt(p: Vec3, q: Vec3, a: Vec3, h: number): Vec3 {
  const v: Vec3 = [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const c = Math.cos(h);
  const s = Math.sin(h);
  const d = a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
  const x: Vec3 = [a[1] * v[2] - a[2] * v[1], a[2] * v[0] - a[0] * v[2], a[0] * v[1] - a[1] * v[0]];
  return [0, 1, 2].map((i) => q[i]! + v[i]! * c + x[i]! * s + a[i]! * d * (1 - c)) as Vec3;
}

/**
 * H20, HL4: de blokken in een stand van de schuif "open – dicht" (0 = dicht, 1 = open), voor de tekeningen van de
 * handleiding (chitsu: de platen plat op het linnen). Elk blok draait met de keten van zijn scharnieren (eerst het
 * eigen scharnier, dan de ouders). Het resultaat is de omvattende doos; bij hoeken van 90° is die exact.
 * Een prisma dat draait, wordt een doos.
 */
export function blokkenInStand(blokken: Blok3D[], scharnieren: Scharnier[], open: number): Blok3D[] {
  if (open === 0 || scharnieren.length === 0) return blokken;
  const hoeken = scharnierHoeken(scharnieren, open);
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
    const hoeken8: Vec3[] = [];
    for (const x of [b.min[0], b.max[0]]) for (const y of [b.min[1], b.max[1]]) for (const z of [b.min[2], b.max[2]]) hoeken8.push([x, y, z]);
    const gedraaid = hoeken8.map((p) => k.reduce((q, s) => draaiPunt(q, s.punt, s.as, hoeken[s.id] ?? 0), p));
    const rond = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
    const min = [0, 1, 2].map((i) => rond(Math.min(...gedraaid.map((p) => p[i]!)))) as Vec3;
    const max = [0, 1, 2].map((i) => rond(Math.max(...gedraaid.map((p) => p[i]!)))) as Vec3;
    const { prisma: _p, ...rest } = b;
    return { ...rest, min, max };
  });
}
