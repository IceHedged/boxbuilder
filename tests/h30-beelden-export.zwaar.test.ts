// Bouwplan 0.8.6, spoor B (stap H en K): de beelden "opening snijden" (H30, OP8), "papier in de opening insnijden"
// (OP6) en de halve maan (H27, GP3) op een proefplaat, als stapblad (SVG) naar docs/0.8.6/spoor-b/svg/proefplaat/, met
// de aftekentekening van de proefplaat (OP5). Bij de export: de verwachte zin per beeld in zinnen.json (blinde lezer,
// scripts/blind-085.cjs met ONTWERPEN=proefplaat RECEPT='.*'). PNG: SCHAAL=1 node scripts/svg-naar-png.cjs <svg> <png>.
// Alleen met EXPORT086B=1.
import { mkdirSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { plaat } from "../src/boxbuilder/kern/bouwstenen/karton";
import { metGaten } from "../src/boxbuilder/kern/bouwstenen/opening";
import { halveMaan } from "../src/boxbuilder/kern/bouwstenen/uitsparing";
import { openingSnijden, papierInsnijden } from "../src/boxbuilder/kern/instructie/opening";
import { pasCameraToe } from "../src/boxbuilder/kern/instructie/camera";
import type { Beeld, Beeldmodel, StapBeelden } from "../src/boxbuilder/kern/instructie/handeling";
import { kartonAftekeningen } from "../src/boxbuilder/kern/kartonindeling";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { gatenOpVel, tekenAftekening } from "../src/boxbuilder/teken/aftekentekening";
import { stapbladen, zinTekst } from "../src/boxbuilder/teken/stapblad";

const MAP = process.env.MAP ?? "docs/0.8.6/spoor-b/svg/proefplaat";
const t = 2;
const o = 15;

describe.skipIf(!process.env.EXPORT086B)("0.8.6 spoor B: beelden van de opening op een proefplaat", () => {
  beforeAll(() => {
    const { window } = new JSDOM("<!doctype html><html><body></body></html>");
    const g = globalThis as Record<string, unknown>;
    for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
      if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
    }
    mkdirSync(MAP, { recursive: true });
  });

  it("stapbladen, aftekentekening en zinnen", () => {
    const tk = teksten("nl");
    // de proefplaat: voorwand 244 × 72, gat 70 × 56 op 166 en 8 (DT2); het front van een lade met een halve maan (GP3)
    const voorwand = metGaten(plaat("B", 244, 72, "overig", 1), [{ x: 166, y: 8, l: 70, b: 56 }]);
    const front = halveMaan(plaat("LF", 253, 37.5, "overig"));
    const leeg = { karton: [], papier: [], hulp: [] };
    const stap = (nummer: number, id: string, kop: string, beelden: Beeld[]): StapBeelden => ({ nummer, id, kop: { sleutel: kop }, nodig: leeg, beelden });
    const model: Beeldmodel = {
      kaart: "proefplaat",
      template: "proef",
      actiekleur: "#d2462b",
      lijmkleur: "#2f6f9f",
      patroon: [],
      stappen: [
        stap(1, "proef.openingSnijden", "tstap.karton.kop", openingSnijden({ platen: [voorwand], stap: 1, groep: "proef.gat", t })),
        stap(2, "proef.halveMaan", "tstap.karton.kop", openingSnijden({ platen: [front], stap: 2, groep: "proef.front", t })),
        stap(3, "proef.papierInsnijden", "tstap.bakBekleden.kop", papierInsnijden({ plaat: voorwand, stap: 3, groep: "proef.papier", t, o, kleur: "#7a9cc6" })),
      ],
    };
    pasCameraToe(model);
    const paginas = model.stappen.flatMap((s) => stapbladen({ model, stap: s, template: "proef" }, tk, () => "Proefplaat (spoor B)"));
    paginas.forEach((p, i) => writeFileSync(`${MAP}/${String(i + 1).padStart(2, "0")}.svg`, p));
    const zinnen = model.stappen.flatMap((s) => s.beelden.map((b) => ({ stap: s.id, kop: zinTekst(tk, s.kop), beeld: b.id, soort: b.soort, vanAchter: !!b.vanAchter, zin: zinTekst(tk, b.zin) })));
    writeFileSync(`${MAP}/zinnen.json`, JSON.stringify(zinnen, null, 1));
    // OP5: de aftekentekening van de proefplaat (twee plaatsmaten, de maat en de omtrek)
    const stuklijst = { karton: [voorwand, front] };
    const tt = { titel: "Grijsbord", vanafLinks: "vanaf linkerrand", vanafBoven: "vanaf bovenrand", controleblok: "Controle", details: "Details", recht: "recht", schuin: "schuin", inzetPunt: () => "", gedeeldeSnee: () => "", gedeeldeSchuin: () => "", snijSchuinNa: () => "", inzetAantal: () => "", legenda: [] as [string, "snij"][], getal: tk.g, deelnaam: (l: string) => l };
    kartonAftekeningen(stuklijst.karton).forEach((a, i) => {
      const svg = tekenAftekening(a, tt, "#ccc", [], gatenOpVel(a, stuklijst));
      writeFileSync(`${MAP}/${String(paginas.length + i + 1).padStart(2, "0")}-aftekening.svg`, svg);
    });
    expect(zinnen.map((z) => z.zin)).toEqual([
      "Snijd in B een gat van 70 × 56 mm: 166 mm van links en 8 mm van onder.",
      // besluit V48: het midden van de halve maan; V44: de flappen 9 (onder, boven, rechts) en 17 (links)
      "Snijd uit LF een halve maan van 20 × 10 mm, met het midden op 126,5 mm van links.",
      "Snijd het papier in het gat van hoek naar hoek in. Snijd de flappen af op 9 en 17 mm.",
      "Vouw de flappen om de randen van het gat en wrijf ze aan.",
    ]);
  }, 60000);
});
