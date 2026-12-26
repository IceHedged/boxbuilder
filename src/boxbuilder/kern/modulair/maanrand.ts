// H27.31, LO1, V625 (0.9.6, stap F; GP3, BK4, H3): het front van een lade met een halve maan is een prisma. Het
// buitenvel van de lade slaat om al zijn randen (de bovenrand, de twee koppen en de boog), maar `vlakIndexen` kent van een
// prisma alleen de twee kappen: de randen bleven grijs in 3D en in "Klaar", alsof daar karton kaal blijft.
// O-096-56 (0.9.7, stap C1; antwoord 8a; WS4): dit geldt voor elke modulaire doos met zo'n lade; eerst alleen voor de
// ladetoren. Geen DOM.
import type { Bekledingsvlak } from "../bekleding/vlakken";
import type { Blok3D } from "../ruimte";
import type { Ontwerp } from "../ontwerp";
import { vlakkenVan } from "../zicht";

/**
 * O-096-56 (0.9.7, stap C1; WS4, BK4): elke modulaire doos, ook een romp als losse doos in de handleiding (RP5). Een oude
 * kaart heeft geen lade met een halve maan.
 */
export function metMaanRanden(o: Pick<Ontwerp, "modulair">): boolean {
  return o.modulair !== undefined;
}

/** De randen (index uit `vlakkenVan`) van elk prisma waarvan dit vlak de randen bekleedt (`deel: "randen"`, H11.5), per blok. */
export function maanRanden(v: Bekledingsvlak, blokken: Blok3D[]): Map<string, number[]> {
  const perId = new Map(blokken.map((b) => [b.id, b]));
  const uit = new Map<string, number[]>();
  for (const z of v.blokken) {
    const b = z.deel === "randen" ? perId.get(z.id) : undefined;
    if (!b?.prisma) continue;
    const as = b.prisma.as;
    uit.set(b.id, vlakkenVan(b).filter((f) => Math.abs(f.eigen[as]!) < 0.99).map((f) => f.index));
  }
  return uit;
}

/**
 * LO1, V597, V626 (0.9.6, stap F): de voorrand van de zijwanden NC van het middendeel. Het buitenvel heeft daar geen omslag
 * (N54); de binnenstrook van het scharnier loopt eroverheen: de rand heeft de kleur van het linnen. De rand (index uit
 * `vlakkenVan` van het gesloten blok) per plaat van `linnenVoorrand`.
 */
export function linnenRanden(v: Bekledingsvlak, blokken: Blok3D[]): Map<string, number[]> {
  const uit = new Map<string, number[]>();
  for (const id of v.extra?.linnenVoorrand ?? []) {
    const b = blokken.find((x) => x.id === id);
    if (b) uit.set(id, vlakkenVan(b).filter((f) => f.normaal[2] > 0.99).map((f) => f.index));
  }
  return uit;
}
