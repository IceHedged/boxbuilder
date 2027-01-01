// 27.35 BO9, BO10, BO12 (0.9.12, aanvulling 1): de kruisjes van de boorgaten in het snijbestand voor de Cricut en op de
// legkaart. De toetsen lezen het geschreven snijbestand terug en rekenen de plaats van elk kruisje zelf na, uit de
// boorgaten van de vorm en de plaats van het deel op de mat.
import { describe, expect, it } from "vitest";
import { maakCricut, KLEUR, STANDAARD_KEUZES, type CricutKeuzes, type CricutMat, type CricutMateriaal, type MatIndeling, type Punt } from "../../../src/boxbuilder/kern/cricut";
import { codePaden, kruisPaden } from "../../../src/boxbuilder/kern/cricut/letters";
import { afstandTotStuk, opPlaats, snijpunt } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import { lees } from "../../../src/boxbuilder/kern/cricut/schrijven";
import { plaatLabels } from "../../../src/boxbuilder/kern/kartonindeling";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst, teSnijden } from "../../../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { cricutLegkaarten } from "../../../src/boxbuilder/teken/cricutlegkaart";
import { boorgaten, boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { doos2, doos6 } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const TOL = 0.01;
/** Doos 6 op groot grijsbord en (GROOT) de grote mat, zodat ook de lange wanden van de doos (B, 304 mm) op een mat liggen. */
const zes = (): Ontwerp => ({ ...doos6(), grijsbord: { formaten: [{ naam: "groot", breedte: 1000, hoogte: 700 }] } });
const GROOT: CricutKeuzes = { ...STANDAARD_KEUZES, materialen: { "grijsbord:2": { mat: "groot" } } };

function geval(o: Ontwerp, k: CricutKeuzes = STANDAARD_KEUZES) {
  const r = berekenTemplate(o);
  const uit = maakCricut(o, r, k);
  const karton = uit.materialen.filter((m) => m.groep.soort === "grijsbord");
  return { o, r, uit, karton, matten: karton.flatMap((m) => m.matten.map((mat) => ({ m, mat }))) };
}

/** Zelf nagerekend: de middens van de boorgaten van de delen op deze mat, in het blok (y omlaag), met de code van het deel. */
function verwacht(o: Ontwerp, r: ReturnType<typeof berekenTemplate>, i: MatIndeling): (Punt & { code: string; d: number })[] {
  const gaten = boorgaten(r) ?? {};
  const regels = teSnijden(effectieveStuklijst(o, r));
  return i.plaatsen.flatMap((pl) => {
    const p = regels.find((x) => plaatLabels(x).includes(pl.deel.code) || x.code === pl.deel.code.replace(/\d+$/, ""))!;
    // de plaat ligt met y omlaag; een boorgat meet y vanaf de onderrand
    return (gaten[p.code] ?? []).map((g) => ({ ...opPlaats({ x: g.x, y: p.breedte - g.y }, pl, pl.deel.h), code: pl.deel.code, d: g.d }));
  });
}

const lengte = (p: readonly Punt[]) => Math.hypot(p[1]!.x - p[0]!.x, p[1]!.y - p[0]!.y);
const midden = (p: readonly Punt[]): Punt => ({ x: (p[0]!.x + p[1]!.x) / 2, y: (p[0]!.y + p[1]!.y) / 2 });
const bij = (a: Punt, b: Punt) => Math.abs(a.x - b.x) <= TOL && Math.abs(a.y - b.y) <= TOL;
/** De kleinste afstand tussen twee lijnstukken; 0 als zij elkaar snijden. */
const tussen = (a: Punt, b: Punt, c: Punt, d: Punt) => (snijpunt(a, b, c, d) ? 0 : Math.min(afstandTotStuk(a, c, d), afstandTotStuk(b, c, d), afstandTotStuk(c, a, b), afstandTotStuk(d, a, b)));
const stukken = (p: { punten: Punt[]; gesloten: boolean }): [Punt, Punt][] => p.punten.slice(0, p.gesloten ? undefined : -1).map((a, j) => [a, p.punten[(j + 1) % p.punten.length]!]);
/** De lijnen van 5 mm in "schrijven" met hun midden op dit punt: liggend en staand. */
function kruisOp(mat: CricutMat, c: Punt) {
  const op = lees(mat.svg).groepen.schrijven.filter((p) => !p.gesloten && p.punten.length === 2 && Math.abs(lengte(p.punten) - 5) <= TOL && bij(midden(p.punten), c));
  return { liggend: op.filter((p) => Math.abs(p.punten[0]!.y - p.punten[1]!.y) <= TOL).length, staand: op.filter((p) => Math.abs(p.punten[0]!.x - p.punten[1]!.x) <= TOL).length };
}

const D6 = geval(zes(), GROOT);
const ZONDER_PEN = geval(zes(), { ...GROOT, pen: false });
const UIT = geval(zes(), { ...GROOT, boorgaten: false });

describe("BO9, BO10: een kruisje op elk boorgat in het snijbestand", () => {
  it("elk deel met boorgaten ligt op een mat; het aantal kruisjes is het aantal boorgaten van de delen op de mat", () => {
    expect(D6.karton.flatMap((m) => m.pastNiet)).toEqual([]);
    let totaal = 0;
    for (const { mat } of D6.matten) {
      expect(mat.controle.goed).toBe(true);
      const v = verwacht(D6.o, D6.r, mat.indeling);
      totaal += v.length * mat.keer;
      // twee lijnen per kruisje
      expect(mat.boorgaten?.paden.length ?? 0).toBe(2 * v.length);
      if (v.length) expect(mat.boorgaten!.d).toEqual([3]);
    }
    // doos 6: 8 armen × 2 lagen × 2 gaten, 8 in de doos, 4 per zwenkbak
    expect(boorgatTelling(D6.r)).toEqual({ perCode: { B: 8, BZ: 8, ZA: 32 }, totaal: 48 });
    expect(totaal).toBe(48);
  });

  it("de plaats van elk kruisje (± 0,01): twee lijnen van 5 mm, haaks, evenwijdig aan de randen, het midden op het gat", () => {
    for (const { mat } of D6.matten) for (const c of verwacht(D6.o, D6.r, mat.indeling)) expect(kruisOp(mat, c), `${c.code} op mat ${mat.nummer}`).toEqual({ liggend: 1, staand: 1 });
  });

  it("met 'code met de pen' uit is de groep schrijven precies de kruisjes", () => {
    const g = ZONDER_PEN;
    for (const { mat } of g.matten) {
      const v = verwacht(g.o, g.r, mat.indeling);
      const schrijven = lees(mat.svg).groepen.schrijven;
      expect(schrijven.length).toBe(2 * v.length);
      for (const p of schrijven) expect(v.some((c) => bij(midden(p.punten), c))).toBe(true);
      for (const c of v) expect(kruisOp(mat, c)).toEqual({ liggend: 1, staand: 1 });
    }
    expect(g.matten.some(({ mat }) => mat.boorgaten)).toBe(true);
  });

  it("de Cricut snijdt een boorgat niet: geen snijlijn binnen 2,5 mm van het midden van een gat", () => {
    let n = 0;
    for (const { mat } of D6.matten) {
      const snijden = lees(mat.svg).groepen.snijden.flatMap(stukken);
      for (const c of verwacht(D6.o, D6.r, mat.indeling)) {
        n++;
        expect(Math.min(...snijden.map(([a, b]) => afstandTotStuk(c, a, b)))).toBeGreaterThan(2.5);
      }
    }
    expect(n).toBeGreaterThan(0);
    // het boorgat staat ook niet bij de sneden van het deel
    for (const m of D6.karton) for (const d of m.groep.delen.filter((x) => m.groep.boorgaten?.[x.id])) expect(d.sneden).toEqual([]);
  });

  it("de code blijft ten minste 2 mm van elk kruisje; een arm van 15 mm houdt zijn code", () => {
    for (const { mat } of D6.matten) {
      const kruisen = mat.boorgaten?.paden ?? [];
      const codes = codePaden(mat.indeling, kruisen);
      expect(mat.zonderCode).toEqual(codes.zonderCode);
      expect(mat.zonderCode.filter((c) => /^ZA/.test(c))).toEqual([]);
      for (const k of kruisen)
        for (const [a, b] of codes.paden.flatMap(stukken)) expect(tussen(a, b, k.punten[0]!, k.punten[1]!)).toBeGreaterThanOrEqual(2 - 1e-6);
    }
  });

  it("een gedraaid deel: het kruisje draait mee en blijft evenwijdig aan de randen", () => {
    const deel = { id: "karton:X1", code: "X1", looprichting: null, b: 80, h: 20, contour: [{ x: 0, y: 0 }, { x: 80, y: 0 }, { x: 80, y: 20 }, { x: 0, y: 20 }], verschuiving: { x: 0, y: 0 }, rillen: [], sneden: [], zonderOvermaat: false, losStuk: false };
    const i = { plaatsen: [{ deel, x: 10, y: 30, b: 20, h: 80, gedraaid: true }] } as unknown as MatIndeling;
    const paden = kruisPaden(i, { "karton:X1": [{ x: 7, y: 5, d: 3 }] });
    // (x, y) → (h − y, x) en dan verschuiven: (20 − 5 + 10, 7 + 30)
    expect(paden.map((p) => p.punten)).toEqual([[{ x: 22.5, y: 37 }, { x: 27.5, y: 37 }], [{ x: 25, y: 34.5 }, { x: 25, y: 39.5 }]]);
    expect(paden.every((p) => p.groep === "schrijven" && !p.gesloten)).toBe(true);
    expect(kruisPaden(i)).toEqual([]);
  });
});

describe("BO10: de keuze 'boorgaten met de pen'", () => {
  it("afwezig = aan; uit: geen kruisjes in het snijbestand, en het bestand is dat zonder kruisjes", () => {
    expect("boorgaten" in STANDAARD_KEUZES).toBe(false);
    expect(geval(zes(), { ...GROOT, boorgaten: true }).uit).toEqual(D6.uit);
    const uit = UIT;
    expect(uit.matten.length).toBeGreaterThan(0);
    for (const { m, mat } of uit.matten) {
      expect(mat.boorgaten).toBeUndefined();
      // de groep schrijven is precies de code van elk deel, zoals zonder boorgaten
      const codes = codePaden(mat.indeling);
      expect(lees(mat.svg).groepen.schrijven.length).toBe(codes.paden.length);
      for (const c of verwacht(uit.o, uit.r, mat.indeling)) expect(kruisOp(mat, c)).toEqual({ liggend: 0, staand: 0 });
      // de gegevens blijven: het scherm toont de keuze ook als zij uit staat
      expect(m.groep.boorgaten).toBeDefined();
    }
    const zonderPen = geval(zes(), { ...GROOT, boorgaten: false, pen: false });
    for (const { mat } of zonderPen.matten) expect(mat.svg).not.toContain(KLEUR.schrijven);
  });
});

describe("BO12: zonder het veld gaten is alles gelijk aan nu", () => {
  const ZD = voorbeeldRomp("zwenk");
  it("de bestaande zwenkdoos: geen boorgaten, geen kruisjes; de keuze verandert niets", () => {
    const aan = geval(ZD);
    expect(boorgaten(aan.r)).toBeUndefined();
    expect(aan.karton.length).toBeGreaterThan(0);
    for (const m of aan.karton) expect("boorgaten" in m.groep).toBe(false);
    for (const { mat } of aan.matten) {
      expect("boorgaten" in mat).toBe(false);
      // de groep schrijven is precies de codes van nu
      expect(lees(mat.svg).groepen.schrijven.length).toBe(codePaden(mat.indeling).paden.length);
    }
    for (const k of [{ boorgaten: false }, { boorgaten: true }]) expect(geval(ZD, { ...STANDAARD_KEUZES, ...k }).uit).toEqual(aan.uit);
    const kaarten = cricutLegkaarten(aan.uit, "x", "nl").map((k) => k.svg).join("");
    expect(kaarten).not.toContain("data-kruis");
    expect(kaarten).not.toContain("kruisje");
  });
});

describe("BO10: de legkaart", () => {
  const kaartenVan = (g: ReturnType<typeof geval>, taal: "nl" | "en" = "nl") => cricutLegkaarten(g.uit, "x", taal).map((k) => k.svg);
  const platTekst = (svg: string) => svg.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  it("toont de kruisjes en zegt: Boor op elk kruisje een gat van 3 mm.", () => {
    const kaarten = kaartenVan(D6);
    const kruisjes = kaarten.reduce((n, k) => n + (k.match(/data-kruis="1"/g)?.length ?? 0), 0);
    expect(kruisjes).toBe(D6.matten.reduce((n, { mat }) => n + (mat.boorgaten?.paden.length ?? 0), 0));
    expect(kruisjes).toBeGreaterThan(0);
    const metKruis = kaarten.filter((k) => k.includes("data-kruis"));
    for (const k of metKruis) {
      expect(platTekst(k)).toMatch(/Boor op elk kruisje een gat van 3 mm\./);
      expect(platTekst(k)).toMatch(/de groep met de codes en de kruisjes/);
    }
    for (const k of kaartenVan(D6, "en").filter((x) => x.includes("data-kruis"))) expect(platTekst(k)).toMatch(/Drill a hole of 3 mm on each cross\./);
  });
  it("code met de pen uit: de handeling noemt alleen de kruisjes; boorgaten uit: geen zin en geen kruisje", () => {
    const zonderPen = kaartenVan(ZONDER_PEN).filter((k) => k.includes("data-kruis"));
    expect(zonderPen.length).toBeGreaterThan(0);
    for (const k of zonderPen) expect(platTekst(k)).toMatch(/de groep met de kruisjes/);
    const uit = kaartenVan(UIT).join("");
    expect(uit).not.toContain("data-kruis");
    expect(platTekst(uit)).not.toMatch(/kruisje/);
    expect(platTekst(uit)).toMatch(/de groep met de codes en zet/);
  });
});

describe("BO10, BO11: een deel met boorgaten dat op geen mat ligt", () => {
  const plat = (g: ReturnType<typeof geval>, taal: "nl" | "en" = "nl") => cricutLegkaarten(g.uit, "x", taal).map((k) => k.svg.replace(/<title>.*?<\/title>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
  const zin = (n: number, codes: string) => `Boorgaten zonder kruisje van de Cricut: ${n} (op ${codes}). Teken ze zelf af: de kruisjes en hun maten staan op de aftekentekening.`;

  it("doos 6 op de gewone vellen: het overzicht noemt de 8 gaten van B1 en B2; met de kruisjes op de matten samen alle 48", () => {
    const g = geval(doos6());
    const buiten = g.karton.flatMap((m) => m.pastNiet.map((p) => p.code));
    expect(buiten).toEqual(expect.arrayContaining(["B1", "B2"]));
    // zelf geteld: de gaten van de delen die niet passen
    expect(g.karton.map((m) => m.zonderKruis)).toEqual([{ aantal: 8, codes: ["B1", "B2"] }]);
    const opMat = g.matten.reduce((n, { mat }) => n + ((mat.boorgaten?.paden.length ?? 0) / 2) * mat.keer, 0);
    expect(opMat + 8).toBe(boorgatTelling(g.r).totaal);
    expect(plat(g)[0]).toContain(zin(8, "B1, B2"));
    expect(plat(g, "en")[0]).toContain("Drill holes without a cross from the Cricut: 8 (on B1, B2).");
  });

  it("de vellen zijn op (CM10): ook die gaten tellen mee", () => {
    const g = geval({ ...doos6(), grijsbord: { formaten: [{ naam: "A4", breedte: 210, hoogte: 297, voorraad: 1 }] } });
    const m = g.karton[0]!;
    expect(m.tekort!.codes.length).toBeGreaterThan(0);
    const opMat = m.matten.reduce((n, x) => n + ((x.boorgaten?.paden.length ?? 0) / 2) * x.keer, 0);
    expect(m.zonderKruis!.aantal).toBe(48 - opMat);
    expect(m.zonderKruis!.aantal).toBeGreaterThan(8);
    expect(plat(g).join(" ")).toContain(`Boorgaten zonder kruisje van de Cricut: ${48 - opMat} `);
  });

  it("geen zin: als elk deel op een mat ligt, als de keuze uit staat, en zonder boorgaten (BO12)", () => {
    for (const g of [D6, geval(doos6(), { ...STANDAARD_KEUZES, boorgaten: false }), geval({ ...voorbeeldRomp("zwenk"), grijsbord: { formaten: [{ naam: "klein", breedte: 100, hoogte: 100 }] } })]) {
      for (const m of g.uit.materialen) expect("zonderKruis" in m).toBe(false);
      expect(plat(g).join(" ")).not.toContain("zonder kruisje");
    }
  });
});

describe("BO9, BO10: doos 2, de wand met de lade-opening (WU1) op de grote mat", () => {
  const g = geval({ ...doos2(), grijsbord: { formaten: [{ naam: "groot", breedte: 1000, hoogte: 700 }] } }, GROOT);
  it("elk gat van de aansluiting heeft zijn kruisje, gemeten vanaf de rand met de opening (de onderkant)", () => {
    const per = boorgaten(g.r)!;
    let n = 0;
    for (const { mat } of g.matten) {
      expect(mat.controle.goed).toBe(true);
      for (const pl of mat.indeling.plaatsen.filter((p) => p.deel.code === "WU1")) {
        // een plaat met een vorm ligt zoals haar vorm: y = 0 is de onderkant, met de opening
        expect(pl.deel.contour.filter((p) => p.y > 0 && p.y < pl.deel.h)).toHaveLength(2);
        for (const gat of per.WU1!) {
          n++;
          expect(kruisOp(mat, opPlaats({ x: gat.x, y: gat.y }, pl, pl.deel.h))).toEqual({ liggend: 1, staand: 1 });
        }
      }
    }
    expect(n).toBe(per.WU1!.length);
    expect(n).toBeGreaterThan(0);
    // de andere delen met boorgaten liggen ook op een mat
    expect(g.karton.flatMap((m) => m.pastNiet)).toEqual([]);
  });
});
