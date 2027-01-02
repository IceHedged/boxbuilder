// KaftCraft, KC:GA3, KC:GA4: de garens. Een garenlade.js van `garen_scan.py` is tekst: lezen als JSON, nooit uitvoeren.
import { z } from "zod";

/** KC:GA4: dikte > 0 en beide beelden zijn een data-URL van JPEG of PNG. */
const beeld = z.string().regex(/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/);
const positief = z.number().positive();
const garenSchema = z.object({
  id: z.string().min(1).max(40),
  naam: z.string().max(120),
  /** De naam van de scan. */
  bron: z.string().max(200).default(""),
  /** mm */
  dikte: positief.max(20),
  /** S, Z of "vlecht". */
  twijn: z.string().max(20).default(""),
  twijnhoek: z.number().finite().nullish(),
  spoed: z.number().finite().nullish(),
  /** Zoveel mm garen laat het beeld zien. */
  lengte: positief,
  beeld,
  normaal: beeld,
});
export type Garen = z.infer<typeof garenSchema>;

const BEGIN = "GARENLADE";
/** De JSON in de tekst: een kaal JSON-bestand, of wat achter `window.GARENLADE =` staat. */
function json(tekst: string): unknown {
  const i = tekst.indexOf(BEGIN);
  const ruw = i < 0 ? tekst : tekst.slice(tekst.indexOf("=", i) + 1);
  return JSON.parse(ruw.trim().replace(/;\s*$/, ""));
}
/** De garens uit de tekst; een garen dat niet klopt, telt als `overgeslagen`. null = geen garenlade. */
export function leesGarenlade(tekst: string): { garens: Garen[]; overgeslagen: number } | null {
  let data: unknown;
  try {
    data = json(tekst);
  } catch {
    return null;
  }
  const lijst = data && typeof data === "object" && "garens" in data ? data.garens : null;
  if (!Array.isArray(lijst)) return null;
  const gelezen = lijst.map((g) => garenSchema.safeParse(g));
  const garens = gelezen.flatMap((g) => (g.success ? [g.data] : []));
  return { garens, overgeslagen: gelezen.length - garens.length };
}
export const schrijfGarenlade = (garens: readonly Garen[]): string => JSON.stringify({ versie: 1, garens });
/** Nieuwe garens achteraan; een garen met hetzelfde nummer vervangt het oude. */
export function voegGarensSamen(oud: readonly Garen[], nieuw: readonly Garen[]): Garen[] {
  const uit = [...oud];
  for (const g of nieuw) {
    const i = uit.findIndex((q) => q.id === g.id);
    if (i < 0) uit.push(g);
    else uit[i] = g;
  }
  return uit;
}
/** Het garen van het ontwerp; bestaat het nummer niet (meer), dan het eerste. */
export const garenVan = (garens: readonly Garen[], id: string): Garen | undefined => garens.find((g) => g.id === id) ?? garens[0];
