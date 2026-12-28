// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, pakket P5 (losse punten en beeld).
// - O-096-49 met O-096-96 j (V685): "× n" bij "papier in de boog insnijden" en "flappen omvouwen", ook in een doos met één romp.
// - O-096-72 (V886, vraag 7; V669 vervalt): de knip in het vel van een arm van de zwenkdoos ligt 8,5 van de hoek van de plaat; het vel blijft.
// - O-096-55 (V662, V686): het binnenvel van D7 gaat op de achterwand B1 tot 2 van de rand: 294 × 184 wordt 294 × 195.
// - O-091-1 (V687): de maten in het snijbeeld van de inzet botsen niet meer; BEKEND_091 is leeg.
// - O-096-48 (V688): de uitleg van een stap staat in de kop van het stapblad; er komt geen pagina bij.
// De modellen worden één keer gemaakt, buiten de tests (W1).
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import type { BeeldmodelUit } from "../src/boxbuilder/kern/instructie/stappen";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { BEKEND_091 } from "./helpers/composities";
import { zwenkdoos } from "./helpers/zwenkdozen";

const tk = teksten("nl");
const zinVan = (b: Beeld) => zinTekst(tk, b.zin);
type Gemaakt = { o: Ontwerp; r: TemplateResultaat } & BeeldmodelUit;
const maak = (o: Ontwerp): Gemaakt => {
  const r = berekenTemplate(o);
  return { o, r, ...maakBeeldmodel(o, r) };
};
/** De vellen van een laag in de papierstuklijst: [label, naam, b, h]. */
const vellen = (x: Gemaakt, laag: RegExp) => berekenPapier(x.o, x.r).flatMap((p) => p.keuzes.flatMap((k) => (laag.test(k.laag) ? k.optie.delen.map((d) => [d.label, d.naam, d.b, d.h] as const) : [])));

// een gewone modulaire doos met vijf lage lades met een halve maan, en dezelfde doos met één lade
// de zwenkdoos van 0.9.6 (armen van 6 dik)
const zwenk = maak(zwenkdoos());
// D7 Middenklep (oude kaart; binnen 220 × 110 × 50)
const d7 = maak(nieuwOntwerpVan("d7", "nl"));
// het ontwerp van de matrix waar twee maten in het snijbeeld van de inzet botsten
// de handleiding (PDF-pagina's als SVG) van de Vakkenbak en van het Ladekastje (de langste uitleg), nl en en

describe("O-096-72, V886 (H3, BK2; vraag 7; vervangt V669): het vel van een arm van de zwenkdoos", () => {
  const arm = () => berekenPapier(zwenk.o, zwenk.r).flatMap((p) => p.keuzes).find((k) => k.laag === "arm.buiten")!.optie.delen[0]!;
  it("de knip ligt t × √2 = 8,5 haaks van de hoek van de plaat (t = 6), zoals bij een frontplaat; het vel blijft 111,5 × 41", () => {
    const d = arm();
    expect([d.b, d.h]).toEqual([111.5, 41]);
    // omslag 13: de hoek van de plaat ligt op (13, 13); de knip snijdt de randen op 2 × (13 − 6) = 14
    const c = d.uitslag!.contour;
    expect(c).toHaveLength(8);
    expect(Math.min(...c.filter((p) => p.y === 0).map((p) => p.x))).toBeCloseTo(14, 5);
    expect(Math.min(...c.filter((p) => p.x === 0).map((p) => p.y))).toBeCloseTo(14, 5);
    expect((26 - 14) / Math.SQRT2).toBeCloseTo(6 * Math.SQRT2, 6);
  });
  it("de zin en de maat in het beeld noemen 8,5; geen fout in de handleiding", () => {
    expect(zwenk.fouten).toEqual([]);
    const b = zwenk.model.stappen.filter((s) => /^arm\.buiten/.test(s.id)).flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.hoeken")!;
    expect(zinVan(b)).toBe("Knip de hoeken af onder 45°, 8,5 mm van de plaat.");
    expect(b.maten.find((x) => x.naam === "hm")!.waarde).toBe(8.5);
  });
});

describe("O-096-55, V662 en V686 (V625): het binnenvel van D7 op de achterwand B1", () => {
  it("het binnenvel P14 is 294 × 195 (was 294 × 184): één arm is Hi − 2 = 48, de andere drie Hi − o + 2 = 37", () => {
    expect(vellen(d7, /^doos\.binnen$/)).toEqual([["P14", "kruis", 294, 195]]);
    // 110 (de bodem) + 48 + 37 = 195; 220 + 2 × 37 = 294
    expect([110 + 48 + 37, 220 + 2 * 37]).toEqual([195, 294]);
  });
  it("in het beeld ligt het papier op B1 tot 2 van de rand (was 13: 3 mm kaal karton onder het linnen); geen fout", () => {
    expect(d7.fouten).toEqual([]);
    const B1 = d7.r.blokken.find((b) => b.id === "B1")!;
    const st = d7.model.stappen.find((s) => /doos\.binnen$/.test(s.id))!;
    // het vel in het laatste beeld: de panelen tegen de binnenkant van B1 (z = de binnenkant, 0,2 ervoor)
    const opB1 = st.beelden.at(-1)!.papier.filter((p) => p.id.startsWith("P14:") && p.punten.every((q) => Math.abs(q[2] - B1.max[2]) < 0.5));
    expect(opB1.length).toBeGreaterThan(0);
    const y = opB1.flatMap((p) => p.punten.map((q) => q[1]));
    expect(B1.max[1]).toBe(52);
    expect(Math.max(...y)).toBeCloseTo(B1.max[1] - 2, 3);
    // de andere lange wand (B2): de arm blijft 37 hoog (2 boven de bodem tot 39)
    const B2 = d7.r.blokken.find((b) => b.id === "B2")!;
    // (0.9.7, stap C2: op een herziene kaart is de voorste wand in het laatste beeld laag afgesneden, met zijn papier: het hoogste
    // punt over alle beelden van de stap)
    const opB2 = st.beelden.flatMap((b) => b.papier).filter((p) => p.id.startsWith("P14:") && p.punten.every((q) => Math.abs(q[2] - B2.min[2]) < 0.5));
    expect(Math.max(...opB2.flatMap((p) => p.punten.map((q) => q[1])))).toBeCloseTo(39, 3);
  });
  it("geen kartonmaat verandert: B1 is 224 × 52 × 2", () => {
    const B1 = d7.r.blokken.find((b) => b.id === "B1")!;
    expect(B1.max.map((v, i) => v - B1.min[i]!)).toEqual([224, 52, 2]);
  });
});

describe("O-091-1, V687 (BC39): de maten in het snijbeeld van de inzet botsen niet meer", () => {
  it("BEKEND_091 is leeg", () => {
    expect(BEKEND_091).toEqual({});
  });
});
