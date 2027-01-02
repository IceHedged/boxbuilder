// KC:RL1–KC:RL15: proeven van het reliëf (src/boxbuilder/kern/bouwstenen/relief.ts).
import { describe, expect, it } from "vitest";
import { begrens, begrensGroep, bewerkGroep, contouren, controleer, eilanden, groepMaat, kruisen, leesRelief, omtrek, oppervlak, randVan, sneden, splitsPad, verdeel, verdiept, type ReliefVorm } from "../src/boxbuilder/kern/bouwstenen/relief";

const basis = { x: 3, y: -2, l: 40, b: 30, draai: 17 };
const vormen: ReliefVorm[] = [{ ...basis, vorm: "cirkel" }, { ...basis, vorm: "rechthoek" }, { ...basis, vorm: "afgerond", straal: 6 }, { ...basis, vorm: "veelhoek", hoeken: 3 }, { ...basis, vorm: "veelhoek", hoeken: 6, straal: 3 }, { ...basis, vorm: "ster", hoeken: 12, binnen: 0.7 }];
const R = { x0: -50, y0: -40, x1: 50, y1: 40 };

describe("reliëf", () => {
  it.each(vormen)("KC:RL8: een gesloten oppervlak zonder gaten, vlak aan de rand ($vorm)", (v) => {
    const c = contouren(v), s = oppervlak(R, c, 1), P = (k: number) => [s.p[k * 3]!, s.p[k * 3 + 1]!] as [number, number], randen = new Map<string, number>(); let opp = 0;
    for (let t = 0; t < s.i.length; t += 3) {
      const q = [s.i[t]!, s.i[t + 1]!, s.i[t + 2]!] as const, [a, b, d] = [P(q[0]), P(q[1]), P(q[2])], o = ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) / 2;
      if (o <= 0) throw new Error("omgekeerde driehoek"); opp += o;
      for (let k = 0; k < 3; k++) { const x = q[k]!, y = q[(k + 1) % 3]!, id = `${Math.min(x, y)}-${Math.max(x, y)}`; randen.set(id, (randen.get(id) ?? 0) + 1); }
    }
    expect(opp).toBeCloseTo(8000, 1);
    const buiten = (k: number) => [Math.abs(Math.abs(P(k)[0]) - 50) < 1e-3, Math.abs(Math.abs(P(k)[1]) - 40) < 1e-3] as const;
    expect([...randen].filter(([id, n]) => { if (n === 2) return false; const [x, y] = id.split("-").map(Number) as [number, number]; return !((buiten(x)[0] && buiten(y)[0]) || (buiten(x)[1] && buiten(y)[1])); })).toEqual([]);
    for (let k = 0; k < s.p.length / 3; k++) if (s.p[k * 3 + 2]! > 0) expect(verdiept(P(k), c)).toBe(true);
    expect(s.diepst).toBeCloseTo(1, 5);
  });
  it("KC:RL5: een vorm blijft binnen het veld, 5 van de rand", () => {
    const o = omtrek(begrens({ vorm: "cirkel", x: 900, y: -900, l: 500, b: 20 }, { l: 100, b: 100 }));
    expect(o.x1).toBeCloseTo(45, 6); expect(o.y0).toBeCloseTo(-45, 6);
  });
  it("KC:RL6: deelpaden, ook relatief na z en met vlaggen zonder scheiding", () => {
    expect(splitsPad("m10 10 5 0 0 5zm20 0h4v4zM1 1a2 2 0 1110 10z")).toHaveLength(3);
    const r = leesRelief([{ d: "M0 0H40V20H0Zm10 5h5v5h-5z", transformaties: ["translate(5 5)"] }, { d: "M0 0L5 5" }], { width: "10mm", viewBox: "0 0 100 50" });
    expect(r).toMatchObject({ ok: true, l: 4, b: 2, overgeslagen: 1 }); if (r.ok) expect(r.paden).toHaveLength(2);
  });
  it("KC:RL7: een vorm in een vorm blijft hoog; KC:RL9: meldingen; KC:RL10: sneden", () => {
    const a = contouren({ vorm: "rechthoek", x: 0, y: 0, l: 40, b: 40 }), b = contouren({ vorm: "cirkel", x: 0, y: 0, l: 20, b: 20 }), c = contouren({ vorm: "cirkel", x: 20, y: 0, l: 20, b: 20 });
    expect([verdiept([15, 0], [...a, ...b]), verdiept([0, 0], [...a, ...b]), eilanden([...a, ...b])]).toEqual([true, false, 1]);
    expect([kruisen([...a, ...b]), kruisen([...a, ...c])]).toEqual([false, true]);
    expect(controleer(a, 1, 1)).toEqual(["plaatTeDun"]);
    expect(sneden(a, { l: 100, b: 80 })[0]).toEqual({ van: { x: 30, y: 60 }, naar: { x: 70, y: 60 } });
  });
  it("KC:RL13: verhoogd komt buiten de vorm omlaag; een stuk in een verdiepte vorm ligt gelijk met de plaat", () => {
    const groot = contouren({ vorm: "rechthoek", x: 0, y: 0, l: 40, b: 40 }), klein = contouren({ vorm: "cirkel", x: 0, y: 0, l: 20, b: 20 });
    const diepte = (s: ReturnType<typeof oppervlak>, x: number, y: number) => { let b = Infinity, d = 0; for (let k = 0; k < s.p.length; k += 3) { const a = Math.hypot(s.p[k]! - x, s.p[k + 1]! - y); if (a < b) { b = a; d = s.p[k + 2]!; } } return d; };
    const h = oppervlak(R, [], 1, 0.35, groot); expect([diepte(h, 0, 0), diepte(h, 19.9, 0), diepte(h, 23, 0)]).toEqual([-1, -1, 0]); expect(diepte(h, 20.7, 0)).toBeLessThan(0);
    const m = oppervlak(R, groot, 1, 0.35, klein); expect(diepte(m, 0, 0)).toBeCloseTo(0, 6); expect(diepte(m, 15, 0)).toBeCloseTo(1, 6);
    expect([controleer([], 1, 1, undefined, groot), controleer(groot, 2, 1, 1, klein), controleer(klein, 2, 1, 1, groot)]).toEqual([[], [], ["laagOnderHoog"]]);
    expect(verdeel([{ vorm: "cirkel", x: 0, y: 0, l: 9, b: 9, hoog: true }])).toMatchObject({ laag: [] });
  });
  it("KC:RL5: op een smal bord is de rand kleiner", () => expect([randVan(111), randVan(20), randVan(9.5)]).toEqual([5, 4, 2]));
  it("KC:RL15: een groep houdt haar verhoudingen en blijft binnen het veld", () => {
    const g: ReliefVorm[] = [{ vorm: "cirkel", x: -20, y: 0, l: 20, b: 20 }, { vorm: "afgerond", x: 20, y: 10, l: 20, b: 10, straal: 3, draai: 30 }], m = groepMaat(g), u = bewerkGroep(g, { schaal: 2, dx: 5 }), n = groepMaat(u);
    [n.l / m.l, n.b / m.b, n.x - m.x - 3, n.y - m.y + 2].forEach((v) => expect(v).toBeCloseTo(2, 1)); expect(u[1]!.straal).toBe(6);
    const k = groepMaat(begrensGroep(bewerkGroep(g, { schaal: 9, dx: 400 }), { l: 110, b: 210 })); expect(k.l).toBeCloseTo(100, 1); expect(k.x).toBeCloseTo(0, 1); expect(k.l / k.b).toBeCloseTo(m.l / m.b, 1);
    const r = groepMaat(bewerkGroep(bewerkGroep(g, { draai: 90 }), { draai: -90 })); expect(r.l).toBeCloseTo(m.l, 6);
  });
});
