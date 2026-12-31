// H25.15, stap 6: het snijbestand schrijven en teruglezen (CR5, CR6, CR7).
import { describe, expect, it } from "vitest";
import { lees, schrijf } from "../../../src/boxbuilder/kern/cricut/schrijven";
import { KLEUR, type Pad } from "../../../src/boxbuilder/kern/cricut/soorten";

const paden: Pad[] = [
  { groep: "schrijven", punten: [{ x: 20, y: 20 }, { x: 22, y: 25 }], gesloten: false },
  { groep: "snijden", punten: [{ x: 0, y: 0 }, { x: 1.825, y: 1.825 }], gesloten: false },
  { groep: "snijden", punten: [{ x: 3.65, y: 3.65 }, { x: 103.65, y: 3.65 }, { x: 103.65, y: 53.65 }, { x: 3.65, y: 53.65 }], gesloten: true },
  { groep: "rillen", punten: [{ x: 3.65, y: 30 }, { x: 103.65, y: 30 }], gesloten: false },
];
const blok = { b: 103.65, h: 53.65 };

describe("stap 6: schrijven", () => {
  it("CR6: de maat in punten × 25,4 / 72 is het blok op 0,01 mm; width en height in mm", () => {
    const svg = schrijf(paden, blok, "proef");
    expect(svg).toContain('width="103.65mm" height="53.65mm"');
    const vak = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)!;
    expect((Number(vak[1]) * 25.4) / 72).toBeCloseTo(blok.b, 2);
    expect((Number(vak[2]) * 25.4) / 72).toBeCloseTo(blok.h, 2);
    const g = lees(svg);
    expect(Math.abs(g.breedte - blok.b)).toBeLessThan(0.01);
    expect(Math.abs(g.hoogte - blok.h)).toBeLessThan(0.01);
    expect(schrijf(paden, { b: 100.12345, h: 50 }, "x")).toContain('width="100.123mm" height="50mm"');
  });
  it("CR6: elke coördinaat heeft precies drie decimalen; -0.000 wordt 0.000", () => {
    const svg = schrijf([{ groep: "snijden", punten: [{ x: -1e-9, y: 0 }, { x: 10, y: 1 / 3 }], gesloten: false }], blok, "x");
    const d = / d="([^"]*)"/.exec(svg)![1]!;
    expect(d).toBe("M 0.000 0.000 L 28.346 0.945");
    for (const pad of schrijf(paden, blok, "x").matchAll(/ d="([^"]*)"/g)) {
      for (const getal of pad[1]!.split(" ").filter((t) => !/^[MLZ]$/.test(t))) expect(getal).toMatch(/^-?\d+\.\d{3}$/);
    }
  });
  it("CR7: alleen svg, title, g en path; alleen M, L en Z; de groepen in vaste volgorde met hun kleur en titel", () => {
    const svg = schrijf(paden, blok, "proef");
    const namen = new Set([...svg.matchAll(/<([A-Za-z]\w*)/g)].map((e) => e[1]));
    expect([...namen].sort()).toEqual(["g", "path", "svg", "title"]);
    expect([...svg.matchAll(/<g id="(\w+)">\n<title>(\w+)<\/title>/g)].map((e) => [e[1], e[2]])).toEqual([["snijden", "snijden"], ["rillen", "rillen"], ["schrijven", "schrijven"]]);
    for (const pad of svg.matchAll(/ d="([^"]*)"/g)) expect(pad[1]!.replace(/[-\d. ]/g, "")).toMatch(/^ML+Z?$/);
    expect(svg).not.toMatch(/<text|<use|transform|dasharray|style/);
    for (const kleur of Object.values(KLEUR)) expect(svg).toContain(`fill="none" stroke="${kleur}" stroke-width="0.25"`);
    // één element per regel
    for (const regel of svg.trimEnd().split("\n")) expect(regel).toMatch(/^<[^<]*>$|^<title>[^<]*<\/title>$/);
    expect(lees(svg).vreemd).toEqual([]);
  });
  it("CR7: een groep zonder paden staat niet in het bestand; de titel is ontsnapt", () => {
    const svg = schrijf(paden.filter((p) => p.groep === "snijden"), blok, 'Papier <A> & "B"');
    expect(svg).not.toContain("rillen");
    expect(svg).not.toContain("schrijven");
    expect(svg).toContain("<title>Papier &lt;A&gt; &amp; &quot;B&quot;</title>");
    expect(lees(svg).titel).toBe('Papier <A> & "B"');
  });
  it("CR5: de ankersnede blijft het eerste pad van de groep snijden", () => {
    const g = lees(schrijf(paden, blok, "proef"));
    expect(g.groepen.snijden[0]!.punten[0]!.x).toBeCloseTo(0, 3);
    expect(g.groepen.snijden[0]!.punten[1]!.x).toBeCloseTo(1.825, 3);
    expect(g.groepen.snijden[0]!.gesloten).toBe(false);
  });
  it("stap 8: lees geeft de paden terug in mm, per groep", () => {
    const g = lees(schrijf(paden, blok, "proef"));
    expect(g.titel).toBe("proef");
    for (const groep of ["snijden", "rillen", "schrijven"] as const) {
      const bron = paden.filter((p) => p.groep === groep);
      expect(g.groepen[groep]).toHaveLength(bron.length);
      bron.forEach((p, i) => {
        const terug = g.groepen[groep][i]!;
        expect(terug.gesloten).toBe(p.gesloten);
        expect(terug.punten).toHaveLength(p.punten.length);
        p.punten.forEach((q, j) => {
          expect(Math.abs(terug.punten[j]!.x - q.x)).toBeLessThan(0.0003);
          expect(Math.abs(terug.punten[j]!.y - q.y)).toBeLessThan(0.0003);
        });
      });
    }
  });
  it("CR7: lees meldt een vreemd element, een vreemde opdracht en een transform", () => {
    const goed = schrijf(paden, blok, "proef");
    expect(lees(goed.replace("</svg>", "<text>A</text>\n</svg>")).vreemd).toEqual(["text"]);
    expect(lees(goed.replace(" Z", " C 1 2 3 4 5 6 Z")).vreemd).toEqual(["C"]);
    expect(lees(goed.replace('<g id="rillen">', '<g id="rillen" transform="scale(2)">')).vreemd).toEqual(["transform"]);
    expect(lees(goed.replace('id="rillen"', 'id="laag"')).vreemd).toContain("g#laag");
  });
});
