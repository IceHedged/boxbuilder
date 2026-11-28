// Plan 0.7.1, W0: lettertype, licentie, maten, testpatronen en de referentie-uitvoer van de HTML zijn aanwezig en geldig.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesPatroon } from "../../../src/stab/kern/patroon";

describe("W0: bestanden", () => {
  it("Sorts Mill Goudy (regulier en cursief) met OFL-licentie en maten", () => {
    for (const f of ["SortsMillGoudy-Regular.ttf", "SortsMillGoudy-Italic.ttf", "LICENSE-SortsMillGoudy-OFL.txt", "goudy-maten.json"]) expect(existsSync(`src/gedeeld/fonts/${f}`), f).toBe(true);
    expect(readFileSync("src/gedeeld/fonts/LICENSE-SortsMillGoudy-OFL.txt", "utf8")).toContain("SIL OPEN FONT LICENSE");
  });
  for (const naam of ["yotsume", "asanoha", "kikko", "koki"])
    it(`testpatroon ${naam}-99 is geldig (zod, rug 99)`, () => {
      const r = leesPatroon(readFileSync(`tests/gedeeld/wikkel/data/${naam}-99.json`, "utf8"));
      expect(r.ok).toBe(true);
      if (r.ok) expect((r.patroon as { spine: number }).spine).toBe(99);
    });
  it("referentie-uitvoer van de HTML", () => {
    const j = JSON.parse(readFileSync("tests/gedeeld/wikkel/data/html-referentie.json", "utf8"));
    expect(Object.keys(j.tekeningen)).toHaveLength(8);
  });
});
