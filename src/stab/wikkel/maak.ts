// Plan 0.7.1: de instellingen van de wikkel + de uitgebreide instance van een maat → bron, SVG en PDF.
// Gebruikt door het deel Wikkel in Export (voorbeeld) en door de export zelf (PDF).
import { eigenBron, geenBron, type EigenAfbeelding } from "../../gedeeld/wikkel/afbeelding";
import type { BinnenGat, BinnenInhoud } from "../../gedeeld/wikkel/binnen";
import type { AfbeeldingsBron, WikkelFormaat } from "../../gedeeld/wikkel/formaat";
import { leegVak, type VakKeuze, type WikkelBestand } from "../../gedeeld/wikkel/instellingen";
import { maakWikkelPdf, type PdfVak, type WikkelLetterLader } from "../../gedeeld/wikkel/pdf";
import { zoekFormaten } from "../../gedeeld/wikkel/register";
import { maakVelSvg, type VakInhoud } from "../../gedeeld/wikkel/svg";
import { aantalVakken } from "../../gedeeld/wikkel/vel";
import { holesOf, type Instance } from "../kern/patroon";
import { korteVorm, write, type Taal } from "../kern/reeks";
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

const instellingen = (i: WikkelBestand) => ({ merk: i.merk, binding: i.naam, jp: i.jp, voorkantRechts: i.voorkantRechts, snijlijnen: i.snijlijnen, stempel: i.stempel, vellen: i.vellen });

export type ZoekPatroon = (patroon: string) => Instance | null;

/** WV8: een vak met een patroon dat niet meer bestaat. De melding: "Patroon <naam> bestaat niet meer. Vak <n> gebruikt het geladen patroon." */
export interface VakMelding {
  vak: number;
  naam: string;
}

/** WV3: één vak in alle vakken zetten (een kopie per vak). */
export const vakkenKopieer = (vakken: VakKeuze[], van: number, aantal: number): VakKeuze[] => Array.from({ length: aantal }, () => ({ ...(vakken[van] ?? leegVak()) }));

/** WV2: de inhoud van elk vak. Een vak zonder keuze krijgt het geladen patroon (WV3); een verdwenen patroon ook, met een melding (WV8).
 * `zoek` geeft de uitgebreide instance (maat 99) van een patroon uit de Bibliotheek, of null. */
export function gemengdeBronnen(f: WikkelFormaat, geladen: Instance, i: WikkelBestand, eigen: EigenAfbeelding | null, zoek: (patroon: string) => Instance | null): { vakken: PdfVak[]; meldingen: VakMelding[] } {
  const meldingen: VakMelding[] = [];
  const vakken = Array.from({ length: aantalVakken(f) }, (_, n) => {
    const k = i.vakken[n] ?? leegVak();
    const gevonden = k.patroon ? zoek(k.patroon) : null;
    if (k.patroon && !gevonden) meldingen.push({ vak: n + 1, naam: k.patroon });
    const inst = gevonden ?? geladen;
    return {
      binding: k.naam ?? (gevonden ? gevonden.title : i.naam),
      jp: k.jp ?? (gevonden ? "" : i.jp),
      bron: bronVoor(inst, { ...i, bron: k.bron ?? i.bron }, eigen),
    };
  });
  return { vakken, meldingen };
}

/** Voor het voorbeeld: dezelfde vakken als SVG-inhoud. */
export function gemengdeVakken(f: WikkelFormaat, geladen: Instance, i: WikkelBestand, eigen: EigenAfbeelding | null, zoek: (patroon: string) => Instance | null): { vakken: VakInhoud[]; meldingen: VakMelding[] } {
  const { vakken, meldingen } = gemengdeBronnen(f, geladen, i, eigen, zoek);
  return { vakken: vakken.map((v) => ({ binding: v.binding, jp: v.jp, afbeelding: v.bron.teken(f, i.voorkantRechts, "voorbeeld") })), meldingen };
}

/** WE7: het vel voor het voorbeeld (hetzelfde SVG als in de PDF, behalve dat een PNG of JPG hier als beeld erin staat). */
export function voorbeeldSvg(f: WikkelFormaat, inst: Instance, i: WikkelBestand, eigen: EigenAfbeelding | null, zoek?: ZoekPatroon): string {
  const bron = bronVoor(inst, i, eigen);
  const { vellen: _vellen, ...inh } = instellingen(i);
  const vakken = i.gemengd && zoek ? gemengdeVakken(f, inst, i, eigen, zoek).vakken : undefined;
  return maakVelSvg(f, { ...inh, afbeelding: bron.teken(f, i.voorkantRechts, "voorbeeld"), ...(vakken ? { vakken } : {}) });
}

/** WD4, WD5, WD8: de stappen in de korte vorm, uit de kern (K1), in de taal van Export, voor elk vak van zijn eigen patroon.
 * `verborgenKnoop`: zoals bij Export. Elk vak zonder keuze, of met een verdwenen patroon, krijgt de reeks van het geladen patroon. */
export interface BinnenOpties {
  taal: Taal;
  /** i18n-tekst van de titel in de taal van Export ("Naaivolgorde" / "Sewing order"). */
  titel: string;
  /** GS7: "kop" en "staart" in de taal van Export (i18n: `wikkel.binnenKop`, `wikkel.binnenStaart`). */
  kop: string;
  staart: string;
  verborgenKnoop: boolean;
}

export function binnenInhoud(f: WikkelFormaat, geladen: Instance, i: WikkelBestand, o: BinnenOpties, zoek?: ZoekPatroon): Omit<BinnenInhoud, "voorkantRechts"> {
  const stappen = (inst: Instance) => korteVorm(write(o.verborgenKnoop && !inst.hidden_knot ? { ...inst, hidden_knot: true } : inst), o.taal);
  // GS9: de gaten en hun nummers van het ponssjabloon (holesOf van het uitgebreide patroon); geen eigen berekening in gedeeld/wikkel
  const gaten = (inst: Instance): BinnenGat[] => [...holesOf(inst)].map(([nummer, [x, d]]) => ({ nummer, x, d }));
  const vak = (inst: Instance) => ({ stappen: stappen(inst), gaten: gaten(inst), rug: inst.spine });
  const vakken = Array.from({ length: aantalVakken(f) }, (_, n) => {
    const k = i.vakken[n];
    const gevonden = i.gemengd && zoek && k?.patroon ? zoek(k.patroon) : null;
    return vak(gevonden ?? geladen);
  });
  return { titel: o.titel, kop: o.kop, staart: o.staart, vakken };
}

/** WE9, WP1, WV1, WV2: de PDF. */
export function wikkelPdf(f: WikkelFormaat, inst: Instance, i: WikkelBestand, eigen: EigenAfbeelding | null, titel: string, onderwerp: string, letters?: WikkelLetterLader, zoek?: ZoekPatroon, binnen?: BinnenOpties): Promise<Uint8Array> {
  const vakken = i.gemengd && zoek ? gemengdeBronnen(f, inst, i, eigen, zoek).vakken : undefined;
  const b = i.dubbelzijdig && binnen ? binnenInhoud(f, inst, i, binnen, zoek) : undefined;
  return maakWikkelPdf(f, { ...instellingen(i), ...(vakken ? { vakken } : {}), ...(b ? { binnen: b } : {}) }, bronVoor(inst, i, eigen), titel, onderwerp, letters);
}

/** Het vel zoals de PDF het neemt (voor het afdrukken, WK2): SVG-pagina A4 staand. */
export const afdrukSvg = (f: WikkelFormaat, inst: Instance, i: WikkelBestand, eigen: EigenAfbeelding | null, zoek?: ZoekPatroon): string => voorbeeldSvg(f, inst, i, eigen, zoek);
