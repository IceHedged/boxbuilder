// Bouwplan 0.8.4, EV6 en MO4: één set regels voor een getal, gedeeld door het Getalveld (Eigenschappen) en het
// veld op het model (typen op het model). Een som mag, een stap is 1 / Shift 10 / Alt 0,1, een fout heeft een reden.
import { describe, expect, test } from "vitest";
import { controleGetal, leesGetal, stapGetal } from "../../src/boxbuilder/ui/getalregels";

const maat = { soort: "maat" as const, min: 0, groter: true };
const aantal = { soort: "aantal" as const, min: 1, groter: false, max: 6 };

describe("EV6, MO4: controle", () => {
  test("een maat moet groter zijn dan 0", () => {
    expect(controleGetal(0, maat)).toEqual({ fout: "teKlein", grens: 0 });
    expect(controleGetal(0.1, maat)).toBeNull();
  });
  test("met groter = false mag de grens zelf", () => {
    expect(controleGetal(0, { ...maat, groter: false })).toBeNull();
    expect(controleGetal(-1, { ...maat, groter: false })).toEqual({ fout: "teKleinOf", grens: 0 });
  });
  test("een aantal: hele getallen en een bovengrens", () => {
    expect(controleGetal(2.5, aantal)).toEqual({ fout: "geheel" });
    expect(controleGetal(7, aantal)).toEqual({ fout: "teGroot", grens: 6 });
    expect(controleGetal(6, aantal)).toBeNull();
  });
});

describe("EV6, MO4: lezen", () => {
  test("een som mag; komma en punt", () => {
    expect(leesGetal("120+2*3", maat)).toEqual({ waarde: 126 });
    expect(leesGetal("12,5", maat)).toEqual({ waarde: 12.5 });
  });
  test("geen getal, leeg en te klein geven een reden", () => {
    expect(leesGetal("abc", maat)).toEqual({ fout: "geenGetal" });
    expect(leesGetal("  ", maat)).toEqual({ fout: "leeg" });
    expect(leesGetal("  ", { ...maat, leegMag: true })).toEqual({ waarde: undefined });
    expect(leesGetal("5-5", maat)).toEqual({ fout: "teKlein", grens: 0 });
  });
});

describe("EV6, MO4: stap", () => {
  test("1 mm, Shift 10, Alt 0,1; afgerond op 0,1", () => {
    const geen = { shiftKey: false, altKey: false };
    expect(stapGetal(160, 1, geen, maat)).toBe(161);
    expect(stapGetal(160, -1, { shiftKey: true, altKey: false }, maat)).toBe(150);
    expect(stapGetal(0.3, -1, { shiftKey: false, altKey: true }, maat)).toBe(0.2);
  });
  test("een stap over de grens gebeurt niet", () => {
    expect(stapGetal(0.5, -1, { shiftKey: false, altKey: false }, maat)).toBeNull();
    expect(stapGetal(6, 1, { shiftKey: true, altKey: false }, aantal)).toBeNull();
    expect(stapGetal(2, 1, { shiftKey: true, altKey: false }, aantal)).toBe(3);
  });
});
