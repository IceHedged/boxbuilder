// Bouwplan 0.8.4, EX2: de keuzes van het exportscherm, onthouden in localStorage.

export type Regel = "handleiding" | "grijsbord" | "papier" | "print" | "uitslagen";
export interface Keuzes {
  aan: Record<Regel, boolean>;
  handleiding: { voorblad: boolean; snijoverzicht: boolean; uitleg: boolean };
  /** papiersoorten (id) die uit staan */
  papierUit: string[];
  print: { grijsbord: boolean; papier: boolean };
}
export const SLEUTEL = "bound.boxbuilder.export";
const STANDAARD: Keuzes = {
  aan: { handleiding: true, grijsbord: true, papier: true, print: false, uitslagen: false },
  handleiding: { voorblad: true, snijoverzicht: true, uitleg: true },
  papierUit: [],
  print: { grijsbord: true, papier: true },
};
export function lees(): Keuzes {
  try {
    const x = JSON.parse(globalThis.localStorage?.getItem(SLEUTEL) ?? "null") as Partial<Keuzes> | null;
    return x ? { ...STANDAARD, ...x, aan: { ...STANDAARD.aan, ...x.aan }, handleiding: { ...STANDAARD.handleiding, ...x.handleiding }, print: { ...STANDAARD.print, ...x.print } } : structuredClone(STANDAARD);
  } catch {
    return structuredClone(STANDAARD);
  }
}
