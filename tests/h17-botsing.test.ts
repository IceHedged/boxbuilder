// X2 (plan 0.4), H17.6: botsingscontrole KB1–KB4 met de geometrie van DL-a, DL-b, DL-d, BT-a en BT-f
// (handgemaakt uit de formules van H17–H19; de templates zelf testen dit opnieuw in X3 en X7).
import { describe, expect, it } from "vitest";
import { botstNu, controleerBotsing, overlap } from "../src/boxbuilder/kern/botsing";
import { knip, rechthoekPoly, type P2 } from "../src/boxbuilder/kern/polygoon";
import { blokTussen, prismaBlok, type Blok3D, type Scharnier } from "../src/boxbuilder/kern/ruimte";

const graad = Math.PI / 180;
const doos = (id: string, a: [number, number, number], b: [number, number, number], groep = "deel") => blokTussen(id, id, groep, a, b);
const scharnier = (id: string, blokken: string[], punt: [number, number, number], as: [number, number, number], hoek: number): Scharnier => ({
  id,
  blokken,
  punt,
  as,
  hoek: hoek * graad,
  volgorde: 1,
});

describe("KB2: SAT", () => {
  it("overlap van twee rechthoeken; raken is geen botsing", () => {
    expect(overlap(rechthoekPoly(0, 0, 10, 10), rechthoekPoly(9, 0, 20, 10))).toBeCloseTo(1);
    expect(overlap(rechthoekPoly(0, 0, 10, 10), rechthoekPoly(10, 0, 20, 10))).toBeCloseTo(0);
    expect(overlap(rechthoekPoly(0, 0, 10, 10), rechthoekPoly(12, 0, 20, 10))).toBeLessThan(0);
  });
});

/** Bakkentoren (H17.1, L3): L-helften, stompe hoeken, scharnier in de achterhoek (−Sx/2, −Sy/2). */
function toren(Ab: number, Db: number, n: number, H: number) {
  const t = 2;
  const c = 1;
  const v = 1;
  const j = 1;
  const X = (Ab + c + 2 * t) / 2;
  const Z = (Db + c + 2 * t) / 2;
  const hb = (H - 2 * t - (n + 1) * v) / n;
  const blokken: Blok3D[] = [
    doos("A1", [-X, 0, -Z], [X, H, -Z + t]),
    doos("A2", [X - t, 0, -Z + t], [X, H, Z - t]),
    doos("B1", [-X, 0, Z - t], [X, H, Z]),
    doos("B2", [-X, 0, -Z + t], [-X + t, H, Z - t]),
  ];
  const binnen = rechthoekPoly(-X + t, -Z + t, X - t, Z - t);
  const driehoekA = knip(binnen, [-X, -Z], [X, Z], -1, j / 2);
  const driehoekB = knip(binnen, [-X, -Z], [X, Z], 1, j / 2);
  for (const [y0, y1, s] of [
    [0, t, "o"],
    [H - t, H, "d"],
  ] as const) {
    blokken.push(prismaBlok(`A${s}`, "DD", "helft", 1, driehoekA, y0, y1), prismaBlok(`B${s}`, "DD", "helft", 1, driehoekB, y0, y1));
  }
  const inB: string[] = ["B1", "B2", "Bo", "Bd"];
  for (let i = 1; i <= n; i++) {
    const y0 = t + v + (i - 1) * (hb + v);
    const id = `bak${i}`;
    if (i % 2 === 1) blokken.push(doos(id, [X - t - Ab, y0, -Z + t], [X - t, y0 + hb, -Z + t + Db], "bak"));
    else {
      blokken.push(doos(id, [-X + t, y0, Z - t - Db], [-X + t + Ab, y0 + hb, Z - t], "bak"));
      inB.push(id);
    }
  }
  // H17.1: helft B draait om de buitenribbe van de scharnierhoek, weg van A
  return { blokken, scharnieren: [scharnier("helftB", inB, [-X, 0, -Z], [0, -1, 0], 120)], driehoekA };
}

describe("KB: bakkentoren", () => {
  it("BT-a: vrij tot 120°, samen en apart (bewezen regel)", () => {
    const { blokken, scharnieren, driehoekA } = toren(117, 117, 5, 160);
    expect(driehoekA).toHaveLength(3);
    const r = controleerBotsing(blokken, scharnieren);
    expect(r.samen).toEqual({});
    expect(r.apart).toEqual({});
    expect(r.maxHoek).toEqual({ helftB: 120 });
    expect(r.meldingen).toEqual([]);
  });

  it("BT-f: rechthoekig 160 × 100, vrij tot 120°", () => {
    const { blokken, scharnieren } = toren(155, 95, 3, 160);
    const r = controleerBotsing(blokken, scharnieren);
    expect(r.samen).toEqual({});
    expect(r.apart).toEqual({});
  });

  it("fout: een bak aan één losse wand botst met de wand aan de open kant → melding", () => {
    // deur = alleen de linkerwand met een bak; de drie andere wanden staan vast
    const blokken = [
      doos("W1", [-61, 0, -61], [61, 100, -59]),
      doos("W2", [59, 0, -59], [61, 100, 61]),
      doos("W3", [-59, 0, 59], [59, 100, 61]),
      doos("D1", [-61, 0, -59], [-59, 100, 61]),
      doos("bak1", [-59, 3, -58], [58, 30, 58], "bak"),
    ];
    const r = controleerBotsing(blokken, [scharnier("deur", ["D1", "bak1"], [-61, 0, -61], [0, -1, 0], 120)]);
    expect(r.samen.bak1).toBeDefined();
    expect(r.samen.bak1!.met).toBe("W3");
    expect(r.meldingen).toEqual([{ code: "bak-een-wand", waarden: { deel: "bak1", hoek: r.samen.bak1!.hoek } }]);
  });
});

/** D3 (H18.2) in het vooraanzicht: x 0…L, y 0…H, z 0…W; scharnier links op hoogte a, as langs z. */
function kubus(hk: number) {
  const L = 114;
  const W = 114;
  const H = 114;
  const t = 2;
  const p = 0.2;
  const a = 14;
  const b = 100;
  const j = 1;
  const e = j / (2 * Math.cos(Math.atan((b - a) / L)));
  const kt = t + 2 * p;
  const front = (id: string, punten: P2[], z0: number, z1: number) => prismaBlok(id, id, id.startsWith("D") ? "deksel" : "bak", 2, punten, z0, z1);
  const bakVoor: P2[] = [
    [0, 0],
    [L, 0],
    [L, b - e],
    [0, a - e],
  ];
  const dekselVoor: P2[] = [
    [0, a + e],
    [L, b + e],
    [L, H],
    [0, H],
  ];
  const blokken: Blok3D[] = [
    doos("BA", [t, 0, t], [L - t, t, W - t], "bak"),
    doos("BL", [0, 0, t], [t, a - j / 2, W - t], "bak"),
    doos("BR", [L - t, 0, t], [L, b - j / 2, W - t], "bak"),
    front("BV", bakVoor, 0, t),
    front("BW", bakVoor, W - t, W),
    doos("KV", [t + p, t + p, t + p], [L - t - p, hk, t + p + kt], "kraag"),
    doos("KZ", [L - t - p - kt, t + p, t + p + kt], [L - t - p, hk, W - t - p - kt], "kraag"),
    doos("DT", [t, H - t, t], [L - t, H, W - t], "deksel"),
    doos("DL", [0, a + j / 2, t], [t, H, W - t], "deksel"),
    doos("DR", [L - t, b + j / 2, t], [L, H, W - t], "deksel"),
    front("DV", dekselVoor, 0, t),
    front("DW", dekselVoor, W - t, W),
  ];
  return { blokken, scharnieren: [scharnier("deksel", ["DT", "DL", "DR", "DV", "DW"], [0, a, 0], [0, 0, 1], 120)] };
}

describe("KB: D3 diagonale kubus", () => {
  it("DL-a: kraag 98 → vrij tot 120°", () => {
    const { blokken, scharnieren } = kubus(98);
    expect(controleerBotsing(blokken, scharnieren).samen).toEqual({});
  });

  it("DL-b: kraag 106 → botst bij 1°; rood in 3D vanaf 1° (KB3)", () => {
    const { blokken, scharnieren } = kubus(106);
    const r = controleerBotsing(blokken, scharnieren);
    expect(r.samen.KV).toMatchObject({ hoek: 1, scharnier: "deksel" });
    expect(botstNu(r, "KV", { deksel: 0 })).toBe(false);
    expect(botstNu(r, "KV", { deksel: 1 })).toBe(true);
    expect(r.meldingen).toEqual([]);
  });

  it("DL-b: kraag 100 (het voorstel, M3) is vrij; 103 botst", () => {
    const vrij = kubus(100);
    const botst = kubus(103);
    expect(controleerBotsing(vrij.blokken, vrij.scharnieren).samen).toEqual({});
    expect(controleerBotsing(botst.blokken, botst.scharnieren).samen.KV).toBeDefined();
  });
});

describe("KB: D2 diagonale deuren (bovenaanzicht)", () => {
  it("DL-d: S = 84, P_L = 0, P_R = 168 op 168 × 129 (L2): beide deuren vrij tot 110°, samen en apart", () => {
    const t = 2;
    const j = 1;
    const X = 84;
    const Z = 64.5;
    const Hm = 138;
    const S: P2 = [0, Z];
    const PL: P2 = [-X, -Z];
    const PR: P2 = [X, -Z];
    const binnen = rechthoekPoly(-X + t, -Z, X - t, Z - t);
    const deurL = knip(binnen, PL, S, 1, j / 2);
    const deurR = knip(binnen, PR, S, -1, j / 2);
    const midden = knip(knip(binnen, PL, S, -1, j / 2), PR, S, 1, j / 2);
    const blokken: Blok3D[] = [
      doos("korpus", [-X + t, t, -Z], [X - t, Hm - t, Z - t]),
      doos("LZ", [-X, 0, -Z], [-X + t, Hm, Z]),
      doos("LV", [-X + t, 0, Z - t], [-j / 2, Hm, Z]),
      doos("RZ", [X - t, 0, -Z], [X, Hm, Z]),
      doos("RV", [j / 2, 0, Z - t], [X - t, Hm, Z]),
    ];
    for (const [y0, y1, s] of [
      [0, t, "o"],
      [Hm - t, Hm, "d"],
    ] as const) {
      blokken.push(
        prismaBlok(`LD${s}`, "DD", "deur", 1, deurL, y0, y1),
        prismaBlok(`RD${s}`, "DD", "deur", 1, deurR, y0, y1),
        prismaBlok(`MD${s}`, "MD", "korpus", 1, midden, y0, y1),
      );
    }
    expect(deurL).toHaveLength(3);
    const r = controleerBotsing(blokken, [
      scharnier("deurL", ["LZ", "LV", "LDo", "LDd"], [-X, 0, -Z], [0, -1, 0], 110),
      scharnier("deurR", ["RZ", "RV", "RDo", "RDd"], [X, 0, -Z], [0, 1, 0], 110),
    ]);
    expect(r.samen).toEqual({});
    expect(r.apart).toEqual({});
    expect(r.maxHoek).toEqual({ deurL: 110, deurR: 110 });
  });
});
