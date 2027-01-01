// 27.35 MO2–MO4, FA1, FA7, FA8 (0.9.12): de modules in een romp van de opbouw, het zware deel: de invarianten, de botsingen
// (KB5: open en dicht) en de handleiding van doos 6 met het handvatschot en van doos 2 met de lade en de kleppen.
import { describe, expect, it } from "vitest";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import type { Ruimte } from "../../../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Gereedschap } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { metRompRuimte, rompOntwerp } from "../../../src/boxbuilder/kern/modulair/rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { doos6, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { doos2, HANDVAT_RUIMTE, metMiddenbak } from "../../helpers/zwenk-modules";

const klep = (o: Ontwerp, pad: string): Ontwerp => {
  const x = pasToe(o, { soort: "dek", dek: { soort: "klep" } } as Gereedschap, pad);
  if ("reden" in x) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const D6 = metRompRuimte(doos6(), "r1", HANDVAT_RUIMTE);
/** Doos 2: de lade onder de middenbak, het handvatschot in de middenbak en een klep op elke zwenkbak. */
const D2 = klep(klep(metRompRuimte(doos2(), "r1", { ...HANDVAT_RUIMTE, vakindeling: { ...HANDVAT_RUIMTE.vakindeling, rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] } }), "zwenkLinks~0.0.0"), "zwenkRechts~0.0.0");

describe("MO3: doos 6 met het handvatschot", () => {
  const r = berekenTemplate(D6);
  it("de invarianten en KB5 (de bakken open en dicht): goed", () => {
    expect(invarianten(r)).toEqual([]);
    expect(kb5Van(r)).toEqual([]);
  });
  it("de handleiding bouwt; het handvatschot staat bij het karton", () => {
    const stappen = handleidingStappen(D6, r);
    expect(stappen.find((s) => s.id === "karton")!.codes).toContain("HVZM");
  });
  it("zonder handvat is het korte schot 26,5; met een uitsteek van 60 is de plaat 20 hoger; een bak van 100 breed: het gat 70", () => {
    const zonder = berekenTemplate(metRompRuimte(doos6(), "r1", { vakindeling: HANDVAT_RUIMTE.vakindeling, inhoud: {} } satisfies Ruimte));
    expect(zonder.karton.find((k) => k.code === "SKZM")).toMatchObject({ aantal: 2, lengte: 26.5 });
    expect(zonder.karton.some((k) => k.code === "SLZM")).toBe(true);
    const hoog = berekenTemplate(metRompRuimte(doos6(), "r1", { ...HANDVAT_RUIMTE, handvat: { schot: 0, uitsteek: 60 } }));
    expect(hoog.karton.find((k) => k.code === "HVZM")!.breedte).toBe(118);
    const smal = berekenTemplate(metRompRuimte(metMaten({ Li: 300, Wi: 100, Hi: 60, hb: 60 }, metMiddenbak()), "r1", HANDVAT_RUIMTE));
    expect(smal.karton.find((k) => k.code === "HVZM")!.gaten![0]!.l).toBe(70);
  });
});

describe("MO2, MO4, FA7: doos 2 met de lade onder de middenbak en een klep op elke zwenkbak", () => {
  const r = berekenTemplate(D2);
  it("de invarianten en KB5: de lade botst niet met de armen, de kleppen niet met elkaar", () => {
    expect(invarianten(r)).toEqual([]);
    expect(kb5Van(r)).toEqual([]);
  });
  it("één klep, links: gebouwd hetzelfde als met de klepstop en de scharnierkant uitgeschreven", () => {
    // (twee gelijke bakken met een klep zijn één soort, elkaars spiegelbeeld; uitgeschreven zijn het er twee)
    const een = klep(doos2(), "zwenkLinks~0.0.0");
    const uit = metRompRuimte(een, "zwenkLinks", { ...rompOntwerp(een, "zwenkLinks").modulair!.ruimte, inhoud: { "0.0": [{ dek: { soort: "klep", klepstop: {}, kant: "links" } }] } });
    expect(berekenTemplate(een)).toEqual(berekenTemplate(uit));
  });
  it("twee kleppen: elke klep scharniert aan haar eigen buitenkant, met de klepstop (ten hoogste 100°)", () => {
    const s = r.scharnieren!.filter((x) => /~klep\./.test(x.id));
    expect(s.map((x) => x.id)).toEqual(["zwenkLinks~klep.0.0.0", "zwenkRechts~klep.0.0.0"]);
    expect(s[0]!.punt[0]).toBeCloseTo(-s[1]!.punt[0], 6);
    expect(s[0]!.punt[0]).toBeLessThan(-150);
    for (const x of s) expect((x.hoek * 180) / Math.PI).toBeLessThanOrEqual(100 + 1e-6);
  });
  it("de handleiding bouwt", () => {
    expect(handleidingStappen(D2, r).length).toBeGreaterThan(10);
  });
});
