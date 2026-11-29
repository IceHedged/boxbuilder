// Plan 0.7.2, WV1: het aantal vellen in de wikkel-PDF, 1–20, standaard 1.
export const VELLEN_MIN = 1;
export const VELLEN_MAX = 20;
export const VELLEN_STANDAARD = 1;

export const geldigAantalVellen = (n: number): boolean => Number.isInteger(n) && n >= VELLEN_MIN && n <= VELLEN_MAX;

/** Het veld weigert een ongeldige invoer: dan blijft de oude waarde staan. */
export function kiesAantalVellen(invoer: string, oud: number): number {
  const n = Number(invoer.trim());
  return invoer.trim() !== "" && geldigAantalVellen(n) ? n : oud;
}
