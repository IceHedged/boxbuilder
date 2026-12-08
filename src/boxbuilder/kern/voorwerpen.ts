// H29, MD20, K7 (bouwplan 0.8.7, stap E): de voorwerpenlijst. Klein: naam, vorm, lengte, breedte, hoogte; bewaard in de
// bibliotheek, naast de materiaalprofielen (voorwerpen.json). Een uitsnede bewaart een kopie van de maten, niet alleen
// het id (IZ5). Zuiver: geen DOM, geen bestanden.
import { z } from "zod";
import type { Voorwerp } from "./bouwstenen/uitsnede";

/** K7, IZ5: de standaardlijst: het flesje van de Magneetdoos met inzet (29.8). */
export const STANDAARD_VOORWERPEN: readonly Voorwerp[] = [{ id: "flesje", naam: "Flesje", vorm: "afgerond", l: 120, b: 40, h: 24 }];

const positief = z.number().positive();

/** MD20: het schema van voorwerpen.json. */
export const voorwerpenSchema = z.object({
  versie: z.literal(1),
  voorwerpen: z.array(
    z.object({
      id: z.string().min(1),
      naam: z.string().max(80),
      vorm: z.enum(["rechthoek", "afgerond", "cirkel", "ovaal", "veelhoek"]),
      l: positief,
      b: positief,
      h: positief,
    }),
  ),
});

/** MD20: voorwerpen.json lezen; geen of een fout bestand geeft de standaardlijst. */
export function leesVoorwerpen(tekst: string | null): Voorwerp[] {
  if (!tekst) return [...STANDAARD_VOORWERPEN];
  try {
    const r = voorwerpenSchema.safeParse(JSON.parse(tekst));
    return r.success ? r.data.voorwerpen : [...STANDAARD_VOORWERPEN];
  } catch {
    return [...STANDAARD_VOORWERPEN];
  }
}

export function schrijfVoorwerpen(lijst: readonly Voorwerp[]): string {
  return JSON.stringify({ versie: 1, voorwerpen: lijst }, null, 2);
}
