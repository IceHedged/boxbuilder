// @vitest-environment jsdom
// Hotfix 0.9.1, stap C (SV11 a–e, i): de parser `kern/svgpad.ts` (SV1–SV5, SV10), het lezen van het XML in de
// bediening (`ui/svg-lezen.ts`, DOMParser; SV2, SV3), de velden (SV8), de controle "te smal" (SV7) en de vlakken per
// beeld met een vorm van 120 punten (TV1). De bestanden in tests/fixtures/svg/ zijn zelf gemaakt (SV11 a).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { inzetKaders, smallePlaatsen, type Punt, type Uitsnede } from "../src/boxbuilder/kern/bouwstenen/inzet";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { svgUitsnede } from "../src/boxbuilder/kern/modulair/uitsnede-bewerking";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { beginMaat, kruising, leesSvgPad, mmPerEenheid, oppervlakte, svgVeelhoek, SVG, vereenvoudig, type SvgInvoer, type SvgVorm } from "../src/boxbuilder/kern/svgpad";
import { leesSvgTekst } from "../src/boxbuilder/ui/svg-lezen";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { veelhoekenVan } from "../src/boxbuilder/kern/instructie/raster";
import { celMaat } from "../src/boxbuilder/kern/modulair/plaats";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";

const fixture = (n: string) => readFileSync(`tests/fixtures/svg/${n}.svg`, "utf8");
/** Lees een fixture zoals de bediening (XML) en de kern het doen. */
function lees(n: string) {
  const x = leesSvgTekst(fixture(n));
  if (!x.ok) return { lezing: x, vorm: undefined };
  return { lezing: x, vorm: leesSvgPad(x.invoer) };
}
const vormVan = (i: SvgInvoer | string): SvgVorm => {
  const r = leesSvgPad(typeof i === "string" ? { d: i } : i);
  if (!r.ok) throw new Error(`geweigerd: ${r.weigering.reden}`);
  return r.waarde;
};
const veelhoek = (v: SvgVorm, breedte: number) => {
  const r = svgVeelhoek(v, breedte);
  if (!r.ok) throw new Error(`geweigerd: ${r.weigering.reden}`);
  return r.waarde;
};
/** De punten van een vorm in de eenheden van `d` (de eindpunten van de segmenten; SV1). */
const eindpunten = (v: SvgVorm) => v.segmenten.map((s) => s.b);
const omvat = (p: Punt[]) => {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  return { l: Math.max(...xs) - Math.min(...xs), b: Math.max(...ys) - Math.min(...ys) };
};

// De Lege basisdoos met inzet (29.8): het plateau tussen de rillijnen 198 × 128
const VLAK = { lengte: 198, breedte: 128 };
const met = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const n = pasToe(o, g, pad);
  if ("reden" in n) throw new Error(`geweigerd: ${n.reden}`);
  return n;
};
const leegMetInzet = () => met(voorbeeld("leeg"), { soort: "inzet" }, "0.0.0");

describe("SV1, SV11 a: elk commando, absoluut en relatief (tests/fixtures/svg/)", () => {
  // naam van de twee bestanden; de verwachte omvattende maat (in mm: viewBox = mm) en het oppervlak (mm²)
  const PAREN: [string, string, number, number, number][] = [
    ["M-abs", "m-rel", 40, 30, 600],
    ["L-abs", "l-rel", 40, 30, 600],
    ["H-abs", "h-rel", 40, 30, 1200],
    ["V-abs", "v-rel", 40, 30, 1200],
    // C: y(t) = −60 t (1 − t): ten hoogste 15; oppervlak ∫ y dx = 18 · 20 · 40 · ∫ t²(1 − t)² dt = 0,6 · 40 · 20
    ["C-abs", "c-rel", 40, 15, 0.6 * 40 * 20],
    ["S-abs", "s-rel", 40, 45, NaN],
    // Q: een parabool: 2/3 van de omvattende rechthoek (40 × 20)
    ["Q-abs", "q-rel", 40, 20, (2 / 3) * 40 * 20],
    ["T-abs", "t-rel", 40, 30, 40 * 20],
    // A: een halve cirkel met straal 20
    ["A-abs", "a-rel", 40, 20, (Math.PI * 20 * 20) / 2],
    ["Z-abs", "z-rel", 40, 30, 600],
  ];
  it.each(PAREN)("%s en %s: dezelfde vorm, de omvattende maat en het oppervlak", (abs, rel, l, b, opp) => {
    const a = lees(abs);
    const r = lees(rel);
    expect(a.lezing.ok && r.lezing.ok).toBe(true);
    expect(a.vorm?.ok && r.vorm?.ok).toBe(true);
    if (!a.vorm?.ok || !r.vorm?.ok) return;
    // absoluut en relatief geven dezelfde segmenten
    expect(eindpunten(r.vorm.waarde)).toEqual(eindpunten(a.vorm.waarde).map(([x, y]) => [expect.closeTo(x, 9), expect.closeTo(y, 9)]));
    expect(a.vorm.waarde.mmPerEenheid).toBe(1);
    const v = veelhoek(a.vorm.waarde, a.vorm.waarde.breedte);
    expect(v.l).toBeCloseTo(l, 6);
    expect(v.b).toBeCloseTo(b, 1);
    expect(v.punten.length).toBeLessThanOrEqual(SVG.maxPunten);
    // tegen de klok in (y naar boven, V291)
    expect(oppervlakte(v.punten)).toBeGreaterThan(0);
    if (!Number.isNaN(opp)) expect(Math.abs(oppervlakte(v.punten) - opp)).toBeLessThan(0.02 * opp + 1);
  });
  it("SV1: de plaktekst `M0 0 H80 V40 H0 Z` geeft 4 segmenten en de punten van 29.9; `m0 0 h80 v40 h-80 z` dezelfde", () => {
    const a = vormVan("M0 0 H80 V40 H0 Z");
    const b = vormVan("m0 0 h80 v40 h-80 z");
    expect(a.segmenten).toHaveLength(4);
    expect(eindpunten(a)).toEqual([[80, 0], [80, 40], [0, 40], [0, 0]]);
    expect(eindpunten(b)).toEqual(eindpunten(a));
  });
  it("SV1: getallen zonder scheiding, exponenten en vlaggen aan elkaar (zoals SVG)", () => {
    const a = vormVan("M0,0L10-0L10,1e1L.5.5z");
    expect(eindpunten(a).map(([x, y]) => [x + 0, y + 0])).toEqual([[10, 0], [10, 10], [0.5, 0.5], [0, 0]]);
    const b = vormVan("M0 0a10 10 0 0110 0z");
    expect(b.segmenten[0]!.soort).toBe("boog");
  });
  it("SV1: een kapotte d: leesfout met de plaats", () => {
    const r = leesSvgPad({ d: "M0 0 L10 x Z" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.weigering).toMatchObject({ reden: "leesfout" });
  });
});

describe("SV11 b: een boog A met elke combinatie van large-arc en sweep", () => {
  // van (0, 0) naar (10, 0) met straal 10: de kleine boog 60°, de grote 300°
  it.each([
    [0, 0, 60, -1],
    [0, 1, 60, 1],
    [1, 0, 300, -1],
    [1, 1, 300, 1],
  ])("large-arc %i, sweep %i: %i°, de richting volgt sweep", (groot, zin, graden, teken) => {
    const v = vormVan(`M0 0 A10 10 0 ${groot} ${zin} 10 0 Z`);
    const s = v.segmenten[0]!;
    expect(s.soort).toBe("boog");
    if (s.soort !== "boog") return;
    const dt = s.t1 - s.t0;
    expect(Math.abs((dt * 180) / Math.PI)).toBeCloseTo(graden, 6);
    expect(Math.sign(dt)).toBe(teken);
    // het middelpunt ligt op 10 van beide eindpunten
    expect(Math.hypot(s.c[0], s.c[1])).toBeCloseTo(10, 9);
    expect(Math.hypot(s.c[0] - 10, s.c[1])).toBeCloseTo(10, 9);
    // de pijl van de kleine boog: 10 · (1 − cos 30°) = 1,34; de grote boog: 10 + 10 · cos 30°
    // (de veelhoek ligt binnen 0,2 + 0,2 van de boog: de top kan tussen twee punten vallen)
    const p = veelhoek(v, v.breedte);
    expect(Math.abs(omvat(p.punten).b - (groot ? 10 + 10 * Math.cos(Math.PI / 6) : 10 * (1 - Math.cos(Math.PI / 6))))).toBeLessThanOrEqual(0.4);
  });
  it("een te kleine straal wordt groter (SVG F.6.6): een halve cirkel", () => {
    const v = vormVan("M0 0 A1 1 0 0 1 40 0 Z");
    const s = v.segmenten[0]!;
    if (s.soort !== "boog") throw new Error("geen boog");
    expect(Math.abs(s.t1 - s.t0)).toBeCloseTo(Math.PI, 9);
  });
});

describe("SV2, SV4, SV5, SV11 c: de weigeringen", () => {
  it("een open pad: de reden en het nummer van het laatste segment (29.9: segment 2 eindigt op 10, 10)", () => {
    const r = lees("weiger-open").vorm;
    expect(r?.ok).toBe(false);
    if (r && !r.ok) expect(r.weigering).toEqual({ reden: "open", segmenten: [2], punt: [10, 10] });
  });
  it("gesloten binnen 0,01: `M0 0 L10 0 L10 10 L0.005 0.004` is goed", () => {
    expect(leesSvgPad({ d: "M0 0 L10 0 L10 10 L0.005 0.004" }).ok).toBe(true);
    expect(leesSvgPad({ d: "M0 0 L10 0 L10 10 L0.02 0" }).ok).toBe(false);
  });
  it("een pad dat zichzelf kruist (de strik): segment 1 en 3", () => {
    const r = lees("weiger-kruist").vorm;
    expect(r?.ok).toBe(false);
    if (r && !r.ok) expect(r.weigering).toEqual({ reden: "kruist", segmenten: [1, 3] });
  });
  it("twee deelpaden: 'meer dan één vorm'", () => {
    const r = lees("weiger-deelpaden").vorm;
    if (!r || r.ok) throw new Error("niet geweigerd");
    expect(r.weigering.reden).toBe("meerVormen");
    // ook een tekenend commando na Z zonder M is een tweede deelpad
    const z = leesSvgPad({ d: "M0 0 H10 V10 Z L20 20 H30 Z" });
    expect(!z.ok && z.weigering.reden).toBe("meerVormen");
  });
  it("twee paden in het bestand: 'meer dan één vorm' (de bediening telt)", () => {
    const r = lees("weiger-twee-paden").lezing;
    expect(r).toEqual({ ok: false, weigering: { reden: "meerVormen" } });
  });
  it("`<use>` en `clip-path`: weigering met reden", () => {
    expect(lees("weiger-use").lezing).toEqual({ ok: false, weigering: { reden: "useClip" } });
    expect(lees("weiger-clip").lezing).toEqual({ ok: false, weigering: { reden: "useClip" } });
  });
  it("te veel detail: de zaagtand van 200 tanden (400 punten, ook bij 0,5)", () => {
    const r = lees("weiger-detail").vorm;
    if (!r?.ok) throw new Error("niet gelezen");
    expect(r.waarde.breedte).toBeCloseTo(100, 9);
    const v = svgVeelhoek(r.waarde, 100);
    expect(v).toEqual({ ok: false, weigering: { reden: "teVeelDetail" } });
  });
  it("geen oppervlak en geen pad", () => {
    expect(leesSvgPad({ d: "M0 0 L10 0 L20 0 Z" })).toEqual({ ok: false, weigering: { reden: "geenOppervlak" } });
    expect(leesSvgPad({ d: "M0 0" })).toEqual({ ok: false, weigering: { reden: "geenPad" } });
    expect(leesSvgTekst('<svg xmlns="http://www.w3.org/2000/svg"><rect width="5" height="5"/></svg>')).toEqual({ ok: false, weigering: { reden: "geenPad" } });
  });
  it("SV2: andere elementen worden genegeerd en geteld (29.9: 2 elementen genegeerd)", () => {
    const r = lees("genegeerd");
    expect(r.lezing).toMatchObject({ ok: true, genegeerd: 2 });
    expect(r.vorm?.ok).toBe(true);
  });
  it("SV1: plakken: een heel bestand, één `<path>`-element of alleen `d` geven dezelfde vorm", () => {
    const d = "M10 10 H50 V40 H10 Z";
    const a = leesSvgTekst(fixture("H-abs"));
    const b = leesSvgTekst(`<path d="${d}"/>`);
    const c = leesSvgTekst(`  ${d}\n`);
    for (const x of [a, b, c]) {
      expect(x.ok).toBe(true);
      if (x.ok) expect(x.invoer.d).toBe(d);
    }
  });
});

describe("SV3, SV11 d: transformaties en eenheden", () => {
  it("de groepen en het pad, van binnen naar buiten: rotate, scale, translate", () => {
    const r = lees("transform");
    if (!r.lezing.ok || !r.vorm?.ok) throw new Error("niet gelezen");
    expect(r.lezing.invoer.transformaties).toEqual(["rotate(90)", "scale(2)", "translate(20 10)"]);
    const v = r.vorm.waarde;
    expect(eindpunten(v).map(([x, y]) => [Math.round(x * 1e9) / 1e9, Math.round(y * 1e9) / 1e9])).toEqual([[20, 30], [60, 30], [60, 10], [20, 10]]);
    // viewBox 160 breed voor 80 mm: 0,5 mm per eenheid; 40 × 20 eenheden = 20 × 10 mm
    expect(v.mmPerEenheid).toBe(0.5);
    expect(beginMaat(v, VLAK)).toEqual({ l: 20, b: 10 });
  });
  it("29.9 SV3: translate(10 0) scale(2) op M0 0 H10 V5 H0 Z", () => {
    const v = vormVan({ d: "M0 0 H10 V5 H0 Z", transformaties: ["translate(10 0) scale(2)"] });
    expect(eindpunten(v)).toEqual([[30, 0], [30, 10], [10, 10], [10, 0]]);
  });
  it("matrix, skewX en skewY", () => {
    const m = vormVan({ d: "M0 0 H10 V10 H0 Z", transformaties: ["matrix(1 0 0 1 5 7)"] });
    expect(eindpunten(m)[0]).toEqual([15, 7]);
    const x = vormVan({ d: "M0 0 H10 V10 H0 Z", transformaties: ["skewX(45)"] });
    expect(eindpunten(x)[1]![0]).toBeCloseTo(20, 9);
    const y = vormVan({ d: "M0 0 H10 V10 H0 Z", transformaties: ["skewY(45)"] });
    expect(eindpunten(y)[0]![1]).toBeCloseTo(10, 9);
    const r = vormVan({ d: "M0 0 H10 V10 H0 Z", transformaties: ["rotate(90 5 5)"] });
    expect(eindpunten(r)[0]!.map((q) => Math.round(q * 1e9) / 1e9)).toEqual([10, 10]);
  });
  it("de eenheden (29.9 SV3)", () => {
    expect(mmPerEenheid("80mm", "40mm", "0 0 160 80")).toBe(0.5);
    expect(mmPerEenheid("8cm", undefined, "0 0 80 40")).toBe(1);
    expect(mmPerEenheid("2in", undefined, "0 0 2 1")).toBeCloseTo(25.4, 12);
    expect(mmPerEenheid("72pt", undefined, "0 0 1 1")).toBeCloseTo(25.4, 12);
    expect(mmPerEenheid("6pc", undefined, "0 0 1 1")).toBeCloseTo(25.4, 12);
    expect(mmPerEenheid("96px", undefined, "0 0 1 1")).toBeCloseTo(25.4, 12);
    // "meet": bij een andere verhouding de kleinste
    expect(mmPerEenheid("100mm", "20mm", "0 0 100 100")).toBe(0.2);
    // zonder viewBox is één eenheid één px
    expect(mmPerEenheid("50mm", "20mm", null)).toBeCloseTo(25.4 / 96, 12);
    // zonder eenheid (of %): null
    expect(mmPerEenheid("80", "40", "0 0 160 80")).toBeNull();
    expect(mmPerEenheid("100%", "100%", "0 0 160 80")).toBeNull();
    expect(mmPerEenheid(null, null, null)).toBeNull();
  });
  it("V289: zonder eenheid 80 % van de kleinste zijde van het plateau voor de langste zijde: 102,4 × 51,2", () => {
    const v = vormVan({ d: "M0 0 H160 V80 H0 Z", width: "160", height: "80", viewBox: "0 0 160 80" });
    expect(v.mmPerEenheid).toBeNull();
    const m = beginMaat(v, VLAK);
    expect(m.l).toBeCloseTo(102.4, 9);
    expect(m.b).toBeCloseTo(51.2, 9);
    // een staande vorm: de hoogte is de langste zijde
    const s = beginMaat(vormVan("M0 0 H40 V80 H0 Z"), VLAK);
    expect(s.b).toBeCloseTo(102.4, 9);
  });
});

describe("SV5: de afwijking en Douglas–Peucker", () => {
  it("29.9: een cirkel van Ø 80 wordt 32 punten; de afwijking ten hoogste 0,2 mm", () => {
    const v = veelhoek(vormVan("M0 40 A40 40 0 0 1 80 40 A40 40 0 0 1 0 40 Z"), 80);
    expect(v.voor).toBe(32);
    expect(v.punten).toHaveLength(32);
    expect(v.tolerantie).toBe(0.2);
    for (const [x, y] of v.punten) expect(Math.hypot(x, y)).toBeCloseTo(40, 9);
    // het midden van elke rand ligt binnen 0,2 van de cirkel
    v.punten.forEach((p, i) => {
      const q = v.punten[(i + 1) % v.punten.length]!;
      expect(40 - Math.hypot((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)).toBeLessThanOrEqual(0.2);
    });
  });
  it("een curve: elk punt van de curve ligt binnen 0,2 mm van de veelhoek", () => {
    const v = veelhoek(vormVan("M0 0 C0 -40 100 -40 100 0 C100 40 0 40 0 0 Z"), 100);
    // de curve zelf, fijn bemonsterd, in mm (y gespiegeld, rond het midden)
    const bez = (a: number, b: number, c: number, d: number, t: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
    const lijn = (p: Punt, a: Punt, b: Punt) => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
    };
    let max = 0;
    for (let i = 0; i <= 200; i++) {
      const t = i / 200;
      const p: Punt = [bez(0, 0, 100, 100, t) - 50, -bez(0, -40, -40, 0, t)];
      max = Math.max(max, Math.min(...v.punten.map((a, k) => lijn(p, a, v.punten[(k + 1) % v.punten.length]!))));
    }
    // 0,2 voor het vlakken + 0,2 voor Douglas–Peucker
    expect(max).toBeLessThanOrEqual(0.4 + 1e-9);
  });
  it("Douglas–Peucker houdt een vierkant en laat een punt op een rechte lijn weg", () => {
    expect(vereenvoudig([[0, 0], [5, 0.1], [10, 0], [10, 10], [0, 10]], 0.2)).toEqual([[0, 0], [10, 0], [10, 10], [0, 10]]);
  });
  it("meer dan 120 punten bij 0,2: de tolerantie gaat in stappen van 0,1 omhoog", () => {
    // een golf van 60 bulten van 0,3 diep op 300 mm: bij 0,2 te veel, bij 0,3 of meer vallen de bulten weg
    const d = "M0 0 " + Array.from({ length: 60 }, (_, i) => `Q${i * 5 + 2.5} -0.6 ${(i + 1) * 5} 0`).join(" ") + " L300 20 L0 20 Z";
    const v = veelhoek(vormVan(d), 300);
    expect(v.tolerantie).toBeGreaterThan(0.2);
    expect(v.tolerantie).toBeLessThanOrEqual(0.5);
    expect(v.punten.length).toBeLessThanOrEqual(120);
  });
  it("kruising: een veelhoek zonder en met kruising", () => {
    expect(kruising([[0, 0], [10, 0], [10, 10], [0, 10]])).toBeNull();
    expect(kruising([[0, 0], [10, 10], [10, 0], [0, 10]])).toEqual([0, 2]);
  });
});

describe("SV11 e: snelheid (RS3)", () => {
  it("een pad van 2000 segmenten in minder dan 50 ms (lezen, controleren en omzetten)", () => {
    // een ster van 1000 punten met curven en lijnen om en om: 2000 segmenten
    const n = 1000;
    const p = (i: number, r: number): string => `${(100 + r * Math.cos((2 * Math.PI * i) / n)).toFixed(3)} ${(100 + r * Math.sin((2 * Math.PI * i) / n)).toFixed(3)}`;
    let d = `M${p(0, 90)}`;
    for (let i = 0; i < n; i++) d += ` C${p(i + 0.2, 95)} ${p(i + 0.3, 95)} ${p(i + 0.5, 92)} L${p(i + 1, 90)}`;
    d += " Z";
    const invoer = { d, width: "200mm", height: "200mm", viewBox: "0 0 200 200" };
    // één keer opwarmen, dan de snelste van drie
    leesSvgPad(invoer);
    const tijden: number[] = [];
    for (let k = 0; k < 3; k++) {
      const t0 = performance.now();
      const r = leesSvgPad(invoer);
      if (!r.ok) throw new Error(r.weigering.reden);
      expect(r.waarde.segmenten).toHaveLength(2000);
      svgVeelhoek(r.waarde, 180);
      tijden.push(performance.now() - t0);
    }
    expect(Math.min(...tijden)).toBeLessThan(50);
  });
});

describe("SV6, SV8: plaatsen en de velden", () => {
  it("29.9 SV6: een vorm van 80 × 40 op 60 breed: 60 × 30, in het midden (99, 64), van 69 tot 129 en van 49 tot 79", () => {
    const vorm = vormVan({ d: "M0 0 H80 V40 H0 Z", width: "80mm", height: "40mm", viewBox: "0 0 80 40" });
    expect(beginMaat(vorm, VLAK)).toEqual({ l: 80, b: 40 });
    const v = veelhoek(vorm, 60);
    expect(v.b).toBeCloseTo(30, 9);
    const u = svgUitsnede(v, VLAK, "Eigen vorm");
    expect(u).toMatchObject({ vorm: "veelhoek", x: 99, y: 64, l: 60, b: 30, soort: "open", naam: "Eigen vorm", bron: "svg" });
    const xs = u.punten!.map((q) => q[0] + u.x);
    const ys = u.punten!.map((q) => q[1] + u.y);
    expect([Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]).toEqual([69, 129, 49, 79]);
  });
  it("SV8: naam en bron in het bestand; een bestand zonder die velden opent zoals vroeger (G21)", () => {
    const o = leegMetInzet();
    const u = svgUitsnede(veelhoek(vormVan("M0 0 H80 V40 H0 Z"), 60), VLAK, "Sleutel");
    const n = met(o, { soort: "uitsnedes", uitsnedes: [u] }, "0.0.0");
    const terug = leesOntwerp(schrijfOntwerp(n));
    if (!terug.ok) throw new Error("niet gelezen");
    const t = celMaat(terug.ontwerp, "0.0.0")?.inzet?.bron.uitsnedes[0];
    expect(t).toMatchObject({ naam: "Sleutel", bron: "svg", vorm: "veelhoek" });
    // een onbekende bron wordt geweigerd door het schema
    const fout = schrijfOntwerp(n).replace('"bron": "svg"', '"bron": "dxf"').replace('"bron":"svg"', '"bron":"dxf"');
    expect(leesOntwerp(fout).ok).toBe(false);
  });
  it("SV8: de naam is ten hoogste 80 tekens", () => {
    const u = svgUitsnede({ punten: [[-5, -5], [5, -5], [5, 5], [-5, 5]] }, VLAK, "x".repeat(100));
    expect(u.naam).toHaveLength(80);
    expect(svgUitsnede({ punten: [[-5, -5], [5, -5], [5, 5], [-5, 5]] }, VLAK, "  ").naam).toBeUndefined();
  });
});

describe("SV7: te smal om te snijden", () => {
  // 29.9: een T-vorm met een poot van w breed en 20 lang
  const T = (w: number): Punt[] => [
    [-20, 10],
    [-20, 0],
    [-w / 2, 0],
    [-w / 2, -20],
    [w / 2, -20],
    [w / 2, 0],
    [20, 0],
    [20, 10],
  ].map(([x, y]) => [x! + 99, y! + 64] as Punt).reverse();
  it("een poot van 2 breed: één plaats, op de poot; 3 breed: geen", () => {
    const s = smallePlaatsen(T(2));
    expect(s).toHaveLength(1);
    expect(s[0]!.breedte).toBeCloseTo(2, 9);
    expect(s[0]!.plaats[0]).toBeCloseTo(99, 9);
    expect(s[0]!.plaats[1]).toBeLessThan(64);
    expect(smallePlaatsen(T(3))).toHaveLength(0);
  });
  it("een scherpe punt van twee rechte randen is niet smal (V290); een kleine cirkel wel", () => {
    expect(smallePlaatsen([[0, 0], [40, 1], [0, 2]].reverse() as Punt[])).toHaveLength(0);
    const cirkel = Array.from({ length: 32 }, (_, i) => [1.4 * Math.cos((2 * Math.PI * i) / 32), 1.4 * Math.sin((2 * Math.PI * i) / 32)] as Punt);
    expect(smallePlaatsen(cirkel).length).toBeGreaterThan(0);
  });
  it("inzetKaders: de melding inzetSmal met de plaats; een rechthoek van 2 breed krijgt haar niet (alleen een veelhoek)", () => {
    const cel = { lengte: 199.6, breedte: 129.6, hoogte: 69.8 };
    const veel: Uitsnede = { vorm: "veelhoek", x: 99, y: 64, l: 40, b: 30, soort: "open", punten: T(2).map(([x, y]) => [x - 99, y - 64 + 5] as [number, number]) };
    const f = inzetKaders(cel, {}, [veel]).find((x) => x.code === "inzetSmal");
    expect(f?.waarden).toMatchObject({ uitsnede: 1, x: 99, min: 3 });
    const recht: Uitsnede = { vorm: "rechthoek", x: 99, y: 64, l: 40, b: 2, soort: "open" };
    expect(inzetKaders(cel, {}, [recht]).some((x) => x.code === "inzetSmal")).toBe(false);
  });
  it("het gereedschap weigert een smalle vorm (een kader, MR22)", () => {
    const o = leegMetInzet();
    const smal: Uitsnede = { vorm: "veelhoek", x: 99, y: 64, l: 40, b: 30, soort: "open", punten: T(2).map(([x, y]) => [x - 99, y - 64 + 5] as [number, number]) };
    const r = pasToe(o, { soort: "uitsnedes", uitsnedes: [smal] }, "0.0.0");
    expect("reden" in r && r.reden).toBe("weiger.inzetSmal.reden");
  });
});

describe("SV11 i: een vorm van 120 punten: minder dan 3000 vlakken per beeld (TV1)", () => {
  it("de Lege basisdoos met een inzet met een ster van 120 punten", () => {
    const n = 120;
    const punten = Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      const r = i % 2 ? 38 : 44;
      return [Math.round(r * Math.cos(a) * 100) / 100, Math.round(r * Math.sin(a) * 100) / 100] as [number, number];
    });
    const u = svgUitsnede({ punten }, VLAK, "Ster");
    expect(u.punten).toHaveLength(120);
    const o = met(leegMetInzet(), { soort: "uitsnedes", uitsnedes: [u] }, "0.0.0");
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    let max = 0;
    for (const s of m.stappen) for (const b of s.beelden) max = Math.max(max, veelhoekenVan(b).length);
    expect(max).toBeGreaterThan(0);
    expect(max).toBeLessThan(3000);
  });
});
