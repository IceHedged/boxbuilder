// H16.6, PZ3 (plan 0.6.1, N26): zijvlakken van karton die zichtbaar zijn maar bewust bij geen bekledingsvlak horen,
// per template, elk met een reden. Sleutel: "blok#index" (index uit vlakkenVan: doos 0 … 5 = +x, −x, +y, −y, +z, −z).
// Een plaatrand (een vierhoek met een zijde ≤ 3,5 mm) telt niet mee: die ligt onder de omslag van het vlak van de
// plaat (H3) of blijft een open kartonrand (H10, AF3).
import type { TemplateId } from "./ontwerp";

export interface Verborgen {
  zijvlak: string;
  reden: string;
}

const RUG = "binnenzijde van de rug K2: gedekt door de binnenscharnieren van linnen (g + 2 × 15 ≥ rugbreedte, H21)";

export const VERBORGEN: Partial<Record<TemplateId, Verborgen[]>> = {
  // 27.31, SI2, V607 (0.9.6): een blokje heeft een strook om de vier zijden; zijn onderkant staat op de tafel en blijft kaal
  modulair: [1, 2, 3, 4].map((i) => ({ zijvlak: `VJ${i}c#3`, reden: "onderkant van een voetje: staat op de tafel; de strook gaat alleen om de vier zijden (SI2)" })),
  o3: [{ zijvlak: "K2#4", reden: RUG }],
  o3a: [
    { zijvlak: "K2#4", reden: RUG },
    { zijvlak: "K1#2", reden: "rand van K1 rond de binnenbak (≤ 15 breed): gedekt door de omslag van kast.buiten (o = 15, H2.1)" },
  ],
};

/** PZ3: de sleutels van de bewust verborgen zijvlakken van een template. */
export function verborgenZijvlakken(template: TemplateId): Set<string> {
  return new Set((VERBORGEN[template] ?? []).map((v) => v.zijvlak));
}
