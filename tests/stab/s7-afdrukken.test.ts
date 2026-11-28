// Plan 0.7, S7, N10 (4.10): afdrukken op 100 %, zonder printer. DA6 (de schaalbalk meten) is handmatig in S8.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { afdrukHtml, controleerPapier } from "../../src/stab/export/afdrukken";
import { bereid, pdfPaginas, standaardOpties } from "../../src/stab/export/export";
import { leesJson } from "../../src/stab/kern/json";
import type { Patroon } from "../../src/stab/kern/patroon";

const lotus = () => leesJson(readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8")) as Patroon;

describe("N10: direct afdrukken", () => {
  const o = standaardOpties([210]);
  const v = bereid(lotus(), 210, o);
  const template = pdfPaginas({ soort: "template", size: 210, cols: null, bestand: "" }, v, o).paginas;
  const stappen = pdfPaginas({ soort: "steps", size: 210, cols: 2, bestand: "" }, v, { ...o, steps: true }).paginas;

  it("DA2: werkelijke grootte: elke pagina in mm, marge 0, de eigen richting; dezelfde SVG als de PDF", () => {
    const html = afdrukHtml([...template, stappen[0]!], "A4", "/* letters */");
    expect(html).toContain("@page liggend { size: 297mm 210mm; margin: 0; }");
    expect(html).toContain("@page staand { size: 210mm 297mm; margin: 0; }");
    expect(html.match(/class="pagina liggend" style="width:297mm;height:210mm"/g)!.length).toBe(template.length);
    expect(html).toContain('class="pagina staand" style="width:210mm;height:297mm"');
    expect(html).toContain("/* letters */");
    // de schaalbalk van de template zit er in (zelfde SVG)
    expect(html).toContain(template[0]!.svg.slice(200, 400));
  });

  it("DA4: past niet op het gekozen papier → een waarschuwing met het papier dat wel past", () => {
    expect(controleerPapier(template, "A4")).toEqual({ past: true, advies: null });
    // Letter is te kort voor een A4-pagina (297 mm)
    expect(controleerPapier(template, "Letter")).toEqual({ past: false, advies: "A4" });
    expect(controleerPapier(stappen, "A3")).toEqual({ past: true, advies: null });
  });
});
