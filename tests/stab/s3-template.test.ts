// Plan 0.7, S3: de template (draaddiagram en ponssjabloon) tegen de referentie: dezelfde teksten op dezelfde plaats
// (binnen 0,3 mm), dezelfde lettergrootte; en het snelheidsdoel (3.4: < 0,3 s per template).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expand, leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { calc } from "../../src/stab/kern/draad";
import { maakTemplate } from "../../src/stab/teken/template";
import { leesRef, vergelijkPagina } from "./helpers/pdfvergelijk";
import { grens } from "../helpers/snelheid";

const REF = "tests/stab/referentie";
const index = JSON.parse(readFileSync(`${REF}/index.json`, "utf8")) as { gevallen: Record<string, { maten: number[] }> };
const patroon = (naam: string): Patroon => {
  const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};

describe("S3: template tegen de referentie", () => {
  for (const [naam, { maten }] of Object.entries(index.gevallen))
    for (const maat of maten)
      it(`${naam} ${maat}`, () => {
        const inst = expand(patroon(naam), maat);
        const t = calc(inst, write(inst));
        // 3.4: de snelste van 3 keer (de eerste keer telt het opwarmen van de JavaScript-motor mee)
        let r = maakTemplate(inst, t, "en");
        let duur = Infinity;
        for (let i = 0; i < 3; i++) {
          const begin = performance.now();
          r = maakTemplate(inst, t, "en");
          duur = Math.min(duur, performance.now() - begin);
        }
        const ref = leesRef(`${REF}/${naam}/${maat}/pdf/template_en.json`);
        expect(r.paginas.length).toBe(ref.paginas.length);
        r.paginas.forEach((svg, i) => expect(vergelijkPagina(svg, ref.paginas[i]!), `pagina ${i + 1}`).toEqual([]));
        expect(duur).toBeLessThan(grens(300));
      });
});
