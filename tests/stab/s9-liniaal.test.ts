// Plan 0.7.2, deel I (MM1–MM8): de rekenregels van de linialen langs het canvas. De tekening zelf: tests/ui/stab-liniaal.spec.ts.
import { describe, expect, it } from "vitest";
import { MM_SLEUTEL, bereik, bewaarMm, leesMm, strepen } from "../../src/stab/ui/studio/liniaal";

const lineair = (k: number, nul = 40) => (mm: number) => nul + mm * k;

describe("MM3, MM4: streepjes", () => {
  it("MM3: nul is het eerste streepje, met het getal 0", () => {
    const s = strepen(210, 4, lineair(4));
    expect(s[0]).toMatchObject({ mm: 0, soort: "lang", label: "0" });
  });
  it("MM4: kort elke 1 mm, middel elke 5 mm, lang met getal elke 10 mm; het getal staat alleen bij de lange streep", () => {
    const s = strepen(30, 4, lineair(4));
    expect(s).toHaveLength(31);
    const soort = (mm: number) => s.find((x) => x.mm === mm)!;
    expect(soort(1).soort).toBe("kort");
    expect(soort(5).soort).toBe("middel");
    expect(soort(10).soort).toBe("lang");
    expect(s.filter((x) => x.label !== null).map((x) => x.mm)).toEqual([0, 10, 20, 30]);
    expect(soort(20).label).toBe("20");
    expect(soort(5).label).toBeNull();
  });
  it("MM4: minder dan 3 px van het vorige → de 1 mm-streepjes verdwijnen eerst (k < 3)", () => {
    const s = strepen(100, 2.9, lineair(2.9));
    expect(s.some((x) => x.soort === "kort")).toBe(false);
    expect(s.some((x) => x.soort === "middel")).toBe(true);
    expect(strepen(100, 3, lineair(3)).some((x) => x.soort === "kort")).toBe(true);
  });
  it("MM4, MMT-3: daarna de 5 mm-streepjes (5 × k < 3); de lange streepjes met getal blijven", () => {
    const s = strepen(100, 0.5, lineair(0.5));
    expect(s.map((x) => x.soort)).toEqual(Array(11).fill("lang"));
    expect(s.map((x) => x.label)).toEqual(["0", "10", "20", "30", "40", "50", "60", "70", "80", "90", "100"]);
  });
  it("MM4: het kleinste zoomniveau (0,3 px/mm) houdt de lange streepjes", () => {
    expect(strepen(210, 0.3, lineair(0.3)).filter((x) => x.label !== null)).toHaveLength(22);
  });
  it("MMT-1: de afstand tussen streepje 0 en 100 is 100 × k px (k uit de kalibratie)", () => {
    const k = 96 / 25.4;
    const s = strepen(210, k, lineair(k));
    expect(s.find((x) => x.mm === 100)!.pos - s[0]!.pos).toBeCloseTo(100 * k, 9);
  });
  it("streepjes liggen alleen op de rug (0 … lengte), ook bij een maat met decimalen", () => {
    const s = strepen(148.5, 4, lineair(4));
    expect(s.at(-1)!.mm).toBe(148);
    expect(strepen(40, 4, lineair(4)).at(-1)!.mm).toBe(40);
  });
  it("een zichtvenster laat de streepjes buiten beeld weg", () => {
    const s = strepen(210, 4, lineair(4), [100, 140]);
    expect(Math.min(...s.map((x) => x.pos))).toBeGreaterThanOrEqual(96);
    expect(Math.max(...s.map((x) => x.pos))).toBeLessThanOrEqual(144);
    expect(s.length).toBeGreaterThan(0);
  });
  it("de richting volgt de weergave: een aflopende positie (Rechtop of Achterkant) geeft dezelfde streepjes", () => {
    const s = strepen(100, 4, (mm) => 500 - mm * 4);
    expect(s.find((x) => x.mm === 0)!.pos).toBe(500);
    expect(s.find((x) => x.mm === 100)!.pos).toBe(100);
  });
});

describe("MM6: bereik van een selectie", () => {
  it("geeft het begin en het eind langs de rug en in de diepte", () => {
    expect(bereik([[30, 5], [80, 12], [55, 20]])).toEqual({ x: [30, 80], y: [5, 20] });
  });
  it("zonder selectie: geen vlak", () => {
    expect(bereik([])).toBeNull();
  });
});

describe("MM1: de laatste stand wordt onthouden", () => {
  const opslag = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
  };
  it("standaard uit", () => expect(leesMm(opslag())).toBe(false));
  it("aan en weer lezen", () => {
    const o = opslag();
    bewaarMm(true, o);
    expect(o.getItem(MM_SLEUTEL)).toBe("1");
    expect(leesMm(o)).toBe(true);
    bewaarMm(false, o);
    expect(leesMm(o)).toBe(false);
  });
  it("een opslag die een fout geeft (privévenster) laat de weergave werken", () => {
    const stuk = { getItem: () => { throw new Error("geen toegang"); }, setItem: () => { throw new Error("geen toegang"); } };
    expect(leesMm(stuk)).toBe(false);
    expect(() => bewaarMm(true, stuk)).not.toThrow();
  });
});
