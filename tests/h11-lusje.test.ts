// X8 (plan 0.4), K10, H11.5 LT1–LT5: elke lade heeft altijd een lusje (O3, O4, O5, D2, D6).
import { describe, expect, it } from "vitest";
import { bouwLade } from "../src/kern/bouwstenen/lade";
import type { TemplateId } from "../src/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/kern/templates";
import { templateStappen } from "../src/kern/templates/stappen";

describe("LT1–LT5: lusje", () => {
  it("LT1: de bouwsteen lade heeft altijd een lusje: 6 breed, 25 vrij, op halve fronthoogte", () => {
    const l = bouwLade({ B: 100, H: 40, D: 100, t: 2, p: 0.2, sl: 1, tf: 0, r: 0 });
    expect(l.lusje).toEqual({ breedte: 6, vrij: 25, lengte: 80, hoogte: l.hoogte / 2 });
  });

  const lades: [TemplateId, number][] = [["o3", 1], ["o4", 1], ["o5", 3], ["d2", 3], ["d6", 4]];
  for (const [id, n] of lades) {
    it(`LT5: ${id}: ${n} lusje(s) in de stuklijst, lengte 2 × 25 + 2 × 15 = 80`, () => {
      const r = berekenTemplate(nieuwOntwerpVan(id, "nl"));
      expect(r.band).toContainEqual({ code: "lusje", lengte: 80, breedte: 6, aantal: n });
    });
  }

  it("geen lade zonder lusje: templates zonder lade hebben geen lusje", () => {
    for (const id of ["o1", "o2", "chitsuA", "bakkentoren", "d3", "d4", "d7"] as const) {
      expect(berekenTemplate(nieuwOntwerpVan(id, "nl")).band?.some((b) => b.code === "lusje") ?? false, id).toBe(false);
    }
  });

  it("LT3, M2: O3 (dekselbak voor de lade) r = 1,6; O4 (knop/ring 3) r = 4; O5 r = 0", () => {
    // O3: ladevak D = Wi + t = 146,5 → 146,5 − 0,2 − 1 − 0 − 0,6 − 1,6 = 143,1 → 143 (zonder r was het 144,5)
    const o3 = berekenTemplate(nieuwOntwerpVan("o3", "nl"));
    expect(o3.karton.find((p) => p.code === "LZ")!.lengte).toBe(143 - 4);
    expect(berekenTemplate(nieuwOntwerpVan("o4", "nl")).afgeleid.r).toBe(4);
  });

  it("LT4: de handleiding noemt het gleufje en het lusje bij het bekleden van de lade", async () => {
    const nl = (await import("../src/i18n/nl.json")).default as Record<string, string>;
    const r = berekenTemplate(nieuwOntwerpVan("o5", "nl"));
    expect(templateStappen(r).some((s) => s.id === "ladeBekleden")).toBe(true);
    expect(nl["tstap.ladeBekleden.uitleg"]).toContain("gleufje");
    expect(nl["tstap.ladeBekleden.uitleg"]).toContain("lusje");
  });
});
