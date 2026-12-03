// Plan 0.7, S3, K4: het stappenblad tegen de referentie: hetzelfde aantal vakjes en pagina's, dezelfde zoom, dezelfde
// teksten op dezelfde plaats (binnen 0,3 mm); en snel: < 1 s per stappenblad (de grootte van de PDF: s3-pdf).
import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expand, leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { calc } from "../../src/stab/kern/draad";
import { maakStappenblad } from "../../src/stab/teken/stappenblad";
import { leesRef, vergelijkPagina, vergelijkVakjes } from "./helpers/pdfvergelijk";
import { grens } from "../helpers/snelheid";

const REF = "tests/stab/referentie";
const index = JSON.parse(readFileSync(`${REF}/index.json`, "utf8")) as { gevallen: Record<string, { maten: number[] }> };
const patroon = (naam: string): Patroon => {
  const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};

describe("S3: stappenblad tegen de referentie", () => {
  for (const [naam, { maten }] of Object.entries(index.gevallen)) {
    const maat = maten.includes(210) ? 210 : maten[0]!;
    for (const [cols, simple] of [[2, false], [3, false], [2, true]] as const) {
      const nm = `steps_${cols}col${simple ? "_simple" : ""}`;
      const pad = `${REF}/${naam}/${maat}/pdf/${nm}.json`;
      if (!existsSync(pad)) continue;
      it(`${naam} ${maat} ${nm}`, () => {
        const inst = expand(patroon(naam), maat);
        const steps = write(inst);
        const begin = performance.now();
        const r = maakStappenblad(inst, steps, calc(inst, steps), cols, simple);
        const duur = performance.now() - begin;
        const build = JSON.parse(readFileSync(`${REF}/${naam}/${maat}/pdf/${nm}_build.json`, "utf8"));
        const ref = leesRef(pad);
        if (cols === 3 && !simple) {
          // S3-K1: 3 kolommen heeft een compacte kop en een extra rij: de pagina-indeling wijkt bewust af van de referentie
          const { pages, ...rest } = r.verslag;
          const { pages: refPages, ...refRest } = build;
          expect(rest).toEqual(refRest);
          expect(pages).toBeLessThanOrEqual(refPages);
          expect(vergelijkVakjes(r.paginas, ref.paginas)).toEqual([]);
        } else {
          expect(r.verslag).toEqual(build);
          expect(r.paginas.length).toBe(ref.paginas.length);
          r.paginas.forEach((svg, i) => expect(vergelijkPagina(svg, ref.paginas[i]!), `pagina ${i + 1}`).toEqual([]));
        }
        expect(duur).toBeLessThan(grens(1000));
      }, 20_000);
    }
  }
});
