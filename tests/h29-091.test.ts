// Hotfix 0.9.1, stap B (MT50): de regels SV1–SV11 (SVG-pad als uitsnede) staan in het regeldocument (29.9), elk met
// een voorbeeld met getallen. Deze test rekent de getallen na met de formules zoals ze in het document staan (de
// eenheden, de afwijking van een boog, het plaatsen). De kern zelf (`kern/svgpad.ts`) toetst `tests/h29-svgpad.test.ts`
// (stap C). Ook: BL2 is klaar in 29.6 (SV10), het gegevensmodel (SV8), de voorlopige besluiten (29.10) en G25.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot?: string) => {
  const a = heel.indexOf(van);
  if (a < 0) return "";
  const b = tot ? heel.indexOf(tot, a + van.length) : -1;
  return heel.slice(a, b < 0 ? undefined : b);
};
const h299 = tussen("### 29.9 SVG-pad als uitsnede", "### 29.10");
const h2910 = tussen("### 29.10 Voorlopige besluiten 0.9.1", "## 30. Opening");
const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);
/** Een getal zoals het document het schrijft: 102,4. */
const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");

// SV3: de eenheden in mm
const MM: Record<string, number> = { mm: 1, cm: 10, in: 25.4, pt: 25.4 / 72, pc: (12 * 25.4) / 72, px: 25.4 / 96 };
// De Lege basisdoos met inzet (29.8): het plateau tussen de rillijnen
const PLATEAU = { l: 198, b: 128 };

describe("29.9: de regels SV1–SV11 staan er, elk met een voorbeeld (MT50)", () => {
  it("de paragraaf staat tussen 29.8 en 30, met de bron en de voorbeelddoos", () => {
    expect(h299).toContain("**Voorstel 0.9.1**");
    expect(heel.indexOf("### 29.8 Testwaarden")).toBeLessThan(heel.indexOf("### 29.9 SVG-pad"));
    expect(heel.indexOf("### 29.10 Voorlopige")).toBeLessThan(heel.indexOf("## 30. Opening"));
    expect(h299).toContain("plateau tussen de rillijnen 198 × 128");
  });
  it.each(reeks("SV", 1, 11))("%s heeft een rij met een voorbeeld met getallen", (sv) => {
    const r = rij(h299, sv);
    expect(r, sv).not.toBe("");
    expect(r).toMatch(/Voorbeeld:.*\d/);
  });
  it("G25: het voorvoegsel SV staat alleen in 29.9 (en 29.10)", () => {
    const buiten = heel.replace(h299, "").replace(h2910, "");
    expect(buiten).not.toMatch(/\| SV\d+ \|/);
  });
});

describe("29.9: de voorbeelden rekenen na", () => {
  it("SV1: 10 commando's, 20 schrijfwijzen; het voorbeeld van 4 punten", () => {
    const cmd = ["M", "L", "H", "V", "C", "S", "Q", "T", "A", "Z"];
    expect(rij(h299, "SV1")).toContain(`${cmd.length} commando's, ${2 * cmd.length} schrijfwijzen`);
    expect(rij(h299, "SV1")).toContain("(0, 0), (80, 0), (80, 40), (0, 40)");
  });
  it("SV3: de eenheden en de beginmaat", () => {
    const r = rij(h299, "SV3");
    // viewBox 160 breed, width 80 mm: 0,5 mm per eenheid
    expect(r).toContain(`1 eenheid = ${g(80 / 160)} mm`);
    expect(r).toContain(`\`width="2in"\`: ${g(2 * MM.in!)} mm`);
    expect(r).toContain(`\`width="72pt"\`: ${g(72 * MM.pt!)} mm`);
    // zonder eenheid: 80 % van de kleinste zijde, voor de langste zijde van de vorm (V289)
    const lang = 0.8 * Math.min(PLATEAU.l, PLATEAU.b);
    expect(r).toContain(`0,8 × 128 = ${g(lang)} mm`);
    expect(r).toContain(`160 × 80 eenheden wordt ${g(lang)} × ${g((lang * 80) / 160)}`);
    // translate(10 0) scale(2) op M0 0 H10 V5 H0 Z
    const pt = [[0, 0], [10, 0], [10, 5], [0, 5]].map(([x, y]) => `(${g(2 * x! + 10)}, ${g(2 * y!)})`).join(", ");
    expect(r).toContain(pt);
  });
  it("SV4: gesloten binnen 0,01; de strik kruist zichzelf in segment 1 en 3", () => {
    const r = rij(h299, "SV4");
    const a = Math.hypot(0.005, 0.004);
    expect(a).toBeLessThan(0.01);
    expect(r).toContain(`gesloten (${g(a, 4)} < 0,01)`);
    // de strik: segment 1 (0,0)→(10,10) en segment 3 (10,0)→(0,10) snijden in (5, 5)
    expect(r).toContain("segment 1 en 3");
    expect(r).toContain("segment 2 eindigt op 10, 10");
  });
  it("SV5: de cirkel van Ø 80 wordt 32 punten met een afwijking van 0,193 mm; een punt minder kan niet", () => {
    const r = rij(h299, "SV5");
    const R = 40;
    const stap = 2 * Math.acos(1 - 0.2 / R);
    const perHelft = Math.ceil(Math.PI / stap);
    expect(r).toContain(`2 · acos(1 − 0,2 ÷ 40) = ${g(stap, 4)} rad`);
    expect(r).toContain(`${perHelft} stappen per halve cirkel, ${2 * perHelft} punten`);
    const afw = R * (1 - Math.cos(Math.PI / (2 * perHelft)));
    expect(afw).toBeLessThanOrEqual(0.2);
    expect(r).toContain(`40 · (1 − cos(π ÷ ${2 * perHelft})) = ${g(afw, 3)} mm`);
    const weg = R * (1 - Math.cos((2 * Math.PI) / (2 * perHelft)));
    expect(weg).toBeGreaterThan(0.2);
    expect(r).toContain(`een punt weglaten geeft ${g(Math.floor(weg * 1000) / 1000, 3)} > 0,2`);
    // de zaagtand: 2 punten per tand
    expect(r).toContain(`200 tanden van 2 mm diep op 100 mm: ${2 * 200} punten`);
    expect(r).toContain("Ten hoogste 120 punten (HK2)");
  });
  it("SV6: vaste verhouding en het midden van het plateau", () => {
    const r = rij(h299, "SV6");
    const [l, b] = [60, (60 * 40) / 80];
    const [x, y] = [PLATEAU.l / 2, PLATEAU.b / 2];
    expect(r).toContain(`typt 60 als breedte: de hoogte wordt ${g(b)}`);
    expect(r).toContain(`midden (${g(x)}, ${g(y)})`);
    expect(r).toContain(`van ${g(x - l / 2)} tot ${g(x + l / 2)} en van ${g(y - b / 2)} tot ${g(y + b / 2)}`);
  });
  it("SV7: smaller dan 3; de grens zelf (3) is niet smal", () => {
    const r = rij(h299, "SV7");
    expect(r).toContain('"Te smal om te snijden"');
    expect(r).toContain("poot van 2 breed en 20 lang: melding");
    expect(r).toContain("poot van 3 breed: geen melding");
  });
  it("SV8: het voorbeeld is geldige JSON met de nieuwe velden", () => {
    const json = /`(\{ "vorm": "veelhoek".*?\})`/.exec(rij(h299, "SV8"))?.[1];
    const u = JSON.parse(json!);
    expect(u).toMatchObject({ vorm: "veelhoek", naam: "Eigen vorm", bron: "svg", soort: "open" });
    // de punten zijn ten opzichte van het midden, binnen l × b
    for (const [px, py] of u.punten) expect(Math.abs(px) <= u.l / 2 && Math.abs(py) <= u.b / 2).toBe(true);
  });
  it("SV9: de print 1:1 op ± 0,1 mm", () => {
    expect(rij(h299, "SV9")).toContain("60 ± 0,1 bij 30 ± 0,1 mm");
  });
  it("SV10: de parser in kern/svgpad.ts; BL2 wordt SV1–SV10", () => {
    const r = rij(h299, "SV10");
    expect(r).toContain("`src/boxbuilder/kern/svgpad.ts`");
    expect(r).toContain("`DOMParser`");
  });
  it("SV11 (b): de kleine boog van straal 10 over een koorde van 10 is 60°, de pijl 1,34", () => {
    const r = rij(h299, "SV11");
    const hoek = 2 * Math.asin(10 / 2 / 10);
    expect(Math.round((hoek * 180) / Math.PI)).toBe(60);
    expect(r).toContain(`de kleine boog is 60° (de pijl 10 · (1 − cos 30°) = ${g(10 * (1 - Math.cos(hoek / 2)))}), de grote 300°`);
  });
});

describe("29.6, 29.10 en het gegevensmodel", () => {
  it("SV10: BL2 is klaar in 0.9.1 in de tabel 'Later' van H29", () => {
    expect(tussen("### 29.6", "### 29.7")).toMatch(/\| BL2: een SVG-pad inlezen als uitsnede van een inzet.*\*\*klaar in 0\.9\.1\*\* \(hotfix, SV1–SV11, 29\.9\)/);
  });
  it("SV8: het gegevensmodel noemt naam, bron en de melding inzetSmal", () => {
    const model = tussen("**Gegevensmodel 0.9.1 (G21).**", "### 29.10");
    expect(model).toContain("| `Uitsnede.naam` |");
    expect(model).toContain("| `Uitsnede.bron` |");
    expect(model).toContain("`inzetSmal`");
  });
  it("29.10: de voorlopige besluiten lopen door na V288", () => {
    expect(rij(h2910, "V289")).toContain("SV3");
    expect(rij(h2910, "V290")).toContain("SV7");
    expect(rij(h2910, "V291")).toContain("SV10");
    expect(rij(h2910, "V292")).toContain("SV6");
    expect(rij(h2910, "V293")).toContain("27 combinaties");
  });
  it("V295: de zin van een eigen vorm verwijst naar de mal (F-1)", () => {
    for (const t of ["SV9", "bron: \"svg\"", "Snijd langs de mal (print 1:1)", "beeld.inzetUitsnedeSvg", "HG2"]) expect(rij(h2910, "V295"), t).toContain(t);
  });

  it("V296: het besluit van de gebruiker over de kant van de mal (O-091-3)", () => {
    for (const t of ["antwoord van de gebruiker", "mal op buitenkant", "O-091-3", "Leg de mal op de buitenkant.", "print.malBuitenkant", "HG2"]) expect(rij(h2910, "V296"), t).toContain(t);
  });

  it("V294: het besluit van de gebruiker over BC39 op twee ontwerpen van de matrix (BEKEND_091)", () => {
    for (const t of ["akkoord van de gebruiker", "BC39", "modulair-svg-009@standaard", "modulair-svg-010@standaard", "BEKEND_091", "O-091-1"]) expect(rij(h2910, "V294"), t).toContain(t);
  });
});
