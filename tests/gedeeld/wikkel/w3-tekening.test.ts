// Plan 0.7.1, WT-6 (WB1, WB2): de tekening uit het patroon is gelijk aan de tekening van de HTML (binnen 0,01 mm),
// voor de vier testpatronen en beide kanten. Verder WG3, WG4 en WG5.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";
import { expand, leesPatroon, type Patroon } from "../../../src/stab/kern/patroon";
import { tekenPatroon, tekeningDiepte } from "../../../src/stab/wikkel/bron-patroon";

const html = JSON.parse(readFileSync("tests/gedeeld/wikkel/data/html-referentie.json", "utf8"));
const inst = (naam: string) => {
  const r = leesPatroon(readFileSync(`tests/gedeeld/wikkel/data/${naam}-99.json`, "utf8"));
  if (!r.ok) throw new Error("ongeldig testpatroon");
  return expand(r.patroon as Patroon, 99);
};

type Pt = [number, number];
const punten = (s: string): Pt[] => s.trim().split(/\s+/).map((p) => p.split(",").map(Number) as Pt);
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Alle stukken, met horizontale en verticale stukken op dezelfde lijn samengevoegd; rechte stukken als "a|b|c|d". */
function stukken(polylines: Pt[][]): string[] {
  const as = new Map<string, [number, number][]>();
  const schuin: string[] = [];
  for (const pl of polylines)
    for (let i = 0; i + 1 < pl.length; i++) {
      const [a, b] = [pl[i]!, pl[i + 1]!];
      if (Math.abs(a[0] - b[0]) < 0.006) addIv(as, `v${r2(a[0])}`, a[1], b[1]);
      else if (Math.abs(a[1] - b[1]) < 0.006) addIv(as, `h${r2(a[1])}`, a[0], b[0]);
      else {
        const [p, q] = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? [a, b] : [b, a];
        schuin.push(`${r2(p[0])}|${r2(p[1])}|${r2(q[0])}|${r2(q[1])}`);
      }
    }
  const uit: string[] = [...schuin];
  for (const [k, iv] of as) {
    iv.sort((x, y) => x[0] - y[0]);
    let [lo, hi] = iv[0]!;
    for (const [a, b] of iv.slice(1)) {
      if (a <= hi + 0.006) hi = Math.max(hi, b);
      else (uit.push(`${k}|${r2(lo)}|${r2(hi)}`), ([lo, hi] = [a, b]));
    }
    uit.push(`${k}|${r2(lo)}|${r2(hi)}`);
  }
  return [...new Set(uit)].sort();
}
function addIv(m: Map<string, [number, number][]>, k: string, a: number, b: number) {
  const l = m.get(k) ?? [];
  l.push([Math.min(a, b), Math.max(a, b)]);
  m.set(k, l);
}
const mijnPolylines = (svg: string) => [...svg.matchAll(/<polyline[^>]*points="([^"]+)"/g)].map((m) => punten(m[1]!));
const mijnCirkels = (svg: string) => [...svg.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
const sorteer = (c: number[][]) => c.map((x) => x.map(r2).join(",")).sort();

describe("WT-6: de tekening uit het patroon = de tekening van de HTML", () => {
  for (const naam of ["yotsume", "asanoha", "kikko", "koki"])
    for (const kant of ["rechts", "links"] as const)
      it(`${naam}, voorkant ${kant}`, () => {
        const svg = tekenPatroon(inst(naam), wikkel99, kant === "rechts");
        const ref = html.tekeningen[`${naam}|${kant}`] as { polylines: { punten: string }[]; cirkels: number[][] };
        expect(stukken(mijnPolylines(svg))).toEqual(stukken(ref.polylines.map((p) => punten(p.punten))));
        expect(sorteer(mijnCirkels(svg))).toEqual(sorteer(ref.cirkels));
      });
});

describe("WG3, WG4, WG5", () => {
  it("stijl volgens M12; geen tekst, nummers of labels", () => {
    const svg = tekenPatroon(inst("kikko"), wikkel99, true);
    expect(svg).toContain('stroke-width="0.55" stroke-linecap="round"');
    expect(svg).toContain('stroke-width="0.2"');
    expect(svg).toContain('fill="#fff"');
    expect(svg).not.toContain("<text");
  });
  it("gaten boven de draad (na de draad getekend)", () => {
    const svg = tekenPatroon(inst("kikko"), wikkel99, true);
    expect(svg.lastIndexOf("<circle")).toBeGreaterThan(svg.lastIndexOf("<polyline"));
  });
  it("de testpatronen passen in het paneel (24,76 mm diep) en worden niet afgeknipt", () => {
    const { diepte, maximaal } = tekeningDiepte(inst("kikko"), wikkel99);
    expect(maximaal).toBeCloseTo((50.5 - (25.25 + 4.2)) / 0.85, 6);
    expect(diepte).toBeLessThan(maximaal);
    expect(tekenPatroon(inst("kikko"), wikkel99, true)).not.toContain("clipPath");
  });
  it("te diep → afgeknipt op de paneelrand en de diepte is bekend voor de melding", () => {
    const x = inst("yotsume");
    for (const k of Object.keys(x.holes)) x.holes[k] = [x.holes[k]![0], 30];
    expect(tekeningDiepte(x, wikkel99).diepte).toBe(30);
    expect(tekenPatroon(x, wikkel99, true)).toContain("clipPath");
  });
});
