// H22 (plan 0.5, hoofdstuk 6, N9): elk invulveld heeft een soort: maat (mm), aantal (heel getal, eenheid als woord)
// of hoek (graden). Geen DOM.
import type { TemplateId } from "./ontwerp";

export type VeldSoort = "maat" | "aantal" | "hoek";
export type Eenheid = "mm" | "lades" | "bakken" | "stuks" | "vakken" | "zijden" | "graden";

export interface Veld {
  soort: VeldSoort;
  eenheid: Eenheid;
}

// H22: aantallen per template; eenheid als woord, nooit "mm"
const AANTALLEN: Partial<Record<TemplateId, Record<string, Eenheid>>> = {
  o5: { n: "lades" },
  d2: { n: "lades" },
  bakkentoren: { n: "bakken" },
  chitsuA: { aantal: "stuks" },
  chitsuB: { aantal: "stuks" },
  chitsuC: { aantal: "stuks" },
  chitsu: { aantal: "stuks" },
  veelhoek: { n: "zijden" },
} as Partial<Record<TemplateId, Record<string, Eenheid>>>;

export function veldSoort(template: TemplateId, naam: string): Veld {
  const eenheid = AANTALLEN[template]?.[naam];
  if (eenheid) return { soort: "aantal", eenheid };
  return { soort: "maat", eenheid: "mm" };
}

/** H22: is de parameter een aantal (groep "Aantal", boven de maten)? */
export function isAantal(template: TemplateId, naam: string): boolean {
  return veldSoort(template, naam).soort === "aantal";
}
