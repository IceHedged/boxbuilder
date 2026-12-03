// Plan 0.7, S3, K6: de template als PDF: twee pagina's A4 liggend, Libron ingebed, het patroon als bijlage
// (en terug te lezen, ook uit een template van de Python-versie).
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { expand, leesPatroon } from "../../src/stab/kern/patroon";
import { write } from "../../src/stab/kern/reeks";
import { calc } from "../../src/stab/kern/draad";
import { maakTemplate } from "../../src/stab/teken/template";
import { maakStappenblad } from "../../src/stab/teken/stappenblad";
import { maakStabPdf } from "../../src/stab/pdf/pdf";
import { leesBijlage } from "../../src/stab/pdf/bijlage";
import { testLetters } from "../helpers/letters";
import { zetDom } from "../helpers/dom";
import { grens } from "../helpers/snelheid";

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

describe("K4: stappenblad als PDF", () => {
  // 3.4: lotus < 1 MB (StabApp: 8,0 MB); dom-tower, het uiterste geval met 181 vakjes: < 1,2 MB (StabApp: 11,6 MB)
  for (const [naam, max] of [["lotus", 1_000_000], ["dom-tower_pattern", 1_200_000]] as const)
    it(`${naam} 210: < ${max / 1e6} MB en < 1 s voor de tekening`, async () => {
      const r = leesPatroon(readFileSync(`${REF}/patronen/${naam}.json`, "utf8"));
      if (!r.ok) throw new Error();
      const inst = expand(r.patroon, 210);
      const steps = write(inst);
      const begin = performance.now();
      const s = maakStappenblad(inst, steps, calc(inst, steps), 2, false);
      expect(performance.now() - begin).toBeLessThan(grens(1000));
      const pdf = await maakStabPdf(s.paginas.map((svg) => ({ svg, formaat: "staand" as const })), s.titel, null, testLetters);
      const tekst = new TextDecoder("latin1").decode(pdf);
      expect((tekst.match(/\/Type \/Page\b/g) ?? []).length).toBe(s.paginas.length);
      expect(pdf.length).toBeLessThan(max);
    }, 120_000);

  // P1: svg2pdf knipt een formulierobject af op zijn kader; een plat kader (breedte of hoogte 0) laat de draad verdwijnen.
  it("tortoise 99: geen formulierobject met een plat kader", async () => {
    const r = leesPatroon(readFileSync(`${REF}/patronen/tortoise-99.json`, "utf8"));
    if (!r.ok) throw new Error();
    const inst = expand(r.patroon, 99);
    const steps = write(inst);
    const s = maakStappenblad(inst, steps, calc(inst, steps), 2, false);
    const pdf = await maakStabPdf(s.paginas.map((svg) => ({ svg, formaat: "staand" as const })), s.titel, null, testLetters);
    const kaders = [...new TextDecoder("latin1").decode(pdf).matchAll(/\/BBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/g)];
    expect(kaders.length).toBeGreaterThan(0);
    for (const m of kaders) {
      expect(Math.abs(Number(m[3]) - Number(m[1]))).toBeGreaterThan(0);
      expect(Math.abs(Number(m[4]) - Number(m[2]))).toBeGreaterThan(0);
    }
  }, 60_000);
});
