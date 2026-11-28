// Plan 0.7, S6 (J4): de export zonder scherm: bestandsnamen zoals StabApp, de volgorde van de taken, één draad per
// maat, annuleren tussen bestanden, problemen gemeld maar de bestanden toch geschreven.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { exporteer, planTaken, standaardOpties, uitvoerNaam } from "../../src/stab/export/export";
import { leesPatroon, type Patroon } from "../../src/stab/kern/patroon";

const lotus = (() => {
  const r = leesPatroon(readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8"));
  if (!r.ok) throw new Error();
  return r.patroon as Patroon;
})();
const nep = { pdf: async () => new Uint8Array([37, 80, 68, 70]), png: async () => new Uint8Array([137, 80]) };

describe("J4: export", () => {
  it("namen zoals StabApp", () => {
    expect(uitvoerNaam("lotus", "template", 210)).toBe("lotus_template_210.pdf");
    expect(uitvoerNaam("lotus", "guide", 210, "nl")).toBe("lotus_handleiding_210.pdf");
    expect(uitvoerNaam("lotus", "steps", 210, "en", 3, true)).toBe("lotus_steps_hidden-knot_210_3col.pdf");
    expect(uitvoerNaam("lotus", "sequence", 297, "en", 2, true)).toBe("lotus_sequence_hidden-knot_297.txt");
    expect(uitvoerNaam("lotus", "pattern")).toBe("lotus_pattern.json");
  });
  it("taken per maat, het patroon als laatste; niets gekozen = leeg", () => {
    const o = { ...standaardOpties([210]), steps: true, cols: [2, 3] as (2 | 3)[], diagram: true };
    expect(planTaken("lotus", [297, 210], o).map((t) => t.bestand)).toEqual([
      "lotus_sequence_210.txt",
      "lotus_template_210.pdf",
      "lotus_guide_210.pdf",
      "lotus_steps_210.pdf",
      "lotus_steps_210_3col.pdf",
      "lotus_diagram_210.png",
      "lotus_pattern.json",
    ]);
    expect(planTaken("lotus", [210], { ...standaardOpties([210]), template: false, sequence: false, guide: false })).toEqual([]);
  });
  it("schrijft de bestanden; één draad per maat; de genaaide dikte telt", async () => {
    const geschreven = new Map<string, string | Uint8Array>();
    const s = { tekst: async (n: string, t: string) => void geschreven.set(n, t), binair: async (n: string, d: Uint8Array) => void geschreven.set(n, d) };
    const r = await exporteer(lotus, { ...standaardOpties([210, 297]), block: 9.5 }, s, nep);
    expect(r.fout).toBeNull();
    expect(r.bestanden.length).toBe(7);
    expect((geschreven.get("lotus_sequence_210.txt") as string).startsWith("LOTUS STAB BINDING – 210 mm spine")).toBe(true);
    expect(r.draden.get(210)!.block_mm).toBe(9.5);
    expect(r.draden.get(210)!.assumed).toBe(false);
    expect(JSON.parse(geschreven.get("lotus_pattern.json") as string)).toEqual(JSON.parse(readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8")));
  });
  it("annuleren tussen bestanden", async () => {
    let n = 0;
    const s = { tekst: async () => void n++, binair: async () => void n++ };
    const r = await exporteer(lotus, standaardOpties([210]), s, nep, undefined, () => n >= 2);
    expect(r.geannuleerd).toBe(true);
    expect(r.bestanden.length).toBe(2);
  });
  it("een fout wordt leesbaar gemeld, niet gegooid", async () => {
    const s = { tekst: async () => { throw new Error("EPERM: operation not permitted"); }, binair: async () => {} };
    const r = await exporteer(lotus, standaardOpties([210]), s, nep);
    expect(r.fout).toContain("No permission to write");
  });
});
