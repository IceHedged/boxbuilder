// H27, 27.35 FA23 (0.9.12): de verhouding van een vak in een romp van de opbouw. Een romp op de rand is vaak smal: het
// schot over haar lange zijde geeft vakken tot 1 : 10. Licht bestand (geen regels, geen DOM).
import type { Ontwerp } from "../../kern/ontwerp";
import { heeftOpbouw, opbouwVan } from "./opbouw";

/** FA23, V4: in een romp op de rand van een opbouw mag een vak 1 : 10 zijn (elders 1 : 4). */
export const VAKVERHOUDING = 10;

/** FA23: de eigen verhouding van een romp op de rand; een vastgezette vmax die groter is, gaat voor. De standaard (GG1), de doos zelf en de romp onder de doos: undefined. */
export function rompVakregels(o: Pick<Ontwerp, "modulair" | "instellingen">, romp: string): { vmax: number } | undefined {
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  if (!heeftOpbouw(o) || !k || romp === ob.onder || !("op" in k.plaats)) return undefined;
  return { vmax: Math.max(VAKVERHOUDING, o.instellingen.vmax ?? 0) };
}
