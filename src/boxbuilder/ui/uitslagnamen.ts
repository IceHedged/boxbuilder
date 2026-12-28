// De namen van een uitslag (deel – laag), voor de weergave Uitslag en voor Export › Uitslagen (bouwplan 0.8.4, EX2).
import type { Sleutel } from "../../i18n";
import { t } from "../../i18n/taal.svelte";
import type { PapierDeel } from "../kern/papier";
import { deelSleutel, lijmkantNoemen, plaatSleutel, velCode, zonderSoort } from "../kern/bekleding/velnaam";
import { namenMetRomp, vlakNaam } from "./namen";

/** Naam van een laag (kraagdoos) of een vlak. */
export function laagNaam(laag: string): string {
  const tekst = t(`uitslag.laag.${laag}` as Sleutel);
  return tekst === `uitslag.laag.${laag}` ? vlakNaam(laag) : tekst;
}

export function deelNaam(d: PapierDeel): string {
  const naam = d.uitslag!.naam;
  const tekst = t(deelSleutel(d, naam) as Sleutel);
  const basis = tekst === `uitslag.deel.${naam}` ? naam : tekst;
  // spiegels, schotpapier en fronten: de code of het nummer van het deel erbij
  // stap K (0.8.7): een deelnaam die zelf een uitslagdeel is ("kruis" van een binnenkruis) niet nog eens
  const eigen = t(`uitslag.deel.${d.naam}` as Sleutel) !== `uitslag.deel.${d.naam}` || /^[a-z]+\d*\./.test(d.naam);
  return d.naam !== naam && !d.naam.startsWith(naam) && !eigen ? `${basis} ${zonderSoort(velCode(d.naam, d.plaatCode))}` : basis;
}

/** V1004 (M1 van de nakijker na STOP 3): het paneel Papier noemt een deel zoals de PDF, in de taal van de app; zonder uitslag de code. */
export const paneelNaam = (d: PapierDeel): string => (d.uitslag ? deelNaam(d) : velCode(d.naam, d.plaatCode));

/** V999 (Z1): dezelfde naam op het snijvel; bij een vel dat niet gelijk is aan zijn spiegelbeeld met "lijmkant boven". */
export const snijvelNaam = (naam: string, d: PapierDeel): string => (lijmkantNoemen(d) ? t("afteken.lijmkant").replace("{naam}", () => naam) : naam);

/** 0.9.5 (V443, FP3): een ladeplank en een frontplaat heten naar hun plaat. */
export const velNaam = (d: PapierDeel): string => {
  const plaat = plaatSleutel(d);
  // RP5 (V592): bij meer rompen de romp ervoor ("Bak 1 · Ladeplank")
  return plaat ? (namenMetRomp({ blokken: [] })?.vlak(d.laag, () => t(plaat as Sleutel)) ?? t(plaat as Sleutel)) : laagNaam(d.uitslag!.laag);
};

export const uitslagTitel = (d: PapierDeel) => `${deelNaam(d)} – ${velNaam(d)}`;

/** H29, IZ16 (bouwplan 0.8.7): de naam van een inzet (Inzet, Inzet 2 …). */
export function inzetNaam(id: string): string {
  // RP5 (V592): bij meer rompen de romp ervoor ("Bak 2 · Inzet")
  return namenMetRomp({ blokken: [] })?.vlak(id, inzetKaal) ?? inzetKaal(id);
}
function inzetKaal(id: string): string {
  const nr = /^inzet(\d+)$/.exec(id);
  return nr ? t("onderdeel.inzet#").replace("{n1}", nr[1]!) : t("onderdeel.inzet");
}
