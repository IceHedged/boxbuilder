// H27, 27.31 EG1–EG3 en 27.32 V579 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap D): wat de bediening van de eigen
// modules van de kern en de opslag vraagt: de geest van een module vóór de klik (ook het vaste dek dat een lade op de cel
// eronder zet), de cel onder de muis waar de module komt, waarom "Bewaar als module…" grijs is, de naam waaronder een
// bestand dat niet te lezen is bewaard blijft, en de reden van een bestand dat niet te openen is. De schermen zelf:
// tests/ui/vormen-096-modules.spec.ts.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { bewaarAlsModule, bewaarWeigering, exporteerModules, meldingSleutels, moduleDoel, plaatsModule, type EigenModule } from "../src/boxbuilder/kern/modulair/eigen-module";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { isWeigering, pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { geest, moduleGeest } from "../src/boxbuilder/kern/modulair/plaats";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { ModulesOpslag, ONLEESBAAR } from "../src/boxbuilder/ui/modulesopslag";
import { GeheugenBestanden } from "../src/stab/bibliotheek/bibliotheek";

const teksten: Record<string, Record<string, string>> = { nl, en };
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const module = (o: Ontwerp, pad: string, naam: string): EigenModule => {
  const x = bewaarAlsModule(o, pad, naam);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x.module;
};
const heeftTekst = (w: Weigering) => {
  for (const taal of ["nl", "en"]) for (const k of [w.reden, w.remedie]) expect(teksten[taal]![k], `${taal} ${k}`).toBeTruthy();
};

const LEEG = voorbeeld("leeg");
const TWEE = doe(LEEG, { soort: "niveau" }, "0.0.0");
const MET_LADE = doe(TWEE, { soort: "lade", kant: "voor" }, "0.0.1");
const BAK = module(voorbeeld("naaidoos"), "0.0.1", "Bak met lussen");
const LADE = module(MET_LADE, "0.0.1", "Lade voor");
const NEGEN = doe(LEEG, { soort: "indeling", vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [0, 1, 2].map(() => ({ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 1 }] })) } }, "");

describe("EG2, MU4 (V579): de geest van een eigen module vóór de klik (moduleGeest)", () => {
  it("'Bak met lussen' in de lege cel van de Lege basisdoos: de geest is de bak (binnen 193 × 123 × 66,5); er gaat niets weg; het ontwerp verandert niet", () => {
    const voor = JSON.stringify(LEEG);
    const g = moduleGeest(LEEG, BAK, "0.0.0");
    if (isWeigering(g)) throw new Error(g.reden);
    expect(JSON.stringify(LEEG)).toBe(voor);
    expect(g.weg).toEqual([]);
    expect(g.nieuw.length).toBeGreaterThan(4);
    // de geest is precies het verschil tussen het ontwerp en de uitkomst van plaatsModule (één bron: geestTussen)
    const na = plaatsModule(LEEG, BAK, "0.0.0") as Ontwerp;
    expect(JSON.stringify(g.ontwerp)).toBe(JSON.stringify(na));
    const oud = new Set(berekenTemplate(LEEG).blokken.map((b) => b.id));
    expect(g.nieuw.filter((b) => !oud.has(b.id)).map((b) => b.id).sort()).toEqual(berekenTemplate(na).blokken.filter((b) => !oud.has(b.id)).map((b) => b.id).sort());
    // EG2, MR4, MR5: de bak volgt de nieuwe cel
    const bak = cellenVan(na).find((c) => c.pad === "0.0.0")!.bak!;
    expect([bak.maten.Li, bak.maten.Wi, bak.maten.Hi]).toEqual([193, 123, 66.5]);
  });
  it("een lade-module boven een cel zonder dek: de geest toont ook het vaste dek dat de lade op de cel eronder zet (LC2), gelijk aan de geest van het gereedschap Lade", () => {
    const g = moduleGeest(TWEE, LADE, "0.0.1");
    if (isWeigering(g)) throw new Error(g.reden);
    expect(g.ontwerp.modulair!.ruimte.inhoud["0.0"]![0]!.dek).toEqual({ soort: "vast" });
    const lade = geest(TWEE, { soort: "lade", kant: "voor" }, "0.0.1");
    if (isWeigering(lade)) throw new Error(lade.reden);
    expect(g.nieuw.map((b) => b.id).sort()).toEqual(lade.nieuw.map((b) => b.id).sort());
    expect(g.weg.slice().sort()).toEqual(lade.weg.slice().sort());
    // het dek van de cel eronder staat in de geest: een blok dat het ontwerp zonder lade niet had en dat niet van de lade is
    const oud = new Set(berekenTemplate(TWEE).blokken.map((b) => b.id));
    const dek = (berekenTemplate(g.ontwerp).modulair!.dekken ?? []).find((d) => d.pad === "0.0.0");
    expect(dek, "het vaste dek op niveau 1").toBeDefined();
    expect(g.nieuw.some((b) => !oud.has(b.id) && b.id === dek!.blok)).toBe(true);
  });
  it("weigeren: een volle cel (moduleCelVol), een lade in een cel die de voorwand niet raakt (ladeBuitenwand): de weigering met reden en remedie, geen geest", () => {
    const vol = moduleGeest(MET_LADE, BAK, "0.0.1");
    expect(vol).toEqual({ reden: "weiger.moduleCelVol.reden", remedie: "weiger.moduleCelVol.remedie" });
    heeftTekst(vol as Weigering);
    const w = moduleGeest(NEGEN, LADE, "1.1.0");
    expect(isWeigering(w)).toBe(true);
    heeftTekst(w as Weigering);
    expect((w as Weigering).reden).toBe("weiger.ladeBuitenwand.reden");
  });
});

describe("EG2 (V579): de cel onder de muis waar de module komt (moduleDoel)", () => {
  it("de gekozen cel als die onder de muis ligt; anders de eerste lege cel; anders de eerste (die weigert met moduleCelVol)", () => {
    // MET_LADE: niveau 1 heeft het vaste dek (niet leeg), niveau 2 de lade; onder de muis: het bovenste niveau eerst (MU5)
    expect(moduleDoel(MET_LADE, ["0.0.1", "0.0.0"], null)).toBe("0.0.1");
    expect(moduleDoel(TWEE, ["0.0.1", "0.0.0"], null)).toBe("0.0.1");
    expect(moduleDoel(TWEE, ["0.0.1", "0.0.0"], "0.0.0")).toBe("0.0.0");
    // de gekozen cel ligt niet onder de muis: zij telt niet
    expect(moduleDoel(TWEE, ["0.0.1", "0.0.0"], "0.5.0")).toBe("0.0.1");
    // een losse bak in niveau 2 met een lege cel erin: de lege cel in de bak
    const metBak = doe(TWEE, { soort: "bak" }, "0.0.1");
    expect(moduleDoel(metBak, ["0.0.1/0.0.0", "0.0.1", "0.0.0"], null)).toBe("0.0.1/0.0.0");
    const vol = doe(metBak, { soort: "inzet" }, "0.0.1/0.0.0");
    expect(moduleDoel(vol, ["0.0.1/0.0.0", "0.0.1", "0.0.0"], null)).toBe("0.0.0");
    expect(moduleDoel(LEEG, [], null)).toBeUndefined();
  });
  it("RP1: in een doos met meer rompen het pad met de romp (de rechter romp van de ladetoren)", () => {
    const o = voorbeeldRomp("ladetoren");
    const pad = berekenTemplate(o).modulair!.cellen.map((c) => c.pad).find((p) => p.startsWith("rompRechts~"))!;
    expect(moduleDoel(o, [pad], null)).toBe(pad);
  });
});

describe("EG1 (V579): waarom 'Bewaar als module…' grijs is (bewaarWeigering)", () => {
  it("geen cel gekozen: moduleKies; een lege cel: moduleLeeg; een cel met inhoud: niets; elk met reden en remedie (nl en en)", () => {
    const geen = bewaarWeigering(LEEG, null)!;
    expect(geen).toEqual({ reden: "weiger.moduleKies.reden", remedie: "weiger.moduleKies.remedie" });
    heeftTekst(geen);
    expect(bewaarWeigering(LEEG, "9.9.9")).toEqual(geen);
    const leeg = bewaarWeigering(LEEG, "0.0.0")!;
    expect(leeg.reden).toBe("weiger.moduleLeeg.reden");
    heeftTekst(leeg);
    expect(bewaarWeigering(MET_LADE, "0.0.1")).toBeUndefined();
    // dezelfde uitkomst als het bewaren zelf
    expect((bewaarAlsModule(LEEG, "0.0.0", "x") as Weigering).reden).toBe(leeg.reden);
  });
});

describe("EG3 (V563, V579): wat er met een bestand gebeurt dat niet te lezen is", () => {
  const MAP = "Documenten/Bound/Boxbuilder/Modules";
  it("beschadigd (geen JSON): de eerste wijziging bewaart het oude bestand en zegt onder welke naam (onleesbaar); de tweede keer -2", async () => {
    const fs = new GeheugenBestanden();
    const opslag = new ModulesOpslag(fs, MAP);
    await fs.maakMap(MAP);
    await fs.schrijf(opslag.pad, "{ kapot");
    const b = await opslag.laad();
    expect(b.staat).toBe("geen-json");
    // de melding vooraf zegt wat er met het bestand gebeurt
    const s = meldingSleutels(b.meldingen[0]!);
    expect(nl[s.remedie as keyof typeof nl]).toContain(ONLEESBAAR);
    const uit = await opslag.bewaar(BAK);
    if ("reden" in uit) throw new Error(uit.reden);
    expect(uit.onleesbaar).toBe(ONLEESBAAR);
    expect(await fs.lees(`${MAP}/${ONLEESBAAR}`)).toBe("{ kapot");
    expect(uit.bibliotheek).toMatchObject({ staat: "ok" });
    // een gewone wijziging daarna: geen naam
    const nog = await opslag.bewaar(LADE);
    expect("reden" in nog ? "" : nog.onleesbaar).toBeUndefined();
    await fs.schrijf(opslag.pad, "[]");
    const twee = await opslag.bewaar(BAK);
    expect("reden" in twee ? "" : twee.onleesbaar).toBe("modules.onleesbaar-2.json");
  });
  it("nieuwer: gelezen en te gebruiken, niet geschreven (moduleNieuwer); het bestand blijft letterlijk gelijk", async () => {
    const fs = new GeheugenBestanden();
    const opslag = new ModulesOpslag(fs, MAP);
    await fs.maakMap(MAP);
    const tekst = JSON.stringify({ versie: 2, modules: [BAK], later: true });
    await fs.schrijf(opslag.pad, tekst);
    const b = await opslag.laad();
    expect([b.staat, b.modules.map((m) => m.naam)]).toEqual(["nieuwer", ["Bak met lussen"]]);
    for (const w of [await opslag.bewaar(LADE), await opslag.hernoem(BAK.id, "x"), await opslag.verwijder(BAK.id), await opslag.importeer(tekst)]) {
      expect(w).toEqual({ reden: "weiger.moduleNieuwer.reden", remedie: "weiger.moduleNieuwer.remedie" });
    }
    expect(await fs.lees(opslag.pad)).toBe(tekst);
    // exporteren kan wel (V563)
    expect(JSON.parse(await opslag.exporteer()).modules).toHaveLength(1);
  });
  it("niet te openen (geen rechten): de melding met de reden en de remedie van de opslag (niet 'geen versienummer'); er wordt niets geschreven", async () => {
    const fs = new GeheugenBestanden();
    const stuk = new Proxy(fs, { get: (doel, naam) => (naam === "bestaat" ? () => Promise.reject(new Error("stuk")) : Reflect.get(doel, naam)) });
    const opslag = new ModulesOpslag(stuk, MAP);
    const b = await opslag.laad();
    expect(b.meldingen).toEqual([{ code: "moduleNietGelezen", waarden: { aantal: 0, reden: "opslag" } }]);
    const s = meldingSleutels(b.meldingen[0]!);
    expect(s).toEqual({ tekst: "melding.moduleNietGelezen.geen", reden: "melding.moduleNietGelezen.reden.opslag", remedie: "melding.moduleNietGelezen.remedie.opslag" });
    for (const taal of ["nl", "en"]) for (const k of Object.values(s)) expect(teksten[taal]![k], `${taal} ${k}`).toBeTruthy();
    expect(await opslag.bewaar(BAK)).toEqual({ reden: "weiger.moduleOpslag.reden", remedie: "weiger.moduleOpslag.remedie" });
  });
  it("elke tekst van de bediening staat in nl en en (W4): het venster, de knoppen, de import, de weigeringen", () => {
    const sleutels = Object.keys(nl).filter((k) => k.startsWith("box.module.") || k === "box.venster.modules" || /^weiger\.module(Kies|Export|Import)\./.test(k));
    expect(sleutels.length).toBe(41);
    for (const k of sleutels) expect(teksten.en![k], k).toBeTruthy();
    expect(nl["box.module.bewaar"]).toBe("Bewaar als module…");
    expect(nl["box.venster.modules"]).toBe("Eigen modules");
  });
});

describe("de export van tests/fixtures/0.9.6 (voor tests/ui/vormen-096-modules.spec.ts) is wat de kern nu exporteert", () => {
  it("modules-export.json: 'Bak met lussen' (Naaidoos, cel 0.0.1) en 'Lade voor' (Lege basisdoos met 2 niveaus, de lade op niveau 2)", () => {
    const pad = "tests/fixtures/0.9.6/modules-export.json";
    const tekst = exporteerModules([{ ...BAK, id: "module-1" }, { ...LADE, id: "module-2" }]);
    // MAAK_FIXTURES=1 schrijft het bestand opnieuw (zoals de ontwerpen van tests/helpers/ontwerpen-096-3d.ts)
    if (process.env.MAAK_FIXTURES) writeFileSync(pad, tekst);
    expect(existsSync(pad), pad).toBe(true);
    expect(readFileSync(pad, "utf8")).toBe(tekst);
  });
  it("modules-rooster.boxbuilder: de Lege basisdoos met 3 × 3 vakken (het middelste vak raakt geen buitenwand: een lade-module wordt er geweigerd)", () => {
    const pad = "tests/fixtures/0.9.6/modules-rooster.boxbuilder";
    const tekst = schrijfOntwerp(NEGEN);
    if (process.env.MAAK_FIXTURES) writeFileSync(pad, tekst);
    expect(existsSync(pad), pad).toBe(true);
    expect(readFileSync(pad, "utf8")).toBe(tekst);
    expect(leesOntwerp(tekst).ok).toBe(true);
  });
});
