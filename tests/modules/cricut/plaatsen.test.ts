// H25.15, stap 5: de delen van één materiaal over stukken en matten verdelen.
import { describe, expect, it } from "vitest";
import { opPlaats } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import { bijnaGedeeld, deelInOpMatten } from "../../../src/boxbuilder/kern/cricut/plaatsen";
import { BLOKHOEK, MAT, type BewerktDeel, type Indeling, type MatIndeling, type Plaats, type Profiel, type Punt, type Stuk } from "../../../src/boxbuilder/kern/cricut/soorten";

const maak = (code: string, contour: Punt[], looprichting: "x" | "y" | null = null): BewerktDeel => ({
  id: `id-${code}`, code, looprichting, contour,
  b: Math.max(...contour.map((p) => p.x)), h: Math.max(...contour.map((p) => p.y)),
  verschuiving: { x: 0, y: 0 }, rillen: [], sneden: [], zonderOvermaat: false, losStuk: false,
});
const deel = (code: string, b: number, h: number, looprichting: "x" | "y" | null = null): BewerktDeel =>
  maak(code, [{ x: 0, y: 0 }, { x: b, y: 0 }, { x: b, y: h }, { x: 0, y: h }], looprichting);
/** Een kruis van 3a × 3a met armen van a. */
const kruis = (code: string, a: number): BewerktDeel =>
  maak(code, [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]].map(([x, y]) => ({ x: x! * a, y: y! * a })));
const profiel = (stukken: Stuk[], extra: Partial<Profiel> = {}): Profiel => ({
  sleutel: "papier:proef", soort: "papier", stukken, mat: "auto", rand: 10, tussen: 0,
  gereedschap: { mes: "fijn", rilpen: true, pen: false }, ...extra,
});
const vel = (breedte: number, hoogte: number, extra: Partial<Stuk> = {}): Stuk => ({ breedte, hoogte, aantal: 1, ...extra });
const E = 1e-6;
const contour = (p: Plaats): Punt[] => p.deel.contour.map((q) => opPlaats(q, p, p.deel.h));
const codes = (m: MatIndeling): string[] => m.plaatsen.map((p) => p.deel.code).sort();
/** De as van de looprichting van een geplaatst deel op de mat. */
const asVan = (p: Plaats): "x" | "y" | null => (p.deel.looprichting === null ? null : p.gedraaid === (p.deel.looprichting === "x") ? "y" : "x");
/** De afstand tussen de omhullenden van twee plaatsen (negatief: overlap). */
const tussen = (a: Plaats, b: Plaats): number => Math.max(b.x - a.x - a.b, a.x - b.x - b.b, b.y - a.y - a.h, a.y - b.y - b.h);

/** De regels die voor elke indeling gelden: CR1, CR2, CR2a, CR3, CR5, CR8. */
function controleer(i: Indeling, p: Profiel, delen: readonly BewerktDeel[]): void {
  const gezien: BewerktDeel[] = [];
  for (const m of i.matten) {
    const d = m.rand - BLOKHOEK;
    expect(m.plaatsen.length).toBeGreaterThan(0);
    // CM2: het stuk past op de mat
    expect(m.stuk.breedte).toBeLessThanOrEqual(MAT[m.mat].raster.b + E);
    expect(m.stuk.hoogte).toBeLessThanOrEqual(MAT[m.mat].raster.h + E);
    // CR3: het blok is niet groter dan het snijvlak
    expect(m.blok.b).toBeLessThanOrEqual(MAT[m.mat].snijvlak.b + E);
    expect(m.blok.h).toBeLessThanOrEqual(MAT[m.mat].snijvlak.h + E);
    // CR5: het eerste deel ligt op (d, d); er ligt een deel tegen x = d en tegen y = d
    expect(m.plaatsen[0]!.x).toBeCloseTo(d, 6);
    expect(m.plaatsen[0]!.y).toBeCloseTo(d, 6);
    expect(Math.max(...m.plaatsen.map((q) => q.x + q.b))).toBeCloseTo(m.blok.b, 6);
    expect(Math.max(...m.plaatsen.map((q) => q.y + q.h))).toBeCloseTo(m.blok.h, 6);
    expect(m.smalleRand ? m.rand < p.rand : m.rand === p.rand).toBe(true);
    for (const [n, q] of m.plaatsen.entries()) {
      gezien.push(q.deel);
      expect([q.b, q.h]).toEqual(q.gedraaid ? [q.deel.h, q.deel.b] : [q.deel.b, q.deel.h]);
      // CR1: elke snijlijn ligt ten minste rand binnen het stuk (het blok begint 6,35 uit de hoek, CR4)
      for (const c of contour(q)) {
        expect(c.x + BLOKHOEK).toBeGreaterThanOrEqual(m.rand - E);
        expect(c.y + BLOKHOEK).toBeGreaterThanOrEqual(m.rand - E);
        expect(c.x + BLOKHOEK).toBeLessThanOrEqual(m.stuk.breedte - m.rand + E);
        expect(c.y + BLOKHOEK).toBeLessThanOrEqual(m.stuk.hoogte - m.rand + E);
      }
      // CR8: de looprichting van het deel is die van het stuk op de mat
      if (m.looprichting && asVan(q)) expect(asVan(q)).toBe(m.looprichting);
      for (const r of m.plaatsen.slice(n + 1)) {
        // CR2: geen overlap; tegen elkaar of ten minste `tussen` uit elkaar
        const t = tussen(q, r);
        expect(t).toBeGreaterThanOrEqual(-E);
        if (p.tussen > 0) expect(t).toBeGreaterThanOrEqual(p.tussen - E);
        // CR2a: geen bijna gedeelde lijn
        expect(bijnaGedeeld(q, r)).toBe(false);
      }
    }
    if (m.matstuk) {
      expect(m.bron).not.toBe("vel");
      expect([m.matstuk.breedte, m.matstuk.hoogte]).toEqual([m.stuk.breedte, m.stuk.hoogte]);
      expect(m.stuk.breedte).toBeCloseTo(m.blok.b - d + 2 * m.rand, 6);
      expect(m.stuk.hoogte).toBeCloseTo(m.blok.h - d + 2 * m.rand, 6);
    } else expect(m.bron).toBe("vel");
  }
  // elk deel staat op één mat, in "past niet" of in het tekort
  expect(new Set(gezien).size).toBe(gezien.length);
  expect(gezien.length + i.pastNiet.length + (i.tekort?.codes.length ?? 0)).toBe(delen.length);
}
const deelIn = (delen: BewerktDeel[], p: Profiel): Indeling => {
  const i = deelInOpMatten(delen, p);
  controleer(i, p, delen);
  return i;
};
/** Een vaste, gemengde reeks van n rechthoeken. */
const reeks = (n: number): BewerktDeel[] => Array.from({ length: n }, (_, k) => deel(`P${k + 1}`, 30 + ((k * 37) % 90), 25 + ((k * 53) % 70)));

describe("Cricut stap 5: bijnaGedeeld (CR2a)", () => {
  const op = (d: BewerktDeel, x: number, y: number, gedraaid = false): Plaats => ({ deel: d, x, y, b: gedraaid ? d.h : d.b, h: gedraaid ? d.b : d.h, gedraaid });
  it("CR2a: evenwijdige randen vallen samen of liggen ten minste 3 mm uit elkaar", () => {
    const a = deel("A", 100, 100);
    const b = deel("B", 50, 50);
    expect(bijnaGedeeld(op(a, 0, 0), op(b, 100, 0))).toBe(false);
    expect(bijnaGedeeld(op(a, 0, 0), op(b, 102, 0))).toBe(true);
    expect(bijnaGedeeld(op(a, 0, 0), op(b, 103, 0))).toBe(false);
    expect(bijnaGedeeld(op(a, 0, 0), op(b, 100.005, 0))).toBe(false);
    // de randen overlappen elkaar niet in de projectie: geen bijna gedeelde lijn
    expect(bijnaGedeeld(op(a, 0, 0), op(b, 102, 100))).toBe(false);
    // de onderrand van B (98) ligt 2 mm van de bovenrand van C (100)
    expect(bijnaGedeeld(op(deel("B2", 50, 98), 100, 0), op(deel("C", 200, 40), 0, 100))).toBe(true);
  });
  it("CR2a: de toets gebruikt de echte contour, ook gedraaid", () => {
    const k = kruis("K", 30);
    const r = deel("R", 40, 20);
    // tegen de arm: de rand valt samen; 2 mm van de arm: bijna gedeeld
    expect(bijnaGedeeld(op(k, 0, 0), op(r, 90, 30))).toBe(false);
    expect(bijnaGedeeld(op(k, 0, 0), op(r, 92, 30))).toBe(true);
    // naast de arm in de hoek van de omhullende: de armrand op x = 60 ligt 30 mm verder
    expect(bijnaGedeeld(op(k, 0, 0), op(r, 92, 0))).toBe(false);
    const lang = deel("L", 100, 20);
    expect(bijnaGedeeld(op(a100, 0, 0), op(lang, 102, 0, true))).toBe(true);
    expect(bijnaGedeeld(op(a100, 0, 0), op(lang, 100, 0, true))).toBe(false);
  });
  const a100 = deel("A", 100, 100);
});

describe("Cricut stap 5: deelInOpMatten", () => {
  it("CR5, CM3: één deel op een vel van 210 × 297 ligt op (rand − 6,35, rand − 6,35) op de kleine mat", () => {
    const i = deelIn([deel("P1", 100, 60)], profiel([vel(210, 297)]));
    expect(i.matten).toHaveLength(1);
    expect(i.matten[0]).toMatchObject({ mat: "klein", bron: "vel", stuk: { breedte: 210, hoogte: 297 }, rand: 10, smalleRand: false });
    expect(i.matten[0]!.plaatsen[0]!.x).toBeCloseTo(3.65, 9);
    expect(i.matten[0]!.plaatsen[0]!.y).toBeCloseTo(3.65, 9);
    expect(i.matten[0]!.blok.b).toBeCloseTo(3.65 + i.matten[0]!.plaatsen[0]!.b, 6);
    expect(i.pastNiet).toEqual([]);
    expect(i.tekort).toBeNull();
    expect(deelIn([deel("P1", 100, 60)], profiel([vel(304.8, 609.6)])).matten[0]).toMatchObject({ mat: "groot", bron: "vel" });
  });

  it("CM5: het kleinste stuk waarin de delen met rand passen gaat eerst", () => {
    const i = deelIn([deel("P1", 100, 100)], profiel([vel(290, 410), vel(260, 120), vel(120, 140)]));
    expect(i.matten).toHaveLength(1);
    expect(i.matten[0]).toMatchObject({ bron: "vel", stuk: { breedte: 120, hoogte: 140 }, mat: "klein" });
  });

  it("CM5: delen met gelijke maten liggen in één rij of kolom", () => {
    const i = deelIn(["P1", "P2", "P3", "P4"].map((c) => deel(c, 60, 40)), profiel([vel(290, 410)]));
    expect(i.matten).toHaveLength(1);
    const pl = i.matten[0]!.plaatsen;
    expect(pl).toHaveLength(4);
    expect(new Set(pl.map((q) => q.x.toFixed(3))).size === 1 || new Set(pl.map((q) => q.y.toFixed(3))).size === 1).toBe(true);
    expect(new Set(pl.map((q) => q.gedraaid)).size).toBe(1);
    // tegen elkaar: elk deel raakt zijn buur (CR2)
    for (const q of pl) expect(pl.some((r) => r !== q && Math.abs(tussen(q, r)) < E)).toBe(true);
  });

  it("CM5: twee keer dezelfde uitkomst, ook bij een andere volgorde van de invoer", () => {
    const delen = [...reeks(24), kruis("K1", 30), kruis("K2", 30)];
    const p = profiel([vel(210, 297, { aantal: 3 }), vel(500, 700, { looprichting: "hoogte" })]);
    const plat = (i: Indeling) => JSON.stringify(i.matten.map((m) => ({ ...m, plaatsen: m.plaatsen.map((q) => [q.deel.id, q.x, q.y, q.gedraaid]) })));
    const a = deelIn(delen, p);
    expect(plat(deelInOpMatten(delen, p))).toBe(plat(a));
    expect(plat(deelInOpMatten([...delen].reverse(), p))).toBe(plat(a));
    expect(plat(deelInOpMatten([...delen.slice(7), ...delen.slice(0, 7)], p))).toBe(plat(a));
    expect(a.tekort).toBeNull();
  });

  it("CM5: zestig delen binnen 200 ms, zonder tekort op een rol", () => {
    const delen = reeks(60);
    const p = profiel([vel(210, 297, { aantal: 2 }), vel(304.8, 609.6, { rol: true, aantal: Infinity })]);
    const t0 = performance.now();
    const i = deelInOpMatten(delen, p);
    const duur = performance.now() - t0;
    controleer(i, p, delen);
    expect(i.tekort).toBeNull();
    expect(duur).toBeLessThan(200);
    for (const m of i.matten.filter((x) => x.bron === "rol")) {
      expect(m.matstuk!.resten).toEqual([]);
      expect(m.matstuk!.vel).toEqual(m.stuk);
    }
  });

  it("CM6: alleen klein: geen blok langer dan 292,1 en geen stuk langer dan 304,8", () => {
    const delen = reeks(20);
    const i = deelIn(delen, profiel([vel(210, 500, { aantal: 9 })], { mat: "klein" }));
    expect(i.matten.length).toBeGreaterThan(1);
    for (const m of i.matten) {
      expect(m.mat).toBe("klein");
      expect(m.blok.h).toBeLessThanOrEqual(292.1 + E);
      expect(m.stuk.hoogte).toBeLessThanOrEqual(304.8 + E);
      expect(m.stuk.breedte).toBeLessThanOrEqual(304.8 + E);
    }
    // het lange vel is ingekort (een reststuk dat zo op de kleine mat past niet)
    expect(i.matten[0]).toMatchObject({ bron: "matstuk", ingekort: true });
    expect(i.tekort).toBeNull();
  });

  it("CM6: alleen groot: elke mat is groot, ook voor een kort vel", () => {
    const i = deelIn(reeks(8), profiel([vel(210, 297, { aantal: 4 })], { mat: "groot" }));
    expect(i.matten.length).toBeGreaterThan(0);
    for (const m of i.matten) expect(m.mat).toBe("groot");
    expect(i.matten[0]!.ingekort).toBeUndefined();
  });

  it("CM7, CR9: wat niet past staat in pastNiet met code, maat en reden, en op geen mat", () => {
    const delen = [deel("P1", 492, 334), deel("P2", 647, 61), deel("P3", 645, 59), deel("P4", 424, 266), deel("P5", 100, 100)];
    const i = deelIn(delen, profiel([vel(304.8, 304.8, { aantal: 6 })]));
    expect(i.pastNiet).toEqual([
      { code: "P1", b: 492, h: 334, reden: "te-groot" },
      { code: "P2", b: 647, h: 61, reden: "te-groot" },
      { code: "P3", b: 645, h: 59, reden: "te-groot" },
      { code: "P4", b: 424, h: 266, reden: "geen-vel-lang-genoeg" },
    ]);
    expect(i.matten.flatMap(codes)).toEqual(["P5"]);
    expect(deelIn([deel("P6", 250, 400)], profiel([vel(304.8, 609.6)], { mat: "klein" })).pastNiet).toEqual([{ code: "P6", b: 250, h: 400, reden: "grote-mat-uit" }]);
  });

  it("CM9: delen van 264,65 × 484,15 op een vel van 500 × 700 geven een matstuk van 284,65 × 504,15", () => {
    const i = deelIn([deel("P1", 264.65, 484.15)], profiel([vel(500, 700)]));
    const m = i.matten[0]!;
    expect(m).toMatchObject({ mat: "groot", bron: "matstuk" });
    expect(m.stuk.breedte).toBeCloseTo(284.65, 6);
    expect(m.stuk.hoogte).toBeCloseTo(504.15, 6);
    expect(m.matstuk!.vel).toEqual({ breedte: 500, hoogte: 700 });
    expect(m.matstuk!.resten).toHaveLength(2);
    // de resten hebben samen het oppervlak van het vel min het matstuk
    const opp = m.matstuk!.resten.reduce((s, r) => s + r.breedte * r.hoogte, 0);
    expect(opp).toBeCloseTo(500 * 700 - 284.65 * 504.15, 4);
    expect(m.matstuk!.resten[0]!.breedte * m.matstuk!.resten[0]!.hoogte).toBeGreaterThanOrEqual(m.matstuk!.resten[1]!.breedte * m.matstuk!.resten[1]!.hoogte);
    expect(m.matstuk!.eerst).toBe("langs");
  });

  it("CM9: een deel van 192 × 192 op een vel van 500 × 700 geeft een matstuk van 212 × 212 en de kleine mat", () => {
    const m = deelIn([deel("P1", 192, 192)], profiel([vel(500, 700)])).matten[0]!;
    expect(m).toMatchObject({ mat: "klein", bron: "matstuk", stuk: { breedte: 212, hoogte: 212 } });
    expect(m.matstuk).toMatchObject({ breedte: 212, hoogte: 212, eerst: "dwars", gedraaid: false, resten: [{ breedte: 500, hoogte: 488 }, { breedte: 288, hoogte: 212 }] });
  });

  it("CM9, CM5: de reststukken gaan terug in de voorraad en worden gebruikt", () => {
    // twee delen die niet samen op één mat kunnen, en één vel
    const i = deelIn([deel("P1", 280, 500), deel("P2", 150, 150)], profiel([vel(500, 700)]));
    expect(i.tekort).toBeNull();
    expect(i.matten).toHaveLength(2);
    const [een, twee] = i.matten as [MatIndeling, MatIndeling];
    expect(een.bron).toBe("matstuk");
    const bron = twee.matstuk?.vel ?? twee.stuk;
    const zelfde = (r: { breedte: number; hoogte: number }) => [r.breedte, r.hoogte].sort().join() === [bron.breedte, bron.hoogte].sort().join();
    expect(een.matstuk!.resten.some(zelfde)).toBe(true);
  });

  it("CM10: de stukken zijn op: matten voor wat past en het tekort met oppervlak en codes", () => {
    const delen = ["P1", "P2", "P3"].map((c) => deel(c, 150, 200));
    const i = deelIn(delen, profiel([vel(210, 297, { aantal: 2 })]));
    expect(i.matten).toHaveLength(2);
    expect(i.tekort).toEqual({ oppervlak: 30000, codes: ["P3"] });
    expect(deelIn(delen, profiel([vel(210, 297, { aantal: 3 })])).tekort).toBeNull();
    expect(deelIn(delen, profiel([vel(210, 297, { aantal: Infinity })])).matten).toHaveLength(3);
  });

  it("CR1: elke contour ligt ten minste rand binnen het stuk, ook met rand 15", () => {
    for (const rand of [6.35, 10, 15]) {
      const p = profiel([vel(210, 297, { aantal: 4 }), vel(500, 700, { aantal: 2 })], { rand });
      const i = deelIn([...reeks(18), kruis("K1", 40)], p);
      expect(i.tekort).toBeNull();
      for (const m of i.matten) expect(m.plaatsen[0]!.x).toBeCloseTo(rand - 6.35, 6);
    }
  });

  it("CR2: geen overlap; met tussen 5 liggen de delen ten minste 5 uit elkaar", () => {
    const delen = reeks(16);
    const dicht = deelIn(delen, profiel([vel(304.8, 609.6, { aantal: 4 })]));
    expect(dicht.matten.some((m) => m.plaatsen.some((q) => m.plaatsen.some((r) => r !== q && Math.abs(tussen(q, r)) < E)))).toBe(true);
    const los = deelIn(delen, profiel([vel(304.8, 609.6, { aantal: 4 })], { tussen: 5 }));
    for (const m of los.matten) for (const q of m.plaatsen) for (const r of m.plaatsen) if (r !== q) expect(tussen(q, r)).toBeGreaterThanOrEqual(5 - E);
    expect(los.tekort).toBeNull();
  });

  it("CR2a: een kruis naast een rechthoek, en hoogten die 2 mm schelen: geen bijna gedeelde lijn", () => {
    const delen = [kruis("K1", 30), deel("P1", 60, 88), deel("P2", 100, 100), deel("P3", 100, 98), deel("P4", 250, 50), deel("P5", 88, 91)];
    for (const stukken of [[vel(304.8, 304.8, { aantal: 3 })], [vel(500, 700)], [vel(280, 400)]]) {
      const i = deelIn(delen, profiel(stukken));
      expect(i.tekort).toBeNull();
      // elke mat is in `controleer` paar voor paar getoetst met bijnaGedeeld
      expect(i.matten.flatMap(codes).sort()).toEqual(["K1", "P1", "P2", "P3", "P4", "P5"]);
    }
  });

  it("CR3: geen blok groter dan het snijvlak, ook met de kleinste rand", () => {
    const i = deelIn([deel("P1", 292.1, 596.9), deel("P2", 292.1, 292.1), ...reeks(30)], profiel([vel(304.8, 609.6, { aantal: 9 }), vel(304.8, 304.8, { aantal: 9 })], { rand: 6.35 }));
    expect(i.tekort).toBeNull();
    expect(i.pastNiet).toEqual([]);
    expect(i.matten.find((m) => codes(m).includes("P1"))!.blok).toEqual({ b: 292.1, h: 596.9 });
  });

  it("CR8: op een vel met looprichting hebben alle delen met een looprichting dezelfde; zonder is draaien vrij", () => {
    const delen = reeks(14).map((d, k) => ({ ...d, looprichting: (["x", "y", null] as const)[k % 3]! }));
    for (const looprichting of ["breedte", "hoogte"] as const) {
      const i = deelIn(delen, profiel([vel(210, 297, { aantal: 2, looprichting }), vel(500, 700, { looprichting })]));
      expect(i.tekort).toBeNull();
      for (const m of i.matten) {
        expect(m.looprichting).toBeDefined();
        const assen = new Set(m.plaatsen.map(asVan).filter((a) => a !== null));
        expect(assen.size).toBeLessThanOrEqual(1);
      }
    }
    // het vel van 210 × 297 met de vezel langs de breedte ligt recht op de mat: de as is x
    expect(deelIn([deel("P1", 150, 80, "x")], profiel([vel(210, 297, { looprichting: "breedte" })])).matten[0]).toMatchObject({ looprichting: "x", plaatsen: [{ gedraaid: false }] });
    expect(deelIn([deel("P1", 150, 80, "y")], profiel([vel(210, 297, { looprichting: "breedte" })])).matten[0]).toMatchObject({ looprichting: "x", plaatsen: [{ gedraaid: true }] });
    // zonder looprichting van het vel: geen as op de mat en het deel mag draaien
    const vrij = deelIn([deel("P1", 277, 150, "x")], profiel([vel(210, 297)]));
    expect(vrij.matten[0]!.looprichting).toBeUndefined();
    expect(vrij.matten[0]!.plaatsen[0]!.gedraaid).toBe(true);
  });

  it("CR10: een deel dat alleen met een smalle rand past krijgt een eigen mat met de grootste rand", () => {
    const i = deelIn([deel("P1", 195, 280), deel("P2", 50, 50)], profiel([vel(210, 297, { aantal: 2 })]));
    expect(i.matten).toHaveLength(2);
    const smal = i.matten.find((m) => m.smalleRand)!;
    expect(codes(smal)).toEqual(["P1"]);
    expect(smal.rand).toBeCloseTo(7.5, 6);
    expect(smal.plaatsen[0]!.x).toBeCloseTo(1.15, 6);
    expect(i.matten.find((m) => !m.smalleRand)).toMatchObject({ rand: 10, plaatsen: [{ deel: { code: "P2" } }] });
    // uit een groot vel: het matstuk is zo breed als de mat
    const m = deelIn([deel("P3", 290, 400)], profiel([vel(500, 700)])).matten[0]!;
    expect(m).toMatchObject({ smalleRand: true, bron: "matstuk", mat: "groot" });
    expect(m.rand).toBeCloseTo(7.4, 6);
    expect(m.stuk.breedte).toBeCloseTo(304.8, 6);
    // geen stuk meer voor de smalle rand: tekort (CM10)
    expect(deelIn([deel("P1", 195, 280), deel("P4", 196, 281)], profiel([vel(210, 297)])).tekort).toMatchObject({ codes: ["P4"] });
  });
});

describe("Cricut stap 5: randgevallen", () => {
  it("CR8: een vierkant met een looprichting dwars op die van het vel draait een kwartslag en ligt op een mat", () => {
    const i = deelIn([deel("P1", 100, 100, "x")], profiel([vel(210, 297, { looprichting: "hoogte" })]));
    expect(i.tekort).toBeNull();
    expect(i.matten[0]).toMatchObject({ looprichting: "y", plaatsen: [{ gedraaid: true }] });
    const j = deelIn([deel("P1", 100, 100, "y"), deel("P2", 50, 80, "x")], profiel([vel(500, 700, { looprichting: "breedte" })]));
    expect(j.tekort).toBeNull();
    expect(j.matten.flatMap(codes)).toEqual(["P1", "P2"]);
  });

  it("geen delen: geen matten en geen tekort; geen stukken: alles in pastNiet", () => {
    expect(deelIn([], profiel([vel(210, 297)]))).toEqual({ matten: [], pastNiet: [], tekort: null });
    expect(deelIn([deel("P1", 50, 50)], profiel([]))).toEqual({ matten: [], pastNiet: [{ code: "P1", b: 50, h: 50, reden: "geen-vel-lang-genoeg" }], tekort: null });
  });

  it("CR1, CR2, CR2a, CR3, CR8: een vaste reeks gemengde gevallen (schuine randen, tegen de klok in, rol, looprichting)", () => {
    let z = 12345;
    const r = () => ((z = (z * 1103515245 + 12345) & 0x7fffffff), z / 0x7fffffff);
    const kies = <T,>(a: readonly T[]): T => a[Math.floor(r() * a.length)]!;
    for (let n = 0; n < 40; n++) {
      const delen: BewerktDeel[] = [];
      const aantal = 1 + Math.floor(r() * 12);
      for (let k = 0; k < aantal; k++) {
        const loop = kies(["x", "y", null, null] as const);
        const s = r();
        const b = Math.round((20 + r() * 200) * 2) / 2;
        const h = Math.round((20 + r() * 200) * 2) / 2;
        if (s < 0.15) delen.push({ ...kruis(`D${k}`, 10 + Math.floor(r() * 30)), looprichting: loop });
        else if (s < 0.3) delen.push(deel(`D${k}`, b, b, loop));
        // een L-vorm, tegen de klok in
        else if (s < 0.45) delen.push(maak(`D${k}`, [{ x: 0, y: 0 }, { x: b, y: 0 }, { x: b, y: h / 2 + 1 }, { x: b / 2, y: h / 2 + 1 }, { x: b / 2, y: h }, { x: 0, y: h }].reverse(), loop));
        // een parallellogram: twee schuine randen
        else if (s < 0.55) delen.push(maak(`D${k}`, [{ x: 2, y: 0 }, { x: b, y: 0 }, { x: b - 2, y: h }, { x: 0, y: h }], loop));
        else delen.push(deel(`D${k}`, b, h, loop));
      }
      const stukken: Stuk[] = [];
      for (let k = 1 + Math.floor(r() * 3); k > 0; k--) {
        const l = kies(["breedte", "hoogte", undefined, undefined] as const);
        const s = r();
        const st: Stuk = s < 0.15 ? vel(304.8, 609.6, { rol: true, aantal: Infinity }) : s < 0.3 ? vel(1000, 5000, { rol: true, aantal: Infinity }) : vel(kies([210, 297, 304.8, 500, 700, 150, 420]), kies([297, 210, 304.8, 609.6, 700, 500, 1000]), { aantal: kies([1, 2, 3, Infinity]) });
        if (l) st.looprichting = l;
        stukken.push(st);
      }
      const p = profiel(stukken, { mat: kies(["auto", "auto", "klein", "groot"] as const), rand: kies([6.35, 10, 10, 15]), tussen: kies([0, 0, 0, 3, 5]) });
      const i = deelIn(delen, p);
      // CM10: met een oneindige voorraad is er nooit een tekort
      if (stukken.every((s) => s.aantal === Infinity)) expect(i.tekort).toBeNull();
    }
  });
});
