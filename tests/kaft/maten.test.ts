// KaftCraft, KT1–KT4: de maten zijn gelijk aan docs/ui-mockup-kaft/referentie.json.
import { describe, expect, it, test } from "vitest";
import { instVan, kadogireVan, matenVan, metPatroon, passendeBreedte, standaardBreedte } from "../../src/kaft/kern/maten";
import { GRENZEN, type Kaftvorm } from "../../src/kaft/kern/ontwerp";
import { hoekmarge, maakStukken } from "../../src/kaft/kern/stukken";
import { sizesOf } from "../../src/stab/kern/patroon";
import { alles, boek, GAREN, PATRONEN, REFERENTIE } from "./helpers/boek";

const maten = (S: ReturnType<typeof boek>) => matenVan(S, instVan(S), GAREN);
const vorm = (vlak: string): Kaftvorm => ({ id: 1, vlak, vorm: "cirkel", x: 0, y: 0, l: 5, b: 5, hoog: true });

describe("KT1: formaten", () => {
  test.each(Object.entries(REFERENTIE.formaten))("KC:KR11: %s → %i", (sleutel, breedte) => {
    const [naam, maat] = sleutel.split("/") as [string, string];
    const S = boek(naam, Number(maat));
    expect(sizesOf(PATRONEN.get(naam)!)).toContain(Number(maat));
    expect(passendeBreedte({ ...S, T: 10 }, instVan(S), GAREN)).toBe(breedte);
  });
  test.each([[50, 81], [60, 97], [99, 160], [105, 170], [117, 189], [180, 291], [148, 105], [210, 148], [297, 210]])("KC:KR11: rug %i → breedte %i", (rug, breedte) => expect(standaardBreedte(rug)).toBe(breedte));
});

describe("KT2: ontwerpen", () => {
  it("er zijn 96 ontwerpen", () => expect(REFERENTIE.ontwerpen).toHaveLength(96));
  test.each(REFERENTIE.ontwerpen.map((r) => [`${r.patroon} ${r.rug}, ${r.omslag}, T ${r.T}`, r] as const))("KC:KR1–KC:KR6, KC:KE2–KC:KE5: %s", (_, r) => {
    const S = boek(r.patroon, r.rug, r.omslag, { T: r.T, W: r.W, strook: true, hoek: true, kado: true });
    const m = maten(S);
    const st = maakStukken(S, m, [], "nl");
    const gelijk = (a: unknown, b: unknown, pad: string): void => {
      if (typeof b === "number") return void expect(Math.abs((a as number) - b), `${pad}: ${String(a)} is niet ${b}`).toBeLessThanOrEqual(0.001);
      if (typeof b === "object" && b !== null) {
        expect(Object.keys(a as object), pad).toEqual(Object.keys(b));
        for (const [k, v] of Object.entries(b)) gelijk((a as Record<string, unknown>)[k], v, `${pad}.${k}`);
      } else expect(a, pad).toBe(b);
    };
    const keten = (q: "voor" | "achter") => m.keten[q].map((d) => [d.naam, d.a, d.b]);
    gelijk([m.d, m.h, m.strook, m.linnen, m.hoek, m.fout], [r.draad, r.h, r.strook, r.linnen, r.hoek, r.fout], "maten");
    gelijk([keten("voor"), keten("achter")], [r.keten.voor, r.keten.achter], "keten");
    gelijk(st.borden.map((b) => [b.code, b.naam, b.dikte, b.b, b.h]), r.borden, "borden");
    gelijk(st.delen.map((d) => [d.code, d.naam, d.b, d.h]), r.delen, "delen");
  });
});

describe("KT3: dozen", () => {
  test.each(REFERENTIE.dozen.map((r) => [`${r.soort}, ${r.omslag}`, r] as const))("KC:KD1, KC:KD2: %s", (_, r) => {
    const S = boek(r.patroon, r.rug, r.omslag, { T: r.T, W: r.W });
    S.doos = { ...S.doos, soort: r.soort, t: r.t };
    const { maat, doos } = alles(S);
    expect({ hoogte: maat.hoogte, breedte: maat.breedte, dikte: maat.dikte }).toEqual(r.boekBuiten);
    expect(doos.r.buitenmaat).toMatchObject(r.doosBuiten);
    expect(doos.r.karton.map((k) => [k.code, k.lengte, k.breedte, k.aantal])).toEqual(r.karton);
    expect(doos.r.meldingen.map((q) => q.code)).toEqual(r.meldingen);
  });
});

describe("KT4: reliëf en breedte", () => {
  const rug = (wijzig: Parameters<typeof boek>[3]) => {
    const m = maten(boek("tornado-210", 210, "notebook-vast", { T: 10, ...wijzig }));
    const d = m.keten.voor.find((q) => q.naam === "rugdeel")!;
    const klap = m.keten.voor.find((q) => q.naam === "klapdeel")!;
    return { rug: d.b - d.a, klap: klap.b - klap.a, breedte: m.keten.voor.at(-1)!.b };
  };
  it("KC:KR10: een verhoogde vorm maakt het rugdeel breder", () => {
    const zonder = rug({});
    expect(zonder.rug).toBeCloseTo(9.5, 6);
    expect(rug({ relief: [vorm("voor")] }).rug).toBeCloseTo(10.5, 6);
    expect(rug({ relief: [vorm("achter")] }).rug).toBeCloseTo(10.5, 6);
    // het klapdeel telt ook: één laag voor elk bord dat bij het omslaan ertussen ligt
    expect(rug({ relief: [vorm("voor:klapdeel"), vorm("voor"), vorm("achter")] }).rug).toBeCloseTo(12.5, 6);
    // een vorm op het rugdeel maakt het klapdeel langer; de kaft blijft even breed
    const op = rug({ relief: [vorm("voor:rugdeel")] });
    expect(op.klap).toBeCloseTo(zonder.klap + 1, 6);
    expect([op.breedte, zonder.breedte]).toEqual([148, 148]);
  });
  it("KC:KR10: een verdiepte vorm telt niet", () => expect(rug({ relief: [{ ...vorm("voor"), hoog: false }] })).toEqual(rug({})));
  it("KC:KR12: alleen een andere rugmaat verandert de breedte", () => {
    const S = boek("lotus", 210, "notebook-vast", { W: 155 });
    expect(metPatroon(S, PATRONEN.get("tornado-210")!, 210, GAREN).W).toBe(155);
    expect(metPatroon(S, S.patroon, 297, GAREN).W).toBe(210);
  });
  it("KC:KR12, KC:KR13: A6 met een Notebook en T = 12 is te smal; een nieuwe rugmaat kiest de kleinste breedte die past", () => {
    const S = boek("lotus-148", 148, "notebook-vast", { W: 105 });
    expect(maten(S).fout).toEqual(["smalplat"]);
    const W = metPatroon({ ...S, maat: 210 }, S.patroon, 148, GAREN).W;
    expect(W).toBeGreaterThan(105);
    expect(maten({ ...S, W }).fout).toEqual([]);
    expect(maten({ ...S, W: W - 1 }).fout).toEqual(["smalplat"]);
  });
  it("KC:KR4: onder 4 mm rugdeel de melding dunblok", () => expect(maten(boek("tornado-210", 210, "notebook-vast", { T: 1, c: 1 })).fout).toContain("dunblok"));
  it("KC:KR14: de grenzen van de breedte", () => expect(GRENZEN.W).toEqual([30, 400]));
  it("KC:KR6: de kadogire met omslag 3, zijlipje 3 en speling 0", () => {
    const G = kadogireVan(boek("tornado-210", 210, "enkel-vast", { T: 12 }), 210);
    expect([G.ti, G.tab, G.T, G.W, G.H]).toEqual([3, 3, 12, 62, 56]);
  });
  it("KC:KE2: de hoekmarge is die van H2.1, langs de rand gemeten", () => expect(hoekmarge(2)).toBe(5));
});
