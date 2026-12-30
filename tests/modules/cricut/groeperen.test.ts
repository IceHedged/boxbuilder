// H25.15, stap 3: groeperen: het profiel per materiaal (CM1, CM2, CM6, CR1, CR2, CR11, CI16).
import { describe, expect, it } from "vitest";
import { profielVan } from "../../../src/boxbuilder/kern/cricut/groeperen";
import { BIJNA, RAND_MINIMUM, RAND_STANDAARD, STANDAARD_KEUZES, type CricutKeuzes, type Materiaalgroep, type Materiaalsoort } from "../../../src/boxbuilder/kern/cricut/soorten";

const groep = (soort: Materiaalsoort, sleutel = `${soort}:x`): Materiaalgroep => ({
  sleutel,
  soort,
  naam: soort === "grijsbord" ? "" : "Sierpapier 1",
  delen: [],
  stukken: soort === "linnen" ? [{ breedte: 304.8, hoogte: 609.6, aantal: Infinity, rol: true }] : [{ breedte: 500, hoogte: 700, aantal: 4, looprichting: "hoogte" }],
  uitVoorraad: false,
});
const met = (sleutel: string, m: CricutKeuzes["materialen"][string], rest: Partial<CricutKeuzes> = {}): CricutKeuzes => ({ ...STANDAARD_KEUZES, ...rest, materialen: { [sleutel]: m } });

describe("profielVan", () => {
  it("CM1, CM2: de stukken van de groep, onveranderd; sleutel en soort mee", () => {
    for (const soort of ["papier", "linnen", "vouwkarton", "grijsbord"] as const) {
      const g = groep(soort);
      const p = profielVan(g, STANDAARD_KEUZES);
      expect(p.sleutel).toBe(g.sleutel);
      expect(p.soort).toBe(soort);
      expect(p.stukken).toBe(g.stukken);
    }
    // CM2: een rol blijft een stuk van 304,8 × 609,6
    expect(profielVan(groep("linnen"), STANDAARD_KEUZES).stukken).toEqual([{ breedte: 304.8, hoogte: 609.6, aantal: Infinity, rol: true }]);
  });

  it("CR1: de rand is standaard 10 mm en nooit kleiner dan 6,35 mm", () => {
    const g = groep("papier", "papier:p1");
    expect(RAND_STANDAARD).toBe(10);
    expect(RAND_MINIMUM).toBe(6.35);
    expect(profielVan(g, STANDAARD_KEUZES).rand).toBe(10);
    expect(profielVan(g, met("papier:p1", { rand: 15 })).rand).toBe(15);
    expect(profielVan(g, met("papier:p1", { rand: 6.35 })).rand).toBe(6.35);
    expect(profielVan(g, met("papier:p1", { rand: 2 })).rand).toBe(6.35);
    expect(profielVan(g, met("papier:p1", { rand: -4 })).rand).toBe(6.35);
    expect(profielVan(g, met("papier:p1", { rand: Number.NaN })).rand).toBe(10);
    // de keuze van een ander materiaal telt niet
    expect(profielVan(g, met("papier:p2", { rand: 20 })).rand).toBe(10);
  });

  it("CR2, CR2a: tussen is 0 (delen tegen elkaar) of ten minste 3 mm", () => {
    const g = groep("vouwkarton", "vouwkarton:vk");
    expect(BIJNA).toBe(3);
    expect(profielVan(g, STANDAARD_KEUZES).tussen).toBe(0);
    expect(profielVan(g, met("vouwkarton:vk", { tussen: 0 })).tussen).toBe(0);
    expect(profielVan(g, met("vouwkarton:vk", { tussen: 1 })).tussen).toBe(3);
    expect(profielVan(g, met("vouwkarton:vk", { tussen: 3 })).tussen).toBe(3);
    expect(profielVan(g, met("vouwkarton:vk", { tussen: 5.5 })).tussen).toBe(5.5);
    expect(profielVan(g, met("vouwkarton:vk", { tussen: -2 })).tussen).toBe(0);
  });

  it("CM6: de mat per materiaal: automatisch (standaard), alleen klein of alleen groot", () => {
    const g = groep("grijsbord", "grijsbord:2");
    expect(profielVan(g, STANDAARD_KEUZES).mat).toBe("auto");
    expect(profielVan(g, met("grijsbord:2", { mat: "klein" })).mat).toBe("klein");
    expect(profielVan(g, met("grijsbord:2", { mat: "groot" })).mat).toBe("groot");
    expect(profielVan(g, met("grijsbord:2", { mat: "reus" as never })).mat).toBe("auto");
    expect(profielVan(groep("grijsbord", "grijsbord:3"), met("grijsbord:2", { mat: "klein" })).mat).toBe("auto");
  });

  it("CR11, CI16: grijsbord: het diepe mes, geen rilpen, de pen volgens de keuze (CR7a)", () => {
    const g = groep("grijsbord", "grijsbord:2");
    expect(profielVan(g, STANDAARD_KEUZES).gereedschap).toEqual({ mes: "diep", rilpen: false, pen: true });
    expect(profielVan(g, { ...STANDAARD_KEUZES, pen: false }).gereedschap).toEqual({ mes: "diep", rilpen: false, pen: false });
  });

  it("CR11: papier, linnen en vouwkarton: het fijne mes en de rilpen, geen pen", () => {
    for (const soort of ["papier", "linnen", "vouwkarton"] as const) {
      expect(profielVan(groep(soort), STANDAARD_KEUZES).gereedschap).toEqual({ mes: "fijn", rilpen: true, pen: false });
      expect(profielVan(groep(soort), { ...STANDAARD_KEUZES, pen: false }).gereedschap).toEqual({ mes: "fijn", rilpen: true, pen: false });
    }
  });

  it("zuiver: de groep en de keuzes veranderen niet; dezelfde invoer geeft dezelfde uitkomst", () => {
    const g = groep("papier", "papier:p1");
    const k = met("papier:p1", { rand: 2, tussen: 1, mat: "groot" });
    const g0 = structuredClone(g);
    const k0 = structuredClone(k);
    const p = profielVan(g, k);
    expect(g).toEqual(g0);
    expect(k).toEqual(k0);
    expect(profielVan(g, k)).toEqual(p);
  });
});
