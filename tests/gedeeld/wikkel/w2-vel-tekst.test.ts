// Plan 0.7.1, WT-2 … WT-5: vel, panelen, teksten en passend maken, tegen de getallen uit de referentie-HTML.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";
import { maakVelSvg } from "../../../src/gedeeld/wikkel/svg";
import { pasBinding } from "../../../src/gedeeld/wikkel/tekst";
import { velPlan } from "../../../src/gedeeld/wikkel/vel";

const html = JSON.parse(readFileSync("tests/gedeeld/wikkel/data/html-referentie.json", "utf8"));
const bijna = (a: number, b: number, tol = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe("WT-2: vel", () => {
  const v = velPlan(wikkel99, true);
  it("zes wikkels op de plaatsen van de HTML", () => {
    expect(v.wikkels).toEqual([[0, 0], [105, 0], [0, 99], [105, 99], [0, 198], [105, 198]]);
    for (const [i, [x, y]] of html.indeling.rechts.wikkels.entries()) (bijna(v.wikkels[i]![0], x, 0.01), bijna(v.wikkels[i]![1], y, 0.01));
    expect([v.breedte, v.hoogte]).toEqual([210, 297]);
  });
  it("snijlijnen alleen tussen de wikkels, gelijk aan de HTML, geen lijn op de papierrand", () => {
    expect(v.snijlijnen.map((l) => [l.x1, l.y1, l.x2, l.y2])).toEqual(html.indeling.rechts.snijlijnen);
    expect(velPlan(wikkel99, true, false).snijlijnen).toEqual([]);
  });
  it("M5: vouwen op 50,5 en 54,5", () => expect(v.vouwen).toEqual([50.5, 54.5]));
});

describe("WT-3: panelen", () => {
  it("voorkant rechts → voor x 54,5 en achter x 0; uit → omgekeerd (en gelijk aan de HTML)", () => {
    const r = velPlan(wikkel99, true);
    expect([r.voorX, r.achterX]).toEqual([54.5, 0]);
    bijna(html.indeling.rechts.voorkant, 54.5);
    const l = velPlan(wikkel99, false);
    expect([l.voorX, l.achterX]).toEqual([0, 54.5]);
    bijna(html.indeling.links.achterkant, 54.5);
  });
});

describe("WT-4: teksten", () => {
  const inh = { merk: "Atelier Zadoks", binding: "Vier gaten", jp: "yotsume-toji", voorkantRechts: true, snijlijnen: true, afbeelding: "" };
  it("streepje 8 × 0,2 op top 69,5, in het midden van het voorpaneel; plaatsen gelijk aan de HTML", () => {
    const svg = maakVelSvg(wikkel99, inh);
    expect(svg).toContain('x="75.75" y="69.5" width="8" height="0.2"');
    const h = html.indeling.rechts;
    bijna(h.streep.y, 69.5, 0.01);
    bijna(h.streep.x + h.streep.b / 2, 54.5 + 25.25, 0.01);
    bijna(h.merk.y, 60, 0.01);
    bijna(h.binding.y, 72.5, 0.01);
    bijna(h.binding.h, 13, 0.01);
    bijna(h.jp.y, 87.5, 0.01);
  });
  it("zes keer elke tekst; Japanse naam leeg → geen element", () => {
    const met = maakVelSvg(wikkel99, inh);
    expect(met.match(/Atelier Zadoks/g)).toHaveLength(6);
    expect(met.match(/yotsume-toji/g)).toHaveLength(6);
    const zonder = maakVelSvg(wikkel99, { ...inh, jp: "  " });
    expect(zonder).not.toContain("yotsume-toji");
    expect(html.indeling.zonderJp).toBe(0);
  });
  it("het SVG is goed gevormd XML (elk attribuut een waarde)", () => expect(maakVelSvg(wikkel99, inh)).not.toMatch(/ data-w+[ >/]/));
  it("snijlijnen uit → geen <g data-snij>", () => expect(maakVelSvg(wikkel99, { ...inh, snijlijnen: false })).not.toContain("data-snij"));
});

describe("WT-5: passend maken, de lettergrootte van de HTML", () => {
  for (const [naam, h] of Object.entries(html.passend) as [string, { pt: number; regels: number }][])
    it(`"${naam.slice(0, 30)}" → ${h.pt} pt`, () => {
      const p = pasBinding(naam, wikkel99);
      expect(p.pt).toBe(h.pt);
      expect(p.regels.length).toBe(h.regels);
    });
  it("niet kleiner dan 9 pt", () => expect(pasBinding("Superkalifragilistischexpialigetischsuperlangwoord".repeat(3), wikkel99).pt).toBe(9));
});
