// H27, 27.31 ZN1–ZN3 (V556; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C, nakijken): één herstelde fout. Het
// gereedschap van de zwenkniveaus liet een doorsnee van de splitpen van 0, een negatief getal of geen getal in het
// ontwerp, en een hoogte van de bakken die geen getal is. Het bestand leest alleen een getal groter dan 0: zo'n ontwerp
// was na het opslaan niet meer te openen. Nu weigert het gereedschap, met een code, een reden en een remedie.
// V567 (voorlopig, stap C deel 3): de doorsnee heeft nu een kader (2 tot en met 8): de tekst van de weigering noemt het
// en 0,5 wordt geweigerd (de regels van het kader zelf: tests/h27-096-zwenk-inhoud.test.ts).
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { zwenkMaten } from "../../../src/boxbuilder/vormen/zwenk/regels";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const ZD = voorbeeldRomp("zwenk");
const zwenk = (w: { hb?: number | null; splitpen?: number | null }, o: Ontwerp = ZD) => pasToe(o, { soort: "zwenk", ...w } as Gereedschap, "");

describe("ZN3 (V556), herstel: de doorsnee van de splitpen is een getal groter dan 0", () => {
  it("0, een negatief getal, NaN en oneindig: de weigering `zwenkSplitpen`, met reden en remedie in nl en en", () => {
    for (const splitpen of [0, -1, -0.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const w = zwenk({ splitpen });
      expect(isW(w), String(splitpen)).toBe(true);
      if (!isW(w)) continue;
      // V567: de weigering noemt nu ook het kader (2 tot en met 8)
      expect([w.reden, w.remedie, w.waarden], String(splitpen)).toEqual(["weiger.zwenkSplitpen.reden", "weiger.zwenkSplitpen.remedie", { doorsnee: String(splitpen), min: 2, max: 8 }]);
    }
    for (const t of [nl, en] as Record<string, string>[]) {
      expect(t["weiger.zwenkSplitpen.reden"]).toBeTruthy();
      expect(t["weiger.zwenkSplitpen.remedie"]).toBeTruthy();
    }
    // V567 (voorlopig): het kader is 2 tot en met 8; de tekst noemt het (was: "groter dan 0")
    expect([nl["weiger.zwenkSplitpen.reden"], nl["weiger.zwenkSplitpen.remedie"]]).toEqual(["De doorsnee van de splitpen moet 2 tot en met 8 mm zijn.", "Kies een doorsnee van 2 tot en met 8 mm (de standaard is 4 mm)."]);
  });

  it("een doorsnee in het kader gaat door (V567: 2 tot en met 8; was: elk getal groter dan 0): 2 en 5; null = terug naar 4", () => {
    for (const [splitpen, gat] of [[2, 2.5], [5, 5.5]] as const) {
      const o = zwenk({ splitpen });
      expect(isW(o), String(splitpen)).toBe(false);
      if (isW(o)) continue;
      expect(zwenkMaten(o).splitpen).toMatchObject({ doorsnee: splitpen, gat });
      expect(berekenTemplate(o).hulpmiddelen).toEqual([{ code: "splitpen", lengte: 15, breedte: splitpen, aantal: 16 }]);
    }
    const terug = zwenk({ splitpen: null }, zwenk({ splitpen: 5 }) as Ontwerp);
    expect(isW(terug)).toBe(false);
    expect((terug as Ontwerp).modulair!.zwenk).toBeUndefined();
  });

  it("ZN1, ZN2: een hoogte van de bakken die geen getal is: de weigering `zwenkHoogte` (de vergelijking met 32 ziet NaN niet)", () => {
    for (const hb of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const w = zwenk({ hb });
      expect(isW(w), String(hb)).toBe(true);
      if (!isW(w)) continue;
      expect([w.reden, w.remedie, w.waarden], String(hb)).toEqual(["weiger.zwenkHoogte.reden", "weiger.zwenkHoogte.remedie", { deel: "bak", hoogte: String(hb), min: 32 }]);
    }
  });

  it("wat het gereedschap aanvaardt, leest het bestand terug: geen ontwerp dat na het opslaan niet meer opent", () => {
    for (const w of [{ splitpen: 0 }, { splitpen: -1 }, { splitpen: Number.NaN }, { hb: Number.NaN }, { hb: Number.POSITIVE_INFINITY }, { splitpen: 0.5 }, { splitpen: 2 }, { splitpen: 5 }, { hb: 32 }, { hb: 121 }, { hb: 500 }]) {
      const o = zwenk(w);
      if (isW(o)) continue;
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok, JSON.stringify(w)).toBe(true);
      if (terug.ok) expect(terug.ontwerp.modulair!.zwenk).toEqual(o.modulair!.zwenk);
    }
    // de vier goede waarden zijn echt aanvaard (de lus hierboven sloeg ze niet over)
    // (V567: 0,5 ligt nu buiten het kader en wordt geweigerd; 2 is de kleinste)
    // (V584: 500 ligt nu boven de grens naar boven (de lengte van de bak, 121) en wordt geweigerd; 121 is de grootste)
    for (const w of [{ splitpen: 2 }, { splitpen: 5 }, { hb: 32 }, { hb: 121 }]) expect(isW(zwenk(w)), JSON.stringify(w)).toBe(false);
    expect(isW(zwenk({ hb: 500 }))).toBe(true);
    expect(isW(zwenk({ splitpen: 0.5 }))).toBe(true);
  });
});
