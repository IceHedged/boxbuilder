// Plan 0.7, 3.4: "Controles na een bewerking < 50 ms" (StabApp: 0,3–0,4 s vertraging). De analyse van de Studio
// (controles, reeks, draad, nummers) na één bewerking; de snelste van 5 keer, na één keer opwarmen.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { analyseer } from "../../src/stab/kern/analyse";
import { leesJson } from "../../src/stab/kern/json";
import { Ontwerp } from "../../src/stab/kern/ontwerp";
import { expand, type Patroon } from "../../src/stab/kern/patroon";
import { grens } from "../helpers/snelheid";

const ontwerp = (naam: string, maat?: number) =>
  Ontwerp.vanPatroon(expand(leesJson(readFileSync(`tests/stab/referentie/patronen/${naam}.json`, "utf8")) as Patroon, maat) as unknown as Patroon);

describe("3.4: controles na een bewerking", () => {
  for (const [naam, maat] of [["tortoise-99", undefined], ["kraakteken-210", undefined], ["lotus", 210]] as const)
    it(`${naam}: < 50 ms`, () => {
      const d = ontwerp(naam, maat);
      const voor = analyseer(d, "nl");
      expect(voor.naaibaar).toBe(true);
      expect(voor.problemen).toEqual([]);
      let snelste = Infinity;
      for (let i = 0; i < 6; i++) {
        // een bewerking: een punt van een gat een rasterstap opzij en terug
        const [h, [x, y]] = [...d.holes][3]!;
        d.verplaatsGat(h, x, y + (i % 2 ? -d.grid : d.grid));
        const t0 = performance.now();
        const a = analyseer(d, "nl");
        const duur = performance.now() - t0;
        expect(a.steps.length).toBeGreaterThan(0);
        if (i > 0) snelste = Math.min(snelste, duur);
      }
      expect(snelste).toBeLessThan(grens(50));
    });
});
