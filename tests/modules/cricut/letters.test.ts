// H25.15, stap 5b: de code van een kartondeel in lijnletters (CR7a).
import { describe, expect, it } from "vitest";
import { LIJNLETTERS, codePaden, lijnletters } from "../../../src/boxbuilder/kern/cricut/letters";
import { afstandTotStuk, inVeelhoek, omhullende, opPlaats, snijpunt } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import type { BewerktDeel, MatIndeling, Pad, Plaats, Punt, Snede } from "../../../src/boxbuilder/kern/cricut/soorten";

const rechthoek = (b: number, h: number): Punt[] => [{ x: 0, y: 0 }, { x: b, y: 0 }, { x: b, y: h }, { x: 0, y: h }];
function deel(code: string, b: number, h: number, sneden: Snede[] = [], contour: Punt[] = rechthoek(b, h)): BewerktDeel {
  return { id: code, code, looprichting: null, b, h, contour, verschuiving: { x: 0, y: 0 }, rillen: [], sneden, zonderOvermaat: false, losStuk: false };
}
const plaats = (d: BewerktDeel, x: number, y: number, gedraaid = false): Plaats => ({ deel: d, x, y, b: gedraaid ? d.h : d.b, h: gedraaid ? d.b : d.h, gedraaid });
const mat = (plaatsen: Plaats[]): MatIndeling => ({ mat: "klein", stuk: { breedte: 304.8, hoogte: 304.8 }, bron: "vel", rand: 10, smalleRand: false, plaatsen, blok: { b: 290, h: 290 } });

/** De kleinste afstand van de paden tot de snijlijnen van het deel (contour en sneden); −1 als een punt buiten de contour ligt. */
function vrij(paden: Pad[], pl: Plaats): number {
  const zet = (p: Punt) => opPlaats(p, pl, pl.deel.h);
  const contour = pl.deel.contour.map(zet);
  const ringen = [{ punten: contour, gesloten: true }, ...pl.deel.sneden.map((s) => ({ punten: s.punten.map(zet), gesloten: s.gesloten }))];
  let d = Infinity;
  for (const pad of paden) {
    for (let i = 0; i + 1 < pad.punten.length; i++) {
      const [a, b] = [pad.punten[i]!, pad.punten[i + 1]!];
      if (!inVeelhoek(a, contour) || !inVeelhoek(b, contour)) return -1;
      for (const r of ringen) {
        const n = r.gesloten ? r.punten.length : r.punten.length - 1;
        for (let j = 0; j < n; j++) {
          const [c, e] = [r.punten[j]!, r.punten[(j + 1) % r.punten.length]!];
          if (snijpunt(a, b, c, e)) return 0;
          d = Math.min(d, afstandTotStuk(a, c, e), afstandTotStuk(b, c, e), afstandTotStuk(c, a, b), afstandTotStuk(e, a, b));
        }
      }
    }
  }
  return d;
}
const maat = (paden: Pad[]) => {
  const v = omhullende(paden.flatMap((p) => p.punten));
  return { ...v, b: v.x1 - v.x0, h: v.y1 - v.y0 };
};

describe("stap 5b: lijnletters", () => {
  it("CR7a: alle 36 tekens en de punt bestaan en blijven binnen het raster 4 × 6", () => {
    const tekens = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789."];
    expect(Object.keys(LIJNLETTERS).sort()).toEqual([...tekens].sort());
    for (const t of tekens) {
      const lijnen = LIJNLETTERS[t]!;
      expect(lijnen.length).toBeGreaterThan(0);
      for (const lijn of lijnen) {
        expect(lijn.length).toBeGreaterThanOrEqual(2);
        for (const [x, y] of lijn) {
          expect(x >= 0 && x <= 4, `${t}: x ${x}`).toBe(true);
          expect(y >= 0 && y <= 6, `${t}: y ${y}`).toBe(true);
        }
      }
    }
    // elk teken is anders (de O is niet de 0)
    expect(new Set(tekens.map((t) => JSON.stringify(LIJNLETTERS[t]))).size).toBe(tekens.length);
  });
  it("CR7a: de twintig tekens van de bijlage staan er letterlijk", () => {
    const bijlage = `
A: (0,6)(2,0)(4,6) | (0.8,3.8)(3.2,3.8)
B: (0,0)(0,6)(2.8,6)(4,5)(4,4)(2.8,3)(0,3) | (0,0)(2.6,0)(3.6,1)(3.6,2)(2.6,3)
C: (4,1)(3,0)(1,0)(0,1)(0,5)(1,6)(3,6)(4,5)
I: (2,0)(2,6)
K: (0,0)(0,6) | (4,0)(0,3.5) | (1.4,2.5)(4,6)
L: (0,0)(0,6)(4,6)
R: (0,6)(0,0)(3,0)(4,1)(4,2)(3,3)(0,3) | (2,3)(4,6)
S: (4,1)(3,0)(1,0)(0,1)(0,2)(1,3)(3,3)(4,4)(4,5)(3,6)(1,6)(0,5)
T: (0,0)(4,0) | (2,0)(2,6)
Z: (0,0)(4,0)(0,6)(4,6)
0: (1,0)(3,0)(4,1)(4,5)(3,6)(1,6)(0,5)(0,1)(1,0)
1: (1,1)(2,0)(2,6)
2: (0,1)(1,0)(3,0)(4,1)(4,2)(0,6)(4,6)
3: (0,1)(1,0)(3,0)(4,1)(4,2)(3,3)(1.5,3) | (3,3)(4,4)(4,5)(3,6)(1,6)(0,5)
4: (3,6)(3,0)(0,4)(4,4)
5: (4,0)(0,0)(0,2.6)(3,2.6)(4,3.6)(4,5)(3,6)(1,6)(0,5)
6: (4,1)(3,0)(1,0)(0,1)(0,5)(1,6)(3,6)(4,5)(4,4)(3,3)(0,3)
7: (0,0)(4,0)(1.5,6)
8: (1,0)(3,0)(4,1)(4,2)(3,3)(1,3)(0,2)(0,1)(1,0) | (1,3)(0,4)(0,5)(1,6)(3,6)(4,5)(4,4)(3,3)
9: (0,5)(1,6)(3,6)(4,5)(4,1)(3,0)(1,0)(0,1)(0,2)(1,3)(4,3)`;
    const regels = bijlage.trim().split("\n");
    expect(regels).toHaveLength(20);
    for (const regel of regels) {
      const teken = regel[0]!;
      const lijnen = regel.slice(3).split(" | ").map((l) => [...l.matchAll(/\(([\d.]+),([\d.]+)\)/g)].map((p) => [Number(p[1]), Number(p[2])]));
      expect(LIJNLETTERS[teken], teken).toEqual(lijnen);
    }
  });
  it("CR7a: lijnletters: hoogte, afstand van 5,4 eenheden, kleine letter op 70% en onbekend teken met zijn breedte", () => {
    const s = 5 / 6;
    const zb = lijnletters("ZB1", 5);
    expect(zb.hoogte).toBe(5);
    expect(zb.breedte).toBeCloseTo((2 * 5.4 + 4) * s, 9);
    expect(zb.paden).toHaveLength(1 + 2 + 1);
    expect(zb.paden[0]).toEqual([[0, 0], [4, 0], [0, 6], [4, 6]].map(([x, y]) => ({ x: x! * s, y: y! * s })));
    expect(zb.paden[1]![0]!.x).toBeCloseTo(5.4 * s, 9);
    const klein = lijnletters("1a", 6);
    const a = klein.paden.slice(1).flat();
    expect(Math.min(...a.map((p) => p.y))).toBeCloseTo(6 * 0.3, 9);
    expect(Math.max(...a.map((p) => p.y))).toBeCloseTo(6, 9);
    expect(klein.breedte).toBeCloseTo(5.4 + 4 * 0.7, 9);
    const gat = lijnletters("A-1", 6);
    expect(gat.paden).toHaveLength(2 + 1);
    expect(gat.paden[2]![0]!.x).toBeCloseTo(2 * 5.4 + 1, 9);
    expect(lijnletters("", 5)).toEqual({ paden: [], breedte: 0, hoogte: 5 });
  });
});

describe("stap 5b: codes op de mat", () => {
  it("CR7a: de code staat in de groep schrijven, 5 mm hoog, midden op het deel", () => {
    const pl = plaats(deel("BZ8", 100, 40), 10, 20);
    const { paden, zonderCode } = codePaden(mat([pl]));
    expect(zonderCode).toEqual([]);
    expect(paden.every((p) => p.groep === "schrijven" && !p.gesloten)).toBe(true);
    const m = maat(paden);
    expect(m.h).toBeCloseTo(5, 9);
    expect(m.b).toBeCloseTo(lijnletters("BZ8", 5).breedte, 9);
    expect((m.x0 + m.x1) / 2).toBeCloseTo(60, 6);
    expect((m.y0 + m.y1) / 2).toBeCloseTo(40, 6);
  });
  it("CR7a: elke code ligt binnen de contour en ten minste 2 mm van elke snijlijn (ook bij een gat, een snede en een gedraaid deel)", () => {
    const gat: Snede = { punten: [{ x: 30, y: 10 }, { x: 70, y: 10 }, { x: 70, y: 30 }, { x: 30, y: 30 }], gesloten: true };
    const sleuf: Snede = { punten: [{ x: 5, y: 20 }, { x: 55, y: 20 }], gesloten: false };
    const l: Punt[] = [{ x: 0, y: 0 }, { x: 80, y: 0 }, { x: 80, y: 12 }, { x: 12, y: 12 }, { x: 12, y: 60 }, { x: 0, y: 60 }];
    const plaatsen = [
      plaats(deel("A", 100, 40, [gat]), 5, 5),
      plaats(deel("ZA12", 60, 40, [sleuf]), 110, 5),
      plaats(deel("L1", 80, 60, [], l), 5, 60),
      plaats(deel("MC1a", 90, 30, [gat]), 100, 60, true),
      plaats(deel("K2", 30, 9), 150, 60),
      plaats(deel("ZB10", 20, 12), 150, 80),
    ];
    const m = mat(plaatsen);
    const { paden, zonderCode } = codePaden(m);
    expect(zonderCode).toEqual([]);
    // elk pad hoort bij het deel waarin het ligt
    for (const pl of plaatsen) {
      const zet = (p: Punt) => opPlaats(p, pl, pl.deel.h);
      const contour = pl.deel.contour.map(zet);
      const eigen = paden.filter((p) => inVeelhoek(p.punten[0]!, contour));
      expect(eigen.length, pl.deel.code).toBeGreaterThan(0);
      expect(vrij(eigen, pl), pl.deel.code).toBeGreaterThanOrEqual(2 - 1e-6);
      // niet in het gat
      for (const s of pl.deel.sneden.filter((x) => x.gesloten)) expect(eigen.some((p) => p.punten.some((q) => inVeelhoek(q, s.punten.map(zet))))).toBe(false);
    }
    // de code is kleiner waar 5 mm niet past: ZB10 op 20 × 12 en K2 op 30 × 9
    const k2 = paden.filter((p) => p.punten[0]!.x >= 150 && p.punten[0]!.y < 80);
    expect(maat(k2).h).toBeLessThanOrEqual(5);
    const zb = paden.filter((p) => p.punten[0]!.x >= 150 && p.punten[0]!.y >= 80);
    expect(maat(zb).h).toBeLessThan(5);
    expect(maat(zb).h).toBeGreaterThanOrEqual(2);
  });
  it("CR7a: een deel van 7 mm krijgt geen code in het bestand: zonderCode", () => {
    const uit = codePaden(mat([plaats(deel("ZA1", 120, 7), 5, 5), plaats(deel("ZA2", 7, 120), 5, 20), plaats(deel("A", 60, 40), 20, 20)]));
    expect(uit.zonderCode).toEqual(["ZA1", "ZA2"]);
    expect(maat(uit.paden).y0).toBeGreaterThan(20);
  });
  it("CR7a: geen plaats (een groot gat): zonderCode", () => {
    const gat: Snede = { punten: [{ x: 3, y: 3 }, { x: 37, y: 3 }, { x: 37, y: 17 }, { x: 3, y: 17 }], gesloten: true };
    expect(codePaden(mat([plaats(deel("B", 40, 20, [gat]), 5, 5)]))).toEqual({ paden: [], zonderCode: ["B"] });
  });
  it("CR7a: een deel hoger dan breed krijgt zijn code een kwartslag gedraaid", () => {
    for (const pl of [plaats(deel("BZ8", 30, 100), 5, 5), plaats(deel("BZ8", 100, 30), 5, 5, true)]) {
      const { paden, zonderCode } = codePaden(mat([pl]));
      expect(zonderCode).toEqual([]);
      const m = maat(paden);
      expect(m.b).toBeCloseTo(5, 9);
      expect(m.h).toBeCloseTo(lijnletters("BZ8", 5).breedte, 9);
      expect((m.x0 + m.x1) / 2).toBeCloseTo(20, 6);
      expect(vrij(paden, pl)).toBeGreaterThanOrEqual(2 - 1e-6);
    }
    // breder dan hoog: niet gedraaid
    expect(maat(codePaden(mat([plaats(deel("BZ8", 100, 30), 5, 5)])).paden).h).toBeCloseTo(5, 9);
  });
  it("CR7a: dezelfde invoer geeft dezelfde paden", () => {
    const gat: Snede = { punten: [{ x: 30, y: 10 }, { x: 70, y: 10 }, { x: 70, y: 30 }, { x: 30, y: 30 }], gesloten: true };
    const bouw = () => mat([plaats(deel("A", 100, 40, [gat]), 5, 5)]);
    expect(codePaden(bouw())).toEqual(codePaden(bouw()));
  });
});
