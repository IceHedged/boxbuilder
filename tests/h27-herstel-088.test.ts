// Bouwplan 0.8.8, stap F (MT45): elke regel HS14–HS20 van 27.22 heeft een test die eerst rood was (op v0.8.7). De
// regels HS12 en HS13 (6.1) en de beelden die een beeldmodel nodig hebben, staan in `h27-herstel-088.zwaar.test.ts` en in
// de Playwright-tests (MT47). HS29: de gebruiker gaf geen bevindingen (akkoord STOP 2, 13 dec 2026).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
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
    const kern = readFileSync("src/boxbuilder/kern/bouwstenen/uitsnede.ts", "utf8") + readFileSync("src/boxbuilder/kern/bouwstenen/inzet.ts", "utf8");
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
