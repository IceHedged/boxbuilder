// Plan 0.7.1, 4.5 (WI1, WI2): de instellingen van de wikkel in `<naam>_wikkel.json` naast het patroon. Het patroonbestand
// zelf verandert niet (WB4). Hier alleen de vorm en het lezen; het bestandssysteem zit in src/stab/wikkel/bewaren.ts.
import type { Rugkant } from "./afbeelding";
import type { AfbeeldingsBronId, Boek, StempelPlaats } from "./formaat";
import { VELLEN_STANDAARD, geldigAantalVellen } from "./vellen";

/** Plan 0.7.2, WV2, WV8: de keuze van één vak op een gemengd vel. `null` = de standaard (het geladen patroon, zijn naam, zijn bron).
 * Het bestand bewaart de patroonnaam, niet een kopie van het patroon. */
export interface VakKeuze {
  patroon: string | null;
  naam: string | null;
  jp: string | null;
  bron: AfbeeldingsBronId | null;
}
export const leegVak = (): VakKeuze => ({ patroon: null, naam: null, jp: null, bron: null });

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
  /** Plan 0.7.2 (WV8): een oud bestand zonder deze velden krijgt de standaard. */
  stempel: StempelPlaats;
  vellen: number;
  gemengd: boolean;
  vakken: VakKeuze[];
  /** WD1, WD12: dubbelzijdig, met de naaivolgorde binnenin. */
  dubbelzijdig: boolean;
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
  stempel: "boven",
  vellen: VELLEN_STANDAARD,
  gemengd: false,
  vakken: [],
  dubbelzijdig: false,
});

const KANTEN = ["onder", "boven", "links", "rechts"];
const BRONNEN = ["patroon", "eigen", "geen"];
const PLAATSEN = ["boven", "onder", "geen"];

const tekstOfNull = (v: unknown): string | null => (typeof v === "string" ? v : null);
function leesVakken(v: unknown): VakKeuze[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => {
    const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
    return { patroon: tekstOfNull(o.patroon), naam: tekstOfNull(o.naam), jp: tekstOfNull(o.jp), bron: BRONNEN.includes(String(o.bron)) ? (o.bron as AfbeeldingsBronId) : null };
  });
}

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
    stempel: PLAATSEN.includes(s("stempel", "")) ? (o.stempel as StempelPlaats) : standaard.stempel,
    vellen: typeof o.vellen === "number" && geldigAantalVellen(o.vellen) ? o.vellen : standaard.vellen,
    gemengd: b("gemengd", standaard.gemengd),
    vakken: leesVakken(o.vakken),
    dubbelzijdig: b("dubbelzijdig", standaard.dubbelzijdig),
  };
}

export const schrijfInstellingen = (i: WikkelBestand): string => JSON.stringify(i, null, 2);
