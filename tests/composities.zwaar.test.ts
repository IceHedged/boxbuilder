// Bouwplan 0.8.5, stap D (D3, D4; plan AR6): de hele compositiematrix. Per ontwerp: `berekenTemplate` zonder fout, de
// invarianten (stap C), `maakBeeldmodel` zonder harde fout (N45) en alle beeldcontroles (BC1–BC15, BC16, het
// reservebeeld en de extra controles). Draait met ZWAAR=1.
// De uitkomst van de eerste loop is de nullijn (tests/fixtures/0.8.5/nullijn.json): per ontwerp en per controle mag een
// aantal alleen dalen, en er valt geen ontwerp weg. Bijwerken na een stap die een fout herstelt: BIJWERKEN=1.
// Eén kaart: GEVAL=o4 (begin van het id); dan geen vergelijking van het geheel. BIJWERKEN=1 met GEVAL: alleen die kaart, alleen dalen.
// HZ1 (0.9.7, stap C2): een template in de lijst HERZIEN heeft dezelfde maat als een modulaire doos: "telt" = 0.
import { appendFileSync, existsSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { bc2c } from "../src/boxbuilder/kern/instructie/controle";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { bekleedStappen, composities, CONTROLES, leesNullijn, NULLIJN, proef, proefNieuw, schrijfNullijn, splitsBc2c, telling, werkNullijnBij, type Nullijn } from "./helpers/composities";

const kies = process.env.GEVAL?.split(",");
// de kaarten van 0.8.5 (modulaire doos, Magneetdoos) hebben hun eigen matrix met een eigen nullijn (MT2, MT6):
// tests/h27-matrix.zwaar.test.ts
const alle = composities().filter((c) => !/^(modulair-|magneetdoos)/.test(c.kaart) && (!kies || kies.some((k) => c.id.startsWith(k))));
const perOntwerp: Nullijn["perOntwerp"] = {};
const voorbeelden: Nullijn["voorbeelden"] = {};

describe("stap D: de compositiematrix (AR6)", () => {
  const oud = process.env.BIJWERKEN || !existsSync(NULLIJN) ? undefined : leesNullijn();

  for (const c of alle) {
    if (HERZIEN.includes(c.maak().template)) {
      it(`${c.id} (herzien)`, () => {
        const { fouten, bekend, bc2c: rest, schotflap } = proefNieuw(c);
        perOntwerp[c.id] = Object.fromEntries(CONTROLES.map((k) => [k, bekend[k] ?? 0]));
        // HZ1, V654: telt = 0 (elke fout buiten BC2b en BC3x in een bekleedstap, en BC2c)
        expect(Object.entries(fouten).flatMap(([k, l]) => l.map((f) => `${k}: ${f}`)), `${c.id}: telt`).toEqual([]);
        expect(rest, `${c.id}: BC2c`).toEqual([]);
        expect(schotflap, `${c.id}: V983`).toEqual([]);
        for (const code of CONTROLES) if (perOntwerp[c.id]![code]) (voorbeelden[code] ??= {})[c.id] = "bekend in een bekleedstap (HZ1, V654)";
        // bekend: in de nullijn, en alleen dalen (G23)
        if (oud) for (const code of CONTROLES) expect(perOntwerp[c.id]![code], code).toBeLessThanOrEqual(oud.perOntwerp[c.id]?.[code] ?? 0);
      }, 120000);
      continue;
    }
    it(c.id, () => {
      // O5-1, V390: BC2c in het geheugen van het zicht van de beeldproef (SD13)
      let ruw: string[] = [];
      const uit = proef(c, undefined, (m) => (ruw = bc2c(m)));
      perOntwerp[c.id] = telling(uit);
      // O5-1, V390 (ronde 0.9.3, versie 0.9.4): BC2c, "BC2b per beeld", naast de nullijn; bekend: BEKEND_094
      // V376: de telling, met de bekleedstappen zoals in `proefNieuw`
      if (process.env.BC2C_TELLING && ruw.length) appendFileSync(process.env.BC2C_TELLING, JSON.stringify({ id: c.id, bekleed: [...bekleedStappen(c)], bc2c: ruw }) + "\n");
      expect(splitsBc2c(c.id, ruw).rest, `${c.id}: BC2c`).toEqual([]);
      for (const [code, fouten] of Object.entries(uit)) if (fouten.length) (voorbeelden[code] ??= {})[c.id] = fouten[0]!;
      if (oud) for (const code of CONTROLES) expect(perOntwerp[c.id]![code], code).toBeLessThanOrEqual(oud.perOntwerp[c.id]?.[code] ?? 0);
    }, 120000);
  }

  afterAll(() => {
    if (kies) {
      if (process.env.BIJWERKEN) werkNullijnBij(perOntwerp, voorbeelden);
      return;
    }
    if (!oud) {
      schrijfNullijn(perOntwerp, voorbeelden);
      return;
    }
    // geen fout "oplossen" door een ontwerp weg te laten
    expect(Object.keys(perOntwerp).length, "ontwerpen").toBeGreaterThanOrEqual(oud.ontwerpen);
  });
});
