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
