// Plan 0.7, S2: motiefregels (motif-format.md, regels 1–9), hernummeren (instance en motief) en motief knippen,
// tegen de referentie uit de Python-versie.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validate, tinyPattern } from "../../src/stab/kern/motief";
import { choices, cutModule, cutMotifEntry } from "../../src/stab/kern/knippen";
import { expand, isInstance, leesPatroon, renumber, sizesOf, type Patroon } from "../../src/stab/kern/patroon";
import "../../src/stab/kern/reeks";

const REF = "tests/stab/referentie";
const lees = <T = unknown>(p: string): T => JSON.parse(readFileSync(p, "utf8")) as T;
const patroon = (naam: string): Patroon => {
  const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};
/** Getallen binnen 0,01; undefined = ontbrekend = null. */
function gelijk(a: unknown, b: unknown, pad = ""): string[] {
  if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) <= 0.01 ? [] : [`${pad}: ${a} ≠ ${b}`];
  if (Array.isArray(a) && Array.isArray(b)) return a.length !== b.length ? [`${pad}: lengte ${a.length} ≠ ${b.length}`] : a.flatMap((x, i) => gelijk(x, b[i], `${pad}[${i}]`));
  if (a && b && typeof a === "object" && typeof b === "object")
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => {
      const x = (a as Record<string, unknown>)[k];
      const y = (b as Record<string, unknown>)[k];
      return (x ?? null) === null && (y ?? null) === null ? [] : gelijk(x, y, `${pad}.${k}`);
    });
  return a === b ? [] : [`${pad}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`];
}

describe("motiefregels 1–9 (motif.validate)", () => {
  for (const f of readdirSync(`${REF}/motieven`)) {
    it(f, () => {
      const r = lees<{ bestand: Record<string, unknown>; problems: string[]; notes: string[]; info: unknown; tiny_pattern: unknown }>(`${REF}/motieven/${f}`);
      const c = validate(r.bestand);
      expect(c.problems).toEqual(r.problems);
      expect(c.notes).toEqual(r.notes);
      expect(gelijk(c.info, r.info)).toEqual([]);
      expect(gelijk(tinyPattern(r.bestand), r.tiny_pattern)).toEqual([]);
    });
  }
});

describe("hernummeren van een instance (renumber)", () => {
  for (const f of readdirSync(`${REF}/renumber`)) {
    it(f, () => {
      const r = lees<Record<string, unknown>>(`${REF}/renumber/${f}`);
      const p = patroon(f.replace(/\.json$/, ""));
      if ("fout" in r) expect(() => renumber(expand(p))).toThrow();
      else expect(gelijk(renumber(expand(p)), r)).toEqual([]);
    });
  }
});

describe("motief knippen (cut)", () => {
  for (const f of readdirSync(`${REF}/knippen`)) {
    const naam = f.replace(/\.json$/, "");
    const r = lees<{ maat: number; keuzes: unknown; uitkomsten: Record<string, Record<string, unknown>> }>(`${REF}/knippen/${f}`);
    describe(naam, () => {
      const p = patroon(naam);
      it("keuzes", () => expect(gelijk(choices(p), r.keuzes)).toEqual([]));
      for (const [sleutel, verwacht] of Object.entries(r.uitkomsten)) {
        it(sleutel, () => {
          const [soort, wat] = [sleutel.slice(0, sleutel.indexOf(":")), sleutel.slice(sleutel.indexOf(":") + 1)];
          const doe = () =>
            soort === "motief"
              ? cutMotifEntry(p, wat, { date: "2026-11-28" })
              : cutModule(isInstance(p) ? expand(p) : expand(p, r.maat), wat, { date: "2026-11-28" });
          if ("fout" in verwacht) {
            expect(doe).toThrow((verwacht.fout as string).replace(/^\w+: /, ""));
            return;
          }
          expect(gelijk(doe(), verwacht)).toEqual([]);
        });
      }
    });
  }
  it("de maat van een motiefpatroon is 210 als die er is", () => {
    expect(sizesOf(patroon("lotus"))).toContain(210);
  });
});
