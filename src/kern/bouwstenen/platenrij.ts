// H11.7: bouwsteen platenrij (chitsu A, B, C). Rij P1 – S1 – P2 – S2 – P3, spleet g, linnen (H2.1).
import { rondKarton } from "../afronden";
import { LINNEN_OMSLAG } from "./kast";
import { plaat, type Blok, type Plaat, type Rechthoek } from "./karton";

export type ChitsuVariant = "A" | "B" | "C";

export interface Chitsu {
  Wc: number;
  Hc: number;
  Tc: number;
  /** P1, S1, P2, S2, P3: lengte = maat in de rij, breedte = lengte van de plaat. */
  rij: Plaat[];
  /** B, C: kopwanden E en kleppen F (B) of F1, F2 (C). */
  kop: Plaat[];
  dicht: Blok;
  /** H2.1: A één stuk; B en C twee stukken (rij en kolom), overlap 15 op P2. */
  linnen: Rechthoek[];
  meldingen: "inhoud-te-dik"[];
}

export function bouwChitsu(variant: ChitsuVariant, W: number, H: number, T: number, t: number, g: number): Chitsu {
  // H11.7: inhoudsmaat met ruimte
  const Wc = W + 2;
  const Hc = H + 2;
  const Tc = T + 1;
  // H11.7: A: lengte Hc; B, C: Hc + 2t
  const lengte = variant === "A" ? Hc : Hc + 2 * t;
  // H11.7: C heeft een extra laag bord (kopkleppen): S1 en S2 één t hoger (H11.3, overslaande platen)
  const extra = variant === "C" ? t : 0;
  const rij = [
    plaat("P1", Wc, lengte, "overig"),
    plaat("S1", Tc + 2 * t + extra, lengte, "overig"),
    plaat("P2", Wc, lengte, "overig"),
    plaat("S2", Tc + 3 * t + extra, lengte, "overig"),
    // H11.3: de buitenste klep is één t breder
    plaat("P3", Wc + t, lengte, "overig"),
  ];
  const kop: Plaat[] = [];
  if (variant === "B") {
    // H11.7: E = Wc × (Tc + t)
    kop.push(plaat("E", Wc, Tc + t, "overig", 2));
    // D4: stofklep F = (Wc − 2) × 0,3Hc, naar boven
    kop.push(plaat("F", Wc - 2, 0.3 * Hc, "om", 2));
  } else if (variant === "C") {
    // H11.7: E = Wc × (Tc + 2t)
    kop.push(plaat("E", Wc, Tc + 2 * t, "overig", 2));
    // D4: kopklep F1 = 0,37Hc naar beneden; F2 = Hc − F1 − 1
    const F1 = rondKarton(0.37 * Hc, "in");
    kop.push(plaat("F1", Wc - 2, F1, "in"));
    kop.push(plaat("F2", Wc - 2, Hc - F1 - 1, "in"));
  }
  const somRij = rij.reduce((s, d) => s + d.lengte, 0) + (rij.length - 1) * g;
  const linnen: Rechthoek[] = [{ lengte: somRij + 2 * LINNEN_OMSLAG, breedte: lengte + 2 * LINNEN_OMSLAG }];
  if (variant !== "A") {
    // H2.1: kolom F – E – P2 – E – F in één stuk; aan elke kant van P2: E, F en twee spleten
    const E = kop[0]!;
    const kleppen = kop.slice(1).reduce((s, d) => s + d.breedte * (variant === "B" ? 2 : 1), 0);
    const kolom = 2 * E.breedte + kleppen + 4 * g + lengte;
    linnen.push({ lengte: Wc + 2 * LINNEN_OMSLAG, breedte: kolom + 2 * LINNEN_OMSLAG });
  }
  const S2 = rij[3]!;
  return {
    Wc,
    Hc,
    Tc,
    rij,
    kop,
    // H11.7: dicht (Wc + 2t) × lengte × S2
    dicht: { lengte: Wc + 2 * t, breedte: lengte, hoogte: S2.lengte },
    linnen,
    // H11.7: melding als Tc > 0,4 × Wc
    meldingen: Tc > 0.4 * Wc ? ["inhoud-te-dik"] : [],
  };
}
