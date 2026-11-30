// H21 (plan 0.5, Y3): scharnieren in de kern (SZ6): elke spleet heeft een scharnier; het linnen van de losse
// stroken in de stuklijst is de som van de stroken; 3D toont elke strook als twee helften die hun plaat volgen.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { TEMPLATES } from "../src/boxbuilder/kern/ontwerp";
import { scharnierTekst, type LinnenScharnier } from "../src/boxbuilder/kern/scharnieren";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const lijst = (id: (typeof TEMPLATES)[number], preset?: string) => {
  const o = nieuwOntwerpVan(id, "nl", preset);
  const r = berekenTemplate(o);
  return { o, r, s: r.linnenScharnieren ?? [] };
};

describe("SZ6: linnen scharnieren uit de kern", () => {
  it.each(TEMPLATES)("%s: elke draaias heeft een linnen scharnier", (id) => {
    const { r, s } = lijst(id);
    for (const d of r.scharnieren ?? []) expect(s.some((x) => x.draai === d.id), `${id}: ${d.id}`).toBe(true);
  });

  it.each(["o2", "o3", "o4", "chitsu"] as const)("%s: elke spleet van de kast heeft een buiten- en een binnenscharnier", (id) => {
    const { r, s } = lijst(id);
    const kast = r.bekleding.find((v) => v.id === "kast.buiten")!;
    const rij = kast.extra!.stukken![0]!.rij.length;
    const buiten = s.filter((x) => x.zijde === "buiten");
    const binnen = s.filter((x) => x.zijde === "binnen");
    expect(buiten.length).toBeGreaterThanOrEqual(rij - 1);
    expect(binnen.length).toBe(rij - 1);
    const g = kast.extra!.g!;
    if (id === "chitsu") {
      // CH4 (plan 0.5, 8.5): binnenlinnen per dunne plaat (S + 2g + 2 × 15) × (plaatlengte − 2), één strook over twee spleten
      expect(binnen.map((b) => [b.platen.join("-"), b.strook, b.breedte, b.lengte, b.apart])).toEqual([
        ["P1-S1", "S1", 56, 210, true],
        ["S1-P2", "S1", 56, 210, false],
        ["P2-S2", "S2", 58, 210, true],
        ["S2-P3", "S2", 58, 210, false],
      ]);
      return;
    }
    // G5, BB8: binnenscharnier (g + 2 × 10) × (plaatlengte − 4); N3: een vaste hoek (O4 K3–K4) 2 × 15
    binnen.forEach((b, i) => expect([b.breedte, b.lengte]).toEqual([kast.extra!.scharnieren!.breedtes?.[i] ?? g + 20, kast.extra!.stukken![0]!.lengte - 4]));
  });

  it("chitsu C: ook de kolom E – P2 en F – E", () => {
    const { s } = lijst("chitsu", "C");
    const paren = s.filter((x) => x.zijde === "buiten").map((x) => x.platen.join("-"));
    expect(paren).toEqual(expect.arrayContaining(["E1-P2", "E2-P2", "F1-E1", "F2-E2", "P1-S1", "S1-P2", "P2-S2", "S2-P3"]));
  });

  it.each(TEMPLATES)("%s: linnen van de losse stroken in de stuklijst = som van de stroken", (id) => {
    const { o, r, s } = lijst(id);
    const linnen = new Set((o.papiersoorten ?? []).filter((p) => p.soort === "linnen").map((p) => p.id));
    const delen = berekenPapier(o, r)
      .filter((p) => linnen.has(p.papier.id))
      .flatMap((p) => p.keuzes.flatMap((k) => k.optie.delen))
      // CH4: ook de stroken binnenlinnen van een chitsu zijn losse stroken
      .filter((d) => d.uitslag?.naam === "scharnier" || d.uitslag?.naam === "binnenlinnen");
    const stuklijst = delen.reduce((som, d) => som + d.b * d.h, 0);
    const stroken = s.filter((x) => x.apart).reduce((som, x) => som + x.breedte * x.lengte, 0);
    expect(stuklijst).toBeCloseTo(stroken, 6);
  });

  it.each(TEMPLATES)("%s: elke strook heeft twee helften die hun plaat volgen (3D)", (id) => {
    const { r, s } = lijst(id);
    const ids = new Set(r.blokken.map((b) => b.id));
    for (const x of s) {
      expect(x.stroken).toHaveLength(2);
      expect(x.stroken.map((h) => h.volgt)).toEqual(x.platen);
      for (const p of x.platen) expect(ids.has(p), `${id}: ${p}`).toBe(true);
      for (const h of x.stroken) {
        const maat = [0, 1, 2].map((i) => h.max[i]! - h.min[i]!);
        expect(Math.min(...maat)).toBeLessThan(1);
        expect(Math.max(...maat)).toBeGreaterThan(5);
      }
      const lengte = Math.hypot(...x.as.richting);
      expect(lengte).toBeCloseTo(1, 6);
    }
  });
});

describe("SZ3: tekst bij hover", () => {
  it("binnenscharnier van chitsu A", () => {
    const { s } = lijst("chitsu", "A");
    const x = s.find((y) => y.zijde === "binnen" && y.platen.join("-") === "S1-P2") as LinnenScharnier;
    // CH4 (plan 0.5, 8.5): het binnenscharnier is een deel van de strook binnenlinnen op S1
    expect(scharnierTekst(x, "nl")).toBe("Binnenscharnier S1–P2 · binnenlinnen S1 56 × 210");
    const b = s.find((y) => y.zijde === "buiten" && y.platen.join("-") === "S1-P2") as LinnenScharnier;
    expect(scharnierTekst(b, "nl")).toBe("Buitenscharnier S1–P2 · in het linnen van de kast");
  });
});
