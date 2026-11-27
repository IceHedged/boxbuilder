// Plan 0.7, S3: de schets (`jsb sketch`) letter voor letter gelijk aan de referentie; het lijndiagram: één cirkel per
// gat, één draadstuk per lijn en per omslag, breedte 1200/2400/4800 px.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expand, leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { lijndiagramSvg, lijndiagrammen, schetsSvg } from "../../src/stab/teken/schets";

const REF = "tests/stab/referentie";
const index = JSON.parse(readFileSync(`${REF}/index.json`, "utf8")) as { gevallen: Record<string, { maten: number[] }> };
const patroon = (naam: string): Patroon => {
  const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};

describe("S3: schets", () => {
  for (const [naam, { maten }] of Object.entries(index.gevallen))
    for (const maat of maten)
      it(`${naam} ${maat}`, () => {
        if (!existsSync(`${REF}/${naam}/${maat}/sketch.svg`)) return;
        const inst = expand(patroon(naam), maat);
        expect(schetsSvg(inst)).toBe(readFileSync(`${REF}/${naam}/${maat}/sketch.svg`, "utf8"));
        expect(schetsSvg(inst, null, 4.0, false)).toBe(readFileSync(`${REF}/${naam}/${maat}/sketch_zonder_nummers.svg`, "utf8"));
      });
});

describe("S3: lijndiagram", () => {
  it("lotus 210: gaten, draden, maat", () => {
    const inst = expand(patroon("lotus"), 210);
    const d = lijndiagramSvg(inst, 2400);
    expect(d.breedte).toBe(2400);
    expect((d.svg.match(/<circle/g) ?? []).length).toBe(Object.keys(inst.holes).length);
    const draad = /d="([^"]*)"[^>]*data-rol="draad"/.exec(d.svg)![1]!;
    expect((draad.match(/M/g) ?? []).length).toBe(inst.lines.length + inst.wraps.length);
    expect(d.svg).toContain(">Lotus</text>");
  });
  it("één per rugmaat, met de naam van StabApp", () => {
    expect(lijndiagrammen(patroon("lotus")).map((x) => x.naam)).toEqual(["lotus_diagram_297.png", "lotus_diagram_210.png"]);
  });
});
