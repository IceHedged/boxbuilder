// H27.27, VV1 (bouwplan 0.9, ronde 0.9.3, versie 0.9.4; V377): één vorm voor een vrij gat (VV5), een venster (VV6), een
// acrylspiegel (SPI1) en het gat van een plateau (BE2): de vormen van de uitsnede (IZ4, K6) of het SVG-pad (29.9, VV7).
// Alleen het type; `omtrekVan` (VV2) komt in een volgend deel. Niet te verwarren met `Vorm` van `kern/ruimte.ts` (AZ7,
// een doos of prisma in 3D). Geen DOM.
/** IZ4, K6, VV1: de vormen van een uitsnede, een voorwerp (MD20) en een vorm. */
export type UitsnedeVorm = "rechthoek" | "afgerond" | "cirkel" | "ovaal" | "veelhoek";

/**
 * VV1, MD19, MD20: een vorm. `x` en `y` zijn het midden (V380: de oorsprong hangt af van de plaats: de plaat, het
 * plateau of het dek); `l` × `b` de omvattende rechthoek. `straal` (afgeronde rechthoek, veelhoek), `punten` (veelhoek:
 * ten opzichte van het midden, in mm), `draai` (graden, tegen de klok in). SV6, SV8: `naam` en `bron: "svg"` van een
 * ingelezen vorm (de punten zijn de vorm; de SVG wordt niet bewaard, K12).
 */
export interface Vorm {
  vorm: UitsnedeVorm;
  x: number;
  y: number;
  l: number;
  b: number;
  straal?: number;
  punten?: [number, number][];
  draai?: number;
  /** SV6, SV8: de naam van een ingelezen vorm (≤ 80 tekens). */
  naam?: string;
  /** SV8: waar de vorm vandaan komt: "svg" = ingelezen. */
  bron?: "svg";
}
