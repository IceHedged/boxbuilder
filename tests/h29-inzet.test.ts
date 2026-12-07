// H29 (bouwplan 0.8.7, stap D, MT27): de gevouwen inzet, de bouwsteen. Elke regel met het voorbeeld uit het
// regeldocument (29.2–29.5). De inzet en de steun delen geen code (G12): de bouwsteen gebruikt de schotten niet.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INZET, inzetHoogte, inzetKaders, inzetMaten, inzetUitslag, zelfKruisend, type Uitsnede } from "../src/boxbuilder/kern/bouwstenen/inzet";

// De cellen van de voorbeelden (MR1): Lege basisdoos 200 × 130 × 70, Magneetdoos 200 × 110 × 70.
const leeg = { lengte: 199.6, breedte: 129.6, hoogte: 69.8 };
const magneet = { lengte: 199.6, breedte: 109.6, hoogte: 69.8 };
const r2 = (x: number) => Math.round(x * 100) / 100;

describe("IZ1, IZ2: één stuk vouwkarton, niet bekleed", () => {
  it("de standaard: vouwkarton 0,5 dik, speling 0,5 per zijde, lijmlip 12", () => {
    expect([INZET.dikte, INZET.speling, INZET.lijmlip]).toEqual([0.5, 0.5, 12]);
  });
  it("G12: de bouwsteen van de inzet gebruikt de schotten (de steun) niet", () => {
    const bron = readFileSync("src/boxbuilder/kern/bouwstenen/inzet.ts", "utf8");
    expect(bron).not.toMatch(/schotten|steun/);
  });
});

describe("IZ3 (V142, V143): de maten van de Lege basisdoos", () => {
  const m = inzetMaten(leeg);
  it("plateau 198,5 × 128,5, hoogte 34,5 (IZ7)", () => {
    expect([m.plateau.lengte, m.plateau.breedte, m.hoogte]).toEqual([198.5, 128.5, 34.5]);
  });
  it("tussen de rillijnen 198 × 128; zijde 34,25; uitslag 266,5 × 196,5", () => {
    expect([m.tussenRil.lengte, m.tussenRil.breedte, m.zijde]).toEqual([198, 128, 34.25]);
    expect([m.uitslag.lengte, m.uitslag.breedte]).toEqual([266.5, 196.5]);
  });
  it("lijmlip 12 × 33,25", () => {
    expect([m.lijmlip.breedte, m.lijmlip.lengte]).toEqual([12, 33.25]);
  });
  it("de speling is vrij te geven (MD18): speling 1,0 geeft plateau 197,5 × 127,5", () => {
    const n = inzetMaten(leeg, { speling: 1 });
    expect([n.plateau.lengte, n.plateau.breedte]).toEqual([197.5, 127.5]);
  });
});

describe("IZ7 (V144): de hoogte van het plateau", () => {
  it("zonder voorwerp: de helft van de cel, naar beneden op 0,5", () => {
    expect(inzetHoogte(69.8)).toBe(34.5);
  });
  it("met lippen: het flesje van 24 hangt half in het plateau: 69,8 − 12 − 3 = 54,8 → 54,5", () => {
    expect(inzetHoogte(69.8, [{ h: 24, lippen: true }])).toBe(54.5);
  });
  it("open uitsnedes: de helft van de cel; meer uitsnedes met lippen: de laagste", () => {
    expect(inzetHoogte(69.8, [{ h: 24, lippen: false }])).toBe(34.5);
    expect(inzetHoogte(69.8, [{ h: 24, lippen: true }, { h: 40, lippen: true }])).toBe(46.5);
  });
  it("vastgezet (MD18, B15): de hoogte van de gebruiker", () => {
    expect(inzetMaten(magneet, { hoogte: 40 }).hoogte).toBe(40);
  });
});

describe("IZ13: kaders", () => {
  it("plateau ten minste 40 × 40: een vak van 40,6 breed geeft 39,5", () => {
    expect(inzetKaders({ lengte: 100, breedte: 40.6, hoogte: 69.8 }).map((x) => x.code)).toContain("inzet-plateau");
    expect(inzetKaders(leeg)).toEqual([]);
  });
  it("hoogte ten minste 10 en ten hoogste de cel − 3", () => {
    expect(inzetKaders(magneet, { hoogte: 67 }).map((x) => x.code)).toEqual(["inzet-hoog"]);
    expect(inzetKaders(magneet, { hoogte: 66.8 })).toEqual([]);
    expect(inzetKaders(magneet, { hoogte: 9.5 }).map((x) => x.code)).toEqual(["inzet-laag"]);
    expect(inzetKaders({ lengte: 100, breedte: 100, hoogte: 12 }).map((x) => x.code)).toContain("inzet-laag");
  });
  it("IZ7: een voorwerp in een open uitsnede dat het deksel raakt (h + 3 > de cel): melding met remedie", () => {
    const u: Uitsnede = { vorm: "rechthoek", x: 99, y: 64, l: 72, b: 52, soort: "open", voorwerp: { id: "v", naam: "doosje", vorm: "rechthoek", l: 70, b: 50, h: 70 } };
    expect(inzetKaders(leeg, {}, [u]).map((x) => x.code)).toEqual(["inzet-voorwerpHoog"]);
  });
});

describe("IZ3, IZ9, IZ15: de uitslag", () => {
  const m = inzetMaten(leeg);
  const u = inzetUitslag(m);
  it("de omtrek is één gesloten lijn zonder kruising, binnen 266,5 × 196,5", () => {
    expect(u.omtrek.length).toBeGreaterThan(8);
    expect(zelfKruisend(u.omtrek)).toBe(false);
    const xs = u.omtrek.map((p) => p[0]);
    const ys = u.omtrek.map((p) => p[1]);
    expect([r2(Math.min(...xs)), r2(Math.max(...xs)), r2(Math.min(...ys)), r2(Math.max(...ys))]).toEqual([0, 266.5, 0, 196.5]);
  });
  it("de rillijnen: de vier randen van het plateau (198 × 128) en de vier lijmlippen", () => {
    expect(u.ril.length).toBe(8);
    const plateau = u.ril.slice(0, 4).map((l) => r2(Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1])));
    expect(plateau.sort((a, b) => a - b)).toEqual([128, 128, 198, 198]);
    for (const l of u.ril.slice(4)) expect(r2(Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]))).toBe(33.25);
  });
  it("de plateau-rechthoek in de uitslag ligt op (34,25; 34,25)", () => {
    expect([u.plateau.x, u.plateau.y, u.plateau.lengte, u.plateau.breedte]).toEqual([34.25, 34.25, 198, 128]);
  });
  it("een open rechthoek (stap D): de snijlijn in het plateau, met twee plaatsmaten vanaf de rillijnen (V148)", () => {
    const fles: Uitsnede = { vorm: "rechthoek", x: 99, y: 64, l: 122, b: 42, soort: "open" };
    const v = inzetUitslag(m, [fles]);
    expect(v.uitsnedes.length).toBe(1);
    const s = v.uitsnedes[0]!;
    expect([s.links, s.voor, s.l, s.b]).toEqual([38, 43, 122, 42]);
    expect(zelfKruisend(s.omtrek)).toBe(false);
    const xs = s.omtrek.map((p) => p[0]);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([34.25 + 38, 34.25 + 160]);
  });
  it("INV8 (IZ15): een uitsnede buiten het plateau of te dicht bij de rillijn (< 6) geeft een melding", () => {
    expect(inzetKaders(leeg, {}, [{ vorm: "rechthoek", x: 99, y: 64, l: 122, b: 42, soort: "open" }])).toEqual([]);
    expect(inzetKaders(leeg, {}, [{ vorm: "rechthoek", x: 30, y: 64, l: 50, b: 42, soort: "open" }]).map((x) => x.code)).toEqual(["inzet-uitsnedeRand"]);
  });
  it("zelfKruisend herkent een acht", () => {
    expect(zelfKruisend([[0, 0], [10, 10], [10, 0], [0, 10]])).toBe(true);
  });
});
