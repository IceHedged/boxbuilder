// De namen van een uitslag (deel – laag), voor de weergave Uitslag en voor Export › Uitslagen (bouwplan 0.8.4, EX2).
import type { Sleutel } from "../../i18n";
import { t } from "../../i18n/taal.svelte";
import type { PapierDeel } from "../kern/papier";
import { middenDeel, plaatSleutel } from "../kern/bekleding/velnaam";
import { namenMetRomp, vlakNaam } from "./namen";

/** Naam van een laag (kraagdoos) of een vlak. */
export function laagNaam(laag: string): string {
  const tekst = t(`uitslag.laag.${laag}` as Sleutel);
  return tekst === `uitslag.laag.${laag}` ? vlakNaam(laag) : tekst;
}

export function deelNaam(d: PapierDeel): string {
  const naam = d.uitslag!.naam;
  // LO1, V597 (0.9.6): een stuk van de strook van een romp gaat niet rondom
  const tekst = t(`uitslag.deel.${(d.uitslag!.scharnierWanden?.length ?? 4) < 4 ? "strookDeel" : middenDeel(d.uitslag!.laag, naam)}` as Sleutel);
  const basis = tekst === `uitslag.deel.${naam}` ? naam : tekst;
  // spiegels, schotpapier en fronten: de code of het nummer van het deel erbij
  // stap K (0.8.7): een deelnaam die zelf een uitslagdeel is ("kruis" van een binnenkruis) niet nog eens
  const eigen = t(`uitslag.deel.${d.naam}` as Sleutel) !== `uitslag.deel.${d.naam}` || /^[a-z]+\d*\./.test(d.naam);
  return d.naam !== naam && !d.naam.startsWith(naam) && !eigen ? `${basis} ${d.naam}` : basis;
}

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
