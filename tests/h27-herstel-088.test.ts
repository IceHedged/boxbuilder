// Bouwplan 0.8.8, stap F (MT45): elke regel HS14–HS20 van 27.22 heeft een test die eerst rood was (op v0.8.7). De
// regels HS12 en HS13 (6.1) en de beelden die een beeldmodel nodig hebben, staan in `h27-herstel-088.zwaar.test.ts` en in
// de Playwright-tests (MT47). HS29: de gebruiker gaf geen bevindingen (akkoord STOP 2, 13 dec 2026).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { schotpapierUitstek } from "../src/boxbuilder/kern/bekleding/vormen";
import { flapVormen, gatFlappen, gatLijnen } from "../src/boxbuilder/kern/bouwstenen/opening";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { basisdoos, MODULAIR_MATEN } from "./helpers/composities";
import { gevouwenHoogte, inzetKaders, inzetMaten, inzetUitslag, straalVan, uitsnedeGeometrie, UITSNEDE, type Uitsnede } from "../src/boxbuilder/kern/bouwstenen/inzet";
import { inzetBlokken } from "../src/boxbuilder/kern/modulair/module/inzet";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const half = (x: number) => Math.abs(x * 2 - Math.round(x * 2)) < 1e-9;

describe("HS14: de straal in de uitsnede-editor", () => {
  it("straalVan: afgerond zonder eigen straal 5 (V146), veelhoek zonder eigen straal 0, een eigen straal blijft", () => {
    expect(straalVan({ vorm: "afgerond" })).toBe(UITSNEDE.straal);
    expect(straalVan({ vorm: "afgerond" })).toBe(5);
    expect(straalVan({ vorm: "veelhoek" })).toBe(0);
    expect(straalVan({ vorm: "afgerond", straal: 2 })).toBe(2);
    expect(straalVan({ vorm: "veelhoek", straal: 3 })).toBe(3);
    expect(straalVan({ vorm: "rechthoek" })).toBe(0);
  });
  it("de editor en de kern lezen de straal met dezelfde functie", () => {
    const editor = readFileSync("src/boxbuilder/ui/studio/Uitsnedeeditor.svelte", "utf8");
    expect(editor).toContain('data-uitsnede-veld="straal" value={straalVan(u)}');
    // VV1 (0.9.4): straalVan staat sinds 0.9.4 in vorm.ts (uitsnede.ts geeft haar door)
    const kern = ["uitsnede", "inzet", "vorm"].map((f) => readFileSync(`src/boxbuilder/kern/bouwstenen/${f}.ts`, "utf8")).join("");
    // geen eigen standaard naast straalVan
    expect(kern.match(/u\.straal \?\?/g) ?? []).toHaveLength(2);
    expect(kern).not.toMatch(/INZET\.straal\)/);
  });
  it("Magneetdoos met inzet: de uitsnede van 122 × 42 (afgerond, zonder eigen straal) wordt getekend met straal 5", () => {
    const z = berekenTemplate(voorbeeld("magneetInzet")).modulair!.inzetten![0]!;
    const uitsnede = z.uitsnedes[0]!;
    expect([uitsnede.l, uitsnede.b]).toEqual([122, 42]);
    expect(uitsnede.vorm).toBe("afgerond");
    expect(uitsnede.straal).toBeUndefined();
    expect(straalVan(uitsnede)).toBe(5);
    // de hoek van de omtrek is een boog van straal 5: geen punt van de omtrek ligt in de hoek van de omvattende rechthoek
    const g = uitsnedeGeometrie({ ...uitsnede, vinger: false, draai: 0, x: 0, y: 0 }, z.maten.hoogte).omtrek;
    const xs = g.map((p) => p[0]);
    const ys = g.map((p) => p[1]);
    const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
    const dichtst = Math.min(...g.map(([x, y]) => Math.hypot(x - x0, y - y0)));
    expect(dichtst).toBeCloseTo(5 * (Math.SQRT2 - 1), 1);
    expect(rij("HS14")).toContain("het veld toont 5 (was 0)");
  });
  it("IZ8: de controle van de binnenstraal gebruikt dezelfde straal (afgerond zonder straal: 5, geen melding)", () => {
    const cel = { lengte: 199.6, breedte: 129.6, hoogte: 69.8 };
    const u: Uitsnede = { vorm: "afgerond", x: 99, y: 64, l: 60, b: 30, soort: "open" };
    expect(inzetKaders(cel, {}, [u])).toEqual([]);
    expect(inzetKaders(cel, {}, [{ ...u, straal: 1 }]).map((x) => x.code)).toEqual(["inzetStraal"]);
    expect(inzetKaders(cel, {}, [{ ...u, vorm: "veelhoek", punten: [[-20, -10], [20, -10], [0, 10]] }])).toEqual([]);
  });
});

describe("HS15 (K7): elke maat op het vel vouwkarton is een veelvoud van 0,5", () => {
  const leeg = { lengte: 199.6, breedte: 129.6, hoogte: 69.8 };
  it("Lege basisdoos met inzet, hoogte 34,5: zijde 34; uitslag 266 × 196; lijmlip 12 × 33; de inzet 34,25 hoog", () => {
    const m = inzetMaten(leeg);
    expect(m.hoogte).toBe(34.5);
    expect(m.zijde).toBe(34);
    expect([m.uitslag.lengte, m.uitslag.breedte]).toEqual([266, 196]);
    expect([m.lijmlip.breedte, m.lijmlip.lengte]).toEqual([12, 33]);
    expect(gevouwenHoogte(m)).toBe(34.25);
  });
  it("Magneetdoos met inzet, hoogte 54,5: zijde 54; uitslag 306 × 216; van de zijde tot de tweede rillijn 54 + 108 = 162", () => {
    const z = berekenTemplate(voorbeeld("magneetInzet")).vouwkarton![0]!;
    expect(z.maten.hoogte).toBe(54.5);
    expect(z.maten.zijde).toBe(54);
    expect([z.uitslag.lengte, z.uitslag.breedte]).toEqual([306, 216]);
    expect(z.uitslag.plateau.y + z.uitslag.plateau.breedte).toBe(162);
  });
  it("elke maat van de uitslag en elke plaatsmaat is een veelvoud van 0,5; de som van de delen is het geheel", () => {
    for (const cel of [leeg, { lengte: 150.3, breedte: 99.9, hoogte: 41.3 }, { lengte: 120, breedte: 80.2, hoogte: 61 }]) {
      for (const hoogte of [undefined, 20.5, 27]) {
        const m = inzetMaten(cel, hoogte === undefined ? {} : { hoogte });
        const u = inzetUitslag(m, [{ vorm: "rechthoek", x: 40.3, y: 30.1, l: 30.3, b: 20.7, soort: "open" }]);
        for (const x of [m.zijde, m.tussenRil.lengte, m.tussenRil.breedte, u.lengte, u.breedte, m.lijmlip.lengte, u.plateau.x, u.plateau.y]) expect(half(x), `${x}`).toBe(true);
        expect(m.zijde + m.tussenRil.lengte + m.zijde).toBe(u.lengte);
        expect(m.zijde + m.tussenRil.breedte + m.zijde).toBe(u.breedte);
        for (const p of u.omtrek) for (const x of p) expect(half(x), `omtrek ${x}`).toBe(true);
        const s = u.uitsnedes[0]!;
        for (const x of [s.links, s.voor, s.l, s.b]) expect(half(x), `uitsnede ${x}`).toBe(true);
      }
    }
  });
  it("V204: een ander vouwkarton (d = 0,4): tussen de rillijnen 198,5 − 0,4 = 198,1 → 198; een plaatsmaat naar beneden, een uitsnede naar boven", () => {
    expect(rondKarton(198.5 - 0.4, "in")).toBe(198);
    const u = inzetUitslag(inzetMaten(leeg), [{ vorm: "rechthoek", x: 76.15, y: 64, l: 122.3, b: 42, soort: "open" }]).uitsnedes[0]!;
    // links: 76,15 − 61,15 = 15 (geen afronding); l: 122,3 → 122,5
    expect([u.links, u.l]).toEqual([15, 122.5]);
    const v = inzetUitslag(inzetMaten(leeg), [{ vorm: "rechthoek", x: 76.25, y: 64, l: 122, b: 42, soort: "open" }]).uitsnedes[0]!;
    expect(v.links).toBe(15); // 15,25 → 15
  });
  it("V205: het 3D-model toont de echte hoogte (zijde + d ÷ 2); de parameter hoogte van IZ7 blijft 34,5", () => {
    const m = inzetMaten(leeg);
    const blokken = inzetBlokken("inzet", "VK1", m, [], [0, 0, 0]);
    const top = Math.max(...blokken.map((b) => b.max[1]));
    expect(top).toBe(34.25);
    expect(m.hoogte).toBe(34.5);
  });
});

describe("HS20: de naam van de inzet", () => {
  it("het recept noemt de inzet met zijn code: geen 'onderdeel.' en geen 'rolkort.inzet' meer", () => {
    const bron = readFileSync("src/boxbuilder/kern/instructie/inzet.ts", "utf8");
    expect(bron).not.toContain("rolkort.inzet");
    expect(bron).not.toMatch(/`onderdeel\.\$\{z\.id\}`/);
    expect(bron).toContain("const naam = { naam: z.code };");
    expect(bron).toContain("const naam = { actie: z.code };");
  });
});

describe("HS16 (K9, O1, V206): een opening tot de bovenrand", () => {
  const toe = (o: Ontwerp, g: unknown, pad: string): Ontwerp => {
    const x = pasToe(o, g as Gereedschap, pad);
    if (isWeigering(x)) throw new Error(x.reden);
    return x;
  };
  const ontwerp = () => toe(toe(basisdoos(MODULAIR_MATEN[0]!, "o1"), { soort: "niveau" }, "0.0.0"), { soort: "lade", kant: "voor" }, "0.0.1");
  it("de flappen van het gat 240 × 51,5: boven 0 (was 1), onder, links en rechts 17 (t + o); de zijflappen met een verstek van 45°", () => {
    // in de strook loopt y omlaag: "onder" van het gat is de bovenrand van de wand
    const gat = { x: 2, y: 0, l: 240, b: 51.5 };
    const f = gatFlappen(gat, 2, 15, { x0: -Infinity, y0: 0, x1: Infinity, y1: 102 });
    expect(f).toEqual({ onder: 0, boven: 17, links: 17, rechts: 17, verstek: "onder" });
    const v = flapVormen(gat, f);
    const verwacht = [[2, 51.5], [2, 0], [19, 17], [19, 51.5 - 17 * (51.5 / 240)]];
    v.links.forEach((p, i) => p.forEach((x, j) => expect(x).toBeCloseTo(verwacht[i]![j]!, 5)));
    const l = gatLijnen(gat, f);
    // geen vouwlijn aan de rand zonder flap, en geen snede langs die rand (daar houdt het vel op)
    expect(l.vouwlijnen).toHaveLength(3);
    expect(l.sneden).toContainEqual([[2, 0], [19, 17]]);
    expect(l.sneden).toContainEqual([[242, 0], [225, 17]]);
    expect(l.sneden.some(([a, b]) => a[1] === 0 && b[1] === 0)).toBe(false);
  });
  it("het buitenvel: boven de opening geen omslag; het gat loopt tot de bovenrand van het vel (y = t + o = 17)", () => {
    const o = ontwerp();
    const r = berekenTemplate(o);
    const v = uitslagenPerVlak(o, r.bekleding, r.blokken).find((x) => x.vlak.id === "bak.buiten")!;
    const u = v.opties[0]!.delen[0]!.uitslag!;
    // de voorwand ligt op de strook van 403 tot 647 (de hoeken); de omslag (y < 17) houdt daar op
    const i = u.contour.findIndex((p) => p.x === 403 && p.y === 17);
    expect(i).toBeGreaterThanOrEqual(0);
    expect(u.contour[i + 1]).toEqual({ x: 647, y: 17 });
    // de vouwlijnen van de bovenrand (y = 15 en y = 17) lopen niet over de opening
    for (const l of u.vouwlijnen.filter((x) => x.van.y === x.naar.y && (x.van.y === 17 || x.van.y === 15))) {
      const [a, b] = [Math.min(l.van.x, l.naar.x), Math.max(l.van.x, l.naar.x)];
      expect(b <= 405 + 1e-6 || a >= 645 - 1e-6, `${a}–${b}`).toBe(true);
    }
    // het verstek van 45° van elke zijflap
    expect(u.naDrogenSnijden).toContainEqual({ van: { x: 405, y: 17 }, naar: { x: 422, y: 34 } });
  });
});

describe("HS18 (I-5, V208): het vel van een aanslag met uitstek volgt de plaat", () => {
  it("Doos met luikjes met magneet, AS1: 72 lang; 18 breed langs de strook, 52 over de 20 van het uitstek", () => {
    const r = berekenTemplate(voorbeeld("luikjesMagneet"));
    const s = r.bekleding.find((v) => v.id === "deurtje.aanslag")!.extra!.schotten![0]!;
    expect(s).toEqual({ code: "AS1", lengte: 72, breedte: 52, aantal: 1, uitstek: { van: 26, tot: 46, strook: 18 } });
    const u = schotpapierUitstek("buiten", s.lengte, s.breedte, 2, s.uitstek!);
    const xs = u.contour.map((p) => p.x);
    const ys = u.contour.map((p) => p.y);
    expect([Math.max(...xs), Math.max(...ys)]).toEqual([72, 52]);
    // de breedte op elke plaats langs de lengte
    const breedte = (x: number) => (x > 26 && x < 46 ? 52 : 18);
    for (const p of u.contour) expect(p.y <= breedte(p.x) + 1e-9 || p.x === 26 || p.x === 46, `${p.x},${p.y}`).toBe(true);
    // een snede in elke binnenhoek, tot de plaat (de rand van de strook, 8)
    expect(u.sneden).toEqual([{ van: { x: 26, y: 18 }, naar: { x: 26, y: 8 } }, { van: { x: 46, y: 18 }, naar: { x: 46, y: 8 } }]);
    // de flappen van 8 aan de korte einden (SC4)
    // (V1000: met het strookje van 8 × 2 op de rand uitgesneden: elke flap zijn eigen stuk vouwlijn)
    for (const x of [8, 64]) for (const [y0, y1] of [[0, 8], [10, 18]]) expect(u.vouwlijnen).toContainEqual({ van: { x, y: y0 }, naar: { x, y: y1 } });
    for (const p of [[0, 8], [8, 8], [8, 10], [0, 10], [72, 8], [64, 8], [64, 10], [72, 10]]) expect(u.contour).toContainEqual({ x: p[0], y: p[1] });
  });
  it("zonder magneet blijft het vel een rechthoek (geen uitstek)", () => {
    const r = berekenTemplate(voorbeeld("luikjes"));
    const s = r.bekleding.find((v) => /^deurtje\d*\.aanslag$/.test(v.id))!.extra!.schotten![0]!;
    expect(s.uitstek).toBeUndefined();
  });
});

describe("HS13 (K-8): in het contactblad valt het paginanummer niet over de pagina", () => {
  const script = readFileSync("scripts/contact-085.cjs", "utf8");
  it("elke tegel is hoger dan de pagina (840): het nummer staat in een strook eronder", () => {
    expect(script).toMatch(/const STROOK = \d+;/);
    expect(Number(/const STROOK = (\d+);/.exec(script)?.[1] ?? 0)).toBeGreaterThanOrEqual(28);
    expect(script).toContain("height:${840 + STROOK}px");
    expect(script).toContain("height: 2 * (840 + STROOK)");
  });
});

describe("HS19 (K6, W10): V100 is gesloten na drie pogingen, met de reden in het regeldocument", () => {
  const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
  const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
  it("de regel HS19 noemt de sluiting, de drie pogingen en het voorstel voor 0.9; V220 is vervallen", () => {
    expect(rij("HS19")).toContain("Gesloten (stap F, 13 dec 2026; K6, W10): niet gebouwd; stap 3 blijft zoals in 0.8.7 (8 beelden).");
    for (const t of ["(1)", "(2)", "(3)", "BC2b + 1 (26 → 27)", "91 ontwerpen met BC23", "Voorstel voor 0.9"]) expect(rij("HS19")).toContain(t);
    expect(rij("V220")).toContain("vervallen");
  });
});
