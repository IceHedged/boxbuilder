// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap C, deel C2 (MT50): het bekleden van een vrije opening
// als bouwsteen (VV3, V365, V383, BE4) en de richtlijn van een ingelezen vorm in de inzet (VV7, V368).
import { describe, expect, it } from "vitest";
import { gatFlappen, gatLijnen, vrijeOpening, vrijeOpeningFlap, vrijGatLijnen, VRIJE_OPENING, type VrijeOpening } from "../src/boxbuilder/kern/bouwstenen/opening";
import { leesSvgPad, svgVeelhoek } from "../src/boxbuilder/kern/svgpad";
import { BOOG_VV2, omtrekVan, type Punt, type Vorm } from "../src/boxbuilder/kern/bouwstenen/vorm";
import { strookRondom } from "../src/boxbuilder/kern/bekleding/vormen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { bc37 } from "../src/boxbuilder/kern/instructie/controle";
import type { Uitsnede } from "../src/boxbuilder/kern/bouwstenen/uitsnede";

const t = 2;
const o = 15;
type L = [Punt, Punt];
const lengte = ([a, b]: L) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** De plaats van een punt langs een gesloten omtrek (de booglengte vanaf het eerste punt) en zijn afstand tot de omtrek. */
function langs(omtrek: Punt[], p: Punt): { s: number; afstand: number; zijde: number } {
  let beste = { s: 0, afstand: Infinity, zijde: 0 };
  let s = 0;
  omtrek.forEach((a, i) => {
    const b = omtrek[(i + 1) % omtrek.length]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l * l)));
    const d = Math.hypot(a[0] + k * (b[0] - a[0]) - p[0], a[1] + k * (b[1] - a[1]) - p[1]);
    if (d < beste.afstand) beste = { s: s + k * l, afstand: d, zijde: i };
    s += l;
  });
  return beste;
}

/** Het punt van een inkeping op de rand: 1 verder dan haar buitenste eind (VV3: tot 1 van de rand). */
const opRand = ([van, naar]: L): Punt => {
  const l = lengte([van, naar]);
  return [naar[0] + (naar[0] - van[0]) / l, naar[1] + (naar[1] - van[1]) / l];
};

/** VV3: de inkepingen langs een gesloten boog: hun plaatsen langs de omtrek, gesorteerd. */
function plaatsen(omtrek: Punt[], inkepingen: L[]): number[] {
  return inkepingen.map((x) => langs(omtrek, opRand(x)).s).sort((a, b) => a - b);
}

const omtrekLengte = (p: Punt[]) => p.reduce((s, a, i) => s + Math.hypot(p[(i + 1) % p.length]![0] - a[0], p[(i + 1) % p.length]![1] - a[1]), 0);

/**
 * VV3: het papier in de opening valt in losse flappen uiteen: alle sneden in de opening (inkepingen, sneden, middensneden
 * en de binnenrand) vormen één samenhangend net (twee lijnen hangen samen als een eind van de een op de ander ligt).
 */
function eenNet(v: VrijeOpening): boolean {
  const br = v.binnenrand ?? [];
  const lijnen: L[] = [...v.inkepingen, ...v.sneden, ...v.middensneden, ...br.map((a, i) => [a, br[(i + 1) % br.length]!] as L)];
  const ouder = lijnen.map((_, i) => i);
  const wortel = (i: number): number => (ouder[i] === i ? i : (ouder[i] = wortel(ouder[i]!)));
  const op = (p: Punt, [a, b]: L) => {
    const l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
    const k = l2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l2)) : 0;
    return Math.hypot(a[0] + k * (b[0] - a[0]) - p[0], a[1] + k * (b[1] - a[1]) - p[1]) < 1e-5;
  };
  lijnen.forEach((a, i) =>
    lijnen.forEach((b, j) => {
      if (j > i && (op(a[0], b) || op(a[1], b) || op(b[0], a) || op(b[1], a))) ouder[wortel(i)] = wortel(j);
    }),
  );
  return new Set(lijnen.map((_, i) => wortel(i))).size === 1;
}

/** SV5: een SVG-pad (in mm) via de parser als vorm met bron "svg" (VV7). */
function svgVorm(d: string, w: number, h: number, x = 0, y = 0): Vorm {
  const r = leesSvgPad({ d, width: `${w}mm`, height: `${h}mm`, viewBox: `0 0 ${w} ${h}` });
  if (!r.ok) throw new Error(r.weigering.reden);
  const v = svgVeelhoek(r.waarde, w);
  if (!v.ok) throw new Error(v.weigering.reden);
  return { vorm: "veelhoek", bron: "svg", x, y, l: v.waarde.l, b: v.waarde.b, punten: v.waarde.punten };
}

describe("VV3: de flap van een vrije opening (V33, V44; BE4, V383)", () => {
  it("t + o, ten hoogste de helft van de kleinste zijde (V33) en t + de afstand tot de rand − 1 (V44)", () => {
    expect(vrijeOpeningFlap(30, t, o, 21)).toBe(15);
    expect(vrijeOpeningFlap(100, t, o, 21)).toBe(17);
    expect(vrijeOpeningFlap(100, t, o, 8)).toBe(9);
    // zonder afstand: geen grens V44
    expect(vrijeOpeningFlap(100, t, o)).toBe(17);
  });
  it("BE4: het gat van het plateau 122,5 × 42,5: bed flap 19 (diepte 4 + o, V33); door 17,25 (6 + 12,25 − 1, V383)", () => {
    const gat: Vorm = { vorm: "afgerond", x: 73.5, y: 58, l: 122.5, b: 42.5, straal: 5 };
    const bed = vrijeOpening(gat, t, o, { diepte: 4 });
    expect(bed.flap).toBe(19);
    const door = vrijeOpening(gat, t, o, { diepte: 6, plaat: { x0: 0, y0: 0, x1: 147, y1: 116 } });
    expect(door.flap).toBe(17.25);
    expect(vrijeOpeningFlap(42.5, t, o, 12.25, 6)).toBe(17.25);
  });
});

describe("VV3: het cirkelgat Ø 30 in de wand B (204 × 72)", () => {
  const cirkel: Vorm = { vorm: "cirkel", x: 102, y: 36, l: 30, b: 30 };
  const plaat = { x0: 0, y0: 0, x1: 204, y1: 72 };
  const v = vrijeOpening(cirkel, t, o, { plaat });
  const omtrek = omtrekVan(cirkel, BOOG_VV2);

  it("flap 15: de hele cirkel is flap; geen binnenrand", () => {
    expect(v.flap).toBe(15);
    expect(v.binnenrand).toBeUndefined();
  });
  it("de vouwlijn is de omtrek (36 zijden, VV2)", () => {
    expect(v.vouwlijnen).toHaveLength(36);
    expect(v.omtrek).toHaveLength(36);
    for (const [a] of v.vouwlijnen) expect(langs(omtrek, a).afstand).toBeLessThan(1e-6);
  });
  it("19 inkepingen, gelijk verdeeld (4,95 uit elkaar), elk 14 lang, loodrecht op de rand, tot 1 van de rand", () => {
    expect(v.inkepingen).toHaveLength(19);
    const L = omtrekLengte(omtrek);
    expect(L).toBeCloseTo(94.13, 2);
    const s = plaatsen(omtrek, v.inkepingen);
    for (let i = 1; i < s.length; i++) expect(s[i]! - s[i - 1]!).toBeCloseTo(L / 19, 5);
    expect(L / 19).toBeCloseTo(4.95, 2);
    for (const x of v.inkepingen) {
      expect(lengte(x)).toBeCloseTo(14, 5);
      const r = langs(omtrek, opRand(x));
      expect(r.afstand).toBeLessThan(1e-6);
      // loodrecht: de richting staat haaks op de zijde (of op de bissectrice in een hoekpunt)
      const a = omtrek[r.zijde]!;
      const b = omtrek[(r.zijde + 1) % omtrek.length]!;
      const cos = ((x[1][0] - x[0][0]) * (b[0] - a[0]) + (x[1][1] - x[0][1]) * (b[1] - a[1])) / (lengte(x) * Math.hypot(b[0] - a[0], b[1] - a[1]));
      expect(Math.abs(cos)).toBeLessThan(Math.sin((5 * Math.PI) / 180) + 1e-9);
      // van het midden (de diepte 15) naar de rand: loodrecht op een zijde van 2,61 ligt het eind ten hoogste een halve
      // zijde naast het midden
      expect(Math.hypot(x[0][0] - 102, x[0][1] - 36)).toBeLessThan(2.61 / 2 + 0.1);
    }
  });
  it("geen sneden naar hoeken (een cirkel heeft geen hoek); de middensnede verbindt de binnenste einden (V-voorstel)", () => {
    expect(v.sneden).toHaveLength(0);
    // de hele cirkel is flap: de binnenste einden van de 19 inkepingen liggen tot 1,3 naast het midden; een snede verbindt ze
    expect(v.middensneden).toHaveLength(19);
    for (const [a, b] of v.middensneden) for (const q of [a, b]) expect(Math.hypot(q[0] - 102, q[1] - 36)).toBeLessThan(2.61 / 2 + 0.1);
    expect(eenNet(v)).toBe(true);
  });
  it("VRIJE_OPENING: inkepingen om de 5, tot 1 van de rand; een boog: zijden ≤ 3 en ≤ 10°", () => {
    expect(VRIJE_OPENING).toEqual({ inkeping: 5, totRand: 1, boogZijde: 3, boogHoek: 10, svgAfwijking: 0.5, svgHoek: 45 });
  });
});

describe("VV3, VV6: het ovale venster 35,5 × 45 in KL1 (75,5 × 85), op 20 van elke rand", () => {
  const ovaal: Vorm = { vorm: "ovaal", x: 20 + 35.5 / 2, y: 20 + 45 / 2, l: 35.5, b: 45 };
  const v = vrijeOpening(ovaal, t, o, { plaat: { x0: 0, y0: 0, x1: 75.5, y1: 85 } });
  const omtrek = omtrekVan(ovaal, BOOG_VV2);
  it("flap min(17; 17,75; 21) = 17", () => expect(v.flap).toBe(17));
  it("48 zijden (omtrek 126,8), 26 inkepingen, 4,88 uit elkaar, elk 16 lang", () => {
    expect(v.vouwlijnen).toHaveLength(48);
    const L = omtrekLengte(omtrek);
    expect(L).toBeCloseTo(126.8, 1);
    expect(v.inkepingen).toHaveLength(26);
    const s = plaatsen(omtrek, v.inkepingen);
    for (let i = 1; i < s.length; i++) expect(s[i]! - s[i - 1]!).toBeCloseTo(L / 26, 5);
    expect(L / 26).toBeCloseTo(4.88, 2);
    for (const x of v.inkepingen) expect(lengte(x)).toBeCloseTo(16, 5);
    expect(v.sneden).toHaveLength(0);
  });
});

describe("VV3: rechte randen, hoeken en de binnenrand", () => {
  it("V365, G22: een rechthoek zonder draai houdt de lijnen van OP6", () => {
    const plaat = { x0: 0, y0: 0, x1: 100, y1: 60 };
    const v = vrijeOpening({ vorm: "rechthoek", x: 50, y: 30, l: 40, b: 20 }, t, o, { plaat });
    const gat = { x: 30, y: 20, l: 40, b: 20 };
    const op6 = gatLijnen(gat, gatFlappen(gat, t, o, plaat));
    expect(v.vouwlijnen).toEqual(op6.vouwlijnen);
    expect(v.sneden).toEqual(op6.sneden);
    expect(v.inkepingen).toEqual([]);
  });
  it("een gedraaide rechthoek: vier rechte flappen, vier sneden tot de hoek (V46), geen inkepingen", () => {
    const r: Vorm = { vorm: "rechthoek", x: 50, y: 50, l: 40, b: 30, draai: 30 };
    const v = vrijeOpening(r, t, o, {});
    const hoeken = omtrekVan(r, BOOG_VV2);
    expect(v.flap).toBe(15);
    expect(v.vouwlijnen).toHaveLength(4);
    expect(v.inkepingen).toHaveLength(0);
    expect(v.sneden).toHaveLength(4);
    // elke snede eindigt op een hoekpunt en ligt op de bissectrice: f ÷ sin(45°) lang
    for (const s of v.sneden) {
      expect(hoeken.some((h) => Math.hypot(h[0] - s[1][0], h[1] - s[1][1]) < 1e-6)).toBe(true);
      expect(lengte(s)).toBeCloseTo(15 * Math.SQRT2, 5);
    }
    // de binnenrand: de rechthoek 40 − 30 × 30 − 30 = 10 × 0 is een lijnstuk (de middenas): geen binnenrand, wel een
    // middensnede langs die as van 10, zodat de twee lange flappen los van elkaar komen
    expect(v.binnenrand).toBeUndefined();
    expect(v.middensneden).toHaveLength(1);
    expect(lengte(v.middensneden[0]!)).toBeCloseTo(10, 5);
    // de sneden en de middensnede samen scheiden alle flappen
    expect(eenNet(v)).toBe(true);
  });
  it("de staande ovaal 20 × 80 (f = 10, de helft van de kleinste zijde): de middensnede verbindt alle inkepingen", () => {
    const ovaal: Vorm = { vorm: "ovaal", x: 0, y: 0, l: 20, b: 80 };
    const v = vrijeOpening(ovaal, t, o, {});
    expect(v.flap).toBe(10);
    expect(v.binnenrand).toBeUndefined();
    expect(v.inkepingen.length).toBe(Math.ceil(omtrekLengte(omtrekVan(ovaal, BOOG_VV2)) / 5 - 1e-9));
    // elk binnenste eind van een inkeping ligt op de middensnede
    const einden = v.middensneden.flatMap(([a, b]) => [a, b]);
    for (const [binnen] of v.inkepingen) expect(einden.some((q) => Math.hypot(q[0] - binnen[0], q[1] - binnen[1]) < 1e-6)).toBe(true);
    expect(eenNet(v)).toBe(true);
  });
  it("met een binnenrand geen middensnede (het papier binnen de flappen gaat weg)", () => {
    const v = vrijeOpening({ vorm: "ovaal", x: 37.75, y: 42.5, l: 35.5, b: 45 }, t, o, { plaat: { x0: 0, y0: 0, x1: 75.5, y1: 85 } });
    expect(v.binnenrand).toBeDefined();
    expect(v.middensneden).toEqual([]);
  });
  it("de binnenrand: wat binnen de flappen ligt, wordt weggesneden (de rechthoek − 2f rondom)", () => {
    const r: Vorm = { vorm: "rechthoek", x: 0, y: 0, l: 60, b: 40, draai: 30 };
    const v = vrijeOpening(r, t, 5, {});
    expect(v.flap).toBe(7);
    const br = v.binnenrand!;
    const zijden = br.map((a, i) => lengte([a, br[(i + 1) % br.length]!])).sort((a, b) => a - b);
    expect(zijden).toHaveLength(4);
    [40 - 14, 40 - 14, 60 - 14, 60 - 14].forEach((z, i) => expect(zijden[i]).toBeCloseTo(z, 6));
    expect(v.middensneden).toEqual([]);
  });
  it("V365, G22: een rechthoek met een draai van 90°, 180° of 270° ligt langs de assen en houdt de lijnen van OP6", () => {
    const plaat = { x0: 0, y0: 0, x1: 100, y1: 80 };
    const staand = { x: 35, y: 20, l: 30, b: 40 };
    const op6 = gatLijnen(staand, gatFlappen(staand, t, o, plaat));
    for (const draai of [90, 270, -90]) {
      const v = vrijeOpening({ vorm: "rechthoek", x: 50, y: 40, l: 40, b: 30, draai }, t, o, { plaat });
      expect(v.vouwlijnen).toEqual(op6.vouwlijnen);
      expect(v.sneden).toEqual(op6.sneden);
      expect(v.inkepingen).toEqual([]);
      expect(v.middensneden).toEqual([]);
    }
    const liggend = { x: 30, y: 25, l: 40, b: 30 };
    const v180 = vrijeOpening({ vorm: "rechthoek", x: 50, y: 40, l: 40, b: 30, draai: 180 }, t, o, { plaat });
    expect(v180.sneden).toEqual(gatLijnen(liggend, gatFlappen(liggend, t, o, plaat)).sneden);
    // vrijGatLijnen: het gat (de omvattende rechthoek) met een rechthoek van 90° houdt OP6
    expect(vrijGatLijnen({ ...staand, vorm: { vorm: "rechthoek", x: 50, y: 40, l: 40, b: 30, draai: 90 } }, t, o, plaat)).toEqual(op6);
  });
  it("H19.4: een hoek groter dan 180° (het karton steekt in de opening) krijgt een inkeping op de bissectrice tot t van het hoekpunt", () => {
    // een L: vijf hoeken onder 180°, één erboven (in 0, 0)
    const l: Vorm = { vorm: "veelhoek", x: 0, y: 0, l: 40, b: 40, punten: [[-20, -20], [20, -20], [20, 0], [0, 0], [0, 20], [-20, 20]] };
    const v = vrijeOpening(l, t, 5, {});
    expect(v.flap).toBe(7);
    expect(v.vouwlijnen).toHaveLength(6);
    expect(v.inkepingen).toHaveLength(0);
    expect(v.sneden).toHaveLength(6);
    const naarHoek = v.sneden.filter((s) => l.punten!.some((h) => Math.hypot(h[0] - s[1][0], h[1] - s[1][1]) < 1e-6));
    expect(naarHoek).toHaveLength(5);
    const binnen = v.sneden.find((s) => !naarHoek.includes(s))!;
    // de inkeping ligt op de bissectrice (−1, −1) en stopt t van het hoekpunt
    expect(Math.hypot(binnen[1][0], binnen[1][1])).toBeCloseTo(t, 5);
    expect(binnen[1][0]).toBeCloseTo(binnen[1][1], 6);
    expect(binnen[1][0]).toBeLessThan(0);
    expect(Math.hypot(binnen[0][0], binnen[0][1])).toBeCloseTo(7 * Math.SQRT2, 5);
    // de binnenrand: de L 7 naar binnen
    expect(v.binnenrand).toBeDefined();
    const xs = v.binnenrand!.map((p) => p[0]);
    expect(Math.min(...xs)).toBeCloseTo(-13, 6);
  });
  it("een afgeronde rechthoek: rechte flappen langs de zijden, inkepingen in de bogen (n = ⌈boog ÷ 5⌉, ook op de aansluitingen)", () => {
    const gat: Vorm = { vorm: "afgerond", x: 73.5, y: 58, l: 122.5, b: 42.5, straal: 5 };
    const v = vrijeOpening(gat, t, o, { diepte: 4 });
    // een hoek van straal 5: 9 zijden (VV2: 10°), samen 7,85: n = 2, dus één inkeping in het midden en één op elke aansluiting
    expect(v.inkepingen).toHaveLength(4 * 3);
    expect(v.sneden).toHaveLength(0);
    for (const x of v.inkepingen) expect(lengte(x)).toBeCloseTo(19 - 1, 5);
    // de binnenrand: 122,5 − 38 × 42,5 − 38
    const xs = v.binnenrand!.map((p) => p[0]);
    const ys = v.binnenrand!.map((p) => p[1]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(84.5, 6);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(4.5, 6);
  });
  it("vrijGatLijnen: een gat zonder vorm en zonder omtrek houdt OP6; met een omtrek de lijnen van VV3", () => {
    const plaat = { x0: 0, y0: 0, x1: 204, y1: 72 };
    const gat = { x: 87, y: 21, l: 30, b: 30 };
    expect(vrijGatLijnen(gat, t, o, plaat)).toEqual(gatLijnen(gat, gatFlappen(gat, t, o, plaat)));
    const cirkel: Vorm = { vorm: "cirkel", x: 102, y: 36, l: 30, b: 30 };
    // 19 inkepingen en 19 middensneden
    const metVorm = vrijGatLijnen({ ...gat, vorm: cirkel }, t, o, plaat);
    expect(metVorm.vouwlijnen).toHaveLength(36);
    expect(metVorm.sneden).toHaveLength(38);
    const metOmtrek = vrijGatLijnen({ ...gat, omtrek: omtrekVan(cirkel, BOOG_VV2) }, t, o, plaat);
    expect(metOmtrek.vouwlijnen).toHaveLength(36);
    expect(metOmtrek.sneden).toHaveLength(38);
  });
  it("vrijGatLijnen: Gat.omtrek (de echte snijlijn, VV2) gaat voor de omtrek uit de vorm", () => {
    const plaat = { x0: 0, y0: 0, x1: 204, y1: 72 };
    const cirkel: Vorm = { vorm: "cirkel", x: 102, y: 36, l: 30, b: 30 };
    // een eigen omtrek: een achthoek (geen boog: zijden van 11,5)
    const acht = Array.from({ length: 8 }, (_, i) => [102 + 15 * Math.cos((i * Math.PI) / 4), 36 + 15 * Math.sin((i * Math.PI) / 4)] as Punt);
    const l = vrijGatLijnen({ x: 87, y: 21, l: 30, b: 30, vorm: cirkel, omtrek: acht }, t, o, plaat);
    expect(l.vouwlijnen).toHaveLength(8);
    expect(l.vouwlijnen.map(([a]) => a)).toEqual(vrijeOpening(acht, t, o, { plaat, kleinste: 30 }).omtrek);
  });
});

describe("VV3, VV7: een vrije opening uit een SVG-pad (de punten van de parser, SV5)", () => {
  // SV5: een boog uit de parser heeft zijden tot 2 × √(2 r × 0,5) en draait tot 2 acos(1 − 0,5 ÷ r) per punt; de VV2-grenzen
  // (3 en 10°) herkennen hem niet. Voorstel: een punt is een boogpunt als de cirkel door het punt en zijn buren ten hoogste
  // 0,5 van de zijden ernaast afwijkt (de tolerantie van SV5) en de rand er ten hoogste 45° draait.
  const cirkel = (D: number) => svgVorm(`M0 ${D / 2} A${D / 2} ${D / 2} 0 1 0 ${D} ${D / 2} A${D / 2} ${D / 2} 0 1 0 0 ${D / 2} Z`, D, D);
  for (const D of [30, 60]) {
    it(`een SVG-cirkel Ø ${D}: ⌈L ÷ 5⌉ inkepingen langs de hele omtrek, geen sneden naar hoeken`, () => {
      const vorm = cirkel(D);
      expect(vorm.punten!.some((p, i, r) => lengte([p, r[(i + 1) % r.length]!]) > 3)).toBe(true);
      const v = vrijeOpening(vorm, t, o, {});
      expect(v.flap).toBeCloseTo(Math.min(17, D / 2), 1);
      const L = omtrekLengte(v.omtrek);
      expect(v.inkepingen).toHaveLength(Math.ceil(L / 5 - 1e-9));
      expect(v.sneden).toEqual([]);
      const s = plaatsen(v.omtrek, v.inkepingen);
      for (let i = 1; i < s.length; i++) expect(s[i]! - s[i - 1]!).toBeCloseTo(L / v.inkepingen.length, 4);
      for (const x of v.inkepingen) expect(lengte(x)).toBeCloseTo(v.flap - 1, 5);
      // Ø 30: de flap is de halve kleinste zijde, geen binnenrand: de middensnede maakt elke flap los; Ø 60: een binnenrand
      if (D === 30) {
        expect(v.binnenrand).toBeUndefined();
        expect(eenNet(v)).toBe(true);
      } else expect(v.binnenrand).toBeDefined();
    });
  }
  it("een SVG-ovaal 20 × 80 (bogen A): alles boog, geen sneden", () => {
    const v = vrijeOpening(svgVorm("M0 40 A10 40 0 1 0 20 40 A10 40 0 1 0 0 40 Z", 20, 80), t, o, {});
    expect(v.sneden).toEqual([]);
    expect(v.inkepingen).toHaveLength(Math.ceil(omtrekLengte(v.omtrek) / 5 - 1e-9));
    expect(eenNet(v)).toBe(true);
  });
  it("een afgeronde rechthoek uit een SVG (60 × 40, r = 10): rechte flappen, inkepingen in de bogen, geen sneden", () => {
    const d = "M10 0 H50 A10 10 0 0 1 60 10 V30 A10 10 0 0 1 50 40 H10 A10 10 0 0 1 0 30 V10 A10 10 0 0 1 10 0 Z";
    const vorm = svgVorm(d, 60, 40);
    const v = vrijeOpening(vorm, t, 5, {});
    expect(v.flap).toBe(7);
    expect(v.sneden).toEqual([]);
    // een boog van r = 10 (15,7): ⌈15,7 ÷ 5⌉ = 4, dus 3 binnen de boog en één op elke aansluiting: 5 per hoek
    expect(v.inkepingen).toHaveLength(4 * 5);
    // geen inkeping langs een rechte zijde: elke inkeping komt op de rand in een hoek van 10 × 10 (de boog)
    for (const x of v.inkepingen) {
      const r = opRand(x);
      expect(Math.max(30 - Math.abs(r[0]), 20 - Math.abs(r[1]))).toBeLessThan(10 + 1e-6);
    }
    expect(v.binnenrand).toBeDefined();
  });
  it("een SVG met rechte zijden (het kruis): sneden naar de hoeken, inkepingen alleen op de bissectrice van de hoeken > 180°", () => {
    const v = vrijeOpening(svgVorm("M20 0 h20 v20 h20 v20 h-20 v20 h-20 v-20 h-20 v-20 h20 z", 60, 60), t, 5, {});
    expect(v.inkepingen).toEqual([]);
    expect(v.vouwlijnen).toHaveLength(12);
    expect(v.sneden).toHaveLength(12);
  });
  it("vrijGatLijnen met een SVG-vorm: dezelfde lijnen als vrijeOpening", () => {
    const vorm = cirkel(30);
    const g = vrijGatLijnen({ x: -15, y: -15, l: 30, b: 30, vorm }, t, o);
    const v = vrijeOpening(vorm, t, o, { kleinste: 30 });
    expect(g.sneden.length).toBe(v.inkepingen.length + v.middensneden.length);
  });
});

describe("VV3: de grenzen van de bouwsteen (OP3 en VV5 weigeren dit vooraf)", () => {
  it("een vorm groter dan de plaat: flap 0, de binnenrand is de omtrek zelf (niets buiten de omtrek), geen inkepingen", () => {
    expect(vrijeOpeningFlap(200, t, o, -50)).toBe(0);
    const v = vrijeOpening({ vorm: "cirkel", x: 50, y: 50, l: 200, b: 200 }, t, o, { plaat: { x0: 0, y0: 0, x1: 100, y1: 100 } });
    expect(v.flap).toBe(0);
    expect(v.inkepingen).toEqual([]);
    expect(v.sneden).toEqual([]);
    const xs = v.binnenrand!.map((p) => p[0]);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(-50 - 1e-6);
    expect(Math.max(...xs)).toBeLessThanOrEqual(150 + 1e-6);
  });
  it("een lege vorm (minder dan 3 punten of geen oppervlak): geen lijnen, flap 0", () => {
    for (const p of [[], [[0, 0], [10, 0]], [[0, 0], [10, 0], [20, 0]]] as Punt[][]) {
      const v = vrijeOpening(p, t, o, {});
      expect(v.flap).toBe(0);
      expect(v.vouwlijnen).toEqual([]);
      expect(v.inkepingen).toEqual([]);
      expect(v.sneden).toEqual([]);
      expect(v.middensneden).toEqual([]);
      expect(v.binnenrand).toBeUndefined();
    }
  });
});

describe("VV3 in de uitslag: de strook rondom met een vrij gat (bekleding/vormen.ts)", () => {
  const m = { Ho: 70, t, o, f: 10 };
  const gewoon = strookRondom("buiten", 200, 130, m)[0]!;
  it("een gat met een vorm (cirkel Ø 30): de omtrek is vouwlijn en gatrand, de inkepingen komen na het drogen", () => {
    const vorm: Vorm = { vorm: "cirkel", x: 100, y: 35, l: 30, b: 30 };
    const s = strookRondom("buiten", 200, 130, m, { openingen: [{ wand: "voor", z0: 20, z1: 50, x0: 85, x1: 115, vorm }] })[0]!;
    expect(s.contour).toEqual(gewoon.contour);
    expect(s.vouwlijnen.length).toBe(gewoon.vouwlijnen.length + 36);
    expect(s.gatRanden).toHaveLength(36);
    // 19 inkepingen en 19 middensneden
    expect(s.naDrogenSnijden.length).toBe(gewoon.naDrogenSnijden.length + 38);
    // de cirkel in de strook: x van rechts naar links (MD15), y naar beneden; het midden op 100 van de linkerrand van de wand voor
    const xs = s.gatRanden!.map((l) => l.van.x);
    const ys = s.gatRanden!.map((l) => l.van.y);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(30, 6);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(30, 6);
  });
  it("G22: een gat zonder vorm en een rechthoek zonder draai houden precies de lijnen van OP6", () => {
    const oud = strookRondom("buiten", 200, 130, m, { openingen: [{ wand: "voor", z0: 10, z1: 50, x0: 60, x1: 120 }] })[0]!;
    const rechthoek = strookRondom("buiten", 200, 130, m, { openingen: [{ wand: "voor", z0: 10, z1: 50, x0: 60, x1: 120, vorm: { vorm: "rechthoek", x: 90, y: 30, l: 60, b: 40 } }] })[0]!;
    expect(rechthoek).toEqual(oud);
    // V365: een draai van 180° (of 90° met l en b omgewisseld) ligt ook langs de assen
    const r180 = strookRondom("buiten", 200, 130, m, { openingen: [{ wand: "voor", z0: 10, z1: 50, x0: 60, x1: 120, vorm: { vorm: "rechthoek", x: 90, y: 30, l: 60, b: 40, draai: 180 } }] })[0]!;
    expect(r180).toEqual(oud);
    const r90 = strookRondom("buiten", 200, 130, m, { openingen: [{ wand: "voor", z0: 10, z1: 50, x0: 60, x1: 120, vorm: { vorm: "rechthoek", x: 90, y: 30, l: 40, b: 60, draai: 90 } }] })[0]!;
    expect(r90).toEqual(oud);
  });
});

describe("VV7 (V368): in de inzet toont het beeld \"uitsnede snijden\" van een ingelezen vorm de echte omtrek", () => {
  const o2 = voorbeeld("inzetEigen");
  const model = maakBeeldmodel(o2, berekenTemplate(o2), { camera: false }).model;
  const beeld = model.stappen.flatMap((s) => s.beelden).find((b) => (b.zin as unknown as { sleutel: string }).sleutel === "beeld.inzetUitsnedeSvg")!;
  const inhoud = o2.modulair!.ruimte.inhoud as Record<string, { module: { uitsnedes?: Uitsnede[] } }[]>;
  const u = inhoud["0.0"]![0]!.module.uitsnedes![0]!;

  it("het beeld bestaat (bron svg)", () => {
    expect(u.bron).toBe("svg");
    expect(beeld).toBeDefined();
  });
  it("geen omvattende rechthoek als richtlijn: geen lijn zo lang als l of b langs een as", () => {
    const zo = beeld.richtlijnen.filter((r) => {
      const d = [r.naar[0] - r.van[0], r.naar[2] - r.van[2]];
      return !r.ril && ((Math.abs(d[1]!) < 1e-6 && Math.abs(Math.abs(d[0]!) - u.l) < 0.6) || (Math.abs(d[0]!) < 1e-6 && Math.abs(Math.abs(d[1]!) - u.b) < 0.6));
    });
    expect(zo).toEqual([]);
  });
  it("de omtrek (de punten van de parser) is getekend: elke zijde is een richtlijn", () => {
    const n = u.punten!.length;
    const zijden = beeld.richtlijnen.filter((r) => !r.ril);
    expect(zijden.length).toBeGreaterThanOrEqual(n);
  });
  it("BC37: de maten x, y, l en b eindigen op een getekende lijn; x en y op de uiterste punten van de omtrek", () => {
    const fouten = bc37({ ...model, stappen: model.stappen.map((s) => ({ ...s, beelden: s.beelden.filter((b) => b === beeld) })) });
    expect(fouten).toEqual([]);
    // de punten van de omtrek: de korte zijden (niet de zijden van een omvattende rechthoek)
    const kort = (r: { van: number[]; naar: number[] }) => Math.hypot(r.naar[0]! - r.van[0]!, r.naar[2]! - r.van[2]!) < Math.min(u.l, u.b) - 1;
    const pts = beeld.richtlijnen.filter((r) => !r.ril && kort(r)).flatMap((r) => [r.van, r.naar]);
    const x = beeld.maten.find((m) => m.naam === "x")!;
    const y = beeld.maten.find((m) => m.naam === "y")!;
    expect(x.naar[0]).toBeCloseTo(Math.min(...pts.map((p) => p[0])), 6);
    // y: de voorrand (in de wereld: de grootste z, want z = breedte − v)
    expect(y.naar[2]).toBeCloseTo(Math.max(...pts.map((p) => p[2])), 6);
    expect(beeld.maten.map((m) => m.naam).sort()).toEqual(["b", "l", "x", "y"]);
  });
});
