// Plan 0.8, W1 (H25.10, "rode start"): de beeldcontrole BC1–BC15 op de handleiding van 0.7.1, via de tijdelijke
// omzetting van het oude aanzicht (tests/helpers/oud-beeldmodel.ts). De aantallen staan in H10 naast de analyse en
// in tests/fixtures/0.8/rood-071.json. Verdwijnt met de oude weg (AR2).
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { BC, beeldcontrole } from "../src/boxbuilder/kern/instructie/controle";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../src/boxbuilder/teken/handleiding";
import { FIXTURES_08, kaarten08 } from "./helpers/kaarten-08";
import { oudBeeldmodel } from "./helpers/oud-beeldmodel";

const BESTAND = "tests/fixtures/0.8/rood-071.json";

describe("W1: beeldcontrole op 0.7.1 (rood)", () => {
  it("aantallen per controle, 19 kaarten en 2 fixtures", () => {
    const tk = teksten("nl");
    const perKaart: Record<string, Record<string, number>> = {};
    let dubbeleReeks = 0;
    let samenvoegingen = 0;
    for (const { naam, o } of kaarten08()) {
      // de kraagdoos (0.1) heeft een eigen weg zonder aanzicht (AR4); die meet W1 niet
      if (o.template === "kraagdoos") continue;
      const r = berekenTemplate(o);
      const { model, staat, stappen } = oudBeeldmodel(o, r);
      const f = beeldcontrole(model, { r, stappen, staat, vlakken: handleidingVlakken(o, r), tekst: (t) => tekstVan(tk, t as never), recepten: new Set(), papierKleuren: (o.papiersoorten ?? []).map((p) => p.kleur) }, (b) => b.volgorde ?? []);
      perKaart[naam] = Object.fromEntries(BC.map((c) => [c, f[c].length]));
      if (!FIXTURES_08.includes(naam)) {
        for (const s of model.stappen) {
          const z = s.beelden.filter((b) => b.zin.sleutel.startsWith("vouw.")).map((b) => tekstVan(tk, b.zin as never));
          if (new Set(z).size < z.length) dubbeleReeks++;
        }
        samenvoegingen += stappen.filter((s) => s.soort === "samenvoegen").length;
      }
    }
    const kaarten = Object.keys(perKaart).filter((k) => !FIXTURES_08.includes(k));
    const totaal = Object.fromEntries(BC.map((c) => [c, kaarten.reduce((s, k) => s + perKaart[k]![c]!, 0)]));
    const uit = { totaal, dubbeleReeks, samenvoegingen, perKaart };
    if (process.env.BIJWERKEN) writeFileSync(BESTAND, JSON.stringify(uit, null, 1) + "\n");
    expect(uit).toEqual(JSON.parse(readFileSync(BESTAND, "utf8")));
  }, 120000);
});
