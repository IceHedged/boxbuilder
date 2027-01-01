// 27.35 MO1 (0.9.12, fase E; hoofdstuk 10 van het plan, matrix): de modules in de rompen van doos 5 (5 lagen): de doos, de middenbak, de
// zwenkbakken van laag 1, 2 en 3 en de ladekast eronder: nul rood, of een weigering met reden. Apart van de andere voorbeelden: KB5 over de
// baan van zes bakken kost ruim een seconde per module.
import { describe, expect, it } from "vitest";
import { doos5 } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { alleVoorvoegsels, modulesIn } from "../../helpers/opbouw-modules";

const ROMPEN = {
  "de doos": "",
  "de middenbak": "r1~",
  "de zwenkbak links op laag 1": "zwenkLinks~",
  "de zwenkbak rechts op laag 1": "zwenkRechts~",
  "de zwenkbak links op laag 2": "r2~",
  "de zwenkbak rechts op laag 2": "r3~",
  "de bovenste zwenkbak links": "r4~",
  "de bovenste zwenkbak rechts": "r5~",
  "de ladekast eronder": "r6~",
} as const;

describe("MO1: doos 5: nul rood, of een weigering met reden", () => {
  it("de lijst: elke romp van doos 5", () => {
    expect(alleVoorvoegsels(doos5()).sort()).toEqual([...Object.values(ROMPEN)].sort());
  });
  it.each(Object.entries(ROMPEN))("%s", (naam, romp) => {
    const { rood, aanvaard, geweigerd } = modulesIn(doos5(), [romp]);
    console.info(`doos5, ${naam}: aanvaard ${aanvaard}, geweigerd ${geweigerd}`);
    expect(rood).toEqual([]);
    expect(aanvaard).toBeGreaterThan(2);
  }, 120_000);
});
