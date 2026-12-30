// H25.15, stap 5a: de snijlijnen van een mat (CR2, CR5, CI9, CI15).
import { describe, expect, it } from "vitest";
import { afstandTotStuk, opPlaats } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import { anker, overlap, snijlijnen } from "../../../src/boxbuilder/kern/cricut/snijlijnen";
import type { BewerktDeel, Lijn, MatIndeling, Pad, Plaats, Punt, Snede } from "../../../src/boxbuilder/kern/cricut/soorten";

const rechthoek = (b: number, h: number): Punt[] => [{ x: 0, y: 0 }, { x: b, y: 0 }, { x: b, y: h }, { x: 0, y: h }];
function deel(code: string, b: number, h: number, extra: { sneden?: Snede[]; rillen?: Lijn[]; contour?: Punt[] } = {}): BewerktDeel {
  return { id: code, code, looprichting: null, b, h, contour: extra.contour ?? rechthoek(b, h), verschuiving: { x: 0, y: 0 }, rillen: extra.rillen ?? [], sneden: extra.sneden ?? [], zonderOvermaat: false, losStuk: false };
}
const plaats = (d: BewerktDeel, x: number, y: number, gedraaid = false): Plaats => ({ deel: d, x, y, b: gedraaid ? d.h : d.b, h: gedraaid ? d.b : d.h, gedraaid });
function mat(plaatsen: Plaats[], rand = 10): MatIndeling {
  const b = Math.max(...plaatsen.map((p) => p.x + p.b));
  const h = Math.max(...plaatsen.map((p) => p.y + p.h));
  return { mat: "klein", stuk: { breedte: 304.8, hoogte: 304.8 }, bron: "vel", rand, smalleRand: false, plaatsen, blok: { b, h } };
}
type Stuk = [Punt, Punt];
function stukken(paden: Pad[], groep = "snijden"): Stuk[] {
  const uit: Stuk[] = [];
  for (const p of paden.filter((q) => q.groep === groep)) {
    const n = p.gesloten ? p.punten.length : p.punten.length - 1;
    for (let i = 0; i < n; i++) uit.push([p.punten[i]!, p.punten[(i + 1) % p.punten.length]!]);
  }
  return uit;
}
/** Het aantal paren lijnstukken dat op dezelfde rechte ligt en elkaar langer dan 0,01 mm overlapt. */
function dubbel(paden: Pad[]): number {
  const s = stukken(paden);
  let n = 0;
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) if ((overlap(s[i]![0], s[i]![1], s[j]![0], s[j]![1]) ?? 0) > 0.01) n++;
  return n;
}
/** Ligt het lijnstuk a–b helemaal op de snijlijnen? Toets op een reeks punten. */
function gedekt(a: Punt, b: Punt, s: Stuk[]): boolean {
  for (let i = 0; i <= 20; i++) {
    const p = { x: a.x + ((b.x - a.x) * i) / 20, y: a.y + ((b.y - a.y) * i) / 20 };
    if (!s.some(([c, d]) => afstandTotStuk(p, c, d) <= 0.001)) return false;
  }
  return true;
}
function elkeRandGedekt(m: MatIndeling, paden: Pad[]): boolean {
  const s = stukken(paden);
  return m.plaatsen.every((pl) => {
    const c = pl.deel.contour.map((p) => opPlaats(p, pl, pl.deel.h));
    return c.every((p, i) => gedekt(p, c[(i + 1) % c.length]!, s));
  });
}
const zonderAnker = (paden: Pad[]): Pad[] => paden.slice(1);
const D = 3.65; // rand 10 − 6,35

describe("stap 5a: snijlijnen", () => {
  it("CR5: de ankersnede is het eerste pad, van (0, 0) naar (a, a)", () => {
    expect(anker(10)).toBeCloseTo(1.825, 9);
    expect(anker(20)).toBe(2);
    const p = snijlijnen(mat([plaats(deel("A", 50, 30), D, D)]));
    expect(p[0]!.groep).toBe("snijden");
    expect(p[0]!.gesloten).toBe(false);
    expect(p[0]!.punten[0]).toEqual({ x: 0, y: 0 });
    expect(p[0]!.punten[1]!.x).toBeCloseTo(1.825, 9);
    expect(p[0]!.punten[1]!.y).toBeCloseTo(1.825, 9);
    expect(p[0]!.punten).toHaveLength(2);
  });
  it("CR5: met rand 6,35 is er geen ankersnede; het eerste deel begint op (0, 0)", () => {
    expect(anker(6.35)).toBeNull();
    const p = snijlijnen(mat([plaats(deel("A", 50, 30), 0, 0)], 6.35));
    expect(p).toHaveLength(1);
    expect(p[0]!.gesloten).toBe(true);
    expect(p[0]!.punten[0]).toEqual({ x: 0, y: 0 });
  });
  it("CR2: een los deel blijft één gesloten pad", () => {
    const m = mat([plaats(deel("A", 50, 30), D, D), plaats(deel("B", 40, 30), D + 60, D)]);
    const p = zonderAnker(snijlijnen(m));
    expect(p).toHaveLength(2);
    expect(p.every((q) => q.gesloten && q.punten.length === 4)).toBe(true);
    expect(p[1]!.punten[0]).toEqual({ x: D + 60, y: D });
  });
  it("CR2: twee rechthoeken tegen elkaar: de gedeelde rand staat één keer", () => {
    const m = mat([plaats(deel("A", 50, 30), D, D), plaats(deel("B", 40, 20), D + 50, D)]);
    const paden = snijlijnen(m);
    expect(dubbel(paden)).toBe(0);
    expect(elkeRandGedekt(m, paden)).toBe(true);
    const opRand = stukken(paden).filter(([a, b]) => Math.abs(a.x - (D + 50)) < 1e-6 && Math.abs(b.x - (D + 50)) < 1e-6);
    expect(opRand).toHaveLength(1);
    // de langste van de twee: de hele rand van A
    expect(Math.abs(opRand[0]![0].y - opRand[0]![1].y)).toBeCloseTo(30, 6);
    // de bovenranden raken elkaar: één doorlopende lijn
    const boven = stukken(paden).filter(([a, b]) => Math.abs(a.y - D) < 1e-6 && Math.abs(b.y - D) < 1e-6);
    expect(boven).toHaveLength(1);
    expect(Math.abs(boven[0]![0].x - boven[0]![1].x)).toBeCloseTo(90, 6);
  });
  it("CR2: drie in een rij met gelijke hoogte: boven- en onderrand elk één doorlopende lijn", () => {
    const m = mat([plaats(deel("A", 50, 30), D, D), plaats(deel("B", 40, 30), D + 50, D), plaats(deel("C", 30, 30), D + 90, D)]);
    const paden = snijlijnen(m);
    const s = stukken(zonderAnker(paden));
    // boven, onder en vier staande lijnen
    expect(s).toHaveLength(6);
    for (const y of [D, D + 30]) {
      const lijn = s.filter(([a, b]) => Math.abs(a.y - y) < 1e-6 && Math.abs(b.y - y) < 1e-6);
      expect(lijn).toHaveLength(1);
      expect(lijn[0]![0].x).toBeCloseTo(D, 6);
      expect(lijn[0]![1].x).toBeCloseTo(D + 120, 6);
    }
    expect(dubbel(paden)).toBe(0);
    expect(elkeRandGedekt(m, paden)).toBe(true);
  });
  it("CR2: geen lijnstuk twee keer, ook niet voor een deel; elke rand ligt op een snijlijn (ook gedraaid en met een veelhoek)", () => {
    const l: Punt[] = [{ x: 0, y: 0 }, { x: 60, y: 0 }, { x: 60, y: 20 }, { x: 20, y: 20 }, { x: 20, y: 50 }, { x: 0, y: 50 }];
    const m = mat([
      plaats(deel("L", 60, 50, { contour: l }), D, D),
      plaats(deel("B", 40, 30), D + 20, D + 20),
      plaats(deel("C", 70, 25), D + 60, D, true),
      plaats(deel("E", 30, 30), D + 100, D + 40),
    ]);
    const paden = snijlijnen(m);
    expect(dubbel(paden)).toBe(0);
    expect(elkeRandGedekt(m, paden)).toBe(true);
    // E ligt los: zijn contour is één gesloten pad
    expect(paden.filter((p) => p.gesloten)).toHaveLength(1);
  });
  it("CR2: dezelfde invoer geeft dezelfde paden, en de volgorde is anker, delen, doorlopende lijnen, rillen", () => {
    const ril: Lijn = { van: { x: 0, y: 15 }, naar: { x: 50, y: 15 } };
    const bouw = () => mat([plaats(deel("A", 50, 30, { rillen: [ril, { van: ril.naar, naar: ril.van }] }), D, D), plaats(deel("B", 40, 30), D + 50, D), plaats(deel("E", 20, 20), D + 100, D)]);
    const paden = snijlijnen(bouw());
    expect(snijlijnen(bouw())).toEqual(paden);
    // anker, de linkerrand van A, de rechterrand van B, E heel, twee doorlopende lijnen en de gedeelde rand, één ril
    expect(paden.map((p) => p.groep)).toEqual([...Array(7).fill("snijden"), "rillen"]);
    expect(paden.at(-1)!.punten).toEqual([{ x: D, y: D + 15 }, { x: D + 50, y: D + 15 }]);
    const e = paden.findIndex((p) => p.gesloten);
    const lang = paden.findIndex((p) => p.groep === "snijden" && Math.abs(p.punten[0]!.x - p.punten[1]!.x) > 89);
    expect(e).toBeGreaterThan(0);
    expect(lang).toBeGreaterThan(e);
  });
  it("CI15, CI9: een open snede blijft één pad met dezelfde punten; een gesloten snede één gesloten pad", () => {
    const open: Snede = { punten: [{ x: 10, y: 10 }, { x: 20, y: 12 }, { x: 25, y: 20 }], gesloten: false };
    const ring: Snede = { punten: [{ x: 50, y: 10 }, { x: 70, y: 10 }, { x: 70, y: 25 }, { x: 50, y: 25 }], gesloten: true };
    const m = mat([plaats(deel("A", 100, 40, { sneden: [open, ring] }), D, D)]);
    const p = zonderAnker(snijlijnen(m));
    expect(p).toHaveLength(3);
    expect(p[0]!.gesloten).toBe(true);
    expect(p[1]).toEqual({ groep: "snijden", gesloten: false, punten: open.punten.map((q) => ({ x: q.x + D, y: q.y + D })) });
    expect(p[2]).toEqual({ groep: "snijden", gesloten: true, punten: ring.punten.map((q) => ({ x: q.x + D, y: q.y + D })) });
  });
  it("CI15, CR2: een ring met een zijde op de contour: geen dubbel lijnstuk, de rest van de ring blijft één pad", () => {
    const ring: Snede = { punten: [{ x: 30, y: 0 }, { x: 60, y: 0 }, { x: 60, y: 15 }, { x: 30, y: 15 }], gesloten: true };
    const m = mat([plaats(deel("A", 100, 40, { sneden: [ring] }), D, D)]);
    const paden = snijlijnen(m);
    expect(dubbel(paden)).toBe(0);
    expect(elkeRandGedekt(m, paden)).toBe(true);
    const p = zonderAnker(paden);
    // de rest van de contour, de rest van de ring, en de bovenrand als één lijn
    expect(p.map((q) => q.punten.length)).toEqual([4, 4, 2]);
    expect(p.every((q) => !q.gesloten)).toBe(true);
    expect(p[1]!.punten).toEqual([{ x: 60, y: 0 }, { x: 60, y: 15 }, { x: 30, y: 15 }, { x: 30, y: 0 }].map((q) => ({ x: q.x + D, y: q.y + D })));
    expect(p[2]!.punten).toEqual([{ x: D, y: D }, { x: D + 100, y: D }]);
  });
  it("CR2: een snede die een buur raakt op dezelfde rechte wordt met diens rand één lijn", () => {
    // een open snede van B ligt in het verlengde van de onderrand van A
    const snede: Snede = { punten: [{ x: 0, y: 30 }, { x: 15, y: 30 }], gesloten: false };
    const m = mat([plaats(deel("A", 50, 30), D, D), plaats(deel("B", 40, 50, { sneden: [snede] }), D + 50, D)]);
    const paden = snijlijnen(m);
    expect(dubbel(paden)).toBe(0);
    const onder = stukken(paden).filter(([a, b]) => Math.abs(a.y - (D + 30)) < 1e-6 && Math.abs(b.y - (D + 30)) < 1e-6);
    expect(onder).toHaveLength(1);
    expect(Math.abs(onder[0]![0].x - onder[0]![1].x)).toBeCloseTo(65, 6);
  });
  it("CR2, CI14: een snede met punten op één rechte waarvan een stuk een buur raakt, wordt met diens rand één lijn", () => {
    const snede: Snede = { punten: [{ x: 0, y: 30 }, { x: 15, y: 30 }, { x: 25, y: 30 }, { x: 25, y: 40 }], gesloten: false };
    const m = mat([plaats(deel("A", 50, 30), D, D), plaats(deel("B", 40, 50, { sneden: [snede] }), D + 50, D)]);
    const paden = snijlijnen(m);
    expect(dubbel(paden)).toBe(0);
    const onder = stukken(paden).filter(([a, b]) => Math.abs(a.y - (D + 30)) < 1e-6 && Math.abs(b.y - (D + 30)) < 1e-6);
    expect(onder).toHaveLength(1);
    expect(Math.abs(onder[0]![0].x - onder[0]![1].x)).toBeCloseTo(75, 6);
    // de rest van de snede blijft een open pad
    expect(paden.some((p) => !p.gesloten && p.punten.length === 2 && Math.abs(p.punten[0]!.x - (D + 75)) < 1e-6 && Math.abs(p.punten[1]!.y - (D + 40)) < 1e-6)).toBe(true);
  });
  it("CR2: een contour tegen de klok in en een gedraaid deel met een snede op zijn rand: geen dubbel lijnstuk, elke rand gedekt", () => {
    const ring: Snede = { punten: [{ x: 10, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 8 }, { x: 10, y: 8 }], gesloten: true };
    const m = mat([
      plaats(deel("A", 50, 30, { contour: rechthoek(50, 30).reverse() }), D, D),
      plaats(deel("B", 30, 40, { sneden: [ring] }), D + 50, D, true),
    ]);
    const paden = snijlijnen(m);
    expect(dubbel(paden)).toBe(0);
    expect(elkeRandGedekt(m, paden)).toBe(true);
    // gedraaid ligt de zijde van de ring op de rechterrand van B: x = D + 50 + 40
    const s = stukken(paden).filter(([a, b]) => Math.abs(a.x - (D + 90)) < 1e-6 && Math.abs(b.x - (D + 90)) < 1e-6);
    expect(s).toHaveLength(1);
    expect(Math.abs(s[0]![0].y - s[0]![1].y)).toBeCloseTo(30, 6);
  });
  it("CR2: een stukje korter dan de tolerantie in een hoek maakt geen schuine lijn: elke snijlijn ligt op een rand", () => {
    const e = 0.0005;
    const a: Punt[] = [{ x: 0, y: 0 }, { x: 50 - e, y: 0 }, { x: 50, y: e }, { x: 50, y: 30 }, { x: 0, y: 30 }];
    const m = mat([plaats(deel("A", 50, 30, { contour: a }), D, D), plaats(deel("B", 40, 30), D + 50, D)]);
    const paden = snijlijnen(m);
    const randen: Stuk[] = m.plaatsen.flatMap((pl) => pl.deel.contour.map((p, i, c): Stuk => [opPlaats(p, pl, pl.deel.h), opPlaats(c[(i + 1) % c.length]!, pl, pl.deel.h)]));
    for (const [p, q] of stukken(zonderAnker(paden))) expect(gedekt(p, q, randen)).toBe(true);
    expect(dubbel(paden)).toBe(0);
    expect(elkeRandGedekt(m, paden)).toBe(true);
  });
  it("CR5: een mat zonder delen geeft alleen de ankersnede", () => {
    const leeg: MatIndeling = { mat: "klein", stuk: { breedte: 210, hoogte: 297 }, bron: "vel", rand: 10, smalleRand: false, plaatsen: [], blok: { b: 0, h: 0 } };
    expect(snijlijnen(leeg)).toHaveLength(1);
    expect(snijlijnen({ ...leeg, rand: 6.35 })).toEqual([]);
  });
});
