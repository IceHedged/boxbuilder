// H27.29, MT55 (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5, stap F): de voorbeeldkaart Ladekastje met frontplaten.
// Twee lades boven elkaar (LK1, B10: ladeplank en bovenplaat), elk met een frontplaat en een knop (FP1–FP3, GP4), en in
// de bovenste lade een ruimte met twee vakken en een bakje (LR1–LR3). Daarbij twee herstellingen die de kaart liet zien
// (in de matrix zitten ze niet: die toetst PZ3, BV6 en GV9 niet):
// - PZ3 (H16.6), FP3: de achterkant van de frontplaat steekt rondom 3 om het front van de lade uit; de omslag van 12
//   bekleedt die rand, dus de achterkant hoort bij het vlak van de frontplaat (was "LF1#5 (achter) open").
// - BV6, GV8 (H20.9), B8: het lusje en de knop komen ná frontplaat passen; zij tellen niet voor de samenvoegingen tot en
//   met frontplaat passen van hun lade (ook niet voor een bakje of schot in die lade, LR1), en liggen er altijd na.
import { describe, expect, it } from "vitest";
import type { Lade, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { berekenTemplate, KAARTEN } from "../src/boxbuilder/kern/templates";
import { vertaal } from "../src/i18n";
import { proefLicht, telling } from "./helpers/composities";
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";
import { onbekleedZichtbaar } from "./helpers/zichtbaar";

describe("MT55 (0.9.5): de kaart Ladekastje met frontplaten", () => {
  const o = voorbeeld("ladekastje", "nl");
  const r = berekenTemplate(o);

  it("in het hoofdmenu, groep Modulair, met een naam in nl en en", () => {
    expect(KAARTEN.filter((k) => k.preset === "ladekastje")).toEqual([{ template: "modulair", preset: "ladekastje", naam: "preset.ladekastje" }]);
    expect(vertaal("nl", "preset.ladekastje")).toBe("Ladekastje met frontplaten");
    expect(vertaal("en", "preset.ladekastje")).toBe("Small chest of drawers with drawer fronts");
    expect(o.naam).toBe("Ladekastje met frontplaten");
    expect([o.parameters.Li!.waarde, o.parameters.Wi!.waarde, o.parameters.Hi!.waarde]).toEqual([210, 150, 100]);
  });

  it("LK1: twee lades voor boven elkaar in één vak, elk met een frontplaat (FP1, dikte 3) en een knop (GP4)", () => {
    const cel = o.modulair!.ruimte.inhoud["0.0"]!;
    expect(cel).toHaveLength(2);
    const lades = cel.map((n) => n.module as unknown as Lade);
    for (const l of lades) expect(l).toMatchObject({ soort: "lade", kant: "voor", greep: "knop", frontplaat: {} });
    // B10: de bovenste lade is het bovenste niveau: de bovenplaat gelijk met de rand; met de ladeplank 2 × LG1
    expect(r.karton.filter((k) => k.code.startsWith("LG")).map((k) => [k.code, k.aantal])).toEqual([["LG1", 2]]);
    expect(r.karton.filter((k) => k.code.startsWith("LF")).map((k) => k.code)).toEqual(["LF1", "LF2"]);
  });

  it("LR1–LR3: de bovenste lade heeft een ruimte (vakken 1 : 2, geen vakindeling van LC5) met een bakje in het smalle vak", () => {
    const boven = o.modulair!.ruimte.inhoud["0.0"]![1]!.module as unknown as Lade & { ruimte: Ruimte };
    expect(boven.vakindeling).toBeUndefined();
    expect(boven.ruimte.vakindeling.rijen[0]!.vakken.map((v) => v.aandeel)).toEqual([1, 2]);
    expect(boven.ruimte.inhoud["0.0"]![0]!.module).toMatchObject({ soort: "bak", duim: true });
    expect(r.karton.some((k) => k.code.startsWith("LS"))).toBe(true);
    expect(r.karton.some((k) => k.code === "MA1")).toBe(true);
  });

  it("rekent zonder fout en houdt de invarianten (INV); geen scharnier, dus geen KB", () => {
    const c = { id: "modulair-ladekastje@standaard", kaart: "modulair-ladekastje", variant: "standaard" as const, maak: () => o };
    const { fouten } = proefLicht(c);
    expect(Object.entries(telling(fouten)).filter(([, n]) => n > 0)).toEqual([]);
    expect(r.scharnieren ?? []).toEqual([]);
  });

  it("BV6, GV9 en PZ3 zonder fout", () => {
    const stappen = handleidingStappen(o, r);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    expect(gvFouten(o, r, stappen)).toEqual([]);
    expect(onbekleedZichtbaar(o)).toEqual([]);
    // B8: de knop van elke lade ná haar frontplaat passen
    const nummer = (id: string) => stappen.find((s) => s.id === id || s.samenvoeging === id)!.nummer;
    expect(nummer("lade1.knop")).toBeGreaterThan(nummer("frontplaatPassen.lade1"));
    expect(nummer("lade2.knop")).toBeGreaterThan(nummer("frontplaatPassen.lade2"));
  });
});

describe("PZ3, BV6, GV8 met een frontplaat (de ontwerpen van stap E)", () => {
  const ontwerpen = nieuweOntwerpen095().filter(([n]) => n.includes("frontplaat"));

  it("zes ontwerpen met een frontplaat", () => {
    expect(ontwerpen.map(([n]) => n)).toEqual(["frontplaat lusje", "frontplaat knop", "frontplaat dikte 1,5", "frontplaat dikte 4 knop", "lk 3 voor frontplaat", "frontplaat ruimte bakje"]);
  });

  for (const [naam, o] of ontwerpen) {
    it(`${naam}: BV6, GV9 en PZ3 zonder fout`, () => {
      const r = berekenTemplate(o);
      const stappen = handleidingStappen(o, r);
      expect(volgordeFouten(o, r, stappen)).toEqual([]);
      expect(gvFouten(o, r, stappen)).toEqual([]);
      expect(onbekleedZichtbaar(o)).toEqual([]);
    });
  }

  it("B8: een knop vóór frontplaat passen is een fout van BV6", () => {
    const o = ontwerpen.find(([n]) => n === "frontplaat knop")![1];
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r);
    const fp = stappen.find((s) => s.samenvoeging === "frontplaatPassen")!;
    const fout = stappen.map((s) => (s.naFrontplaat ? { ...s, nummer: fp.nummer - 1 } : s));
    expect(volgordeFouten(o, r, fout)).toContainEqual(expect.stringContaining("niet na frontplaat passen (B8)"));
  });
});
