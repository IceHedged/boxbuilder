// Bouwplan 0.9, H9, stap E (0.9.6): de eindmeting van de toren, de ladetoren en de zwenkdoos; de meting zelf en haar schakelaars: helpers/eindmeting.ts.
// Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { eindmeting } from "./helpers/eindmeting";
import { LADETORENS } from "./helpers/ladetorens";
import { TORENS } from "./helpers/torens";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";

eindmeting([
  ...TORENS.map(([n, m]) => ["toren", n, m] as [string, string, typeof m]),
  ...Object.entries(LADETORENS).map(([n, m]) => ["ladetoren", n, m] as [string, string, typeof m]),
  ...Object.entries(ZWENKDOZEN).map(([n, m]) => ["zwenk", n, m] as [string, string, typeof m]),
]);
