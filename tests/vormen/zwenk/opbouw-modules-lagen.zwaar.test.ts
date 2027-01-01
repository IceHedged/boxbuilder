// 27.35 MO1 (0.9.12, fase E; hoofdstuk 10 van het plan, matrix): de modules in de rompen van doos 5 (5 lagen): de doos, de middenbak, de
// zwenkbakken van laag 1, 2 en 3 en de ladekast eronder: nul rood, of een weigering met reden. Apart van de andere voorbeelden: KB5 over de
// baan van zes bakken kost ruim een seconde per module.
import { describe, expect, it } from "vitest";
import { doos5 } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { KAP_COMBINATIES } from "../../helpers/opbouw-combinaties";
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

describe("MO1, SA3, VG1: de modules onder een kap zonder trap: nul rood, of een weigering met reden", () => {
  const kap = (naam: string) => KAP_COMBINATIES.find((x) => x.naam === naam)!.maak();
  it.each([
    ["een kap op een doos met een middenbak en een ladevak eronder", ["", "r1~", "r2~", "r3~", "r4~"]],
    ["een kap zonder trap, met een middenbak", ["", "r1~"]],
    ["een kap met alleen een losse romp", ["", "r1~"]],
    ["een kap met twee lagen zwenkbakken op een vaste bak", ["", "r8~", "zwenkLinks~", "r1~"]],
  ] as const)("%s", (naam, rompen) => {
    const o = kap(naam);
    for (const r of rompen) expect(alleVoorvoegsels(o)).toContain(r);
    const { rood, aanvaard, geweigerd } = modulesIn(o, rompen);
    console.info(`${naam}: aanvaard ${aanvaard}, geweigerd ${geweigerd}`);
    expect(rood).toEqual([]);
    expect(aanvaard).toBeGreaterThan(rompen.length * 2);
  }, 300_000);
});
