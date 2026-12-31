// 27.35 ET3, eisen en aanbod (0.9.12): voor de standaard (GG1) geeft elke aansluiting de waarde van de tabel BASIS.
import { describe, expect, it } from "vitest";
import { BASIS } from "../../../src/boxbuilder/kern/modulair/basis";
import { dichteWandenVan, naadWandenVan, rompOntwerp, rompSoorten } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { dichteWanden, etiketBedekt, ietsOpRand, naadWanden, soortSleutel } from "../../../src/boxbuilder/vormen/zwenk/afleiding";

const ZD = voorbeeldRomp("zwenk");
const regel = BASIS.zwenk;
const ROMPEN = ["bak", "zwenkLinks", "zwenkRechts"];

describe("ET3: de standaard geeft de waarden van de tabel", () => {
  it("dichteWanden: de voorwand en de achterwand van de doos en van elke bak", () => {
    for (const romp of ROMPEN) {
      expect(dichteWanden(ZD, romp), romp).toEqual([...regel.dichteWanden]);
      expect(dichteWandenVan(ZD, romp), romp).toEqual([...regel.dichteWanden]);
    }
  });
  it("naadWanden: de linker bak rechts, de rechter bak links, de doos geen", () => {
    for (const romp of ROMPEN) {
      expect(naadWanden(ZD, romp), romp).toEqual([...(regel.naadWanden?.[romp] ?? [])]);
      expect(naadWandenVan(ZD, romp), romp).toEqual([...(regel.naadWanden?.[romp] ?? [])]);
    }
  });
  it("etiketBedekt: de wanden met armen, en bij een bak de wand aan de naad", () => {
    for (const romp of ROMPEN) expect([...etiketBedekt(ZD, romp)].sort(), romp).toEqual([...regel.etiketBedekt, ...(regel.etiketBedektRomp?.[romp] ?? [])].sort());
    // ook vanuit de romp gezien (zo roept het etiketvak haar aan)
    expect([...etiketBedekt(rompOntwerp(ZD, "zwenkLinks"), "zwenkLinks")].sort()).toEqual(["achter", "rechts", "voor"]);
  });
  it("deksel: op de doos staan de bakken; boven een bak ligt niets", () => {
    expect(ROMPEN.map((r) => ietsOpRand(ZD, r))).toEqual([true, false, false]);
    expect(rompOntwerp(ZD, "zwenkLinks").modulair?.deksel).toBe(false);
  });
  it("OB7: de twee bakken zijn één soort, de doos een andere", () => {
    expect(ROMPEN.map((r) => soortSleutel(ZD, r))).toEqual(["", "zwenkbak|", "zwenkbak|"]);
    expect(rompSoorten(ZD).map((s) => s.rompen)).toEqual([["bak"], ["zwenkLinks", "zwenkRechts"]]);
  });
});
