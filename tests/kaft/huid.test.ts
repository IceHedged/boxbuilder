// KaftCraft: het papier op de kaft (KC:KR7) en de garens van de app (KC:GA3).
import { describe, expect, it } from "vitest";
import lade from "../../src/kaft/data/garens.json";
import { maakHuid, type Huiddeel } from "../../src/kaft/drie-d/huid";
import { alles, boek } from "./helpers/boek";

describe("KC:KR7: papier op ware grootte", () => {
  for (const omslag of ["enkel-vast", "notebook-enkel"]) for (const plat of ["voor", "achter"] as const)
    it(`${omslag}, ${plat}: 1 mm in het beeld is 1 mm op de kaft, en het beeld loopt door over de knepen`, () => {
      const S = boek("tornado-210", 210, omslag);
      const { m } = alles(S);
      const huid = maakHuid(m.keten[plat], { c: m.c, kant: plat === "voor" ? 1 : -1, plat, y0: m.y0, y1: m.y1, strook: 40, hoek: 20, relief: [] });
      for (const deel of [plat, "strook"] as Huiddeel[]) {
        const d = huid.get(deel)!;
        let n = 0;
        d.v.forEach((a, i) => {
          if (a[2] !== 0) return; // alleen de buitenkant
          const b = d.v[0]!;
          expect(Math.abs(d.uv[i]![0] - d.uv[0]![0]), "langs de breedte").toBeCloseTo(Math.abs(a[0] - b[0]), 0);
          expect(Math.abs(d.uv[i]![1] - d.uv[0]![1]), "langs de rug").toBeCloseTo(Math.abs(a[1] - b[1]), 0);
          n++;
        });
        expect(n).toBeGreaterThan(3);
      }
    });
});

it("KC:GA3: drie garens in de app, elk met een naam, een dikte en een beeld", () => {
  expect(lade.garens.map((g) => g.id)).toEqual(["G001", "G002", "G003"]);
  for (const g of lade.garens) {
    expect(g.naam).toBeTruthy();
    expect(g.dikte).toBeGreaterThan(0.2);
    expect(g.beeld).toMatch(/^data:image\//);
  }
});
