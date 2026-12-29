// Het zware deel van h27-096-vooraf.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { maakBeeldmodel } from "../../helpers/eens";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { ladetoren, reeks } from "../../helpers/ladetorens";

describe("V635 (O-096-69 (1)): Nodig bij de ladeplanken en de bovenplaat van de ladetoren", () => {
  const nodig = (o: Ontwerp) => {
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    return model.stappen.filter((s) => /legplank\.buiten:/.test(s.id)).map((s) => [s.id.replace(/^.*buiten:/, ""), ...s.nodig.karton.map((k) => `${k.code} × ${k.aantal}`)]);
  };
  it("twee verschillende rompen (5 en 3 lades): per romp haar eigen platen", () => {
    expect(nodig(ladetoren(reeks(5, 26), reeks(3, 40)))).toEqual([["legplank", "LG1 × 4"], ["ladebovenplaat", "LG1 × 1"], ["legplank", "LG1R × 2"], ["ladebovenplaat", "LG1R × 1"]]);
  });
});
