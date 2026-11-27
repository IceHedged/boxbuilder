// X5 (plan 0.4), H19: deellijn in de kern: deling van platen, polygonen, naad j, hoek, DL1, DL2, vastklikken.
import { describe, expect, it } from "vitest";
import { controleerDeellijn, deelPlaat, hoekVan, naadVan, vastklikken, voorbeelden } from "../src/boxbuilder/kern/deellijn";
import { oppervlak, rechthoekPoly } from "../src/boxbuilder/kern/polygoon";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const rond = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

describe("H19.5: testwaarden", () => {
  it("DL-a: D3, a = 14, b = 100 op 114 × 114 → hoek 37,0°; naad 142,8", () => {
    expect(rond(hoekVan([0, 14], [114, 100]))).toBe(37);
    expect(rond(naadVan([0, 14], [114, 100]))).toBe(142.8);
    expect(controleerDeellijn([0, 14], [114, 100], [{ plaats: 14, lengte: 114 }, { plaats: 100, lengte: 114 }])).toEqual([]);
  });

  it("DL-c: a = 57, b = 57 → hoek 0° → DL1", () => {
    expect(hoekVan([0, 57], [114, 57])).toBe(0);
    expect(controleerDeellijn([0, 57], [114, 57], [{ plaats: 57, lengte: 114 }, { plaats: 57, lengte: 114 }])).toEqual([
      { code: "naad-te-vlak", waarden: { hoek: 0, min: 15 } },
    ]);
  });

  it("DL-e: de diagonaal van de bakkentoren deelt het grondvlak in twee driehoeken met naad j = 1", () => {
    const { links, rechts } = deelPlaat(rechthoekPoly(-59, -59, 59, 59), [-61, -61], [61, 61], 1);
    expect(links).toHaveLength(3);
    expect(rechts).toHaveLength(3);
    // de twee driehoeken samen + de naad = het vlak
    const naad = 1 * Math.hypot(118, 118) - 0.5 * 0.5 * 2; // strook van 1 breed langs de diagonaal (de puntjes in de hoeken vallen weg)
    expect(oppervlak(links) + oppervlak(rechts)).toBeCloseTo(118 * 118 - naad, 0);
    // de template gebruikt dezelfde deling
    const r = berekenTemplate(nieuwOntwerpVan("bakkentoren", "nl"));
    expect(r.blokken.find((b) => b.id === "DA1")!.prisma!.punten).toHaveLength(3);
  });
});

describe("H19.3: deling van een plaat", () => {
  it("de voorwand van D3 (114 × 114) wordt twee vierhoeken, elk j/2 loodrecht terug", () => {
    const { links, rechts } = deelPlaat(rechthoekPoly(0, 0, 114, 114), [0, 14], [114, 100], 1);
    expect(links).toHaveLength(4);
    expect(rechts).toHaveLength(4);
    const e = 0.5 / Math.cos(Math.atan(86 / 114));
    // links van a → b ligt het deksel (boven), rechts de bak (onder)
    expect(links).toContainEqual([0, rond(14 + e, 6)]);
    expect(rechts).toContainEqual([114, rond(100 - e, 6)]);
  });

  it("een lijn buiten de plaat laat één deel over", () => {
    const { links, rechts } = deelPlaat(rechthoekPoly(0, 0, 10, 10), [0, 20], [10, 20], 1);
    expect(links).toEqual([]);
    expect(rechts).toHaveLength(4);
  });
});

describe("H19.2: DL2, vastklikken en voorbeelden", () => {
  it("DL2: een eindpunt 6 van een hoekpunt → melding; op het hoekpunt niet", () => {
    expect(controleerDeellijn([0, 6], [114, 100], [{ plaats: 6, lengte: 114 }, { plaats: 100, lengte: 114 }])).toEqual([
      { code: "eindpunt-bij-hoek", waarden: { afstand: 6, min: 10 } },
    ]);
    expect(controleerDeellijn([0, 0], [114, 114], [{ plaats: 0, lengte: 114 }, { plaats: 114, lengte: 114 }])).toEqual([]);
  });

  it("vastklikken op midden, rand 10 en hoekpunt (binnen 3 mm)", () => {
    expect(vastklikken(58.5, 114)).toBe(57);
    expect(vastklikken(12.5, 114)).toBe(10);
    expect(vastklikken(112, 114)).toBe(114);
    expect(vastklikken(40, 114)).toBe(40);
  });

  it("voorbeelden: D3 standaard, horizontaal, hoek tot hoek", () => {
    expect(voorbeelden(114)).toEqual({ standaard: { a: 14, b: 100 }, horizontaal: { a: 57, b: 57 }, hoekTotHoek: { a: 0, b: 114 } });
  });
});
