// Bouwplan 0.8.4, X1: elke pagina van maakHandleidingVan is geldige XML. De tegeloverzichten van de print 1:1 hadden
// een <text> met twee keer font-size (bijv. pagina 79 van de D2). Snel: het tegeloverzicht; alle 19 templates met print: x1-geldige-xml.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { overzichtSvg } from "../src/boxbuilder/teken/tegel";
import { geenDubbeleAttributen } from "./helpers/xml";

describe("X1: geen dubbele attributen in de tegeloverzichten", () => {
  it("overzichtSvg heeft één font-size per <text>", () => {
    const svg = overzichtSvg(
      { vel: { breedte: 500, hoogte: 700 }, delen: [] } as never,
      { kolommen: 2, rijen: 3, stap: { b: 180, h: 260 }, bruikbaar: { b: 190, h: 270 }, tegels: [] } as never,
      [],
      "#ccc",
      { overzicht: "Overzicht", titel: "D2", printinstructie: "Print op 100 %", controle: "10 cm" } as never,
    );
    expect(geenDubbeleAttributen(svg)).toEqual([]);
  });

});
