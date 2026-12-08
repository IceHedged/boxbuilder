// Bouwplan 0.8.5, MT2 (H27): het kleine deel van de matrix van de modulaire doos dat in `npm test` draait. Licht
// (`berekenTemplate` zonder fout en de invarianten van stap C) op de hele matrix, de voorbeelden en de reeksen van
// het gereedschap; de volledige proef (beeldmodel en alle beeldcontroles) op de Naaidoos en de Schrijfdoos.
// De hele matrix met de volledige proef: tests/h27-matrix.zwaar.test.ts (ZWAAR=1).
import { describe, expect, it } from "vitest";
import { CONTROLES, gereedschapReeksen, modulaireMatrix, modulaireVoorbeelden, proefLicht, proefNieuw, telling } from "./helpers/composities";

describe("MT2 (licht): elk ontwerp van de matrix rekent zonder fout en houdt de invarianten", () => {
  const matrix = modulaireMatrix();
  // bouwplan 0.8.7, stap G (MD23): de vierde basisdoos, magneet (was 3 × … = 270)
  it("de matrix: 4 basisdozen × 3 dragers × 3 vakindelingen × 5 bakken × 2 maten = 360 ontwerpen, elk met een eigen id", () => {
    expect(matrix).toHaveLength(360);
    expect(new Set(matrix.map((c) => c.id)).size).toBe(360);
  });
  for (const c of matrix) {
    it(c.id, () => {
      const t = telling(proefLicht(c).fouten);
      expect(Object.entries(t).filter(([, n]) => n > 0)).toEqual([]);
    });
  }
  it("de voorbeelden (27.13 en de randgevallen)", () => {
    for (const c of modulaireVoorbeelden()) {
      const t = telling(proefLicht(c).fouten);
      expect(Object.entries(t).filter(([, n]) => n > 0), c.id).toEqual([]);
    }
  });
  // MT3: reeksen van willekeurig gereedschap (vaste seed): elk ontwerp dat het gereedschap oplevert, rekent zonder fout
  const reeksen = gereedschapReeksen();
  it("MT3: er zijn reeksen", () => expect(reeksen.length).toBeGreaterThan(0));
  for (const c of reeksen) {
    it(c.id, () => {
      const t = telling(proefLicht(c).fouten);
      expect(Object.entries(t).filter(([, n]) => n > 0)).toEqual([]);
    });
  }
});

describe("MT2 (klein deel, volledig): het beeldmodel en alle beeldcontroles geven 0 fouten", () => {
  for (const c of modulaireVoorbeelden().filter((x) => ["modulair-vb-naaidoos", "modulair-vb-schrijfdoos"].includes(x.kaart))) {
    it(c.id, () => {
      const uit = proefNieuw(c);
      const t = telling(uit.fouten);
      expect(CONTROLES.filter((code) => t[code]! > 0).map((code) => `${code}: ${uit.fouten[code]![0]}`)).toEqual([]);
    });
  }
});
