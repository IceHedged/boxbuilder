// Het zware deel van h27-matrix.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { CONTROLES, modulaireVoorbeelden, proefNieuw, telling } from "./helpers/composities";

describe("MT2 (klein deel, volledig): het beeldmodel en alle beeldcontroles geven 0 fouten", () => {
  for (const c of modulaireVoorbeelden().filter((x) => ["modulair-vb-naaidoos"].includes(x.kaart))) {
    it(c.id, () => {
      const uit = proefNieuw(c);
      const t = telling(uit.fouten);
      expect(CONTROLES.filter((code) => t[code]! > 0).map((code) => `${code}: ${uit.fouten[code]![0]}`)).toEqual([]);
    });
  }
});
