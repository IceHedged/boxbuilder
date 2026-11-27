// Plan 0.7, S3: de handleiding (EN, NL, met voorblad) tegen de referentie: zelfde pagina's, teksten op dezelfde
// plaats (binnen 0,3 mm) en dezelfde lettergrootte.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { expand, leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { calc } from "../../src/stab/kern/draad";
import { maakHandleiding } from "../../src/stab/teken/handleiding";
import { leesRef, vergelijkPagina } from "./helpers/pdfvergelijk";

const REF = "tests/stab/referentie";
const index = JSON.parse(readFileSync(`${REF}/index.json`, "utf8")) as { gevallen: Record<string, { maten: number[] }> };
const patroon = (naam: string): Patroon => {
  const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};

describe("S3: handleiding tegen de referentie", () => {
  for (const [naam, { maten }] of Object.entries(index.gevallen))
    for (const maat of maten)
      for (const [taal, voor] of [["en", false], ["nl", false], ["en", true]] as const)
        it(`${naam} ${maat} ${taal}${voor ? " voorblad" : ""}`, () => {
          const inst = expand(patroon(naam), maat);
          const steps = write(inst);
          const h = maakHandleiding(inst, steps, calc(inst, steps), taal, voor);
          const ref = leesRef(`${REF}/${naam}/${maat}/pdf/guide_${taal}${voor ? "_front" : ""}.json`);
          expect(h.paginas.length).toBe(ref.paginas.length);
          h.paginas.forEach((p, i) => expect(vergelijkPagina(p.svg, ref.paginas[i]!), `pagina ${i + 1}`).toEqual([]));
        });
});
