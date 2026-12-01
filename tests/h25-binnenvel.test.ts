// Plan 0.8, BB9 (besluit gebruiker, 30 nov 2026): de binnenkant van een kast (platen op linnen met scharnieren) is
// één vel binnenpapier over alle platen en spleten. Past het niet, dan stukken met de naad midden in een spleet.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { binnenVelKeuzes, binnenVelStukken } from "../src/boxbuilder/kern/bekleding/vormen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const spec = (template: string, preset?: string) => {
  const o = nieuwOntwerpVan(template as "o2", "nl", preset, template);
  const r = berekenTemplate(o);
  return { o, r, spec: r.bekleding.find((v) => v.id === "kast.binnen")!.extra!.binnenVel! };
};

describe("BB9: binnenvel van een kast", () => {
  it("de kasten met binnenbekleding hebben een binnenvel: o2, o4, chitsu A/B/C; D4 (schalen) niet", () => {
    for (const [t, p] of [["o2"], ["o4"], ["chitsu", "A"], ["chitsu", "B"], ["chitsu", "C"]] as const) expect(spec(t, p).spec, `${t}${p ?? ""}`).toBeDefined();
    const d4 = berekenTemplate(nieuwOntwerpVan("d4", "nl"));
    expect(d4.bekleding.find((v) => v.type === "kast-binnen")?.extra?.binnenVel).toBeUndefined();
  });
  it("o2: één vel 240,5 × 141,5 met 4 vouwlijnen per spleet (de gleuf)", () => {
    const [s] = binnenVelStukken("kast.binnen", spec("o2").spec, 2);
    expect([s!.uitslag.breedte, s!.uitslag.hoogte]).toEqual([240.5, 141.5]);
    expect(s!.uitslag.vouwlijnen).toHaveLength(8);
    expect(s!.codes).toEqual(["K1", "K2", "K3"]);
  });
  it("de naad ligt midden op de bodem van een spleet", () => {
    const keuzes = binnenVelKeuzes("kast.binnen", spec("o2").spec, 2);
    expect(keuzes.map((k) => k.length)).toEqual([1, 2, 3]);
    const [a, b] = keuzes[1]!;
    // K1 (100) + gleuf (7) + K2 (26,5) + halve gleuf (2 + 1,5) = 137; halve gleuf (1,5 + 2) + K3 (100) = 103,5
    expect(a!.uitslag.breedte).toBe(137);
    expect(b!.uitslag.breedte).toBe(103.5);
    expect(a!.uitslag.breedte + b!.uitslag.breedte).toBe(240.5);
  });
  it("chitsu B: een kruis door P2 met de kopkleppen", () => {
    const [s] = binnenVelStukken("kast.binnen", spec("chitsu", "B").spec, 2);
    expect(s!.uitslag.contour).toHaveLength(12);
    expect(s!.codes).toEqual(expect.arrayContaining(["P1", "S1", "P2", "S2", "P3", "E1", "F1", "E2", "F2"]));
  });
  it("H2, H9.3: past het vel niet op het papier, dan twee stukken", () => {
    const { o, r } = spec("o2");
    const binnen = o.papiersoorten!.find((p) => p.palet === "binnen")!;
    binnen.vellen = [{ breedte: 210, hoogte: 148, aantal: 4 } as never];
    const k = berekenPapier(o, r).flatMap((x) => x.keuzes).find((x) => x.laag === "kast.binnen")!;
    expect(k.optie.delen.map((d) => d.b)).toEqual([137, 103.5]);
  });
});
