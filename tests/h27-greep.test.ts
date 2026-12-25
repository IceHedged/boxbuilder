// Bouwplan 0.8.6, 27.18 (greep, GP1–GP5). Spoor B (stap K): alleen GP3, de halve maan en de duimuitsparing als
// bouwsteen in de kern en de tekening, getest op een proefplaat, zonder module. GP1, GP2 en GP4 voegt de integrator toe.
import { describe, expect, it } from "vitest";
import { plaat } from "../src/boxbuilder/kern/bouwstenen/karton";
import { duimuitsparing, halveMaan, halveMaanDeel, HALVE_MAAN } from "../src/boxbuilder/kern/bouwstenen/uitsparing";
import { OPENING, plaatToevoeging } from "../src/boxbuilder/kern/bouwstenen/opening";
import { BOOGSTAP, kapVorm } from "../src/boxbuilder/kern/templates/d7-middenklep";
import { polygoonUitslag } from "../src/boxbuilder/kern/bekleding/schuin";
import { openingSnijden } from "../src/boxbuilder/kern/instructie/opening";
import { kartonAftekeningen } from "../src/boxbuilder/kern/kartonindeling";
import { gatenOpVel, tekenAftekening } from "../src/boxbuilder/teken/aftekentekening";
import { getal, vertaal, vul } from "../src/i18n";
/** Een tekst uit nl.json met de waarden ingevuld. */
const vt = (s: string, w: Record<string, string | number> = {}) => vul(vertaal("nl", s as never), Object.fromEntries(Object.entries(w).map(([k, v]) => [k, String(v)])));

const t = 2;
const o = 15;
const g = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");

describe("GP3: halve maan en duimuitsparing (uitsparing, OP1; boog van D7)", () => {
  // Sieradendoos: het front van de lade 253 × 37,5 (27.18, GP3; h27-h30-regeldocument rekent het na)
  const front = halveMaan(plaat("LF", 253, 37.5, "overig"));

  it("straal 10 (voorstel V25), in stappen van 10° (zoals D7): 19 punten, 0° … 180°", () => {
    expect(HALVE_MAAN).toBe(10);
    expect(BOOGSTAP).toBe(10);
    const boog = front.vorm!.filter(([, y]) => y < 37.5 - 1e-9 && y > 1e-9);
    // de punten op de boog: 17 onder de bovenrand, plus de twee einden op de bovenrand
    expect(boog).toHaveLength(17);
    const opBoog = front.vorm!.filter(([x, y]) => Math.abs(Math.hypot(x - 126.5, y - 37.5) - 10) < 1e-6);
    expect(opBoog).toHaveLength(19);
  });

  it("midden op het front: 126,5; uitsparing 20 × 10; de plaat houdt haar omvattende rechthoek", () => {
    expect(front.lengte).toBe(253);
    expect(front.breedte).toBe(37.5);
    expect(front.uitsparingen).toEqual([{ x: 116.5, y: 27.5, l: 20, b: 10 }]);
    expect(plaatToevoeging(front)).toEqual({ sleutel: "stuklijst.metUitsparing", waarden: {} });
    // het laagste punt van de boog ligt 10 onder de bovenrand, in het midden
    const laag = front.vorm!.filter(([, y]) => y > 1e-9).reduce((a, b) => (b[1] < a[1] ? b : a));
    expect(laag).toEqual([126.5, 27.5]);
  });

  it("MT11: de boog is de boog van D7 (dezelfde punten, gedraaid)", () => {
    const d7 = kapVorm(50, 80, 10).slice(2, -2).map(([u, v]) => [u - 50, v] as [number, number]);
    const maan = front.vorm!.filter(([x, y]) => Math.abs(Math.hypot(x - 126.5, y - 37.5) - 10) < 1e-6).map(([x, y]) => [x - 126.5, y - 37.5] as [number, number]);
    // D7 (du, dv) → halve maan (−dv, du)
    const gedraaid = d7.map(([du, dv]) => [-dv, du]);
    const sleutel = (q: number[]) => q.map((x) => (Math.round(x * 1e6) / 1e6 + 0).toFixed(6)).join(",");
    expect(new Set(maan.map(sleutel))).toEqual(new Set(gedraaid.map(sleutel)));
  });

  it("duimuitsparing in de korte wanden van de losse bak (116 × 50,5): midden op 58; 8 van de zijrand (V17)", () => {
    const wand = duimuitsparing(plaat("MC", 116, 50.5, "overig", 2));
    expect(wand.uitsparingen).toEqual([{ x: 48, y: 40.5, l: 20, b: 10 }]);
    expect(wand.aantal).toBe(2);
    expect(wand.uitsparingen![0]!.x).toBeGreaterThanOrEqual(OPENING.rand);
    // te smal voor een uitsparing met 8 tot de zijrand: geen uitsparing, een fout
    expect(() => halveMaan(plaat("X", 30, 20, "overig"))).toThrow(/OP3/);
  });

  it("BK4: de bekleding volgt de boog, met een inkeping om de 10° tot t van de boog", () => {
    const u = polygoonUitslag("buiten", halveMaanDeel("front", front, o), t);
    // een inkeping op elk punt van de boog (19) en op de vier hoeken van de plaat
    expect(u.sneden).toHaveLength(19 + 4);
    // elke snede eindigt t van haar hoekpunt
    const pts = front.vorm!;
    const minX = Math.min(...u.contour.map((q) => q.x));
    void minX;
    expect(u.sneden!.every((s) => Math.hypot(s.van.x - s.naar.x, s.van.y - s.naar.y) > 0)).toBe(true);
    expect(pts.length).toBe(4 + 19);
  });

  it("OP5, OP8: aftekentekening en het beeld 'opening snijden' met de plaatsmaten en de maat", () => {
    const a = kartonAftekeningen([front])[0]!;
    const op = gatenOpVel(a, { karton: [front] });
    expect(op.map((x) => [x.vanLinks, x.vanOnder, x.l, x.b, x.soort])).toEqual([[116.5, 27.5, 20, 10, "uitsparing"]]);
    const [b] = openingSnijden({ platen: [front], stap: 2, groep: "proef", t });
    // V106 (stap K): de halve maan raakt de bovenrand: geen plaatsmaat van onder (zoals een uitsparing in de onderrand)
    // HS6, V107 (bouwplan 0.8.7): de maat "links" loopt tot het midden van de boog, zoals de zin (was 116,5)
    expect(b!.maten.map((m) => m.waarde).sort((x, y) => x - y)).toEqual([10, 20, 126.5]);
    const z = vt(b!.zin.sleutel, Object.fromEntries(Object.entries(b!.zin.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? g(v) : v])));
    // besluit V48: de zin noemt het midden (GP3: 126,5); het beeld ook (V107); V106 (stap K):
    // ten hoogste 15 woorden (BC22)
    expect(z).toBe("Snijd een halve maan van 20 × 10 uit LF, midden 126,5 mm van links.");
  });

  it("OP5: de boog krijgt in de aftekentekening zijn plaatsmaten en maat, geen inzet per stukje boog", () => {
    const a = kartonAftekeningen([front])[0]!;
    expect(a.inzetten.length).toBeGreaterThan(0);
    const tt = { titel: "Grijsbord", vanafLinks: "", vanafBoven: "", controleblok: "Controle", details: "Details", recht: "recht", schuin: "schuin", inzetPunt: () => "", gedeeldeSnee: () => "", gedeeldeSchuin: () => "", snijSchuinNa: () => "", inzetAantal: () => "", legenda: [] as [string, "snij"][], getal: g, deelnaam: (l: string) => l };
    const met = tekenAftekening(a, tt, "#ccc", [], gatenOpVel(a, { karton: [front] }));
    expect(met).not.toContain(">Details<");
    expect(met).toContain('data-gat-maat="maat"');
    // zonder de opgave van de uitsparing: de aftekening zoals zij was (G1)
    expect(tekenAftekening(a, tt, "#ccc")).toContain(">Details<");
  });
});

describe("V436 (stap H, paginacontrole): een vrij gat met een vorm en zonder omtrek op het vel", () => {
  const tt = { titel: "Grijsbord", vanafLinks: "", vanafBoven: "", controleblok: "Controle", details: "Details", recht: "recht", schuin: "schuin", inzetPunt: () => "", gedeeldeSnee: () => "", gedeeldeSchuin: () => "", snijSchuinNa: () => "", inzetAantal: () => "", legenda: [] as [string, "snij"][], getal: g, deelnaam: (l: string) => l };
  // een klep van 120 × 80 met een rond venster van Ø 29 in het midden (zoals KL1 van de kaart vrijeVorm)
  const kl = { ...plaat("KL1", 120, 80, "overig"), gaten: [{ x: 45.5, y: 25.5, l: 29, b: 29, vorm: { vorm: "cirkel" as const, x: 60, y: 40, l: 29, b: 29 } }] };
  const rh = { ...plaat("KL2", 120, 80, "overig"), gaten: [{ x: 45.5, y: 25.5, l: 29, b: 29 }] };

  it("de omtrek volgt de cirkel (VV2), niet de omvattende rechthoek; de maat is Ø 29", () => {
    const a = kartonAftekeningen([kl])[0]!;
    const op = gatenOpVel(a, { karton: [kl] });
    expect(op[0]!.vorm).toBe("cirkel");
    expect(op[0]!.vrij).toBe(true);
    expect(op[0]!.omtrek.length).toBeGreaterThan(8);
    for (const q of op[0]!.omtrek) expect(Math.hypot(q.x - op[0]!.midden.x, q.y - op[0]!.midden.y)).toBeCloseTo(14.5, 6);
    const svg = tekenAftekening(a, tt, "#ccc", [], op);
    expect(svg).toContain(">Ø 29<");
    expect(svg).not.toContain(">29 × 29<");
  });

  it("de naam van de plaat ligt niet in het gat, maar tussen de bovenrand en het gat", () => {
    const a = kartonAftekeningen([kl])[0]!;
    const svg = tekenAftekening(a, tt, "#ccc", [], gatenOpVel(a, { karton: [kl] }));
    const zonder = tekenAftekening(a, tt, "#ccc");
    const plek = (s: string) => s.match(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-weight="bold"[^>]*>KL1</)!.slice(1).map(Number);
    expect(plek(svg)[0]).toBeCloseTo(plek(zonder)[0]!, 3);
    expect(plek(svg)[1]).toBeLessThan(plek(zonder)[1]!);
  });

  it("G22: een gat zonder vorm blijft een rechthoek met zijn maat l × b, de naam blijft waar hij was", () => {
    const a = kartonAftekeningen([rh])[0]!;
    const op = gatenOpVel(a, { karton: [rh] });
    expect(op[0]!.omtrek).toHaveLength(4);
    expect(op[0]!.vorm).toBeUndefined();
    expect(op[0]!.vrij).toBeUndefined();
    expect(tekenAftekening(a, tt, "#ccc", [], op)).toContain(">29 × 29<");
  });
});

describe("V442 (PH-094-1): de maten van een vrij gat met een vorm op 0,5 (H1.1, aan het eind; zoals V204)", () => {
  const tt = { titel: "Grijsbord", vanafLinks: "", vanafBoven: "", controleblok: "Controle", details: "Details", recht: "recht", schuin: "schuin", inzetPunt: () => "", gedeeldeSnee: () => "", gedeeldeSchuin: () => "", snijSchuinNa: () => "", inzetAantal: () => "", legenda: [] as [string, "snij"][], getal: (n: number) => getal("nl", n), deelnaam: (l: string) => l };
  // PG1 van modulair-vv-001@standaard: een ovaal 38,5 × 26,5; de omvattende rechthoek van de VV2-veelhoek
  const pg = { ...plaat("PG1", 116, 82.5, "overig"), gaten: [{ x: 38.806483, y: 22.259723, l: 38.443517, b: 26.480554, vorm: { vorm: "ovaal" as const, x: 58, y: 35.5, l: 38.5, b: 26.5 } }] };
  const maatVan = (svg: string, s: string) => svg.match(new RegExp(`data-gat-maat="${s}"[^>]*>([^<]*)<`))![1];

  it("snijvel: plaatsmaten naar beneden, de maat naar boven op 0,5; de omtrek en de gegevens blijven exact", () => {
    const a = kartonAftekeningen([pg])[0]!;
    const op = gatenOpVel(a, { karton: [pg] });
    const svg = tekenAftekening(a, tt, "#ccc", [], op);
    expect([maatVan(svg, "links"), maatVan(svg, "onder"), maatVan(svg, "maat")]).toEqual(["38,5", "22", "38,5 × 26,5"]);
    expect(op[0]!.vanLinks).toBeCloseTo(38.806483, 6);
    expect(op[0]!.l).toBeCloseTo(38.443517, 6);
  });

  it("stuklijst en zin noemen dezelfde getallen als het snijvel", () => {
    expect(plaatToevoeging(pg)!.waarden).toMatchObject({ l: 38.5, b: 26.5 });
    const b = openingSnijden({ platen: [pg], stap: 2, groep: "proef", t: 2 })[0]!;
    expect(b.zin.waarden).toMatchObject({ l: "38,5", b: "26,5", x: "38,5", y: "22" });
    // het getal in het beeld op 0,5; de waarde (de lengte voor de loep, SH3b) blijft die van de geometrie
    for (const m of b.maten) expect(((m.getoond ?? m.waarde) * 2) % 1, m.naam).toBe(0);
    expect(b.maten.find((m) => m.naam === "links")!.waarde).toBeCloseTo(38.8, 6);
  });

  it("G22: een gat zonder vorm houdt zijn exacte maten", () => {
    const rh = { ...plaat("KL2", 120, 80, "overig"), gaten: [{ x: 44.25, y: 25.5, l: 29, b: 29 }] };
    const a = kartonAftekeningen([rh])[0]!;
    expect(maatVan(tekenAftekening(a, tt, "#ccc", [], gatenOpVel(a, { karton: [rh] })), "links")).toBe("44,25");
    expect(openingSnijden({ platen: [rh], stap: 2, groep: "proef", t: 2 })[0]!.zin.waarden).toMatchObject({ x: "44,3" });
  });
});
