// H25.15, stap 4: past een deel op een mat van zijn materiaal? (CM4, CM6, CM7, CR3, CR8, CR9, CR10)
import { kaders, randVoor, type Kader } from "./matstuk";
import { MAT, RAND_MINIMUM, TOL, type BewerktDeel, type Matkeuze, type Profiel, type RedenPastNiet, type Stuk } from "./soorten";

export type Toets = "past" | "past-gedraaid" | "smalle-rand" | RedenPastNiet;

/** CR8: mag het deel in deze stand (een kwartslag gedraaid of niet) op een mat met deze looprichting? */
export function magStand(d: Pick<BewerktDeel, "looprichting">, gedraaid: boolean, looprichting: "x" | "y" | undefined): boolean {
  if (!looprichting || d.looprichting === null) return true;
  return (d.looprichting === looprichting) !== gedraaid;
}

/** CR10: de grootste rand (ten hoogste `rand`) waarmee het deel in het kader past, en in welke stand; null als het niet past. */
export function grootsteRand(d: BewerktDeel, k: Kader, keuze: Matkeuze, rand: number): { rand: number; gedraaid: boolean } | null {
  let beste: { rand: number; gedraaid: boolean } | null = null;
  for (const gedraaid of [false, true]) {
    if (!magStand(d, gedraaid, k.looprichting)) continue;
    const r = Math.min(rand, gedraaid ? randVoor(d.h, d.b, k, keuze) : randVoor(d.b, d.h, k, keuze));
    if (r >= RAND_MINIMUM - TOL && (!beste || r > beste.rand + TOL)) beste = { rand: Math.max(r, RAND_MINIMUM), gedraaid };
  }
  return beste;
}

/** De grootste rand waarmee het deel recht en gedraaid op een van de stukken past (−∞: past niet). */
function ruimte(d: BewerktDeel, stukken: readonly Stuk[], keuze: Matkeuze): { recht: number; gedraaid: number } {
  const r = { recht: -Infinity, gedraaid: -Infinity };
  for (const s of stukken) {
    if (!(s.aantal > 0)) continue;
    for (const k of kaders(s, keuze)) {
      if (magStand(d, false, k.looprichting)) r.recht = Math.max(r.recht, randVoor(d.b, d.h, k, keuze));
      if (magStand(d, true, k.looprichting)) r.gedraaid = Math.max(r.gedraaid, randVoor(d.h, d.b, k, keuze));
    }
  }
  return r;
}

/** Stap 4: de toets van één deel tegen het grootste bruikbare vlak dat een stuk van het profiel kan geven (CM4). */
export function toets(d: BewerktDeel, p: Profiel): Toets {
  const r = ruimte(d, p.stukken, p.mat);
  if (r.recht >= p.rand - TOL) return "past";
  // CR8: alleen een kwartslag gedraaid, en de looprichting laat het toe
  if (r.gedraaid >= p.rand - TOL) return "past-gedraaid";
  // CR10: alleen met een rand kleiner dan de keuze, maar ten minste 6,35
  if (Math.max(r.recht, r.gedraaid) >= RAND_MINIMUM - TOL) return "smalle-rand";
  const past = (stukken: readonly Stuk[], keuze: Matkeuze): boolean => {
    const x = ruimte(d, stukken, keuze);
    return Math.max(x.recht, x.gedraaid) >= RAND_MINIMUM - TOL;
  };
  // CM7: het deel past op de grote mat, maar die staat uit
  if (p.mat === "klein" && past(p.stukken, "auto")) return "grote-mat-uit";
  // CM7: het deel past op een mat, maar geen stuk van het profiel is groot genoeg
  if (past([{ breedte: MAT.groot.raster.b, hoogte: MAT.groot.raster.h, aantal: 1 }], "auto")) return "geen-vel-lang-genoeg";
  // CR9: past op geen mat, ook niet met de kleinste rand
  return "te-groot";
}
