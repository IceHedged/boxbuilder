// H8.5 testgevallen 1–30 (H8.6: eerst als automatische tests, dan de functie).
// Onderdelen heten zoals de blokken in 3D: B1 = B-achter (−z), B2 = B-voor (+z), C1 links, C2 rechts,
// D1/D2 en E1/E2 de kraagplaten, G1/G2 en H1/H2 de dekselwanden.
import { describe, expect, it } from "vitest";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { vakMaten, verschuifSchot } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import type { Ontwerp, Wijziging } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe, pasToe, vertaal, vertaalOntwerp, zetTerug } from "../src/boxbuilder/kern/vrij/vertaal";
import { voorbeeldOntwerp } from "./voorbeeld";

const vlak = (onderdeel: string, zijde: string, as: "x" | "y" | "z", verschuiving: number): Wijziging => ({
  onderdeel,
  vlak: zijde,
  as,
  verschuiving,
  tijdstip: "2026-11-26T12:00:00Z",
});
const verplaatst = (onderdeel: string, as: "x" | "y" | "z", verschuiving: number): Wijziging => ({
  ...vlak(onderdeel, "", as, verschuiving),
  soort: "verplaatst",
});
const metLog = (o: Ontwerp, log: Wijziging[]): Ontwerp => ({ ...o, modus: "vrij", wijzigingslog: log });
const p = (o: Ontwerp, naam: string) => o.parameters[naam];
const kraagdoos = () => voorbeeldOntwerp();

describe("H8.5 doosje met kraag (1–14)", () => {
  it("1: beide B-wanden en A +5 in lengte → Li +5, geen vraag", () => {
    const o = metLog(kraagdoos(), [vlak("A", "rechts", "x", 5), vlak("B1", "rechts", "x", 5), vlak("B2", "rechts", "x", 5)]);
    const v = vertaalOntwerp(o);
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "consistent", eigenaar: "Li", delta: 5 })]);
    const n = pasToe(o, v);
    expect(p(n, "Li")?.waarde).toBe(117);
    expect(n.wijzigingslog).toBeUndefined();
    // D, F, G volgen
    expect(berekenMaten(n).delen.F.lengte).toBeGreaterThan(berekenMaten(o).delen.F.lengte);
  });

  it("2: alleen B-voor +5 → vraag Doorvoeren (Li +5) of Uitzondering op B-voor", () => {
    const v = vertaalOntwerp(metLog(kraagdoos(), [vlak("B2", "rechts", "x", 5)]));
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "lokaal", eigenaar: "Li", delta: 5, onderdelen: ["B2"], keuzes: ["doorvoeren", "uitzondering"] })]);
  });

  it("3: B-voor +5, B-achter +3 → Doorvoeren +5; B-achter Uitzondering (−2)", () => {
    const v = vertaalOntwerp(metLog(kraagdoos(), [vlak("B2", "rechts", "x", 5), vlak("B1", "rechts", "x", 3)]));
    expect(v.voorstellen).toEqual([
      expect.objectContaining({ soort: "tegenstrijdig", eigenaar: "Li", delta: 5, uitzonderingen: [{ onderdeel: "B1", afwijking: -2 }] }),
    ]);
  });

  it("4: alle bovenranden van B en C +10 → Hi +10; D, E +10 hoog; deksel gelijk", () => {
    const o = metLog(kraagdoos(), ["B1", "B2", "C1", "C2"].map((id) => vlak(id, "boven", "y", 10)));
    const n = pasToe(o, vertaalOntwerp(o));
    expect(p(n, "Hi")?.waarde).toBe(76);
    expect(berekenMaten(n).delen.D.breedte - berekenMaten(o).delen.D.breedte).toBe(10);
    expect(berekenMaten(n).delen.G).toEqual(berekenMaten(o).delen.G);
  });

  it("5: kraag D en E 1 lager → u = 14; G, H 1 lager (hd = 17, afgeleid)", () => {
    const o = metLog(kraagdoos(), ["D1", "D2", "E1", "E2"].map((id) => vlak(id, "boven", "y", -1)));
    const n = pasToe(o, vertaalOntwerp(o));
    expect(p(n, "u")?.waarde).toBe(14);
    expect(berekenMaten(n).hd).toBe(17);
    expect(p(n, "hd")?.status ?? "afgeleid").toBe("afgeleid");
  });

  it("6: alleen kraag D-voor 1 lager → vraag Doorvoeren (u = 14) of Uitzondering", () => {
    const v = vertaalOntwerp(metLog(kraagdoos(), [vlak("D2", "boven", "y", -1)]));
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "lokaal", eigenaar: "u", delta: -1 })]);
  });

  it("7: dekselwanden 3 hoger → hd +3, vastgezet; melding: meer ruimte boven kraag, geen fout", () => {
    const o = metLog(kraagdoos(), ["G1", "G2", "H1", "H2"].map((id) => vlak(id, "boven", "y", 3)));
    const v = vertaalOntwerp(o);
    const n = pasToe(o, v);
    expect(p(n, "hd")).toMatchObject({ waarde: 21, status: "vastgezet" });
    expect(v.meldingen.map((m) => m.code)).toContain("meer-ruimte-boven-kraag");
    expect(v.meldingen.map((m) => m.code)).not.toContain("hd-onder-minimum");
  });

  it("8: dekselwanden 2 lager → hd vastgezet; waarschuwing hd < u + 1 + t", () => {
    const o = metLog(kraagdoos(), ["G1", "G2", "H1", "H2"].map((id) => vlak(id, "boven", "y", -2)));
    const v = vertaalOntwerp(o);
    expect(p(pasToe(o, v), "hd")).toMatchObject({ waarde: 16, status: "vastgezet" });
    expect(v.meldingen.map((m) => m.code)).toContain("hd-onder-minimum");
  });

  it("9: dikte A van 2 naar 3 (diktegreep) → vraag: alleen A of t = 3 voor alles", () => {
    const o = metLog(kraagdoos(), [{ ...vlak("A", "", "y", 0), soort: "dikte", dikte: 3 }]);
    const v = vertaalOntwerp(o);
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "dikte", onderdelen: ["A"], waarde: 3, keuzes: ["doorvoeren", "uitzondering"] })]);
    const n = pasToe(o, v, { 0: "doorvoeren" });
    expect(n.instellingen.t).toBe(3);
    // dikte groeit naar buiten, binnenmaat blijft
    expect(p(n, "Li")?.waarde).toBe(112);
  });

  it("10: wijziging van 0,2 mm wordt genegeerd", () => {
    const v = vertaalOntwerp(metLog(kraagdoos(), [vlak("B2", "rechts", "x", 0.2)]));
    expect(v.voorstellen).toEqual([]);
    expect(v.genegeerd).toHaveLength(1);
  });

  it("11: kraagplaat E verplaatst, maat gelijk → vrij onderdeel; waarschuwing kraag niet gesloten", () => {
    const o = metLog(kraagdoos(), [verplaatst("E1", "x", 6)]);
    const v = vertaalOntwerp(o);
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "vrij", onderdeel: "E1", reden: "verplaatst" })]);
    expect(v.meldingen.map((m) => m.code)).toContain("kraag-niet-gesloten");
    expect(pasToe(o, v).onderdelen?.E1?.status).toBe("vrij");
  });

  it("12: nieuw tussenschot toegevoegd en gelijmd → vrij onderdeel; parameters gelijk", () => {
    const nieuw = { code: "schot", lengte: 70, breedte: 2, dikte: 50, positie: { x: 0, y: 4, z: 0 }, rotatie: { x: 0, y: 0, z: 0 }, status: "vrij" as const };
    const o = metLog(kraagdoos(), [
      { ...vlak("schot-1", "", "x", 0), soort: "toegevoegd", nieuw },
      { ...vlak("schot-1", "", "x", 0), soort: "gelijmd" },
    ]);
    const n = pasToe(o, vertaalOntwerp(o));
    expect(n.parameters).toEqual(kraagdoos().parameters);
    expect(n.onderdelen?.["schot-1"]).toMatchObject({ code: "schot", status: "vrij" });
  });

  it("13: Vorm terugzetten na test 1 → alles terug naar Li oud; vrije onderdelen blijven", () => {
    const vrij = { code: "schot", lengte: 70, breedte: 2, dikte: 50, positie: { x: 0, y: 4, z: 0 }, rotatie: { x: 0, y: 0, z: 0 }, status: "vrij" as const };
    const o = { ...metLog(kraagdoos(), [vlak("A", "rechts", "x", 5), vlak("B1", "rechts", "x", 5), vlak("B2", "rechts", "x", 5)]), onderdelen: { s: vrij } };
    const n = zetTerug(o);
    expect(p(n, "Li")?.waarde).toBe(112);
    expect(n.wijzigingslog).toBeUndefined();
    expect(n.onderdelen?.s).toEqual(vrij);
    expect(n.modus).toBe("parametrisch");
  });

  it("14: Uitzondering uit test 2, daarna Li +10 → andere delen +10; B-voor houdt eigen maat", () => {
    const o = metLog(kraagdoos(), [vlak("B2", "rechts", "x", 5)]);
    const n = pasToe(o, vertaalOntwerp(o), { 0: "uitzondering" });
    expect(n.onderdelen?.B2?.status).toBe("uitzondering");
    n.parameters.Li = { waarde: 122, bron: "gebruiker", status: "vastgezet" };
    const blokken = pasOnderdelenToe(berekenTemplate(n).blokken, n.onderdelen);
    const breedte = (id: string) => {
      const b = blokken.find((x) => x.id === id)!;
      return b.max[0] - b.min[0];
    };
    expect(breedte("B1")).toBe(126); // 116 + 10
    expect(breedte("B2")).toBe(121); // 116 + 5, eigen maat
    expect(blokken.find((x) => x.id === "B2")!.uitzondering).toBe(true);
  });
});

describe("H8.5 andere templates uit H8.2 (15–18)", () => {
  it("15: deksel over bak: dekselwand hoger dan de bak → waarschuwing hd − t > Hi + t; doorvoeren mag", () => {
    const v = vertaal({ template: "dekselOverBak", parameters: { Li: 100, Wi: 60, Hi: 40, t: 2, hd: 20, s: 0.5 }, aantallen: { G: 2, H: 2 } }, ["G1", "G2", "H1", "H2"].map((id) => vlak(id, "boven", "y", 30)));
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "consistent", eigenaar: "hd", delta: 30 })]);
    expect(v.meldingen.map((m) => m.code)).toContain("deksel-hoger-dan-bak");
  });

  it("16: lade: huls 20 korter dan de lade → hl vastgezet; waarschuwing onder 0,8 × ladelengte", () => {
    const v = vertaal({ template: "lade", parameters: { Li: 80, Wi: 50, Hi: 30, t: 2, s: 1, hl: 80 }, aantallen: { HU: 2 } }, ["HU1", "HU2"].map((id) => vlak(id, "rechts", "x", -20)));
    expect(v.voorstellen).toEqual([expect.objectContaining({ eigenaar: "hl", delta: -20 })]);
    expect(v.meldingen.map((m) => m.code)).toContain("huls-te-kort");
  });

  it("17: scharnierdoos: deksel +4 in lengte, bak niet → vraag Doorvoeren of Uitzondering", () => {
    const v = vertaal({ template: "scharnierdoos", parameters: { Li: 100, Wi: 60, Hi: 40, t: 2, hd: 20, g: 4 }, aantallen: { A: 1, B: 2, F: 1, G: 2 } }, [vlak("F", "rechts", "x", 4), vlak("G1", "rechts", "x", 4), vlak("G2", "rechts", "x", 4)]);
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "lokaal", eigenaar: "Li", delta: 4, keuzes: ["doorvoeren", "uitzondering"] })]);
  });

  it("18: lade: binnenkant huls 1 naar binnen → s − 1; waarschuwing als s < 0,5", () => {
    const v = vertaal({ template: "lade", parameters: { Li: 80, Wi: 50, Hi: 30, t: 2, s: 1.2, hl: 80 }, aantallen: { HU: 2 } }, [verplaatst("HU1", "z", -1)]);
    expect(v.voorstellen).toEqual([expect.objectContaining({ eigenaar: "s", delta: -1 })]);
    expect(v.meldingen.map((m) => m.code)).toContain("lade-klemt");
  });
});

describe("H8.5 nieuwe templates (19–30)", () => {
  const o1 = () => nieuwOntwerpVan("o1", "nl");

  it("19: O1: schot tussen vak 1 en 2 +10 → vak 1 +10, vak 2 −10; beide vastgezet; andere vakken gelijk", () => {
    const o = metLog(o1(), [verplaatst("SK1", "x", 10)]);
    const n = pasToe(o, vertaalOntwerp(o));
    const voor = vakMaten(o.segmenten!.bak!.vakindeling!, { lengte: 224.6, breedte: 149.6 }, 2.4);
    const vi = n.segmenten!.bak!.vakindeling!;
    const na = vakMaten(vi, { lengte: 224.6, breedte: 149.6 }, 2.4);
    expect(na.rijen[0]!.vakken[0]).toBeCloseTo(voor.rijen[0]!.vakken[0]! + 10);
    expect(na.rijen[0]!.vakken[1]).toBeCloseTo(voor.rijen[0]!.vakken[1]! - 10);
    expect(na.rijen[0]!.vakken[2]).toBeCloseTo(voor.rijen[0]!.vakken[2]!);
    expect(vi.rijen[0]!.vakken[0]!.vastMm).toBeDefined();
    expect(vi.rijen[0]!.vakken[1]!.vastMm).toBeDefined();
  });

  it("20: O1: Li +20, vak 1 vastgezet → vak 1 gelijk; de andere vakken van die rij verdelen +20", () => {
    const basis = o1();
    basis.segmenten!.bak!.vakindeling!.rijen[0]!.vakken[0]!.vastMm = 60;
    const o = metLog(basis, [vlak("A", "rechts", "x", 20), vlak("B1", "rechts", "x", 20), vlak("B2", "rechts", "x", 20)]);
    const n = pasToe(o, vertaalOntwerp(o));
    expect(p(n, "Li")?.waarde).toBe(245);
    const m = berekenTemplate(n).segmenten.bak!.maten;
    const v = berekenTemplate(basis).segmenten.bak!.maten;
    expect(m.rijen[0]!.vakken[0]).toBe(60);
    expect(m.rijen[0]!.vakken[1]! - v.rijen[0]!.vakken[1]!).toBeCloseTo(10);
  });

  it("21: O1: nieuw schot over een hele rij → vraag Doorvoeren (vakindeling +1 vak) of Uitzondering (vrij)", () => {
    const nieuw = { code: "SK", lengte: 2, breedte: 73.6, dikte: 33.5, positie: { x: 30, y: 2.2, z: -74.8 }, rotatie: { x: 0, y: 0, z: 0 }, status: "vrij" as const };
    const o = metLog(o1(), [{ ...vlak("SK9", "", "x", 0), soort: "toegevoegd", nieuw }]);
    const v = vertaalOntwerp(o);
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "lokaal", eigenaar: "vakindeling", keuzes: ["doorvoeren", "uitzondering"] })]);
    const n = pasToe(o, v, { 0: "doorvoeren" });
    expect(n.segmenten!.bak!.vakindeling!.rijen.map((r) => r.vakken.length)).toEqual([4, 3]);
    const u = pasToe(o, v, { 0: "uitzondering" });
    expect(u.onderdelen?.SK9?.status).toBe("vrij");
  });

  it("22: O1: schot 1 hoger dan de wand → hs vastgezet; waarschuwing hs > Hi − p", () => {
    const ids = berekenTemplate(o1()).blokken.filter((b) => b.groep === "schot").map((b) => b.id);
    const o = metLog(o1(), ids.map((id) => vlak(id, "boven", "y", 3.5)));
    const v = vertaalOntwerp(o);
    const n = pasToe(o, v);
    expect(n.segmenten!.bak!.schotHoogte).toMatchObject({ waarde: 37, status: "vastgezet" });
    expect(v.meldingen.map((m) => m.code)).toContain("schot-te-hoog");
  });

  it("23: O2: alleen K3 3 breder → vraag: Doorvoeren (uk +3, K1 mee) of Uitzondering op K3", () => {
    const o = metLog(nieuwOntwerpVan("o2", "nl"), [vlak("K3", "voor", "z", 3)]);
    const v = vertaalOntwerp(o);
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "lokaal", eigenaar: "uk", delta: 3 })]);
    const n = pasToe(o, v, { 0: "doorvoeren" });
    expect(berekenTemplate(n).karton.find((d) => d.code === "K1")!.breedte).toBe(105);
  });

  it("24: O3: dekselwand 1 lager → Hd vastgezet; waarschuwing Hd < romp + 0,5", () => {
    const o = metLog(nieuwOntwerpVan("o3", "nl"), ["G", "H1", "H2"].map((id) => vlak(id, "onder", "y", 1)));
    const v = vertaalOntwerp(o);
    expect(p(pasToe(o, v), "Hd")).toMatchObject({ waarde: 94, status: "vastgezet" });
    expect(v.meldingen.map((m) => m.code)).toContain("hd-onder-romp");
  });

  it("25: O4: naad 10 hoger → K0 +10, K4 −10; naadhoogte vastgezet", () => {
    const o = metLog(nieuwOntwerpVan("o4", "nl"), [vlak("K0", "boven", "y", 10)]);
    const n = pasToe(o, vertaalOntwerp(o));
    expect(p(n, "naad")).toMatchObject({ waarde: 59, status: "vastgezet" });
    const r = berekenTemplate(n);
    expect(r.karton.find((d) => d.code === "K0")!.breedte).toBe(59);
    expect(r.karton.find((d) => d.code === "K4")!.breedte).toBe(69.5);
  });

  it("26: O4: ladefront 2 naar voren → r = 2; waarschuwing r < dikte trekker + 1", () => {
    const o = metLog(nieuwOntwerpVan("o4", "nl"), [verplaatst("LV2", "z", 2)]);
    const v = vertaalOntwerp(o);
    expect(p(pasToe(o, v), "r")).toMatchObject({ waarde: 2, status: "vastgezet" });
    expect(v.meldingen.map((m) => m.code)).toContain("r-te-klein");
  });

  it("27: O5: middelste legplank 5 omhoog → lade eronder +5, erboven −5; kast gelijk", () => {
    const o = metLog(nieuwOntwerpVan("o5", "nl"), [verplaatst("P2", "y", 5)]);
    const n = pasToe(o, vertaalOntwerp(o));
    expect(p(n, "Hk1")?.waarde).toBe(47);
    expect(p(n, "Hk2")?.waarde).toBe(37);
    expect(berekenTemplate(n).buitenmaat).toEqual(berekenTemplate(o).buitenmaat);
  });

  it("28: chitsu A: S1 en S2 3 hoger → T +3; S1, S2 +3; vrije lengte lipje mee (E2: +1,5)", () => {
    const basis = nieuwOntwerpVan("chitsu", "nl", "a5x3");
    const o = metLog(basis, [vlak("S1", "boven", "y", 3), vlak("S2", "boven", "y", 3)]);
    const n = pasToe(o, vertaalOntwerp(o));
    const r = berekenTemplate(n);
    expect(r.afgeleid.Tc).toBe(19);
    expect(r.karton.find((d) => d.code === "S1")!.lengte).toBe(23);
    expect(r.karton.find((d) => d.code === "S2")!.lengte).toBe(25);
    expect(r.sluiting!.vrijeLengte - berekenTemplate(basis).sluiting!.vrijeLengte).toBe(1.5);
  });

  it("29: chitsu B: alleen P3 2 breder → vraag: Uitzondering op P3 (regel 3)", () => {
    const o = metLog(nieuwOntwerpVan("chitsu", "nl", "B"), [vlak("P3", "links", "x", -2)]);
    const v = vertaalOntwerp(o);
    expect(v.voorstellen).toEqual([expect.objectContaining({ soort: "lokaal", onderdelen: ["P3"], keuzes: ["uitzondering"] })]);
  });

  it("30: vakindeling via het paneel en via vrij boetseren (test 19) geven hetzelfde ontwerp", () => {
    const o = metLog(o1(), [verplaatst("SK1", "x", 10)]);
    const viaVrij = pasToe(o, vertaalOntwerp(o)).segmenten!.bak!.vakindeling!;
    const viaPaneel = verschuifSchot(o1().segmenten!.bak!.vakindeling!, { lengte: 224.6, breedte: 149.6 }, 2.4, { vmin: 20, vmax: 4 }, { soort: "vak", rij: 0, na: 0 }, 10).vakindeling;
    expect(viaVrij).toEqual(viaPaneel);
  });
});

describe("H8.1: het log in 3D", () => {
  it("vlak, verplaatst, dikte, toegevoegd en verwijderd", async () => {
    const { blokkenMetLog } = await import("../src/boxbuilder/kern/vrij/log");
    const blokken = berekenTemplate(kraagdoos()).blokken;
    const nieuw = { code: "schot", lengte: 70, breedte: 2, dikte: 50, positie: { x: 0, y: 4, z: 0 }, rotatie: { x: 0, y: 0, z: 0 }, status: "vrij" as const };
    const uit = blokkenMetLog(blokken, [
      vlak("B2", "rechts", "x", 5),
      verplaatst("E1", "x", 6),
      { ...vlak("A", "", "y", 0), soort: "dikte", dikte: 3 },
      { ...vlak("s1", "", "x", 0), soort: "toegevoegd", nieuw },
      { ...vlak("F", "", "x", 0), soort: "verwijderd" },
    ]);
    const maat = (id: string, i: number) => {
      const b = uit.find((x) => x.id === id)!;
      return b.max[i]! - b.min[i]!;
    };
    expect(maat("B2", 0)).toBe(121);
    expect(uit.find((b) => b.id === "E1")!.min[0]).toBe(blokken.find((b) => b.id === "E1")!.min[0] + 6);
    expect(maat("A", 1)).toBe(3);
    expect(uit.find((b) => b.id === "s1")).toBeDefined();
    expect(uit.find((b) => b.id === "F")).toBeUndefined();
    expect(blokken.find((b) => b.id === "B2")!.max[0] - blokken.find((b) => b.id === "B2")!.min[0]).toBe(116);
  });
});
