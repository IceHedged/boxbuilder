// H11.3: bouwsteen kast (O2, O3, O4). De rug K2 staat óp K1 en ónder K3.
// Van welke buitenmaat L en diepte uitgaan, staat per template in H11.3 (besluit D1).
import { plaat, type Blok, type Plaat, type Rechthoek } from "./karton";

export interface KastInvoer {
  /** Buitenmaat van de inhoud in de lengte (per template, H11.3). */
  L: number;
  uk: number;
  /** Diepte van K1 en K3, exact (per template, H11.3). */
  diepte: number;
  /** Hoogte van de rug K2, exact. */
  rug: number;
  t: number;
  g: number;
  /** O4: hoogte van de onderklep K0 en de bovenklep K4, exact. */
  K0?: number;
  K4?: number;
}

export interface Kast {
  K1: Plaat;
  K2: Plaat;
  K3: Plaat;
  K0?: Plaat;
  K4?: Plaat;
  g: number;
  /** H2.1: linnen in één stuk, spleet g tussen de platen, omslag 15 rondom. */
  linnen: Rechthoek;
  /** Buitenmaat gesloten: K1 × (t + K2 + t). */
  dicht: Blok;
}

/** H2.1: omslag van het linnen rondom. */
export const LINNEN_OMSLAG = 15;

export function bouwKast(k: KastInvoer): Kast {
  // H11.3: platen breedte L + 2uk; platen liggen óm de inhoud → naar boven
  const B = k.L + 2 * k.uk;
  const K1 = plaat("K1", B, k.diepte, "om");
  const K3 = plaat("K3", B, k.diepte, "om");
  const K2 = plaat("K2", B, k.rug, "om");
  const K0 = k.K0 !== undefined ? plaat("K0", B, k.K0, "om") : undefined;
  const K4 = k.K4 !== undefined ? plaat("K4", B, k.K4, "om") : undefined;
  // H2.1: rij K0 – K1 – K2 – K3 – K4 op het linnen
  const rij = [K0, K1, K2, K3, K4].filter((d): d is Plaat => d !== undefined);
  const linnen = {
    lengte: K1.lengte + 2 * LINNEN_OMSLAG,
    breedte: rij.reduce((som, d) => som + d.breedte, 0) + (rij.length - 1) * k.g + 2 * LINNEN_OMSLAG,
  };
  return {
    K1,
    K2,
    K3,
    ...(K0 ? { K0 } : {}),
    ...(K4 ? { K4 } : {}),
    g: k.g,
    linnen,
    dicht: { lengte: K1.lengte, breedte: K1.breedte, hoogte: k.t + K2.breedte + k.t },
  };
}
