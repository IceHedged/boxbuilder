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

/** Een id uit de naam: kleine letters, streepjes; bestaat het al, dan -2, -3 … */
function nieuwId(lijst: readonly Voorwerp[], naam: string): string {
  const basis =
    naam
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "voorwerp";
  let id = basis;
  for (let i = 2; lijst.some((v) => v.id === id); i++) id = `${basis}-${i}`;
  return id;
}

/** MU38: een cirkel is rond: lengte = breedte (de grootste). */
const rond = (v: Voorwerp): Voorwerp => (v.vorm === "cirkel" && v.l !== v.b ? { ...v, l: Math.max(v.l, v.b), b: Math.max(v.l, v.b) } : v);

/** MU38: een voorwerp toevoegen (een eigen id). */
export function voegVoorwerpToe(lijst: readonly Voorwerp[], v: Omit<Voorwerp, "id">): Voorwerp[] {
  return [...lijst, rond({ id: nieuwId(lijst, v.naam), ...v })];
}

/** MU38: een voorwerp wijzigen; het id blijft (een uitsnede bewaart een kopie van de maten, IZ5). */
export function wijzigVoorwerp(lijst: readonly Voorwerp[], id: string, velden: Partial<Omit<Voorwerp, "id">>): Voorwerp[] {
  return lijst.map((v) => (v.id === id ? rond({ ...v, ...velden }) : v));
}

/** MU38: een voorwerp verwijderen (de uitsnedes houden hun kopie). */
export function verwijderVoorwerp(lijst: readonly Voorwerp[], id: string): Voorwerp[] {
  return lijst.filter((v) => v.id !== id);
}
