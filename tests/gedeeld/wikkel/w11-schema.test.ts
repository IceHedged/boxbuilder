// Plan 0.7.3, B3: het gatenschema bovenaan de binnenkant (GS1–GS10), BT-3, BT-4, BT-5, BT-8 (schema), BT-9. Geen DOM.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";
import { BINNEN, binnenIndeling, controleBinnen, maakBinnenSvg, type BinnenGat, type BinnenVakInhoud } from "../../../src/gedeeld/wikkel/binnen";
import { breedteMm } from "../../../src/gedeeld/wikkel/tekst";
import { expand, holesOf, leesPatroon, type Patroon } from "../../../src/stab/kern/patroon";
import { korteVorm, write } from "../../../src/stab/kern/reeks";

const f = wikkel99;
const bijna = (a: number, b: number, tol = 0.01) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
const laad = (n: string) => {
  const r = leesPatroon(readFileSync(`tests/gedeeld/wikkel/data/${n}.json`, "utf8"));
  if (!r.ok) throw new Error("ongeldig");
  return expand(r.patroon as Patroon, 99);
};
const gatenVan = (n: string): BinnenGat[] => [...holesOf(laad(n))].map(([nummer, [x, d]]) => ({ nummer, x, d }));
const vakVan = (n: string): BinnenVakInhoud => ({ stappen: korteVorm(write(laad(n)), "nl"), gaten: gatenVan(n), rug: laad(n).spine });
const schemaVan = (n: string, rechts = true) => binnenIndeling(f, rechts, "Naaivolgorde", vakVan(n)).schema!;
const MM_PER_PT = 25.4 / 72;

/** Een testpatroon: `aantal` gaten op 1 mm afstand langs de rug, op gelijke diepte. */
const dicht = (aantal: number): BinnenVakInhoud => ({
  stappen: ["in 1", "uit 2"],
  gaten: Array.from({ length: aantal }, (_, i) => ({ nummer: i + 1, x: 20 + i, d: 5 })),
  rug: 99,
});

describe("GS1–GS3, BT-3: plaats, rugkant en kruisjes", () => {
  const s = schemaVan("kikko-99");
  it("schaal S = 43,2 / rugmaat; de rugkantlijn is 43,2 mm lang (0,96 × 45)", () => {
    bijna(s.schaal, 43.2 / 99, 0.001);
    bijna(s.rugLijn.x2 - s.rugLijn.x1, 43.2, 1e-6);
    expect(s.rugLijn.dikte).toBe(0.3);
  });
  it("gecentreerd in het tekstvak (x 3 tot 48)", () => {
    bijna((s.rugLijn.x1 + s.rugLijn.x2) / 2, (3 + 48) / 2, 1e-6);
  });
  it("y_rug = 9,2 + grootste diepte × S + 2,2", () => {
    bijna(s.rugLijn.y, 9.2 + 10.7 * s.schaal + 2.2, 1e-6);
  });
  it("12 kruisjes; gat 1 (x 10, d 10,7) op x0 + 10·S, y_rug − 10,7·S", () => {
    expect(s.kruisjes).toHaveLength(12);
    const g1 = s.kruisjes.find((k) => k.nummer === 1)!;
    bijna(g1.x, s.rugLijn.x1 + 10 * s.schaal);
    bijna(g1.y, s.rugLijn.y - 10.7 * s.schaal);
  });
  it("gat 5 (x 5, d 5,6) en gat 12 (x 94)", () => {
    const g5 = s.kruisjes.find((k) => k.nummer === 5)!;
    bijna(g5.x, s.rugLijn.x1 + 5 * s.schaal);
    bijna(g5.y, s.rugLijn.y - 5.6 * s.schaal);
    bijna(s.kruisjes.find((k) => k.nummer === 12)!.x, s.rugLijn.x1 + 94 * s.schaal);
  });
  it("een andere rugmaat: S volgt de rugmaat (rug 50 → S = 0,864)", () => {
    const b = binnenIndeling(f, true, "N", { stappen: ["in 1"], gaten: [{ nummer: 1, x: 10, d: 4 }], rug: 50 });
    bijna(b.schema!.schaal, 43.2 / 50, 1e-9);
  });
  it("ligt onder de titel (bovenkant van het schemavak y 9,2) en de stappen beginnen onder het schema", () => {
    const b = binnenIndeling(f, true, "Naaivolgorde", vakVan("kikko-99"));
    expect(b.schema!.kruisjes.every((k) => k.y >= 9.2)).toBe(true);
    for (const r of b.regels.filter((x) => x.paneel === 0)) expect(r.top).toBeGreaterThanOrEqual(b.schema!.rugLijn.y + 4 - 1e-9);
  });
  it("de rugkant van het schema ligt liggend: kop links (x loopt van kop naar staart)", () => {
    const k = s.kruisjes;
    expect(k.find((g) => g.nummer === 1)!.x).toBeLessThan(k.find((g) => g.nummer === 4)!.x);
  });
  it("voorkant rechts uit: het schema staat in het andere paneel (paneel 2 van de wikkel, x 57 tot 102)", () => {
    const l = schemaVan("kikko-99", false);
    bijna((l.rugLijn.x1 + l.rugLijn.x2) / 2, (57 + 102) / 2, 1e-6);
  });
});

describe("SVG van het schema: kruisjes, punt, geen gatcirkel, rugkant (GS2, GS3, GS8)", () => {
  const svg = maakBinnenSvg(f, { voorkantRechts: true, titel: "Naaivolgorde", kop: "kop", staart: "staart", vakken: Array(6).fill(vakVan("kikko-99")) });
  const eerste = svg.split('data-vak="0"')[1]!.split('data-vak="1"')[0]!;
  it("elk vak: 12 kruisjes met armen 1,1 en lijndikte 0,1; een punt met straal 0,28", () => {
    expect([...svg.matchAll(/data-kruis=""/g)]).toHaveLength(72);
    expect(eerste).toContain('stroke-width="0.1"');
    expect(eerste).toContain('r="0.28"');
    expect(eerste).not.toContain('r="0.8"'); // geen gatcirkel
  });
  it("rugkantlijn 0,3 mm, zwart #111", () => {
    expect(eerste).toMatch(/data-rugkant=""[^>]*stroke="#111"[^>]*stroke-width="0.3"|data-rugkant=""[^>]*stroke-width="0.3"[^>]*stroke="#111"/);
  });
  it("GS7: kop en staart uit i18n, 3,6 pt cursief, grijs #666", () => {
    expect(eerste).toContain(">kop<");
    expect(eerste).toContain(">staart<");
    expect(eerste).toContain('fill="#666"');
    bijna(Number(/data-kop=""[^>]*font-size="([\d.]+)"/.exec(eerste)![1]), 3.6 * MM_PER_PT, 0.001);
  });
  it("GS8: geen draadlijnen, geen omslagen, geen driehoekjes: alleen nummers, kop en staart als tekst", () => {
    expect(eerste).not.toContain("<polygon");
    expect(eerste).not.toContain("<circle fill=\"#fff\"");
    const teksten = [...eerste.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!);
    const nummers = teksten.filter((t) => /^\d+$/.test(t));
    expect(nummers.sort((a, b) => Number(a) - Number(b))).toEqual(Array.from({ length: 12 }, (_, i) => String(i + 1)));
  });
});

describe("GS4, GS5, BT-4: nummers", () => {
  for (const [n, aantal] of [["kikko-99", 12], ["asanoha-99", 7]] as const) {
    const s = schemaVan(n);
    it(`${n}: ${aantal} nummers op 4,5 pt, regulier`, () => {
      expect(s.nummers).toHaveLength(aantal);
      expect(s.pt).toBe(4.5);
      expect(s.overlap).toBe(false);
    });
    it(`${n}: geen nummer overlapt een ander nummer, een gatpunt (± 0,5) of de rugkantlijn (± 0,4)`, () => {
      s.nummers.forEach((a, i) => {
        for (const b of s.nummers.slice(i + 1)) expect(a.box.x0 < b.box.x1 && b.box.x0 < a.box.x1 && a.box.y0 < b.box.y1 && b.box.y0 < a.box.y1).toBe(false);
        for (const k of s.kruisjes) expect(k.x > a.box.x0 - 0.5 && k.x < a.box.x1 + 0.5 && k.y > a.box.y0 - 0.5 && k.y < a.box.y1 + 0.5).toBe(false);
        expect(a.box.y1 + 0.4 <= s.rugLijn.y || a.box.y0 - 0.4 >= s.rugLijn.y).toBe(true);
      });
    });
    it(`${n}: alle nummers binnen het schemavak (x van het tekstvak, y van 8 tot y_rug + 3)`, () => {
      for (const a of s.nummers) {
        expect(a.box.x0).toBeGreaterThanOrEqual(3 - 1e-9);
        expect(a.box.x1).toBeLessThanOrEqual(48 + 1e-9);
        expect(a.box.y0).toBeGreaterThanOrEqual(8 - 1e-9);
        expect(a.box.y1).toBeLessThanOrEqual(s.rugLijn.y + 3 + 1e-9);
      }
    });
  }
  it("de breedte van een nummer komt uit de maten van het lettertype", () => {
    const s = schemaVan("kikko-99");
    for (const a of s.nummers) bijna(a.box.x1 - a.box.x0, breedteMm(String(a.nummer), "regulier", s.pt), 1e-9);
  });
  it("GS5: de eerste plaats die past: rechtsboven, 0,9 mm schuin van het midden, als er niets in de weg zit", () => {
    const s = schemaVan("kikko-99");
    const k1 = s.kruisjes.find((k) => k.nummer === 1)!;
    const n1 = s.nummers.find((n) => n.nummer === 1)!;
    bijna(n1.box.x0, k1.x + 0.9, 1e-9);
    bijna(n1.box.y1, k1.y - 0.9, 1e-9);
  });
});

describe("GS6, BT-5: nummers kleiner, daarna de waarschuwing", () => {
  const b = binnenIndeling(f, true, "Naaivolgorde", dicht(30));
  it("30 gaten op 1 mm afstand: nummers kleiner tot 4 pt", () => {
    expect(b.schema!.pt).toBe(4);
    expect(b.schema!.nummers).toHaveLength(30);
  });
  it("past het op 4 pt niet: overlap = true (de waarschuwing), en de tekening blijft", () => {
    expect(b.schema!.overlap).toBe(true);
    expect(controleBinnen(f, true, "N", [dicht(30), vakVan("kikko-99")]).overlap).toEqual([1]);
    expect(controleBinnen(f, true, "N", [vakVan("kikko-99")]).overlap).toEqual([]);
  });
  it("de export gaat door: de binnenpagina wordt gemaakt en past", () => {
    expect(controleBinnen(f, true, "N", [dicht(30)]).past).toBe(true);
    const svg = maakBinnenSvg(f, { voorkantRechts: true, titel: "N", kop: "kop", staart: "staart", vakken: Array(6).fill(dicht(30)) });
    expect(svg).toContain("<svg");
    expect([...svg.matchAll(/data-kruis=""/g)]).toHaveLength(180);
  });
  it("een tussenstap bestaat: 10 gaten op 1,8 mm → alle nummers samen op 4,25 pt, zonder overlap", () => {
    const gaten = Array.from({ length: 10 }, (_, i) => ({ nummer: i + 1, x: 5 + i * 1.8, d: 5 }));
    const s = binnenIndeling(f, true, "N", { stappen: ["in 1"], gaten, rug: 99 }).schema!;
    expect(s.pt).toBe(4.25);
    expect(s.overlap).toBe(false);
    expect(BINNEN.nummerPt).toEqual([4.5, 4.25, 4]);
  });
});

describe("GS10, BT-8: gemengd vel, elk vak zijn eigen schema", () => {
  it("vier testpatronen → elk vak zijn eigen kruisjes en stappen", () => {
    const namen = ["yotsume-99", "asanoha-99", "kikko-99", "koki-99", "kikko-99", "yotsume-99"];
    const svg = maakBinnenSvg(f, { voorkantRechts: true, titel: "N", kop: "kop", staart: "staart", vakken: namen.map(vakVan) });
    const delen = svg.split('data-binnen="" data-vak="').slice(1);
    delen.forEach((d, n) => {
      expect([...d.matchAll(/data-kruis=""/g)]).toHaveLength(gatenVan(namen[n]!).length);
    });
    expect(new Set(delen.map((d) => [...d.matchAll(/data-kruis=""/g)].length)).size).toBeGreaterThan(2);
  });
});

describe("BT-9: alles binnen het tekstvak (WD6), ook met het schema", () => {
  it("titel, schema, nummers, kop, staart en stappen: niet op de rug, niet binnen 2,5 mm van een vouw of snijlijn, niet binnen 3 mm van de papierrand", () => {
    for (const rechts of [true, false])
      for (const n of ["kikko-99", "asanoha-99", "yotsume-99", "koki-99"]) {
        const b = binnenIndeling(f, rechts, "Naaivolgorde", vakVan(n));
        const s = b.schema!;
        const x0 = rechts ? 3 : 57;
        const x1 = rechts ? 48 : 102;
        for (const k of s.kruisjes) {
          expect(k.x - 1.1).toBeGreaterThanOrEqual(x0 - 1e-9);
          expect(k.x + 1.1).toBeLessThanOrEqual(x1 + 1e-9);
          expect(k.y - 1.1).toBeGreaterThanOrEqual(3 - 1e-9);
        }
        for (const a of s.nummers) {
          expect(a.box.x0).toBeGreaterThanOrEqual(x0 - 1e-9);
          expect(a.box.x1).toBeLessThanOrEqual(x1 + 1e-9);
        }
        expect(s.kop.x).toBeGreaterThanOrEqual(x0 - 1e-9);
        expect(s.staart.x).toBeLessThanOrEqual(x1 + 1e-9);
        expect(s.staart.x).toBe(s.rugLijn.x2);
        expect(s.kop.x).toBe(s.rugLijn.x1);
        expect(s.staart.y).toBeLessThanOrEqual(96 + 1e-9);
      }
  });
});
