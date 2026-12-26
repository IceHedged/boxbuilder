// H13, SG1–SG7 (plan 0.5, Y4): pen, lus en lusje in 3D en verslepen; de plaats komt uit de kern.
import { metFrontplaat } from "./voorbeeld";
import { describe, expect, it } from "vitest";
import { sleepLusje, sleepSluiting } from "../src/boxbuilder/kern/bouwstenen/sluiting";
import { lusjeBlokken, sluitingBlokken } from "../src/boxbuilder/kern/sluiting3d";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan as maakTemplateHandleiding } from "../src/boxbuilder/pdf/handleiding";

const maat = (b: { min: number[]; max: number[] }) => [0, 1, 2].map((i) => +(b.max[i]! - b.min[i]!).toFixed(3));
const midden = (b: { min: number[]; max: number[] }) => [0, 1, 2].map((i) => (b.min[i]! + b.max[i]!) / 2);

describe("SG1: sluiting in 3D", () => {
  it("chitsu A: 2 pennen 30 × 7 × 3 op S1, in de lus, lipje 8 breed aan P3", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "A"));
    const b = sluitingBlokken(r);
    const pennen = b.filter((x) => x.code === "pen");
    expect(pennen).toHaveLength(2);
    for (const p of pennen) expect([...maat(p)].sort((x, y) => x - y)).toEqual([3, 7, 30]);
    // de pen ligt evenwijdig aan de rand (z), op de buitenkant van S1 (−x), in het midden van S1 (y = 10)
    const S1 = r.blokken.find((x) => x.id === "S1")!;
    expect(maat(pennen[0]!)[2]).toBe(30);
    expect(pennen[0]!.max[0]).toBeLessThanOrEqual(S1.min[0] + 1e-9);
    expect(midden(pennen[0]!)[1]).toBeCloseTo(10, 6);
    // S3: 0,22 × 212 vanaf het begin van de rand
    const z0 = S1.min[2];
    expect(midden(pennen[0]!)[2]! - z0).toBeCloseTo(46.64, 6);
    expect(pennen.map((p) => p.volgt)).toEqual(["P3", "P3"]);
    const lipjes = b.filter((x) => x.code === "lipje");
    expect(lipjes).toHaveLength(2);
    expect(maat(lipjes[0]!)[2]).toBe(8);
    expect(b.filter((x) => x.code === "lus").every((x) => x.volgt === "S1")).toBe(true);
  });

  it("O4: lus op K0, 12 onder de naad", () => {
    const r = berekenTemplate(nieuwOntwerpVan("o4", "nl"));
    const K0 = r.blokken.find((x) => x.id === "K0")!;
    const pen = sluitingBlokken(r).find((x) => x.code === "pen")!;
    expect(midden(pen)[1]).toBeCloseTo(K0.max[1] - 12, 6);
    expect(pen.min[2]).toBeGreaterThanOrEqual(K0.max[2] - 1e-9);
  });

  it("SG2: O5: elk lusje zichtbaar, band 6, op halve fronthoogte, volgt het front", () => {
    const r = berekenTemplate(nieuwOntwerpVan("o5", "nl"));
    const l = lusjeBlokken(r);
    expect(l).toHaveLength(3);
    for (const x of l) {
      expect(maat(x)[0]).toBe(6);
      const front = r.blokken.find((b) => b.id === x.volgt)!;
      expect(midden(x)[1]).toBeCloseTo((front.min[1] + front.max[1]) / 2, 6);
      expect(midden(x)[0]).toBeCloseTo((front.min[0] + front.max[0]) / 2, 6);
    }
  });
});

describe("SG3–SG5: verslepen", () => {
  const rand = 212;
  const auto = [46.64, 165.36];

  it("SG3, SG4: 20 naar het midden, symmetrie: beide pennen verschuiven; stap 1 mm", () => {
    expect(sleepSluiting(auto, 0, 46.64 + 20, rand, { symmetrie: true, fijn: false })).toEqual([67, 145]);
  });

  it("SG4: Shift = alleen deze sluiting", () => {
    expect(sleepSluiting(auto, 0, 66.64, rand, { symmetrie: false, fijn: false })).toEqual([67, 165.36]);
  });

  it("SG3: Alt = stap 0,1", () => {
    expect(sleepSluiting(auto, 0, 66.64, rand, { symmetrie: true, fijn: true })).toEqual([66.6, 145.4]);
  });

  it("SG5: ≥ 30 van het eind; ≥ 40 tussen twee sluitingen", () => {
    expect(sleepSluiting(auto, 0, 5, rand, { symmetrie: true, fijn: false })).toEqual([30, 182]);
    expect(sleepSluiting(auto, 0, 100, rand, { symmetrie: true, fijn: false })).toEqual([86, 126]);
    expect(sleepSluiting(auto, 0, 150, rand, { symmetrie: false, fijn: false })).toEqual([125, 165.36]);
  });

  it("SG5: lusje binnen het front, ≥ 10 van de rand", () => {
    // het midden van het lusje (band 6) ligt ≥ 10 + 3 van de rand van het front
    expect(sleepLusje(158, 2)).toBe(13);
    expect(sleepLusje(158, 150)).toBe(145);
    expect(sleepLusje(158, 60.4)).toBe(60);
    expect(sleepLusje(158, 60.44, true)).toBe(60.4);
  });
});

describe("SG6, SG7: vastgezette plaats in de kern, stuklijst en handleiding", () => {
  function metPosities(posities: number[]): Ontwerp {
    const o = nieuwOntwerpVan("chitsu", "nl", "A");
    return { ...o, sluiting: { aantal: "auto", penLengte: 30, posities } };
  }

  it("de kern gebruikt de vastgezette plaats", () => {
    const r = berekenTemplate(metPosities([67, 145]));
    expect(r.sluiting!.posities).toEqual([67, 145]);
    expect(r.sluiting!.vastgezet).toBe(true);
    expect(berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "A")).sluiting!.vastgezet).toBe(false);
  });

  it("de handleiding toont de nieuwe maat", () => {
    const o = metPosities([67, 145]);
    const h = maakTemplateHandleiding(o, berekenTemplate(o), "nl");
    const tekst = h.paginas.map((p) => p.svg).join(" ");
    // V702 (0.9.7, O-6): 67 en 145 op een rand van 212 liggen even ver van beide einden: één maat (was: "67, 145" zonder rand)
    expect(tekst.replace(/<[^>]+>\s*/g, " ").replace(/\s+/g, " ")).toContain("Midden van elke sluiting: 67 mm van elk eind van de rand.");
  });

  it("de lusjes volgen de versleepte plaats", () => {
    const o = { ...metFrontplaat(nieuwOntwerpVan("o5", "nl")), lusjes: { lade2: 30 } };
    const r = berekenTemplate(o);
    const l = lusjeBlokken(r, o.lusjes).find((x) => x.volgt === "LF2")!;
    const front = r.blokken.find((b) => b.id === "LF2")!;
    expect(midden(l)[0]! - front.min[0]!).toBeCloseTo(30, 6);
  });
});
