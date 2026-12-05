// Plan 0.7, S6 (3.4): alles exporteren voor lotus (StabApp: 120 s), met de echte PDF-maker.
// Beide maten, alle bestanden: reeks, template, handleiding, stappenblad in 2 en 3 kolommen, diagram, patroon.
// Alleen de PNG van het diagram is hier nagebootst: die tekent de browser met een canvas, dat node niet heeft.
// De grens van 5 s toetst tests/ui/stab.spec.ts in de gebouwde app (Edge): hier draait svg2pdf op jsdom, dat
// ongeveer anderhalf keer zo traag is als een browser. Deze test toetst dat alles gemaakt wordt.
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { exporteer, standaardOpties } from "../../src/stab/export/export";
import { leesPatroon, type Patroon } from "../../src/stab/kern/patroon";
import { maakStabPdf } from "../../src/stab/pdf/pdf";
import { testLetters } from "../helpers/letters";
import { zetDom } from "../helpers/dom";
import { grens } from "../helpers/snelheid";

beforeAll(zetDom);

describe("S6: alles exporteren (3.4)", () => {
  it("lotus, alle bestanden voor 210 en 297 mm", async () => {
    const r0 = leesPatroon(readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8"));
    if (!r0.ok) throw new Error();
    const geschreven = new Map<string, number>();
    const s = {
      tekst: async (n: string, t: string) => void geschreven.set(n, t.length),
      binair: async (n: string, d: Uint8Array) => void geschreven.set(n, d.length),
    };
    const maak = {
      pdf: (p: { svg: string; formaat: "staand" | "liggend" }[], ti: string, pat: string | null) => maakStabPdf(p, ti, pat, testLetters),
      png: async () => new Uint8Array([137, 80, 78, 71]),
    };
    const o = { ...standaardOpties([210, 297]), steps: true, cols: [2, 3] as (2 | 3)[], diagram: true };
    const gewoon = document.createElement;
    const r = await exporteer(r0.patroon as Patroon, o, s, maak);
    expect(document.createElement).toBe(gewoon); // metEenCanvas zet het gewone createElement terug
    expect(r.fout).toBeNull();
    expect(r.problemen).toEqual([]);
    expect(r.bestanden.length).toBe(13);
    expect([...geschreven.keys()]).toEqual(r.bestanden);
    for (const [n, grootte] of geschreven) expect(grootte, n).toBeGreaterThan(0);
  }, grens(30_000)); // release 0.8.4: op CI × 2,5 (41 s gemeten op een trage runner; 0.8.3: 13 s)
});
