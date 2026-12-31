// Bouwplan 0.8.4, EX2: de keuzes van het exportscherm, onthouden in localStorage.
import { STANDAARD_KEUZES, type CricutKeuzes } from "../../kern/cricut/soorten";

export type Regel = "handleiding" | "kobo" | "cricut" | "grijsbord" | "papier" | "print" | "uitslagen";
export interface Keuzes {
  aan: Record<Regel, boolean>;
  handleiding: { voorblad: boolean; snijoverzicht: boolean; uitleg: boolean };
  /** papiersoorten (id) die uit staan */
  papierUit: string[];
  print: { grijsbord: boolean; papier: boolean };
  /** H25.14: de handleiding voor de Kobo, staand en liggend */
  kobo: { staand: boolean; liggend: boolean };
  /** H25.15 (6.3, CI11, CM6, CR11): de keuzes van de regel Cricut; de regel zelf staat standaard uit (CR13) */
  cricut: CricutKeuzes;
}
export const SLEUTEL = "bound.boxbuilder.export";
const STANDAARD: Keuzes = {
  aan: { handleiding: true, kobo: false, cricut: false, grijsbord: true, papier: true, print: false, uitslagen: false },
  handleiding: { voorblad: true, snijoverzicht: true, uitleg: true },
  papierUit: [],
  print: { grijsbord: true, papier: true },
  kobo: { staand: true, liggend: false },
  cricut: STANDAARD_KEUZES,
};
/** Een oud bewaard object mist de nieuwe velden: elk onderdeel wordt met de standaard samengevoegd (ook per materiaal). */
export function lees(): Keuzes {
  try {
    const x = JSON.parse(globalThis.localStorage?.getItem(SLEUTEL) ?? "null") as Partial<Keuzes> | null;
    return x ? { ...STANDAARD, ...x, aan: { ...STANDAARD.aan, ...x.aan }, handleiding: { ...STANDAARD.handleiding, ...x.handleiding }, print: { ...STANDAARD.print, ...x.print }, kobo: { ...STANDAARD.kobo, ...x.kobo }, cricut: { ...STANDAARD.cricut, ...x.cricut, materialen: { ...x.cricut?.materialen } } } : structuredClone(STANDAARD);
  } catch {
    return structuredClone(STANDAARD);
  }
}
