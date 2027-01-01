// 27.35 MO1 (0.9.12, hoofdstuk 10 van het plan, matrix): de modules in elke romp van doos 6, doos 2, de doos met uitneembare bak en
// doos 4 (de doos, de middenbak, de zwenkbakken van laag 1 en laag 2, de losse romp, het ladevak eronder), en in de bakjes van
// de trap: nul rood, of een weigering met reden. Doos 5: opbouw-modules-lagen.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { metRompRuimte, rompOntwerp } from "../../../src/boxbuilder/kern/modulair/rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { pasToe } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { doos1, doos6Kaal, proefstukTrap, VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import nl from "../../../src/i18n/nl.json";
import { alleVoorvoegsels, isWeigering, moduleRood, modulesIn, MODULES } from "../../helpers/opbouw-modules";

describe("MO1: de modules in elke romp van elk voorbeeld: nul rood, of een weigering met reden", () => {
  for (const v of VOORBEELDEN_OPBOUW.filter((x) => x.id !== "doos5" && x.id !== "proefstuk")) {
    it(v.id, () => {
      const rompen = alleVoorvoegsels(v.ontwerp());
      const { rood, aanvaard, geweigerd } = modulesIn(v.ontwerp(), rompen);
      console.info(`${v.id}: ${rompen.length} rompen, aanvaard ${aanvaard}, geweigerd ${geweigerd}`);
      expect(rood).toEqual([]);
      // (doos 1: onder een trap en een kap is elke wand van een bakje dicht en kan alleen bovenaan iets open)
      expect(aanvaard).toBeGreaterThan(rompen.length * (v.id === "doos1" ? 2 : 4));
    }, 180_000);
  }
});

describe("MO1, AT1: de modules bij de trap", () => {
  it("het proefstuk: de doos en elk bakje met het gereedschap: nul rood, of een weigering met reden", () => {
    const { rood, aanvaard, uit } = modulesIn(proefstukTrap(), alleVoorvoegsels(proefstukTrap()));
    expect(rood).toEqual([]);
    expect(aanvaard).toBeGreaterThan(3);
    // de trap bedekt de hele rand van de doos, en haar wanden met draaipunten zijn dicht
    expect(uit).toMatchObject({ klep: "weiger.klepOnderRomp.reden", "lade voor": "weiger.zwenkArmWand.reden", "lade links": "ja" });
  }, 180_000);
  it("SA6: een schaal van doos 1 neemt geen module aan: elke module is geweigerd, met reden en remedie", () => {
    const { rood, aanvaard, geweigerd } = modulesIn(doos1(), ["r4~", "r5~"]);
    expect([rood, aanvaard, geweigerd]).toEqual([[], 0, 2 * MODULES.length]);
  });
  it.each([["het proefstuk", proefstukTrap], ["doos 1, onder de kap", doos1]] as const)("dezelfde module in alle bakjes van %s: nul rood, of een fout met een reden in de taal", (_naam, basis) => {
    const rood: string[] = [];
    const uit: Record<string, string> = {};
    for (const [naam, keten] of MODULES) {
      // de ruimte van een bak met deze module (gemaakt in een losstaande middenbak), in alle bakjes
      let een: ReturnType<typeof pasToe> = doos6Kaal();
      for (const [g, pad] of keten("r1~0.0.0")) if (!isWeigering(een)) een = pasToe(een, g, pad);
      if (isWeigering(een)) {
        uit[naam] = een.reden;
        continue;
      }
      const ruimte = rompOntwerp(een, "r1").modulair!.ruimte;
      const o = ["r1", "r2", "r3"].reduce<Ontwerp>((x, n) => metRompRuimte(x, n, ruimte), basis());
      const fouten = zwenkFouten(o);
      uit[naam] = fouten.length ? fouten.map((f) => f.code).join() : "ja";
      for (const f of fouten) for (const k of ["reden", "remedie"]) if (!(nl as Record<string, string>)[`weiger.${f.code}.${k}`]) rood.push(`${naam}: ${f.code} zonder ${k}`);
      if (fouten.length) continue;
      expect(berekenTemplate(o).modulair!.zwenk!.bakken, naam).toHaveLength(3);
      rood.push(...moduleRood(o).slice(0, 3).map((f) => `${naam}: ${f}`));
    }
    expect(rood).toEqual([]);
    console.info(JSON.stringify(uit));
  }, 180_000);
});
