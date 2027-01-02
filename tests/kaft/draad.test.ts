// KaftCraft, KT5: de loop van de draad (KC:KR8, KC:KB12).
import { describe, expect, test, it } from "vitest";
import { draadmaten } from "../../src/kaft/kern/doos";
import { buis, draadpaden } from "../../src/kaft/kern/draadloop";
import { instVan, matenVan } from "../../src/kaft/kern/maten";
import { sizesOf } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { boek, GAREN, PATRONEN } from "./helpers/boek";

const gevallen = [...PATRONEN.values()].flatMap((p) => sizesOf(p).flatMap((maat) => [false, true].map((v) => [p.name, maat, v] as const)));
const draad = (naam: string, maat: number, verborgen: boolean) => {
  const S = boek(naam, maat, "enkel-vast", { verborgen });
  const inst = instVan(S);
  const m = matenVan(S, inst, GAREN);
  return { inst, m, D: draadpaden(inst, draadmaten(m)) };
};

describe("KT5: de draad", () => {
  test.each(gevallen)("KC:KR8: %s %i, verborgen knoop %s: geen gat zonder draad; begin en eind op het knoopgat", (naam, maat, verborgen) => {
    const { inst, m, D } = draad(naam, maat, verborgen);
    expect([...D.gebruikt].filter(([, n]) => n === 0).map(([h]) => h)).toEqual([]);
    const stappen = write(inst);
    expect(stappen[0]!.hole).toBe(inst.knot);
    if (!verborgen) {
      // de laatste drie paden zijn de knoop en haar twee einden, op het knoopgat
      const [y, x] = [inst.spine - inst.holes[String(inst.knot)]![0], inst.holes[String(inst.knot)]![1]];
      for (const p of D.paden.slice(-2)) expect(Math.hypot(p[0]![0] - x, p[0]![1] - y)).toBeLessThan(1e-9);
    }
    // alle draad ligt om het blok en de borden heen, niet ver erbuiten
    for (const p of D.paden) for (const [x, y, z] of p) {
      expect(x).toBeGreaterThan(-3 * m.d - 1);
      expect(y).toBeGreaterThan(m.y0 - 3 * m.d - 6);
      expect(z).toBeLessThan(m.T + m.c + 4 * m.d);
      expect(z).toBeGreaterThan(-m.c - 4 * m.d);
    }
    expect(D.lengte).toBeGreaterThan(maat);
  });
  it("KC:KB12: een verborgen knoop heeft geen knoop en geen draadeinden op de kaft", () => {
    expect(draad("lotus", 210, false).D.paden.length).toBeGreaterThan(draad("lotus", 210, true).D.paden.length);
  });
  it("de buizen hebben eindige punten en geldige driehoeken", () => {
    const b = buis(draad("lotus", 210, false).D.paden, 0.4, 40);
    expect(b.pos.every(Number.isFinite) && b.nor.every(Number.isFinite) && b.uv.every(Number.isFinite)).toBe(true);
    expect(Math.max(...b.idx.subarray(0, 50000))).toBeLessThan(b.pos.length / 3);
  });
});
