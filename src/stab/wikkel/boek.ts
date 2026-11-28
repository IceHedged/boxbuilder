// Plan 0.7.1, 3.3: patroon + maat → "boek" voor het register (WZ1).
import type { Boek } from "../../gedeeld/wikkel/formaat";

/** Het schema van S2 heeft geen veld voor een Japanse naam; die blijft leeg (WE2). */
export function boekVan(titel: string, rugmaat: number, jpNaam?: string): Boek {
  return { binding: "steek", titel, rugmaat, ...(jpNaam ? { jpNaam } : {}) };
}
