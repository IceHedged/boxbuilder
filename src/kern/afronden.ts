// H1.1: de kern rekent exact; afronden gebeurt op één plaats, aan het eind.

/** H1.1: ín = past ergens in (naar beneden), óm = past ergens om (naar boven). */
export type Afronding = "in" | "om" | "overig";

// H1.1: kartonmaten naar 0,5.
const STAP = 0.5;
// Rekenruis van drijvende komma (bijv. 65,99999999) is geen maat.
const RUIS = 1e-9;

export function rondKarton(maat: number, soort: Afronding): number {
  const stappen = maat / STAP;
  switch (soort) {
    case "in": // H1.1: kraag, inzetbakje, schot → naar beneden
      return Math.floor(stappen + RUIS) * STAP;
    case "om": // H1.1: deksel, huls → naar boven
      return Math.ceil(stappen - RUIS) * STAP;
    case "overig": // H1.1: dichtstbijzijnde 0,5
      return Math.round(stappen) * STAP;
  }
}
