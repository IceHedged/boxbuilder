// Plan 0.7.2, deel G (FW8): het resultaat van Formaat wijzigen in de Bibliotheek bewaren.
import { Ontwerp } from "../kern/ontwerp";
import type { Patroon } from "../kern/patroon";
import { bewaarTekst } from "../kern/project";
import { kopieTitel, type FormaatResultaat } from "../kern/formaat";
import type { Bibliotheek, Item } from "./bibliotheek";
import { Versies } from "./versies";

/**
 * FW8: met `kopie` wordt het resultaat een nieuw patroon "<titel> <maat>"; zonder verandert het patroon zelf.
 * In dat geval maakt Bound eerst een versie van de huidige stand (N8). `bron` is het patroon waarvan het resultaat komt.
 */
export async function bewaarFormaat(bib: Bibliotheek, it: Item | null, bron: Patroon, r: FormaatResultaat, kopie: boolean): Promise<Item> {
  const d = Ontwerp.vanPatroon(r.patroon);
  if (kopie) {
    d.pattern.title = kopieTitel(bron, r.rug);
    d.pattern.status = "draft";
    return bib.nieuw(d);
  }
  if (!it) throw new Error("formaat: geen patroon in de Bibliotheek");
  await new Versies(bib).maak(it.name, bewaarTekst(bron));
  return bib.bewaar(d, it.name);
}
