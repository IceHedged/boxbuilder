// Bouwplan 0.8.7, MU38, MD20, K7: de voorwerpenlijst staat in de bibliotheek, naast de materiaalprofielen (zoals die:
// localStorage; later voorwerpen.json in de map van de gebruiker). Bij de eerste start: de standaardlijst (het flesje).
import { leesVoorwerpen, schrijfVoorwerpen, verwijderVoorwerp, voegVoorwerpToe, wijzigVoorwerp } from "../kern/voorwerpen";
import type { Voorwerp } from "../kern/bouwstenen/inzet";

const SLEUTEL = "bound.boxbuilder.voorwerpen";

export const voorwerpen = $state({ lijst: leesVoorwerpen(globalThis.localStorage?.getItem(SLEUTEL) ?? null) });

function bewaar() {
  globalThis.localStorage?.setItem(SLEUTEL, schrijfVoorwerpen(voorwerpen.lijst));
}

/** MU38: toevoegen; geeft het nieuwe voorwerp. */
export function nieuwVoorwerp(v: Omit<Voorwerp, "id">): Voorwerp {
  voorwerpen.lijst = voegVoorwerpToe(voorwerpen.lijst, v);
  bewaar();
  return voorwerpen.lijst[voorwerpen.lijst.length - 1]!;
}

/** MU38: wijzigen. */
export function pasVoorwerpAan(id: string, velden: Partial<Omit<Voorwerp, "id">>): void {
  voorwerpen.lijst = wijzigVoorwerp(voorwerpen.lijst, id, velden);
  bewaar();
}

/** MU38: verwijderen. */
export function haalVoorwerpWeg(id: string): void {
  voorwerpen.lijst = verwijderVoorwerp(voorwerpen.lijst, id);
  bewaar();
}
