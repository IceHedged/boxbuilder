// Plan 0.7.3, B4: het stappenraster (SR1–SR8), BT-6, BT-7, BT-8 (raster), BT-9. Geen DOM.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";
import { BINNEN, binnenIndeling, controleBinnen, maakBinnenSvg, type BinnenGat, type BinnenVakInhoud } from "../../../src/gedeeld/wikkel/binnen";
import { breedteMm } from "../../../src/gedeeld/wikkel/tekst";
import { expand, holesOf, leesPatroon, type Patroon } from "../../../src/stab/kern/patroon";
import { korteVorm, write } from "../../../src/stab/kern/reeks";

const f = wikkel99;
const MM_PER_PT = 25.4 / 72;
const bijna = (a: number, b: number, tol = 0.001) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
const laad = (n: string) => {
  const r = leesPatroon(readFileSync(`tests/gedeeld/wikkel/data/${n}.json`, "utf8"));
  if (!r.ok) throw new Error("ongeldig");
  return expand(r.patroon as Patroon, 99);
};
const gatenVan = (n: string): BinnenGat[] => [...holesOf(laad(n))].map(([nummer, [x, d]]) => ({ nummer, x, d }));
const vakVan = (n: string): BinnenVakInhoud => ({ stappen: korteVorm(write(laad(n)), "nl"), gaten: gatenVan(n), rug: laad(n).spine });
/** Een testpatroon met `aantal` stappen, mét een schema (de gaten van kikko-99). */
const veel = (aantal: number, tekst = (i: number) => `${i % 2 ? "uit" : "in"} ${(i % 12) + 1}`): BinnenVakInhoud => ({
  stappen: Array.from({ length: aantal }, (_, i) => tekst(i)),
  gaten: gatenVan("kikko-99"),
  rug: 99,
});
const indeling = (v: BinnenVakInhoud, rechts = true) => binnenIndeling(f, rechts, "Naaivolgorde", v);

describe("BT-6, SR1–SR5: kikko-99", () => {
  const b = indeling(vakVan("kikko-99"));
  const r = b.raster;
  const stappen = vakVan("kikko-99").stappen;
  it("op 6,5 pt: 2 kolommen in paneel 1; de eerste rij is 'in 1 (rug, kop)', 'uit 5 (rug)'", () => {
    expect(b.pt).toBe(6.5);
    expect(r.kolommen).toBe(2);
    const p0 = r.vakken.filter((v) => v.paneel === 0);
    expect(p0[0]!.tekst).toBe("in 1 (rug, kop)");
    expect(p0[1]!.tekst).toBe("uit 5 (rug)");
    expect(p0[0]!.rij).toBe(0);
    expect(p0[1]!.rij).toBe(0);
    expect(p0[1]!.kolom).toBe(1);
  });
  it("alle 22 stappen staan in een eigen vak, in volgorde (SR4: per rij van links naar rechts)", () => {
    expect(r.vakken.map((v) => v.tekst)).toEqual(stappen);
    r.vakken.forEach((v, n) => {
      expect(v.kolom).toBe(n % r.kolommen);
      expect(v.rij).toBe(Math.floor(n / r.kolommen));
    });
  });
  it("geen stapnummers in de tekst (BK2)", () => {
    for (const v of r.vakken) expect(v.tekst).not.toMatch(/^\d/);
  });
  it("SR1: paneel 1 van y_rug + 4 tot 96; x van 3 tot 48", () => {
    const eerste = r.vakken[0]!;
    bijna(eerste.y, b.schema!.rugLijn.y + 4);
    bijna(eerste.x, 3);
    for (const v of r.vakken) {
      expect(v.y + v.hoogte).toBeLessThanOrEqual(96 + 1e-9);
      expect(v.x + v.breedte).toBeLessThanOrEqual(48 + 1e-9);
    }
  });
  it("SR2: vakbreedte = de breedste stap + 2 × 0,7; de kolommen verdelen het vlak (45 mm) gelijk", () => {
    const breedste = Math.max(...stappen.map((s) => breedteMm(s, "regulier", b.pt)));
    expect(r.kolommen).toBe(Math.max(1, Math.floor(45 / (breedste + 1.4))));
    for (const v of r.vakken) bijna(v.breedte, 45 / r.kolommen);
    expect(45 / r.kolommen).toBeGreaterThanOrEqual(breedste + 1.4 - 1e-9);
  });
  it("SR3: rijhoogte 1,45 × de lettergrootte; de tekst staat 0,7 mm van de linkerkant van het vak", () => {
    bijna(r.rijHoogte, 1.45 * b.pt * MM_PER_PT, 1e-9);
    for (const v of r.vakken) bijna(v.hoogte, r.rijHoogte, 1e-9);
    b.regels.forEach((rg, n) => bijna(rg.x, r.vakken[n]!.x + 0.7, 1e-9));
  });
  it("SR5: dikte 0,06, grijs #8a8a8a; geen lijnen rond de buitenkant", () => {
    expect(BINNEN.rasterDikte).toBe(0.06);
    expect(BINNEN.rasterKleur).toBe("#8a8a8a");
    const h = r.lijnen.filter((l) => l.richting === "h");
    const v = r.lijnen.filter((l) => l.richting === "v");
    expect(h.length + v.length).toBe(r.lijnen.length);
    // verticale lijnen: aantal = vakken − rijbegin
    expect(v).toHaveLength(r.vakken.filter((x) => x.kolom > 0).length);
    expect(v).toHaveLength(r.vakken.length - r.vakken.filter((x) => x.kolom === 0).length);
    for (const l of v) {
      expect(l.x1).toBeGreaterThan(3 + 1e-9);
      expect(l.x1).toBeLessThan(48 - 1e-9);
    }
    // 0,35 mm korter aan boven- en onderkant
    for (const l of v) {
      const vak = r.vakken.find((x) => Math.abs(x.x - l.x1) < 1e-9 && l.y1 >= x.y && l.y1 < x.y + x.hoogte)!;
      bijna(l.y1, vak.y + 0.35, 1e-9);
      bijna(l.y2, vak.y + vak.hoogte - 0.35, 1e-9);
    }
    // horizontale lijnen: boven elke rij behalve de eerste van een vlak, over de volle breedte
    const rijen = new Set(r.vakken.map((x) => `${x.paneel}:${x.rij}`));
    const vlakken = new Set(r.vakken.map((x) => x.paneel));
    expect(h).toHaveLength(rijen.size - vlakken.size);
    for (const l of h) {
      bijna(l.x1, 3);
      bijna(l.x2, 48);
      expect(l.y1).toBe(l.y2);
    }
  });
  it("SVG: de lijnen zijn 0,06 mm en #8a8a8a; geen stapnummers", () => {
    const svg = maakBinnenSvg(f, { voorkantRechts: true, titel: "Naaivolgorde", kop: "kop", staart: "staart", vakken: Array(6).fill(vakVan("kikko-99")) });
    const lijnen = [...svg.matchAll(/<line data-raster=""[^>]*>/g)];
    expect(lijnen).toHaveLength(6 * r.lijnen.length);
    for (const l of lijnen) {
      expect(l[0]).toContain('stroke="#8a8a8a"');
      expect(l[0]).toContain('stroke-width="0.06"');
    }
  });
});

describe("SR1, SR4: twee vlakken", () => {
  it("paneel 1 is eerst vol (alle rijen), dan paneel 2 van y 3 tot 96, x van 57 tot 102 (voorkant rechts uit) of 3 tot 48 (aan)", () => {
    const b = indeling(veel(300));
    const r = b.raster;
    const p0 = r.vakken.filter((v) => v.paneel === 0);
    const p1 = r.vakken.filter((v) => v.paneel === 1);
    expect(p1.length).toBeGreaterThan(0);
    const rijen0 = new Set(p0.map((v) => v.rij)).size;
    expect(p0).toHaveLength(rijen0 * r.kolommen);
    bijna(p1[0]!.y, 3);
    // paneel 1 loopt in volgorde vóór paneel 2
    expect(r.vakken.map((v) => v.paneel)).toEqual([...r.vakken.map((v) => v.paneel)].sort());
    // voorkant rechts aan: paneel 1 links (x 3 tot 48), paneel 2 rechts (x 57 tot 102)
    for (const v of p0) expect(v.x + v.breedte).toBeLessThanOrEqual(48 + 1e-9);
    for (const v of p1) {
      expect(v.x).toBeGreaterThanOrEqual(57 - 1e-9);
      expect(v.x + v.breedte).toBeLessThanOrEqual(102 + 1e-9);
      expect(v.y + v.hoogte).toBeLessThanOrEqual(96 + 1e-9);
    }
    const l = indeling(veel(300), false);
    expect(l.raster.vakken.filter((v) => v.paneel === 0)[0]!.x).toBeGreaterThanOrEqual(57 - 1e-9);
    expect(l.raster.vakken.filter((v) => v.paneel === 1)[0]!.x).toBeLessThan(50.5);
  });
  it("beide panelen gebruiken dezelfde vakbreedte", () => {
    const r = indeling(veel(300)).raster;
    expect(new Set(r.vakken.map((v) => Math.round(v.breedte * 1e6))).size).toBe(1);
  });
  it("horizontale lijn boven elke rij behalve de eerste van een vlak: de eerste rij van paneel 2 heeft er geen", () => {
    const r = indeling(veel(300)).raster;
    const h = r.lijnen.filter((l) => l.richting === "h");
    const p1top = r.vakken.filter((v) => v.paneel === 1)[0]!.y;
    expect(h.some((l) => Math.abs(l.y1 - p1top) < 1e-9)).toBe(false);
  });
});

describe("SR6, SR7, SR8, BT-7: passend maken", () => {
  it("heel veel stappen → kleiner dan 6,5 pt, in stappen van 0,25, niet onder 5 pt; de vakbreedte en het aantal kolommen opnieuw per grootte", () => {
    const gevonden = [60, 100, 140, 180, 220, 260, 300, 340].map((n) => indeling(veel(n)));
    const klein = gevonden.find((b) => b.pt < 6.5 && b.past);
    expect(klein).toBeTruthy();
    expect(klein!.pt).toBeGreaterThanOrEqual(5);
    expect((6.5 - klein!.pt) / 0.25).toBeCloseTo(Math.round((6.5 - klein!.pt) / 0.25), 9);
    // kleinere letter → meer kolommen of gelijk
    const groot = gevonden[0]!;
    expect(klein!.raster.kolommen).toBeGreaterThanOrEqual(groot.raster.kolommen);
  });
  it("te veel stappen → past niet op 5 pt (melding WD7, geen PDF)", () => {
    const b = indeling(veel(3000));
    expect(b.past).toBe(false);
    expect(b.pt).toBe(5);
    const c = controleBinnen(f, true, "N", [vakVan("kikko-99"), veel(3000)]);
    expect(c.past).toBe(false);
    expect(c.slecht).toEqual([{ vak: 2, stappen: 3000 }]);
  });
  it("SR7: het schema telt mee in de beschikbare ruimte: met schema past minder dan zonder", () => {
    const zonder = { ...veel(0), gaten: [] as BinnenGat[] };
    const max = (v: Omit<BinnenVakInhoud, "stappen">) => {
      let n = 1;
      while (indeling({ ...v, stappen: Array.from({ length: n + 10 }, (_, i) => `in ${(i % 12) + 1}`) }).past) n += 10;
      return n;
    };
    expect(max({ gaten: gatenVan("kikko-99"), rug: 99 })).toBeLessThan(max(zonder));
  });
  it("SR8: een stap breder dan het vlak (één kolom) mag niet afbreken: past niet", () => {
    const lang = "in 1 (rug, kop, schuin, brug, staart, binnen, rug, kop, schuin, brug, staart, binnen)";
    expect(breedteMm(lang, "regulier", 5)).toBeGreaterThan(45);
    const b = indeling({ stappen: ["in 1", lang], gaten: gatenVan("kikko-99"), rug: 99 });
    expect(b.past).toBe(false);
    expect(b.raster.kolommen).toBe(1);
    expect(controleBinnen(f, true, "N", [{ stappen: [lang], gaten: [], rug: 99 }]).past).toBe(false);
  });
  it("een stap die net past in één kolom: past (vakbreedte = stap + 1,4 ≤ 45)", () => {
    const b = indeling({ stappen: ["in 1 (rug, kop, schuin, brug)", "uit 2"], gaten: [], rug: 99 });
    expect(b.past).toBe(true);
  });
});

describe("BT-8: gemengd vel, elk vak zijn eigen raster", () => {
  it("vier testpatronen → elk vak zijn eigen stappen als vakken en zijn eigen schema", () => {
    const namen = ["yotsume-99", "asanoha-99", "kikko-99", "koki-99", "kikko-99", "yotsume-99"];
    const vakken = namen.map(vakVan);
    const svg = maakBinnenSvg(f, { voorkantRechts: true, titel: "N", kop: "kop", staart: "staart", vakken });
    const delen = svg.split('data-binnen="" data-vak="').slice(1);
    expect(delen).toHaveLength(6);
    delen.forEach((d, n) => {
      const teksten = [...d.matchAll(/<text data-stap=""[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!.replaceAll("&amp;", "&"));
      expect(teksten).toEqual(vakken[n]!.stappen);
      expect([...d.matchAll(/data-kruis=""/g)]).toHaveLength(vakken[n]!.gaten.length);
    });
  });
});

describe("BT-9: alles binnen het tekstvak (WD6), met schema en raster", () => {
  it("elke stap, titel en lijn: niet op de rug, niet binnen 2,5 mm van een vouw of snijlijn, niet binnen 3 mm van de papierrand", () => {
    for (const rechts of [true, false])
      for (const v of [vakVan("kikko-99"), vakVan("asanoha-99"), veel(120), veel(300)]) {
        const b = indeling(v, rechts);
        for (const rg of b.regels) {
          expect(rg.x).toBeGreaterThanOrEqual(3 - 1e-9);
          expect(rg.top).toBeGreaterThanOrEqual(3 - 1e-9);
          expect(rg.top + rg.hoogte).toBeLessThanOrEqual(96 + 1e-9);
          expect(rg.x + rg.breedte).toBeLessThanOrEqual(102 + 1e-9);
          // niet op de rug of binnen 2,5 mm van een vouw
          for (const vouw of [50.5, 54.5]) expect(rg.x + rg.breedte <= vouw - 2.5 + 1e-9 || rg.x >= vouw + 2.5 - 1e-9).toBe(true);
        }
        for (const l of b.raster.lijnen) {
          for (const [x, y] of [[l.x1, l.y1], [l.x2, l.y2]] as const) {
            for (const vouw of [50.5, 54.5]) expect(x <= vouw - 2.5 + 1e-9 || x >= vouw + 2.5 - 1e-9).toBe(true);
            expect(y).toBeGreaterThanOrEqual(3 - 1e-9);
            expect(y).toBeLessThanOrEqual(96 + 1e-9);
          }
        }
        void rechts;
      }
  });
});
