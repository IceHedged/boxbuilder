// H27.3 (MR2, MR12, MR13), bouwplan 0.8.5 MK5: de module steun: een beklede strook van grijsbord tegen een binnenwand.
// De bovenkant draagt een bak. Geen DOM.
import { rondKarton } from "../afronden";
import type { Drager } from "./boom";

/** De vier zijden van een vak: links en rechts (langs de breedte), achter en voor (langs de lengte). −z = achter. */
export type Zijde = "links" | "rechts" | "achter" | "voor";
export const ZIJDEN: readonly Zijde[] = ["links", "rechts", "achter", "voor"];

/** De code van een steun in de kartonstuklijst. */
export const CODE_STEUN = "ST";

export interface Steun {
  zijde: Zijde;
  /** Het niveau (vanaf 0) dat op deze steun rust. */
  niveau: number;
  /** MR2: karton, naar beneden op 0,5. */
  lengte: number;
  hoogte: number;
  /** MR2: de vrije lengte vóór het afronden (exact). */
  vrij: number;
  /** MR12: de afstand van de wand tot de steun: de beklede dikte van de hogere steunen aan dezelfde zijde. */
  afstand: number;
  /** MR2: de afstand van het begin van de zijde tot de steun (steunen die al aan zijn uiteinden staan). */
  begin: number;
  /** MR2: papier zoals schotpapier (H11.2): (lengte + 2 × 8) × (2 × hoogte + t). */
  papier: { lengte: number; breedte: number };
}

/**
 * H27, MR13: de zijden van een drager in een vak van b (langs de lengte) × h (langs de breedte), in de volgorde waarin
 * de steunen komen: eerst de korte zijden (bij rondom lopen zij door, V7), dan de lange. Een korte zijde is een zijde
 * met de kleinste vakmaat; zijn beide maten gelijk, dan zijn het de zijden links en rechts.
 */
export function dragerZijden(drager: Drager, b: number, h: number): Zijde[] {
  // achter en voor zijn b lang; links en rechts zijn h lang
  const kort: Zijde[] = b < h - 1e-9 ? ["achter", "voor"] : ["links", "rechts"];
  const lang: Zijde[] = kort[0] === "achter" ? ["links", "rechts"] : ["achter", "voor"];
  return drager === "kort" ? kort : drager === "lang" ? lang : [...kort, ...lang];
}

const dwars = (z: Zijde): Zijde[] => (z === "links" || z === "rechts" ? ["achter", "voor"] : ["links", "rechts"]);

/**
 * H27, MR2, MR12, MR13: de steunen van één vak. `dragers[j]` = de drager van niveau j (j ≥ 1), `onder[j]` = de som van
 * de hoogten van alle niveaus onder niveau j. De hoge steun komt eerst en staat tegen de wand; een lagere steun staat
 * daarbinnen (MR12) en tussen de steunen die al aan zijn uiteinden staan (MR2).
 */
export function steunenVan(b: number, h: number, dragers: (Drager | undefined)[], onder: number[], t: number, p: number): Steun[] {
  const ts = t + 2 * p;
  const uit: Steun[] = [];
  const aantal = (z: Zijde) => uit.filter((s) => s.zijde === z).length;
  for (let j = dragers.length - 1; j >= 1; j--) {
    for (const zijde of dragerZijden(dragers[j] ?? "kort", b, h)) {
      const [a, c] = dwars(zijde) as [Zijde, Zijde];
      const begin = aantal(a) * ts;
      const vrij = (zijde === "links" || zijde === "rechts" ? h : b) - begin - aantal(c) * ts;
      // MR2: hoogte = de som van de niveaus eronder − p; lengte = de vrije lengte; beide naar beneden op 0,5 (H1.1)
      const lengte = rondKarton(vrij, "in");
      const hoogte = rondKarton(onder[j]! - p, "in");
      uit.push({ zijde, niveau: j, lengte, hoogte, vrij, afstand: aantal(zijde) * ts, begin, papier: { lengte: lengte + 2 * 8, breedte: 2 * hoogte + t } });
    }
  }
  return uit;
}
