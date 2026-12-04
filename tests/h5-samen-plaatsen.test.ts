// H5.1 (plan 0.8.3, E): samen plaatsen van schuine delen (SM1–SM12, SM24).
import { describe, expect, it } from "vitest";
import { draaiPunt, isSamengesteld, maakParen, pakUit, type PaarDeel, type SamengesteldDeel } from "../src/boxbuilder/kern/paren";
import { isConvex, isPolygoon, oppervlak } from "../src/boxbuilder/kern/polygoon";

const deel = (id: string, punten: [number, number][], looprichting: "x" | "y" | null = null): PaarDeel => {
  const xs = punten.map((p) => p[0]);
  const ys = punten.map((p) => p[1]);
  return { id, b: Math.max(...xs), h: Math.max(...ys), contour: punten.map(([x, y]) => ({ x, y })), looprichting };
};
const vrij = { velLooprichting: false, past: () => true };
const paren = <T,>(lijst: (T | SamengesteldDeel<T>)[]) => lijst.filter((d): d is SamengesteldDeel<T> => isSamengesteld(d));
const driehoek = (id: string, lr: "x" | "y" | null = null) => deel(id, [[0, 0], [100, 0], [0, 60]], lr);

describe("SM3: isPolygoon en isConvex", () => {
  it("rechthoek is geen veelhoek; driehoek wel", () => {
    expect(isPolygoon([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 5 }, { x: 0, y: 5 }], 10, 5)).toBe(false);
    expect(isPolygoon([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 5 }], 10, 5)).toBe(true);
  });
  it("convex en concaaf (B6)", () => {
    expect(isConvex([[0, 0], [100, 0], [0, 60]])).toBe(true);
    expect(isConvex([[0, 0], [100, 0], [100, 20], [20, 20], [20, 60], [0, 60]])).toBe(false);
  });
});

describe("SM24: paren maken", () => {
  it("(a) twee rechthoekige driehoeken 100 × 60: één deel 100 × 60, vulling 1, gedeelde zijde 116,6", () => {
    const uit = maakParen([driehoek("A"), driehoek("B")], vrij);
    expect(uit).toHaveLength(1);
    const p = paren(uit)[0]!;
    expect(p.id).toBe("paar:A+B");
    expect([p.b, p.h]).toEqual([100, 60]);
    expect(p.vulling).toBeCloseTo(1, 9);
    expect(p.rechthoek).toBe(true);
    expect(p.contour).toHaveLength(4);
    expect(p.gedeeld).toHaveLength(1);
    const g = p.gedeeld[0]!;
    expect(Math.hypot(g.naar.x - g.van.x, g.naar.y - g.van.y)).toBeCloseTo(116.619, 2);
    expect(p.leden.map((l) => l.draai).sort()).toEqual([0, 180]);
  });
  it("(b) twee gelijke trapezia met de schuine kant tegen elkaar: een rechthoek", () => {
    const t = (id: string) => deel(id, [[0, 0], [100, 0], [70, 50], [0, 50]]);
    const p = paren(maakParen([t("A"), t("B")], vrij));
    expect(p).toHaveLength(1);
    expect(p[0]!.rechthoek).toBe(true);
    expect([p[0]!.b, p[0]!.h]).toEqual([170, 50]);
  });
  it("(c) een driehoek en een rechthoek: geen paar", () => {
    const uit = maakParen([driehoek("A"), deel("R", [[0, 0], [100, 0], [100, 60], [0, 60]])], vrij);
    expect(paren(uit)).toHaveLength(0);
    expect(uit.map((d) => (d as PaarDeel).id)).toEqual(["A", "R"]);
  });
  it("(d) looprichting (papier) die alleen met 90° zou passen: geen paar (B5); zonder looprichting op het vel wel", () => {
    // B is A, 90° gedraaid; de looprichting draaide niet mee
    const a = driehoek("A", "x");
    const b = deel("B", [[60, 0], [60, 100], [0, 0]], "x");
    expect(paren(maakParen([a, b], { velLooprichting: true, past: () => true }))).toHaveLength(0);
    expect(paren(maakParen([a, b], { velLooprichting: false, past: () => true }))).toHaveLength(1);
    // met de looprichting mee gedraaid: wel (180° ten opzichte van elkaar)
    expect(paren(maakParen([a, { ...b, looprichting: "y" }], { velLooprichting: true, past: () => true }))).toHaveLength(1);
  });
  it("(e) een concave veelhoek doet niet mee (B6)", () => {
    const l = (id: string) => deel(id, [[0, 0], [100, 0], [100, 20], [20, 20], [20, 60], [0, 60]]);
    expect(paren(maakParen([l("A"), l("B")], vrij))).toHaveLength(0);
  });
  it("(f) vier gelijke driehoeken: twee paren, twee rechthoeken (SM9)", () => {
    const p = paren(maakParen(["A", "B", "C", "D"].map((id) => driehoek(id)), vrij));
    expect(p).toHaveLength(2);
    expect(p.every((x) => x.rechthoek && x.b === 100 && x.h === 60)).toBe(true);
  });
  it("SM5: past het paar niet op het grootste vel, dan geen paar", () => {
    expect(paren(maakParen([driehoek("A"), driehoek("B")], { velLooprichting: false, past: (b, h) => b <= 90 || h <= 50 }))).toHaveLength(0);
  });
  it("SM5: een paar dat geen rechthoek is maar veel beter vult", () => {
    // twee gelijkzijdige driehoeken: samen een parallellogram (vulling 0,5 → 2/3)
    const t = (id: string) => deel(id, [[0, 0], [100, 0], [50, 86.6]]);
    const p = paren(maakParen([t("A"), t("B")], vrij));
    expect(p).toHaveLength(1);
    expect(p[0]!.rechthoek).toBe(false);
    expect(p[0]!.vulling).toBeCloseTo(2 / 3, 2);
  });
  it("SM8: een trapezium en twee driehoeken vormen in rondes samen een rechthoek", () => {
    // ronde 1: trapezium + R (vulling 0,7 → 0,9); ronde 2: + L (→ 1). L alleen bij het trapezium: 0,8 (te weinig winst)
    const tr = deel("T", [[0, 0], [100, 0], [60, 40], [20, 40]]);
    const d1 = deel("L", [[0, 0], [20, 0], [20, 40]]);
    const d2 = deel("R", [[0, 0], [40, 0], [0, 40]]);
    const p = paren(maakParen([tr, d1, d2], vrij));
    expect(p).toHaveLength(1);
    expect(p[0]!.rechthoek).toBe(true);
    expect([p[0]!.b, p[0]!.h].sort((a, b) => a - b)).toEqual([40, 100]);
    expect(p[0]!.leden).toHaveLength(3);
    expect(p[0]!.gedeeld).toHaveLength(2);
  });
  it("B5: nooit spiegelen: het spiegelbeeld van het gat past niet", () => {
    const tr = deel("T", [[0, 0], [100, 0], [100, 40], [20, 40]]);
    const spiegel = deel("S", [[0, 0], [20, 0], [0, 40]]);
    expect(paren(maakParen([{ ...tr, contour: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 40 }, { x: 20, y: 40 }] }, spiegel], vrij)).filter((p) => p.rechthoek)).toHaveLength(0);
    const goed = deel("G", [[0, 0], [20, 0], [20, 40]]);
    expect(paren(maakParen([tr, goed], vrij)).filter((p) => p.rechthoek)).toHaveLength(1);
  });
  it("SM10: een zijde die niet mee mag doen (rand van een omslag): geen paar langs die zijde", () => {
    const a = { ...driehoek("A"), snijzijden: [true, false, true] };
    expect(paren(maakParen([a, driehoek("B")], vrij))).toHaveLength(0);
  });
  it("SM4: de leden overlappen niet en vullen het samengestelde deel", () => {
    const p = paren(maakParen([driehoek("A"), driehoek("B")], vrij))[0]!;
    const op = p.leden.map((l) => l.deel.contour.map((q) => draaiPunt(q, l.deel.b, l.deel.h, l.draai)).map((q) => [q.x + l.x, q.y + l.y] as [number, number]));
    for (const c of op) for (const [x, y] of c) expect(x >= -1e-6 && x <= 100 + 1e-6 && y >= -1e-6 && y <= 60 + 1e-6).toBe(true);
    expect(op.reduce((s, c) => s + Math.abs(oppervlak(c)), 0)).toBeCloseTo(6000, 6);
  });
});

describe("SM11, SM24 (g): pakUit", () => {
  it("een paar op het vel met gedraaid = true: twee delen met draai 90 en 270", () => {
    const p = paren(maakParen([driehoek("A"), driehoek("B")], vrij))[0]!;
    const uit = pakUit([{ deel: p, x: 10, y: 20, gedraaid: true }]);
    expect(uit.map((u) => u.draai).sort()).toEqual([270, 90]);
    expect(uit.every((u) => u.gedraaid && u.b === 60 && u.h === 100 && u.x === 10 && u.y === 20)).toBe(true);
    expect(uit.every((u) => u.paar === "paar:A+B")).toBe(true);
  });
  it("een gewoon deel blijft gelijk", () => {
    const d = driehoek("A");
    expect(pakUit([{ deel: d, x: 1, y: 2, gedraaid: false }])).toEqual([{ deel: d, x: 1, y: 2, b: 100, h: 60, draai: 0, gedraaid: false }]);
  });
  it("SM13: draaiPunt 0, 90, 180, 270", () => {
    const p = { x: 10, y: 5 };
    expect([0, 90, 180, 270].map((d) => draaiPunt(p, 100, 60, d as 0))).toEqual([{ x: 10, y: 5 }, { x: 55, y: 10 }, { x: 90, y: 55 }, { x: 5, y: 90 }]);
  });
});
