// H27, 27.31 EG1–EG3 (V533–V535; bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; stap C): de eigen modules in
// de kern. EG1: één cel bewaren als module (wat mee gaat en wat niet). EG2: een module in een lege cel zetten door de
// gereedschappen na te spelen (passen en weigeren). EG3: de bibliotheek modules.json met een versienummer, een kapotte
// module, een nieuwer bestand, export en import; lezen en schrijven achter een dunne laag (hier: het geheugen).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { celOp, STANDAARD_MODULAIR, wijzigNiveaus, type Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import {
  bewaarAlsModule,
  celLeeg,
  exporteerModules,
  hernoemModule,
  importeerModules,
  leesModules,
  meldingSleutels,
  MODULE_BESTAND,
  MODULE_MAP,
  MODULE_VERSIE,
  NIET_MEE,
  nieuweModuleId,
  plaatsModule,
  plaatsWeigering,
  schrijfModules,
  type EigenModule,
  type ModuleMelding,
} from "../src/boxbuilder/kern/modulair/eigen-module";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { alleRompen, padInRomp, uitRompOntwerp } from "../src/boxbuilder/kern/modulair/rompen";
import { VOORBEELDEN_ROMPEN, voorbeeldRomp, type VoorbeeldRompNaam } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { VOORBEELDEN, voorbeeld, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp, Papiersoort } from "../src/boxbuilder/kern/ontwerp";
import { vouwkartonVan } from "../src/boxbuilder/kern/vouwkarton";
import { ModulesOpslag, ONLEESBAAR } from "../src/boxbuilder/ui/modulesopslag";
import { GeheugenBestanden } from "../src/stab/bibliotheek/bibliotheek";

const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
/** Een gereedschap dat moet lukken. */
const met = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
/** De module van een cel; het bewaren moet lukken. */
const bewaar = (o: Ontwerp, pad: string, naam = "Module"): { module: EigenModule; meldingen: ModuleMelding[] } => {
  const x = bewaarAlsModule(o, pad, naam);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const plaats = (o: Ontwerp, m: EigenModule, pad: string): Ontwerp => {
  const x = plaatsModule(o, m, pad);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden} ${JSON.stringify(x.waarden ?? {})}`);
  return x;
};
const niveau = (o: Ontwerp, pad: string): Niveau => celOp(o.modulair ?? STANDAARD_MODULAIR, pad)!.niveau;
/** Een tekst met de sleutels op volgorde: twee ontwerpen die hetzelfde betekenen, geven dezelfde tekst. */
const vast = (x: unknown): string => JSON.stringify(x, (_k, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
const teksten = { nl: nl as Record<string, string>, en: en as Record<string, string> };
/** AR10: een weigering heeft een code met een reden en een remedie, in nl en en. */
const heeftTekst = (w: Weigering) => {
  for (const taal of ["nl", "en"] as const) for (const sleutel of [w.reden, w.remedie]) expect(teksten[taal][sleutel], `${taal} ${sleutel}`).toBeTruthy();
};
/** De Lege basisdoos met 3 rijen van 3 vakken: het middelste vak (1.1) raakt geen buitenwand. */
const rooster = (): Ontwerp =>
  met(voorbeeld("leeg"), { soort: "indeling", vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [0, 1, 2].map(() => ({ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 1 }] })) } }, "");

const naai = voorbeeld("naaidoos");
const leeg = voorbeeld("leeg");
const bakMetLussen = bewaar(naai, "0.0.1", "Bak met lussen");

describe("EG1: een cel bewaren als module", () => {
  it("het voorbeeld: de Naaidoos, cel 0.0.1: de module 'Bak met lussen' bewaart de bak en zijn ruimte en de maat 118,6 × 149,6 × 52,1", () => {
    const { module } = bakMetLussen;
    expect(module.naam).toBe("Bak met lussen");
    expect(module.maat).toEqual({ lengte: 118.6, breedte: 149.6, hoogte: 52.1 });
    // EG1: de bak (met lussen, MR20) en zijn ruimte gaan mee
    expect(Object.keys(module.cel)).toEqual(["module"]);
    expect(module.cel.module).toEqual(niveau(naai, "0.0.1").module);
    expect(module.cel.module?.soort === "bak" && module.cel.module.lussen).toBe(true);
    // een kopie, geen verwijzing naar het ontwerp
    expect(module.cel.module).not.toBe(niveau(naai, "0.0.1").module);
  });

  it("de drager (kort) van niveau 2 gaat niet mee; niveau 2 heeft geen eigen hoogte; de melding `moduleNietMee` noemt wat niet meegaat", () => {
    expect(niveau(naai, "0.0.1").drager).toBe("kort");
    expect(niveau(naai, "0.0.1").hoogte).toBeUndefined();
    expect(bakMetLussen.module.cel).not.toHaveProperty("drager");
    expect(bakMetLussen.module.cel).not.toHaveProperty("hoogte");
    expect(bakMetLussen.meldingen).toEqual([{ code: "moduleNietMee", delen: ["drager", "papier"], waarden: { naam: "Bak met lussen", aantal: 2 } }]);
    // de hoogte van niveau 1 (48, vastgezet) hoort bij het vak: zij gaat niet mee met de cel eronder
    const onder = bewaar(met(naai, { soort: "bak" }, "0.0.0"), "0.0.0");
    expect(onder.module.cel).not.toHaveProperty("hoogte");
    expect(onder.meldingen[0]!.delen).toEqual(["hoogte", "papier"]);
  });

  it("het ontwerp verandert niet door het bewaren (de kern heeft geen bijwerkingen)", () => {
    const voor = JSON.stringify(naai);
    bewaar(naai, "0.0.1");
    expect(JSON.stringify(naai)).toBe(voor);
  });

  it("mee gaan: het dek met zijn vulling (SI1), het deurtje, de gaten, de eigen ruimte met alles erin, de eigen dikten en het etiketvak van een lade (SI3)", () => {
    // een dekseltje met een vulling en een eigen dikte
    let o = met(leeg, { soort: "dek", dek: { soort: "los" } }, "0.0.0");
    o = met(o, { soort: "vulling", dikte: 4 }, "0.0.0");
    o = met(o, { soort: "dikte", doel: "dek", waarde: 3 }, "0.0.0");
    expect(bewaar(o, "0.0.0").module.cel.dek).toEqual({ soort: "los", vulling: 4, dikte: 3 });
    // het deurtje en het dek van de Doos met luikjes
    const luik = voorbeeld("luikjes");
    expect(bewaar(luik, "0.2.0").module.cel).toEqual({ dek: niveau(luik, "0.2.0").dek, deur: niveau(luik, "0.2.0").deur });
    // de vrije gaten
    const vrij = voorbeeld("vrijeVorm");
    expect(bewaar(vrij, "0.0.0").module.cel.gaten).toEqual(niveau(vrij, "0.0.0").gaten);
    // de eigen ruimte met alles erin (de Ladedoos: de cel 0.0.1 heeft vakken met een lade en een dek)
    const lade = voorbeeld("ladedoos");
    expect(bewaar(lade, "0.0.1").module.cel.ruimte).toEqual(niveau(lade, "0.0.1").ruimte);
    // de lade met haar frontplaat en het etiketvak erop
    const kast = met(voorbeeld("ladekastje"), { soort: "etiketvak" }, "0.0.0");
    const m = bewaar(kast, "0.0.0").module.cel.module;
    expect(m?.soort === "lade" && m.frontplaat).toEqual({});
    expect(m?.soort === "lade" && m.etiketvak).toEqual({});
    // de eigen dikte van een losse bak (het voorbeeld Doos met eigen dikten)
    const mat = bewaar(voorbeeld("materiaal"), "0.0.1");
    expect(mat.module.cel.module?.soort === "bak" && mat.module.cel.module.dikte).toBe(1.5);
    expect(mat.meldingen[0]!.delen).toContain("tegenkasjeren");
  });

  it("mee gaan: het voorwerp van een uitsnede en een kopie van het vouwkarton van de inzet", () => {
    const inzet = voorbeeld("magneetInzet");
    const karton: Papiersoort = { ...vouwkartonVan(inzet), id: "vk-eigen", naam: "Mijn vouwkarton", gewicht: 400, dikte: 0.6 };
    const o = met({ ...inzet, papiersoorten: [...(inzet.papiersoorten ?? []), karton] }, { soort: "inzetMateriaal", materiaal: "Mijn vouwkarton" }, "0.0.0");
    const { module } = bewaar(o, "0.0.0");
    const bron = niveau(o, "0.0.0").module;
    expect(module.cel.module).toEqual(bron);
    expect(bron?.soort === "inzet" && bron.uitsnedes.some((u) => u.voorwerp !== undefined)).toBe(true);
    expect(module.vouwkarton).toEqual([karton]);
    expect(module.vouwkarton![0]).not.toBe(karton);
    // zonder eigen materiaal: geen kopie (de inzet volgt het vouwkarton van het ontwerp)
    expect(bewaar(inzet, "0.0.0").module.vouwkarton).toBeUndefined();
  });

  it("niet mee: het etiketvak op een wand van het vak, het voorwerp van het vak, de maat van het voorwerp en de looprichting", () => {
    let o = met(leeg, { soort: "bak" }, "0.0.0");
    o = met(o, { soort: "etiketvak", kant: "voor" }, "0.0.0");
    o = met(o, { soort: "voorwerp", voorwerp: { id: "v1", naam: "Schaar", vorm: "rechthoek", l: 120, b: 40, h: 10 }, maat: true }, "0.0.0");
    o = { ...o, looprichting: { "karton:A": "x" } };
    expect(niveau(o, "0.0.0").etiketvak).toEqual({ kant: "voor" });
    const { module, meldingen } = bewaar(o, "0.0.0");
    expect(module.cel).not.toHaveProperty("etiketvak");
    expect(JSON.stringify(module)).not.toContain("Schaar");
    expect(meldingen[0]!.delen).toEqual(["etiketvak", "papier", "looprichting", "voorwerp", "voorwerpMaat"]);
  });

  it("elk deel dat niet meegaat heeft een tekst in nl en en; de melding ook", () => {
    expect([...NIET_MEE]).toEqual(["hoogte", "drager", "etiketvak", "papier", "looprichting", "tegenkasjeren", "voorwerp", "voorwerpMaat"]);
    for (const taal of ["nl", "en"] as const) {
      for (const d of NIET_MEE) expect(teksten[taal][`moduleNietMee.${d}`], `${taal} ${d}`).toBeTruthy();
      expect(teksten[taal][meldingSleutels(bakMetLussen.meldingen[0]!).tekst]).toContain("{delen}");
    }
  });

  it("weigeringen: een lege cel (`moduleLeeg`), een lege of te lange naam (`moduleNaam`), een cel die niet bestaat (`cel`); elk met reden en remedie", () => {
    const leegCel = bewaarAlsModule(leeg, "0.0.0", "Niets");
    expect(leegCel).toMatchObject({ reden: "weiger.moduleLeeg.reden", remedie: "weiger.moduleLeeg.remedie" });
    const naamloos = bewaarAlsModule(naai, "0.0.1", "   ");
    expect(naamloos).toMatchObject({ reden: "weiger.moduleNaam.reden", waarden: { max: 80 } });
    expect(bewaarAlsModule(naai, "0.0.1", "x".repeat(81))).toMatchObject({ reden: "weiger.moduleNaam.reden" });
    const geenCel = bewaarAlsModule(naai, "9.9.9", "x");
    expect(geenCel).toMatchObject({ reden: "weiger.cel.reden" });
    for (const w of [leegCel, naamloos, geenCel]) heeftTekst(w as Weigering);
  });

  it("een cel in een andere romp (RP1): de bovenste lade van de rechter romp van de Ladetoren, met haar eigen maat", () => {
    const toren = voorbeeldRomp("ladetoren");
    const { module, meldingen } = bewaar(toren, "rompRechts~0.0.4");
    expect(module.maat).toEqual({ lengte: 99.6, breedte: 79.6, hoogte: 26 });
    expect(module.cel.module).toMatchObject({ soort: "lade", kant: "voor" });
    expect(meldingen[0]!.delen).toEqual(["drager", "papier"]);
  });

  it("het id is nieuw in de bibliotheek: module-1, module-2 …", () => {
    expect(bakMetLussen.module.id).toBe("module-1");
    expect(nieuweModuleId(["module-1", "module-2", "module-4"])).toBe("module-3");
    const x = bewaarAlsModule(naai, "0.0.1", "Nog een", ["module-1"]);
    expect(!isWeigering(x) && x.module.id).toBe("module-2");
  });
});

describe("EG2: een module in een lege cel zetten", () => {
  it("het voorbeeld: 'Bak met lussen' in de enige cel van de Lege basisdoos (199,6 × 129,6 × 69,8): de bak wordt binnen 193 × 123 × 66,5", () => {
    const uit = plaats(leeg, bakMetLussen.module, "0.0.0");
    const cel = cellenVan(uit).find((c) => c.pad === "0.0.0")!;
    expect([cel.netto.lengte, cel.netto.breedte, cel.netto.hoogte].map((x) => Math.round(x * 1e6) / 1e6)).toEqual([199.6, 129.6, 69.8]);
    // EG2: afgeleide maten volgen de nieuwe cel (MR4, MR5)
    expect([cel.bak!.maten.Li, cel.bak!.maten.Wi, cel.bak!.maten.Hi]).toEqual([193, 123, 66.5]);
    expect(cel.bak!.bron.lussen).toBe(true);
    // de cel heeft dezelfde inhoud als de module; de Lege basisdoos zelf is niet veranderd
    expect(vast(niveau(uit, "0.0.0").module)).toBe(vast(bakMetLussen.module.cel.module));
    expect(celLeeg(niveau(leeg, "0.0.0"))).toBe(true);
  });

  it("de uitkomst is hetzelfde als de gereedschappen zelf: de bak in de Lege basisdoos met het gereedschap Bak", () => {
    expect(vast(plaats(leeg, bakMetLussen.module, "0.0.0"))).toBe(vast(met(leeg, { soort: "bak" }, "0.0.0")));
  });

  it("het voorbeeld: een module met een lade voor in een cel die de voorwand niet raakt: geweigerd met de reden van de lade (LC1 a, MR26)", () => {
    const lade = bewaar(voorbeeld("magneetLade"), "0.0.0", "Lade voor").module;
    expect(lade.cel.module).toMatchObject({ soort: "lade", kant: "voor" });
    const o = rooster();
    const w = plaatsModule(o, lade, "1.1.0");
    expect(w).toEqual(pasToe(o, { soort: "lade", kant: "voor" }, "1.1.0"));
    expect(w).toMatchObject({ reden: "weiger.ladeBuitenwand.reden", remedie: "weiger.ladeBuitenwand.remedie" });
    heeftTekst(w as Weigering);
    expect(plaatsWeigering(o, lade, "1.1.0")).toEqual(w);
  });

  it("een lade houdt de kant die zij had: is die wand geen buitenwand, dan weigert de app en wisselt hij de kant niet stil", () => {
    const lade = bewaar(voorbeeld("magneetLade"), "0.0.0", "Lade voor").module;
    const o = rooster();
    // elke cel van het rooster: het gereedschap Lade zonder kant kiest zelf een wand; de module doet dat niet
    const uitkomsten = cellenVan(o).map((c) => ({ pad: c.pad, vrij: pasToe(o, { soort: "lade" }, c.pad), voor: pasToe(o, { soort: "lade", kant: "voor" }, c.pad), module: plaatsModule(o, lade, c.pad) }));
    const andereWand = uitkomsten.filter((u) => !isWeigering(u.vrij) && isWeigering(u.voor));
    expect(andereWand.length).toBeGreaterThan(0);
    for (const u of andereWand) expect(u.module, u.pad).toEqual(u.voor);
    const past = uitkomsten.filter((u) => !isWeigering(u.voor));
    expect(past.length).toBeGreaterThan(0);
    for (const u of past) {
      expect(isWeigering(u.module), u.pad).toBe(false);
      expect(niveau(u.module as Ontwerp, u.pad).module, u.pad).toMatchObject({ soort: "lade", kant: "voor" });
    }
  });

  it("een cel die niet leeg is: geweigerd met `moduleCelVol` ('In deze cel zit al iets', 'Maak de cel eerst leeg'); het ontwerp blijft gelijk", () => {
    const voor = JSON.stringify(naai);
    const w = plaatsModule(naai, bakMetLussen.module, "0.0.1");
    expect(w).toEqual({ reden: "weiger.moduleCelVol.reden", remedie: "weiger.moduleCelVol.remedie" });
    expect(teksten.nl["weiger.moduleCelVol.reden"]).toBe("In deze cel zit al iets.");
    expect(teksten.nl["weiger.moduleCelVol.remedie"]).toBe("Maak de cel eerst leeg.");
    heeftTekst(w as Weigering);
    expect(JSON.stringify(naai)).toBe(voor);
    // ook een cel met alleen een dek, een deurtje of een gat is niet leeg
    expect(plaatsModule(voorbeeld("theedoos"), bakMetLussen.module, "0.0.0")).toMatchObject({ reden: "weiger.moduleCelVol.reden" });
    expect(plaatsModule(voorbeeld("vrijeVorm"), bakMetLussen.module, "0.0.0")).toMatchObject({ reden: "weiger.moduleCelVol.reden" });
    expect(plaatsModule(naai, bakMetLussen.module, "7.7.7")).toMatchObject({ reden: "weiger.cel.reden" });
  });

  it("past iets niet, dan weigert de app de hele module met de reden en de remedie van het gereedschap dat weigerde; niets verandert", () => {
    // de cel 0.0.1 van de Ladedoos heeft een eigen ruimte (vakken in de cel): dat kan niet in een vak met één niveau zonder dek (MU31)
    const vakken = bewaar(voorbeeld("ladedoos"), "0.0.1", "Vakken").module;
    const voor = JSON.stringify(leeg);
    const w = plaatsModule(leeg, vakken, "0.0.0");
    expect(isWeigering(w)).toBe(true);
    expect(w).toEqual(pasToe(leeg, { soort: "indeling", vakindeling: vakken.cel.ruimte!.vakindeling }, "0.0.0"));
    heeftTekst(w as Weigering);
    expect(JSON.stringify(leeg)).toBe(voor);
    // een klep met een venster van 56 × 75 in een cel van het rooster (ongeveer 65 × 42): het venster past niet (VN5)
    const klep = bewaar(voorbeeld("venster"), "0.0.0", "Klep met venster").module;
    const o = rooster();
    const v = plaatsModule(o, klep, "1.1.0");
    expect(isWeigering(v) && /^weiger\.venster/.test(v.reden)).toBe(true);
    heeftTekst(v as Weigering);
    // het kale dek alleen zou wel passen: de weigering van een later gereedschap weigert de hele module
    expect(isWeigering(pasToe(o, { soort: "dek", dek: { soort: "klep" } }, "1.1.0"))).toBe(false);
  });

  it("rondreis: elke cel van elk voorbeeld (ook in een bak, een lade en een andere romp) terug in haar eigen lege cel geeft hetzelfde ontwerp", () => {
    const alle: [string, Ontwerp][] = [
      ...(Object.keys(VOORBEELDEN) as VoorbeeldNaam[]).map((n) => [n, voorbeeld(n)] as [string, Ontwerp]),
      ...(Object.keys(VOORBEELDEN_ROMPEN) as VoorbeeldRompNaam[]).map((n) => [n, voorbeeldRomp(n)] as [string, Ontwerp]),
    ];
    let aantal = 0;
    const soorten = new Set<string>();
    for (const [naam, o] of alle) {
      const heel = vast(o);
      for (const r of alleRompen(o)) {
        const m = r.ontwerp.modulair ?? STANDAARD_MODULAIR;
        for (const c of cellenVan(r.ontwerp)) {
          if (celLeeg(celOp(m, c.pad)!.niveau)) continue;
          const pad = padInRomp(o, r.romp, c.pad);
          const { module } = bewaar(o, pad, `${naam} ${pad}`);
          // de cel leeg: wat bij het vak hoort (de hoogte, de drager) blijft staan
          const leegRomp: Ontwerp = { ...r.ontwerp, modulair: wijzigNiveaus(m, c.pad, (ns, i) => ns.map((n, j) => (j !== i ? n : Object.fromEntries(Object.entries(n).filter(([k]) => !["module", "dek", "deur", "ruimte", "gaten"].includes(k)))))) };
          const zonder = r.eerste && !o.modulair?.rompen ? leegRomp : uitRompOntwerp(o, r.romp, leegRomp);
          expect(vast(zonder), `${naam} ${pad}`).not.toBe(heel);
          const terug = plaatsModule(zonder, module, pad);
          expect(isWeigering(terug) ? terug.reden : vast(terug), `${naam} ${pad}`).toBe(heel);
          aantal++;
          for (const k of Object.keys(module.cel)) soorten.add(k === "module" ? module.cel.module!.soort : k);
        }
      }
    }
    expect(aantal).toBeGreaterThanOrEqual(45);
    // elk soort inhoud komt voor: bak, lade, inzet, plateau, dek, deurtje, eigen ruimte en gaten
    expect([...soorten].sort()).toEqual(["bak", "dek", "deur", "gaten", "inzet", "lade", "plateau", "ruimte"]);
  });

  it("de details worden nagespeeld: venster, magneet, acrylspiegel, klepstop, greep met knop, dikte, speling, vulling, frontplaat en etiketvak van een lade", () => {
    // een klep met een klepstop, een acrylspiegel en een eigen dikte; ernaast een dekseltje met een knop en een vastgezette speling
    let o = met(leeg, { soort: "dek", dek: { soort: "klep", kant: "achter", drager: "rondom" } }, "0.0.0");
    o = met(o, { soort: "klepstop", klepstop: { hoek: 95, linten: 2 } }, "0.0.0");
    o = met(o, { soort: "acrylspiegel", dikte: 2 }, "0.0.0");
    o = met(o, { soort: "dikte", doel: "dek", waarde: 3 }, "0.0.0");
    o = met(o, { soort: "dikte", doel: "dekDrager", waarde: 2.5 }, "0.0.0");
    const klep = bewaar(o, "0.0.0").module;
    expect(klep.cel.dek).toEqual({ soort: "klep", kant: "achter", drager: "rondom", klepstop: { hoek: 95, linten: 2 }, acrylspiegel: { dikte: 2 }, dikte: 3, dragerDikte: 2.5 });
    expect(vast(plaats(leeg, klep, "0.0.0"))).toBe(vast(o));

    let d = met(leeg, { soort: "dek", dek: { soort: "los" } }, "0.0.0");
    d = met(d, { soort: "greep", greep: "knop" }, "0.0.0");
    d = met(d, { soort: "knop", doorsnee: 12, hoogte: 8 }, "0.0.0");
    d = met(d, { soort: "dekSpeling", waarde: 1.5 }, "0.0.0");
    const deksel = bewaar(d, "0.0.0").module;
    expect(vast(plaats(leeg, deksel, "0.0.0"))).toBe(vast(d));
    // een vastgezette maat blijft: de speling 1,5 en de knop 12 × 8
    expect(niveau(plaats(leeg, deksel, "0.0.0"), "0.0.0").dek).toMatchObject({ speling: { waarde: 1.5, status: "vastgezet" }, knop: { doorsnee: { waarde: 12 }, hoogte: { waarde: 8 } } });

    // een gevuld dekseltje (SI1)
    const gevuld = met(met(leeg, { soort: "dek", dek: { soort: "los" } }, "0.0.0"), { soort: "vulling", dikte: 4 }, "0.0.0");
    expect(vast(plaats(leeg, bewaar(gevuld, "0.0.0").module, "0.0.0"))).toBe(vast(gevuld));

    // een lade met een frontplaat, een knop, een ladevanger en een etiketvak (SI3), terug in haar eigen cel van het Ladekastje
    let kast = met(voorbeeld("ladekastje"), { soort: "etiketvak", venster: { b: 30, h: 12 } }, "0.0.0");
    kast = met(kast, { soort: "magneet" }, "0.0.0");
    const lade = bewaar(kast, "0.0.0").module;
    expect(lade.cel.module).toMatchObject({ soort: "lade", greep: "knop", frontplaat: {}, etiketvak: { venster: { b: 30, h: 12 } }, vanger: { paar: "magneet" } });
    const zonder: Ontwerp = { ...kast, modulair: wijzigNiveaus(kast.modulair!, "0.0.0", (ns, i) => ns.map((n, j) => (j !== i ? n : { hoogte: n.hoogte! }))) };
    expect(vast(plaats(zonder, lade, "0.0.0"))).toBe(vast(kast));
  });

  it("een bak met een duimuitsparing onder een dekseltje: de greep van de bak komt vóór het dek (anders werkt het gereedschap Greep op het dekseltje)", () => {
    let o = met(leeg, { soort: "bak" }, "0.0.0");
    o = met(o, { soort: "greep", greep: "duim" }, "0.0.0");
    o = met(o, { soort: "straal", waarde: 12 }, "0.0.0");
    o = met(o, { soort: "dek", dek: { soort: "los" } }, "0.0.0");
    const m = bewaar(o, "0.0.0").module;
    expect(m.cel.module).toMatchObject({ soort: "bak", duim: true, lussen: false, straal: { waarde: 12 } });
    expect(vast(plaats(leeg, m, "0.0.0"))).toBe(vast(o));
  });

  it("een vastgezette maat blijft: een klep met een kleinere speling (MS5) en een venster komt terug in haar eigen cel (de speling vóór het venster)", () => {
    // herstel na de controle: de speling 0,5 maakt de plaat groter; het standaardvenster van die plaat (VN5) past niet in
    // de plaat met de afgeleide speling. Het naspelen zet de speling daarom meteen na het kale dek, vóór het venster
    let o = met(leeg, { soort: "dek", dek: { soort: "klep", kant: "voor" } }, "0.0.0");
    const afgeleid = met(o, { soort: "venster" }, "0.0.0");
    o = met(o, { soort: "dekSpeling", waarde: 0.5 }, "0.0.0");
    o = met(o, { soort: "venster" }, "0.0.0");
    const m = bewaar(o, "0.0.0").module;
    expect(m.cel.dek).toMatchObject({ soort: "klep", speling: { waarde: 0.5 }, venster: { x: 20, y: 20 } });
    // het venster van de grotere plaat is groter dan dat van de plaat met de afgeleide speling: de volgorde telt
    expect(m.cel.dek!.venster!.l).toBeGreaterThan(niveau(afgeleid, "0.0.0").dek!.venster!.l);
    expect(isWeigering(pasToe(afgeleid, { soort: "venster", maat: { x: 20, y: 20, l: m.cel.dek!.venster!.l, b: m.cel.dek!.venster!.b } }, "0.0.0"))).toBe(true);
    expect(vast(plaats(leeg, m, "0.0.0"))).toBe(vast(o));
  });

  it("niets verandert stil: een module die na het naspelen niet precies zo in de cel staat, wordt geweigerd (`moduleAnders`)", () => {
    // een module uit een bestand met een lade met een lusje én een straal: de straal hoort bij de halve maan (V86), het
    // gereedschap Straal zet hem zo niet. (Tot stap D was het voorbeeld hier een deurtje met een dekseltje met een knop;
    // dat is met het doel van Greep en Knop te plaatsen, GP5, V578: de test hieronder.)
    const o = rooster();
    const module: EigenModule = { id: "module-1", naam: "Deur en knop", maat: { lengte: 60, breedte: 40, hoogte: 60 }, cel: { module: { soort: "lade", kant: "voor", straal: { waarde: 12, bron: "gebruiker", status: "vastgezet" } } } };
    const kan = cellenVan(o).map((c) => plaatsModule(o, module, c.pad)).filter((x) => isWeigering(x) && x.reden === "weiger.moduleAnders.reden");
    expect(kan.length).toBeGreaterThan(0);
    expect(kan[0]).toEqual({ reden: "weiger.moduleAnders.reden", remedie: "weiger.moduleAnders.remedie", waarden: { naam: "Deur en knop" } });
    heeftTekst(kan[0] as Weigering);
    // geen enkele cel krijgt de module half
    for (const c of cellenVan(o)) expect(isWeigering(plaatsModule(o, module, c.pad)), c.pad).toBe(true);
  });

  it("GP5, V578 (O-096-8): een deurtje én een dekseltje met een knop, of twee knoppen met een eigen maat in één cel, komen precies zo terug (Greep en Knop met een doel)", () => {
    const knop = (veld: "doorsnee" | "hoogte", waarde: number) => ({ [veld]: { waarde, bron: "gebruiker" as const, status: "vastgezet" as const } });
    const cellen: EigenModule["cel"][] = [
      { deur: { kant: "voor", scharnier: "links" }, dek: { soort: "los", greep: "knop" } },
      { deur: { kant: "voor", scharnier: "links", greep: "knop", knop: knop("doorsnee", 14) }, dek: { soort: "los", greep: "knop", knop: knop("hoogte", 9) } },
    ];
    for (const cel of cellen) {
      const module: EigenModule = { id: "module-1", naam: "Deur en knop", maat: { lengte: 60, breedte: 40, hoogte: 60 }, cel };
      const na = plaats(leeg, module, "0.0.0");
      expect(vast(niveau(na, "0.0.0"))).toBe(vast(cel));
      // en terug: dezelfde module uit de cel
      expect(vast(bewaar(na, "0.0.0").module.cel)).toBe(vast(cel));
    }
  });

  it("de kopie van het vouwkarton komt in het ontwerp als het er nog niet staat; een inzet zonder eigen materiaal houdt haar vouwkarton", () => {
    const inzet = voorbeeld("magneetInzet");
    const karton: Papiersoort = { ...vouwkartonVan(inzet), id: "vk-eigen", naam: "Mijn vouwkarton", gewicht: 400, dikte: 0.6 };
    const bron = met({ ...inzet, papiersoorten: [...(inzet.papiersoorten ?? []), karton] }, { soort: "inzetMateriaal", materiaal: "Mijn vouwkarton" }, "0.0.0");
    const { module } = bewaar(bron, "0.0.0", "Inzet");
    // de doos van het voorbeeld zonder de inzet, en zonder eigen vouwkarton
    const kaal: Ontwerp = { ...inzet, modulair: wijzigNiveaus(inzet.modulair!, "0.0.0", (ns) => ns.map(() => ({}))) };
    expect((kaal.papiersoorten ?? []).some((p) => p.soort === "vouwkarton")).toBe(false);
    const standaard = vouwkartonVan(kaal);
    const uit = plaats(kaal, module, "0.0.0");
    const eigen = (uit.papiersoorten ?? []).filter((p) => p.soort === "vouwkarton");
    expect(eigen.map((p) => p.naam)).toEqual([standaard.naam, "Mijn vouwkarton"]);
    expect(vouwkartonVan(uit, "Mijn vouwkarton")).toMatchObject({ gewicht: 400, dikte: 0.6 });
    // een inzet zonder eigen materiaal: nog steeds de standaard
    expect(vouwkartonVan(uit)).toEqual({ ...standaard, id: eigen[0]!.id });
    expect(new Set((uit.papiersoorten ?? []).map((p) => p.id)).size).toBe((uit.papiersoorten ?? []).length);
    // het ontwerp heeft al een vouwkarton met die naam: dat van het ontwerp blijft, er komt niets bij
    const ander: Papiersoort = { ...karton, id: "vk-ander", gewicht: 300 };
    const al = plaats({ ...kaal, papiersoorten: [...(kaal.papiersoorten ?? []), ander] }, module, "0.0.0");
    expect((al.papiersoorten ?? []).filter((p) => p.soort === "vouwkarton")).toEqual([ander]);
  });

  it("een ontwerp bewaart een kopie in zijn eigen boom, geen verwijzing: geen nieuw veld in het bestand, en het bestand leest terug", () => {
    const uit = plaats(leeg, bakMetLussen.module, "0.0.0");
    expect(Object.keys(uit)).toEqual(Object.keys(leeg));
    expect(Object.keys(uit.modulair!)).toEqual(Object.keys(leeg.modulair!));
    const tekst = schrijfOntwerp(uit);
    expect(tekst).not.toContain("module-1");
    expect(tekst).not.toContain("Bak met lussen");
    const terug = leesOntwerp(tekst);
    expect(terug.ok && !terug.waarschuwingen && vast(terug.ontwerp.modulair)).toBe(vast(uit.modulair));
    // de module verandert niet als de doos daarna verandert (een kopie)
    const voor = JSON.stringify(bakMetLussen.module);
    met(uit, { soort: "lussen", aan: false }, "0.0.0");
    expect(JSON.stringify(bakMetLussen.module)).toBe(voor);
  });

  it("een cel in een andere romp: de lade van de Ladetoren in een lege bak van de rechter romp; een oud ontwerp zonder module blijft bit voor bit gelijk (G22)", () => {
    const toren = voorbeeldRomp("ladetoren");
    const lade = bewaar(toren, "0.0.4", "Bovenste lade").module;
    const r = alleRompen(toren).find((x) => !x.eerste)!;
    const leegRomp: Ontwerp = { ...r.ontwerp, modulair: wijzigNiveaus(r.ontwerp.modulair!, "0.0.4", (ns, i) => ns.map((n, j) => (j !== i ? n : { drager: n.drager! }))) };
    const zonder = uitRompOntwerp(toren, r.romp, leegRomp);
    expect(vast(plaats(zonder, lade, "rompRechts~0.0.4"))).toBe(vast(toren));
    // G22: een oud ontwerp leest zonder melding en met dezelfde inhoud; nog een keer lezen en schrijven geeft dezelfde tekst
    for (const n of ["naaidoos", "sieradendoos", "ladekastje", "vrijeVorm"] as const) {
      const o = voorbeeld(n);
      const gelezen = leesOntwerp(schrijfOntwerp(o));
      expect(gelezen.ok && !gelezen.waarschuwingen && vast(gelezen.ontwerp), n).toBe(vast(o));
      const tekst = gelezen.ok ? schrijfOntwerp(gelezen.ontwerp) : "";
      const weer = leesOntwerp(tekst);
      expect(weer.ok && schrijfOntwerp(weer.ontwerp), n).toBe(tekst);
    }
  });
});

describe("EG3: de bibliotheek modules.json", () => {
  const tweede: EigenModule = { ...bewaar(voorbeeld("magneetLade"), "0.0.0", "Lade voor").module, id: "module-2" };
  const kapot = { id: "module-2", naam: "Kapot", maat: { lengte: 10, breedte: 10 }, cel: { module: { soort: "raket" } } };

  it("het voorbeeld: modules.json met versie 1 en 2 modules, de tweede kapot: 1 module en de melding '1 module is niet gelezen' (`moduleNietGelezen`)", () => {
    const tekst = JSON.stringify({ versie: 1, modules: [bakMetLussen.module, kapot] });
    const b = leesModules(tekst);
    expect(b.staat).toBe("ok");
    expect(b.versie).toBe(1);
    expect(b.modules).toEqual([bakMetLussen.module]);
    expect(b.meldingen).toEqual([{ code: "moduleNietGelezen", waarden: { aantal: 1, reden: "module" } }]);
    const s = meldingSleutels(b.meldingen[0]!);
    expect(teksten.nl[s.tekst]).toBe("1 module is niet gelezen.");
    expect(teksten.en[s.tekst]).toBe("1 module was not read.");
    // AR10: met een reden en een remedie, in nl en en
    for (const taal of ["nl", "en"] as const) for (const k of [s.reden!, s.remedie!]) expect(teksten[taal][k], `${taal} ${k}`).toBeTruthy();
  });

  it("de rest blijft, en de kapotte module gaat zelf niet verloren: zij komt letterlijk terug op haar plaats in het bestand", () => {
    const b = leesModules(JSON.stringify({ versie: 1, modules: [kapot, bakMetLussen.module, "onzin", tweede] }));
    expect(b.modules.map((m) => m.naam)).toEqual(["Bak met lussen", "Lade voor"]);
    expect(b.overgeslagen.map((x) => x.plaats)).toEqual([0, 2]);
    expect(b.meldingen[0]).toEqual({ code: "moduleNietGelezen", waarden: { aantal: 2, reden: "module" } });
    expect(teksten.nl[meldingSleutels(b.meldingen[0]!).tekst]).toBe("{aantal} modules zijn niet gelezen.");
    const terug = JSON.parse(schrijfModules(b.modules, b.overgeslagen)) as { versie: number; modules: unknown[] };
    expect(terug).toEqual({ versie: 1, modules: [kapot, bakMetLussen.module, "onzin", tweede] });
    // nog een keer lezen: dezelfde bibliotheek
    expect(leesModules(schrijfModules(b.modules, b.overgeslagen))).toEqual(b);
  });

  it("het schema heeft een versienummer; schrijven en lezen geven dezelfde modules terug", () => {
    expect(MODULE_VERSIE).toBe(1);
    const tekst = schrijfModules([bakMetLussen.module, tweede]);
    expect(JSON.parse(tekst)).toEqual({ versie: 1, modules: [bakMetLussen.module, tweede] });
    expect(tekst.endsWith("\n")).toBe(true);
    const b = leesModules(tekst);
    expect(b).toEqual({ staat: "ok", versie: 1, modules: [bakMetLussen.module, tweede], overgeslagen: [], meldingen: [] });
    // een gelezen module is te plaatsen zoals de module zelf
    expect(vast(plaats(leeg, b.modules[0]!, "0.0.0"))).toBe(vast(plaats(leeg, bakMetLussen.module, "0.0.0")));
  });

  it("geen bestand of een leeg bestand: een lege bibliotheek zonder melding", () => {
    for (const t of [null, undefined, "", "  \n"]) expect(leesModules(t)).toEqual({ staat: "leeg", versie: 1, modules: [], overgeslagen: [], meldingen: [] });
  });

  it("een nieuwer bestand (versie 2): wat te lezen is, is te gebruiken; de staat is 'nieuwer' en de melding heeft haar eigen reden en remedie", () => {
    const nieuw = { ...tweede, id: "module-9", toekomst: { iets: 1 } };
    const b = leesModules(JSON.stringify({ versie: 2, modules: [bakMetLussen.module, { id: "module-3", naam: "Van later", vorm: "bol" }, nieuw], extra: true }));
    expect(b.staat).toBe("nieuwer");
    expect(b.versie).toBe(2);
    expect(b.modules.map((m) => m.naam)).toEqual(["Bak met lussen", "Lade voor"]);
    expect(b.meldingen[0]).toEqual({ code: "moduleNietGelezen", waarden: { aantal: 1, reden: "nieuwer" } });
    const s = meldingSleutels(b.meldingen[0]!);
    expect(s).toEqual({ tekst: "melding.moduleNietGelezen.een", reden: "melding.moduleNietGelezen.reden.nieuwer", remedie: "melding.moduleNietGelezen.remedie.nieuwer" });
    for (const taal of ["nl", "en"] as const) for (const k of Object.values(s)) expect(teksten[taal][k], `${taal} ${k}`).toBeTruthy();
    // G21: een veld dat de app niet kent, valt weg met de melding van het ontwerp
    expect(b.meldingen.slice(1)).toEqual([
      { code: "onbekend-veld", waarden: { pad: "modules.2.toekomst" } },
      { code: "onbekend-veld", waarden: { pad: "extra" } },
    ]);
    expect(meldingSleutels(b.meldingen[1]!).tekst).toBe("bestand.waarschuwing.onbekend-veld");
    expect(teksten.nl["bestand.waarschuwing.onbekend-veld"]).toContain("{pad}");
  });

  it("een nieuwer bestand waarvan elke module te lezen is: de melding zegt 'alleen te lezen', niet 'niet gelezen'", () => {
    // herstel na de controle: met 0 overgeslagen modules was de tekst "De bibliotheek Eigen modules is niet gelezen",
    // terwijl alle modules gelezen en te gebruiken zijn
    const b = leesModules(JSON.stringify({ versie: 2, modules: [bakMetLussen.module, tweede] }));
    expect(b.staat).toBe("nieuwer");
    expect(b.modules).toHaveLength(2);
    expect(b.meldingen).toEqual([{ code: "moduleNietGelezen", waarden: { aantal: 0, reden: "nieuwer" } }]);
    const s = meldingSleutels(b.meldingen[0]!);
    expect(s).toEqual({ tekst: "melding.moduleNietGelezen.nieuwer", reden: "melding.moduleNietGelezen.reden.nieuwer", remedie: "melding.moduleNietGelezen.remedie.nieuwer" });
    expect(teksten.nl[s.tekst]).toBe("De bibliotheek Eigen modules is alleen te lezen.");
    for (const taal of ["nl", "en"] as const) for (const k of Object.values(s)) expect(teksten[taal][k], `${taal} ${k}`).toBeTruthy();
  });

  it("een beschadigd bestand (geen JSON, geen versie, geen lijst): een lege bibliotheek met de staat en de melding, met reden en remedie", () => {
    const gevallen: [string, string][] = [
      ['{"versie": 1, "modules": [', "geen-json"],
      ['{"modules": []}', "ongeldig"],
      ['{"versie": 1}', "ongeldig"],
      ['{"versie": 0, "modules": []}', "ongeldig"],
      ["[]", "ongeldig"],
      ["null", "ongeldig"],
    ];
    for (const [tekst, staat] of gevallen) {
      const b = leesModules(tekst);
      expect(b.staat, tekst).toBe(staat);
      expect(b.modules, tekst).toEqual([]);
      expect(b.meldingen, tekst).toEqual([{ code: "moduleNietGelezen", waarden: { aantal: 0, reden: staat } }]);
      const s = meldingSleutels(b.meldingen[0]!);
      expect(s.tekst).toBe("melding.moduleNietGelezen.geen");
      for (const taal of ["nl", "en"] as const) for (const k of Object.values(s)) expect(teksten[taal][k], `${taal} ${k}`).toBeTruthy();
    }
  });

  it("niet te lezen: een module met een onbekend deel, zonder inhoud of met een id dat al voorkomt; de eerste met dat id blijft", () => {
    const leegModule = { ...bakMetLussen.module, id: "module-5", cel: {} };
    const dubbel = { ...tweede, id: "module-1" };
    const b = leesModules(JSON.stringify({ versie: 1, modules: [bakMetLussen.module, leegModule, dubbel, { ...tweede, naam: "" }] }));
    expect(b.modules).toEqual([bakMetLussen.module]);
    expect(b.overgeslagen.map((x) => x.reden)).toEqual(["leeg", "dubbel", "ongeldig"]);
  });

  it("één schema voor een cel in het ontwerp en in een module (kern/bestand.ts): wat bij het vak hoort, staat niet in een gelezen module", () => {
    const bestand = readFileSync("src/boxbuilder/kern/bestand.ts", "utf8");
    expect(bestand).toContain("export const celSchema: z.ZodType<Niveau> = z.lazy(");
    // de ruimte van het ontwerp gebruikt het schema met de naam; er is geen tweede schema van een cel
    expect(bestand).toMatch(/\.array\(\s*celSchema,?\s*\)/);
    expect(bestand.match(/dragerSoort: z\.enum\(\["steun", "richel", "vakken"\]\)/g)).toHaveLength(2);
    const kern = readFileSync("src/boxbuilder/kern/modulair/eigen-module.ts", "utf8");
    expect(kern).toContain('import { celSchema, onbekendeVelden, papiersoortSchema } from "../bestand";');
    expect(kern).toContain("cel: celSchema,");
    // een module uit een bestand met de hoogte, de drager en een etiketvak op een wand: gelezen zonder die velden (EG1)
    const metVak = { ...bakMetLussen.module, cel: { ...bakMetLussen.module.cel, hoogte: { waarde: 30, bron: "gebruiker", status: "vastgezet" }, drager: "lang", etiketvak: { kant: "voor" } } };
    const b = leesModules(JSON.stringify({ versie: 1, modules: [metVak] }));
    expect(b.modules).toEqual([bakMetLussen.module]);
    expect(b.meldingen).toEqual([]);
    // dezelfde cel in een ontwerp leest met hetzelfde schema
    const o = plaats(leeg, bakMetLussen.module, "0.0.0");
    const gelezen = leesOntwerp(schrijfOntwerp(o));
    expect(gelezen.ok && vast(niveau(gelezen.ontwerp, "0.0.0").module)).toBe(vast(bakMetLussen.module.cel.module));
  });

  it("export en import als JSON, per module of alles: een import komt erbij als kopie met een nieuw id; een kapotte module wordt overgeslagen met de melding", () => {
    const alles = exporteerModules([bakMetLussen.module, tweede]);
    expect(alles).toBe(schrijfModules([bakMetLussen.module, tweede]));
    const een = exporteerModules([tweede]);
    expect(JSON.parse(een)).toEqual({ versie: 1, modules: [tweede] });
    // per module importeren in een bibliotheek die module-1 al heeft
    const uit = importeerModules([bakMetLussen.module], een);
    expect(uit.modules).toEqual([bakMetLussen.module, tweede]);
    expect(uit.modules[1]).not.toBe(tweede);
    expect(uit.erbij.map((m) => m.id)).toEqual(["module-2"]);
    expect(uit.meldingen).toEqual([]);
    // alles importeren in dezelfde bibliotheek: twee kopieën erbij, de oude blijven
    const dubbel = importeerModules([bakMetLussen.module, tweede], alles);
    expect(dubbel.modules.map((m) => m.id)).toEqual(["module-1", "module-2", "module-3", "module-4"]);
    expect(dubbel.erbij.map((m) => m.naam)).toEqual(["Bak met lussen", "Lade voor"]);
    // een export met een kapotte module
    const half = importeerModules([], JSON.stringify({ versie: 1, modules: [kapot, tweede] }));
    expect(half.modules).toEqual([{ ...tweede, id: "module-1" }]);
    expect(half.meldingen).toEqual([{ code: "moduleNietGelezen", waarden: { aantal: 1, reden: "module" } }]);
    // geen JSON: niets erbij, met de melding
    expect(importeerModules([tweede], "geen json")).toEqual({ modules: [tweede], erbij: [], meldingen: [{ code: "moduleNietGelezen", waarden: { aantal: 0, reden: "geen-json" } }] });
    // een import in een bibliotheek met alleen module-2: het eerste vrije id
    expect(importeerModules([tweede], een).erbij.map((m) => m.id)).toEqual(["module-1"]);
  });

  it("hernoemen: de naam van 1 tot en met 80 tekens; het id blijft", () => {
    expect(hernoemModule([bakMetLussen.module, tweede], tweede.id, "  Brede lade ")).toEqual([bakMetLussen.module, { ...tweede, naam: "Brede lade" }]);
    expect(hernoemModule([tweede], tweede.id, "")).toMatchObject({ reden: "weiger.moduleNaam.reden", remedie: "weiger.moduleNaam.remedie" });
  });

  it("de plaats: Documenten\\Bound\\Boxbuilder\\Modules\\modules.json, binnen de rechten van de app (naast de papierbibliotheek, PB2)", () => {
    expect([...MODULE_MAP, MODULE_BESTAND].join("\\")).toBe("Bound\\Boxbuilder\\Modules\\modules.json");
    const regels = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
    expect(regels).toContain(`\`Documenten\\${[...MODULE_MAP, MODULE_BESTAND].join("\\")}\``);
    const rechten = JSON.parse(readFileSync("src-tauri/capabilities/default.json", "utf8")) as { permissions: (string | { identifier: string; allow: { path: string }[] })[] };
    const scope = rechten.permissions.find((p) => typeof p === "object" && p.identifier === "fs:scope") as { allow: { path: string }[] };
    expect(scope.allow.map((a) => a.path)).toContain("$DOCUMENT/Bound/**");
    for (const p of ["fs:allow-read-text-file", "fs:allow-write-text-file", "fs:allow-mkdir", "fs:allow-exists"]) expect(rechten.permissions).toContain(p);
    const opslag = readFileSync("src/boxbuilder/ui/modulesopslag.ts", "utf8");
    expect(opslag).toContain("join(doc, ...MODULE_MAP)");
  });

  it("de kern heeft geen bijwerkingen: geen DOM, geen bestanden, geen klok, geen toeval in eigen-module.ts", () => {
    const kern = readFileSync("src/boxbuilder/kern/modulair/eigen-module.ts", "utf8");
    for (const x of ["document.", "window.", "localStorage", "@tauri-apps", "fetch(", "Date.now", "new Date", "Math.random", "node:fs", "stab/bibliotheek", "../ui/", "../../ui/"]) expect(kern, x).not.toContain(x);
  });

  it("elke weigering en elke melding van de eigen modules heeft een code met een reden en een remedie, in nl en en", () => {
    for (const code of ["moduleCelVol", "moduleLeeg", "moduleNaam", "moduleAnders", "moduleNieuwer", "moduleOpslag"]) heeftTekst({ reden: `weiger.${code}.reden`, remedie: `weiger.${code}.remedie` });
    for (const taal of ["nl", "en"] as const) {
      expect(teksten[taal]["melding.basisMaat"]).toContain("{maten}");
      expect(teksten[taal]["melding.moduleNietMee"]).toContain("{naam}");
      for (const soort of ["een", "meer", "geen"]) expect(teksten[taal][`melding.moduleNietGelezen.${soort}`]).toBeTruthy();
      for (const reden of ["module", "nieuwer", "geen-json", "ongeldig"]) for (const deel of ["reden", "remedie"]) expect(teksten[taal][`melding.moduleNietGelezen.${deel}.${reden}`], `${taal} ${deel} ${reden}`).toBeTruthy();
    }
  });
});

describe("EG3: de dunne laag die leest en schrijft (in de tests: het geheugen)", () => {
  const MAP = "Documenten/Bound/Boxbuilder/Modules";
  const PAD = `${MAP}/modules.json`;
  const tweede = bewaar(voorbeeld("magneetLade"), "0.0.0", "Lade voor").module;
  const nieuw = () => {
    const fs = new GeheugenBestanden();
    return { fs, opslag: new ModulesOpslag(fs, MAP) };
  };
  const gelukt = (x: Awaited<ReturnType<ModulesOpslag["bewaar"]>>) => {
    if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
    return x;
  };

  it("bewaren, laden, hernoemen en verwijderen: het bestand modules.json in de map, met versie 1", async () => {
    const { fs, opslag } = nieuw();
    expect(opslag.pad).toBe(PAD);
    expect(await opslag.laad()).toMatchObject({ staat: "leeg", modules: [] });
    expect(await fs.bestaat(PAD)).toBe(false);
    const een = gelukt(await opslag.bewaar(bakMetLussen.module));
    expect(een.module?.id).toBe("module-1");
    const twee = gelukt(await opslag.bewaar(tweede));
    // het id is nieuw in het bestand, ook als de module met module-1 uit de kern kwam
    expect(twee.module?.id).toBe("module-2");
    expect(JSON.parse(await fs.lees(PAD))).toEqual({ versie: 1, modules: [bakMetLussen.module, { ...tweede, id: "module-2" }] });
    expect((await opslag.laad()).modules.map((m) => m.naam)).toEqual(["Bak met lussen", "Lade voor"]);
    gelukt(await opslag.hernoem("module-2", "Brede lade"));
    gelukt(await opslag.verwijder("module-1"));
    expect((await opslag.laad()).modules).toEqual([{ ...tweede, id: "module-2", naam: "Brede lade" }]);
    expect(await opslag.hernoem("module-2", " ")).toMatchObject({ reden: "weiger.moduleNaam.reden" });
  });

  it("een kapotte module in het bestand: de andere modules blijven, ook na bewaren, hernoemen en verwijderen; de kapotte regel blijft staan", async () => {
    const { fs, opslag } = nieuw();
    const kapot = { id: "module-7", naam: "Kapot", cel: 12 };
    await fs.schrijf(PAD, JSON.stringify({ versie: 1, modules: [bakMetLussen.module, kapot] }));
    const b = await opslag.laad();
    expect(b.modules).toEqual([bakMetLussen.module]);
    expect(b.meldingen).toEqual([{ code: "moduleNietGelezen", waarden: { aantal: 1, reden: "module" } }]);
    const na = gelukt(await opslag.bewaar(tweede));
    expect(na.module?.id).toBe("module-2");
    expect(JSON.parse(await fs.lees(PAD))).toEqual({ versie: 1, modules: [bakMetLussen.module, kapot, { ...tweede, id: "module-2" }] });
    gelukt(await opslag.verwijder("module-1"));
    // de kapotte regel houdt haar plaats in de lijst (de tweede regel)
    expect(JSON.parse(await fs.lees(PAD))).toEqual({ versie: 1, modules: [{ ...tweede, id: "module-2" }, kapot] });
    // een nieuw id botst niet met het id van de kapotte regel
    await fs.schrijf(PAD, JSON.stringify({ versie: 1, modules: [{ id: "module-1", naam: "Kapot" }] }));
    expect(gelukt(await opslag.bewaar(tweede)).module?.id).toBe("module-2");
  });

  it("een nieuwer bestand wordt niet geschreven (`moduleNieuwer`): er gaat niets verloren; lezen en exporteren kan wel", async () => {
    const { fs, opslag } = nieuw();
    const tekst = JSON.stringify({ versie: 2, modules: [bakMetLussen.module, { id: "module-2", naam: "Van later", vorm: "bol" }], instellingen: { x: 1 } });
    await fs.schrijf(PAD, tekst);
    expect((await opslag.laad()).modules).toEqual([bakMetLussen.module]);
    for (const w of [await opslag.bewaar(tweede), await opslag.verwijder("module-1"), await opslag.hernoem("module-1", "Anders"), await opslag.importeer(exporteerModules([tweede]))]) {
      expect(w).toEqual({ reden: "weiger.moduleNieuwer.reden", remedie: "weiger.moduleNieuwer.remedie" });
    }
    expect(await fs.lees(PAD)).toBe(tekst);
    expect(JSON.parse(await opslag.exporteer())).toEqual({ versie: 1, modules: [bakMetLussen.module] });
  });

  it("een beschadigd bestand blijft bewaard onder modules.onleesbaar.json (daarna -2) vóór de app een nieuw bestand schrijft", async () => {
    const { fs, opslag } = nieuw();
    const stuk = '{"versie": 1, "modules": [{"id": "module-1", "naam": "Half';
    await fs.schrijf(PAD, stuk);
    expect(await opslag.laad()).toMatchObject({ staat: "geen-json", modules: [] });
    // alleen lezen schrijft niets
    expect(await fs.bestaat(`${MAP}/${ONLEESBAAR}`)).toBe(false);
    expect(await fs.lees(PAD)).toBe(stuk);
    gelukt(await opslag.bewaar(tweede));
    expect(await fs.lees(`${MAP}/${ONLEESBAAR}`)).toBe(stuk);
    expect((await opslag.laad()).modules).toEqual([{ ...tweede, id: "module-1" }]);
    // nog een keer beschadigd: de eerste kopie blijft
    await fs.schrijf(PAD, "[]");
    gelukt(await opslag.bewaar(tweede));
    expect(await fs.lees(`${MAP}/${ONLEESBAAR}`)).toBe(stuk);
    expect(await fs.lees(`${MAP}/modules.onleesbaar-2.json`)).toBe("[]");
  });

  it("export en import door de laag: per module of alles; de import komt erbij en meldt wat niet gelezen is", async () => {
    const { opslag } = nieuw();
    gelukt(await opslag.bewaar(bakMetLussen.module));
    gelukt(await opslag.bewaar(tweede));
    expect(JSON.parse(await opslag.exporteer(["module-2"]))).toEqual({ versie: 1, modules: [{ ...tweede, id: "module-2" }] });
    const alles = await opslag.exporteer();
    const ander = nieuw();
    gelukt(await ander.opslag.bewaar(tweede));
    const uit = gelukt(await ander.opslag.importeer(JSON.stringify({ versie: 1, modules: [...(JSON.parse(alles) as { modules: unknown[] }).modules, { naam: "kapot" }] })));
    expect(uit.bibliotheek.modules.map((m) => [m.id, m.naam])).toEqual([["module-1", "Lade voor"], ["module-2", "Bak met lussen"], ["module-3", "Lade voor"]]);
    expect(uit.meldingen).toEqual([{ code: "moduleNietGelezen", waarden: { aantal: 1, reden: "module" } }]);
    // de kapotte module van de import komt niet in de bibliotheek
    expect(JSON.parse(await ander.fs.lees(ander.opslag.pad)).modules).toHaveLength(3);
  });

  it("lezen of schrijven mislukt (geen rechten, schijf vol): een weigering met reden en remedie (`moduleOpslag`), geen uitzondering", async () => {
    const fs = new GeheugenBestanden();
    const dicht = new Proxy(fs, { get: (doel, naam) => (naam === "schrijf" ? () => Promise.reject(new Error("geen rechten")) : Reflect.get(doel, naam)) });
    const opslag = new ModulesOpslag(dicht, MAP);
    const w = await opslag.bewaar(tweede);
    expect(w).toEqual({ reden: "weiger.moduleOpslag.reden", remedie: "weiger.moduleOpslag.remedie" });
    heeftTekst(w as Weigering);
    const stuk = new Proxy(fs, { get: (doel, naam) => (naam === "bestaat" ? () => Promise.reject(new Error("stuk")) : Reflect.get(doel, naam)) });
    expect(await new ModulesOpslag(stuk, MAP).laad()).toMatchObject({ staat: "ongeldig", modules: [] });
  });
});
