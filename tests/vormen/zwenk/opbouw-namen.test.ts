// 27.35 OB7, HB9 (0.9.12): de naam van een soort met meer dan één romp noemt geen kant.
import { describe, expect, it } from "vitest";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import type { Knoop } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos2, doos6Kaal, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const K = { Li: 300, Wi: 150, Hi: 60, hb: 60 };
const los = (op: "links" | "rechts"): Knoop => ({ plaats: { op }, koppeling: { soort: "los" } });
const delen = (o: Parameters<typeof berekenTemplate>[0]) => berekenTemplate(o).modulair!.rompDelen!.filter((d) => d.voor !== "").map((d) => [d.naam.sleutel, d.aantal]);

describe("OB7, HB9: de naam van gelijke rompen", () => {
  it("twee gelijke losse bakken: Losse bak, × 2 (geen zwenkbak)", () => {
    expect(delen(metMaten(K, { knopen: { zwenkLinks: los("links"), zwenkRechts: los("rechts") } }))).toEqual([["box.romp.losseBak", 2]]);
  });
  it("doos 6: Zwenkbak × 2 en de middenbak", () => {
    expect(delen(doos6Kaal())).toEqual([["onderdeel.zwenkBak", 2], ["box.romp.middenbak", 1]]);
  });
  it("BO8: doos 2, met een lade door de voorwand: 48 boorgaten, zoals doos 6", () => {
    expect(boorgatTelling(berekenTemplate(doos2())).totaal).toBe(48);
  });
});
