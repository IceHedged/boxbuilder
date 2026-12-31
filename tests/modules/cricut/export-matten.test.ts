// H25.15 (plan 0.9.11, hoofdstuk 7): de hele export voor de Cricut op echte ontwerpen: vellen, matten en wat niet past
// (4.3, 4.4): CR8, CI17, CR9, CR10, CR12, CM5–CM7, CM9, CM10 en PL10.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BLOKHOEK, MAT, RAND_MINIMUM } from "../../../src/boxbuilder/kern/cricut";
import { oppervlak } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import type { Ontwerp, Papiersoort } from "../../../src/boxbuilder/kern/ontwerp";
import { blikken, exporteer, foutenVanMat, groteZwenkdoos, keuzes, lengte, materiaalVan, metVellen, referentiekaart, vel, voorbeeldVanHetPlan, waar, type Blik, type Geval } from "./export-hulp";

const eens = <T>(maak: () => T): (() => T) => {
  let x: T | undefined;
  return () => (x ??= maak());
};
const zonderGrijsbord = (o: Ontwerp, mat?: "klein" | "groot") => exporteer(o, keuzes(o, { grijsbord: false }, mat ? { mat } : {}));

/** De referentiekaart Zwenkdoos met alleen vellen van 304,8 × 304,8 in het sierpapier en het binnenpapier (CM5). */
const zwenkKlein = eens(() => zonderGrijsbord(metVellen(referentiekaart("modulair-zwenkdoos"), [vel(304.8, 304.8)])));
/** De Zwenkdoos van 330 × 172 op vellen van 500 × 700: P1 492 × 334 en P12 424 × 266. */
const groot = eens(() => exporteer(metVellen(groteZwenkdoos(), [vel(500, 700)])));
const grootAlleenKlein = eens(() => zonderGrijsbord(metVellen(groteZwenkdoos(), [vel(500, 700)]), "klein"));
/** Het voorbeeld van het plan (4.5) op vellen van 700 × 1000, met beide standen van CI11a. */
const plan = eens(() => {
  const o = metVellen(voorbeeldVanHetPlan(), [vel(700, 1000)]);
  return { aan: zonderGrijsbord(o), uit: exporteer(o, keuzes(o, { grijsbord: false, overmaten: false })) };
});
/** De referentiekaart Magneetdoos met inzet (VK1 306 × 216, lange rillijnen langs x). */
const magneetInzet = eens(() => metVellen(referentiekaart("modulair-magneetInzet"), [vel(700, 1000)]));

const alle = (): Geval[] => [zwenkKlein(), groot(), grootAlleenKlein(), plan().aan, plan().uit];
const inBestand = (g: Geval, sleutel: string): string[] => materiaalVan(g.uit, sleutel).matten.flatMap((m) => m.codes.flat());

describe("CR8, CI17: draaien en de looprichting", () => {
  /** De as van de looprichting van elk deel zoals het op de mat ligt. */
  const assen = (b: Blik) => b.mat.indeling.plaatsen.filter((p) => p.deel.looprichting).map((p) => (p.gedraaid ? (p.deel.looprichting === "x" ? "y" : "x") : p.deel.looprichting!));

  it("CR8: op een vel met een looprichting hebben alle delen met een looprichting na het draaien die van het vel", () => {
    let delen = 0;
    let gedraaid = 0;
    for (const g of alle())
      for (const b of blikken(g.uit)) {
        const { looprichting, plaatsen } = b.mat.indeling;
        if (b.materiaal.groep.soort === "linnen") continue;
        // elk vel van deze ontwerpen heeft een looprichting: de mat toont haar
        expect(looprichting, b.naam).toMatch(/^[xy]$/);
        expect(assen(b), b.naam).toEqual(assen(b).map(() => looprichting));
        delen += assen(b).length;
        gedraaid += plaatsen.filter((p) => p.deel.looprichting && p.gedraaid).length;
      }
    expect([delen, gedraaid]).toEqual([20, 8]);
  });

  it("CR8: de looprichting op de mat is die van het vel: langs de lengte van een vel dat past, en meegedraaid met een matstuk", () => {
    // een vel van 304,8 × 304,8 met de looprichting langs de hoogte ligt zo op de mat: y
    for (const b of blikken(zwenkKlein().uit)) expect([b.mat.indeling.bron, b.mat.indeling.looprichting]).toEqual(["vel", "y"]);
    // een matstuk uit 500 × 700 (looprichting langs 700): niet gedraaid y, een kwartslag gedraaid x
    const ms = blikken(groot().uit).filter((b) => b.mat.indeling.matstuk);
    expect(ms.length).toBeGreaterThan(3);
    for (const b of ms) expect(b.mat.indeling.looprichting, b.naam).toBe(b.mat.indeling.matstuk!.gedraaid ? "x" : "y");
    expect(new Set(ms.map((b) => b.mat.indeling.looprichting))).toEqual(new Set(["x", "y"]));
  });

  it("CR8: zonder looprichting van het vel (de rol linnen, of een vel zonder) is draaien vrij", () => {
    // het linnen van het voorbeeld: de kast (y) ligt een kwartslag gedraaid naast de scharnierstroken (x), die niet gedraaid zijn
    const linnen = blikken(plan().aan.uit).find((b) => b.materiaal.groep.soort === "linnen")!;
    expect(linnen.mat.indeling.looprichting).toBeUndefined();
    expect(linnen.mat.indeling.plaatsen.map((p) => [p.deel.code, p.deel.looprichting, p.gedraaid])).toEqual([["P4", "y", true], ["P5", "x", false], ["P6", "x", false], ["P7", "x", false]]);
    const o = metVellen(referentiekaart("modulair-zwenkdoos"), [vel(500, 700, 20, null)]);
    const vrij = blikken(zonderGrijsbord(o).uit);
    expect(vrij.every((b) => b.mat.indeling.looprichting === undefined)).toBe(true);
    expect(vrij.flatMap(foutenVanMat)).toEqual([]);
  });

  it("CI17: de lange rillijnen van het vouwkarton liggen evenwijdig aan de looprichting van het vel op de mat", () => {
    const eigen = structuredClone(magneetInzet());
    // een eigen vouwkarton met de looprichting langs de breedte van het vel (500)
    eigen.papiersoorten!.push({ id: "vk", naam: "Karton", kleur: "#ffffff", vellen: [vel(500, 700, 4, "breedte")], soort: "vouwkarton" } as Papiersoort);
    for (const [o, sleutel, matstukGedraaid] of [[magneetInzet(), "vouwkarton:vouwkarton", false], [eigen, "vouwkarton:vk", true]] as const) {
      const b = blikken(zonderGrijsbord(o).uit).find((x) => x.materiaal.groep.sleutel === sleutel)!;
      const pl = b.mat.indeling.plaatsen[0]!;
      expect([pl.deel.code, pl.deel.looprichting, pl.b, pl.h, pl.gedraaid]).toEqual(["VK1", "x", 216, 306, true]);
      expect([b.mat.indeling.looprichting, b.mat.indeling.matstuk!.gedraaid]).toEqual(["y", matstukGedraaid]);
      // in het bestand: de twee langste rillijnen (de lange randen van het plateau) lopen langs y
      const lang = [...b.rillen].sort((p, q) => lengte(q) - lengte(p)).slice(0, 2);
      expect(lengte(lang[1]!)).toBeGreaterThan(190);
      for (const l of lang) expect(Math.abs(l.van.x - l.naar.x)).toBeLessThan(0.01);
      expect(foutenVanMat(b)).toEqual([]);
    }
  });
});

describe("CR9, CM7: wat op geen mat past", () => {
  it("CR9: het deel van 492 × 334 staat in pastNiet met code, maat en reden, en in geen bestand", () => {
    const m = materiaalVan(groot().uit, "papier:p1");
    expect(m.pastNiet).toEqual([{ code: "P1", b: 492, h: 334, reden: "te-groot" }]);
    expect(inBestand(groot(), "papier:p1")).not.toContain("P1");
    expect(inBestand(groot(), "papier:p1")).toHaveLength(m.groep.delen.length - 1);
    expect(m.tekort).toBeNull();
    // geen enkel bestand heeft een deel van die maat
    for (const b of blikken(groot().uit)) expect(Math.max(b.mat.indeling.blok.b, b.mat.indeling.blok.h)).toBeLessThanOrEqual(MAT.groot.snijvlak.h);
  });

  it("CR9: de strook van 647 × 61 met de overmaatlijnen op 645 en 59 staat met beide standen van CI11a in pastNiet", () => {
    for (const [g, b, h] of [[plan().aan, 645, 59], [plan().uit, 647, 61]] as const) {
      const m = materiaalVan(g.uit, "papier:p1");
      expect(m.groep.delen.map((d) => [d.code, d.naDrogenSnijden.map((l) => [l.van.x, l.van.y, l.naar.x, l.naar.y])])).toEqual([["P1", [[645, 0, 645, 61], [0, 59, 647, 59]]]]);
      expect(m.pastNiet).toEqual([{ code: "P1", b, h, reden: "te-groot" }]);
      expect(m.matten).toEqual([]);
    }
  });

  it('CR9, CM3: "Linnen – Kast buiten" 452,5 × 196,5 en "Vel – Kast binnen" 430,5 × 162,5 liggen op de grote mat', () => {
    for (const g of [plan().aan, plan().uit]) {
      const linnen = waar(materiaalVan(g.uit, "papier:linnen"), "P4")!;
      expect([linnen.plaats.b, linnen.plaats.h, linnen.plaats.gedraaid, linnen.mat.indeling.mat, linnen.mat.indeling.bron]).toEqual([196.5, 452.5, true, "groot", "rol"]);
      const kast = waar(materiaalVan(g.uit, "papier:p2"), "P3")!;
      expect([kast.plaats.b, kast.plaats.h, kast.plaats.gedraaid, kast.mat.indeling.mat, kast.mat.indeling.bron]).toEqual([162.5, 430.5, true, "groot", "matstuk"]);
      expect(blikken(g.uit).flatMap(foutenVanMat)).toEqual([]);
    }
  });

  it("CM7: het binnenkruis van 424 × 266 past op de grote mat; staat die uit, dan staat het in pastNiet met die reden", () => {
    const op = waar(materiaalVan(groot().uit, "papier:p2"), "P12")!;
    expect([op.plaats.b, op.plaats.h, op.mat.indeling.mat]).toEqual([266, 424, "groot"]);
    const m = materiaalVan(grootAlleenKlein().uit, "papier:p2");
    expect(m.pastNiet).toEqual([{ code: "P12", b: 424, h: 266, reden: "grote-mat-uit" }]);
    expect(inBestand(grootAlleenKlein(), "papier:p2")).toEqual(["P13", "P14"]);
    // CR9: het kruis van 492 × 334 past ook op de grote mat niet: de reden blijft "te groot"
    expect(materiaalVan(grootAlleenKlein().uit, "papier:p1").pastNiet).toEqual([{ code: "P1", b: 492, h: 334, reden: "te-groot" }]);
  });

  it("CM7: geen vel is lang genoeg: de bodem van 330 × 172 en de wanden van 334 × 62 passen op geen vel grijsbord (210 × 297)", () => {
    const m = materiaalVan(groot().uit, "grijsbord:2");
    expect(m.groep.stukken.map((s) => [s.breedte, s.hoogte])).toEqual([[148, 210], [210, 297]]);
    expect(m.pastNiet).toEqual([
      { code: "A", b: 330, h: 172, reden: "geen-vel-lang-genoeg" },
      { code: "B1", b: 334, h: 62, reden: "geen-vel-lang-genoeg" },
      { code: "B2", b: 334, h: 62, reden: "geen-vel-lang-genoeg" },
    ]);
    expect(inBestand(groot(), "grijsbord:2")).toHaveLength(m.groep.delen.length - 3);
  });

  it("CR10: past een deel alleen met een smallere rand, dan heeft het een eigen mat met de melding; de rand is ten minste 6,35", () => {
    // "alleen klein": de zijden van 280 × 290 passen niet met 10 mm rand op een stuk van 304,8 lang; wel met 7,4
    const smal = blikken(grootAlleenKlein().uit).filter((b) => b.mat.indeling.smalleRand);
    expect(smal.map((b) => b.mat.codes)).toEqual([[["P2"]], [["P3"]]]);
    for (const b of smal) {
      expect(b.mat.indeling.rand).toBeCloseTo((304.8 - 290) / 2, 6);
      expect(b.mat.indeling.rand).toBeGreaterThanOrEqual(RAND_MINIMUM);
      expect(b.materiaal.keuze.rand).toBe(10);
      expect(foutenVanMat(b)).toEqual([]);
    }
    expect(blikken(groot().uit).filter((b) => b.mat.indeling.smalleRand)).toEqual([]);
  });
});

describe("CR12: gelijke matten", () => {
  it("CR12: twee gelijke matten geven één bestand en keer 2, met de codes van beide", () => {
    const m = materiaalVan(zwenkKlein().uit, "papier:p1");
    expect(m.matten.map((x) => [x.nummer, x.keer, x.codes])).toEqual([
      [1, 1, [["P1", "P2", "P3", "P8", "P9"]]],
      [2, 2, [["P6", "P10", "P11"], ["P7", "P12", "P13"]]],
      [3, 1, [["P5", "P4", "P14", "P15"]]],
    ]);
    const dubbel = m.matten[1]!;
    // de delen van de tweede keer hebben, in volgorde, dezelfde contour als die op de plaatsen van het bestand
    const contour = (code: string) => JSON.stringify(m.groep.delen.find((d) => d.code === code)!.contour);
    expect(dubbel.codes[1]!.map(contour)).toEqual(dubbel.indeling.plaatsen.map((p) => contour(p.deel.code)));
    expect(dubbel.indeling.plaatsen.map((p) => p.deel.code)).toEqual(dubbel.codes[0]);
    // de titels in de bestanden tellen door zonder gat
    expect(m.matten.map((x) => /<title>([^<]*)<\/title>/.exec(x.svg)![1])).toEqual(["Sierpapier 1 – mat 1", "Sierpapier 1 – mat 2", "Sierpapier 1 – mat 3"]);
    expect(blikken(zwenkKlein().uit).flatMap(foutenVanMat)).toEqual([]);
  });
});

describe("CM5, CM6, CM9, CM10: vellen en matten", () => {
  it("CM5: de zwenkdoos met alleen vellen van 304,8 × 304,8: het sierpapier op vier vellen (niet meer dan nodig), het binnenpapier past niet", () => {
    const sier = materiaalVan(zwenkKlein().uit, "papier:p1");
    // besluit 1: de delen zijn die van de handleiding voor deze vellen: het kruis van 402 × 312 is in stukken verdeeld
    expect(sier.groep.delen).toHaveLength(15);
    expect(sier.pastNiet).toEqual([]);
    expect(sier.tekort).toBeNull();
    const vellen = sier.matten.reduce((n, x) => n + x.keer, 0);
    expect(vellen).toBe(4);
    // niet meer dan nodig: het oppervlak van de delen vraagt ten minste vier keer het bruikbare vlak van 284,8 × 284,8 (CM4)
    const nodig = sier.groep.delen.reduce((s, d) => s + oppervlak(d.contour), 0);
    expect(Math.ceil(nodig / (284.8 * 284.8))).toBe(4);
    for (const x of sier.matten) expect([x.indeling.mat, x.indeling.bron, x.indeling.stuk]).toEqual(["klein", "vel", { breedte: 304.8, hoogte: 304.8 }]);
    // besluit 1: het binnenpapier (binnenkruis 334 × 244) past op geen vel: de soort als geheel gemeld, geen delen, geen bestand
    const binnen = materiaalVan(zwenkKlein().uit, "papier:p2");
    expect([binnen.groep.geenBestand, binnen.groep.delen, binnen.matten, binnen.pastNiet, binnen.tekort]).toEqual(["past-niet", [], [], [], null]);
    // samen niet meer dan zes vellen (plan, hoofdstuk 7)
    expect(vellen + binnen.matten.length).toBeLessThanOrEqual(6);
  });

  it("CM5, PL10: met uitVoorraad zijn de vellen de echte stukken; het kleinste stuk waarin een blok past gaat eerst", () => {
    const o = metVellen(referentiekaart("modulair-zwenkdoos"), [vel(210, 297, 2), vel(500, 700, 3)]);
    o.papiersoorten!.find((p) => p.id === "p1")!.uitVoorraad = true;
    const g = zonderGrijsbord(o);
    const [sier, binnen] = [materiaalVan(g.uit, "papier:p1"), materiaalVan(g.uit, "papier:p2")];
    // PL10: uitVoorraad wordt doorgegeven, per papiersoort; de stukken zijn de vellen van het ontwerp, met hun aantal
    expect([sier.groep.uitVoorraad, binnen.groep.uitVoorraad]).toEqual([true, false]);
    expect(sier.groep.stukken).toEqual([vel(210, 297, 2), vel(500, 700, 3)]);
    expect(sier.profiel.stukken).toEqual(sier.groep.stukken);
    // CM5: de acht stroken van 111,5 × 41 op het stuk van 210 × 297; de zijden van 268 × 235 uit het vel van 500 × 700
    expect(sier.matten.map((x) => [x.indeling.bron, x.indeling.stuk, x.codes[0]!.length])).toEqual([
      ["vel", { breedte: 210, hoogte: 297 }, 8],
      ["matstuk", { breedte: 288, hoogte: 490 }, 2],
    ]);
    // het binnenpapier heeft dezelfde vellen, zonder uitVoorraad: het kleinste verbruikte oppervlak is twee matstukken uit 500 × 700
    expect(binnen.matten.map((x) => [x.indeling.bron, x.indeling.stuk, x.codes])).toEqual([
      ["matstuk", { breedte: 264, hoogte: 354 }, [["P12"]]],
      ["matstuk", { breedte: 220, hoogte: 354 }, [["P13", "P14"]]],
    ]);
    expect(blikken(g.uit).flatMap(foutenVanMat)).toEqual([]);
  });

  it("CM6: met alleen klein is geen blok langer dan 292,1 mm en geen stuk langer dan 304,8 mm", () => {
    const bl = blikken(grootAlleenKlein().uit);
    expect(bl.length).toBe(5);
    for (const b of bl) {
      expect(b.mat.indeling.mat).toBe("klein");
      expect(Math.max(b.mat.indeling.blok.b, b.mat.indeling.blok.h, b.g.breedte, b.g.hoogte)).toBeLessThanOrEqual(MAT.klein.snijvlak.h + 1e-9);
      expect(Math.max(b.mat.indeling.stuk.breedte, b.mat.indeling.stuk.hoogte)).toBeLessThanOrEqual(MAT.klein.raster.h + 1e-9);
    }
    expect(bl.flatMap(foutenVanMat)).toEqual([]);
    // automatisch: dezelfde delen liggen op de grote mat
    expect(new Set(blikken(groot().uit).filter((b) => b.materiaal.groep.soort === "papier").map((b) => b.mat.indeling.mat))).toEqual(new Set(["groot", "klein"]));
  });

  it("CM6: alleen groot legt ook een kort vel op de grote mat; alleen klein kort een lang vel in tot stukken van 304,8", () => {
    const o = metVellen(referentiekaart("modulair-zwenkdoos"), [vel(304.8, 304.8)]);
    const grote = blikken(zonderGrijsbord(o, "groot").uit);
    expect(grote.map((b) => [b.mat.indeling.mat, b.mat.indeling.stuk.hoogte])).toEqual(grote.map(() => ["groot", 304.8]));
    expect(grote.map((b) => b.mat.codes)).toEqual(blikken(zwenkKlein().uit).map((b) => b.mat.codes));
    const lang = metVellen(referentiekaart("o2"), [vel(300, 600)]);
    const kort = blikken(zonderGrijsbord(lang, "klein").uit).filter((b) => b.materiaal.groep.soort === "papier");
    expect(kort.length).toBeGreaterThan(0);
    for (const b of kort) expect([b.mat.indeling.mat, b.mat.indeling.ingekort, b.mat.indeling.stuk.hoogte <= 304.8]).toEqual(["klein", true, true]);
    expect(kort.flatMap(foutenVanMat)).toEqual([]);
  });

  it("CM9: het deel VK1 van 192 × 192 op het vel van 500 × 700 geeft een matstuk van 212 × 212 en de kleine mat", () => {
    const vk = materiaalVan(plan().aan.uit, "vouwkarton:vouwkarton");
    expect(vk.groep.stukken).toEqual([vel(500, 700, 4)]);
    expect(vk.matten).toHaveLength(1);
    const { mat, bron, stuk, matstuk, blok, plaatsen } = vk.matten[0]!.indeling;
    expect([mat, bron, stuk, blok]).toEqual(["klein", "matstuk", { breedte: 212, hoogte: 212 }, { b: 195.65, h: 195.65 }]);
    expect([plaatsen[0]!.deel.code, plaatsen[0]!.b, plaatsen[0]!.h]).toEqual(["VK1", 192, 192]);
    expect([matstuk!.breedte, matstuk!.hoogte, matstuk!.vel]).toEqual([212, 212, { breedte: 500, hoogte: 700 }]);
    expect(matstuk!.resten).toHaveLength(2);
    expect(matstuk!.resten.reduce((s, r) => s + r.breedte * r.hoogte, 0)).toBeCloseTo(500 * 700 - 212 * 212, 6);
  });

  it("CM9: elk matstuk is het snijblok plus de rand aan elke zijde, ten hoogste 304,8 × 609,6; de resten zijn het vel min het matstuk", () => {
    let n = 0;
    for (const g of alle())
      for (const b of blikken(g.uit)) {
        const { matstuk, stuk, blok, rand, bron } = b.mat.indeling;
        expect(!!matstuk, b.naam).toBe(bron !== "vel");
        if (!matstuk) continue;
        n++;
        // CR4: het blok begint 6,35 uit de hoek; het eerste deel ligt rand uit de hoek
        expect([matstuk.breedte, matstuk.hoogte]).toEqual([stuk.breedte, stuk.hoogte]);
        expect(stuk.breedte, b.naam).toBeCloseTo(blok.b + BLOKHOEK + rand, 6);
        expect(stuk.hoogte, b.naam).toBeCloseTo(blok.h + BLOKHOEK + rand, 6);
        expect(stuk.breedte).toBeLessThanOrEqual(MAT.groot.raster.b + 1e-9);
        expect(stuk.hoogte).toBeLessThanOrEqual(MAT.groot.raster.h + 1e-9);
        if (bron === "rol") continue;
        expect(matstuk.resten.length).toBeLessThanOrEqual(2);
        expect(matstuk.resten.reduce((s, r) => s + r.breedte * r.hoogte, 0), b.naam).toBeCloseTo(matstuk.vel.breedte * matstuk.vel.hoogte - stuk.breedte * stuk.hoogte, 4);
      }
    expect(n).toBeGreaterThan(10);
  });

  it("CM10: te weinig vellen: de bestanden voor wat past, en het tekort met het oppervlak en de codes van wat ontbreekt", () => {
    const o = metVellen(referentiekaart("modulair-zwenkdoos"), [vel(304.8, 304.8, 2)]);
    const g = zonderGrijsbord(o);
    const m = materiaalVan(g.uit, "papier:p1");
    expect(m.matten.reduce((n, x) => n + x.keer, 0)).toBe(2);
    const ligt = m.matten.flatMap((x) => x.codes.flat());
    expect(m.tekort!.codes.length).toBeGreaterThan(0);
    // elk deel ligt op een mat of ontbreekt, nooit beide; niets staat in pastNiet (elk deel past op een vel)
    expect([...ligt, ...m.tekort!.codes].sort()).toEqual(m.groep.delen.map((d) => d.code).sort());
    expect(m.pastNiet).toEqual([]);
    const ontbreekt = m.groep.delen.filter((d) => m.tekort!.codes.includes(d.code));
    // het oppervlak is dat van de omhullenden van de delen die ontbreken
    const vak = (c: { x: number; y: number }[]) => (Math.max(...c.map((p) => p.x)) - Math.min(...c.map((p) => p.x))) * (Math.max(...c.map((p) => p.y)) - Math.min(...c.map((p) => p.y)));
    expect(m.tekort!.oppervlak).toBeCloseTo(ontbreekt.reduce((s, d) => s + vak(d.contour), 0), 3);
    expect(blikken(g.uit).flatMap(foutenVanMat)).toEqual([]);
    // met genoeg vellen is er geen tekort
    expect(materiaalVan(zwenkKlein().uit, "papier:p1").tekort).toBeNull();
  });
});

describe("4.4: de aansluiting op de papierlade", () => {
  it("PL6: papier zonder vel geeft geen snijbestand (geen-maat); linnen zonder vel telt als rol", () => {
    const g = zonderGrijsbord(voorbeeldVanHetPlan());
    expect(g.uit.materialen.map((m) => [m.groep.sleutel, m.groep.geenBestand ?? null, m.matten.length > 0])).toEqual([
      ["papier:p1", "geen-maat", false],
      ["papier:p2", "geen-maat", false],
      ["papier:linnen", null, true],
      ["vouwkarton:vouwkarton", null, true],
    ]);
    expect(materiaalVan(g.uit, "papier:linnen").groep.stukken).toEqual([{ breedte: 304.8, hoogte: 609.6, aantal: Infinity, rol: true }]);
  });

  it("4.4, PL8: geen bronbestand van de export importeert de papierlade of de papierbibliotheek", () => {
    const map = "src/boxbuilder/kern/cricut";
    const kern = readdirSync(map).filter((n) => n.endsWith(".ts")).map((n) => `${map}/${n}`);
    expect(kern.length).toBeGreaterThanOrEqual(13);
    // de legkaart en de bestanden van de export komen van een andere bouwer: alleen als zij er zijn
    const bestanden = [...kern, ...["src/boxbuilder/teken/cricutlegkaart.ts", "src/boxbuilder/ui/export/cricut.ts"].filter((p) => existsSync(p))];
    for (const pad of bestanden) {
      const imports = [...readFileSync(pad, "utf8").matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)].map((m) => m[1]!);
      expect(imports.filter((i) => /papierlade|papierbibliotheek/i.test(i)), pad).toEqual([]);
    }
  });
});
