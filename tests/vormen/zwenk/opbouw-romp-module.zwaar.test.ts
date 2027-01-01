// H27, 27.35 MO6, EG2 (0.9.12, fase G): elke romp van de voorbeelden als eigen module op elke vrije plaats van een paar andere
// dozen: zij wordt geweigerd, of zij staat er zonder rood (invarianten en KB5 over de hele baan) en met dezelfde inhoud.
// Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import type { EigenModule } from "../../../src/boxbuilder/kern/modulair/eigen-module";
import { bewaarRompAlsModule } from "../../../src/boxbuilder/kern/modulair/eigen-romp";
import { isWeigering, pasToe } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { opbouwVan, ROMP_LINKS } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { haalWeg } from "../../../src/boxbuilder/vormen/zwenk/opbouw-bediening";
import { rompDoelen } from "../../../src/boxbuilder/vormen/zwenk/romp-module";
import { doos2, doos4Boven, doos5Boven, doos6, metMaten, proefstukTrap, uitneembaar } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { bakNamen } from "../../../src/boxbuilder/vormen/zwenk/zones";

const BRONNEN = { doos2, doos4Boven, doos5Boven, doos6, proefstukTrap, uitneembaar };
const zonder = (o: Ontwerp, romp: string) => pasToe(o, { soort: "zwenk", opbouw: haalWeg(o, romp) }, "") as Ontwerp;
const DOELEN: Record<string, () => Ontwerp> = {
  "een kale doos": () => metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 45 }, { knopen: {} }),
  "doos 6 zonder links": () => zonder(doos6(), ROMP_LINKS),
  "doos 6 zonder midden": () => zonder(doos6(), "r1"),
  "doos 4 zonder r2": () => zonder(doos4Boven(), "r2"),
};

describe("MO6: elke romp op elke vrije plaats: geweigerd of zonder rood", () => {
  for (const [bron, maak] of Object.entries(BRONNEN))
    for (const [doel, leeg] of Object.entries(DOELEN))
      it(`${bron} op ${doel}`, () => {
        const o = maak();
        const d = leeg();
        const rood: string[] = [];
        let gezet = 0;
        for (const romp of bakNamen(opbouwVan(o))) {
          const { module } = bewaarRompAlsModule(o, romp, romp) as { module: EigenModule };
          for (const plek of rompDoelen(d, module, () => undefined)) {
            const na = pasToe(d, { soort: "zwenk", rompModule: { module, ...plek } }, "");
            if (isWeigering(na)) continue;
            gezet++;
            const r = berekenTemplate(vulBekleding(na));
            const bij = `${romp} op ${plek.ouder} ${plek.zone}: `;
            rood.push(...invarianten(r).map((f) => `${bij}${f.code} ${f.fout}`), ...(kb5Van(r) ?? []).map((b) => `${bij}KB5 ${b.a} en ${b.b}`));
          }
        }
        expect(rood).toEqual([]);
        // een trap past alleen op een lege rand van een romp zonder armen
        if (bron !== "proefstukTrap") expect(gezet).toBeGreaterThan(0);
      }, 120_000);
});
