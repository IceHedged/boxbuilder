// O-097-16, GB11, SM12 (0.9.7, stap F, STOP 2 vraag 15, V905): de kartonindeling stopt na een vast aantal zoekstappen,
// niet na 250 ms. Dezelfde invoer geeft dezelfde vellen, hoe snel of druk de computer ook is.
import { afterEach, describe, expect, it, vi } from "vitest";
import { grijsbordKeuze, grijsbordVellen, ZOEKSTAPPEN, type GrijsbordIndeling } from "../src/boxbuilder/kern/kartonindeling";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst, teSnijden, type Stukregel } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { LADETORENS } from "./helpers/ladetorens";

afterEach(() => vi.restoreAllMocks());

/** Alle platen van de eerste dikte, `keer` keer. */
function platen(o: Ontwerp, keer = 1): Stukregel[] {
  const alle = teSnijden(effectieveStuklijst(o, berekenTemplate(o)));
  const eerste = alle.filter((d) => d.dikte === alle[0]!.dikte);
  return keer === 1 ? eerste : eerste.map((d) => ({ ...d, aantal: d.aantal * keer, blokken: undefined }));
}
const deel = (o: Ontwerp, p: Stukregel[], formaat?: string, werk?: { stappen: number }) => {
  const k = grijsbordKeuze(formaat ? { formaat } : undefined, o.template);
  return grijsbordVellen(p, k.formaten, k.instelling, werk);
};
/** Wat op welk vel ligt, en waar. */
const verdeling = (g: GrijsbordIndeling) => g.vellen.map((v) => [v.naam, ...v.aftekening.delen.map((d) => `${d.label} ${d.x} ${d.y} ${d.draai ?? d.gedraaid}`)]);

describe("GB11 (V905): een vast aantal zoekstappen", () => {
  it("de ladetoren met 12 lades per romp (O-097-16): een klok die per vraag een seconde springt of stilstaat, verandert geen vel", () => {
    const o = LADETORENS["12 lades per romp"]!();
    const p = platen(o);
    const eerst = verdeling(deel(o, p));
    let t = 0;
    const klokken = [vi.spyOn(Date, "now").mockImplementation(() => (t += 1000)), vi.spyOn(performance, "now").mockImplementation(() => (t += 1000))];
    expect(verdeling(deel(o, p))).toEqual(eerst);
    // de zoektocht vraagt geen enkele keer hoe laat het is
    for (const k of klokken) expect(k).not.toHaveBeenCalled();
  });

  it("de grootste bekende ontwerpen gebruiken alle pogingen: zij blijven onder de grens", () => {
    for (const [naam, formaat] of [["10 lades per romp", "A4"], ["12 lades per romp", undefined]] as const) {
      const o = LADETORENS[naam]!();
      const werk = { stappen: 0 };
      deel(o, platen(o), formaat, werk);
      expect(werk.stappen, naam).toBeGreaterThan(100_000);
      expect(werk.stappen, naam).toBeLessThan(ZOEKSTAPPEN);
    }
  });

  it("boven de grens stopt de zoektocht; elk deel ligt daarna los op een vel (GB6, SM11), ook als het in een paar gezocht is", () => {
    // 18 bakkentorens tegelijk: 198 delen, waarvan veel driehoeken die paren vormen (SM2)
    const o = nieuwOntwerpVan("bakkentoren", "nl");
    const p = platen(o, 18);
    const werk = { stappen: 0 };
    const g = deel(o, p, "A4", werk);
    expect(werk.stappen).toBeGreaterThan(ZOEKSTAPPEN);
    expect(werk.stappen, "ten hoogste één poging erover").toBeLessThan(ZOEKSTAPPEN * 1.3);
    const labels = g.vellen.flatMap((v) => v.aftekening.delen.map((d) => d.label));
    expect(labels).toHaveLength(p.reduce((s, d) => s + d.aantal, 0));
    expect(new Set(labels).size).toBe(labels.length);
    expect(labels.filter((l) => l!.includes("+"))).toEqual([]);
    expect(g.vellen.some((v) => v.aftekening.delen.some((d) => d.paar))).toBe(true);
  });
});
