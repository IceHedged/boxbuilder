// H5.1 (plan 0.8.3, E): samen plaatsen van schuine delen (SM1–SM20, SM24, SM26).
import { describe, expect, it } from "vitest";
import { draaiPunt, isSamengesteld, maakParen, pakUit, type PaarDeel, type SamengesteldDeel } from "../src/boxbuilder/kern/paren";
import { isConvex, isPolygoon, oppervlak } from "../src/boxbuilder/kern/polygoon";
import { opVel } from "../src/boxbuilder/kern/aftekenen";
import type { Plaat } from "../src/boxbuilder/kern/bouwstenen/karton";
import { grijsbordVellen } from "../src/boxbuilder/kern/kartonindeling";
import type { PapierDeel } from "../src/boxbuilder/kern/papier";
import { metParen, pakPapierUit } from "../src/boxbuilder/kern/samenplaatsen";
import type { Uitslagdeel } from "../src/boxbuilder/kern/uitslag";
import { tekenAftekening, type AftekenTeksten } from "../src/boxbuilder/teken/aftekentekening";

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

// ------------------------------------------------------------------ SM13–SM20, SM26: indeling en aftekening

const plaatDrie = (code: string): Plaat => ({ code, lengte: 100, breedte: 60, aantal: 1, dikte: 2, rol: "overig", vorm: [[0, 0], [100, 0], [0, 60]] }) as unknown as Plaat;
const teksten: AftekenTeksten = {
  titel: "t",
  vanafLinks: "",
  vanafBoven: "",
  controleblok: "C",
  details: "",
  recht: "recht",
  schuin: "schuin",
  inzetPunt: () => "",
  gedeeldeSnee: (as, w, d) => `${as} ${w} (${d})`,
  gedeeldeSchuin: (x1, y1, x2, y2, d) => `schuin ${x1} ${y1} ${x2} ${y2} (${d})`,
  snijSchuinNa: (a, b) => `eerst ${a} en ${b}, dan schuin`,
  inzetAantal: (n) => `${n}×`,
  legenda: [],
  getal: String,
  deelnaam: (l) => l,
};
/** Punt binnen een veelhoek (even-oneven-regel). */
const binnen = (p: { x: number; y: number }, poly: { x: number; y: number }[]) => {
  let in_ = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
};

describe("SM14, SM16–SM20, SM26: twee driehoeken op een vel grijsbord", () => {
  const g = grijsbordVellen([plaatDrie("T1"), plaatDrie("T2")]);
  const a = g.vellen[0]!.aftekening;

  it("SM14: één vel; de leden liggen in één omvattende rechthoek 100 × 60 (draai 0 en 180)", () => {
    expect(g.vellen).toHaveLength(1);
    expect(a.delen.map((d) => d.draai).sort()).toEqual([0, 180]);
    expect(a.delen.every((d) => d.paar === a.delen[0]!.paar && d.paar !== undefined)).toBe(true);
  });

  it("SM16, SM26: één gedeelde snee met as schuin en de twee labels", () => {
    const schuin = a.gedeeldeSneden.filter((s) => s.as === "schuin");
    expect(schuin).toHaveLength(1);
    expect(schuin[0]!.delen).toEqual(["T1", "T2"]);
    expect(Math.hypot(schuin[0]!.naar!.x - schuin[0]!.van!.x, schuin[0]!.naar!.y - schuin[0]!.van!.y)).toBeCloseTo(Math.hypot(100, 60), 6);
  });

  it("SM17, SM26: de SVG heeft één lijn voor de schuine snee (niet twee); SM20: de snijvolgorde", () => {
    const svg = tekenAftekening(a, teksten, "#ccc");
    expect(svg.match(/data-snee="schuin"/g)).toHaveLength(1);
    // geen enkele andere lijn loopt van hoek naar hoek over de diagonaal
    const lijnen = [...svg.matchAll(/<path d="M([\d.]+) ([\d.]+) L([\d.]+) ([\d.]+)" fill="none"[^>]*>/g)];
    const diagonaal = lijnen.filter((m) => m[1] !== m[3] && m[2] !== m[4]);
    expect(diagonaal).toHaveLength(1);
    expect(diagonaal[0]![0]).toContain('data-snee="schuin"');
    expect(svg).toContain("schuin 100 0 0 60 (T1, T2)");
    expect(svg).toContain("eerst T1 en T2, dan schuin");
  });

  it("SM19, SM26: elk label ligt binnen zijn eigen driehoek", () => {
    const svg = tekenAftekening(a, teksten, "#ccc");
    const vlakken = [...svg.matchAll(/<path d="([^"]+) Z" fill="#ccc"/g)].map((m) =>
      [...m[1]!.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((q) => ({ x: Number(q[1]), y: Number(q[2]) })),
    );
    expect(vlakken).toHaveLength(2);
    a.delen.forEach((d, i) => {
      const m = svg.match(new RegExp(`<text x="([\\d.]+)" y="([\\d.]+)"[^>]*>${d.label}</text>`))!;
      const p = { x: Number(m[1]), y: Number(m[2]) };
      expect(binnen(p, vlakken[i]!)).toBe(true);
      expect(binnen(p, vlakken[1 - i]!)).toBe(false);
    });
  });

  it("SM13, SM26: opVel met draai 180 en 270: de contour ligt binnen de omvattende rechthoek op het vel", () => {
    const u = a.delen[0]!.deel.uitslag!;
    for (const draai of [180, 270] as const) {
      const b = draai === 270 ? u.hoogte : u.breedte;
      const h = draai === 270 ? u.breedte : u.hoogte;
      const punten = u.contour.map((p) => opVel(p, u, 10, 20, draai));
      expect(punten.every((p) => p.x >= 10 - 1e-9 && p.x <= 10 + b + 1e-9 && p.y >= 20 - 1e-9 && p.y <= 20 + h + 1e-9)).toBe(true);
      // de hoeken van de omvattende rechthoek worden geraakt
      expect(Math.min(...punten.map((p) => p.x))).toBeCloseTo(10, 9);
      expect(Math.max(...punten.map((p) => p.y))).toBeCloseTo(20 + h, 9);
    }
  });

  it("SM21: samenPlaatsen = false geeft de indeling van 0.8.2 (los, met tussenruimte)", () => {
    const los = grijsbordVellen([plaatDrie("T1"), plaatDrie("T2")], undefined, { samenPlaatsen: false });
    const d = los.vellen.flatMap((v) => v.aftekening.delen);
    expect(d.every((x) => x.paar === undefined)).toBe(true);
    expect(los.vellen.flatMap((v) => v.aftekening.gedeeldeSneden).filter((s) => s.as === "schuin")).toEqual([]);
  });
});

describe("SM10, SM15: papier en linnen", () => {
  const papierDeel = (id: string, vouw = false): PapierDeel => {
    const contour = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 60 }];
    const uitslag: Uitslagdeel = {
      naam: id,
      laag: "buiten-bak",
      methode: "stuk",
      breedte: 100,
      hoogte: 60,
      contour,
      // een vouwlijn die op de schuine zijde uitkomt: die zijde is de rand van een omslag
      vouwlijnen: vouw ? [{ van: { x: 0, y: 30 }, naar: { x: 50, y: 30 } }] : [],
      hulpvouwen: [],
      naDrogenSnijden: [],
      flappen: [],
      looprichting: "x",
    };
    return { id, laag: "buiten-bak", naam: id, b: 100, h: 60, looprichting: "x", uitslag };
  };
  const past = () => true;

  it("SM15: twee driehoeken met looprichting x vormen een rechthoek (draai 180, B5)", () => {
    const uit = metParen([papierDeel("A"), papierDeel("B")], { velLooprichting: true, past });
    expect(uit.aantal).toBe(1);
    const s = uit.delen[0]!;
    expect([s.b, s.h, s.looprichting]).toEqual([100, 60, "x"]);
    expect(s.uitslag!.contour).toHaveLength(4);
    expect(s.paar!.leden.map((l) => l.draai)).toEqual([0, 180]);
  });

  it("SM10: een zijde waar een vouwlijn op uitkomt, doet niet mee: geen paar", () => {
    expect(metParen([papierDeel("A", true), papierDeel("B", true)], { velLooprichting: true, past }).aantal).toBe(0);
  });

  it("SM11: pakPapierUit geeft elk lid zijn eigen id en draai", () => {
    const s = metParen([papierDeel("A"), papierDeel("B")], { velLooprichting: true, past }).delen[0]!;
    const uit = pakPapierUit([{ id: s.id, deel: s, x: 5, y: 7, b: 100, h: 60, gedraaid: false }]);
    expect(uit.map((p) => [p.id, p.draai, p.x, p.y, p.paar])).toEqual([
      ["A", 0, 5, 7, s.id],
      ["B", 180, 5, 7, s.id],
    ]);
  });
});
