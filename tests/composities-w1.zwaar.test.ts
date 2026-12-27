// Het zware deel van composities.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { composities, CONTROLES, leesNullijn, proef, proefNieuw, steekproef, telling } from "./helpers/composities";
import { TEMPLATES_085 } from "./helpers/kaarten-08";

const alle = composities();
const nullijn = leesNullijn();

describe("stap D: de volledige proef op een vaste steekproef (D3)", () => {
  // de vaste steekproef van fase 1 komt uit de 19 kaarten; de kaarten van 0.8.5 hebben hun eigen kleine deel (MT2)
  for (const c of steekproef(alle.filter((x) => !TEMPLATES_085.includes(x.maak().template)), 3).filter((x) => x.id === "o4@groot")) {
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
