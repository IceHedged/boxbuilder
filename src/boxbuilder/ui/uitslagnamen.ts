// De namen van een uitslag (deel – laag), voor de weergave Uitslag en voor Export › Uitslagen (bouwplan 0.8.4, EX2).
import type { Sleutel } from "../../i18n";
import { t } from "../../i18n/taal.svelte";
import type { PapierDeel } from "../kern/papier";
import { vlakNaam } from "./namen";

/** Naam van een laag (kraagdoos) of een vlak. */
export function laagNaam(laag: string): string {
  const tekst = t(`uitslag.laag.${laag}` as Sleutel);
  return tekst === `uitslag.laag.${laag}` ? vlakNaam(laag) : tekst;
}

export function deelNaam(d: PapierDeel): string {
  const naam = d.uitslag!.naam;
  const tekst = t(`uitslag.deel.${naam}` as Sleutel);
  const basis = tekst === `uitslag.deel.${naam}` ? naam : tekst;
  // spiegels, schotpapier en fronten: de code of het nummer van het deel erbij
  return d.naam !== naam && !d.naam.startsWith(naam) ? `${basis} ${d.naam}` : basis;
}

export const uitslagTitel = (d: PapierDeel) => `${deelNaam(d)} – ${laagNaam(d.uitslag!.laag)}`;
