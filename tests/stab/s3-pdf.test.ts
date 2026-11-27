// Plan 0.7, S3, K6: de template als PDF: twee pagina's A4 liggend, Libron ingebed, het patroon als bijlage
// (en terug te lezen, ook uit een template van de Python-versie).
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { expand, leesPatroon } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { calc } from "../../src/stab/kern/draad";
import { maakTemplate } from "../../src/stab/teken/template";
import { maakStabPdf } from "../../src/stab/pdf/pdf";
import { leesBijlage } from "../../src/stab/pdf/bijlage";
import { testLetters } from "../helpers/letters";
import { zetDom } from "../helpers/dom";

const REF = "tests/stab/referentie";
beforeAll(zetDom);

describe("K6: patroon in de PDF en eruit", () => {
  it("leest het patroon uit een template van de Python-versie", () => {
    const tekst = leesBijlage(new Uint8Array(readFileSync(`${REF}/lotus_template_210.pdf`)));
    expect(JSON.parse(tekst!)).toEqual(JSON.parse(readFileSync(`${REF}/patronen/lotus.json`, "utf8")));
  });

  it("lotus 210: template-PDF met 2 pagina's, Libron, bijlage terug te lezen", async () => {
    const bron = readFileSync(`${REF}/patronen/lotus.json`, "utf8");
    const r = leesPatroon(bron);
    if (!r.ok) throw new Error();
    const inst = expand(r.patroon, 210);
    const t = maakTemplate(inst, calc(inst, write(inst)), "en");
    expect(t.problemen).toEqual([]);
    const pdf = await maakStabPdf(t.paginas.map((svg) => ({ svg, formaat: "liggend" as const })), t.titel, bron, testLetters);
    const tekst = new TextDecoder("latin1").decode(pdf);
    expect((tekst.match(/\/Type \/Page\b/g) ?? []).length).toBe(2);
    expect(tekst).toContain("/FontFile2");
    expect(tekst).toContain("Libron");
    expect(leesBijlage(pdf)).toBe(bron);
    // K4-achtig: klein bestand
    expect(pdf.length).toBeLessThan(400_000);
  }, 20_000);
});
