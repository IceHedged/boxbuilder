// Bouwplan 0.8.5, MT2 (H27): de matrix van de modulaire doos, helemaal. Per ontwerp: `berekenTemplate`, de
// invarianten, `maakBeeldmodel` zonder harde fout en alle beeldcontroles: 0 fouten. De bekende fouten van BC2b en BC3x
// in een bekleedstap (de bestaande recepten, zie `proefNieuw`) staan in tests/fixtures/0.8.5/nullijn-modulair.json en
// mogen alleen dalen. Draait met ZWAAR=1; bijwerken: BIJWERKEN=1; een deel: GEVAL=modulair-reeks (begin van het id).
import { writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { BEKEND_IN_BEKLEEDSTAP, composities, CONTROLES, gereedschapReeksen, gereedschapReeksen086, leesNullijnModulair, matrix086, matrix087Magneet, matrix087Module, matrix087Vanger, matrix087Venster, modulaireMatrix, modulaireVoorbeelden, proefNieuw, schrijfNullijnModulair, telling } from "./helpers/composities";

const kies = process.env.GEVAL?.split(",");
const kaarten = composities().filter((c) => c.kaart.startsWith("modulair-") || c.kaart.startsWith("magneetdoos"));
// MT12 (bouwplan 0.8.6): de paarsgewijze matrix van de nieuwe assen en 200 reeksen met de nieuwe gereedschappen;
// bouwplan 0.8.7, stap G: dezelfde combinaties met de basis magneet
const alle = [...kaarten, ...modulaireVoorbeelden(), ...modulaireMatrix(), ...gereedschapReeksen(), ...matrix086(), ...gereedschapReeksen086(), ...matrix087Magneet(), ...matrix087Vanger(), ...matrix087Module(), ...matrix087Venster()].filter((c) => !kies || kies.some((k) => c.id.startsWith(k)));
const bekend: Record<string, Record<string, number>> = {};
const rood: string[] = [];

describe("MT2: de matrix van de modulaire doos (zwaar)", () => {
  const oud = process.env.BIJWERKEN ? undefined : leesNullijnModulair();
  for (const c of alle) {
    it(c.id, () => {
      const uit = proefNieuw(c);
      bekend[c.id] = uit.bekend;
      const t = telling(uit.fouten);
      const fout = CONTROLES.filter((code) => t[code]! > 0);
      if (fout.length) rood.push(`${c.id}: ${fout.map((code) => `${code} ${t[code]} (${uit.fouten[code]![0]})`).join("; ")}`);
      expect(fout.map((code) => `${code}: ${uit.fouten[code]![0]}`), c.id).toEqual([]);
      if (oud?.perOntwerp[c.id]) for (const code of BEKEND_IN_BEKLEEDSTAP) expect(uit.bekend[code], `${code} (bekend)`).toBeLessThanOrEqual(oud.perOntwerp[c.id]![code] ?? 0);
    }, 120000);
  }
  afterAll(() => {
    if (process.env.ROOD) writeFileSync(process.env.ROOD, rood.join("\n") + "\n");
    if (kies) return;
    if (!oud) schrijfNullijnModulair(bekend);
    else expect(Object.keys(bekend).length, "ontwerpen").toBeGreaterThanOrEqual(oud.ontwerpen);
  });
});
