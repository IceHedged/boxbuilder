// H27, 27.18 (bouwplan 0.8.6, GP1, GP2, GP4, MD12): de grepen lipje en knop van een dekseltje, een klep en een lade.
// Alleen maten; geen DOM.
import type { DekGreep, KnopMaat } from "./boom";

/**
 * H27, GP2 (voorstel, besluit gebruiker): het lipje: een strook linnen van 15 breed en 60 lang, dubbel gevouwen (15 × 30):
 * 15 gelijmd onder het papier van de onderzijde en 15 vrij. Dikte 2l = 0,6 (dubbel linnen, M2).
 */
export const LIPJE = { breedte: 15, lengte: 60, lijm: 15, vrij: 15, dikte: 0.6 } as const;

/** H27, GP4 (voorstel, besluit gebruiker): de knop: doorsnee 10, hoogte 10. */
export const KNOP = { doorsnee: 10, hoogte: 10 } as const;

/** GP4, MD12: de maat van een knop; een maat die ontbreekt, is de standaard. */
export function knopMaat(k?: KnopMaat): { doorsnee: number; hoogte: number } {
  return { doorsnee: k?.doorsnee?.waarde ?? KNOP.doorsnee, hoogte: k?.hoogte?.waarde ?? KNOP.hoogte };
}

/** GP1, K8: de greep van een dekseltje of een klep; ontbreekt = het lipje. */
export const dekGreep = (g?: DekGreep): DekGreep => g ?? "lipje";
