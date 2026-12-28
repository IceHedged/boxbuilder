// Bouwplan 0.8.5, stap D (D2–D4; plan AR6): de compositiematrix, het kleine deel dat in `npm test` draait. Alle
// ontwerpen van de matrix: `berekenTemplate` zonder fout en de invarianten (stap C). Een vaste steekproef: ook
// `maakBeeldmodel` en alle beeldcontroles. De hele matrix draait in tests/composities.zwaar.test.ts (ZWAAR=1).
// De nullijn (D4) staat in tests/fixtures/0.8.5/nullijn.json: een aantal mag alleen dalen.
import { describe, expect, it } from "vitest";
import { INV_CODES } from "../src/boxbuilder/kern/invarianten";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { KAARTEN } from "../src/boxbuilder/kern/templates";
import { composities, CONTROLES, leesNullijn, MAATVARIANTEN, proef, proefLicht, proefNieuw, SEED, steekproef, telling, willekeur } from "./helpers/composities";
import { TEMPLATES_085 } from "./helpers/kaarten-08";

const alle = composities();
const nullijn = leesNullijn();

describe("stap D: de generator (D2)", () => {
  it("elke kaart × 3 maatvarianten (fase 1: de 19 kaarten; fase 2 en 3: ook de kaarten van 0.8.5)", () => {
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

  it("de nullijn kent elk ontwerp van fase 1 (19 kaarten × 3) en elke controle; er valt geen ontwerp weg", () => {
    const ids = new Set(alle.map((c) => c.id));
    expect(nullijn.ontwerpen).toBeGreaterThanOrEqual(57);
    for (const id of Object.keys(nullijn.perOntwerp)) {
      expect(ids.has(id), id).toBe(true);
      expect(Object.keys(nullijn.perOntwerp[id]!).sort(), id).toEqual([...CONTROLES].sort());
    }
    for (const c of alle.filter((x) => !TEMPLATES_085.includes(x.maak().template))) expect(nullijn.perOntwerp[c.id], c.id).toBeDefined();
  });
});

describe("stap D: berekenTemplate en de invarianten op de hele matrix (D3, licht)", () => {
  for (const c of alle) {
    it(c.id, () => {
      const t = telling(proefLicht(c).fouten);
      // MT2: een ontwerp dat niet in de nullijn staat, is nieuw in 0.8.5: daar is elke fout een fout (0)
      for (const code of ["bereken", ...INV_CODES]) expect(t[code], code).toBeLessThanOrEqual(nullijn.perOntwerp[c.id]?.[code] ?? 0);
    });
  }
});

describe("stap D: de volledige proef op een vaste steekproef (D3)", () => {
  // de vaste steekproef van fase 1 komt uit de 19 kaarten; de kaarten van 0.8.5 hebben hun eigen kleine deel (MT2)
  for (const c of steekproef(alle.filter((x) => !TEMPLATES_085.includes(x.maak().template)), 3).filter((x) => x.id !== "o4@groot")) { // W1 (0.9.7, V906): o4@groot in composities-w1.zwaar.test.ts
    it(c.id, () => {
      // HZ1 (0.9.7, stap C2): een template in de lijst HERZIEN heeft de maat van een modulaire doos: "telt" = 0
      if (HERZIEN.includes(c.maak().template)) {
        const { fouten, bekend, bc2c } = proefNieuw(c);
        expect(Object.entries(fouten).flatMap(([k, l]) => l.map((f) => `${k}: ${f}`))).toEqual([]);
        expect(bc2c).toEqual([]);
        for (const [code, n] of Object.entries(bekend)) if (code !== "BC2c") expect(n, code).toBeLessThanOrEqual(nullijn.perOntwerp[c.id]?.[code] ?? 0);
        return;
      }
      const t = telling(proef(c));
      for (const code of CONTROLES) expect(t[code], code).toBeLessThanOrEqual(nullijn.perOntwerp[c.id]?.[code] ?? 0);
    });
  }
});
