// H11.7: bouwsteen platenrij (chitsu). Vanaf 0.5 (N6) één familie met de presets A, B en C (CH1–CH7):
// rij P1 – S1 – P2 – S2 – P3; met kopkleppen ook de kolom F1 – E – P2 – E – F2. Buitenlinnen in één stuk
// (met kopkleppen een kruis), hoeken 45° met hoekmarge hm (N10), binnenlinnen op elke dunne plaat.
import { rondKarton } from "../afronden";
import { LINNEN_OMSLAG } from "./kast";
import { plaat, type Blok, type Plaat, type Rechthoek } from "./karton";

/** N6: presets van de familie chitsu (plan 0.5, 8.5). */
export type ChitsuPreset = "A" | "B" | "C";

/** 8.5: verhouding F1 : F2 per preset (B: naad in het midden; C: 0,37 : 0,63). */
export const VERHOUDING: Record<Exclude<ChitsuPreset, "A">, number> = { B: 0.5, C: 0.37 };

export interface ChitsuOpties {
  /** Met kopkleppen van bord (B, C). */
  kleppen: boolean;
  /** Aandeel van F1 in Hc (B 0,5; C 0,37). */
  verhouding: number;
}

export interface Chitsu {
  Wc: number;
  Hc: number;
  Tc: number;
  /** P1, S1, P2, S2, P3: lengte = maat in de rij, breedte = lengte van de plaat. */
  rij: Plaat[];
  /** B, C: kopwanden E (2×) en kopkleppen F1, F2. */
  kop: Plaat[];
  dicht: Blok;
  /** CH2: buitenlinnen in één stuk (A: rechthoek; met kopkleppen: kruis, de omvattende maat). */
  linnen: Rechthoek;
  /** Met kopkleppen: de kolom F1 – E – P2 – E – F2 (maten in de kolom) en de breedte van de kolom. */
  kolom?: { rij: number[]; breedte: number };
  /** CH4: binnenlinnen op elke dunne plaat: breedte = S + 2g + 2 × 15, lengte = plaatlengte − 2. */
  binnenlinnen: { code: string; breedte: number; lengte: number; aantal: number }[];
  /** N10, CH3: hoekmarge hm = 1,5 × t + 0,5. */
  hm: number;
  meldingen: "inhoud-te-dik"[];
}

/** N10: hoekmarge tussen de knip van 45° en het hoekpunt van het grijsbord. */
export function hoekmarge(t: number): number {
  return 1.5 * t + 0.5;
}

/** Opties van een preset (A: geen kopkleppen). */
export function presetOpties(p: ChitsuPreset): ChitsuOpties {
  return p === "A" ? { kleppen: false, verhouding: 0 } : { kleppen: true, verhouding: VERHOUDING[p] };
}

export function bouwChitsu(opties: ChitsuOpties, W: number, H: number, T: number, t: number, g: number): Chitsu {
  // H11.7: inhoudsmaat met ruimte
  const Wc = W + 2;
  const Hc = H + 2;
  const Tc = T + 1;
  // H11.7: A: lengte Hc; met kopkleppen Hc + 2t (de kopwanden staan binnen de platen)
  const lengte = opties.kleppen ? Hc + 2 * t : Hc;
  // CH7, lagenregel: F → P1 → P3; elke volgende wand één t hoger. Met kopkleppen ligt er een laag bord onder P1.
  const extra = opties.kleppen ? t : 0;
  const rij = [
    plaat("P1", Wc, lengte, "overig"),
    plaat("S1", Tc + 2 * t + extra, lengte, "overig"),
    plaat("P2", Wc, lengte, "overig"),
    plaat("S2", Tc + 3 * t + extra, lengte, "overig"),
    // H11.3: de buitenste klep is één t breder
    plaat("P3", Wc + t, lengte, "overig"),
  ];
  const kop: Plaat[] = [];
  let kolom: Chitsu["kolom"];
  if (opties.kleppen) {
    // H11.7, BB14 (besluit gebruiker, 30 nov 2026): E staat óp de bodem: E = Wc × (Tc + t), 2× (inhoud + kopklep);
    // F1 = verhouding × Hc naar beneden op 0,5; F2 = Hc − F1 − 1 (8.5: F1 + F2 + 1 = Hc)
    const E = plaat("E", Wc, Tc + t, "overig", 2);
    const F1 = rondKarton(opties.verhouding * Hc, "in");
    kop.push(E, plaat("F1", Wc - 2, F1, "in"), plaat("F2", Wc - 2, Hc - F1 - 1, "in"));
    kolom = { rij: [F1, E.breedte, lengte, E.breedte, Hc - F1 - 1], breedte: Wc };
  }
  const somRij = rij.reduce((s, d) => s + d.lengte, 0) + (rij.length - 1) * g;
  const hoogteRij = lengte + 2 * LINNEN_OMSLAG;
  // CH2: één stuk; met kopkleppen de omvattende maat van het kruis
  const linnen: Rechthoek = kolom
    ? { lengte: somRij + 2 * LINNEN_OMSLAG, breedte: Math.max(hoogteRij, kolom.rij.reduce((s, x) => s + x, 0) + 4 * g + 2 * LINNEN_OMSLAG) }
    : { lengte: somRij + 2 * LINNEN_OMSLAG, breedte: hoogteRij };
  // CH4: binnenlinnen op S1, S2 en (met kopkleppen) op elke E
  const strook = (S: number) => S + 2 * g + 2 * LINNEN_OMSLAG;
  const binnenlinnen = [
    { code: "S1", breedte: strook(rij[1]!.lengte), lengte: lengte - 2, aantal: 1 },
    { code: "S2", breedte: strook(rij[3]!.lengte), lengte: lengte - 2, aantal: 1 },
    ...(opties.kleppen ? [{ code: "E", breedte: strook(kop[0]!.breedte), lengte: Wc - 2, aantal: 2 }] : []),
  ];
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
    ...(kolom ? { kolom } : {}),
    binnenlinnen,
    hm: hoekmarge(t),
    // H11.7: melding als Tc > 0,4 × Wc
    meldingen: Tc > 0.4 * Wc ? ["inhoud-te-dik"] : [],
  };
}
