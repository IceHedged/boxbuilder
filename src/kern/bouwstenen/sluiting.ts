// H13: bouwsteen sluiting met pen en lus.

/** S1: standaardmaten van pen, lipje en lus. */
export const PEN = { lengte: 30, breedte: 7, dikte: 3 } as const;
export const LIPJE_BREEDTE = 8;
export const LUS_BREEDTE = 6;
/** S4: lijmvlak van het lipje ≥ 25. */
export const LIJMVLAK = 25;

/** S3: posities van de sluitingen langs een rand (afstand vanaf het begin). */
export function sluitingen(rand: number, aantal: "auto" | number = "auto"): number[] {
  // S3: rand ≤ 250: 2 sluitingen; > 250: 3
  const n = aantal === "auto" ? (rand <= 250 ? 2 : 3) : aantal;
  if (n === 1) return [rand / 2];
  // S3: afstand tot het eind 0,22 × lengte, minstens 30
  const eind = Math.max(0.22 * rand, 30);
  return Array.from({ length: n }, (_, i) => eind + ((rand - 2 * eind) * i) / (n - 1));
}

/** S4: vrije lengte lipje = afstand van de klepkant tot het midden van de lus + 12. */
export function vrijeLengte(afstandKlepkantLus: number): number {
  return afstandKlepkantLus + 12;
}

/** S5: lus: 2 sneden evenwijdig aan de rand. */
export function lus(pen: { breedte: number; dikte: number } = PEN, lusBreedte = LUS_BREEDTE) {
  return {
    afstandSneden: pen.breedte + 3,
    snedeLengte: lusBreedte + 1,
    hoogte: pen.dikte + 1,
  };
}
