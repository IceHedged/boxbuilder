// Het zware deel van h27-097-blind-g1-details.test.ts (de uitleg bij de regels staat daar): de Ladetoren. Het beeldmodel van die kaart
// alleen duurt al bijna 1 s (W1, V906). Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { it } from "vitest";
import { band, lipje } from "./helpers/g1-details";

it("V921 (G-4, S4, S4a, BV4): modulair-ladetoren: het lipje ligt met 25 op de plaat met de pen en steekt recht over de rand uit", () => lipje("modulair-ladetoren"));
it("V922 (G-7, KH2, OM1, V618): modulair-ladetoren: de band door de sneden", () => band("modulair-ladetoren", false));
