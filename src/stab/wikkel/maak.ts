// Plan 0.7.1: de instellingen van de wikkel + de uitgebreide instance van een maat → bron, SVG en PDF.
// Gebruikt door het deel Wikkel in Export (voorbeeld) en door de export zelf (PDF).
import { eigenBron, geenBron, type EigenAfbeelding } from "../../gedeeld/wikkel/afbeelding";
import type { AfbeeldingsBron, WikkelFormaat } from "../../gedeeld/wikkel/formaat";
import type { WikkelBestand } from "../../gedeeld/wikkel/instellingen";
import { maakWikkelPdf, type WikkelLetterLader } from "../../gedeeld/wikkel/pdf";
import { zoekFormaten } from "../../gedeeld/wikkel/register";
import { maakVelSvg } from "../../gedeeld/wikkel/svg";
import type { Instance } from "../kern/patroon";
import { boekVan } from "./boek";
import { patroonBron } from "./bron-patroon";

/** Het formaat dat bij deze maat past (WZ7: het gekozen formaat als er meer zijn, anders het eerste). */
export const formaatVoor = (maat: number, id?: string): WikkelFormaat | null => {
  const l = zoekFormaten(boekVan("", maat));
  return l.find((f) => f.id === id) ?? l[0] ?? null;
};

/** WB3: de afbeeldingsbron die bij de instellingen hoort. */
export function bronVoor(inst: Instance, i: WikkelBestand, eigen: EigenAfbeelding | null): AfbeeldingsBron {
  if (i.bron === "eigen" && eigen) return eigenBron(eigen, i.rugkant);
  if (i.bron === "patroon") return patroonBron(inst);
  return geenBron;
}

const instellingen = (i: WikkelBestand) => ({ merk: i.merk, binding: i.naam, jp: i.jp, voorkantRechts: i.voorkantRechts, snijlijnen: i.snijlijnen });

/** WE7: het vel voor het voorbeeld (hetzelfde SVG als in de PDF, behalve dat een PNG of JPG hier als beeld erin staat). */
export function voorbeeldSvg(f: WikkelFormaat, inst: Instance, i: WikkelBestand, eigen: EigenAfbeelding | null): string {
  const bron = bronVoor(inst, i, eigen);
  return maakVelSvg(f, { ...instellingen(i), afbeelding: bron.teken(f, i.voorkantRechts, "voorbeeld") });
}

/** WE9, WP1: de PDF. */
export function wikkelPdf(f: WikkelFormaat, inst: Instance, i: WikkelBestand, eigen: EigenAfbeelding | null, titel: string, onderwerp: string, letters?: WikkelLetterLader): Promise<Uint8Array> {
  return maakWikkelPdf(f, instellingen(i), bronVoor(inst, i, eigen), titel, onderwerp, letters);
}

/** Het vel zoals de PDF het neemt (voor het afdrukken, WK2): SVG-pagina A4 staand. */
export const afdrukSvg = (f: WikkelFormaat, inst: Instance, i: WikkelBestand, eigen: EigenAfbeelding | null): string => voorbeeldSvg(f, inst, i, eigen);
