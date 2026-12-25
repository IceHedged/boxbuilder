// Bouwplan 0.8.4, stap D: de rekenkant van de templatekaart (TK1, TK3, TK5, TK8, TK13, TK14) en de twee groepen
// van het hoofdmenu (BB-B7, HM2). Het tekenen met WebGL zelf test Playwright (tests/ui/hoofdmenu.spec.ts, TK10 a, b, g).
import { describe, expect, it } from "vitest";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../../src/boxbuilder/kern/templates";
import type { TemplateId } from "../../src/boxbuilder/kern/ontwerp";
import { kaartStand, standVan } from "../../src/boxbuilder/kern/stand";
import { vlakkenVan } from "../../src/boxbuilder/kern/zicht";
import { duurVan, faseBij, kaartModel, kader, MIN_STANDEN, stappenVan, tussenKader } from "../../src/boxbuilder/ui/kaartmodel";
import { GROEPEN, sleutelVan } from "../../src/boxbuilder/ui/hoofdmenu/groepen";

const r = (id: TemplateId, preset?: string) => berekenTemplate(nieuwOntwerpVan(id, "nl", preset));

describe("BB-B7, HM2: de groepen templates (bouwplan 0.8.5, MU12: de derde groep Modulair)", () => {
  it("Dozen (13), Kasten en lades (7) en Modulair (7: MU26 van het bouwplan 0.8.6), elke kaart precies één keer", () => {
    // G4 (bouwplan 0.8.5): 19 kaarten in 0.8.4; 0.8.5 voegt de groep Modulair toe (Lege basisdoos, Naaidoos, Schrijfdoos)
    // en de Magneetdoos in de groep Dozen (H28, MG14): 12 → 13 dozen, 23 kaarten; 0.8.6 (MU26): 25; stap J (V90): 26; stap L: 27
    expect(GROEPEN.map((g) => [g.id, g.kaarten.length])).toEqual([
      ["dozen", 13],
      ["kasten", 7],
      // bouwplan 0.8.7, stap G: de Magneetdoos met inzet en de Magneetdoos met lade (9)
      // bouwplan 0.9, MT55 (ronde 0.9.0): de Magneetdoos met pen en lus en met magneetfolie (12)
      // hotfix 0.9.1, SV11 g: de Inzet met eigen vorm (13)
      // bouwplan 0.9, MT55 (ronde 0.9.2): de Doos met eigen dikten (14)
      // bouwplan 0.9, MT55 (ronde 0.9.2, versie 0.9.3): de Doos met klepstop, valklep en geheim vak (15)
      // bouwplan 0.9, MT55 (ronde 0.9.3, versie 0.9.4): de Doos met grijpgat, bed en acrylspiegel (16)
      // bouwplan 0.9, MT55 (ronde 0.9.4, versie 0.9.5): het Ladekastje met frontplaten (17)
      // bouwplan 0.9, MT55 (ronde 0.9.5, versie 0.9.6): de Toren, de Ladetoren, de Zwenkdoos en de doos met de sierkeuzes (21)
      ["modulair", 21],
    ]);
    expect(GROEPEN[2]!.kaarten).toEqual(["modulair-leeg", "modulair-naaidoos", "modulair-schrijfdoos", "modulair-sieradendoos", "modulair-theedoos", "modulair-luikjes", "modulair-ladedoos", "modulair-magneetInzet", "modulair-magneetLade", "modulair-venster", "modulair-magneetPen", "modulair-magneetFolie", "modulair-inzetEigen", "modulair-materiaal", "modulair-dekDeurWand", "modulair-vrijeVorm", "modulair-ladekastje", "modulair-toren", "modulair-ladetoren", "modulair-zwenkdoos", "modulair-sierdoos"]);
    const alle = GROEPEN.flatMap((g) => g.kaarten);
    // bouwplan 0.8.7, stap K (MU46): de Doos met venster (30)
    // bouwplan 0.9, MT55 (ronde 0.9.0): 32
    expect(new Set(alle).size).toBe(41); // hotfix 0.9.1: 33; ronde 0.9.2 (MT55): 34; versie 0.9.3: 35; versie 0.9.4: 36; versie 0.9.5: 37; versie 0.9.6: 41
    expect([...alle].sort()).toEqual(KAARTEN.map(sleutelVan).sort());
  });

  it("Kasten en lades: clamshell met lade, kabinet, ladekast, D2, molenwiek, beide bakkentorens", () => {
    expect(GROEPEN[1]!.kaarten).toEqual(["o3", "o4", "o5", "d2", "d6", "bakkentoren", "bakkentoren-d5"]);
  });
});

describe("TK5, TK8: de standen komen uit de kern (kaartStand, standVan, vlakkenVan)", () => {
  it("minstens 33 standen; stand 0 is dicht, de laatste de open kaartstand", () => {
    const res = r("d4");
    const m = kaartModel(res);
    expect(m.standen.length).toBeGreaterThanOrEqual(MIN_STANDEN);
    expect(MIN_STANDEN).toBeGreaterThanOrEqual(33);
    const punten = (bl: ReturnType<typeof standVan>) => bl.flatMap((b) => vlakkenVan(b).flatMap((v) => v.punten.flat()));
    const dicht = punten(standVan(res, kaartStand(res, 0)));
    const open = punten(standVan(res, kaartStand(res, 1)));
    expect(m.standen[0]!.length).toBe(dicht.length);
    for (let i = 0; i < dicht.length; i++) expect(m.standen[0]![i]).toBeCloseTo(dicht[i]!, 3);
    const laatste = m.standen[m.standen.length - 1]!;
    for (let i = 0; i < open.length; i++) expect(laatste[i]).toBeCloseTo(open[i]!, 3);
    // elke vlak-telling past bij de punten
    expect(m.vlakken.reduce((a, n) => a + n, 0) * 3).toBe(dicht.length);
  });
});

describe("TK13: beweegt (verschil > 0,05 mm), niet uit een lijst van namen", () => {
  it.each([
    ["o1", undefined, false],
    ["o1", "pennenbak", false],
    ["veelhoek", undefined, false],
    ["kraagdoos", undefined, true],
    ["d4", undefined, true],
  ] as const)("%s %s → %s", (id, preset, verwacht) => {
    expect(kaartModel(r(id, preset), 4).beweegt).toBe(verwacht);
  });
});

describe("TK14: duur per stap", () => {
  it.each([
    ["chitsu", "B", 4],
    ["chitsu", "C", 4],
    ["chitsu", "A", 2],
    ["bakkentoren", "d5", 2],
    ["d7", undefined, 2],
    ["o4", undefined, 2],
    ["d2", undefined, 1],
    ["kraagdoos", undefined, 1],
  ] as const)("%s %s: %i stappen", (id, preset, n) => {
    expect(stappenVan(r(id, preset))).toBe(n);
  });

  it("openen en dichten 0,9 s + 0,45 s per extra stap; krimpen 0,35 s, stil 0,5 s", () => {
    expect(duurVan(1)).toEqual({ krimp: 350, open: 900, stil: 500, dicht: 900 });
    expect(duurVan(2).open).toBe(1350);
    expect(duurVan(4).dicht).toBe(2250);
  });
});

describe("TK3: krimpen → openen → stil → dichten → groeien, met smoothstep", () => {
  const d = duurVan(1);
  it("fasen", () => {
    expect(faseBij(0, d)).toEqual({ t: 0, k: 0, klaar: false });
    expect(faseBij(175, d).k).toBeCloseTo(0.5, 9);
    expect(faseBij(175, d).t).toBe(0);
    expect(faseBij(350 + 450, d)).toEqual({ t: 0.5, k: 1, klaar: false });
    expect(faseBij(350 + 900 + 250, d)).toEqual({ t: 1, k: 1, klaar: false });
    expect(faseBij(350 + 900 + 500 + 450, d)).toEqual({ t: 0.5, k: 1, klaar: false });
    expect(faseBij(350 + 900 + 500 + 900 + 175, d).k).toBeCloseTo(0.5, 9);
    expect(faseBij(10_000, d)).toEqual({ t: 0, k: 0, klaar: true });
  });
  it("smoothstep: na een kwart van het openen t = 0,15625", () => {
    expect(faseBij(350 + 225, d).t).toBeCloseTo(0.15625, 9);
  });
});

describe("TK1: twee vaste kaders, lineair ertussen", () => {
  const m = kaartModel(r("d4"));
  const groot = kader(m, 214, 150, 0.06, true);
  const klein = kader(m, 214, 150, 0.04, false);
  it("klein omvat de hele beweging en is groter dan groot (de vleugels gaan open)", () => {
    expect(klein.rechts - klein.links).toBeGreaterThan(groot.rechts - groot.links);
    expect((klein.rechts - klein.links) / (klein.boven - klein.onder)).toBeCloseTo(214 / 150, 9);
    expect((groot.rechts - groot.links) / (groot.boven - groot.onder)).toBeCloseTo(214 / 150, 9);
  });
  it("tussenKader: k = 0 groot, k = 1 klein, lineair", () => {
    expect(tussenKader(groot, klein, 0)).toEqual(groot);
    expect(tussenKader(groot, klein, 1)).toEqual(klein);
    expect(tussenKader(groot, klein, 0.5).links).toBeCloseTo((groot.links + klein.links) / 2, 9);
  });
});
