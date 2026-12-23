// H27, 27.31 ZN1–ZN3 (V556; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C, nakijken): één herstelde fout. Het
// gereedschap van de zwenkniveaus liet een doorsnee van de splitpen van 0, een negatief getal of geen getal in het
// ontwerp, en een hoogte van de bakken die geen getal is. Het bestand leest alleen een getal groter dan 0: zo'n ontwerp
// was na het opslaan niet meer te openen. Nu weigert het gereedschap, met een code, een reden en een remedie.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { zwenkMaten } from "../src/boxbuilder/kern/modulair/zwenk";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const ZD = voorbeeldRomp("zwenk");
const zwenk = (w: { hb?: number | null; splitpen?: number | null }, o: Ontwerp = ZD) => pasToe(o, { soort: "zwenk", ...w } as Gereedschap, "");

describe("ZN3 (V556), herstel: de doorsnee van de splitpen is een getal groter dan 0", () => {
  it("0, een negatief getal, NaN en oneindig: de weigering `zwenkSplitpen`, met reden en remedie in nl en en", () => {
    for (const splitpen of [0, -1, -0.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const w = zwenk({ splitpen });
      expect(isW(w), String(splitpen)).toBe(true);
      if (!isW(w)) continue;
      expect([w.reden, w.remedie, w.waarden], String(splitpen)).toEqual(["weiger.zwenkSplitpen.reden", "weiger.zwenkSplitpen.remedie", { doorsnee: String(splitpen) }]);
    }
    for (const t of [nl, en] as Record<string, string>[]) {
      expect(t["weiger.zwenkSplitpen.reden"]).toBeTruthy();
      expect(t["weiger.zwenkSplitpen.remedie"]).toBeTruthy();
    }
    expect([nl["weiger.zwenkSplitpen.reden"], nl["weiger.zwenkSplitpen.remedie"]]).toEqual(["De doorsnee van de splitpen moet groter dan 0 zijn.", "Kies een doorsnee groter dan 0 (de standaard is 4 mm)."]);
  });

  it("een doorsnee groter dan 0 gaat door (er is geen ander kader, V556): 0,5 en 5; null = terug naar 4", () => {
    for (const [splitpen, gat] of [[0.5, 1], [5, 5.5]] as const) {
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
    for (const w of [{ splitpen: 0 }, { splitpen: -1 }, { splitpen: Number.NaN }, { hb: Number.NaN }, { hb: Number.POSITIVE_INFINITY }, { splitpen: 0.5 }, { splitpen: 5 }, { hb: 32 }, { hb: 500 }]) {
      const o = zwenk(w);
      if (isW(o)) continue;
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok, JSON.stringify(w)).toBe(true);
      if (terug.ok) expect(terug.ontwerp.modulair!.zwenk).toEqual(o.modulair!.zwenk);
    }
    // de vier goede waarden zijn echt aanvaard (de lus hierboven sloeg ze niet over)
    for (const w of [{ splitpen: 0.5 }, { splitpen: 5 }, { hb: 32 }, { hb: 500 }]) expect(isW(zwenk(w)), JSON.stringify(w)).toBe(false);
  });
});
