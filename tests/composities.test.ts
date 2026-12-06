// Bouwplan 0.8.5, stap D (D2–D4; plan AR6): de compositiematrix, het kleine deel dat in `npm test` draait. Alle
// ontwerpen van de matrix: `berekenTemplate` zonder fout en de invarianten (stap C). Een vaste steekproef: ook
// `maakBeeldmodel` en alle beeldcontroles. De hele matrix draait in tests/composities.zwaar.test.ts (ZWAAR=1).
// De nullijn (D4) staat in tests/fixtures/0.8.5/nullijn.json: een aantal mag alleen dalen.
import { describe, expect, it } from "vitest";
import { INV_CODES } from "../src/boxbuilder/kern/invarianten";
import { KAARTEN } from "../src/boxbuilder/kern/templates";
import { composities, CONTROLES, leesNullijn, MAATVARIANTEN, proef, proefLicht, SEED, steekproef, telling, willekeur } from "./helpers/composities";

const alle = composities();
const nullijn = leesNullijn();

describe("stap D: de generator (D2)", () => {
  it("fase 1: de 19 kaarten × 3 maatvarianten", () => {
    expect(alle.length).toBe(KAARTEN.length * MAATVARIANTEN.length);
    expect(new Set(alle.map((c) => c.id)).size).toBe(alle.length);
    expect(new Set(alle.map((c) => c.kaart)).size).toBe(KAARTEN.length);
    expect(MAATVARIANTEN.map((v) => [v.id, v.factor])).toEqual([["standaard", 1], ["klein", 0.8], ["groot", 1.3]]);
  });

  it("alle invoer × de factor; een aantal blijft", () => {
    const maten = (id: string) => Object.fromEntries(Object.entries(alle.find((c) => c.id === id)!.maak().parameters).map(([k, p]) => [k, p?.waarde]));
    expect(maten("o1@standaard")).toMatchObject({ Li: 225, Wi: 150, Hi: 35 });
    expect(maten("o1@klein")).toMatchObject({ Li: 180, Wi: 120, Hi: 28 });
    expect(maten("o1@groot")).toMatchObject({ Li: 292.5, Wi: 195, Hi: 45.5 });
    expect(maten("o5@groot")).toMatchObject({ Bi: 208, D: 162.5, n: 3, Hk: 54.6 });
    expect(maten("veelhoek@klein")).toMatchObject({ n: 8, W: 96, Hi: 48, u: 12 });
  });

  it("een vaste seed geeft elke keer dezelfde matrix en dezelfde steekproef", () => {
    const a = willekeur(SEED);
    const b = willekeur(SEED);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(willekeur(SEED + 1)()).not.toBe(willekeur(SEED)());
    expect(JSON.stringify(composities().map((c) => [c.id, c.maak()]))).toBe(JSON.stringify(alle.map((c) => [c.id, c.maak()])));
    expect(steekproef(alle, 3).map((c) => c.id)).toEqual(steekproef(composities(), 3).map((c) => c.id));
    expect(new Set(steekproef(alle, 3).map((c) => c.variant)).size).toBe(3);
  });

  it("de nullijn kent elk ontwerp van de matrix en elke controle", () => {
    expect(Object.keys(nullijn.perOntwerp).sort()).toEqual(alle.map((c) => c.id).sort());
    for (const c of alle) expect(Object.keys(nullijn.perOntwerp[c.id]!).sort(), c.id).toEqual([...CONTROLES].sort());
  });
});

describe("stap D: berekenTemplate en de invarianten op de hele matrix (D3, licht)", () => {
  for (const c of alle) {
    it(c.id, () => {
      const t = telling(proefLicht(c).fouten);
      for (const code of ["bereken", ...INV_CODES]) expect(t[code], code).toBeLessThanOrEqual(nullijn.perOntwerp[c.id]![code]!);
    });
  }
});

describe("stap D: de volledige proef op een vaste steekproef (D3)", () => {
  for (const c of steekproef(alle, 3)) {
    it(c.id, () => {
      const t = telling(proef(c));
      for (const code of CONTROLES) expect(t[code], code).toBeLessThanOrEqual(nullijn.perOntwerp[c.id]![code]!);
    });
  }
});
