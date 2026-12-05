// Bouwplan 0.8.4, 6.7 (MO1, MO6): maat op het model.
import { describe, expect, test } from "vitest";
import { KAARTEN, berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { isPunt, lengte, maatlijnen } from "../src/boxbuilder/kern/maatlijnen";
import { begripVan } from "../src/boxbuilder/ui/begrippen";

/** De velden met een maat op het model: alles met een begrip, behalve "intern" en de keuzes. */
function zichtbaar(template: Parameters<typeof begripVan>[0], namen: string[]): string[] {
  return namen.filter((n) => {
    const b = begripVan(template, n);
    return b !== undefined && b !== "intern" && b.begrip !== "keuze";
  });
}

describe("MO6: de lengte van elke maatlijn is de waarde (± 0,1 mm)", () => {
  for (const k of KAARTEN) {
    test(`${k.template}${k.preset ? " " + k.preset : ""}`, () => {
      const o = nieuwOntwerpVan(k.template, "nl", k.preset);
      const r = berekenTemplate(o);
      const maten = maatlijnen(o, r);
      for (const m of maten) {
        if (isPunt(m)) continue;
        expect(Math.abs(lengte(m) - m.waarde), `${m.naam}: ${lengte(m)} ≠ ${m.waarde}`).toBeLessThanOrEqual(0.1 + 1e-9);
      }
      // MO1: elke zichtbare parameter heeft een maatlijn of een punt
      const namen = [...new Set([...Object.keys(o.parameters), ...Object.keys(r.afgeleid)])];
      const zonder = zichtbaar(k.template, namen).filter((n) => !maten.some((m) => m.naam === n));
      expect(zonder).toEqual([]);
    });
  }
});

describe("MO1: maatlijnen", () => {
  test("punt bij Punt en Aantal, lijn bij een maat", () => {
    const o = nieuwOntwerpVan("d2", "nl");
    const m = maatlijnen(o, berekenTemplate(o));
    expect(isPunt(m.find((x) => x.naam === "n")!)).toBe(true);
    expect(isPunt(m.find((x) => x.naam === "S")!)).toBe(true);
    expect(isPunt(m.find((x) => x.naam === "Bi")!)).toBe(false);
  });

  test("een maat volgt de invoer", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    o.parameters.Li = { waarde: 300, bron: "gebruiker", status: "vastgezet" };
    const li = maatlijnen(o, berekenTemplate(o)).find((x) => x.naam === "Li");
    expect(li && !isPunt(li) && lengte(li)).toBeCloseTo(300, 1);
  });

  test("de maat van het deksel beweegt met het deksel mee", () => {
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    const hd = maatlijnen(o, berekenTemplate(o)).find((x) => x.naam === "hd");
    expect(hd?.volgt).toBe("F");
  });
});
