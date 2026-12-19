// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap C, deel C0 (MT51): het gegevensmodel van 27.27 (V377, G21)
// en de codes van de nieuwe weigeringen en meldingen (V379, V388). Een bestand van 0.9.3 opent met dezelfde uitvoer; elk
// nieuw veld gaat heen en terug door bestand.ts; een onbekend veld geeft de melding; elke nieuwe code heeft een tekst met
// reden en remedie in beide talen.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import type { Gat } from "../src/boxbuilder/kern/bouwstenen/karton";
import type { Uitsnede } from "../src/boxbuilder/kern/bouwstenen/uitsnede";
import type { Vorm } from "../src/boxbuilder/kern/bouwstenen/vorm";
import type { Acrylspiegel, Dek, DekVenster, Modulair, Niveau, Plateau, VrijGat } from "../src/boxbuilder/kern/modulair/boom";
import type { Kadercode } from "../src/boxbuilder/kern/modulair/kaders";
import { VOORBEELDEN, voorbeeld, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp, Vak } from "../src/boxbuilder/kern/ontwerp";
import type { Hulpmiddel } from "../src/boxbuilder/kern/templates/type";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { kanToepassen, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { STANDAARD_VOORWERPEN } from "../src/boxbuilder/kern/voorwerpen";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const flesje = STANDAARD_VOORWERPEN[0]!;
const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

/** Leest een ontwerp terug via de tekst van het bestand (heen en terug). */
const heenEnTerug = (o: Ontwerp) => {
  const r = leesOntwerp(schrijfOntwerp(o));
  if (!r.ok) throw new Error(JSON.stringify(r.fouten));
  return r;
};

// VV1 (V377): het type Vorm; een uitsnede is een vorm (zij gebruikt hetzelfde deel)
const cirkel: Vorm = { vorm: "cirkel", x: 102, y: 36, l: 30, b: 30 };
const ingelezen: Vorm = { vorm: "veelhoek", x: 40, y: 30, l: 60, b: 30, punten: [[-30, -15], [30, -15], [0, 15]], naam: "Driehoek", bron: "svg" };
const alsVorm = (u: Uitsnede): Vorm => u;

describe("27.27, V377, G21: een bestand van 0.9.3 opent zoals in 0.9.3", () => {
  it.each(Object.keys(VOORBEELDEN) as VoorbeeldNaam[])("%s: dezelfde tekst, geen melding, dezelfde uitvoer", (naam) => {
    const o = voorbeeld(naam);
    const r = heenEnTerug(o);
    expect(r.waarschuwingen).toBeUndefined();
    expect(r.ontwerp).toEqual(o);
    // de tekst van het bestand blijft gelijk bij een tweede keer (de volgorde van de velden is die van het schema)
    expect(schrijfOntwerp(heenEnTerug(r.ontwerp).ontwerp)).toBe(schrijfOntwerp(r.ontwerp));
    const a = berekenTemplate(o);
    const b = berekenTemplate(r.ontwerp);
    expect(b.karton).toEqual(a.karton);
    expect(b.hulpmiddelen).toEqual(a.hulpmiddelen);
    expect(b.meldingen).toEqual(a.meldingen);
  });
  it.each(["tests/fixtures/0.9.3/deurtje-buitenwand.boxbuilder", "tests/fixtures/0.9.3/twee-rijen.boxbuilder", "tests/fixtures/0.9.2/dichte-bovenkant.boxbuilder"])("%s opent zonder melding en schrijft zich gelijk terug", (bestand) => {
    const r = leesOntwerp(readFileSync(bestand, "utf8"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.waarschuwingen).toBeUndefined();
    const terug = heenEnTerug(r.ontwerp);
    expect(terug.waarschuwingen).toBeUndefined();
    expect(schrijfOntwerp(terug.ontwerp)).toBe(schrijfOntwerp(r.ontwerp));
  });
  it("de uitsnede houdt haar velden en hun volgorde (de inzet met eigen vorm, een uitsnede met een voorwerp)", () => {
    const o = voorbeeld("inzetEigen");
    const u = (o.modulair!.ruimte.inhoud["0.0"]![0]!.module as { uitsnedes: Uitsnede[] }).uitsnedes[0]!;
    const terug = heenEnTerug(o).ontwerp;
    const v = (terug.modulair!.ruimte.inhoud["0.0"]![0]!.module as { uitsnedes: Uitsnede[] }).uitsnedes[0]!;
    expect(v).toEqual(u);
    expect(Object.keys(v)).toEqual(["vorm", "x", "y", "l", "b", "punten", "soort", "naam", "bron"]);
    const metVoorwerp: Uitsnede = { vorm: "afgerond", x: 60, y: 30, l: 122, b: 42, straal: 5, punten: [[0, 0], [1, 0], [0, 1]], draai: 0, soort: "open", vinger: true, voorwerp: { ...flesje }, speling: 1, naam: "x", bron: "svg" };
    o.modulair!.ruimte.inhoud["0.0"]![0]!.module = { soort: "inzet", uitsnedes: [metVoorwerp] };
    const w = (heenEnTerug(o).ontwerp.modulair!.ruimte.inhoud["0.0"]![0]!.module as { uitsnedes: Uitsnede[] }).uitsnedes[0]!;
    expect(Object.keys(w)).toEqual(["vorm", "x", "y", "l", "b", "straal", "punten", "draai", "soort", "vinger", "voorwerp", "speling", "naam", "bron"]);
    expect(alsVorm(w)).toEqual(metVoorwerp);
  });
});

/** De Lege basisdoos met alle nieuwe velden van 27.27. */
function metAlles(): Ontwerp {
  const o = voorbeeld("leeg");
  const gaten: VrijGat[] = [
    // VV5, V380: een cirkelgat Ø 30 midden in de wand B (x en y het midden, vanaf links en vanaf onder, OP5)
    { kant: "voor", vorm: cirkel },
    // VV7: een ingelezen vorm in een schot
    { kant: "rechts", schot: true, vorm: ingelezen },
  ];
  // VV6: een ovaal venster (x en y blijven de hoek, V189); SPI1: een acrylspiegel (alleen in een ander dek: SPI1)
  const venster: DekVenster = { x: 20, y: 20, l: 35.5, b: 45, folie: true, vorm: "ovaal", straal: 3, punten: [[0, 0], [1, 0], [0, 1]], bron: "svg" };
  const spiegel: Acrylspiegel = { vorm: { vorm: "rechthoek", x: 37.75, y: 42.5, l: 35.5, b: 45 }, dikte: 1 };
  // BE1–BE3: een plateau met een bed, het gat met een kopie van het voorwerp (IZ5)
  const plateau: Plateau = { soort: "plateau", type: "bed", lagen: 3, uitsnede: { vorm: "afgerond", x: 58, y: 73.5, l: 122.5, b: 42.5, straal: 5, soort: "open", voorwerp: { ...flesje }, speling: 1 }, speling: par(1) };
  const niveaus: Niveau[] = [{ module: plateau, gaten, dek: { soort: "los", venster }, hoogte: par(40) }, { dek: { soort: "klep", kant: "achter", acrylspiegel: spiegel } }];
  const vakken: Vak[] = [{ aandeel: 1, voorwerp: { ...flesje }, voorwerpMaat: true }, { aandeel: 1, voorwerpMaat: false }];
  const modulair: Modulair = {
    basis: "bak",
    deksel: true,
    ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken }] }, inhoud: { "0.0": niveaus } },
    acrylspiegel: { dikte: 1 },
  };
  // een eigen kopie: de tests hieronder veranderen het ontwerp
  return structuredClone({ ...o, modulair });
}

describe("27.27, V377: elk nieuw veld gaat heen en terug door bestand.ts", () => {
  const o = metAlles();
  let gelezen: ReturnType<typeof heenEnTerug> | undefined;
  const lees = () => {
    gelezen ??= heenEnTerug(o);
    const m = gelezen.ontwerp.modulair!;
    return { r: gelezen, m, n0: m.ruimte.inhoud["0.0"]![0]!, n1: m.ruimte.inhoud["0.0"]![1]! };
  };
  it("zonder melding (geen veld valt weg) en gelijk aan het ontwerp", () => {
    const { r, m, n0, n1 } = lees();
    expect(r.waarschuwingen).toBeUndefined();
    expect(r.ontwerp.modulair).toEqual(o.modulair);
    expect(schrijfOntwerp(heenEnTerug(r.ontwerp).ontwerp)).toBe(schrijfOntwerp(r.ontwerp));
  });
  it("VV5: Niveau.gaten (kant, schot, vorm met alle velden van VV1)", () => {
    const { r, m, n0, n1 } = lees();
    expect(n0.gaten).toEqual([{ kant: "voor", vorm: cirkel }, { kant: "rechts", schot: true, vorm: ingelezen }]);
  });
  it("VV6: DekVenster + vorm, straal, punten, bron; x en y blijven (V189)", () => {
    const { r, m, n0, n1 } = lees();
    expect(n0.dek!.venster).toEqual({ x: 20, y: 20, l: 35.5, b: 45, folie: true, vorm: "ovaal", straal: 3, punten: [[0, 0], [1, 0], [0, 1]], bron: "svg" });
  });
  it("SPI1–SPI3: Dek.acrylspiegel en Modulair.acrylspiegel", () => {
    const { r, m, n0, n1 } = lees();
    expect(n1.dek!.acrylspiegel).toEqual({ vorm: { vorm: "rechthoek", x: 37.75, y: 42.5, l: 35.5, b: 45 }, dikte: 1 });
    expect(m.acrylspiegel).toEqual({ dikte: 1 });
  });
  it("BE1–BE3: de module plateau (type, lagen, uitsnede met voorwerp, speling)", () => {
    const { r, m, n0, n1 } = lees();
    expect(n0.module).toEqual(o.modulair!.ruimte.inhoud["0.0"]![0]!.module);
    expect((n0.module as Plateau).soort).toBe("plateau");
  });
  it("VM1: Vak.voorwerp (een kopie) en Vak.voorwerpMaat", () => {
    const { r, m, n0, n1 } = lees();
    expect(m.ruimte.vakindeling.rijen[0]!.vakken).toEqual([{ aandeel: 1, voorwerp: flesje, voorwerpMaat: true }, { aandeel: 1, voorwerpMaat: false }]);
  });
  it("alle velden optioneel: een plateau zonder uitsnede en speling, een acrylspiegel zonder vorm en dikte", () => {
    const p = metAlles();
    p.modulair!.ruimte.inhoud["0.0"]![0]!.module = { soort: "plateau", type: "door", lagen: 1 };
    p.modulair!.ruimte.inhoud["0.0"]![1]!.dek = { soort: "los", acrylspiegel: {} };
    p.modulair!.acrylspiegel = {};
    const q = heenEnTerug(p);
    expect(q.waarschuwingen).toBeUndefined();
    expect(q.ontwerp.modulair).toEqual(p.modulair);
  });
  it("ongeldige waarden zijn geen geldig bestand (lagen 4, type, kant, een vorm zonder maat, dikte 0)", () => {
    const fout = (f: (x: Ontwerp) => void) => {
      const p = metAlles();
      f(p);
      return leesOntwerp(schrijfOntwerp(p)).ok;
    };
    const n = (x: Ontwerp) => x.modulair!.ruimte.inhoud["0.0"]![0]! as unknown as Record<string, Record<string, unknown>>;
    expect(fout((x) => (n(x).module!.lagen = 4))).toBe(false);
    expect(fout((x) => (n(x).module!.type = "half"))).toBe(false);
    expect(fout((x) => ((n(x).gaten as unknown as { kant: string }[])[0]!.kant = "boven"))).toBe(false);
    expect(fout((x) => ((n(x).gaten as unknown as { vorm: { l: number } }[])[0]!.vorm.l = 0))).toBe(false);
    expect(fout((x) => ((n(x).gaten as unknown as { vorm: { vorm: string } }[])[0]!.vorm.vorm = "ster"))).toBe(false);
    expect(fout((x) => (x.modulair!.acrylspiegel = { dikte: 0 }))).toBe(false);
    expect(fout((x) => (n(x).dek!.venster = { x: 0, y: 0, l: 10, b: 10, vorm: "ster" }))).toBe(false);
  });
});

describe("G21: een onbekend veld in een nieuw veld geeft de melding en valt weg", () => {
  type Inhoud = Record<string, Record<string, Record<string, unknown>>[]>;
  const zet = (o: Record<string, unknown>, sleutel: string) => (o[sleutel] = "rood");
  const gevallen: [string, (i: Inhoud) => void][] = [
    ["modulair.ruimte.inhoud.0.0.0.gaten.0.kleur", (i) => zet((i["0.0"]![0]!.gaten as unknown as Record<string, unknown>[])[0]!, "kleur")],
    ["modulair.ruimte.inhoud.0.0.0.gaten.0.vorm.kleur", (i) => zet((i["0.0"]![0]!.gaten as unknown as Record<string, Record<string, unknown>>[])[0]!.vorm!, "kleur")],
    ["modulair.ruimte.inhoud.0.0.0.module.kleur", (i) => zet(i["0.0"]![0]!.module!, "kleur")],
    ["modulair.ruimte.inhoud.0.0.1.dek.acrylspiegel.kleur", (i) => zet(i["0.0"]![1]!.dek!.acrylspiegel as Record<string, unknown>, "kleur")],
    ["modulair.acrylspiegel.kleur", () => undefined],
  ];
  it.each(gevallen)("%s", (pad, f) => {
    const o = metAlles();
    f(o.modulair!.ruimte.inhoud as unknown as Inhoud);
    if (pad === "modulair.acrylspiegel.kleur") zet(o.modulair!.acrylspiegel as Record<string, unknown>, "kleur");
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.waarschuwingen).toEqual([{ code: "onbekend-veld", waarden: { pad } }]);
    expect(r.ontwerp.modulair).toEqual(metAlles().modulair);
  });
});

describe("27.27, V379, V388: elke nieuwe code heeft een tekst met reden en remedie in beide talen", () => {
  // de weigeringen die ook een kader zijn (MR22: elke volgorde wordt geweigerd; bij openen een melding)
  const KADERS: Kadercode[] = ["gatRand", "gatKlein", "gatDeur", "gatVorm", "spiegelRand", "spiegelDek", "spiegelVenster", "spiegelKnop", "plateauCel", "plateauHoog", "plateauLagen", "plateauGat"];
  // V379: celPlateau (een module in een cel met een plateau) is alleen een weigering van het gereedschap, zoals celInzet;
  // V391: voorwerpMaat alleen de weigering van de greep op een wand (zetDoosMaat), geen kader
  const WEIGERINGEN = [...KADERS, "celPlateau", "voorwerpMaat"];
  // VM1, VM3, V374, V388: meldingen, geen weigering (AR10)
  const MELDINGEN = ["voorwerpRij", "voorwerpLosseWand", "voorwerpKruis", "voorwerpNiveau"];
  const velden = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  const beide = (sleutel: string) => {
    expect(NL[sleutel], `nl ${sleutel}`).toBeTruthy();
    expect(EN[sleutel], `en ${sleutel}`).toBeTruthy();
    expect(velden(EN[sleutel] ?? ""), sleutel).toEqual(velden(NL[sleutel] ?? ""));
  };
  it.each(WEIGERINGEN)("weiger.%s: reden en remedie", (c) => {
    beide(`weiger.${c}.reden`);
    beide(`weiger.${c}.remedie`);
  });
  it.each(KADERS)("melding.kader-%s: tekst en remedie", (c) => {
    beide(`melding.kader-${c}`);
    beide(`melding.kader-${c}.remedie`);
  });
  it.each(MELDINGEN)("melding.%s: tekst en remedie", (c) => {
    beide(`melding.${c}`);
    beide(`melding.${c}.remedie`);
  });
  it("de remedies van de regels: BE3, VM2, VM3, V388; de grens van SPI1 (15) en OP3 (8, 20)", () => {
    expect(NL["weiger.plateauHoog.remedie"]).toBe("Maak de doos hoger.");
    expect(NL["weiger.voorwerpMaat.remedie"]).toBe("Zet de maat van het voorwerp uit.");
    expect(NL["melding.voorwerpRij.remedie"]).toBe("Zet de voorwerpen in een andere rij.");
    expect(NL["melding.voorwerpNiveau.remedie"]).toBe("Zet het voorwerp in het bovenste niveau.");
    expect(NL["weiger.spiegelRand.reden"]).toContain("15");
    expect(NL["weiger.gatRand.reden"]).toContain("8");
    expect(NL["weiger.gatKlein.reden"]).toContain("20");
    expect(NL["weiger.plateauGat.reden"]).toContain("8");
    expect(EN["weiger.plateauHoog.remedie"]).toBe("Make the box taller.");
  });
  it("de teksten zeggen wat er mis is en waar: V387 (niet in een losse bak), BE1 (één per cel), V388 (het niveau)", () => {
    expect(NL["weiger.plateauCel.reden"]).toContain("niet in een losse bak");
    expect(NL["weiger.plateauCel.reden"]).toContain("één plateau per cel");
    expect(EN["weiger.plateauCel.reden"]).toContain("not in a loose tray");
    // de reden beschrijft de fout, niet de regel
    expect(NL["weiger.gatKlein.reden"]).toBe("Het gat is in een richting kleiner dan 20 mm.");
    expect(EN["weiger.gatKlein.reden"]).toBe("The hole is smaller than 20 mm in one direction.");
    // zoals de bestaande kadermeldingen: vak en niveau (voorwerpMaat gaat over de maat van de doos, VM2: geen niveau)
    for (const c of ["gatRand", "gatKlein", "gatDeur", "gatVorm", "spiegelRand", "spiegelDek", "spiegelVenster", "spiegelKnop", "plateauCel", "plateauHoog", "plateauLagen", "plateauGat"]) expect(NL[`melding.kader-${c}`], c).toContain("niveau {niveau}");
    expect(NL["melding.voorwerpNiveau"]).toContain("{niveau}");
  });
  it("de woorden van V363: acrylspiegel, plateau van grijsbord", () => {
    for (const c of ["spiegelRand", "spiegelDek", "spiegelVenster", "spiegelKnop"]) expect(NL[`weiger.${c}.reden`], c).toMatch(/acrylspiegel/i);
    for (const c of ["plateauCel", "plateauHoog", "plateauLagen", "plateauGat", "celPlateau"]) expect(NL[`weiger.${c}.reden`], c).toMatch(/plateau/);
  });
});

describe("27.27: de typen (de typecontrole toetst ze; hier hun vorm)", () => {
  it("Gat.vorm en Gat.omtrek, Hulpmiddel.omtrek en Dek.acrylspiegel zijn optioneel", () => {
    const gat: Gat = { x: 87, y: 21, l: 30, b: 30, vorm: cirkel, omtrek: [[0, 0], [1, 0], [0, 1]] };
    const oud: Gat = { x: 1, y: 2, l: 3, b: 4 };
    const hulp: Hulpmiddel = { code: "AS1", lengte: 35.5, breedte: 45, aantal: 1, dikte: 1, omtrek: "rechthoek" };
    const dek: Dek = { soort: "klep" };
    expect([gat.vorm?.vorm, oud.vorm, hulp.omtrek, dek.acrylspiegel]).toEqual(["cirkel", undefined, "rechthoek", undefined]);
    expect(alsVorm({ vorm: "cirkel", x: 0, y: 0, l: 10, b: 10, soort: "open" })).toMatchObject({ vorm: "cirkel" });
  });
});

describe("V379, BE1: een losse bak, lade of inzet in een cel met een plateau wordt geweigerd (celPlateau)", () => {
  const metPlateau = (): Ontwerp => {
    const o = voorbeeld("leeg");
    o.modulair!.ruimte.inhoud["0.0"] = [{ module: { soort: "plateau", type: "bed", lagen: 2 } }];
    return o;
  };
  it.each([{ soort: "bak" as const }, { soort: "lade" as const }, { soort: "inzet" as const }])("$soort: weiger.celPlateau met reden en remedie", (g) => {
    const w = kanToepassen(metPlateau(), g, "0.0.0");
    expect(w && w.reden).toBe("weiger.celPlateau.reden");
    expect(w && w.remedie).toBe("weiger.celPlateau.remedie");
  });
  it("het plateau blijft staan (een losse bak vervangt het niet)", () => {
    const o = metPlateau();
    expect("reden" in pasToe(o, { soort: "bak" }, "0.0.0")).toBe(true);
    expect(o.modulair!.ruimte.inhoud["0.0"]![0]!.module?.soort).toBe("plateau");
  });
});
