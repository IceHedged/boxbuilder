// Plan 0.7, S7, N7 (4.7): rij van kopieën in het ontwerpmodel.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesJson } from "../../src/stab/kern/json";
import { expand, type Patroon } from "../../src/stab/kern/patroon";
import { Ontwerp, OntwerpFout, type RijOpties } from "../../src/stab/kern/ontwerp";

const lotus = () => leesJson(readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8")) as Patroon;
/** Lotus met één bloem op 210 (in het midden van de rug), als bewerkbaar ontwerp. */
function eenBloem(): Ontwerp {
  const p = lotus();
  (p.layout as Record<string, unknown>).count = { "210": 1 };
  return Ontwerp.vanPatroon(expand(p, 210) as unknown as Patroon);
}
const gelijk = (n: number, extra: Partial<RijOpties> = {}): RijOpties => ({ n, verdeling: "gelijk", kop: 0, staart: 0, spiegelElkeTweede: false, spiegelMidden: false, ...extra });
const punten = (d: { holes: Map<number, [number, number]> }) => [...d.holes.values()].map(([x, y]) => `${x},${y}`).sort();
const lijnen = (holes: Map<number, [number, number]>, ls: [number, number][]) =>
  ls.map(([a, b]) => [holes.get(a)!.join(","), holes.get(b)!.join(",")].sort().join(" ")).sort();

describe("N7: rij van kopieën", () => {
  it("RK6: lotus-motief, rug 210, 7 gelijk verdeeld → dezelfde gaten als de layout fill van lotus.json", () => {
    const d = eenBloem();
    const ids = d.modules()[0]!.holes;
    const uit = d.rijPlaatsen(ids, gelijk(7));
    const fill = expand(lotus(), 210);
    const fillGaten = new Map(Object.entries(fill.holes).map(([h, p]) => [Number(h), p as [number, number]]));
    expect(punten(d)).toEqual(punten({ holes: fillGaten }));
    // de lijnen van elke bloem zijn die van fill; fill heeft daarnaast de 6 verbindingen tussen de bloemen (de stengel)
    const mijn = lijnen(d.holes, d.lines);
    const vanFill = lijnen(fillGaten, fill.lines as [number, number][]);
    expect(mijn.every((l) => vanFill.includes(l))).toBe(true);
    expect(vanFill.length - mijn.length).toBe(6);
    // RK4: elke kopie een module, genummerd zoals de layout ("flower 2" …)
    expect(d.modules().map((m) => m.name)).toEqual(["flower 1", "flower 2", "flower 3", "flower 4", "flower 5", "flower 6", "flower 7"]);
    expect(uit.afwijkingen).toEqual([]);
  });

  it("RK3: voorbeeld zonder iets te veranderen; een kopie die een gat raakt of buiten de rug valt is rood en Plaatsen kan niet", () => {
    const d = eenBloem();
    const voor = JSON.stringify(d.momentopname());
    const ids = d.modules()[0]!.holes;
    const v = d.rijVoorbeeld(ids, gelijk(12));
    expect(JSON.stringify(d.momentopname())).toBe(voor);
    expect(v.plekken.length).toBe(12);
    expect(v.plekken.some((p) => p.fout !== null)).toBe(true);
    expect(() => d.rijPlaatsen(ids, gelijk(12))).toThrow(OntwerpFout);
    expect(JSON.stringify(d.momentopname())).toBe(voor);
    // vaste afstand die buiten de rug komt
    const w = d.rijVoorbeeld(ids, { ...gelijk(5), verdeling: "afstand", afstand: 50 });
    expect(w.plekken.filter((p) => p.fout).length).toBeGreaterThan(0);
    // passend: geen rood
    expect(d.rijVoorbeeld(ids, gelijk(7)).plekken.every((p) => p.fout === null)).toBe(true);
  });

  it("RK5: posities op het raster; past de verdeling niet, dan de afwijking in mm per kopie", () => {
    const d = eenBloem(); // raster 5
    const ids = d.modules()[0]!.holes;
    const v = d.rijVoorbeeld(ids, gelijk(8)); // 210 / 8 = 26,25: de middens vallen niet op het raster van 5
    for (const p of v.plekken) expect(Math.abs(p.dx / 5 - Math.round(p.dx / 5))).toBeLessThan(1e-9);
    expect(v.afwijkingen.length).toBeGreaterThan(0);
    for (const a of v.afwijkingen) expect(Math.abs(a.mm)).toBeLessThanOrEqual(2.5 + 1e-9);
  });

  it("RK2: vaste afstand in het midden van de rug, randafstand, spiegel elke tweede en om het midden", () => {
    const d = Ontwerp.nieuw("Rij", 210, 40, 2.5);
    const a = d.voegGatToe(10, 10);
    const b = d.voegGatToe(20, 15);
    d.voegLijnToe(a, b);
    const v = d.rijVoorbeeld([a, b], { ...gelijk(3), verdeling: "afstand", afstand: 40 });
    // middens 65, 105, 145 (het midden van de groep is 15)
    expect(v.plekken.map((p) => p.dx)).toEqual([50, 90, 130]);
    const r = d.rijVoorbeeld([a, b], gelijk(4, { kop: 15, staart: 15 }));
    // (210 − 30) / 4 = 45: middens 37,5, 82,5, 127,5, 172,5
    expect(r.plekken.map((p) => p.dx)).toEqual([22.5, 67.5, 112.5, 157.5]);
    const s = d.rijVoorbeeld([a, b], gelijk(4, { spiegelElkeTweede: true }));
    expect(s.plekken.map((p) => p.spiegel)).toEqual([false, true, false, true]);
    const m = d.rijVoorbeeld([a, b], gelijk(4, { spiegelMidden: true }));
    expect(m.plekken.map((p) => p.spiegel)).toEqual([false, false, true, true]);
    d.rijPlaatsen([a, b], gelijk(4, { spiegelMidden: true }));
    // de laatste kopie is gespiegeld om zijn eigen midden: het hoge gat links
    const laatste = d.modules().at(-1)!.holes.map((h) => d.holes.get(h)!).sort((p, q) => p[0] - q[0]);
    expect(laatste[0]![1]).toBe(15);
    expect(laatste[1]![1]).toBe(10);
    expect(d.modules().map((x) => x.name)).toEqual(["rij 1", "rij 2", "rij 3", "rij 4"]);
  });
});
