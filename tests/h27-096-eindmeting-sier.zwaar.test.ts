// Bouwplan 0.9, H9, stap E (0.9.6): de eindmeting van elke sierkeuze; de meting zelf en haar schakelaars: helpers/eindmeting.ts.
// Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { eindmeting } from "./helpers/eindmeting";
import { SIERDOZEN } from "./helpers/sierdozen";

eindmeting(Object.entries(SIERDOZEN).map(([n, m]) => ["sier", n, m] as [string, string, typeof m]));
