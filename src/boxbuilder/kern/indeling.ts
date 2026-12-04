// H5: indeling van uitslagdelen op de vellen van de gebruiker (nesting).
// Rechthoeken, twee oriëntaties, looprichting, kleine delen in de vrije hoeken van een kruis.
// Zuivere functies; alle maten in mm, x vanaf de linkerrand, y vanaf de bovenrand van het vel.

import type { Draai } from "./paren";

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
  /** H5, H6 R6: rechte stukken snijlijn op de randen van de omhullende rechthoek, niet gedraaid. */
  randen?: Randen;
}

/** Stukken [van, tot] langs elke rand: links en rechts langs y, boven en onder langs x. */
export interface Randen {
  links: [number, number][];
  rechts: [number, number][];
  boven: [number, number][];
  onder: [number, number][];
}

/** H6, R6: de rechte stukken van een snijlijn die op de omhullende rechthoek b × h liggen. */
export function rechteRanden(contour: { x: number; y: number }[], b: number, h: number): Randen {
  const r: Randen = { links: [], rechts: [], boven: [], onder: [] };
  const is = (a: number, w: number) => Math.abs(a - w) < 1e-6;
  contour.forEach((p, i) => {
    const q = contour[(i + 1) % contour.length]!;
    const langsY: [number, number] = [Math.min(p.y, q.y), Math.max(p.y, q.y)];
    const langsX: [number, number] = [Math.min(p.x, q.x), Math.max(p.x, q.x)];
    if (is(p.x, 0) && is(q.x, 0) && langsY[1] - langsY[0] > EPS) r.links.push(langsY);
    if (is(p.x, b) && is(q.x, b) && langsY[1] - langsY[0] > EPS) r.rechts.push(langsY);
    if (is(p.y, 0) && is(q.y, 0) && langsX[1] - langsX[0] > EPS) r.boven.push(langsX);
    if (is(p.y, h) && is(q.y, h) && langsX[1] - langsX[0] > EPS) r.onder.push(langsX);
  });
  return r;
}

/** Randen na 90° draaien met de klok mee (zoals opVel): (x, y) → (h − y, x). */
export function draaiRanden(r: Randen, h: number): Randen {
  const spiegel = (lijst: [number, number][]) => lijst.map(([a, b]) => [h - b, h - a] as [number, number]);
  return { boven: spiegel(r.links), rechts: r.boven, onder: spiegel(r.rechts), links: r.onder };
}

/** Overlappen twee lijsten stukken (na verschuiven) over een lengte groter dan 0? */
function overlapt(a: [number, number][], da: number, b: [number, number][], db: number): boolean {
  return a.some(([p, q]) => b.some(([s, t]) => Math.min(q + da, t + db) - Math.max(p + da, s + db) > 1e-6));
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
  /** SM13 (H5.1): draaiing op het vel; ontbreekt = 90 als `gedraaid`, anders 0. */
  draai?: Draai;
  /** SM11: id van het samengestelde deel waar dit deel lid van was. */
  paar?: string;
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

  if (g > EPS) sluitAan(plaatsingen, delen, g);
  return { gelukt: nietGeplaatst.length === 0, plaatsingen, nietGeplaatst, tussenruimte };
}

/** Randen van een geplaatst deel, op het vel gedraaid zoals het ligt. */
function randenOpVel(p: Plaatsing, deel: TePlaatsen | undefined): Randen | null {
  if (!deel?.randen) return null;
  return p.gedraaid ? draaiRanden(deel.randen, deel.h) : deel.randen;
}

/** Ruimte tussen twee rechthoeken (negatief als ze overlappen). */
function ruimte(a: Rechthoek, b: Rechthoek): number {
  return Math.max(b.x - (a.x + a.b), a.x - (b.x + b.b), b.y - (a.y + a.h), a.y - (b.y + b.h));
}

/** H6, R6: liggen p en q tegen elkaar met een gedeelde rechte snee? */
export function gedeeldeRand(
  p: Rechthoek,
  rp: Randen,
  q: Rechthoek,
  rq: Randen,
): { as: "x" | "y"; waarde: number } | null {
  const is = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  if (is(p.x + p.b, q.x) && overlapt(rp.rechts, p.y, rq.links, q.y)) return { as: "x", waarde: q.x };
  if (is(q.x + q.b, p.x) && overlapt(rq.rechts, q.y, rp.links, p.y)) return { as: "x", waarde: p.x };
  if (is(p.y + p.h, q.y) && overlapt(rp.onder, p.x, rq.boven, q.x)) return { as: "y", waarde: q.y };
  if (is(q.y + q.h, p.y) && overlapt(rq.onder, q.x, rp.boven, p.x)) return { as: "y", waarde: p.y };
  return null;
}

/**
 * H5, H6 R6: delen met een rechte buitenrand schuiven tegen elkaar, zonder tussenruimte: de gedeelde rand
 * is één snee. Alleen als beide delen de rand op dezelfde x of y hebben en de rechte stukken elkaar raken;
 * bij alle andere delen blijft de tussenruimte.
 */
function sluitAan(plaatsingen: Plaatsing[], delen: TePlaatsen[], g: number): void {
  const perId = new Map(delen.map((d) => [d.id, d]));
  const randen = (p: Plaatsing) => randenOpVel(p, perId.get(p.id));
  for (const as of ["x", "y"] as const) {
    const volgorde = [...plaatsingen].sort((a, b) => (as === "x" ? a.x - b.x || a.y - b.y : a.y - b.y || a.x - b.x));
    for (const p of volgorde) {
      const rp = randen(p);
      if (!rp) continue;
      const anderen = plaatsingen.filter((q) => q !== p && q.vel === p.vel);
      // alleen een los deel (niet in de hoek van een kruis)
      if (anderen.some((q) => ruimte(p, q) < g - EPS && !gedeeldeRandTussen(p, q))) continue;
      const nieuw = as === "x" ? { ...p, x: p.x - g } : { ...p, y: p.y - g };
      const buur = anderen.find((q) => {
        const rq = randen(q);
        return rq !== null && gedeeldeRand(nieuw, rp, q, rq)?.as === as;
      });
      if (!buur) continue;
      const kan = anderen.every((q) => ruimte(nieuw, q) >= g - EPS || gedeeldeRandTussen(nieuw, q));
      if (kan) Object.assign(p, nieuw);
    }
  }

  function gedeeldeRandTussen(p: Plaatsing, q: Plaatsing): boolean {
    const rp = randen(p);
    const rq = randen(q);
    return rp !== null && rq !== null && gedeeldeRand(p, rp, q, rq) !== null;
  }
}

/** H5: resterende speling op een vel (kleinste rest rechts of onder), of null als het vel leeg is. */
export function speling(indeling: Indeling, vel: VelMaat, index: number): number | null {
  const op = indeling.plaatsingen.filter((p) => p.vel === index);
  if (op.length === 0) return null;
  const rechts = Math.max(...op.map((p) => p.x + p.b));
  const onder = Math.max(...op.map((p) => p.y + p.h));
  return Math.round(Math.min(vel.breedte - rechts, vel.hoogte - onder) * 1e6) / 1e6;
}
