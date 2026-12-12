// H29 (bouwplan 0.8.7, stap E): uitsnedes voor de matrix, de export en de tests, in de Lege basisdoos 200 × 130 × 70
// (tussen de rillijnen 198 × 128; het midden 99, 64). Elke vorm van K6, open en met lippen (K10), met een voorwerp (MD20).
import { uitsnedeVanVoorwerp, type Uitsnede, type Voorwerp } from "../../src/boxbuilder/kern/bouwstenen/inzet";
import { STANDAARD_VOORWERPEN } from "../../src/boxbuilder/kern/voorwerpen";

export const FLESJE: Voorwerp = STANDAARD_VOORWERPEN[0]!;
export const POTJE: Voorwerp = { id: "potje", naam: "Potje", vorm: "cirkel", l: 30, b: 30, h: 20 };
export const STIFT: Voorwerp = { id: "stift", naam: "Lippenstift", vorm: "afgerond", l: 80, b: 22, h: 22 };
export const STEEN: Voorwerp = { id: "steen", naam: "Steen", vorm: "ovaal", l: 30, b: 50, h: 15 };

/** IZ4, IZ6, IZ8: het flesje met lippen en de vingeruitsparing, in het midden (zoals de Magneetdoos met inzet). */
export const FLESJE_LIPPEN: Uitsnede = { ...uitsnedeVanVoorwerp(FLESJE, { x: 99, y: 64 }, "lippen"), vinger: true };

/** IZ4: "Inzet met drie uitsnedes": een cirkel met lippen, een afgeronde rechthoek met lippen en een staand ovaal, open. */
export const DRIE_UITSNEDES: Uitsnede[] = [uitsnedeVanVoorwerp(POTJE, { x: 35, y: 64 }, "lippen"), uitsnedeVanVoorwerp(STIFT, { x: 105, y: 64 }, "lippen"), uitsnedeVanVoorwerp(STEEN, { x: 170, y: 64 }, "open")];

/** MT28: elke vorm open en met lippen (de veelhoek alleen open), elk alleen in het midden. */
export const VORMEN: [string, Uitsnede[]][] = [
  ["afgerond-lippen", [FLESJE_LIPPEN]],
  ["rechthoek-lippen", [{ vorm: "rechthoek", x: 99, y: 64, l: 100, b: 40, soort: "lippen" }]],
  ["cirkel-lippen", [uitsnedeVanVoorwerp(POTJE, { x: 99, y: 64 }, "lippen")]],
  ["ovaal-lippen-vinger", [{ vorm: "ovaal", x: 99, y: 64, l: 90, b: 50, soort: "lippen", vinger: true }]],
  ["cirkel-open", [{ vorm: "cirkel", x: 99, y: 64, l: 50, b: 50, soort: "open" }]],
  ["ovaal-open", [uitsnedeVanVoorwerp(STEEN, { x: 99, y: 64 }, "open")]],
  ["afgerond-open-vinger", [{ vorm: "afgerond", x: 99, y: 64, l: 90, b: 40, soort: "open", vinger: true, straal: 8 }]],
  ["veelhoek-open", [{ vorm: "veelhoek", x: 99, y: 64, l: 80, b: 60, soort: "open", straal: 4, punten: [[-40, -30], [40, -30], [40, 0], [0, 30], [-40, 30]] }]],
  ["gedraaid", [{ vorm: "rechthoek", x: 99, y: 64, l: 80, b: 30, soort: "lippen", draai: 30 }]],
  ["drie-uitsnedes", DRIE_UITSNEDES],
];
