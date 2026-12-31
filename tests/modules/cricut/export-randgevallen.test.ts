// H25.15 (plan 0.9.11, hoofdstuk 7): de hele export voor de Cricut op de randgevallen: een naam met vreemde tekens, geen
// enkele mat, een kartondeel waar de code niet op past, een inkeping die handwerk blijft, en een los stuk (CI10) tot in
// het snijbestand.
import { describe, expect, it } from "vitest";
import { bewerk } from "../../../src/boxbuilder/kern/cricut/bewerken";
import { controleer } from "../../../src/boxbuilder/kern/cricut/controle";
import { inVeelhoek } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import { deelInOpMatten } from "../../../src/boxbuilder/kern/cricut/plaatsen";
import { lees, schrijf } from "../../../src/boxbuilder/kern/cricut/schrijven";
import { snijlijnen } from "../../../src/boxbuilder/kern/cricut/snijlijnen";
import type { CricutDeel, Lijn, Profiel } from "../../../src/boxbuilder/kern/cricut";
import { blikken, exporteer, foutenVanMat, keuzes, materiaalVan, metVellen, referentiekaart, vel } from "./export-hulp";

describe("CR7: de naam van het materiaal in de titel van het snijbestand", () => {
  it("CR7: een naam met $', $&, $`, <, > en & staat letterlijk in de titel; het bestand is verder gelijk en stap 8 keurt de geschreven tekst goed", () => {
    const basis = metVellen(referentiekaart("modulair-zwenkdoos"), [vel(500, 700)]);
    const gewoon = blikken(exporteer(basis, keuzes(basis, { grijsbord: false })).uit).filter((b) => b.materiaal.groep.sleutel === "papier:p1");
    expect(gewoon).toHaveLength(2);
    const zonderTitel = (svg: string) => svg.replace(/<title>[^<]*<\/title>\n/, "");
    for (const naam of ["Kraft $' 120 g", "Rest $& einde", "Vel $` links", "Papier <b> & \"co\" > 5", "Ünï – 和紙 €5", "x".repeat(300)]) {
      const o = structuredClone(basis);
      o.papiersoorten!.find((p) => p.id === "p1")!.naam = naam;
      const bl = blikken(exporteer(o, keuzes(o, { grijsbord: false })).uit).filter((b) => b.materiaal.groep.sleutel === "papier:p1");
      expect(bl.map((b) => b.g.titel), naam).toEqual([`${naam} – mat 1`, `${naam} – mat 2`]);
      // alleen de titel verschilt: geen regel erbij, geen pad dubbel
      expect(bl.map((b) => zonderTitel(b.mat.svg)), naam).toEqual(gewoon.map((b) => zonderTitel(b.mat.svg)));
      expect(bl.flatMap(foutenVanMat), naam).toEqual([]);
      // stap 8 op het bestand zoals het geschreven wordt (met de titel)
      for (const b of bl) expect(controleer(b.mat.svg, b.mat.indeling), naam).toEqual({ goed: true, fouten: [] });
    }
  });
});

describe("CR9, PL6: een ontwerp zonder enkele mat", () => {
  it("PL6: papier zonder vellen en grijsbord uit: elk materiaal gemeld met geen-maat, geen mat, geen fout", () => {
    const o = referentiekaart("modulair-zwenkdoos");
    const g = exporteer(o, keuzes(o, { grijsbord: false }));
    expect(g.uit.materialen.map((m) => [m.groep.sleutel, m.groep.geenBestand, m.matten, m.pastNiet, m.tekort])).toEqual([
      ["papier:p1", "geen-maat", [], [], null],
      ["papier:p2", "geen-maat", [], [], null],
    ]);
    expect(blikken(g.uit)).toEqual([]);
    expect(g.uit.standen).toEqual({ overmaten: true, bogen: true });
  });
});

describe("CR7a, CI3: de code en het handwerk op het grijsbord van echte ontwerpen", () => {
  it("CR7a: past de code niet op het deel (een raam van 5 mm, een blokje van 10 × 10 met vier tekens), dan staat hij in zonderCode en niet in het bestand", () => {
    const o = referentiekaart("modulair-sierdoos");
    const bl = blikken(exporteer(o).uit).filter((b) => b.materiaal.groep.soort === "grijsbord");
    expect(bl.map((b) => [b.materiaal.groep.sleutel, b.mat.zonderCode]).filter((x) => (x[1] as string[]).length > 0)).toEqual([
      ["grijsbord:1", ["EV1"]],
      ["grijsbord:2", ["VJ10", "VJ11", "VJ12"]],
    ]);
    for (const b of bl) {
      for (const d of b.delen) {
        const binnen = b.g.groepen.schrijven.filter((p) => p.punten.every((q) => inVeelhoek(q, d.contour)));
        const zonder = b.mat.zonderCode.includes(d.plaats.deel.code);
        // een deel zonder code heeft geen enkele streep van de pen; elk ander deel wel
        expect(binnen.length > 0, `${b.naam} ${d.plaats.deel.code}`).toBe(!zonder);
      }
      // zonderCode noemt alleen delen van deze mat
      expect(b.mat.zonderCode.filter((c) => !b.mat.codes.flat().includes(c))).toEqual([]);
      expect(foutenVanMat(b)).toEqual([]);
    }
    // EV1 is een raam (70 × 30 met een gat): het gat is een eigen gesloten pad en staat één keer in het bestand
    const ev = bl.find((b) => b.mat.zonderCode.includes("EV1"))!;
    expect([ev.delen[0]!.plaats.b, ev.delen[0]!.plaats.h]).toEqual([70, 30]);
    expect(ev.g.groepen.snijden.filter((p) => p.gesloten)).toHaveLength(2);
    expect(ev.g.groepen.schrijven).toEqual([]);
  });

  it("CI3 (besluit 4): de kartondelen met een inkeping staan per mat in handwerk; de inkeping staat niet in het bestand", () => {
    const o = referentiekaart("magneetdoos");
    const m = materiaalVan(exporteer(o).uit, "grijsbord:2");
    expect([...(m.groep.handwerk ?? [])].sort()).toEqual(["B2", "K4"]);
    expect(m.matten.flatMap((x) => x.handwerk).sort()).toEqual(["B2", "K4"]);
    for (const x of m.matten) {
      expect(x.handwerk.filter((c) => !x.codes.flat().includes(c))).toEqual([]);
      // een inkeping gaat niet door de plaat: het deel heeft geen snede
      for (const p of x.indeling.plaatsen) if (x.handwerk.includes(p.deel.code)) expect(p.deel.sneden).toEqual([]);
    }
  });
});

describe("CI10: een los stuk, van het deel tot het snijbestand", () => {
  const lijn = (x1: number, y1: number, x2: number, y2: number): Lijn => ({ van: { x: x1, y: y1 }, naar: { x: x2, y: y2 } });
  const proef = (sneden: Lijn[]): CricutDeel => ({
    id: "proef",
    code: "P1",
    contour: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 50 }, { x: 0, y: 50 }],
    vouwlijnen: [],
    naDrogenSnijden: [],
    sneden,
    methode: "strook",
    looprichting: null,
  });
  const profiel: Profiel = { sleutel: "papier:p1", soort: "papier", stukken: [vel(210, 297, 1)], mat: "auto", rand: 10, tussen: 0, gereedschap: { mes: "fijn", rilpen: true, pen: false } };
  /** De stappen 2, 5, 5a, 6 en 8 zoals `maakCricut` ze voor één deel doet. */
  const bestand = (d: CricutDeel) => {
    const deel = bewerk(d, "papier", { overmaten: true, bogen: true });
    const mat = deelInOpMatten([deel], profiel).matten[0]!;
    const svg = schrijf(snijlijnen(mat), mat.blok, "proef");
    return { deel, mat, svg, g: lees(svg), controle: controleer(svg, mat) };
  };

  it("CI10: twee sneden die een hoek afsnijden: de melding (losStuk) en een bestand zonder die sneden", () => {
    const hoek = [lijn(80, 50, 80, 30), lijn(100, 30, 80, 30)];
    const { deel, g, controle } = bestand(proef(hoek));
    expect([deel.losStuk, deel.sneden]).toEqual([true, []]);
    // het bestand: de ankersnede en de contour, verder niets
    expect(g.groepen.snijden.map((p) => [p.gesloten, p.punten.length])).toEqual([[false, 2], [true, 4]]);
    expect(controle).toEqual({ goed: true, fouten: [] });
    // dezelfde sneden iets korter snijden niets los: zij staan dan wel in het bestand
    const vrij = bestand(proef([lijn(80, 48, 80, 30), lijn(98, 30, 80, 30)]));
    expect(vrij.deel.losStuk).toBe(false);
    expect(vrij.g.groepen.snijden.filter((p) => !p.gesloten).length).toBeGreaterThan(1);
    // de plaats en de maat van het deel zijn in beide gevallen gelijk (de sneden veranderen de indeling niet)
    expect(vrij.mat.blok).toEqual(bestand(proef(hoek)).mat.blok);
  });
});
