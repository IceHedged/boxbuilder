// Plan 0.6, Z0: de regels van plan 0.6 staan in het regeldocument (docs/ is leidend).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const regels = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");

function reeks(voorvoegsel: string, van: number, tot: number): string[] {
  return Array.from({ length: tot - van + 1 }, (_, i) => `${voorvoegsel}${van + i}`);
}

describe("Z0: regeldocument 0.6", () => {
  it.each([
    ["H20.4 onderdelen", reeks("OD", 1, 4)],
    ["H20.5 aanzicht", reeks("AZ", 1, 7)],
    ["H20.6 bouwvolgorde", reeks("BV", 1, 7)],
    ["H23 vouwreeks", reeks("VR", 1, 6)],
    ["H24 grijsbord", reeks("GB", 1, 5)],
    ["H20.7 templatekeuze", reeks("TK", 1, 5)],
    ["H20.8 terminologie", reeks("TM", 1, 4)],
    ["H10 besluiten", reeks("N", 11, 22)],
  ])("%s", (_naam, codes) => {
    const ontbreekt = codes.filter((c) => !regels.includes(`| ${c} |`));
    expect(ontbreekt).toEqual([]);
  });

  it("nieuwe hoofdstukken en herziene regels", () => {
    for (const kop of ["## 23. Vouwreeks", "## 24. Grijsbord in vellen", "### 20.4 Onderdelen", "### 20.5 Aanzicht van een stap", "### 20.6 Bouwvolgorde"]) {
      expect(regels).toContain(kop);
    }
    // N14: frontplaat optioneel; N15: D7 kappen raken in het midden
    expect(regels).toContain("Frontplaat");
    expect(regels).toContain("ek = Lo/2 + 0,5");
  });

  it("TM3: skelet in de legenda; karkas en korpus komen alleen nog in H10 voor", () => {
    expect(regels).toContain("| skelet |");
    const h10 = regels.indexOf("## 10. Wijzigingen");
    const h11 = regels.indexOf("## 11. Bouwstenen");
    // alleen de regels die de oude term uitleggen (legenda "vervangt", TM1, TM2) noemen hem nog
    const buitenH10 = (regels.slice(0, h10) + regels.slice(h11)).split("\n").filter((r) => /karkas|korpus/i.test(r));
    expect(buitenH10.filter((r) => !/vervangt|vroegere|\| TM[123] \|/.test(r))).toEqual([]);
  });
});
