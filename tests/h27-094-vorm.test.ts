// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap C, deel C1 (MT50): één vorm (VV1, VV2, V364) in
// `kern/bouwstenen/vorm.ts`. Eerst de punten van vóór de wijziging als vaste hash (G22: de halve maan, de duimuitsparing
// en de uitsnede van de inzet blijven bit-gelijk), dan de boogregel, `omtrekVan`, `verschuifOmtrek` en de voorbeelden
// van VV1 en VV2 met de echte functie.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Plaat } from "../src/boxbuilder/kern/bouwstenen/karton";
import { UITSNEDE, uitsnedeGeometrie, type Uitsnede } from "../src/boxbuilder/kern/bouwstenen/uitsnede";
import { BOOG_VV2, boogVan, omtrekLokaal, omtrekVan, verschuifOmtrek, verschuivingKan, zijdenVan, type Boogregel, type Punt, type Vorm } from "../src/boxbuilder/kern/bouwstenen/vorm";
import { duimuitsparing, halveMaan, randMaan } from "../src/boxbuilder/kern/bouwstenen/uitsparing";

/** G22: een hash van de getallen, bit voor bit (ook −0 telt). */
const hash = (x: unknown) => createHash("sha256").update(JSON.stringify(x, (_k, v) => (Object.is(v, -0) ? "-0" : v))).digest("hex").slice(0, 16);

const plaat = (lengte: number, breedte: number) => ({ code: "X", lengte, breedte, aantal: 1 }) as Plaat;

/** De gevallen van de halve maan en de duimuitsparing (GP3, V360). */
const MANEN: [string, () => unknown][] = [
  ["halveMaan 204 × 72, r 10", () => halveMaan(plaat(204, 72), 10)],
  ["halveMaan 204 × 72, r 30 (boven 17,2)", () => halveMaan(plaat(204, 72), 30)],
  ["halveMaan 204 × 72, r 14, midden 50", () => halveMaan(plaat(204, 72), 14, 50)],
  ["duimuitsparing 129,6 × 69,8", () => duimuitsparing(plaat(129.6, 69.8))],
  ["randMaan achter", () => randMaan(plaat(200.5, 127), 10, "achter")],
  ["randMaan voor", () => randMaan(plaat(200.5, 127), 10, "voor")],
  ["randMaan links", () => randMaan(plaat(200.5, 127), 14, "links")],
  ["randMaan rechts, midden 63,5", () => randMaan(plaat(200.5, 127), 10, "rechts", 63.5)],
];

const svgPunten: [number, number][] = [[-30, -15], [30, -15], [30, 5], [10, 15], [-30, 15]];
const vijfhoek: [number, number][] = [[-20, -12], [20, -12], [24, 6], [0, 18], [-24, 6]];

/** De gevallen van de uitsnede (IZ4–IZ8, K6, K10): elke vorm, liggend en staand, vinger, lippen, draai, svg. */
function uitsneden(): [string, Uitsnede, number][] {
  const uit: [string, Uitsnede, number][] = [];
  for (const vorm of ["rechthoek", "afgerond", "cirkel", "ovaal"] as const)
    for (const [stand, l, b] of [["liggend", 120, 40], ["staand", 40, 70]] as const)
      for (const soort of ["open", "lippen"] as const)
        for (const vinger of [false, true])
          for (const draai of [0, 30]) {
            const [L, B] = vorm === "cirkel" ? [Math.max(l, b), Math.max(l, b)] : [l, b];
            uit.push([`${vorm} ${stand} ${soort}${vinger ? " vinger" : ""} ${draai}°`, { vorm, x: 90, y: 60, l: L, b: B, soort, ...(vinger ? { vinger } : {}), ...(draai ? { draai } : {}) }, 34.5]);
          }
  // V145: een lage inzet (de lip wordt ingekort; het midden gaat eruit)
  for (const vorm of ["rechthoek", "afgerond", "cirkel", "ovaal"] as const) uit.push([`${vorm} laag`, { vorm, x: 70, y: 50, l: 80, b: 50, soort: "lippen" }, 12]);
  uit.push(["afgerond straal 2", { vorm: "afgerond", x: 70, y: 50, l: 80, b: 50, soort: "open", straal: 2 }, 34.5]);
  uit.push(["afgerond straal 12 lippen", { vorm: "afgerond", x: 70, y: 50, l: 80, b: 50, soort: "lippen", straal: 12 }, 34.5]);
  uit.push(["veelhoek", { vorm: "veelhoek", x: 70, y: 50, l: 48, b: 30, soort: "open", punten: vijfhoek }, 34.5]);
  uit.push(["veelhoek straal 3 draai 15", { vorm: "veelhoek", x: 70, y: 50, l: 48, b: 30, soort: "open", punten: vijfhoek, straal: 3, draai: 15 }, 34.5]);
  uit.push(["svg", { vorm: "veelhoek", x: 70, y: 50, l: 60, b: 30, soort: "open", punten: svgPunten, naam: "sleutel", bron: "svg" }, 34.5]);
  const voorwerp = { id: "flesje", naam: "Flesje", vorm: "afgerond" as const, l: 120, b: 40, h: 24 };
  uit.push(["voorwerp met speling", { vorm: "afgerond", x: 90, y: 60, l: 122, b: 42, soort: "lippen", voorwerp, speling: 1, vinger: true }, 34.5]);
  uit.push(["ovaal voorwerp staand", { vorm: "ovaal", x: 90, y: 60, l: 30, b: 50, soort: "lippen", voorwerp: { ...voorwerp, vorm: "ovaal", l: 28, b: 48 }, speling: 1.5 }, 34.5]);
  return uit;
}

describe("G22, V364: de punten van nu blijven bit-gelijk", () => {
  it("de halve maan en de duimuitsparing", () => {
    const h = Object.fromEntries(MANEN.map(([n, f]) => [n, hash(f())]));
    expect(h).toEqual(VAST_MAAN);
  });
  it("de uitsnede van de inzet (64 stukken)", () => {
    const h = Object.fromEntries(uitsneden().map(([n, u, hoogte]) => [n, hash(uitsnedeGeometrie(u, hoogte))]));
    expect(h).toEqual(VAST_UITSNEDE);
  });
});

/** G22: de hashes van vóór 0.9.4 (gemaakt met de code van 0.9.3). */
const VAST_MAAN: Record<string, string> = {
  "halveMaan 204 × 72, r 10": "69dc1288624a8547",
  "halveMaan 204 × 72, r 30 (boven 17,2)": "86e1b629061f4591",
  "halveMaan 204 × 72, r 14, midden 50": "1c77ef85b0b7a055",
  "duimuitsparing 129,6 × 69,8": "effe23e367a6ed55",
  "randMaan achter": "675517f40a8ee29d",
  "randMaan voor": "3e86586deff090e6",
  "randMaan links": "351a7c2b7498e792",
  "randMaan rechts, midden 63,5": "5a59afb81d6115f5",
};
const VAST_UITSNEDE: Record<string, string> = {
  "rechthoek liggend open 0°": "aa77560e8c7c9630",
  "rechthoek liggend open 30°": "883c57721d256976",
  "rechthoek liggend open vinger 0°": "7ddcd1916600d880",
  "rechthoek liggend open vinger 30°": "dc80343add2d403e",
  "rechthoek liggend lippen 0°": "b493d2ed2988fb22",
  "rechthoek liggend lippen 30°": "0d4716cf651d1cd9",
  "rechthoek liggend lippen vinger 0°": "e96e7851be9cefdb",
  "rechthoek liggend lippen vinger 30°": "faf4025a25f67d7e",
  "rechthoek staand open 0°": "4cffb660d5c203f5",
  "rechthoek staand open 30°": "cfc15884dabff128",
  "rechthoek staand open vinger 0°": "abfd97d29bcba304",
  "rechthoek staand open vinger 30°": "5a8e003c6d0bf77b",
  "rechthoek staand lippen 0°": "b853fca13a99fde3",
  "rechthoek staand lippen 30°": "7c42eac596df4436",
  "rechthoek staand lippen vinger 0°": "7bc88c4f411ff4f4",
  "rechthoek staand lippen vinger 30°": "c5ffe5932f923ef8",
  "afgerond liggend open 0°": "6820c555bbfffded",
  "afgerond liggend open 30°": "de341daa93068a1a",
  "afgerond liggend open vinger 0°": "3d411ae9e801ad0e",
  "afgerond liggend open vinger 30°": "549af4e9179aa542",
  "afgerond liggend lippen 0°": "7ecc65eb654ab908",
  "afgerond liggend lippen 30°": "3792f74f15e77fd8",
  "afgerond liggend lippen vinger 0°": "47644d4603fdd42d",
  "afgerond liggend lippen vinger 30°": "d393e9e7a7b2964a",
  "afgerond staand open 0°": "d76d6bd18865f3d0",
  "afgerond staand open 30°": "0201b135b5da6909",
  "afgerond staand open vinger 0°": "b580fc3c32807a47",
  "afgerond staand open vinger 30°": "ad3f914e7ac0eeac",
  "afgerond staand lippen 0°": "a406c5c2c13ee899",
  "afgerond staand lippen 30°": "4ef764e5031e4e49",
  "afgerond staand lippen vinger 0°": "bc4295e472d9ea1f",
  "afgerond staand lippen vinger 30°": "6a79446128eca5f9",
  "cirkel liggend open 0°": "225d7dc2f6e0cbc7",
  "cirkel liggend open 30°": "4c5fc8930e5742ad",
  "cirkel liggend open vinger 0°": "47fc794ad94030e8",
  "cirkel liggend open vinger 30°": "34f902e82ec22f57",
  "cirkel liggend lippen 0°": "733be7fb7909e89f",
  "cirkel liggend lippen 30°": "c26849c69d96593d",
  "cirkel liggend lippen vinger 0°": "477b919220a92ea7",
  "cirkel liggend lippen vinger 30°": "f4afba37e6e8594d",
  "cirkel staand open 0°": "578a6a2cb5078e1d",
  "cirkel staand open 30°": "67076fc70498a9f7",
  "cirkel staand open vinger 0°": "b2d7e3323c025bdc",
  "cirkel staand open vinger 30°": "a032aedd75d080c2",
  "cirkel staand lippen 0°": "e724eae674152264",
  "cirkel staand lippen 30°": "7aab8734e30a6212",
  "cirkel staand lippen vinger 0°": "633392cc517d7dec",
  "cirkel staand lippen vinger 30°": "0888f518e230f620",
  "ovaal liggend open 0°": "1a6ca8f4f093562d",
  "ovaal liggend open 30°": "a3c1e22c5a6e971c",
  "ovaal liggend open vinger 0°": "60245360d72bf7b4",
  "ovaal liggend open vinger 30°": "94ec40a9c6ddfd85",
  "ovaal liggend lippen 0°": "b094a8583579266f",
  "ovaal liggend lippen 30°": "94f33d517854e97c",
  "ovaal liggend lippen vinger 0°": "8a487efcb09f3eb5",
  "ovaal liggend lippen vinger 30°": "39c3001bc48f155c",
  "ovaal staand open 0°": "8fb2226dae30df0b",
  "ovaal staand open 30°": "37771c549251b7f0",
  "ovaal staand open vinger 0°": "74061aad2cb427c2",
  "ovaal staand open vinger 30°": "89cf5d7f399ae1b8",
  "ovaal staand lippen 0°": "895ce73ea0f9c025",
  "ovaal staand lippen 30°": "92df98ff207a5027",
  "ovaal staand lippen vinger 0°": "e969a5a3cc00c880",
  "ovaal staand lippen vinger 30°": "0db59fa0ff1e1c02",
  "rechthoek laag": "3dc4f05e9f216c3e",
  "afgerond laag": "5528688dd796f77a",
  "cirkel laag": "0fb00679f85da8f3",
  "ovaal laag": "72b51d1db96641b3",
  "afgerond straal 2": "e19c0f3821f74167",
  "afgerond straal 12 lippen": "3eb2b634a1151e27",
  "veelhoek": "3a8447698f80f2c2",
  "veelhoek straal 3 draai 15": "fa82b4ef5c407161",
  "svg": "52d06fabc79c10d1",
  "voorwerp met speling": "fd869a3608e47e59",
  "ovaal voorwerp staand": "5bddebff126dce7c",
};

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
/** Een getal zoals het document het schrijft: 2,99. */
const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
const zijdenLijst = (p: Punt[]) => p.map((a, i) => Math.hypot(p[(i + 1) % p.length]![0] - a[0], p[(i + 1) % p.length]![1] - a[1]));
const som = (x: number[]) => x.reduce((a, b) => a + b, 0);
const opp = (p: Punt[]) => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * a[1], 0) / 2;
const kader = (p: Punt[]): [number, number, number, number] => {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
};
const cirkel = (r: number, x = 0, y = 0): Vorm => ({ vorm: "cirkel", x, y, l: 2 * r, b: 2 * r });
const STUKKEN: Boogregel = { soort: "stukken", n: UITSNEDE.stukken };

describe("VV2: de boogregel", () => {
  it("VV2: een volle cirkel: n = de grootste van 36 en ⌈π ÷ asin(1,5 ÷ r)⌉; een straal ≤ 1,5 alleen de 10°", () => {
    for (const [r, n] of [[10, 36], [15, 36], [17.2, 36], [17.3, 37], [20, 42], [60, 126], [1, 36], [1.5, 36]] as const) expect(zijdenVan(2 * Math.PI, r, BOOG_VV2), `r ${r}`).toBe(n);
    // V364: een kwart: ten hoogste 10° en ten hoogste 3 per zijde
    expect(zijdenVan(Math.PI / 2, 5, BOOG_VV2)).toBe(9);
    expect(zijdenVan(Math.PI / 2, 60, BOOG_VV2)).toBe(Math.ceil(Math.PI / 2 / (2 * Math.asin(1.5 / 60))));
  });
  it("V364: de andere regels: 64 stukken per cirkel (IZ5) en stappen van 10° (GP3)", () => {
    expect(zijdenVan(2 * Math.PI, 15, STUKKEN)).toBe(64);
    expect(zijdenVan(Math.PI / 2, 15, STUKKEN)).toBe(16);
    expect(zijdenVan(Math.PI, 30, { soort: "graden", stap: 10 })).toBe(18);
  });
  it("boogVan: de eindpunten erbij; een halve boog in stappen van 10° heeft 19 punten, ook met r = 30 (V364)", () => {
    const b = boogVan([0, 0], 30, 0, Math.PI, { soort: "graden", stap: 10 });
    expect(b).toHaveLength(19);
    expect(b[0]).toEqual([30, 0]);
    expect(b[18]![0]).toBeCloseTo(-30, 9);
    expect(Math.max(...zijdenLijst(b).slice(0, -1))).toBeGreaterThan(3); // GP3 houdt 10°, ook als de zijde langer is
    const v = boogVan([0, 0], 30, 0, Math.PI, BOOG_VV2);
    expect(Math.max(...zijdenLijst(v).slice(0, -1))).toBeLessThanOrEqual(3 + 1e-9);
  });
  it("V364: de halve maan houdt 23 punten (19 boogpunten) ook met een straal boven 17,2", () => {
    const p = { code: "X", lengte: 204, breedte: 72, aantal: 1 } as Plaat;
    expect(halveMaan(p, 30).vorm).toHaveLength(23);
    expect(randMaan({ ...p, breedte: 127 }, 30, "links").vorm).toHaveLength(23);
  });
  it("VV1, V364: één functie: de uitsnede en de halve maan rekenen hun boog met boogVan uit vorm.ts", () => {
    for (const f of ["uitsnede.ts", "uitsparing.ts"]) {
      const bron = readFileSync(`src/boxbuilder/kern/bouwstenen/${f}`, "utf8");
      expect(bron, f).toMatch(/from "\.\/vorm"/);
      expect(bron, f).not.toMatch(/function boog\(|function ellips\(|g <= 180/);
    }
  });
});

describe("VV1, VV2: omtrekVan", () => {
  it("VV1: de cirkel Ø 30 midden op de wand B (204 × 72): midden 102, 36; van 87 tot 117 en van 21 tot 51; 36 punten", () => {
    const o = omtrekVan(cirkel(15, 102, 36), BOOG_VV2);
    expect(o).toHaveLength(36);
    const [x0, x1, y0, y1] = kader(o);
    for (const [a, b] of [[x0, 87], [x1, 117], [y0, 21], [y1, 51]] as const) expect(a).toBeCloseTo(b, 9);
    expect(rij("VV1")).toContain(`omvattende rechthoek 30 × 30, van 87 tot 117 en van 21 tot 51; de omtrek heeft ${o.length} punten`);
    expect(opp(o)).toBeGreaterThan(0); // tegen de klok in
  });
  it.each([[10, 36, "1,74"], [15, 36, "2,61"], [20, 42, "2,99"], [60, 126, "2,99"]] as const)("VV2: r = %d: %d zijden van %s", (r, n, z) => {
    const o = omtrekVan(cirkel(r), BOOG_VV2);
    expect(o).toHaveLength(n);
    const zs = zijdenLijst(o);
    expect(g(Math.max(...zs))).toBe(z);
    expect(Math.max(...zs) - Math.min(...zs)).toBeLessThan(1e-9);
    expect(Math.max(...zs)).toBeLessThanOrEqual(3);
    expect(rij("VV2")).toContain(`r = ${r}: ${n} zijden van ${z}`);
  });
  it("VV2, VV6: de ovaal 35,5 × 45 (liggend en staand): 48 zijden, omtrek 126,8", () => {
    for (const [l, b] of [[45, 35.5], [35.5, 45]] as const) {
      const o = omtrekVan({ vorm: "ovaal", x: 10, y: 20, l, b }, BOOG_VV2);
      expect(o).toHaveLength(48);
      expect(g(som(zijdenLijst(o)), 1)).toBe("126,8");
      const [x0, x1, y0, y1] = kader(o);
      expect(x1 - x0).toBeCloseTo(l, 9);
      expect(y1 - y0).toBeCloseTo(b, 9);
    }
    expect(rij("VV6")).toContain("de ovaal (48 zijden, VV2; omtrek 126,8)");
  });
  it("VV1: de rechthoek: 4 punten, tegen de klok in; gedraaid 90° is hij staand", () => {
    const o = omtrekVan({ vorm: "rechthoek", x: 50, y: 40, l: 60, b: 30 }, BOOG_VV2);
    expect(o).toEqual([[20, 25], [80, 25], [80, 55], [20, 55]]);
    const d = kader(omtrekVan({ vorm: "rechthoek", x: 50, y: 40, l: 60, b: 30, draai: 90 }, BOOG_VV2));
    expect(d[1] - d[0]).toBeCloseTo(30, 9);
    expect(d[3] - d[2]).toBeCloseTo(60, 9);
  });
  it("VV2: de afgeronde rechthoek: elke hoek een kwart in stappen van ten hoogste 10° en 3", () => {
    const o = omtrekVan({ vorm: "afgerond", x: 0, y: 0, l: 60, b: 30, straal: 5 }, BOOG_VV2);
    expect(o).toHaveLength(4 * 10);
    const [x0, x1, y0, y1] = kader(o);
    expect([x0, x1, y0, y1].map((x) => Math.round(x * 1e9) / 1e9)).toEqual([-30, 30, -15, 15]);
    // zonder eigen straal: 5 (V146, straalVan)
    expect(omtrekVan({ vorm: "afgerond", x: 0, y: 0, l: 60, b: 30 }, BOOG_VV2)).toEqual(o);
  });
  it("VV2, VV7: een vorm uit het SVG-pad houdt de punten van de parser (plus het midden)", () => {
    const v: Vorm = { vorm: "veelhoek", x: 100, y: 50, l: 60, b: 30, punten: svgPunten, naam: "sleutel", bron: "svg" };
    expect(omtrekVan(v, BOOG_VV2)).toEqual(svgPunten.map(([x, y]) => [x + 100, y + 50]));
    expect(omtrekLokaal(v, BOOG_VV2)).toEqual(svgPunten);
  });
  it("V364: met 64 stukken is omtrekVan precies de omtrek van de open uitsnede (dezelfde functie)", () => {
    for (const [, u, h] of uitsneden().filter(([, u]) => u.soort === "open" && !u.vinger && !u.voorwerp)) expect(omtrekVan(u, STUKKEN)).toEqual(uitsnedeGeometrie(u, h).omtrek);
  });
});

describe("V367, SPI2, VV3: verschuifOmtrek (een offset, ook voor een niet-bolle vorm)", () => {
  const rh: Punt[] = [[0, 0], [60, 0], [60, 30], [0, 30]];
  it("de rechthoek: +1 naar buiten, −3 naar binnen; de richting blijft", () => {
    expect(verschuifOmtrek(rh, 1)).toEqual([[-1, -1], [61, -1], [61, 31], [-1, 31]]);
    expect(verschuifOmtrek(rh, -3)).toEqual([[3, 3], [57, 3], [57, 27], [3, 27]]);
    // met de klok mee: hetzelfde, in dezelfde volgorde als de invoer
    const cw = [...rh].reverse();
    expect(verschuifOmtrek(cw, 1)).toEqual([[-1, 31], [61, 31], [61, -1], [-1, -1]]);
  });
  it("de cirkel (36 zijden): elke zijde 1 verder van het midden", () => {
    const o = omtrekVan(cirkel(15), BOOG_VV2);
    const u = verschuifOmtrek(o, 1);
    expect(u).toHaveLength(36);
    const apo = Math.cos(Math.PI / 36);
    for (const [x, y] of u) expect(Math.hypot(x, y)).toBeCloseTo(15 + 1 / apo, 9);
    for (let i = 0; i < 36; i++) {
      const a = u[i]!;
      const b = u[(i + 1) % 36]!;
      expect(Math.hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)).toBeCloseTo(15 * apo + 1, 9);
    }
    expect(opp(verschuifOmtrek(o, -3))).toBeLessThan(opp(o));
  });
  it("de L-vorm (een hoek groter dan 180°): de rechte randen evenwijdig verschoven en gesneden", () => {
    const L: Punt[] = [[0, 0], [40, 0], [40, 10], [10, 10], [10, 30], [0, 30]];
    expect(verschuifOmtrek(L, 1)).toEqual([[-1, -1], [41, -1], [41, 11], [11, 11], [11, 31], [-1, 31]]);
    expect(verschuifOmtrek(L, -1)).toEqual([[1, 1], [39, 1], [39, 9], [9, 9], [9, 29], [1, 29]]);
  });
  it("een punt dat dubbel staat of op een rechte lijn ligt, breekt niets", () => {
    const p: Punt[] = [[0, 0], [30, 0], [60, 0], [60, 30], [60, 30], [0, 30]];
    const u = verschuifOmtrek(p, 1);
    expect(u).toHaveLength(p.length);
    expect(u[1]).toEqual([30, -1]);
    for (const q of u) expect(q.every(Number.isFinite)).toBe(true);
  });
});

// Herstel na nakijken (deel C1): de regel van VV2 voor een SVG-vorm in de kern, de grens van een punt, een verschuiving
// die niet kan en een vorm van 0 × 0.
const kan = verschuivingKan;
/** De kleinste afstand van een punt tot de rand van een veelhoek. */
const totRand = (q: Punt, p: Punt[]) =>
  Math.min(
    ...p.map((a, i) => {
      const b = p[(i + 1) % p.length]!;
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy);
    }),
  );
/** Ligt q binnen de veelhoek p (even-oneven)? */
const binnen = (q: Punt, p: Punt[]) => {
  let in_ = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = [p[i]!, p[j]!];
    if (a[1] > q[1] !== b[1] > q[1] && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) in_ = !in_;
  }
  return in_;
};
/** Een ster met 5 punten van 36° (een pentagram), buitenstraal R, tegen de klok in. */
const ster = (R: number): Punt[] => {
  const ri = (R * Math.cos((72 * Math.PI) / 180)) / Math.cos((36 * Math.PI) / 180);
  return Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? ri : R;
    return [r * Math.cos(a), r * Math.sin(a)] as Punt;
  });
};

describe("VV2: een vorm uit het SVG-pad houdt bij BOOG_VV2 de punten van de parser (de kern bewaakt het)", () => {
  const rh: [number, number][] = [[-20, -10], [20, -10], [20, 10], [-20, 10]];
  const v: Vorm = { vorm: "veelhoek", bron: "svg", straal: 3, punten: rh, x: 0, y: 0, l: 40, b: 20 };
  it("met een straal: precies de 4 punten van de parser", () => {
    expect(omtrekVan(v, BOOG_VV2)).toEqual(rh);
    expect(omtrekVan({ ...v, x: 50, y: 20 }, BOOG_VV2)).toEqual(rh.map(([x, y]) => [x + 50, y + 20]));
    expect(omtrekLokaal(v, BOOG_VV2)).toEqual(rh);
  });
  it("de uitsnede van de inzet (64 stukken) en een veelhoek zonder bron houden hun afronding (V364, G22)", () => {
    expect(omtrekVan(v, { soort: "stukken", n: 64 }).length).toBeGreaterThan(4);
    expect(omtrekVan({ ...v, bron: undefined }, BOOG_VV2).length).toBeGreaterThan(4);
  });
});

describe("V367, SPI2, VV3: verschuifOmtrek kapt een scherpe punt af op 2 × |d|", () => {
  it("de smalle driehoek van het nakijken: geen punt meer op (300, −1)", () => {
    const p: Punt[] = [[0, 0], [100, 0], [0, 1]];
    const u = verschuifOmtrek(p, 1);
    for (const q of u) expect(totRand(q, p)).toBeLessThanOrEqual(2 + 1e-9);
    expect(u.length).toBe(4);
    // de punt bij (100, 0): twee punten, elk 2 van het hoekpunt en 1 van zijn rand
    expect(Math.hypot(u[1]![0] - 100, u[1]![1])).toBeCloseTo(2, 12);
    expect(Math.hypot(u[2]![0] - 100, u[2]![1])).toBeCloseTo(2, 12);
    expect(u[1]![1]).toBeCloseTo(-1, 12);
  });
  it("een ster met punten van 36°, +1 (V367): elk punt 1 tot 2 buiten de ster", () => {
    const s = ster(40);
    const u = verschuifOmtrek(s, 1);
    expect(u).toHaveLength(15);
    for (const q of u) {
      expect(binnen(q, s)).toBe(false);
      expect(totRand(q, s)).toBeGreaterThanOrEqual(1 - 1e-9);
      expect(totRand(q, s)).toBeLessThanOrEqual(2 + 1e-9);
    }
    expect(kan(s, 1)).toBe(true);
  });
  it("een ster met punten van 36°, −3 (SPI2): de punten naar binnen blijven het snijpunt (geen afkapping)", () => {
    const s = ster(40);
    const u = verschuifOmtrek(s, -3);
    expect(u).toHaveLength(10);
    for (const q of u) {
      expect(binnen(q, s)).toBe(true);
      expect(totRand(q, s)).toBeGreaterThanOrEqual(3 - 1e-9);
    }
    expect(kan(s, -3)).toBe(true);
    // een ster van R 15 wordt met −3 een kleinere ster (elke rand 3 verschoven); bij R 8 keren de randen om
    expect(kan(ster(15), -3)).toBe(true);
    expect(kan(ster(8), -3)).toBe(false);
  });
  it("een smalle inkeping, −3: de punt naar binnen wordt afgekapt en blijft in de vorm", () => {
    // de punt van de inkeping (30, 10) zonder grens: (30, 10 − 3 ÷ sin(3,8°)) ≈ (30, −35), buiten de vorm
    const p: Punt[] = [[0, 0], [60, 0], [60, 40], [32, 40], [30, 10], [28, 40], [0, 40]];
    const u = verschuifOmtrek(p, -3);
    expect(u).toHaveLength(8);
    for (const q of u) {
      expect(binnen(q, p)).toBe(true);
      expect(totRand(q, p)).toBeGreaterThanOrEqual(3 - 1e-9);
      expect(totRand(q, p)).toBeLessThanOrEqual(6 + 1e-9);
    }
  });
});

describe("SPI2, VV3: verschuivingKan herkent een verschuiving die niet kan", () => {
  const rh: Punt[] = [[0, 0], [10, 0], [10, 10], [0, 10]];
  it("de rechthoek 10 × 10: −4 kan, −8 niet (de randen keren om), +8 kan", () => {
    expect(kan(rh, -4)).toBe(true);
    expect(kan(rh, -8)).toBe(false);
    expect(kan([...rh].reverse(), -8)).toBe(false);
    expect(kan(rh, 8)).toBe(true);
  });
  it("een L-vorm met een arm van 10 breed: −4 kan, −6 niet", () => {
    const L: Punt[] = [[0, 0], [40, 0], [40, 10], [10, 10], [10, 30], [0, 30]];
    expect(kan(L, -4)).toBe(true);
    expect(kan(L, -6)).toBe(false);
  });
});

describe("verschuifOmtrek: een vorm van 0 × 0", () => {
  it("geeft een kopie terug, geen NaN; verschuivingKan zegt nee", () => {
    const p: Punt[] = [[1, 1], [1, 1], [1, 1]];
    const u = verschuifOmtrek(p, 1);
    expect(u).toEqual(p);
    expect(u).not.toBe(p);
    expect(kan(p, 1)).toBe(false);
  });
});
