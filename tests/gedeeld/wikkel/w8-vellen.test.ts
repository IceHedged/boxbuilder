// Plan 0.7.2, deel A2 (WV1): het aantal vellen, 1–20. Het veld weigert 0 en 21.
import { describe, expect, it } from "vitest";
import { VELLEN_MAX, VELLEN_MIN, VELLEN_STANDAARD, geldigAantalVellen, kiesAantalVellen } from "../../../src/gedeeld/wikkel/vellen";

describe("WT-13 (veld): aantal vellen", () => {
  it("grenzen 1 en 20, standaard 1", () => expect([VELLEN_MIN, VELLEN_MAX, VELLEN_STANDAARD]).toEqual([1, 20, 1]));
  it("0 en 21 worden geweigerd; 1 en 20 gelden", () => {
    expect(geldigAantalVellen(0)).toBe(false);
    expect(geldigAantalVellen(21)).toBe(false);
    expect(geldigAantalVellen(1)).toBe(true);
    expect(geldigAantalVellen(20)).toBe(true);
    expect(geldigAantalVellen(2.5)).toBe(false);
    expect(geldigAantalVellen(Number.NaN)).toBe(false);
  });
  it("kiesAantalVellen: een ongeldige invoer laat de oude waarde staan", () => {
    expect(kiesAantalVellen("3", 1)).toBe(3);
    expect(kiesAantalVellen("0", 4)).toBe(4);
    expect(kiesAantalVellen("21", 4)).toBe(4);
    expect(kiesAantalVellen("abc", 4)).toBe(4);
  });
});
