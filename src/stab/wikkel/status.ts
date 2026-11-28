// Plan 0.7.1, 4.1 (WZ1–WZ7): wanneer Export het deel Wikkel toont, en wat het vinkje doet. Zonder scherm, zodat het te testen is.
import type { WikkelFormaat } from "../../gedeeld/wikkel/formaat";
import { zoekFormaten } from "../../gedeeld/wikkel/register";
import { boekVan } from "./boek";

export interface WikkelStatus {
  /** WZ2, WZ3: ten minste één maat van het patroon heeft een formaat; anders toont Export niets. */
  zichtbaar: boolean;
  /** Per maat van het patroon de formaten die passen (alleen maten met een formaat). */
  perMaat: { maat: number; formaten: WikkelFormaat[] }[];
  /** WZ4: de maten waar de wikkel voor is. */
  maten: number[];
  /** WZ5: is een van die maten gekozen bij Maten? Zo niet: het vinkje is grijs, met de maat die gekozen moet worden. */
  gekozen: boolean;
  kiesMaat: number | null;
  /** WZ7: een keuzelijst "Formaat" alleen bij meer dan één formaat voor de eerste gekozen maat. */
  keuzelijst: boolean;
}

/** `maten`: alle maten van het patroon; `gekozen`: de maten die bij Maten aanstaan; `titel`: voor het boek. */
export function wikkelStatus(maten: number[], gekozen: number[], titel = ""): WikkelStatus {
  const perMaat = maten.map((maat) => ({ maat, formaten: zoekFormaten(boekVan(titel, maat)) })).filter((m) => m.formaten.length > 0);
  const geldig = perMaat.filter((m) => gekozen.includes(m.maat));
  return {
    zichtbaar: perMaat.length > 0,
    perMaat,
    maten: perMaat.map((m) => m.maat),
    gekozen: geldig.length > 0,
    kiesMaat: geldig.length ? null : (perMaat[0]?.maat ?? null),
    keuzelijst: (geldig[0]?.formaten.length ?? 0) > 1,
  };
}
