// Plan 0.8, W10 (hoofdstuk 12, blinde lezer): de steekproef van beelden (alle samenvoegbeelden, alle
// scharnierbeelden, per recept 2 bekleedstappen) met de verwachte zin, naar docs/0.8/blind/steekproef.json. De
// beelden zelf knipt scripts/blind-08.py uit de PNG's van de pagina's. Alleen met BLIND08=1 (en ZWAAR=1).
import { mkdirSync, writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { kaarten08 } from "./helpers/kaarten-08";

describe.skipIf(!process.env.BLIND08)("W10: steekproef voor de blinde lezer", () => {
  it("alle kaarten", () => {
    const tk = teksten("nl");
    const uit: { kaart: string; stap: string; groep: string; beeld: string; zin: string }[] = [];
    const perRecept = new Map<string, number>();
    for (const { naam, o } of kaarten08()) {
      const r = berekenTemplate(o);
      const { model, stappen } = maakBeeldmodel(o, r);
      const vlakken = handleidingVlakken(o, r);
      for (const s of model.stappen) {
        const h = stappen.find((x) => x.id === s.id)!;
        let groep: string | undefined;
        if (h.soort === "samenvoegen") groep = "samenvoegen";
        else if (h.soort === "scharnieren") groep = "scharnieren";
        else if (h.soort === "bekleed" && h.vlak) {
          const type = vlakken.find((v) => v.id === h.vlak)?.type ?? "?";
          const n = perRecept.get(type) ?? 0;
          if (n < 2) {
            perRecept.set(type, n + 1);
            groep = `bekleden:${type}`;
          }
        }
        if (!groep) continue;
        for (const b of s.beelden) if (!b.vanAchter) uit.push({ kaart: naam, stap: `${s.nummer}. ${zinTekst(tk, s.kop)}`, groep, beeld: b.id, zin: zinTekst(tk, b.zin) });
      }
    }
    mkdirSync("docs/0.8/blind", { recursive: true });
    writeFileSync("docs/0.8/blind/steekproef.json", JSON.stringify(uit, null, 1) + "\n");
  }, 600000);
});
