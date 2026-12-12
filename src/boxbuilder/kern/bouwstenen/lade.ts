// H11.5: bouwsteen lade (O3, O4, O5).
import { rondKarton } from "../afronden";
import { karton, type Karton } from "./karton";

export interface LadeInvoer {
  /** Vak (karton) B × H × D, bekleed met p. */
  B: number;
  H: number;
  D: number;
  t: number;
  p: number;
  /** Ladespeling, totaal per richting. */
  sl: number;
  /** Dikte frontplaat (0 = geen). */
  tf: number;
  /** Terugligging van de front. */
  r: number;
  /** H11.5: de ruimte achter de lade (de stopstrook, A10); ontbreekt = 1. MG22, V150 (bouwplan 0.8.7): met een ladevanger 0,1. */
  stop?: number;
}

export interface Lade {
  lengte: number;
  hoogte: number;
  diepte: number;
  bodem: Karton;
  voorAchter: Karton;
  zij: Karton;
  front?: Karton;
  /** LT1: elke lade heeft een lusje in het midden van het front, op 0,5 × fronthoogte (vanaf de onderkant). */
  lusje: { breedte: number; vrij: number; lengte: number; hoogte: number };
}

export function bouwLade(l: LadeInvoer): Lade {
  const { t, p } = l;
  // H11.5: lade buiten = vak − 2p − sl − 2p, naar beneden (de lade past ín het vak)
  const lengte = rondKarton(l.B - 2 * p - l.sl - 2 * p, "in");
  const hoogte = rondKarton(l.H - 2 * p - l.sl - 2 * p, "in");
  // H11.5: diepte = D − p − 1 − tf − 3p − r, naar beneden; de 1 mm vult een stopstrook (A10)
  // MG22, V150: met een ladevanger vervalt de stopstrook: 0,1 in plaat van 1 (de tussenlaag wordt 0,5 tot 1,0)
  const diepte = rondKarton(l.D - p - (l.stop ?? 1) - l.tf - 3 * p - l.r, "in");
  // H11.5: bodem (L − 2t) × (D − 2t); voor/achter L × H, 2×; zij (D − 2t) × H, 2×; front L × H
  return {
    lengte,
    hoogte,
    diepte,
    bodem: karton(lengte - 2 * t, diepte - 2 * t, "in", 1),
    voorAchter: karton(lengte, hoogte, "in", 2),
    zij: karton(diepte - 2 * t, hoogte, "in", 2),
    ...(l.tf > 0 ? { front: karton(lengte, hoogte, "in", 1) } : {}),
    // LT1, LT5: lusje 6 breed, 25 vrij; lengte 2 × 25 + 2 × 15
    lusje: { breedte: LUSJE.breedte, vrij: LUSJE.vrij, lengte: 2 * LUSJE.vrij + 2 * LUSJE.lijm, hoogte: hoogte / 2 },
  };
}

/** LT1, LT5: lusje van linnen of lint: breedte 6, vrije lengte 25, aan elke kant 15 binnen verlijmd. */
export const LUSJE = { breedte: 6, vrij: 25, lijm: 15 } as const;
/** LT3, M2: dikte van het lusje = 2l (dubbel linnen, l = 0,3). */
export const DIKTE_LUSJE = 0.6;
