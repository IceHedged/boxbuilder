// Plan stappenblad (3 kolommen): compacte kop (S3-K1), ondertitel op 2e regel (S3-K2, R2), dunne koplijn (S3-K3).
import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expand, leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { calc } from "../../src/stab/kern/draad";
import { maakStappenblad } from "../../src/stab/teken/stappenblad";
import { leesRef, svgTeksten, vergelijkPagina } from "./helpers/pdfvergelijk";

const REF = "tests/stab/referentie";
const index = JSON.parse(readFileSync(`${REF}/index.json`, "utf8")) as { gevallen: Record<string, { maten: number[] }> };
const patroon = (naam: string): Patroon => {
  const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};
const maak = (naam: string, maat: number, cols: 2 | 3, simple = false, titel?: string) => {
  const p = patroon(naam);
  const inst = expand(titel ? { ...p, title: titel } : p, maat);
  const steps = write(inst);
  return maakStappenblad(inst, steps, calc(inst, steps), cols, simple);
};
/** De hoogte (mm) waar een SVG-pad met deze lijndikte staat: de koplijn. */
const koplijnen = (svg: string) => [...svg.matchAll(/<path d="M[-0-9.]+ ([-0-9.]+)L[-0-9.]+ [-0-9.]+" fill="none" stroke="#1a1a1a" stroke-width="([-0-9.]+)"[^>]*?\/>/g)];

const gevallen = Object.entries(index.gevallen).map(([naam, { maten }]) => [naam, maten.includes(210) ? 210 : maten[0]!] as const);

describe("stappenblad: compacte kop en koplijn", () => {
  it("lotus 210, 3 kolommen: 6 rijen (18 vakjes) op pagina 1 en 9 pagina's", () => {
    const r = maak("lotus", 210, 3);
    expect(r.verslag.pages).toBe(9);
    // S3-K1: eerste rij op 23 mm; vakjes onder de kop: de T-kaart staat in de eerste rij
    const t = svgTeksten(r.paginas[0]!).find((x) => x.tekst === "T")!;
    expect(t.y).toBeLessThan(23 + 8);
  });

  for (const [naam, maat] of gevallen)
    for (const [cols, simple] of [[2, false], [3, false], [2, true], [3, true]] as const) {
      it(`${naam} ${maat} ${cols} kolommen${simple ? " simple" : ""}: marge, koplijn, legenda`, () => {
        const r = maak(naam, maat, cols, simple);
        for (const [i, svg] of r.paginas.entries()) {
          for (const t of svgTeksten(svg)) {
            expect(t.y, `pagina ${i + 1} "${t.tekst}"`).toBeLessThanOrEqual(297 - 5 + 1);
            if (!t.rand && i === 0 && t.y < 24) expect(t.x).toBeGreaterThanOrEqual(5 - 0.01);
          }
        }
        // S3-K3: koplijn dun (0,18 mm) en ononderbroken, in 2 en 3 kolommen en in simple
        const kop = koplijnen(r.paginas[0]!).filter((m) => Math.abs(Number(m[2]) - 0.18) < 0.01);
        expect(kop.length).toBeGreaterThanOrEqual(1);
        expect(r.paginas[0]!).not.toMatch(/stroke-width="0.46"[^>]*stroke-dasharray="1.41 0.88"/);
        if (cols === 3 && !simple) {
          // legenda op één basislijn (items), tekst 5,8 pt
          const items = svgTeksten(r.paginas[0]!).filter((t) => Math.abs(t.mm - (5.8 * 25.4) / 72) < 0.01);
          expect(items.length).toBeGreaterThanOrEqual(4);
          expect(new Set(items.map((t) => t.y.toFixed(2))).size).toBe(1);
          for (const t of items) expect(t.x).toBeGreaterThanOrEqual(5);
        }
      });
    }

  it("3 kolommen: pagina 1 heeft niet minder vakjes dan de referentie (aantal pagina's ≤ referentie)", () => {
    for (const [naam, maat] of gevallen) {
      const pad = `${REF}/${naam}/${maat}/pdf/steps_3col.json`;
      if (!existsSync(pad)) continue;
      expect(maak(naam, maat, 3).paginas.length, naam).toBeLessThanOrEqual(leesRef(pad).paginas.length);
    }
  });

  it("2 kolommen: de teksten van de kop staan op dezelfde plaats als in de referentie", () => {
    for (const [naam, maat] of gevallen) {
      const pad = `${REF}/${naam}/${maat}/pdf/steps_2col.json`;
      if (!existsSync(pad)) continue;
      const ref = leesRef(pad);
      expect(vergelijkPagina(maak(naam, maat, 2).paginas[0]!, ref.paginas[0]!), naam).toEqual([]);
    }
  });

  it("lange titel: de ondertitel staat op een tweede regel (S3-K2) en raakt de titel niet", () => {
    const lang = "Een heel lange titel van een patroon dat veel te breed is voor één regel naast de lijntekening van de rug";
    const r = maak("lotus", 210, 3, false, lang);
    const t = svgTeksten(r.paginas[0]!);
    const titel = t.find((x) => x.tekst === lang)!;
    const sub = t.find((x) => x.tekst.includes("holes"))!;
    expect(sub.y).toBeGreaterThan(titel.y);
    expect(sub.x).toBeCloseTo(5, 1);
  });
});
