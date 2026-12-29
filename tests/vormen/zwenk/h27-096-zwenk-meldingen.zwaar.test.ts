// Het zware deel van h27-096-zwenk-meldingen.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { kernMeldingenVan } from "../../../src/boxbuilder/kern/modulair/romp-bediening";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { ZD, M, L, R, type K, type Stap, code, doe, lade, meldingen } from "../../helpers/zwenk-inhoud";

const BAK = (pad: string): Stap => [{ soort: "bak" }, pad];
const INZET = (pad: string): Stap => [{ soort: "inzet" }, pad];
const MAAN = (pad: string): Stap => [{ soort: "greep", greep: "halveMaan" }, pad];
const OVER = Math.round((M.rust - M.ts) * 10) / 10;

describe("V630 (5b): een lade in de wand waar de twee zwenkbakken elkaar raken", () => {
  it("ZN1, V567 (2): het gereedschap laat een lade met een lusje of een halve maan in de wand aan de naad toe; zonder iets in de doos botst er niets", () => {
    for (const [pad, naad] of [[L, "rechts"], [R, "links"]] as [string, K][]) {
      for (const greep of [[], [MAAN(pad)]]) {
        const o = doe(ZD, [lade(pad, naad), ...greep]);
        expect(zwenkFouten(o), pad).toEqual([]);
        const r = berekenTemplate(o);
        expect(r.meldingen, pad).toEqual([]);
        expect(kb5Van(r), pad).toEqual([]);
        expect(invarianten(r), pad).toEqual([]);
      }
    }
    // een knop past niet in de naad van 1,6: die weigering blijft (V567 (2))
    expect(code(ZD, [lade(L, "rechts"), [{ soort: "greep", greep: "knop" }, L]])).toBe("zwenkNaadWand");
  });
});

describe("V630 (6a): een losse bak of een inzet in de doos tegen de linker- of de rechterwand", () => {
  it("toegestaan, met de melding zwenk-zwenkLosseBak (de open bak ligt 2,9 over het vak); KB5 en de invarianten blijven groen", () => {
    for (const stap of [BAK("0.0.0"), INZET("0.0.0")]) {
      expect(code(ZD, [stap])).toBe("");
      const o = doe(ZD, [stap]);
      expect(zwenkFouten(o)).toEqual([]);
      expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkLosseBak", waarden: { over: OVER } }]);
      const r = berekenTemplate(o);
      expect(kb5Van(r)).toEqual([]);
      expect(invarianten(r)).toEqual([]);
      // V576 (3): de melding staat in het venster Meldingen
      expect(kernMeldingenVan(o, r.meldingen).map((m) => m.code)).toEqual(["zwenk-zwenkLosseBak"]);
    }
    // V567 (1): de bak rust 5,3 op de rand en ligt 5,3 − 2,4 = 2,9 over de binnenruimte (hetzelfde getal als `zwenkRand`)
    expect(OVER).toBe(2.9);
  });
});
