// H27, 27.35 MO3, FA8 (0.9.12): het handvatschot: een doorlopend schot met de keuze "handvat". Het steekt boven de rand
// uit en heeft een greepgat. Dit bestand heeft het type en de maten; het bouwen volgt het voorbeeld van de losse wand
// (wand.ts). Geen DOM. Alle maten in mm.

/** MO3: de keuze "handvat" op een doorlopend schot van een ruimte. */
export interface Handvat {
  /** Het nummer van het doorlopende schot (0 = het schot tussen rij 1 en rij 2), zoals bij een losse wand. */
  schot: number;
  /** Zoveel steekt het schot boven de rand van de bak uit; ontbreekt: 40. */
  uitsteek?: number;
}

/**
 * MO3: de maten van het handvatschot: `uitsteek` 40 (25 tot en met 80); het greepgat 80 × 25 met ronde einden (straal
 * 12,5), 12 onder de bovenrand; de bovenhoeken rond (straal 12); twee lagen grijsbord. Is de bak smaller dan 110, dan
 * is het gat Wi − 30 breed; onder 50: geweigerd (`handvatSmal`).
 */
export const HANDVAT = { uitsteek: 40, uitsteekMin: 25, uitsteekMax: 80, gat: { lengte: 80, hoogte: 25, straal: 12.5, onderRand: 12 }, hoek: 12, lagen: 2, smal: 110, gatMarge: 30, min: 50 } as const;
