// 0.9.5, stap H (paginacontrole; V443, FP3, LN1, BC12): de tekstsleutel van het vlak in de titel van een vel (vellen,
// aftekentekening, paneel Papier, Export). Geen DOM.
import type { PapierDeel } from "../papier";

/** LN1: de strook van een wand van een losse bak heeft de wand in haar id; haar naam is die van de strook in de doos. */
export const vlakZonderBlok = (id: string) => id.replace(/^spiegel\.strook\.[^.]+\.(voor|achter|links|rechts)\.(boven|onder)\.binnen$/, "spiegel.strook.$1.$2.binnen");

/** V443, FP3: het vel van een ladeplank en van een frontplaat heet naar zijn plaat (niet "Legplanken", "Ladefront"). */
export function plaatSleutel(d: Pick<PapierDeel, "uitslag"> & { laag?: string }): string | undefined {
  // (LO1, V598, 0.9.6: het vel van de tussenbodem van het middendeel heet naar zijn vlak)
  if (d.uitslag?.naam === "ladeplank" && /^midden\./.test(d.uitslag.laag)) return undefined;
  if (d.uitslag?.naam === "ladeplank") return "onderdeel.ladeplank";
  if (d.uitslag?.naam !== "frontplaat") return undefined;
  const nr = /^lade(\d+)\./.exec(d.uitslag.laag);
  return nr ? `onderdeel.frontplaat${nr[1]}` : "onderdeel.frontplaatLade";
}
