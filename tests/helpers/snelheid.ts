// Plan 0.7, 3.4: de snelheidsdoelen zijn tests. Lokaal gelden de grenzen van het plan; op CI (GitHub zet CI=true)
// is de gedeelde runner 1,4 tot 2 keer zo traag, dus daar geldt de grens × 1,5 (besluit 28 nov 2026).
export const CI_FACTOR = process.env.CI ? 1.5 : 1;
/** De grens van het plan in ms, op CI × 1,5. */
export const grens = (ms: number): number => ms * CI_FACTOR;
