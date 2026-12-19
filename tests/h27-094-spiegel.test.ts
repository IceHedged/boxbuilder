// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap C, deel C4: het venster met een vorm (VV6, V367) en de
// acrylspiegel (SPI1–SPI3, V369–V371, V378, V381, V384, V385). MT50: eerst rood (de velden werden nog niet gebouwd). De
// voorbeelden van 27.27 komen uit de echte uitvoer: `cellenVan`, `kaderFouten`, `pasToe`, `berekenTemplate`, de
// stuklijst en de uitslag.
import { describe, expect, it } from "vitest";
import type { Dek, Modulair } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Vorm } from "../src/boxbuilder/kern/bouwstenen/vorm";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { hulpmiddelTekst } from "../src/boxbuilder/kern/bouwstenen/magneet";
import { plaatToevoeging } from "../src/boxbuilder/kern/bouwstenen/opening";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { metNiveau } from "./helpers/ontwerpen-093";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { knopMaat, LIPJE } from "../src/boxbuilder/kern/modulair/grepen";
import { klepGereedschap } from "../src/boxbuilder/kern/modulair/bediening";

const p = 0.2;
const luikjes = () => voorbeeld("luikjes", "nl");
const naaidoos = () => voorbeeld("naaidoos", "nl");
/** Een ontwerp met het dek van vak `vak` (niveau `i`) veranderd. */
const metDek = (o: Ontwerp, vak: string, i: number, dek: Dek): Ontwerp => metNiveau(o, vak, i, (n) => ({ ...n, dek }));
/** De Doos met luikjes: de klep KL1 (75,5 × 85) in vak 1 met een acrylspiegel. */
const klepMet = (a: Dek["acrylspiegel"] = {}, extra: Partial<Dek> = {}) => metDek(luikjes(), "0.0", 0, { soort: "klep", acrylspiegel: a, ...extra });
const metBasis = (o: Ontwerp, m: Partial<Modulair>): Ontwerp => ({ ...o, modulair: { ...o.modulair!, ...m } });
const cel = (o: Ontwerp, pad: string) => cellenVan(o).find((c) => c.pad === pad)!;
const codes = (o: Ontwerp) => kaderFouten(o).map((f) => f.code);
const weigering = (x: object) => (isWeigering(x) ? x.reden : "ontwerp");
const acryl = (r: TemplateResultaat) => (r.hulpmiddelen ?? []).filter((h) => h.code === "acrylspiegel");
const vlakUit = (o: Ontwerp, r: TemplateResultaat, id: string) => uitslagenPerVlak(o, alleVlakken(o, r), r.blokken).find((x) => x.vlak.id === id)!;
const lang = (l: { van: { x: number; y: number }; naar: { x: number; y: number } }) => Math.hypot(l.van.x - l.naar.x, l.van.y - l.naar.y);
const kader = (ls: { van: { x: number; y: number }; naar: { x: number; y: number } }[]) => {
  const xs = ls.flatMap((l) => [l.van.x, l.naar.x]);
  const ys = ls.flatMap((l) => [l.van.y, l.naar.y]);
  return { x0: Math.min(...xs), y0: Math.min(...ys), l: Math.max(...xs) - Math.min(...xs), b: Math.max(...ys) - Math.min(...ys) };
};
const r2 = (x: number) => Math.round(x * 100) / 100;

describe("SPI1: waar, de standaard en de weigeringen", () => {
  it("KL1 75,5 × 85: de acrylspiegel 35,5 × 45 × 1 (de plaat − 20 rondom), in de stuklijst: \"Acrylspiegel (rechthoek) 35,5 × 45 × 1\"", () => {
    const r = berekenTemplate(klepMet());
    expect(r.karton.find((k) => k.code === "KL1")).toMatchObject({ lengte: 75.5, breedte: 85 });
    expect(acryl(r)).toEqual([{ code: "acrylspiegel", lengte: 35.5, breedte: 45, dikte: 1, omtrek: "rechthoek", aantal: 1 }]);
    expect(hulpmiddelTekst(acryl(r)[0]!, "nl")).toBe("Acrylspiegel (rechthoek) 35,5 × 45 × 1");
    expect(hulpmiddelTekst({ ...acryl(r)[0]!, omtrek: "ovaal", aantal: 2 }, "en")).toBe("2× Acrylic mirror (oval) 35.5 × 45 × 1");
    expect(codes(klepMet())).toEqual([]);
  });
  it("het gereedschap: aan met de standaard; 47,5 × 57 (14 rondom) geweigerd (spiegelRand); uit", () => {
    const o = metDek(luikjes(), "0.0", 0, { soort: "klep" });
    const aan = pasToe(o, { soort: "acrylspiegel" }, "0.0.0") as Ontwerp;
    expect(isWeigering(aan)).toBe(false);
    expect(aan.modulair!.ruimte.inhoud["0.0"]![0]!.dek!.acrylspiegel).toEqual({});
    const groot: Vorm = { vorm: "rechthoek", x: 75.5 / 2, y: 85 / 2, l: 47.5, b: 57 };
    expect(weigering(pasToe(o, { soort: "acrylspiegel", vorm: groot }, "0.0.0"))).toBe("weiger.spiegelRand.reden");
    // 15 rondom, 20 van de voorrand (het lipje: 15 + 5, VN5)
    const net: Vorm = { ...groot, l: 45.5, b: 50, y: 45 };
    expect(isWeigering(pasToe(o, { soort: "acrylspiegel", vorm: net }, "0.0.0"))).toBe(false);
    const dik = pasToe(aan, { soort: "acrylspiegel", dikte: 2 }, "0.0.0") as Ontwerp;
    expect(dik.modulair!.ruimte.inhoud["0.0"]![0]!.dek!.acrylspiegel).toEqual({ dikte: 2 });
    const uit = pasToe(aan, { soort: "acrylspiegel", aan: false }, "0.0.0") as Ontwerp;
    expect(uit.modulair!.ruimte.inhoud["0.0"]![0]!.dek).toEqual({ soort: "klep" });
    // een plaat die later kleiner is: het kader meldt het (MR22), de acrylspiegel wordt niet gebouwd
    const fout = klepMet({ vorm: groot });
    expect(codes(fout)).toEqual(["spiegelRand"]);
    expect(berekenTemplate(fout).meldingen.map((m) => m.code)).toContain("kader-spiegelRand");
    expect(acryl(berekenTemplate(fout))).toEqual([]);
  });
  it("V369: geweigerd op een schuifdeksel, een vaste bovenkant, een valse bodem en een tussenbodem (spiegelDek)", () => {
    const vast = metDek(luikjes(), "0.0", 0, { soort: "vast" });
    expect(weigering(pasToe(vast, { soort: "acrylspiegel" }, "0.0.0"))).toBe("weiger.spiegelDek.reden");
    const schuif = metDek(luikjes(), "0.0", 0, { soort: "schuif" });
    expect(weigering(pasToe(schuif, { soort: "acrylspiegel" }, "0.0.0"))).toBe("weiger.spiegelDek.reden");
    // bij openen: een melding (het kader)
    for (const soort of ["vast", "schuif", "vals"] as const) expect(codes(metDek(luikjes(), "0.0", 0, { soort, acrylspiegel: {} })), soort).toContain("spiegelDek");
    // het gereedschap Dek dat een klep met een acrylspiegel dicht maakt, laat haar weg (een nieuw dek)
    expect(isWeigering(pasToe(klepMet(), { soort: "dek", dek: { soort: "vast" } }, "0.0.0"))).toBe(false);
  });
  it("V369: niet samen met een venster (spiegelVenster), geen knop op een dekseltje met een acrylspiegel (spiegelKnop); in beide richtingen", () => {
    const venster = { x: 20, y: 20, l: 35.5, b: 45 };
    expect(weigering(pasToe(klepMet(), { soort: "venster", aan: true }, "0.0.0"))).toBe("weiger.spiegelVenster.reden");
    const metVenster = metDek(luikjes(), "0.0", 0, { soort: "klep", venster });
    expect(weigering(pasToe(metVenster, { soort: "acrylspiegel" }, "0.0.0"))).toBe("weiger.spiegelVenster.reden");
    expect(codes(klepMet({}, { venster }))).toContain("spiegelVenster");
    const los = metDek(naaidoos(), "0.1", 0, { soort: "los", acrylspiegel: {} });
    expect(codes(los)).toEqual([]);
    expect(weigering(pasToe(los, { soort: "greep", greep: "knop" }, "0.1.0"))).toBe("weiger.spiegelKnop.reden");
    const knop = metDek(naaidoos(), "0.1", 0, { soort: "los", greep: "knop" });
    expect(weigering(pasToe(knop, { soort: "acrylspiegel" }, "0.1.0"))).toBe("weiger.spiegelKnop.reden");
    expect(codes(metDek(naaidoos(), "0.1", 0, { soort: "los", greep: "knop", acrylspiegel: {} }))).toContain("spiegelKnop");
    // een knop op een klep mag (de knop zit 15 van de vrije rand: de standaard wijkt, VN5, V188)
    const klepKnop = pasToe(klepMet(), { soort: "greep", greep: "knop" }, "0.0.0");
    expect(isWeigering(klepKnop)).toBe(false);
  });
  it("VN5, V188: het scharnier, het lipje, de knop en de magneet liggen ten minste 5 van de acrylspiegel", () => {
    // de knop van een klep: 15 van de vrije rand (voor) + de halve doorsnee + 5
    const knop = berekenTemplate(klepMet({}, { greep: "knop" }));
    const k = LIPJE.vrij + knopMaat(undefined).doorsnee / 2 + 5;
    expect(k).toBe(25);
    expect(acryl(knop)[0]).toMatchObject({ lengte: 35.5, breedte: 85 - 20 - k });
    // 20 van de voorrand met de knop: te dichtbij
    const v: Vorm = { vorm: "rechthoek", x: 37.75, y: 42.5, l: 35.5, b: 45 };
    expect(codes(klepMet({ vorm: v }, { greep: "knop" }))).toEqual(["spiegelRand"]);
    expect(weigering(pasToe(metDek(luikjes(), "0.0", 0, { soort: "klep", greep: "knop" }), { soort: "acrylspiegel", vorm: v }, "0.0.0"))).toBe("weiger.spiegelRand.reden");
  });
  it("een andere vorm (VV1): een ovaal 35,5 × 45 in KL1; een gedraaide rechthoek die buiten 15 komt, wordt geweigerd", () => {
    const ovaal: Vorm = { vorm: "ovaal", x: 37.75, y: 42.5, l: 35.5, b: 45 };
    const r = berekenTemplate(klepMet({ vorm: ovaal }));
    expect(acryl(r)).toEqual([{ code: "acrylspiegel", lengte: 35.5, breedte: 45, dikte: 1, omtrek: "ovaal", aantal: 1 }]);
    expect(codes(klepMet({ vorm: { ...ovaal, vorm: "rechthoek", draai: 45 } }))).toEqual(["spiegelRand"]);
  });
  it("de acrylspiegel van het deksel (F of K3): de plaat − 20 rondom; niet bij de basis bak zonder deksel (V384)", () => {
    const n = metBasis(naaidoos(), { acrylspiegel: {} });
    const r = berekenTemplate(n);
    const k3 = r.karton.find((k) => k.code === "K3")!;
    expect(acryl(r)).toEqual([{ code: "acrylspiegel", lengte: r2(k3.lengte - 40), breedte: r2(k3.breedte - 40), dikte: 1, omtrek: "rechthoek", aantal: 1 }]);
    // de basis magneet: ook op K3 (V378: de modulaire doos)
    const mag = berekenTemplate(metBasis(n, { basis: "magneet" }));
    expect(acryl(mag)).toHaveLength(1);
    // F van de basis bak met deksel
    const bak = metBasis(voorbeeld("leeg", "nl"), { deksel: true, acrylspiegel: {} });
    const rb = berekenTemplate(bak);
    const f = rb.karton.find((k) => k.code === "F")!;
    expect(acryl(rb)).toEqual([{ code: "acrylspiegel", lengte: r2(f.lengte - 40), breedte: r2(f.breedte - 40), dikte: 1, omtrek: "rechthoek", aantal: 1 }]);
    // het gereedschap op pad "": aan; bij de basis bak zonder deksel geweigerd
    expect(isWeigering(pasToe(naaidoos(), { soort: "acrylspiegel" }, ""))).toBe(false);
    expect(weigering(pasToe(voorbeeld("leeg", "nl"), { soort: "acrylspiegel" }, ""))).toBe("weiger.spiegelDek.reden");
    // V384: de basis zonder deksel verliest de acrylspiegel; scharnier en magneet houden haar
    // (herstel na nakijken: het veld blijft, het bouwen meldt het; zie "V384" hieronder)
    const zonder = pasToe(bak, { soort: "deksel", aan: false }, "") as Ontwerp;
    expect(acryl(berekenTemplate(zonder))).toEqual([]);
    const naarBak = pasToe(n, { soort: "basis", basis: "bak" }, "") as Ontwerp;
    expect(acryl(berekenTemplate(naarBak))).toEqual([]);
    expect((pasToe(n, { soort: "basis", basis: "magneet" }, "") as Ontwerp).modulair!.acrylspiegel).toEqual({});
    // uit een bestand: een acrylspiegel op een basis zonder deksel wordt niet gebouwd, met een melding
    const los = berekenTemplate(metBasis(voorbeeld("leeg", "nl"), { acrylspiegel: {} }));
    expect(acryl(los)).toEqual([]);
    expect(los.meldingen.map((m) => m.code)).toContain("acrylspiegel-basis");
    // 14 rondom op K3: geweigerd
    const groot: Vorm = { vorm: "rechthoek", x: k3.lengte / 2, y: k3.breedte / 2, l: k3.lengte - 28, b: k3.breedte - 28 };
    expect(weigering(pasToe(naaidoos(), { soort: "acrylspiegel", vorm: groot }, ""))).toBe("weiger.spiegelRand.reden");
  });
  it("G21: de acrylspiegel gaat heen en terug door het bestand", () => {
    const o = metBasis(klepMet({ vorm: { vorm: "cirkel", x: 37.75, y: 42.5, l: 30, b: 30 }, dikte: 2 }), {});
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.ontwerp.modulair).toEqual(o.modulair);
  });
});

describe("SPI2: het binnenvel heeft een venster van 3 kleiner rondom", () => {
  it("KL1: het binnenvel 71,5 × 81 met een venster van 29,5 × 39 (vooraf uitgesneden: vier sneden)", () => {
    const o = klepMet();
    const r = berekenTemplate(o);
    const onder = r.bekleding.find((v) => v.id === "klep.onderzijde")!;
    expect(onder.extra?.plaat).toMatchObject({ lengte: 71.5, breedte: 81, omslag: 0, gat: { x: 21, y: 21, l: 29.5, b: 39 } });
    const deel = vlakUit(o, r, "klep.onderzijde").opties[0]!.delen[0]!.uitslag!;
    expect(deel.sneden).toHaveLength(4);
    expect(kader(deel.sneden!)).toEqual({ x0: 21, y0: 21, l: 29.5, b: 39 });
    // het bovenvel en het karton hebben geen gat
    expect(r.bekleding.find((v) => v.id === "klep.boven")!.extra?.plaat?.gat).toBeUndefined();
    expect(r.karton.find((k) => k.code === "KL1")!.gaten).toBeUndefined();
  });
  it("een ovaal: het venster in het binnenvel volgt de vorm, 3 kleiner rondom (verschuifOmtrek −3)", () => {
    const o = klepMet({ vorm: { vorm: "ovaal", x: 37.75, y: 42.5, l: 35.5, b: 45 } });
    const r = berekenTemplate(o);
    const gat = r.bekleding.find((v) => v.id === "klep.onderzijde")!.extra!.plaat!.gat!;
    expect(gat.omtrek!.length).toBe(48);
    // (de veelhoek van VV2 3 naar binnen: op 0,05 na de ovaal 29,5 × 39)
    expect(gat.l).toBeCloseTo(29.5, 1);
    expect(gat.b).toBeCloseTo(39, 1);
    const deel = vlakUit(o, r, "klep.onderzijde").opties[0]!.delen[0]!.uitslag!;
    expect(deel.sneden).toHaveLength(48);
    const k = kader(deel.sneden!);
    expect(k.l).toBeCloseTo(29.5, 1);
    expect(k.b).toBeCloseTo(39, 1);
  });
  it("V385: bij K3 in het gedeelde binnenvel (BB9), bij F in het binnenvel van het deksel (deksel.binnen)", () => {
    const n = metBasis(naaidoos(), { acrylspiegel: {} });
    const r = berekenTemplate(n);
    const k3 = r.karton.find((k) => k.code === "K3")!;
    const kast = vlakUit(n, r, "kast.binnen");
    for (const optie of kast.opties) {
      const sneden = optie.delen.flatMap((d) => d.uitslag!.sneden ?? []);
      expect(sneden).toHaveLength(4);
      const k = kader(sneden);
      expect([r2(k.l), r2(k.b)]).toEqual([r2(k3.breedte - 46), r2(k3.lengte - 46)]);
    }
    const zonder = vlakUit(naaidoos(), berekenTemplate(naaidoos()), "kast.binnen");
    expect(zonder.opties.flatMap((x) => x.delen.flatMap((d) => d.uitslag!.sneden ?? []))).toEqual([]);
    const bak = metBasis(voorbeeld("leeg", "nl"), { deksel: true, acrylspiegel: {} });
    const rb = berekenTemplate(bak);
    const f = rb.karton.find((k) => k.code === "F")!;
    const dk = vlakUit(bak, rb, "deksel.binnen").opties[0]!.delen[0]!.uitslag!;
    expect(dk.sneden).toHaveLength(4);
    const k = kader(dk.sneden!);
    expect([r2(k.l), r2(k.b)]).toEqual([r2(f.lengte - 46), r2(f.breedte - 46)]);
  });
});

describe("SPI3, V370, V371, V381: de dikte", () => {
  it("KL1 met een acrylspiegel van 1: de deksteun 66,5 blijft; het laagste punt van de klep 66,7 − 1 = 65,7 boven de vloer", () => {
    expect(cel(luikjes(), "0.0.0").dek!.top).toBe(66.5);
    const o = klepMet();
    const c = cel(o, "0.0.0");
    expect(c.dek!.top).toBe(66.5);
    const r = berekenTemplate(o);
    const plaat = r.blokken.find((b) => b.id === "KL1a")!;
    const a = r.blokken.find((b) => b.groep === "acrylspiegel")!;
    expect(a).toMatchObject({ code: "acrylspiegel", volgt: "KL1a", materiaal: "papier" });
    // de onderkant van het karton is 66,9 boven de vloer: de acrylspiegel hangt p + d eronder
    const vloer = plaat.min[1] - (c.dek!.basis + c.dek!.top + 2 * p);
    expect(r2(a.min[1] - vloer)).toBe(65.7);
    expect(r2(a.max[0] - a.min[0])).toBe(35.5);
    expect(r2(a.max[2] - a.min[2])).toBe(45);
    // V370: niet in Dek.dikte (het karton, de spleet en het linnen blijven)
    const zonder = berekenTemplate(metDek(luikjes(), "0.0", 0, { soort: "klep" }));
    expect(r.karton.find((k) => k.code === "KL1")).toEqual(zonder.karton.find((k) => k.code === "KL1"));
    expect(r.modulair!.kleppen![0]!.linnen).toEqual(zonder.modulair!.kleppen![0]!.linnen);
    // V371: de klepstop en de vrije hoek veranderen niet
    const stop = (o2: Ontwerp) => berekenTemplate(o2).modulair!.kleppen![0]!.klepstop;
    expect(stop(klepMet({}, { klepstop: {} }))).toEqual(stop(metDek(luikjes(), "0.0", 0, { soort: "klep", klepstop: {} })));
    expect(r.scharnieren!.find((s) => s.id === "klep.0.0.0")!.hoek).toBe(zonder.scharnieren!.find((s) => s.id === "klep.0.0.0")!.hoek);
  });
  it("een ovale acrylspiegel in 3D: een prisma met de omtrek (48 punten), dat de klep volgt; de dekseltjes nemen haar mee", () => {
    const r = berekenTemplate(klepMet({ vorm: { vorm: "ovaal", x: 37.75, y: 42.5, l: 35.5, b: 45 } }));
    const a = r.blokken.find((b) => b.groep === "acrylspiegel")!;
    expect(a.prisma?.punten).toHaveLength(48);
    const los = berekenTemplate(metDek(naaidoos(), "0.1", 0, { soort: "los", acrylspiegel: {} }));
    const b = los.blokken.find((x) => x.groep === "acrylspiegel")!;
    expect(los.lades!.find((l) => l.id === "dekseltje.0.1.0")!.blokken).toContain(b.id);
  });
  it("DK8: de Naaidoos, vak 2 met een dekseltje met een acrylspiegel van 1 en een losse bak eronder: de bak binnen 93,5 − 1 = 92,5 hoog", () => {
    const bak = { soort: "bak" as const, lussen: true, ruimte: { vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} } };
    const zonder = metNiveau(naaidoos(), "0.1", 0, (n) => ({ ...n, dek: { soort: "los" }, module: bak }));
    expect(cel(zonder, "0.1.0").bak!.maten.Hi).toBe(93.5);
    const met = metNiveau(naaidoos(), "0.1", 0, (n) => ({ ...n, dek: { soort: "los", acrylspiegel: {} }, module: bak }));
    expect(cel(met, "0.1.0").bak!.maten.Hi).toBe(92.5);
    expect(cel(met, "0.1.0").dek!.top).toBe(cel(zonder, "0.1.0").dek!.top);
  });
  it("V381: de Naaidoos met een acrylspiegel op K3: de deksteun van een dekseltje in vak 2: 95,5 (was 96,5); een klep ligt d lager", () => {
    const los = metDek(naaidoos(), "0.1", 0, { soort: "los" });
    expect(cel(los, "0.1.0").dek!.top).toBe(96.5);
    const met = metBasis(los, { acrylspiegel: {} });
    expect(cel(met, "0.1.0").dek!.top).toBe(95.5);
    expect(cel(met, "0.1.0").dek!.verlaagd).toBe(1);
    // met een knop en een acrylspiegel samen telt de som (KP8: knophoogte + 1)
    const knop = metBasis(metDek(naaidoos(), "0.1", 0, { soort: "los", greep: "knop" }), { acrylspiegel: { dikte: 2 } });
    const k0 = cel(metDek(naaidoos(), "0.1", 0, { soort: "los", greep: "knop" }), "0.1.0").dek!;
    expect(cel(knop, "0.1.0").dek!.verlaagd).toBe(k0.verlaagd! + 2);
    // een vaste bovenkant ook (een dek, MS6)
    const vast = metDek(naaidoos(), "0.1", 0, { soort: "vast" });
    expect(cel(metBasis(vast, { acrylspiegel: {} }), "0.1.0").dek!.top).toBe(cel(vast, "0.1.0").dek!.top - 1);
    // de basis bak zonder deksel: geen deksel, niets lager
    const leeg = metDek(voorbeeld("leeg", "nl"), "0.0", 0, { soort: "los" });
    expect(cel(metBasis(leeg, { acrylspiegel: {} }), "0.0.0").dek!.top).toBe(cel(leeg, "0.0.0").dek!.top);
    // in 3D: het blok hangt onder K3 en volgt K3
    const r = berekenTemplate(met);
    const a = r.blokken.find((b) => b.groep === "acrylspiegel")!;
    const k3 = r.blokken.find((b) => b.id === "K3")!;
    expect(a.volgt).toBe("K3");
    expect(r2(k3.min[1] - a.min[1])).toBe(1.2);
  });
});

describe("VV6, V367: het venster met een vorm", () => {
  const ovaal = { x: 20, y: 20, l: 35.5, b: 45, vorm: "ovaal" as const };
  it("KL1 met een ovaal venster 35,5 × 45 op 20 van elke rand: folie 55,5 × 65; het gat in het binnenvel een ovaal 37,5 × 47", () => {
    const o = metDek(luikjes(), "0.0", 0, { soort: "klep", venster: { ...ovaal, folie: true } });
    const r = berekenTemplate(o);
    expect(codes(o)).toEqual([]);
    expect((r.hulpmiddelen ?? []).find((h) => h.code === "folie")).toMatchObject({ lengte: 55.5, breedte: 65 });
    const onder = r.bekleding.find((v) => v.id === "klep.onderzijde")!.extra!.plaat!.gat!;
    expect(onder.omtrek).toHaveLength(48);
    // (de veelhoek van VV2 1 naar buiten: op 0,05 na de ovaal 37,5 × 47)
    expect(onder.l).toBeCloseTo(37.5, 1);
    expect(onder.b).toBeCloseTo(47, 1);
    const sneden = vlakUit(o, r, "klep.onderzijde").opties[0]!.delen[0]!.uitslag!.sneden!;
    expect(sneden).toHaveLength(48);
    // het karton: een gat met de vorm (de stuklijst noemt de vorm)
    const kl = r.karton.find((k) => k.code === "KL1")!;
    expect(kl.gaten).toEqual([{ x: 20, y: 20, l: 35.5, b: 45, vorm: { vorm: "ovaal", x: 37.75, y: 42.5, l: 35.5, b: 45 } }]);
    expect(plaatToevoeging(kl)?.sleutel).toBe("stuklijst.metGatVorm");
    // VV3: het bovenvel: de ovaal (48 zijden) is de vouwlijn; flap 17; 26 inkepingen
    const boven = vlakUit(o, r, "klep.boven").opties[0]!.delen[0]!.uitslag!;
    expect(boven.gatRanden).toHaveLength(48);
    // V395: 8 lopen van de binnenrand (16, met de zijden gerekend ten hoogste 0,15 meer), 18 bij de punten tot de
    // middensnede op de lange as (13,0 … 15,8)
    expect(boven.naDrogenSnijden.filter((l) => lang(l) >= 16 - 1e-6 && lang(l) <= 16.15)).toHaveLength(8);
    expect(boven.naDrogenSnijden.filter((l) => lang(l) > 12.9 && lang(l) < 15.9)).toHaveLength(18);
    // 3D: de plaat in bolle stukken rond de ovaal (zonder naad); de folie blijft een rechthoek
    const stukken = r.blokken.filter((b) => b.stuk === "KL1a");
    expect(stukken.length).toBeGreaterThan(1);
    expect(stukken.every((b) => /-v\d+$/.test(b.id) && b.prisma)).toBe(true);
    const folie = r.blokken.find((b) => b.id === "folie.KL1a")!;
    expect([r2(folie.max[0] - folie.min[0]), r2(folie.max[2] - folie.min[2])]).toEqual([55.5, 65]);
  });
  it("het gereedschap Venster neemt de vorm mee; VN2 rekent met de omvattende rechthoek", () => {
    const o = metDek(luikjes(), "0.0", 0, { soort: "klep" });
    const v = pasToe(o, { soort: "venster", maat: { ...ovaal } }, "0.0.0") as Ontwerp;
    expect(v.modulair!.ruimte.inhoud["0.0"]![0]!.dek!.venster).toEqual(ovaal);
    expect(weigering(pasToe(o, { soort: "venster", maat: { ...ovaal, x: 14 } }, "0.0.0"))).toBe("weiger.vensterRand.reden");
    // de folie aan houdt de vorm
    const f = pasToe(v, { soort: "venster", folie: true }, "0.0.0") as Ontwerp;
    expect(f.modulair!.ruimte.inhoud["0.0"]![0]!.dek!.venster).toEqual({ ...ovaal, folie: true });
  });
  it("G22: een venster met de vorm rechthoek is precies het venster van nu", () => {
    const zonder = berekenTemplate(voorbeeld("venster", "nl"));
    const v = voorbeeld("venster", "nl");
    const met = metNiveau(v, "0.0", 0, (n) => ({ ...n, dek: { ...n.dek!, venster: { ...n.dek!.venster!, vorm: "rechthoek" } } }));
    const r = berekenTemplate(met);
    expect(r.blokken).toEqual(zonder.blokken);
    expect(r.karton).toEqual(zonder.karton);
    const zonderVenster = (x: TemplateResultaat) => x.bekleding;
    expect(zonderVenster(r)).toEqual(zonderVenster(zonder));
  });
  it("een vaste bovenkant met een cirkelvenster: het gat in het binnenvel volgt de cirkel, 1 groter rondom", () => {
    const o = metDek(luikjes(), "0.0", 0, { soort: "vast", venster: { x: 20, y: 20, l: 30, b: 30, vorm: "cirkel" } });
    const r = berekenTemplate(o);
    const dek = r.bekleding.find((v) => v.id.endsWith(".onder") && v.id.startsWith("dek."))!;
    const gat = dek.extra!.plaat!.gat!;
    expect(gat.omtrek!.length).toBeGreaterThanOrEqual(36);
    expect(gat.l).toBeCloseTo(32, 1);
    expect(gat.b).toBeCloseTo(32, 1);
  });
});

describe("herstel na nakijken (C4)", () => {
  const dekseltje = (o: Ontwerp) => metDek(o, "0.1", 0, { soort: "los" });
  /** De blokken onder het deksel die boven de onderkant van de acrylspiegel uitkomen (SPI3 b, V381). */
  const botsingen = (r: TemplateResultaat) => {
    const a = r.blokken.find((b) => b.groep === "acrylspiegel")!;
    const e = 1e-6;
    return r.blokken.filter((b) => b !== a && b.min[0] < a.max[0] - e && b.max[0] > a.min[0] + e && b.min[2] < a.max[2] - e && b.max[2] > a.min[2] + e && b.max[1] > a.min[1] + e && b.min[1] < a.max[1] - e).map((b) => b.id);
  };
  it("VV6: een venster met een vorm wordt getoetst op de omtrek: geen punten, 2 punten of punten buiten l × b: vensterRand", () => {
    const o = metDek(luikjes(), "0.0", 0, { soort: "klep" });
    const basis = { x: 20, y: 20, l: 35.5, b: 45, vorm: "veelhoek" as const };
    const fout: Dek["venster"][] = [
      { ...basis, punten: [] },
      { ...basis },
      { ...basis, bron: "svg" },
      { ...basis, punten: [[-10, 0], [10, 0]] },
      { ...basis, x: 22.75, y: 27.5, l: 30, b: 30, punten: [[-35, -35], [35, -35], [35, 35], [-35, 35]] },
    ];
    for (const v of fout) {
      expect(weigering(pasToe(o, { soort: "venster", maat: v! }, "0.0.0")), JSON.stringify(v)).toBe("weiger.vensterRand.reden");
      // uit een bestand: de melding venster-rand en geen venster (geen gat in het karton, geen gat in het binnenvel)
      const r = berekenTemplate(metDek(luikjes(), "0.0", 0, { soort: "klep", venster: v }));
      expect(r.meldingen.map((m) => m.code)).toContain("venster-rand");
      expect(r.karton.find((k) => k.code === "KL1")!.gaten).toBeUndefined();
      expect(r.bekleding.find((x) => x.id === "klep.onderzijde")!.extra?.plaat?.gat).toBeUndefined();
    }
    // een veelhoek die past (punten binnen l × b): aangenomen
    const goed = { ...basis, punten: [[-17.75, -22.5], [17.75, -22.5], [0, 22.5]] as [number, number][] };
    expect(isWeigering(pasToe(o, { soort: "venster", maat: goed }, "0.0.0"))).toBe(false);
  });
  it("SPI3 (b), V381: geen blok onder het deksel komt boven de onderkant van de acrylspiegel (d = 1); d = 2 botst: spiegelRuimte", () => {
    const luikDeksel = metBasis(luikjes(), { deksel: true });
    for (const o of [naaidoos(), luikDeksel, voorbeeld("venster", "nl")]) {
      const r = berekenTemplate(metBasis(o, { acrylspiegel: {} }));
      expect(acryl(r), o.naam).toHaveLength(1);
      expect(botsingen(r), o.naam).toEqual([]);
    }
    for (const o of [naaidoos(), luikDeksel]) {
      expect(weigering(pasToe(o, { soort: "acrylspiegel", dikte: 2 }, "")), o.naam).toBe("weiger.spiegelRuimte.reden");
      // uit een bestand: de melding, geen acrylspiegel en niets lager (de doos zoals zonder acrylspiegel)
      const r = berekenTemplate(metBasis(o, { acrylspiegel: { dikte: 2 } }));
      expect(r.meldingen.map((m) => m.code)).toContain("acrylspiegel-ruimte");
      expect(acryl(r)).toEqual([]);
      expect(r.blokken).toEqual(berekenTemplate(o).blokken);
    }
    // een dekseltje (dat d lager ligt) botst niet: d = 2 past daar; in de Naaidoos raken het schot en de bak ernaast wel
    const rl = berekenTemplate(metBasis(dekseltje(voorbeeld("leeg", "nl")), { deksel: true, acrylspiegel: { dikte: 2 } }));
    expect(botsingen(rl)).toEqual([]);
    expect(acryl(rl)).toHaveLength(1);
    expect(weigering(pasToe(dekseltje(naaidoos()), { soort: "acrylspiegel", dikte: 2 }, ""))).toBe("weiger.spiegelRuimte.reden");
    expect(berekenTemplate(metBasis(naaidoos(), { acrylspiegel: { dikte: 2 } })).meldingen.find((m) => m.code === "acrylspiegel-ruimte")?.waarden).toEqual({ code: "K3", blok: "SK" });
    // een andere wijziging die een botsing maakt, wordt ook geweigerd (een acrylspiegel van 2 op een lege bak met deksel, dan een schot)
    const leeg = metBasis(voorbeeld("leeg", "nl"), { deksel: true, acrylspiegel: { dikte: 2 } });
    expect(acryl(berekenTemplate(leeg))).toHaveLength(1);
    const twee = { richting: "lengte" as const, methode: "doorlopend" as const, rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] };
    expect(weigering(pasToe(leeg, { soort: "indeling", vakindeling: twee }, ""))).toBe("weiger.spiegelRuimte.reden");
    expect(isWeigering(pasToe(metBasis(leeg, { acrylspiegel: {} }), { soort: "indeling", vakindeling: twee }, ""))).toBe(false);
  });
  it("DK8, V381: een acrylspiegel die niet gebouwd wordt, zet niets lager (venster, spiegelRand, de melding van F of K3)", () => {
    const bak = { soort: "bak" as const, lussen: true, ruimte: { vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} } };
    const met = (dek: Dek) => metNiveau(naaidoos(), "0.1", 0, (n) => ({ ...n, dek, module: bak }));
    expect(cel(met({ soort: "los" }), "0.1.0").bak!.maten.Hi).toBe(93.5);
    // met een venster: het venster wordt gebouwd, de acrylspiegel niet
    expect(cel(met({ soort: "los", acrylspiegel: {}, venster: { x: 20, y: 20, l: 30, b: 30 } }), "0.1.0").bak!.maten.Hi).toBe(93.5);
    // te groot (spiegelRand)
    expect(cel(met({ soort: "los", acrylspiegel: { vorm: { vorm: "rechthoek", x: 40, y: 40, l: 79, b: 79 } } }), "0.1.0").bak!.maten.Hi).toBe(93.5);
    // F of K3: past niet (acrylspiegel-rand): de doos is die zonder acrylspiegel
    const r = berekenTemplate(metBasis(dekseltje(naaidoos()), { acrylspiegel: { vorm: { vorm: "rechthoek", x: 125, y: 80, l: 240, b: 150 } } }));
    expect(r.meldingen.find((m) => m.code === "acrylspiegel-rand")?.waarden).toEqual({ code: "K3", min: 15, binnenvel: 3 });
    expect(r.blokken).toEqual(berekenTemplate(dekseltje(naaidoos())).blokken);
  });
  it("V384: de basis zonder deksel houdt het veld (zoals de klepstop): het bouwen meldt acrylspiegel-basis; deksel weer aan: de acrylspiegel terug", () => {
    const bak = metBasis(voorbeeld("leeg", "nl"), { deksel: true, acrylspiegel: {} });
    const zonder = pasToe(bak, { soort: "deksel", aan: false }, "") as Ontwerp;
    expect(zonder.modulair!.acrylspiegel).toEqual({});
    const r = berekenTemplate(zonder);
    expect(r.meldingen.map((m) => m.code)).toContain("acrylspiegel-basis");
    expect(acryl(r)).toEqual([]);
    const weer = pasToe(zonder, { soort: "deksel", aan: true }, "") as Ontwerp;
    expect(acryl(berekenTemplate(weer))).toHaveLength(1);
    // scharnier → bak (zonder deksel): het veld blijft, de melding; terug naar scharnier: weer gebouwd
    const n = metBasis(naaidoos(), { acrylspiegel: {} });
    const naarBak = pasToe(n, { soort: "basis", basis: "bak" }, "") as Ontwerp;
    expect(naarBak.modulair!.acrylspiegel).toEqual({});
    expect(berekenTemplate(naarBak).meldingen.map((m) => m.code)).toContain("acrylspiegel-basis");
    const terug = pasToe(naarBak, { soort: "basis", basis: "scharnier" }, "") as Ontwerp;
    expect(acryl(berekenTemplate(terug))).toHaveLength(1);
    // zonder deksel kan de acrylspiegel wel uit
    const uit = pasToe(zonder, { soort: "acrylspiegel", aan: false }, "") as Ontwerp;
    expect(uit.modulair!.acrylspiegel).toBeUndefined();
  });
  it("V385: het venster in het binnenvel van F en K3 ligt op de plaats van het blok in 3D (een rechthoek uit het midden)", () => {
    const vorm = (x: number, y: number): Vorm => ({ vorm: "rechthoek", x, y, l: 30, b: 20 });
    const sneden = (o: Ontwerp, r: TemplateResultaat, id: string) =>
      vlakUit(o, r, id).opties.map((op) => kader(op.delen.flatMap((d) => d.uitslag!.sneden ?? [])));
    // F: x vanaf links, y vanaf de voorrand (in 3D); in het vel: x + de rand, en vanaf de achterrand
    const f0 = metBasis(voorbeeld("leeg", "nl"), { deksel: true, acrylspiegel: { vorm: vorm(40, 30) } });
    const rf = berekenTemplate(f0);
    const a = rf.blokken.find((b) => b.groep === "acrylspiegel")!;
    const plaat = rf.blokken.find((b) => b.id === a.volgt)!;
    const F = rf.karton.find((k) => k.code === "F")!;
    const links = a.min[0] - plaat.min[0];
    const voor = plaat.max[2] - a.max[2];
    expect([r2(links), r2(voor)]).toEqual([25, 20]);
    const u = vlakUit(f0, rf, "deksel.binnen").opties[0]!.delen[0]!.uitslag!;
    const rand = (u.breedte - F.lengte) / 2;
    expect(r2((u.hoogte - F.breedte) / 2)).toBe(r2(rand));
    expect(sneden(f0, rf, "deksel.binnen")[0]).toEqual({ x0: r2(rand + links + 3), y0: r2(rand + F.breedte - voor - 20 + 3), l: 24, b: 14 });
    // K3 (BB9): de lengte van K3 langs y van het vel (2 binnen de rand), de breedte langs x vanaf de scharnierrand (achter)
    const k0 = metBasis(naaidoos(), { acrylspiegel: { vorm: vorm(40, 30) } });
    const rk = berekenTemplate(k0);
    const ak = rk.blokken.find((b) => b.groep === "acrylspiegel")!;
    const k3 = rk.blokken.find((b) => b.id === "K3")!;
    expect([r2(ak.min[0] - k3.min[0]), r2(k3.max[2] - ak.max[2])]).toEqual([25, 20]);
    const s0 = sneden(k0, rk, "kast.binnen");
    // 5 naar rechts en 5 naar achter
    const k1 = metBasis(naaidoos(), { acrylspiegel: { vorm: vorm(45, 35) } });
    const s1 = sneden(k1, berekenTemplate(k1), "kast.binnen");
    expect(s0.length).toBeGreaterThan(0);
    s0.forEach((s, i) => {
      expect([s.l, s.b]).toEqual([14, 24]);
      expect(r2(s.y0)).toBe(25 + 3 - 2);
      expect([r2(s1[i]!.x0 - s.x0), r2(s1[i]!.y0 - s.y0)]).toEqual([-5, 5]);
    });
  });
  it("klep ↔ dekseltje: de acrylspiegel blijft (SPI1), behalve als zij dan niet past (een knop op het dekseltje)", () => {
    const klep = klepMet({ dikte: 2 });
    const g = klepGereedschap(klep, "0.0.0", "los");
    expect(g).toMatchObject({ soort: "dek", dek: { soort: "los", acrylspiegel: { dikte: 2 } } });
    const los = pasToe(klep, g, "0.0.0") as Ontwerp;
    expect(los.modulair!.ruimte.inhoud["0.0"]![0]!.dek!.acrylspiegel).toEqual({ dikte: 2 });
    expect(klepGereedschap(los, "0.0.0", "klep")).toMatchObject({ dek: { soort: "klep", acrylspiegel: { dikte: 2 } } });
    // een klep met een knop: als dekseltje past de acrylspiegel niet (spiegelKnop): zij valt weg, de wissel lukt
    const knop = klepMet({}, { greep: "knop" });
    const g2 = klepGereedschap(knop, "0.0.0", "los");
    expect((g2 as { dek: Dek }).dek.acrylspiegel).toBeUndefined();
    expect(isWeigering(pasToe(knop, g2, "0.0.0"))).toBe(false);
    // dicht of schuifdeksel: geen acrylspiegel
    expect((klepGereedschap(klep, "0.0.0", "schuif") as { dek: Dek }).dek.acrylspiegel).toBeUndefined();
  });
});
