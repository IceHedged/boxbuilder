// Plan 0.7, 3.4: de snelheidsdoelen zijn tests. Lokaal gelden de grenzen van het plan. Op CI (GitHub zet CI=true)
// verschillen de gedeelde runners veel: de kern (vitest) was 1,2 tot 1,5 keer zo traag, de app in de browser
// (Playwright) 1,4 tot 2,9 keer (runs #48–#51). Daar geldt de grens × 1,5 (kern) of × 3 (browser); besluit 28 nov 2026.
const OP_CI = Boolean(process.env.CI);
export const CI_FACTOR = OP_CI ? 1.5 : 1;
export const CI_FACTOR_BROWSER = OP_CI ? 3 : 1;
/** De grens van het plan in ms voor een test van de kern; op CI × 1,5. */
export const grens = (ms: number): number => ms * CI_FACTOR;
/** De grens van het plan in ms voor een meting in de app (Playwright); op CI × 3. */
export const grensBrowser = (ms: number): number => ms * CI_FACTOR_BROWSER;
