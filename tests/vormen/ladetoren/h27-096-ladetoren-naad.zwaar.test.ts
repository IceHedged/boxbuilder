// Het zware deel van h27-096-ladetoren-naad.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { bc19 } from "../../../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../../helpers/eens";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { ladetoren, LEEG, reeks } from "../../helpers/ladetorens";

const HALVE_MAAN = { greep: "halveMaan" };

describe("LO1, V600, V623: de sluiting en de handleiding", () => {
  // (vijf lage fronten: was "Handleiding: 2 fouten"; één hoog front: de strook lag een halve slag gedraaid, zonder melding)
  it.each([["vijf lage lades", 5, 26, 2]] as const)("BK4, BC19, O-096-53: %s met een halve maan: de boog van het buitenvel bij het front, het bodemvel op de bodem", (_naam, n, hoogte, soorten) => {
    const o = ladetoren(reeks(n, hoogte, HALVE_MAAN), LEEG()); // (met papier op elk vlak: één lade heet `lade`)
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    expect(bc19(model)).toEqual([]);
    const stappen = model.stappen.filter((s) => /lade\d*\.buiten(:|$)/.test(s.id));
    expect(stappen.length).toBe(soorten);
    // het vel naast de lade: het paneel dat het front (LH) draagt is dat met de boog (meer dan vier hoeken)
    for (const s of stappen) expect(s.beelden[0]!.papier.filter((x) => x.op?.startsWith("LH")).map((x) => x.punten.length > 4), s.id).toEqual([true]);
  });
});
