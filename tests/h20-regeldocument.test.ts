// Plan 0.5, Y0: de regels van plan 0.5 staan in het regeldocument (docs/ is leidend).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const regels = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");

function reeks(voorvoegsel: string, van: number, tot: number): string[] {
  return Array.from({ length: tot - van + 1 }, (_, i) => `${voorvoegsel}${van + i}`);
}

describe("Y0: regeldocument 0.5", () => {
  it.each([
    ["H20 handleiding", reeks("HL", 1, 10)],
    ["H16.6 palet", reeks("PS", 1, 7)],
    ["H21 scharnieren", reeks("SZ", 1, 6)],
    ["H13 sluiting in 3D", reeks("SG", 1, 7)],
    ["H10 besluiten", reeks("N", 1, 10)],
    ["H10 verschillen", reeks("Q", 1, 5)],
    ["H11.7 chitsu", reeks("CH", 1, 7)],
    ["H18.6 veelhoekbak", reeks("VH", 1, 9)],
    ["H12.8 lades", reeks("LD", 1, 5)],
  ])("%s", (_naam, codes) => {
    const ontbreekt = codes.filter((c) => !regels.includes(`| ${c} |`));
    expect(ontbreekt).toEqual([]);
  });

  it("hoofdstukken H20–H22 en de herziene templates", () => {
    for (const kop of ["## 20. Handleiding", "## 21. Scharnieren tonen", "## 22. Aantal-velden", "### 18.6 Veelhoekbak", "### 12.8 Lades bewerken", "### 16.6 Palet en penseel"]) {
      expect(regels).toContain(kop);
    }
    expect(regels).toContain("| O3a clamshell");
    expect(regels).toContain("O4 L-deksel");
    expect(regels).toContain("| O1 met deksel");
  });
});
