// H20 (plan 0.5, Y12): handleidinggenerator. HL9 dekkingstest voor alle templates behalve de bakkentoren;
// HL4 toestand per stap; 20.3: chitsu A toont de platen op het linnen, de hoeken van 45°, het binnenlinnen en de sluiting.
import { describe, expect, it } from "vitest";
import { blokkenVanStap, dekking, handleidingStappen } from "../src/kern/handleiding";
import { TEMPLATES, type TemplateId } from "../src/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan, TEMPLATE_INFO } from "../src/kern/templates";

// HL1: de bakkentoren houdt zijn PDF van 0.4; de kraagdoos heeft zijn eigen stappen (de norm)
const TEMPLATES_H20 = TEMPLATES.filter((id) => id !== "bakkentoren" && id !== "kraagdoos");
const gevallen: [TemplateId, string | undefined][] = TEMPLATES_H20.flatMap((id) => [[id, undefined] as [TemplateId, undefined], ...TEMPLATE_INFO[id].presets.map((p) => [id, p.id] as [TemplateId, string])]);

describe("HL9: dekkingstest", () => {
  it.each(gevallen)("%s %s: elk deel, vlak, scharnier, sluiting en lusje in een stap", (id, preset) => {
    const o = nieuwOntwerpVan(id, "nl", preset);
    expect(dekking(o, berekenTemplate(o))).toEqual([]);
  });

  it("met deksel, kraag en lades: O1 met deksel, veelhoek met kraag, O5 met 3 lades", () => {
    const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
    for (const [id, extra] of [["o1", { deksel: 1 }], ["veelhoek", { bovenkant: 2 }], ["veelhoek", { bovenkant: 1, hoek: 2 }], ["o5", { n: 3 }]] as const) {
      const o = nieuwOntwerpVan(id, "nl");
      for (const [k, w] of Object.entries(extra)) o.parameters[k] = vast(w);
      expect(dekking(o, berekenTemplate(o)), `${id} ${JSON.stringify(extra)}`).toEqual([]);
    }
  });

  it("de test noemt elk ontbrekend item", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r).filter((s) => s.soort !== "bekleed");
    expect(dekking(o, r, stappen)).toEqual(expect.arrayContaining(["vlak bak.buiten in 0 bekleedstappen", "vlak bak.binnen in 0 bekleedstappen"]));
  });
});

describe("HL4, HL5: elke stap een eigen toestand", () => {
  it("O1: de bak groeit; elke bekleedstap één vlak; alleen Klaar toont alles", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const s = handleidingStappen(o, berekenTemplate(o));
    expect(s.map((x) => `${x.id}${x.vlak ? `:${x.vlak}` : ""}`)).toEqual(["karton", "bakBouwen", "bakBekleden:bak.buiten", "bakBinnen:bak.binnen", "schottenBekleden:schotten", "schottenPlaatsen", "drogen"]);
    expect(s[1]!.nieuw.length).toBeGreaterThan(0);
    expect(s.at(-1)!.soort).toBe("klaar");
  });

  it("HL8: O5 met 3 lades: de ladestappen één keer met × 3", () => {
    const o = nieuwOntwerpVan("o5", "nl");
    const s = handleidingStappen(o, berekenTemplate(o));
    expect(s.filter((x) => x.id === "ladeBouwen").map((x) => x.herhaling)).toEqual([3]);
    expect(s.find((x) => x.id === "lusje")).toMatchObject({ soort: "lusje", lusjes: 3, herhaling: 3 });
  });
});

describe("20.3: chitsu A", () => {
  const o = nieuwOntwerpVan("chitsu", "nl", "A");
  const r = berekenTemplate(o);
  const s = handleidingStappen(o, r);
  it("de platen op het linnen (open, plat), in één stap met het buitenlinnen en de buitenscharnieren", () => {
    const k = s.find((x) => x.vlak === "kast.buiten")!;
    expect(k.open).toBe(true);
    expect(k.bouw).toEqual(["P1", "S1", "P2", "S2", "P3"]);
    expect(k.scharnieren.filter((id) => id.endsWith("buiten"))).toHaveLength(4);
    // plat: alle platen liggen op dezelfde hoogte (dikte t)
    const blokken = blokkenVanStap(r, k).filter((b) => ["P1", "S1", "P2", "S2", "P3"].includes(b.id));
    for (const b of blokken) expect([b.min[1], b.max[1]], b.id).toEqual([0, 2]);
  });
  it("het binnenlinnen op S1 en S2 (met de binnenscharnieren), de pen met lipje en de lus", () => {
    const b = s.find((x) => x.vlak === "binnenlinnen")!;
    expect(b.scharnieren).toHaveLength(4);
    const sl = s.find((x) => x.soort === "sluiting")!;
    expect(sl.sluiting).toBe(true);
    expect(sl.nieuw.some((id) => id.startsWith("pen"))).toBe(true);
    expect(sl.nieuw.some((id) => id.startsWith("lip"))).toBe(true);
    expect(sl.nieuw.some((id) => id.startsWith("lus"))).toBe(true);
  });
  it("volgorde CH1–CH6: platen op linnen → binnenlinnen → sluiting → binnenpapier → klaar", () => {
    expect(s.map((x) => x.vlak ?? x.soort)).toEqual(["karton", "kast.buiten", "binnenlinnen", "sluiting", "kast.binnen", "klaar"]);
  });
});
