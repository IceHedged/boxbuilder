// Plan 0.7.1, 4.5 (WI1, WI2): de instellingen van de wikkel in `<naam>_wikkel.json` naast het patroon. Het patroonbestand
// zelf verandert niet (WB4). Hier alleen de vorm en het lezen; het bestandssysteem zit in src/stab/wikkel/bewaren.ts.
import type { Rugkant } from "./afbeelding";
import type { AfbeeldingsBronId, Boek } from "./formaat";

export interface WikkelBestand {
  formaat: string;
  naam: string;
  jp: string;
  merk: string;
  bron: AfbeeldingsBronId;
  rugkant: Rugkant;
  voorkantRechts: boolean;
  snijlijnen: boolean;
  /** WA5: de naam van de kopie van de eigen afbeelding naast het patroon (`<naam>_wikkel.<ext>`), of null. */
  afbeelding: string | null;
}

/** WE2: de eerste keer "Atelier Zadoks"; daarna de laatst gebruikte merknaam (V3: per patroon, de laatste waarde als standaard). */
export const STANDAARD_MERK = "Atelier Zadoks";
const MERK = "bound.wikkel.merk";
export const laatsteMerk = (): string => globalThis.localStorage?.getItem(MERK) || STANDAARD_MERK;
export const onthoudMerk = (m: string) => {
  if (m.trim()) globalThis.localStorage?.setItem(MERK, m.trim());
};

/** WI2, WE2, WE6: de standaard voor een patroon zonder bestand. */
export const standaardInstellingen = (boek: Boek, formaat: string, merk = laatsteMerk()): WikkelBestand => ({
  formaat,
  naam: boek.titel,
  jp: boek.jpNaam ?? "",
  merk,
  bron: "patroon",
  rugkant: "onder",
  voorkantRechts: true,
  snijlijnen: true,
  afbeelding: null,
});

const KANTEN = ["onder", "boven", "links", "rechts"];
const BRONNEN = ["patroon", "eigen", "geen"];

/** Leest het bestand; wat ontbreekt of niet klopt valt terug op de standaard (een kapot bestand blokkeert Export niet). */
export function leesInstellingen(tekst: string, standaard: WikkelBestand): WikkelBestand {
  let o: Record<string, unknown>;
  try {
    o = JSON.parse(tekst) as Record<string, unknown>;
  } catch {
    return standaard;
  }
  const s = (k: string, d: string) => (typeof o[k] === "string" ? (o[k] as string) : d);
  const b = (k: string, d: boolean) => (typeof o[k] === "boolean" ? (o[k] as boolean) : d);
  return {
    formaat: s("formaat", standaard.formaat),
    naam: s("naam", standaard.naam),
    jp: s("jp", standaard.jp),
    merk: s("merk", standaard.merk),
    bron: BRONNEN.includes(s("bron", "")) ? (o.bron as AfbeeldingsBronId) : standaard.bron,
    rugkant: KANTEN.includes(s("rugkant", "")) ? (o.rugkant as Rugkant) : standaard.rugkant,
    voorkantRechts: b("voorkantRechts", standaard.voorkantRechts),
    snijlijnen: b("snijlijnen", standaard.snijlijnen),
    afbeelding: typeof o.afbeelding === "string" ? o.afbeelding : null,
  };
}

export const schrijfInstellingen = (i: WikkelBestand): string => JSON.stringify(i, null, 2);
