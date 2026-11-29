// Plan 0.7.2, deel A1 (WV5–WV7, WV9), WT-15: plaats van het stempelvak.
import { describe, expect, it } from "vitest";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";
import { tekstPlan } from "../../../src/gedeeld/wikkel/plaats";
import { maakVelSvg } from "../../../src/gedeeld/wikkel/svg";

const bijna = (a: number, b: number, tol = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
const inh = { merk: "Atelier Zadoks", binding: "Vier gaten", jp: "yotsume-toji", voorkantRechts: true, snijlijnen: true, afbeelding: "" };

describe("WT-15: stempelvak", () => {
  it("WV9: de plaatsen staan in het formaat", () => expect(wikkel99.stempel.plaatsen).toEqual(["boven", "onder", "geen"]));
  it("boven (standaard) → gelijk aan WT-4 / 0.7.1", () => {
    const p = tekstPlan(wikkel99, "boven", true);
    expect([p.stempelTop, p.merkTop, p.streepTop, p.bindingTop, p.jpTop]).toEqual([0, 60, 69.5, 72.5, 87.5]);
    expect(maakVelSvg(wikkel99, inh)).toBe(maakVelSvg(wikkel99, { ...inh, stempel: "boven" }));
  });
  it("onder → merk 10, streep 19,5, binding 22,5, Japanse naam 37,5; stempelvak op y 49", () => {
    const p = tekstPlan(wikkel99, "onder", true);
    expect([p.stempelTop, p.merkTop, p.streepTop, p.bindingTop, p.jpTop]).toEqual([49, 10, 19.5, 22.5, 37.5]);
    expect(p.stempelTop + wikkel99.stempel.hoogte).toBe(99);
    const svg = maakVelSvg(wikkel99, { ...inh, stempel: "onder" });
    expect(svg).toContain('y="19.5" width="8" height="0.2"');
  });
  it("WV6: ruimte tussen tekst en stempelvak (onder) is ten minste 5 mm", () => {
    const p = tekstPlan(wikkel99, "onder", true);
    expect(p.stempelTop - p.tekstOnder).toBeGreaterThanOrEqual(5);
  });
  it("geen → tekstblok verticaal in het midden (± 0,01 mm), met en zonder Japanse naam", () => {
    for (const jp of [true, false]) {
      const p = tekstPlan(wikkel99, "geen", jp);
      bijna((p.tekstBoven + p.tekstOnder) / 2, 99 / 2);
      bijna(p.tekstBoven, p.merkTop);
    }
    const metJp = tekstPlan(wikkel99, "geen", true);
    // onderkant: top Japanse naam + regelhoogte × grootte
    bijna(metJp.tekstOnder - metJp.jpTop, (8.5 * 25.4) / 72);
    const zonder = tekstPlan(wikkel99, "geen", false);
    bijna(zonder.tekstOnder - zonder.bindingTop, 13); // onderkant van het bindingskader
  });
  it("geen → het SVG heeft de merknaam op de verschoven plaats", () => {
    const p = tekstPlan(wikkel99, "geen", true);
    expect(maakVelSvg(wikkel99, { ...inh, stempel: "geen" })).toContain(`y="${Math.round(p.streepTop * 1000) / 1000}" width="8"`);
  });
});
