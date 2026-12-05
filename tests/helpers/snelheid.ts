// Plan 0.7, 3.4: de snelheidsdoelen zijn tests. Lokaal gelden de grenzen van het plan. Op CI (GitHub zet CI=true)
// verschillen de gedeelde runners veel: de kern (vitest) was 1,2 tot 1,5 keer zo traag, de app in de browser
// (Playwright) 1,4 tot 2,9 keer (runs #48–#51). Daar geldt de grens × 1,5 (kern) of × 3 (browser); besluit 28 nov 2026.
// Release 0.8.4 (5 dec 2026, besluit van de gebruiker): de kern op CI × 2,5. Dezelfde commit deed de zware tests in
// 92, 135 en 145 s (0.8.3: 69 s; lokaal 0.8.3 en 0.8.4 even snel); het stappenblad had tot 1,67 × de grens nodig.
const OP_CI = Boolean(process.env.CI);
export const CI_FACTOR = OP_CI ? 2.5 : 1;
export const CI_FACTOR_BROWSER = OP_CI ? 3 : 1;
/** De grens van het plan in ms voor een test van de kern; op CI × 2,5. */
export const grens = (ms: number): number => ms * CI_FACTOR;
/** De grens van het plan in ms voor een meting in de app (Playwright); op CI × 3. */
export const grensBrowser = (ms: number): number => ms * CI_FACTOR_BROWSER;
