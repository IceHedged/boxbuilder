// H5: indeling van uitslagdelen op de vellen van de gebruiker (nesting).
// Rechthoeken, twee oriëntaties, looprichting, kleine delen in de vrije hoeken van een kruis.
// Zuivere functies; alle maten in mm, x vanaf de linkerrand, y vanaf de bovenrand van het vel.

export interface Rechthoek {
  x: number;
  y: number;
  b: number;
  h: number;
}

/** Looprichting van een vel: evenwijdig aan de breedte (x) of aan de hoogte (y). */
export type VelLooprichting = "breedte" | "hoogte";

export interface VelMaat {
  breedte: number;
  hoogte: number;
  looprichting?: VelLooprichting;
}

export interface TePlaatsen {
  id: string;
  /** Omhullende rechthoek van het deel, niet gedraaid. */
  b: number;
  h: number;
  /** H5, A11: looprichting in het deel (as), of null als het niet uitmaakt. */
  looprichting: "x" | "y" | null;
  /** Vrije stukken binnen de omhullende rechthoek (de hoeken van een kruis), niet gedraaid. */
  vrij?: Rechthoek[];
}

export interface Plaatsing {
  id: string;
  /** Index in de lijst vellen (vellen met aantal > 1 zijn uitgeschreven). */
  vel: number;
  x: number;
  y: number;
  /** Afmeting op het vel (na draaien). */
  b: number;
  h: number;
  /** 90° met de klok mee gedraaid. */
  gedraaid: boolean;
}

export interface Indeling {
  gelukt: boolean;
  plaatsingen: Plaatsing[];
  nietGeplaatst: string[];
  tussenruimte: number;
}

// H5: tussenruimte standaard 2 mm, bij krap 1 mm.
export const TUSSENRUIMTE = 2;
export const TUSSENRUIMTE_KRAP = 1;

const EPS = 1e-9;

/** H5, A11: mag dit deel zo op dit vel? Looprichting van deel en vel moeten gelijk lopen. */
export function oriëntaties(deel: TePlaatsen, vel: VelMaat): boolean[] {
  if (!deel.looprichting || !vel.looprichting) return [false, true];
  const velAs = vel.looprichting === "breedte" ? "x" : "y";
  return [false, true].filter((gedraaid) => {
    const as = gedraaid ? (deel.looprichting === "x" ? "y" : "x") : deel.looprichting;
    return as === velAs;
  });
}

/** Draait een rechthoek binnen een vlak b × h 90° met de klok mee. */
export function draai(r: Rechthoek, h: number): Rechthoek {
  return { x: h - (r.y + r.h), y: r.x, b: r.h, h: r.b };
}

/**
 * Plaatst de delen op de vellen. Grootste deel eerst (H5: eerst kruis/band, dan stroken, dan kleine
 * delen in de hoeken). Een rechte velrand is een snijlijn: delen liggen tegen de linker- en bovenrand.
 */
export function deelIn(delen: TePlaatsen[], vellen: VelMaat[], tussenruimte = TUSSENRUIMTE): Indeling {
  const g = tussenruimte;
  // Elk deel krijgt rechts en onder de tussenruimte erbij; het vel ook, zodat delen tot de rand mogen.
  const vrij: Rechthoek[][] = vellen.map((v) => [{ x: 0, y: 0, b: v.breedte + g, h: v.hoogte + g }]);
  const volgorde = [...delen].sort((a, b) => b.b * b.h - a.b * a.h);
  const plaatsingen: Plaatsing[] = [];
  const nietGeplaatst: string[] = [];

  for (const deel of volgorde) {
    let beste: { vel: number; ri: number; gedraaid: boolean; score: number } | null = null;
    vellen.forEach((vel, vi) => {
      if (beste && beste.vel < vi) return; // eerst het eerste vel vullen
      for (const gedraaid of oriëntaties(deel, vel)) {
        const pb = (gedraaid ? deel.h : deel.b) + g;
        const ph = (gedraaid ? deel.b : deel.h) + g;
        vrij[vi]!.forEach((r, ri) => {
          if (pb > r.b + EPS || ph > r.h + EPS) return;
          const score = Math.min(r.b - pb, r.h - ph);
          if (!beste || vi < beste.vel || (vi === beste.vel && score < beste.score - EPS)) {
            beste = { vel: vi, ri, gedraaid, score };
          }
        });
      }
    });

    if (!beste) {
      nietGeplaatst.push(deel.id);
      continue;
    }
    const { vel: vi, ri, gedraaid } = beste as { vel: number; ri: number; gedraaid: boolean };
    const lijst = vrij[vi]!;
    const r = lijst[ri]!;
    lijst.splice(ri, 1);
    const b = gedraaid ? deel.h : deel.b;
    const h = gedraaid ? deel.b : deel.h;
    const pb = b + g;
    const ph = h + g;
    plaatsingen.push({ id: deel.id, vel: vi, x: r.x, y: r.y, b, h, gedraaid });

    // Guillotine: deel de rest langs de kortste overgebleven kant.
    const restB = r.b - pb;
    const restH = r.h - ph;
    const stukken: Rechthoek[] =
      restB < restH
        ? [
            { x: r.x + pb, y: r.y, b: restB, h: ph },
            { x: r.x, y: r.y + ph, b: r.b, h: restH },
          ]
        : [
            { x: r.x + pb, y: r.y, b: restB, h: r.h },
            { x: r.x, y: r.y + ph, b: pb, h: restH },
          ];

    // H5: kleine delen in de vrije hoeken van een kruis.
    for (const hoek of deel.vrij ?? []) {
      const lokaal = gedraaid ? draai(hoek, deel.h) : hoek;
      // Afstand tot het kruis: tussenruimte aan de kanten die niet op de rand van het kruis liggen.
      const links = lokaal.x > EPS ? g : 0;
      const boven = lokaal.y > EPS ? g : 0;
      stukken.push({ x: r.x + lokaal.x + links, y: r.y + lokaal.y + boven, b: lokaal.b - links, h: lokaal.h - boven });
    }
    lijst.push(...stukken.filter((s) => s.b > EPS && s.h > EPS));
  }

  return { gelukt: nietGeplaatst.length === 0, plaatsingen, nietGeplaatst, tussenruimte };
}

/** H5: resterende speling op een vel (kleinste rest rechts of onder), of null als het vel leeg is. */
export function speling(indeling: Indeling, vel: VelMaat, index: number): number | null {
  const op = indeling.plaatsingen.filter((p) => p.vel === index);
  if (op.length === 0) return null;
  const rechts = Math.max(...op.map((p) => p.x + p.b));
  const onder = Math.max(...op.map((p) => p.y + p.h));
  return Math.round(Math.min(vel.breedte - rechts, vel.hoogte - onder) * 1e6) / 1e6;
}
