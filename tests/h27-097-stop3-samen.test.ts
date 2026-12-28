// V1007 (0.9.7, na STOP 3, het samenvoegen; hoort bij antwoord 10a: V1000 en V1001; H11.2, H27.23, KP4): een steun of scharniersteun
// met een eigen dikte: het strookje op de bovenrand is zo breed als die dikte, niet als die van de doos.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { matrix092Materiaal } from "./helpers/composities";

describe("V1007: het strookje volgt de eigen dikte van het deel", () => {
  const o = matrix092Materiaal().find((c) => c.id === "modulair-mat-077@standaard")!.maak();
  const r = berekenTemplate(o);
  const delen = berekenPapier(o, r).flatMap((p) => p.keuzes.flatMap((k) => k.optie.delen));
  it.each([["KS1", 126.5, 117.5], ["ST2", 0, 0]])("%s: de vouwlijnen liggen op de rand van een plaat van 3,5; de velmaat blijft", (naam, b, h) => {
    const plaat = r.karton.find((x) => x.code === naam)!;
    const d = delen.find((x) => x.naam === naam || x.naam.startsWith(`${naam}.`))!;
    expect(plaat.dikte).toBe(3.5);
    if (b) expect([d.b, d.h]).toEqual([b, h]);
    // (lengte + 16) × (2 × hoogte + 3,5): de helften zijn zo hoog als de plaat, het strookje is 8 × 3,5
    expect(d.h).toBeCloseTo(2 * plaat.breedte + 3.5, 6);
    const ys = [...new Set(d.uitslag!.vouwlijnen.filter((l) => l.van.y === l.naar.y).map((l) => l.van.y))].sort((x, y) => x - y);
    expect(ys).toHaveLength(2);
    expect(ys[1]! - ys[0]!).toBeCloseTo(3.5, 6);
    expect(ys[0]!).toBeCloseTo(plaat.breedte, 6);
  });
});
