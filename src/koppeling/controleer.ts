// Plan 0.7, S7, N6 (BD4): bij het openen van een doos voor een boek kijkt Boxbuilder of de dikte van het boek in de
// Bibliotheek van de steekbinding veranderd is (een nieuwe dikte in het patroon, of een naaiproef met een gemeten dikte).
import type { Boekbron } from "../boxbuilder/kern/ontwerp";
import { Bibliotheek } from "../stab/bibliotheek/bibliotheek";
import { stabMappen } from "../stab/bibliotheek/tauri-bestanden";
import { leesPatroon } from "../stab/kern/patroon";
import { dikteVeranderd } from "./boekdoos";

/** De verandering, of null (gelijk, of het patroon is er niet meer). */
export async function controleerBoek(bron: Boekbron): Promise<{ was: number; nu: number } | null> {
  try {
    const m = await stabMappen();
    const bib = new Bibliotheek(m.fs, m.patronen);
    const it = await bib.item(bron.patroon);
    if (!it) return null;
    const r = leesPatroon(await bib.fs.lees(it.path));
    return r.ok ? dikteVeranderd(bron, r.patroon) : null;
  } catch {
    return null;
  }
}
