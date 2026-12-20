// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap C, deel C6: de maat van het voorwerp (VM1–VM4; V374,
// V375, V388, V389). MT50: eerst rood (er was nog geen voorwerp-maat). De voorbeelden van 27.27 (de Lege basisdoos met
// een voorwerp van 220 × 60 × 80, het flesje, de pen, de losse bak) komen uit de echte uitvoer: `doosMaten`,
// `cellenVan`, `berekenTemplate`, `pasToe` en het bestand.
import { describe, expect, it } from "vitest";
import type { Niveau, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { alleRuimteMaten, cellenVan, doosMaten } from "../src/boxbuilder/kern/modulair/cellen";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { isWeigering, pasToe, zetDoosMaat } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { doosVraag, metVoorwerpMaat, voorwerpMeldingen, voorwerpVragen, VOORWERP_MAAT } from "../src/boxbuilder/kern/modulair/voorwerp-maat";
import type { Ontwerp, Vak } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { STANDAARD_VOORWERPEN } from "../src/boxbuilder/kern/voorwerpen";
import type { Voorwerp } from "../src/boxbuilder/kern/bouwstenen/uitsnede";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { metRuimte, vastgezet } from "./helpers/ontwerpen-093";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const p = 0.2;
const t = 2;
const fles = STANDAARD_VOORWERPEN[0]!;
const groot: Voorwerp = { id: "groot", naam: "Groot", vorm: "rechthoek", l: 220, b: 60, h: 80 };
const pen: Voorwerp = { id: "pen", naam: "Pen", vorm: "rechthoek", l: 140, b: 12, h: 12 };
const leeg = () => voorbeeld("leeg", "nl");
const met = (v: Voorwerp, maat = true): Vak => ({ aandeel: 1, voorwerp: v, ...(maat ? { voorwerpMaat: true } : {}) });
/** De Lege basisdoos met deze ruimte. */
const ruimte = (r: Ruimte): Ontwerp => metRuimte("leeg", r);
const eenVak = (vak: Vak, inhoud: Ruimte["inhoud"] = {}): Ruimte => ({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [vak] }] }, inhoud });
const par = (o: Ontwerp, n: "Li" | "Wi" | "Hi") => metVoorwerpMaat(o).parameters[n]!.waarde;
const codes = (o: Ontwerp) => voorwerpMeldingen(o).map((m) => m.code);
const meldingen = (o: Ontwerp) => berekenTemplate(o).meldingen;
const weigering = (x: object) => (isWeigering(x) ? x.reden : "ontwerp");
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;

describe("VM1: de vraag van een vak (het voorwerp + 2 × 1,0 + de marge van de inhoud, naar boven op 0,5)", () => {
  it("de constanten komen uit de bouwstenen (IZ3, IZ5, IZ7, IZ8, OP3, BE1)", () => {
    expect(VOORWERP_MAAT).toEqual({ speling: 1, inzetSpeling: 0.5, inzetMarge: 6, rand: 8, spleet: 1, vrij: 3 });
  });
  it("de Lege basisdoos met een voorwerp van 220 × 60 × 80: het vak 222 × 62, hoogte 83", () => {
    const v = voorwerpVragen(ruimte(eenVak(met(groot))));
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ ruimte: "", rij: 0, vak: 0, niveau: 0, a: 222, b: 62, h: 83 });
  });
  it("het flesje 120 × 40 × 24: leeg 122 × 42; met een inzet 135 × 55; met een plateau 141 × 61", () => {
    const vraag = (o: Ontwerp) => voorwerpVragen(o)[0]!;
    const fl = ruimte(eenVak(met(fles)));
    expect(vraag(fl)).toMatchObject({ a: 122, b: 42, h: 27 });
    const inzet = pasToe(fl, { soort: "inzet" }, "0.0.0");
    if (isWeigering(inzet)) throw new Error(inzet.reden);
    expect(vraag(inzet)).toMatchObject({ a: 135, b: 55, h: 27 });
    const bed = pasToe(fl, { soort: "plateau", type: "bed", lagen: 3 }, "0.0.0");
    if (isWeigering(bed)) throw new Error(bed.reden);
    // BE3: met een plateau met bed: + t + 2p (de onderste laag, op de vloer)
    expect(vraag(bed)).toMatchObject({ a: 141, b: 61, h: r6(24 + 3 + t + 2 * p) });
    const door = pasToe(fl, { soort: "plateau", type: "door", lagen: 3 }, "0.0.0");
    if (isWeigering(door)) throw new Error(door.reden);
    // BE3: door: het voorwerp staat op de vloer
    expect(vraag(door)).toMatchObject({ a: 141, b: 61, h: 27 });
  });
  it("richting breedte: l langs de doorlopende schotten (A), b haaks op de rij", () => {
    const o = ruimte({ vakindeling: { richting: "breedte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(groot)] }] }, inhoud: {} });
    expect(par(o, "Wi")).toBe(222.5);
    expect(par(o, "Li")).toBe(200);
  });
  it("zonder de keuze (of zonder voorwerp) geen vraag", () => {
    expect(voorwerpVragen(ruimte(eenVak(met(groot, false))))).toEqual([]);
    expect(voorwerpVragen(ruimte(eenVak({ aandeel: 1, voorwerpMaat: true })))).toEqual([]);
  });
});

describe("VM2, V375, V389: de doos groeit en krimpt niet; vastMm wordt bij het bouwen afgeleid", () => {
  const o = () => ruimte(eenVak(met(groot)));
  it("Li = 222 + 0,4 → 222,5; Wi blijft 130 (62 past); Hi = 80 + 3 + 0,2 → 83,5", () => {
    expect([par(o(), "Li"), par(o(), "Wi"), par(o(), "Hi")]).toEqual([222.5, 130, 83.5]);
    expect(doosVraag(o())).toEqual({ Li: 222.5, Wi: 62.5, Hi: 83.5 });
    const d = doosMaten(o());
    expect([r6(d.netto.lengte), r6(d.netto.breedte), r6(d.Hr)]).toEqual([222.1, 129.6, 83.3]);
    // het enige vak neemt de rest (er is geen vrij vak): het voorwerp past
    expect(d.vakken[0]!.b).toBeGreaterThanOrEqual(222 - 1e-9);
    expect(d.vakken[0]!.niveaus[0]!.netto.hoogte).toBeGreaterThanOrEqual(83 - 1e-9);
  });
  it("de doos krimpt niet: een grotere invoer blijft", () => {
    const groter = { ...o(), parameters: { ...o().parameters, Li: vastgezet(300), Hi: vastgezet(100) } };
    expect([par(groter, "Li"), par(groter, "Wi"), par(groter, "Hi")]).toEqual([300, 130, 100]);
  });
  it("de basisdoos (O1) rekent met de gegroeide maat; geen kader breekt", () => {
    const r = berekenTemplate(o());
    const A = r.blokken.find((b) => b.id === "A")!;
    // de bodem A: Li × Wi (O1, H11.1)
    expect([r6(A.max[0] - A.min[0]), r6(A.max[2] - A.min[2])]).toEqual([222.5, 130]);
    expect(kaderFouten(o())).toEqual([]);
    expect(r.meldingen.filter((m) => m.code.startsWith("voorwerp"))).toEqual([]);
  });
  it("het voorwerp schrijft vastMm van zijn vak en zijn rij, de rest verdelen de vrije vakken (V3)", () => {
    const vi: Ruimte["vakindeling"] = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(fles), { aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] };
    const x = ruimte({ vakindeling: vi, inhoud: {} });
    const d = doosMaten(x);
    expect(d.maten.rijen[0]!.vakken[0]).toBe(122);
    expect(d.maten.rijen[0]!.maat).toBe(42);
    expect(r6(d.maten.rijen[1]!.maat)).toBe(r6(129.6 - 42 - 2.4));
    // de doos groeit niet (122 + 20 + 2,4 past in 199,6)
    expect([par(x, "Li"), par(x, "Wi"), par(x, "Hi")]).toEqual([200, 130, 70]);
    // V389: het ontwerp zelf (het bestand) krijgt geen vastMm en geen andere Li
    expect(x.modulair!.ruimte.vakindeling.rijen[0]!.vakken[0]!.vastMm).toBeUndefined();
    expect(x.parameters.Li!.waarde).toBe(200);
  });
  it("een eigen vastMm van het voorwerpvak wordt overschreven (het voorwerp is de bron, ME2)", () => {
    const vi: Ruimte["vakindeling"] = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ ...met(fles), vastMm: 60 }, { aandeel: 1 }] }] };
    expect(doosMaten(ruimte({ vakindeling: vi, inhoud: {} })).maten.rijen[0]!.vakken[0]).toBe(122);
  });
  it("de vrije vakken ten minste 20 (vmin, MA8 b)", () => {
    const vi: Ruimte["vakindeling"] = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(groot), { aandeel: 1 }] }] };
    const x = ruimte({ vakindeling: vi, inhoud: {} });
    // 222 + 2,4 + 20 = 244,4; + 0,4 = 244,8 → 245
    expect(par(x, "Li")).toBe(245);
    expect(doosMaten(x).maten.rijen[0]!.vakken[1]).toBeGreaterThanOrEqual(20 - 1e-9);
  });
  it("zonder voorwerpMaat verandert er niets (G22): hetzelfde object, dezelfde maten", () => {
    for (const naam of ["leeg", "naaidoos", "bakInBak", "luikjes", "inzetEigen"] as const) {
      const x = voorbeeld(naam, "nl");
      expect(metVoorwerpMaat(x)).toBe(x);
      expect(voorwerpMeldingen(x)).toEqual([]);
    }
    const uit = ruimte(eenVak(met(groot, false)));
    expect(metVoorwerpMaat(uit)).toBe(uit);
    const [a, b] = [doosMaten(uit), doosMaten(leeg())];
    expect([a.netto, a.Hr, a.maten]).toEqual([b.netto, b.Hr, b.maten]);
  });
  it("een tweede keer verandert niets (afgeleid, niet opgestapeld)", () => {
    const een = metVoorwerpMaat(o());
    expect(metVoorwerpMaat(een)).toBe(een);
    expect(metVoorwerpMaat({ ...een }).parameters).toEqual(een.parameters);
  });
});

describe("VM3: twee voorwerpen in één rij: de rij neemt de grootste en meldt het", () => {
  const twee = (rijen = 1) =>
    ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(fles), met(pen)] }, ...Array.from({ length: rijen - 1 }, () => ({ aandeel: 1, vakken: [{ aandeel: 1 }] }))] }, inhoud: {} });
  it("het flesje (42) en een pen 140 × 12 × 12 (14): de rij is 42; de melding noemt rij 1", () => {
    const v = voorwerpVragen(twee());
    expect(v.map((x) => x.b)).toEqual([42, 14]);
    expect(voorwerpMeldingen(twee())).toEqual([{ code: "voorwerpRij", waarden: { rij: 1, pad: "" } }]);
    expect(meldingen(twee())).toContainEqual({ code: "voorwerpRij", waarden: { rij: 1, pad: "" } });
    // A: 122 + 2,4 + 142 = 266,4; + 0,4 → 267
    expect(par(twee(), "Li")).toBe(267);
    // met een tweede (vrije) rij is de rij precies 42
    expect(doosMaten(twee(2)).maten.rijen[0]!.maat).toBe(42);
  });
  it("geen weigering (AR10): het gereedschap zet het tweede voorwerp", () => {
    const een = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(fles), { aandeel: 1 }] }] }, inhoud: {} });
    const x = pasToe(een, { soort: "voorwerp", voorwerp: pen, maat: true }, "0.1.0");
    expect(weigering(x)).toBe("ontwerp");
    expect(codes(x as Ontwerp)).toEqual(["voorwerpRij"]);
  });
  it("twee voorwerpen met dezelfde maat: geen melding", () => {
    const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(fles), met(fles)] }] }, inhoud: {} });
    expect(codes(o)).toEqual([]);
  });
});

describe("VM4: de keten in een losse bak (de ruimte, de bak, de cel, de doos)", () => {
  const bak = (vak: Vak = met(groot)): Ontwerp => ruimte(eenVak({ aandeel: 1 }, { "0.0": [{ module: { soort: "bak", lussen: true, ruimte: eenVak(vak) } }] }));
  it("de bak Li 222,5; de cel 228,9; de doos 229,5. Hoogte: de bak 83,5; de doos 87", () => {
    const v = voorwerpVragen(bak());
    expect(v.find((x) => x.ruimte === "0.0.0")).toMatchObject({ a: 222, b: 62, h: 83 });
    expect(v.find((x) => x.ruimte === "")).toMatchObject({ a: r6(222.5 + 2 * t + 2 * p + 2), b: r6(62.5 + 2 * t + 2 * p + 2), h: r6(83.5 + t + p + 1) });
    expect(v.find((x) => x.ruimte === "")!.a).toBe(228.9);
    expect(v.find((x) => x.ruimte === "")!.h).toBe(86.7);
    expect([par(bak(), "Li"), par(bak(), "Wi"), par(bak(), "Hi")]).toEqual([229.5, 130, 87]);
    // controle (MR4, MR5): de bak die cellen.ts uit de gegroeide cel rekent
    const c = cellenVan(bak()).find((x) => x.pad === "0.0.0")!;
    expect([c.bak!.maten.Li, c.bak!.maten.Hi]).toEqual([222.5, 83.5]);
    expect(kaderFouten(bak())).toEqual([]);
    // het hele ontwerp bouwt, met de invarianten (INV1–INV7)
    expect(invarianten(berekenTemplate(bak()))).toEqual([]);
    expect(invarianten(berekenTemplate(ruimte(eenVak(met(groot)))))).toEqual([]);
  });
  it("de eigen dikte en speling van de bak tellen mee (DI3, MS4)", () => {
    const o = ruimte(eenVak({ aandeel: 1 }, { "0.0": [{ module: { soort: "bak", lussen: true, dikte: 3, speling: vastgezet(2), ruimte: eenVak(met(groot)) } }] }));
    const buiten = voorwerpVragen(o).find((x) => x.ruimte === "")!;
    expect(buiten.a).toBe(r6(222.5 + 2 * 3 + 2 * p + 2 * 2));
    const c = cellenVan(o).find((x) => x.pad === "0.0.0")!;
    expect(c.bak!.maten.Li).toBe(222.5);
    expect(c.bak!.maten.Hi).toBe(83.5);
  });
});

describe("V374: de methode kruis en een vak naast een losse wand: een melding, de keuze doet niets", () => {
  it("kruis: voorwerpKruis; de doos groeit niet", () => {
    const o = ruimte({ vakindeling: { richting: "lengte", methode: "kruis", rijen: [{ aandeel: 1, vakken: [met(groot), { aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: {} });
    expect(voorwerpMeldingen(o)).toEqual([{ code: "voorwerpKruis", waarden: { vak: 1, pad: "0.0.0" } }]);
    expect(par(o, "Li")).toBe(200);
    expect(meldingen(o)).toContainEqual({ code: "voorwerpKruis", waarden: { vak: 1, pad: "0.0.0" } });
  });
  it("losse wand: voorwerpLosseWand; de doos groeit niet", () => {
    const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [met(groot)] }] }, inhoud: {}, losseWanden: [0] });
    expect(voorwerpMeldingen(o)).toEqual([{ code: "voorwerpLosseWand", waarden: { vak: 2, pad: "1.0.0" } }]);
    expect(par(o, "Li")).toBe(200);
    expect(par(o, "Hi")).toBe(70);
  });
});

describe("V374, VM3: de meldingen wijzen de cel aan, ook in een losse bak (nakijken C6)", () => {
  const kruis = (vakken: Vak[]): Ruimte => ({ vakindeling: { richting: "lengte", methode: "kruis", rijen: [{ aandeel: 1, vakken }, { aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: {} });
  it("vak 1 van de doos en vak 1 in de bak in vak 2 krijgen elk hun eigen pad", () => {
    const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(groot), { aandeel: 1 }] }] }, inhoud: { "0.1": [{ module: { soort: "bak", lussen: true, ruimte: kruis([met(pen), { aandeel: 1 }]) } }] } });
    const m = voorwerpMeldingen(o);
    expect(m).toEqual([{ code: "voorwerpKruis", waarden: { vak: 1, pad: "0.1.0/0.0.0" } }]);
    expect(cellenVan(o).some((c) => c.pad === "0.1.0/0.0.0")).toBe(true);
  });
  it("voorwerpRij in een losse bak noemt het pad van de ruimte van de bak", () => {
    const binnen: Ruimte = { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(fles), met(pen)] }] }, inhoud: {} };
    const o = ruimte(eenVak({ aandeel: 1 }, { "0.0": [{ module: { soort: "bak", lussen: true, ruimte: binnen } }] }));
    expect(voorwerpMeldingen(o)).toEqual([{ code: "voorwerpRij", waarden: { rij: 1, pad: "0.0.0" } }]);
  });
});

describe("V388: de hoogte groeit alleen voor een vak in het bovenste niveau", () => {
  const inzet: Niveau = { module: { soort: "inzet", uitsnedes: [] } };
  it("het voorwerp in de inzet op niveau 1 van 2: Hi groeit niet; voorwerpNiveau als het niet past", () => {
    const o = ruimte(eenVak(met(groot), { "0.0": [{ ...inzet, dek: { soort: "vast" } }, {}] }));
    expect(par(o, "Hi")).toBe(70);
    expect(voorwerpMeldingen(o)).toEqual([{ code: "voorwerpNiveau", waarden: { vak: 1, niveau: 1, pad: "0.0.0" } }]);
  });
  it("past het daar wel (een lage vastgezette hoogte niet nodig): geen melding", () => {
    const laag: Voorwerp = { ...pen, h: 5 };
    const o = ruimte(eenVak(met(laag), { "0.0": [{ ...inzet, dek: { soort: "vast" }, hoogte: vastgezet(40) }, {}] }));
    expect(codes(o)).toEqual([]);
  });
  it("in het bovenste niveau onder een dekseltje: Hi groeit tot het voorwerp + 3 onder het dek past", () => {
    const o = ruimte(eenVak(met(groot), { "0.0": [{ dek: { soort: "los" } }] }));
    const hi = par(o, "Hi");
    expect(hi).toBeGreaterThan(83.5);
    const c = cellenVan(o).find((x) => x.pad === "0.0.0")!;
    expect(c.moduleHoogte ?? c.netto.hoogte).toBeGreaterThanOrEqual(83 - 1e-9);
    // de kleinste: een halve mm minder past niet
    const min = { ...o, parameters: { ...o.parameters, Hi: vastgezet(hi - 0.5) } };
    const c2 = cellenVan({ ...min, modulair: { ...min.modulair!, ruimte: eenVak({ aandeel: 1 }, min.modulair!.ruimte.inhoud) } }).find((x) => x.pad === "0.0.0")!;
    expect(c2.moduleHoogte ?? c2.netto.hoogte).toBeLessThan(83);
  });
});

describe("V375: een greep op een wand onder de maat die de vakken vragen: weigering voorwerpMaat", () => {
  const o = () => ruimte(eenVak(met(groot)));
  it("Li 220 < 222,5: geweigerd; Li 230 en Hi 90: goed; zonder voorwerp alles goed", () => {
    expect(weigering(zetDoosMaat(o(), "Li", 220))).toBe("weiger.voorwerpMaat.reden");
    expect(weigering(zetDoosMaat(o(), "Hi", 83))).toBe("weiger.voorwerpMaat.reden");
    const x = zetDoosMaat(o(), "Li", 230);
    expect(weigering(x)).toBe("ontwerp");
    expect((x as Ontwerp).parameters.Li).toEqual(vastgezet(230));
    expect(weigering(zetDoosMaat(o(), "Wi", 70))).toBe("ontwerp");
    expect(weigering(zetDoosMaat(o(), "Hi", 90))).toBe("ontwerp");
    expect(weigering(zetDoosMaat(leeg(), "Li", 100))).toBe("ontwerp");
  });
  it("de weigering heeft een tekst in beide talen", () => {
    for (const k of ["weiger.voorwerpMaat.reden", "weiger.voorwerpMaat.remedie", "melding.voorwerpRij", "melding.voorwerpKruis", "melding.voorwerpLosseWand", "melding.voorwerpNiveau"]) {
      expect((nl as Record<string, string>)[k], k).toBeTruthy();
      expect((en as Record<string, string>)[k], k).toBeTruthy();
    }
  });
});

describe("Het gereedschap voorwerp en het bestand (V389, G21)", () => {
  it("zet een kopie van het voorwerp en de keuze op het vak; null haalt beide weg", () => {
    const x = pasToe(leeg(), { soort: "voorwerp", voorwerp: groot, maat: true }, "0.0.0") as Ontwerp;
    const vak = x.modulair!.ruimte.vakindeling.rijen[0]!.vakken[0]!;
    expect(vak).toEqual({ aandeel: 1, voorwerp: groot, voorwerpMaat: true });
    expect(vak.voorwerp).not.toBe(groot);
    expect(x.parameters.Li!.waarde).toBe(200);
    expect(par(x, "Li")).toBe(222.5);
    const uit = pasToe(x, { soort: "voorwerp", maat: false }, "0.0.0") as Ontwerp;
    expect(uit.modulair!.ruimte.vakindeling.rijen[0]!.vakken[0]).toEqual({ aandeel: 1, voorwerp: groot });
    const weg = pasToe(x, { soort: "voorwerp", voorwerp: null }, "0.0.0") as Ontwerp;
    expect(weg.modulair!.ruimte.vakindeling.rijen[0]!.vakken[0]).toEqual({ aandeel: 1 });
  });
  it("in een losse bak: het vak van de ruimte van de bak", () => {
    const o = ruimte(eenVak({ aandeel: 1 }, { "0.0": [{ module: { soort: "bak", lussen: true, ruimte: eenVak({ aandeel: 1 }) } }] }));
    const x = pasToe(o, { soort: "voorwerp", voorwerp: groot, maat: true }, "0.0.0/0.0.0") as Ontwerp;
    expect(par(x, "Li")).toBe(229.5);
  });
  it("'Gelijk' wist alleen een eigen vastMm; het voorwerp blijft", () => {
    const vi: Ruimte["vakindeling"] = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ ...met(fles), vastMm: 50 }, { aandeel: 1 }] }] };
    const x = pasToe(ruimte({ vakindeling: vi, inhoud: {} }), { soort: "vakken", bewerking: { soort: "gelijk" } }, "") as Ontwerp;
    expect(x.modulair!.ruimte.vakindeling.rijen[0]!.vakken[0]).toEqual(met(fles));
  });
  it("het bestand bewaart alleen voorwerp en voorwerpMaat; heen en terug gelijk", () => {
    const o = ruimte(eenVak(met(groot)));
    const tekst = schrijfOntwerp(o);
    expect(tekst).not.toContain("vastMm");
    const terug = leesOntwerp(tekst);
    expect(terug.ok).toBe(true);
    if (terug.ok) {
      expect(terug.ontwerp.modulair).toEqual(o.modulair);
      expect(par(terug.ontwerp, "Li")).toBe(222.5);
    }
  });
});

// Deel C8 (vervolg van C6): V405 (een vrij vak met inhoud vraagt meer dan vmin), V391 (voorwerpMaat is geen kadercode)
// en V404 (g) (voorwerpKruis en voorwerpLosseWand ook voor het buitenste vak van een losse bak of eigen ruimte).
describe("V405: een vrij vak met inhoud vraagt meer dan vmin (VM2, V375)", () => {
  const zet = (o: Ontwerp, pad: string, v: Voorwerp = groot) => pasToe(o, { soort: "voorwerp", voorwerp: v, maat: true }, pad);
  const vakA = (o: Ontwerp, ri: number, vk: number) => doosMaten(o).maten.rijen[ri]!.vakken[vk]!;
  it("de Naaidoos, het voorwerp in vak 2: vak 1 houdt zijn losse bak; geen weigering, kaders leeg", () => {
    const x = zet(voorbeeld("naaidoos", "nl"), "0.1.0");
    expect(weigering(x)).toBe("ontwerp");
    const o = x as Ontwerp;
    expect(kaderFouten(o)).toEqual([]);
    // V405, VM4: de keten met vmin in het binnenvak: de bak 20 + 0,4 → 20,5; de cel 20,5 + 2t + 2p + 2 × MS1 = 26,9
    expect(vakA(o, 0, 0)).toBeGreaterThanOrEqual(26.9 - 1e-9);
    const bak = cellenVan(o).find((c) => c.pad === "0.0.1")!.bak!;
    expect(bak.maten.Li).toBeGreaterThanOrEqual(20.5);
    // herstel C8 (nakijken): ook de uitkomst zelf, zodat een onnodige groei opvalt
    expect(par(o, "Li")).toBe(252);
    expect(r6(vakA(o, 0, 0))).toBe(27.2);
    expect(bak.maten.Li).toBe(20.5);
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
  // herstel C8 (nakijken): het deurtje houdt niet zijn maat bij de ingevoerde Li (die groeit mee met de doos), maar de
  // kleinste maat volgens zijn kaders (OP3: de opening ten minste 20): 28,5. Zie ook het blok "herstel C8" onderaan.
  it("de Doos met luikjes, het voorwerp in vak 1: het deurtje in vak 3 houdt ten minste zijn kleinste maat; geen weigering, kaders leeg", () => {
    const x = zet(voorbeeld("luikjes", "nl"), "0.0.0");
    expect(weigering(x)).toBe("ontwerp");
    const o = x as Ontwerp;
    expect(kaderFouten(o)).toEqual([]);
    // het lege vak 2 ten minste vmin; de doos groeit tot de som: 226,8 + 20 + 28,5 + 2 × 2,4 + 0,4 = 280,5
    expect(vakA(o, 0, 1)).toBeGreaterThanOrEqual(20 - 1e-9);
    expect(par(o, "Li")).toBe(280.5);
    expect([vakA(o, 0, 0), vakA(o, 0, 1), vakA(o, 0, 2)].map(r6)).toEqual([226.8, 20, 28.5]);
  });
  it("de Doos met luikjes met het flesje in vak 1: de doos groeit niet; vak 2 en het deurtje delen de rest naar aandeel (V3)", () => {
    const o = zet(voorbeeld("luikjes", "nl"), "0.0.0", fles) as Ontwerp;
    expect(par(o, "Li")).toBe(240);
    expect([vakA(o, 0, 0), vakA(o, 0, 1), vakA(o, 0, 2)].map(r6)).toEqual([126.8, 54, 54]);
    expect(r6(vakA(o, 0, 0) + vakA(o, 0, 1) + vakA(o, 0, 2) + 2 * 2.4)).toBe(239.6);
    expect(kaderFouten(o)).toEqual([]);
  });
  it("de keten van een losse bak met twee vakken: (20 + 2,4 + 20) + 0,4 → 43; de cel 49,4; Li = 222 + 2,4 + 49,4 + 0,4 → 274,5", () => {
    const binnen: Ruimte = { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: {} };
    const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(groot), { aandeel: 1 }] }] }, inhoud: { "0.1": [{ module: { soort: "bak", lussen: true, ruimte: binnen } }] } });
    expect(par(o, "Li")).toBe(274.5);
    expect(kaderFouten(o)).toEqual([]);
    expect(r6(vakA(o, 0, 1))).toBeGreaterThanOrEqual(49.4);
  });
  it("de keten van een eigen ruimte met twee vakken: 20 + 2,4 + 20 = 42,4; Li = 222 + 2,4 + 42,4 + 0,4 → 267,5", () => {
    const binnen: Ruimte = { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: {} };
    const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(groot), { aandeel: 1 }] }] }, inhoud: { "0.1": [{ ruimte: binnen }] } });
    expect(par(o, "Li")).toBe(267.5);
    expect(kaderFouten(o)).toEqual([]);
  });
  it("een vrij vak zonder inhoud vraagt vmin, zoals in C6 (245)", () => {
    const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(groot), { aandeel: 1 }] }] }, inhoud: {} });
    expect(par(o, "Li")).toBe(245);
  });
});

describe("V391: voorwerpMaat is geen kadercode (alleen de weigering van de greep op een wand)", () => {
  it("melding.kader-voorwerpMaat bestaat niet meer; weiger.voorwerpMaat blijft (nl en en)", () => {
    for (const taal of [nl, en] as Record<string, string>[]) {
      expect(taal["melding.kader-voorwerpMaat"]).toBeUndefined();
      expect(taal["melding.kader-voorwerpMaat.remedie"]).toBeUndefined();
      expect(taal["weiger.voorwerpMaat.reden"]).toBeTruthy();
      expect(taal["weiger.voorwerpMaat.remedie"]).toBeTruthy();
    }
  });
  it("de doos laten groeien met een voorwerp geeft geen kaderfout voorwerpMaat", () => {
    const o = ruimte(eenVak(met(groot)));
    expect(kaderFouten(o).map((f) => f.code)).not.toContain("voorwerpMaat");
    expect(meldingen(o).map((m) => m.code)).not.toContain("kader-voorwerpMaat");
  });
});

describe("V404 (g): voorwerpKruis en voorwerpLosseWand ook voor het buitenste vak van een losse bak of eigen ruimte", () => {
  const bak = (): Niveau[] => [{ module: { soort: "bak", lussen: true, ruimte: eenVak(met(groot)) } }];
  const eigen = (): Niveau[] => [{ ruimte: eenVak(met(groot)) }];
  it("kruis: de bak met het voorwerp in vak 1 geeft voorwerpKruis voor vak 1; de doos groeit niet", () => {
    for (const n of [bak(), eigen()]) {
      const o = ruimte({ vakindeling: { richting: "lengte", methode: "kruis", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: { "0.0": n } });
      expect(voorwerpMeldingen(o)).toEqual([{ code: "voorwerpKruis", waarden: { vak: 1, pad: "0.0.0" } }]);
      expect([par(o, "Li"), par(o, "Wi"), par(o, "Hi")]).toEqual([200, 130, 70]);
      // de keuze doet niets: ook de binnenvakken krijgen geen afgeleide maat
      expect(metVoorwerpMaat(o)).toBe(o);
    }
  });
  it("losse wand: de bak met het voorwerp in vak 2 (naast de losse wand) geeft voorwerpLosseWand", () => {
    for (const n of [bak(), eigen()]) {
      const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: { "1.0": n }, losseWanden: [0] });
      expect(voorwerpMeldingen(o)).toEqual([{ code: "voorwerpLosseWand", waarden: { vak: 2, pad: "1.0.0" } }]);
      expect([par(o, "Li"), par(o, "Hi")]).toEqual([200, 70]);
      expect(meldingen(o)).toContainEqual({ code: "voorwerpLosseWand", waarden: { vak: 2, pad: "1.0.0" } });
    }
  });
  it("zonder kruis en zonder losse wand: geen melding, de keten werkt (VM4)", () => {
    const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: { "0.0": bak() } });
    expect(voorwerpMeldingen(o)).toEqual([]);
    expect(par(o, "Li")).toBe(229.5);
  });
});

// Herstel na nakijken C8. De ondergrens van een deurtje of lade (V405) hangt niet af van de ingevoerde Li en Wi: het is
// de kleinste maat waarbij het deurtje of de lade geen kader breekt (OP3: openingSmal; LC6: lade; GP3: straal; DH4:
// deurSchotCel), op 0,5. Zo kan de greep op een wand altijd terug naar een maat die al goed was (V375).
describe("V405 (herstel C8): de ondergrens van een deurtje of lade hangt niet af van de doosmaat", () => {
  const zet = (o: Ontwerp, pad: string, v: Voorwerp = groot) => pasToe(o, { soort: "voorwerp", voorwerp: v, maat: true }, pad) as Ontwerp;
  const vakA = (o: Ontwerp, ri: number, vk: number) => doosMaten(o).maten.rijen[ri]!.vakken[vk]!;
  // het gebouwde ontwerp zonder de keuze, met het vak `vk` van de ruimte op `pad` een maat `x` (een ander vak neemt de rest)
  const smaller = (o: Ontwerp, pad: string, vk: number, x: number, ander: number): Ontwerp => {
    const b = metVoorwerpMaat(o);
    const zonder = (r: Ruimte): Ruimte => ({
      ...r,
      vakindeling: { ...r.vakindeling, rijen: r.vakindeling.rijen.map((rij) => ({ ...rij, vakken: rij.vakken.map(({ voorwerpMaat: _m, ...v }) => v) })) },
      inhoud: Object.fromEntries(Object.entries(r.inhoud).map(([k, ns]) => [k, ns.map((n) => (n.ruimte ? { ...n, ruimte: zonder(n.ruimte) } : n))])),
    });
    const zet1 = (r: Ruimte): Ruimte => ({ ...r, vakindeling: { ...r.vakindeling, rijen: r.vakindeling.rijen.map((rij) => ({ ...rij, vakken: rij.vakken.map((v, i) => (i === vk ? { ...v, vastMm: x } : i === ander ? (({ vastMm: _v, ...w }) => w)(v) : v)) })) } });
    const m = b.modulair!;
    const ruimte0 = zonder(m.ruimte);
    const r =
      pad === ""
        ? zet1(ruimte0)
        : { ...ruimte0, inhoud: { ...ruimte0.inhoud, [pad.split(".").slice(0, 2).join(".")]: ruimte0.inhoud[pad.split(".").slice(0, 2).join(".")]!.map((n, i) => (i === Number(pad.split(".")[2]) ? { ...n, ruimte: zet1(n.ruimte!) } : n)) } };
    return { ...b, modulair: { ...m, ruimte: r } };
  };
  it("de greep op een wand: Li 300 en dan weer Li 240 (de Doos met luikjes met het flesje in vak 1)", () => {
    const o = zet(voorbeeld("luikjes", "nl"), "0.0.0", fles);
    const a = zetDoosMaat(o, "Li", 300);
    expect(weigering(a)).toBe("ontwerp");
    expect(doosVraag(a as Ontwerp)).toEqual(doosVraag(o));
    const b = zetDoosMaat(a as Ontwerp, "Li", 240);
    expect(weigering(b)).toBe("ontwerp");
    expect((b as Ontwerp).parameters.Li).toEqual(vastgezet(240));
    // de vraag ligt onder 240: ook 230 kan, en onder de vraag weigert de greep met de vraag als min
    const min = doosVraag(o).Li!;
    expect(min).toBeLessThan(240);
    expect(weigering(zetDoosMaat(o, "Li", min))).toBe("ontwerp");
    expect(zetDoosMaat(o, "Li", min - 0.5)).toEqual({ reden: "weiger.voorwerpMaat.reden", remedie: "weiger.voorwerpMaat.remedie", waarden: { maat: min - 0.5, min } });
  });
  it("de Doos met luikjes, het grote voorwerp in vak 1: het deurtje houdt de kleinste maat volgens zijn kaders", () => {
    const o = zet(voorbeeld("luikjes", "nl"), "0.0.0");
    expect(kaderFouten(o)).toEqual([]);
    const deur = vakA(o, 0, 2);
    // 0,5 smaller breekt het deurtje OP3 (de opening kleiner dan 20)
    expect(kaderFouten(smaller(o, "", 2, deur - 0.5, 1)).map((f) => [f.pad, f.code])).toContainEqual(["0.2.0", "openingSmal"]);
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
  it("een lade naar voren naast het voorwerp: de lade houdt de kleinste maat volgens haar kaders (39,5); Li 264,5", () => {
    const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [met(groot), { aandeel: 1 }] }] }, inhoud: { "0.1": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } }] } });
    expect(kaderFouten(o)).toEqual([]);
    // 222 + 2,4 + 39,5 + 0,4 = 264,3 → 264,5; de lade neemt de rest (39,7)
    expect(par(o, "Li")).toBe(264.5);
    expect(r6(vakA(o, 0, 1))).toBe(39.7);
    expect(kaderFouten(smaller(o, "", 1, 39, 0)).some((f) => f.pad === "0.1.0")).toBe(true);
    expect(kaderFouten(smaller(o, "", 1, 39.5, 0)).filter((f) => f.pad === "0.1.0")).toEqual([]);
  });
  it("de Ladedoos, het voorwerp in vak 1 van de eigen ruimte: de lade naar rechts heeft langs de rij geen kader; geen vak onder vmin", () => {
    const x = zet(voorbeeld("ladedoos", "nl"), "0.0.1/0.0.0");
    expect(weigering(x)).toBe("ontwerp");
    const o = x as Ontwerp;
    expect(kaderFouten(o)).toEqual([]);
    expect(par(o, "Li")).toBe(267.5);
    // de eigen ruimte: het voorwerp 222, het lege vak 2 ten minste vmin (V405: ook een leeg vrij vak), de lade de rest
    const eigen = alleRuimteMaten(doosMaten(o)).find((r) => r.pad === "0.0.1")!;
    expect(eigen.maten.rijen[0]!.vakken.map(r6)).toEqual([222, 20, 20.3]);
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
});

// Deel C12: V408 (V405 aangevuld): een vrij vak met een klep of ander dek, een inzet, een plateau of een vrij gat vraagt
// ten minste de kleinste maat volgens zijn kaders (KP9: een klep 30; IZ13: het plateau van de inzet 40; OP3: het gat
// van een plateau of een vrij gat 8 tot de rand); elk ander vrij vak houdt ten minste vmin. En V409 (V404 g aangevuld):
// doet de keuze in een losse bak of eigen ruimte niets, dan vallen ook de afgeleide maten binnen weg. MT50: eerst rood
// (de Doos met luikjes met het voorwerp op vak 2 gaf weiger.klep).
// De uitkomsten (Li en de vakken langs de rij), uit de echte uitvoer, nagerekend:
// - luikjes: de klep 30,1 = vak − 2,4 (spleet 3 aan het scharnier, 1 aan de andere kant) → vak 1 ten minste 32,5;
//   Li = 32,5 + 2,4 + 222 + 2,4 + 28,5 + 0,4 = 288,2 → 288,5; het deurtje (het laatste vrije vak) neemt de rest, 28,8.
// - klep en dekseltje in vak 2: ten minste 32,5; Li = 222 + 2,4 + 32,5 + 0,4 = 257,3 → 257,5; vak 2 de rest, 32,7.
// - inzet: het plateau ten minste 40 (IZ13) → vak 2 ten minste 41; Li = 265,8 → 266; vak 2 41,2.
// - plateau (het gat ligt waar de gebruiker het zette, V380): vak 2 ten minste 144,5; Li = 369,3 → 369,5; vak 2 144,7.
// - vrij gat Ø 30 op x 60 (75 + 8 tot het schot, dat bij 2,2 + vak begint, V398): vak 1 ten minste 81; Li = 305,8 → 306;
//   vak 1 81,2.
const LUIK = { Li: 288.5, vakken: [32.5, 222, 28.8] };
const KLEP: Record<"klep" | "los", number[]> = { klep: [257.5, 222, 32.7], los: [257.5, 222, 32.7] };
const INZET = [266, 222, 41.2];
const PLATEAU = [369.5, 222, 144.7];
const GAT = [306, 81.2, 222];
// Herstel na nakijken (C12):
// - een klep met een acrylspiegel (de standaard: de plaat − 20 rondom, ten minste 20, SPI1 met VN2) in vak 2: de plaat
//   ten minste 20 + 2 × 20 = 60 → vak 2 ten minste 62,4 → 62,5 (de spiegel breekt vóór de klep van 30);
//   Li = 222 + 2,4 + 62,5 + 0,4 = 287,3 → 287,5; vak 2 de rest, 62,7; de plaat 60 (exact 60,3).
// - twee rijen, het voorwerp 100 × 110 × 40 in rij 1 (112), de inhoud in rij 2: de maat haaks op de rij (as "b").
//   Een klep: rij 2 ten minste 34,5; Wi = 112 + 2,4 + 34,5 + 0,4 = 149,3 → 149,5; rij 2 34,7. Een inzet: rij 2 ten
//   minste 41 (IZ13); Wi = 155,8 → 156; rij 2 41,2. Zonder inhoud: vmin 20; Wi = 134,8 → 135; rij 2 20,2.
const SPIEGEL = [287.5, 222, 62.7];
const breed: Voorwerp = { id: "breed", naam: "Breed", vorm: "rechthoek", l: 100, b: 110, h: 40 };
const RIJEN: Record<"klep" | "inzet" | "leeg", { Wi: number; rijen: number[] }> = { klep: { Wi: 149.5, rijen: [112, 34.7] }, inzet: { Wi: 156, rijen: [112, 41.2] }, leeg: { Wi: 135, rijen: [112, 20.2] } };
describe("V408: een vrij vak met een dek, inzet, plateau of vrij gat houdt de kleinste maat volgens zijn kaders", () => {
  const zet = (o: Ontwerp, pad: string, v: Voorwerp = groot) => pasToe(o, { soort: "voorwerp", voorwerp: v, maat: true }, pad);
  const vakken = (o: Ontwerp) => doosMaten(o).maten.rijen[0]!.vakken.map(r6);
  const twee = (inhoud: Ruimte["inhoud"], aandelen = [1, 1]): Ontwerp => ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: aandelen.map((aandeel) => ({ aandeel })) }] }, inhoud });
  const klepPlaat = (o: Ontwerp, pad: string) => cellenVan(o).find((c) => c.pad === pad)!.dek!.plaat;
  /** De kleinste maat langs de rij: 0,5 smaller breekt een kader van de cel op `pad`. */
  const smaller = (o: Ontwerp, vk: number, x: number, pad: string) => {
    const b = metVoorwerpMaat(o);
    const m = b.modulair!;
    const rij = m.ruimte.vakindeling.rijen[0]!;
    const vakken = rij.vakken.map(({ voorwerpMaat: _m, vastMm: _v, ...v }, i) => (i === vk ? { ...v, vastMm: x } : v));
    const o2: Ontwerp = { ...b, modulair: { ...m, ruimte: { ...m.ruimte, vakindeling: { ...m.ruimte.vakindeling, rijen: [{ ...rij, vakken }] } } } };
    return kaderFouten(o2).filter((f) => f.pad === pad).map((f) => f.code);
  };

  it("de Doos met luikjes, het voorwerp 220 × 60 × 80 op vak 2: geen weigering (was weiger.klep), kaders leeg", () => {
    const x = zet(voorbeeld("luikjes", "nl"), "0.1.0");
    expect(weigering(x)).toBe("ontwerp");
    const o = x as Ontwerp;
    expect(kaderFouten(o)).toEqual([]);
    expect(meldingen(o).filter((m) => m.code.startsWith("kader-"))).toEqual([]);
    // KP9: de klep in vak 1 ten minste 30; het voorwerp 222; het deurtje in vak 3 zijn kleinste maat 28,5 (V405)
    expect(par(o, "Li")).toBe(LUIK.Li);
    expect(vakken(o)).toEqual(LUIK.vakken);
    expect(klepPlaat(o, "0.0.0").lengte).toBe(30);
    expect(smaller(o, 0, LUIK.vakken[0]! - 0.5, "0.0.0")).toContain("klep");
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
  it("de Lege basisdoos met een klep (of een dekseltje) in vak 2 naast het voorwerp: de klep 30", () => {
    for (const soort of ["klep", "los"] as const) {
      const x = zet(twee({ "0.1": [{ dek: { soort } }] }), "0.0.0");
      expect(weigering(x), soort).toBe("ontwerp");
      const o = x as Ontwerp;
      expect(kaderFouten(o)).toEqual([]);
      expect(Math.min(klepPlaat(o, "0.1.0").lengte, klepPlaat(o, "0.1.0").breedte)).toBe(30);
      expect([par(o, "Li"), ...vakken(o)]).toEqual(KLEP[soort]);
      expect(smaller(o, 1, KLEP[soort][2]! - 0.5, "0.1.0")).toContain("klep");
    }
  });
  it("een inzet in vak 2 naast het voorwerp: het plateau van de inzet ten minste 40 (IZ13)", () => {
    const x = zet(twee({ "0.1": [{ module: { soort: "inzet", uitsnedes: [] } }] }), "0.0.0");
    expect(weigering(x)).toBe("ontwerp");
    const o = x as Ontwerp;
    expect(kaderFouten(o)).toEqual([]);
    expect([par(o, "Li"), ...vakken(o)]).toEqual(INZET);
    expect(smaller(o, 1, INZET[2]! - 0.5, "0.1.0")).toContain("inzetPlateau");
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
  it("een plateau met het flesje in vak 2 naast het voorwerp: het gat ten minste 8 tot de rand (OP3, plateauGat)", () => {
    const pl = pasToe(twee({}, [1, 3]), { soort: "plateau", type: "bed", lagen: 3, voorwerp: fles }, "0.1.0");
    expect(weigering(pl)).toBe("ontwerp");
    const x = zet(pl as Ontwerp, "0.0.0");
    expect(weigering(x)).toBe("ontwerp");
    const o = x as Ontwerp;
    expect(kaderFouten(o)).toEqual([]);
    expect([par(o, "Li"), ...vakken(o)]).toEqual(PLATEAU);
    expect(smaller(o, 1, PLATEAU[2]! - 0.5, "0.1.0")).toContain("plateauGat");
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
  it("een vrij gat (Ø 30, x 60) in de voorwand van vak 1, het voorwerp in vak 2: het gat ten minste 8 tot de rand (OP3, V398)", () => {
    const g = pasToe(twee({}), { soort: "gat", gat: { kant: "voor", vorm: { vorm: "cirkel", x: 60, y: 36, l: 30, b: 30 } } }, "0.0.0");
    expect(weigering(g)).toBe("ontwerp");
    const x = zet(g as Ontwerp, "0.1.0");
    expect(weigering(x)).toBe("ontwerp");
    const o = x as Ontwerp;
    expect(kaderFouten(o)).toEqual([]);
    expect([par(o, "Li"), ...vakken(o)]).toEqual(GAT);
    expect(smaller(o, 0, GAT[1]! - 0.5, "0.0.0")).toContain("gatRand");
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
  it("een klep met een acrylspiegel in vak 2 naast het voorwerp: de spiegel 20 met 20 rondom (SPI1, spiegelRand)", () => {
    const x = zet(twee({ "0.1": [{ dek: { soort: "klep", acrylspiegel: {} } }] }), "0.0.0");
    expect(weigering(x)).toBe("ontwerp");
    const o = x as Ontwerp;
    expect(kaderFouten(o)).toEqual([]);
    expect([par(o, "Li"), ...vakken(o)]).toEqual(SPIEGEL);
    expect(klepPlaat(o, "0.1.0").lengte).toBe(60);
    // 0,5 smaller: alleen de spiegel breekt (de klep van 30 past nog)
    expect(smaller(o, 1, SPIEGEL[2]! - 0.5, "0.1.0")).toEqual(["spiegelRand"]);
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
  it("twee rijen, het voorwerp in rij 1, een klep of inzet in rij 2: de maat haaks op de rij (Wi) houdt de kleinste maat", () => {
    const rijen = (inhoud: Ruimte["inhoud"]): Ontwerp => ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud });
    const inhoud: Record<keyof typeof RIJEN, Ruimte["inhoud"]> = { klep: { "1.0": [{ dek: { soort: "klep" } }] }, inzet: { "1.0": [{ module: { soort: "inzet", uitsnedes: [] } }] }, leeg: {} };
    const kader = { klep: "klep", inzet: "inzetPlateau", leeg: "vak" } as const;
    for (const k of ["klep", "inzet", "leeg"] as const) {
      const x = zet(rijen(inhoud[k]), "0.0.0", breed);
      expect(weigering(x), k).toBe("ontwerp");
      const o = x as Ontwerp;
      expect(kaderFouten(o), k).toEqual([]);
      expect(par(o, "Wi"), k).toBe(RIJEN[k].Wi);
      expect(doosMaten(o).maten.rijen.map((r) => r6(r.maat)), k).toEqual(RIJEN[k].rijen);
      expect(invarianten(berekenTemplate(o)), k).toEqual([]);
      // rij 2 0,5 smaller (rij 1 zonder vaste maat): het kader van de inhoud breekt
      const b = metVoorwerpMaat(o);
      const m = b.modulair!;
      const rs = m.ruimte.vakindeling.rijen.map(({ vastMm: _v, ...r }, i) => (i === 1 ? { ...r, vastMm: RIJEN[k].rijen[1]! - 0.5 } : { ...r, vakken: r.vakken.map(({ voorwerpMaat: _m, vastMm: _w, ...v }) => v) }));
      const o2: Ontwerp = { ...b, modulair: { ...m, ruimte: { ...m.ruimte, vakindeling: { ...m.ruimte.vakindeling, rijen: rs } } } };
      expect(kaderFouten(o2).filter((f) => f.pad === "1.0.0").map((f) => f.code), k).toEqual([kader[k]]);
    }
  });
  it("een vrij vak met een vast dek of zonder inhoud houdt vmin (245, zoals in C6)", () => {
    expect(par(zet(twee({ "0.1": [{ dek: { soort: "vast" } }] }), "0.0.0") as Ontwerp, "Li")).toBe(245);
    expect(par(zet(twee({}), "0.0.0") as Ontwerp, "Li")).toBe(245);
  });
});

describe("V409: doet de keuze in een losse bak of eigen ruimte niets, dan vallen ook de afgeleide maten binnen weg", () => {
  it("losse wand: de bak met het voorwerp naast de losse wand, een ander voorwerp in de rij ernaast: binnen geen vastMm", () => {
    const binnen = () => ({ vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: [{ aandeel: 1, vakken: [met(fles), { aandeel: 1 }] }] }, inhoud: {} });
    for (const n of [[{ module: { soort: "bak" as const, lussen: true, ruimte: binnen() } }], [{ ruimte: binnen() }]] as Niveau[][]) {
      const o = ruimte({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [met(pen)] }] }, inhoud: { "1.0": n }, losseWanden: [0] });
      expect(voorwerpMeldingen(o)).toEqual([{ code: "voorwerpLosseWand", waarden: { vak: 2, pad: "1.0.0" } }]);
      const b = metVoorwerpMaat(o);
      expect(b).not.toBe(o);
      const r = b.modulair!.ruimte.inhoud["1.0"]![0]!;
      const vi = (r.ruimte ?? (r.module as { ruimte: Ruimte }).ruimte).vakindeling;
      expect(JSON.stringify(vi)).not.toContain("vastMm");
    }
  });
});
