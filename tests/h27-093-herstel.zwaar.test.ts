// Herstel na stap I van 0.9.3 (27.26), de zware deel: de hele kaart dekDeurWand met camera.
// V362 (SH1b, SH3a): het bijschrift van de loep ("3:1") ligt niet op de eigen schaal van het beeld ("Schaal 1:5",
// rechtsonder in het kader). Gevonden op de PDF na deel 1 (beeld 27a, het lint van de klepstop, V359).
import { describe, expect, it } from "vitest";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { beeldSvg, type BeeldVerslag, type Vak } from "../src/boxbuilder/teken/beeld";
import { kadersVanStap, tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { getal, vertaal, vul, type Sleutel } from "../src/i18n";
import nl from "../src/i18n/nl.json";

const tk = { t: (s: string, w?: Record<string, string>) => vul(vertaal("nl", s as Sleutel), w ?? {}), g: (x: number) => getal("nl", x) };
void nl;

/** SH1b: de schaal rechtsonder in het kader, zoals `stapbladen` haar zet (3 mm, eind op k.x + k.b − 2, voet op k.y + k.h − 2,5). */
function schaalVak(k: { x: number; y: number; b: number; h: number }, schaal: number): Vak {
  const tekst = tk.t("stapblad.schaal", { n: tk.g(Math.round(10 / schaal) / 10) });
  const w = tekst.length * 3 * 0.55;
  return { x0: k.x + k.b - 2 - w, x1: k.x + k.b - 2, y0: k.y + k.h - 2.5 - 2.4, y1: k.y + k.h - 2.5 + 0.6 };
}
const raakt = (a: Vak, b: Vak) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

describe("27.26 V362: het bijschrift van de loep ligt niet op de schaal van het beeld", () => {
  it("dekDeurWand: geen loep-bijschrift op \"Schaal 1:n\" (was: 27a)", () => {
    const o = voorbeeld("dekDeurWand", "nl");
    const m = maakBeeldmodel(o, berekenTemplate(o)).model;
    const fout: string[] = [];
    let geteld = 0;
    for (const s of m.stappen)
      for (const { beeld, kader } of kadersVanStap(s)) {
        if (!beeld.loep || !beeld.eigenSchaal || !beeld.schaal) continue;
        geteld++;
        const verslag: BeeldVerslag = { teksten: [], hindernissen: [] };
        beeldSvg(beeld, { ...tekenInstelling(m, tk as never, kader), verslag, alleenPlaats: true });
        const sv = schaalVak(kader, beeld.schaal);
        if (verslag.hindernissen.some((h) => h.soort === "loepvak" && h.vak && raakt(h.vak, sv))) fout.push(beeld.id);
      }
    expect(geteld).toBeGreaterThan(0);
    expect(fout).toEqual([]);
  });
});
