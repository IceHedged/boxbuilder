// H16.2, FA36 (0.9.12): het linnen van een vaste strook in een hoek (`LinnenScharnier.vast`, vlak "scharnier.hoek"). Zo'n strook kan ontstaan door alleen
// een andere maat; dan is er nog geen laag voor haar vlak. Zij is linnen tot de gebruiker iets anders kiest (zoals de stroken van
// een kast, N34). Zuiver, geen DOM, geen import van de regels.
import type { Bekledingslaag, Ontwerp } from "../ontwerp";

/** FA36: het vlak van een vaste strook: "scharnier.hoek", "scharnier.hoek2" … */
export const isVasteStrook = (vlakId: string): boolean => /^scharnier\.hoek\d*$/.test(vlakId);

type Papieren = Pick<Ontwerp, "bekleding" | "papiersoorten">;

/** De laag die dit vlak zelf noemt: de laatste (H16.2). */
export const eigenLaag = (o: Papieren, vlakId: string): Bekledingslaag | undefined => (o.bekleding ?? []).filter((b) => b.vlakken === vlakId).at(-1);

/** De laag van een vaste strook zonder eigen keuze: linnen; undefined als het ontwerp (nog) geen linnen heeft. */
export function linnenLaag(o: Papieren, vlakId: string): Bekledingslaag | undefined {
  const linnen = o.papiersoorten?.find((p) => p.soort === "linnen");
  return linnen && { vlakken: vlakId, methode: "automatisch", papier: linnen.id };
}

/** FA36: waarvan een vaste strook is: de keuze van de gebruiker, anders linnen; null: geen strook ("niet bekleden"). */
export function soortVanStrook(o: Papieren, vlakId: string): "linnen" | "papier" | null {
  const laag = eigenLaag(o, vlakId) ?? linnenLaag(o, vlakId);
  if (!laag?.papier) return null;
  return o.papiersoorten?.find((p) => p.id === laag.papier)?.soort === "linnen" ? "linnen" : "papier";
}
