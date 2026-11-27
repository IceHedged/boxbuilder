// Plan 0.7, S2: de TypeScript-kern tegen de referentiedata uit de Python-versie (S1, tests/stab/referentie).
// De reeks is letter voor letter gelijk; gaten, controles en draad gelijk binnen 0,01 mm.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expand, leesPatroon, sizesOf, crossings, extent, minSpacing, passesPerHole, type Patroon } from "../../src/stab/kern/patroon";
import { formatText, write, type Step } from "../../src/stab/kern/reeks";
import { checkGeometry, checkSequence, report } from "../../src/stab/kern/controles";
import { breakdown, calc, calibrate, table } from "../../src/stab/kern/draad";
import { describe as beschrijf, measuredPoints } from "../../src/stab/kern/punten";

const REF = "tests/stab/referentie";
const lees = <T = unknown>(p: string): T => JSON.parse(readFileSync(p, "utf8")) as T;
const index = lees<{ gevallen: Record<string, { maten: number[] }> }>(`${REF}/index.json`);
const patroon = (naam: string): Patroon => {
  const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};

/** Getallen binnen 0,01 gelijk, de rest exact; undefined telt als ontbrekend. */
function gelijk(a: unknown, b: unknown, pad = ""): string[] {
  if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) <= 0.01 ? [] : [`${pad}: ${a} ≠ ${b}`];
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return [`${pad}: lengte ${a.length} ≠ ${b.length}`];
    return a.flatMap((x, i) => gelijk(x, b[i], `${pad}[${i}]`));
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    const ks = new Set([...Object.keys(a), ...Object.keys(b)]);
    return [...ks].flatMap((k) => {
      const x = (a as Record<string, unknown>)[k];
      const y = (b as Record<string, unknown>)[k];
      if (x === undefined && y === undefined) return [];
      if ((x === undefined && y === null) || (x === null && y === undefined)) return [];
      return gelijk(x, y, `${pad}.${k}`);
    });
  }
  return a === b ? [] : [`${pad}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`];
}

const stapData = (steps: Step[]) =>
  steps.map((s) => ({ hole: s.hole, verb: s.verb, note: s.note, header: s.header, segment: s.segment, via: s.via, half: s.half, edge: s.edge, wraps: s.wraps, wrap_data: s.wrap_data, text: s.text() }));

describe("S2: kern tegen de Python-referentie", () => {
  for (const [naam, { maten }] of Object.entries(index.gevallen)) {
    describe(naam, () => {
      it("maten in de volgorde van het bestand", () => {
        expect(sizesOf(patroon(naam))).toEqual(maten);
      });
      for (const maat of maten) {
        for (const verborgen of [false, true]) {
          const map = `${REF}/${naam}/${maat}${verborgen ? "/hidden" : ""}`;
          it(`${maat}${verborgen ? " verborgen knoop" : ""}`, () => {
            const inst = expand(patroon(naam), maat);
            if (!verborgen) expect(gelijk(inst, lees(`${REF}/${naam}/${maat}/instance.json`))).toEqual([]);
            if (verborgen) inst.hidden_knot = true;
            const steps = write(inst);
            expect(gelijk(stapData(steps), lees(`${map}/steps.json`))).toEqual([]);
            // de reeks letter voor letter
            expect(formatText(inst, steps, true, "en")).toBe(readFileSync(`${map}/sequence_en.txt`, "utf8"));
            expect(formatText(inst, steps, true, "nl")).toBe(readFileSync(`${map}/sequence_nl.txt`, "utf8"));
            const c = lees<Record<string, unknown>>(`${map}/checks.json`);
            expect(checkSequence(inst, steps)).toEqual(c.sequence);
            expect(gelijk(checkGeometry(inst, 5, 5, steps), c.geometry)).toEqual([]);
            expect(gelijk(checkGeometry(inst), c.geometry_zonder_stappen)).toEqual([]);
            expect(report(inst, steps)).toBe(c.report);
            expect(gelijk(Object.fromEntries([...passesPerHole(inst)].map(([k, v]) => [String(k), v])), c.passes_per_hole)).toEqual([]);
            expect(gelijk(minSpacing(inst), c.min_spacing)).toEqual([]);
            expect(gelijk(crossings(inst), c.crossings)).toEqual([]);
            expect(gelijk(extent(inst), c.extent)).toEqual([]);
            for (const p of c.punten as { x: number; en: [string, boolean]; nl: [string, boolean] }[]) {
              expect(beschrijf(inst, p.x, "en")).toEqual(p.en);
              expect(beschrijf(inst, p.x, "nl")).toEqual(p.nl);
            }
            expect(gelijk(measuredPoints(inst), c.measured_points)).toEqual([]);
            const d = lees<Record<string, unknown>>(`${map}/thread.json`);
            const t = calc(inst, steps);
            expect(gelijk(t, d.standaard)).toEqual([]);
            expect(breakdown(t)).toBe(d.breakdown);
            expect(table(inst, steps)).toEqual(d.table);
            for (const b of [3, 5, 8]) expect(gelijk(calc(inst, steps, b), d[`dikte_${b}`])).toEqual([]);
            expect(gelijk(calc(inst, steps, 5, { SLACK: 0.1, START_TAIL: 8, END_TAIL: 12 }), d.marges)).toEqual([]);
            for (const p of (d.calibrate ?? []) as { cut: number; left: number; block: number; uitkomst: unknown }[])
              expect(gelijk(calibrate(inst, steps, p.cut, p.left, p.block), p.uitkomst)).toEqual([]);
          });
        }
      }
    });
  }
  it("de referentie is er", () => {
    expect(existsSync(`${REF}/index.json`)).toBe(true);
    expect(Object.keys(index.gevallen).length).toBeGreaterThanOrEqual(13);
  });
});
