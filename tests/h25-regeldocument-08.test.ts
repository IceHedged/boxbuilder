// Plan 0.8, W0: de regels van plan 0.8 staan in het regeldocument (H25, besluiten N36–N47 in H10).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const regels = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);

describe("W0: regeldocument 0.8", () => {
  it.each([
    ["BT", reeks("BT", 1, 11)],
    ["KH", reeks("KH", 1, 5)],
    ["SH", reeks("SH", 1, 4)],
    ["WS", reeks("WS", 1, 5)],
    ["HM", reeks("HM", 1, 9)],
    ["RC", reeks("RC", 1, 3)],
    ["BR", reeks("BR", 1, 9)],
    ["SN", reeks("SN", 1, 5)],
    ["SU", reeks("SU", 1, 3)],
    ["OM", ["OM1"]],
    ["TV", reeks("TV", 1, 3)],
    ["LY", reeks("LY", 1, 9)],
    ["TS", reeks("TS", 1, 5)],
    ["BC", reeks("BC", 1, 15)],
    ["N", reeks("N", 36, 47)],
  ])("%s", (_n, codes) => {
    expect(codes.filter((c) => !regels.includes(`| ${c} |`))).toEqual([]);
  });
  it("H25 en de vervallen regels", () => {
    expect(regels).toContain("## 25. Beeldtaal van de handleiding");
    expect(regels).toMatch(/AZ1, AZ2, AZ3 en AZ6 vervallen/);
    expect(regels).toMatch(/VR1–VR6 vervallen/);
  });
});
