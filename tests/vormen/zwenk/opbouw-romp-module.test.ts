// 27.35, besluiten: FA31.
// H27, 27.35 MO6; 27.31 EG1–EG3 (0.9.12, fase G): een romp als eigen module bewaren en weer plaatsen: wat mee gaat, de nieuwe
// namen, de maten op de nieuwe plaats, de weigeringen, en het bestand modules.json met en zonder een romp.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { bewaarAlsModule, importeerModules, leesModules, plaatsModule, schrijfModules, type EigenModule } from "../../../src/boxbuilder/kern/modulair/eigen-module";
import { bewaarReden, bewaarRompAlsModule, rompModuleReden } from "../../../src/boxbuilder/kern/modulair/eigen-romp";
import { isWeigering, pasToe } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { rompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import { STANDAARD_VOUWKARTON } from "../../../src/boxbuilder/kern/vouwkarton";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { opbouwVan, ROMP_LINKS, ROMP_RECHTS, type Opbouw, type Zone } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { haalWeg } from "../../../src/boxbuilder/vormen/zwenk/opbouw-bediening";
import { rompDoelen } from "../../../src/boxbuilder/vormen/zwenk/romp-module";
import { doos1, doos2, doos4, doos4Boven, doos5Boven, doos6, metMaten, proefstukTrap, uitneembaar } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import nl from "../../../src/i18n/nl.json";
import en from "../../../src/i18n/en.json";

const goed = <T>(x: T): Exclude<T, { reden: string }> => {
  if (isWeigering(x as never)) throw new Error(JSON.stringify(x));
  return x as Exclude<T, { reden: string }>;
};
const code = (x: unknown) => (x as { reden?: string }).reden?.split(".")[1];
const bewaar = (o: Ontwerp, romp: string, naam = "Mijn romp") => goed(bewaarRompAlsModule(o, romp, naam)).module;
const plaats = (o: Ontwerp, module: EigenModule, zone: Zone, ouder?: string) => pasToe(o, { soort: "zwenk", rompModule: { module, zone, ...(ouder ? { ouder } : {}) } }, "");
const zonder = (o: Ontwerp, romp: string) => goed(pasToe(o, { soort: "zwenk", opbouw: haalWeg(o, romp) }, ""));
const metKnopen = (o: Ontwerp, f: (ob: Opbouw) => void): Ontwerp => {
  const uit = structuredClone(o);
  f(uit.modulair!.zwenk!.opbouw!);
  return uit;
};
const maatVan = (o: Ontwerp, romp: string) => rompMaten(o).rompen.find((r) => r.naam === romp)!;
/** De invarianten en KB5 over de hele baan. */
function rood(o: Ontwerp): string[] {
  const r = berekenTemplate(vulBekleding(o));
  return [...invarianten(r).map((f) => `${f.code} ${f.fout}`), ...(kb5Van(r) ?? []).map((b) => `KB5 ${b.a} en ${b.b}`)];
}

describe("MO6, EG1: een romp bewaren", () => {
  it("de zwenkbak met een klep van doos 2: haar inhoud, koppeling en armstel, met nieuwe namen; zonder ouder en zonder haar paar", () => {
    const o = doos2();
    const voor = structuredClone(o);
    const { module, meldingen } = goed(bewaarRompAlsModule(o, ROMP_LINKS, "  Bak met klep  "));
    expect(o).toEqual(voor);
    expect(module).toMatchObject({ id: "module-1", naam: "Bak met klep", cel: {} });
    expect(module.romp).toEqual({
      basis: "zwenk",
      opbouw: { knopen: { r1: { plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" } } }, armstellen: { a1: { soort: "ketting" } } },
      rompen: { r1: { ruimte: rompRuimte(o, ROMP_LINKS) } },
    });
    const m = maatVan(o, ROMP_LINKS);
    expect(module.maat).toEqual({ lengte: m.Li, breedte: m.Wi, hoogte: m.Hi });
    expect(meldingen).toEqual([{ code: "moduleNietMee", delen: ["papier"], waarden: { naam: "Bak met klep", aantal: 1 } }]);
  });
  it("vastgezet blijft vastgezet, afgeleid blijft afgeleid: maten, korter, titel, de velden van het armstel en de speling", () => {
    const o = metKnopen(doos4Boven(), (ob) => {
      ob.knopen.r2 = { ...ob.knopen.r2!, titel: "Spelden", korter: 10, maten: { Hi: 35 } };
      ob.armstellen!.a3 = { soort: "ketting", lagen: 3, breedte: 13, splitpen: 4 };
    });
    const m = bewaar(o, ROMP_LINKS).romp!;
    expect(m.opbouw.knopen).toEqual({
      r1: { plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" } },
      r2: { ouder: "r1", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a2" }, titel: "Spelden", korter: 10, maten: { Hi: 35 } },
    });
    expect(m.opbouw.armstellen).toEqual({ a1: { soort: "ketting", breedte: 14 }, a2: { soort: "ketting", lagen: 3, breedte: 13, splitpen: 4 } });
    const los = bewaar(metKnopen(uitneembaar(), (ob) => (ob.knopen.r2!.koppeling = { soort: "los", speling: 2 })), "r2").romp!;
    expect(los).toEqual({ basis: "zwenk", opbouw: { knopen: { r1: { plaats: { op: "links" }, koppeling: { soort: "los", speling: 2 } } } } });
  });
  it("AT1: een bakje van een trap bewaart de hele trap", () => {
    for (const romp of ["r1", "r3"]) {
      const m = bewaar(proefstukTrap(), romp).romp!;
      expect(Object.keys(m.opbouw.knopen)).toEqual(["r1", "r2", "r3"]);
      expect(m.opbouw.armstellen).toEqual({ a1: { soort: "trap" } });
    }
  });
  it("EG1, MD21: het vouwkarton van een inzet in de romp gaat mee, en komt in het andere ontwerp", () => {
    const eigen = { ...STANDAARD_VOUWKARTON, id: "eigen", naam: "Eigen karton" };
    const o: Ontwerp = { ...doos6(), papiersoorten: [STANDAARD_VOUWKARTON, eigen] };
    const met = goed(pasToe(goed(pasToe(o, { soort: "inzet" }, `${ROMP_LINKS}~0.0.0`)), { soort: "inzetMateriaal", materiaal: "Eigen karton" }, `${ROMP_LINKS}~0.0.0`));
    const m = bewaar(met, ROMP_LINKS);
    expect(m.vouwkarton).toEqual([eigen]);
    expect(goed(plaats(zonder(doos6(), ROMP_LINKS), m, "links")).papiersoorten!.map((p) => p.naam)).toContain("Eigen karton");
  });
  it("de doos zelf, de romp onder de doos, een kap en een slechte naam: geweigerd; een gekozen cel gaat vóór de romp", () => {
    const o = doos4();
    expect(code(bewaarReden(o, null, "bak"))).toBe("moduleKies");
    expect(code(bewaarReden(o, null, null))).toBe("moduleKies");
    expect(code(bewaarReden(o, null, opbouwVan(o).onder!))).toBe("opbouwModuleOnder");
    expect(code(bewaarRompAlsModule(o, opbouwVan(o).onder!, "x"))).toBe("opbouwModuleOnder");
    expect(code(bewaarReden(doos1(), null, "r4"))).toBe("opbouwModuleKap");
    expect(bewaarReden(doos1(), null, "r1")).toBeUndefined();
    expect(bewaarReden(o, null, ROMP_LINKS)).toBeUndefined();
    expect(code(bewaarReden(o, `${ROMP_LINKS}~0.0.0`, ROMP_LINKS))).toBe("moduleLeeg");
    expect(code(bewaarRompAlsModule(o, ROMP_LINKS, "  "))).toBe("moduleNaam");
  });
});

describe("MO6, EG2: een romp plaatsen", () => {
  it.each([[ROMP_LINKS, "links"], [ROMP_RECHTS, "rechts"]] as const)("de zwenkbak met een klep van doos 2 op doos 6 in plaats van %s: nieuwe namen, haar inhoud, de afgeleide maten van doos 6; invarianten en KB5 leeg", (romp, zone) => {
    const m = bewaar(doos2(), ROMP_LINKS);
    const doel = zonder(doos6(), romp);
    const na = goed(plaats(doel, m, zone));
    const ob = opbouwVan(na);
    const wie = Object.keys(ob.knopen).find((n) => !(n in opbouwVan(doel).knopen))!;
    expect(wie).toBe("r2");
    expect(ob.knopen[wie]).toEqual({ plaats: { op: zone }, koppeling: { soort: "zwenk", armstel: zone === "links" ? "a1" : "a2" } });
    expect(rompRuimte(na, wie)).toEqual(rompRuimte(doos2(), ROMP_LINKS));
    // de maten volgen doos 6 (150 breed), niet doos 2 (140)
    const { Li, Wi, Hi } = maatVan(doos6(), romp);
    expect(maatVan(na, wie)).toMatchObject({ Li, Wi, Hi });
    expect(rood(na)).toEqual([]);
    expect(leesOntwerp(schrijfOntwerp(na))).toMatchObject({ ok: true, ontwerp: { modulair: na.modulair } });
  });
  it("een vastgezette maat blijft; te groot op de nieuwe plaats: geweigerd", () => {
    const o = metKnopen(doos2(), (ob) => (ob.knopen[ROMP_LINKS]!.maten = { Hi: 50 }));
    expect(maatVan(goed(plaats(zonder(doos6(), ROMP_LINKS), bewaar(o, ROMP_LINKS), "links")), "r2").Hi).toBe(50);
    // de middenbak van doos 2 is 76 lang: op een doos van 200 passen de armen ernaast niet meer
    const smal = metMaten({ Li: 200, Wi: 140, Hi: 60, hb: 40 }, { knopen: { [ROMP_LINKS]: { plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" } } }, armstellen: { a1: { soort: "ketting" } } });
    expect(code(plaats(smal, bewaar(doos2(), "r1"), "midden"))).toMatch(/^(opbouwMaat|zwenkLengte)$/);
  });
  it("een romp met twee lagen: het kind hangt aan de nieuwe naam; invarianten en KB5 leeg", () => {
    const na = goed(plaats(metMaten({ Li: 320, Wi: 150, Hi: 60, hb: 40 }, { knopen: {} }), bewaar(doos4Boven(), ROMP_RECHTS), "rechts"));
    const ob = opbouwVan(na);
    expect(Object.keys(ob.knopen)).toEqual(["r1", "r2"]);
    expect(ob.knopen.r2).toMatchObject({ ouder: "r1", plaats: { op: "heleRand" } });
    expect(rompRuimte(na, "r2")).toEqual(rompRuimte(doos4Boven(), "r3"));
    expect(rood(na)).toEqual([]);
  });
  it("een trap als geheel op een andere doos, met haar inhoud; invarianten en KB5 leeg", () => {
    const met = goed(pasToe(proefstukTrap(), { soort: "indeling", vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] } }, "r1~"));
    const leeg = metMaten({ Li: 260, Wi: 140, Hi: 60, hb: 30 }, { knopen: {} });
    const na = goed(plaats(leeg, bewaar(met, "r2"), "heleRand"));
    expect(Object.keys(opbouwVan(na).knopen)).toEqual(["r1", "r2", "r3"]);
    for (const n of ["r1", "r2", "r3"]) expect(rompRuimte(na, n).vakindeling.rijen[0]!.vakken).toHaveLength(2);
    expect(rood(na)).toEqual([]);
  });
  it("GG2: de namen botsen niet met een romp, een armstel of een achtergebleven inhoud", () => {
    const o = structuredClone(zonder(doos6(), ROMP_LINKS));
    o.modulair!.rompen!.r2 = { ruimte: rompRuimte(o, "r1") };
    const ob = opbouwVan(goed(plaats(o, bewaar(doos2(), ROMP_LINKS), "links")));
    expect(Object.keys(ob.knopen)).toContain("r3");
    expect(Object.keys(ob.armstellen!).sort()).toEqual(["a1", "a2"]);
  });
  it("weigeringen: een bezette plaats, laag 5, te kort, een plaats die niet kan, een kader, een andere vorm", () => {
    const klep = bewaar(doos2(), ROMP_LINKS);
    const twee = bewaar(doos4Boven(), ROMP_LINKS);
    expect(code(plaats(doos6(), klep, "links"))).toBe("opbouwZone");
    expect(code(plaats(zonder(doos6(), ROMP_LINKS), klep, "heleRand"))).toBe("opbouwZone");
    expect(code(plaats(zonder(doos6(), "r1"), klep, "midden"))).toBe("opbouwPlaats");
    expect(code(plaats(doos6(), klep, "links", ROMP_LINKS))).toBe("opbouwPlaats");
    // OB3: op laag 3 past een romp van twee lagen niet
    expect(code(plaats(doos5Boven(), twee, "heleRand", "r4"))).toBe("opbouwLaag");
    // ZN2, AK1: te kort voor de armen
    const kort = metMaten({ Li: 100, Wi: 140, Hi: 60, hb: 40 }, { knopen: {} });
    expect(code(plaats(kort, klep, "links"))).toBe("zwenkLengte");
    // MA8: vijf vakken naast elkaar in een bak van doos 6: met vaste maten past het niet
    const vast = structuredClone(klep);
    vast.romp!.rompen!.r1!.ruimte = { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1, vastMm: 90 }, { aandeel: 1, vastMm: 90 }, { aandeel: 1 }] }] }, inhoud: {} };
    expect(code(plaats(zonder(doos6(), ROMP_LINKS), vast, "links"))).toBe("opbouwModulePast");
    const ander = { ...klep, romp: { ...klep.romp!, basis: "toren" as const } };
    expect(code(plaats(zonder(doos6(), ROMP_LINKS), ander, "links"))).toBe("opbouwModuleBasis");
  });
  it("elders: in een cel geweigerd, in een andere vorm grijs met reden; een module van een cel: geen reden", () => {
    const m = bewaar(doos2(), ROMP_LINKS);
    expect(code(plaatsModule(doos6(), m, "0.0.0"))).toBe("opbouwModuleCel");
    expect(rompModuleReden(doos6(), m)).toBeUndefined();
    expect(code(rompModuleReden({ modulair: { ...doos6().modulair!, basis: "bak" } }, m))).toBe("opbouwModuleBasis");
    expect(rompModuleReden({ modulair: { ...doos6().modulair!, basis: "bak" } }, {})).toBeUndefined();
  });
  it("BD1: de plaatsen: alleen vrije plaatsen die de koppeling aannemen; een plaats waar zij niet past, met de tekst", () => {
    const doel = zonder(doos6(), ROMP_LINKS);
    const zwenk = rompDoelen(doel, bewaar(doos2(), ROMP_LINKS), (w) => (w.ouder === "bak" ? undefined : "nee"));
    expect(zwenk).toEqual([{ ouder: "bak", zone: "links" }, { ouder: ROMP_RECHTS, zone: "heleRand", tekst: "nee" }, { ouder: "r1", zone: "links", tekst: "nee" }, { ouder: "r1", zone: "rechts", tekst: "nee" }]);
    expect(rompDoelen(doel, bewaar(proefstukTrap(), "r1"), () => undefined).map((d) => `${d.ouder} ${d.zone}`)).toEqual(["r1 heleRand"]);
    expect(rompDoelen(metMaten({ Li: 260, Wi: 140, Hi: 60, hb: 30 }, { knopen: {} }), bewaar(proefstukTrap(), "r1"), () => undefined)).toEqual([{ ouder: "bak", zone: "heleRand" }]);
  });
});

describe("MO6, EG3: het bestand modules.json", () => {
  it("een romp-module gaat heen en terug, ook door een import; haar cel is leeg, zodat een oudere versie haar overslaat en bewaart", () => {
    const m = bewaar(doos4Boven(), ROMP_LINKS);
    const b = leesModules(schrijfModules([m]));
    expect(b.meldingen).toEqual([]);
    expect(b.modules).toEqual([m]);
    expect(JSON.parse(schrijfModules([m]))).toMatchObject({ versie: 1, modules: [{ cel: {} }] });
    expect(importeerModules([m], schrijfModules([m])).erbij).toEqual([{ ...m, id: "module-2" }]);
  });
  it("een module van een cel krijgt geen veld erbij; een oud bestand leest en schrijft zoals het was", () => {
    const cel = goed(bewaarAlsModule(doos2(), `${ROMP_LINKS}~0.0.0`, "Klep")).module;
    expect(Object.keys(cel)).toEqual(["id", "naam", "maat", "cel"]);
    const tekst = readFileSync("tests/fixtures/0.9.6/modules-export.json", "utf8");
    const b = leesModules(tekst);
    expect(b.modules.length).toBeGreaterThan(0);
    expect(b.modules.every((m) => !("romp" in m))).toBe(true);
    expect(JSON.parse(schrijfModules(b.modules, b.overgeslagen))).toEqual(JSON.parse(tekst));
  });
  it("een kapotte romp-module (een ouder of een armstel dat er niet is, een kap, KL4: een bak aan een scharnier) wordt overgeslagen en blijft in het bestand", () => {
    const m = bewaar(doos4Boven(), ROMP_LINKS);
    const stuk = (f: (r: NonNullable<EigenModule["romp"]>) => void) => {
      const x = structuredClone(m);
      f(x.romp!);
      return x;
    };
    for (const x of [stuk((r) => (r.opbouw.knopen.r2!.ouder = "r9")), stuk((r) => delete r.opbouw.armstellen), stuk((r) => (r.opbouw.knopen.r2!.soort = "schaal")), stuk((r) => (r.opbouw.knopen.r1!.koppeling = { soort: "scharnier" })), stuk((r) => (r.opbouw.knopen = {}))]) {
      const b = leesModules(schrijfModules([x]));
      expect(b.modules).toEqual([]);
      expect(b.overgeslagen).toHaveLength(1);
      expect(schrijfModules(b.modules, b.overgeslagen)).toBe(schrijfModules([x]));
    }
  });
  it("AR10: elke weigering heeft een reden en een remedie in nl en en", () => {
    for (const c of ["opbouwModuleCel", "opbouwModuleBasis", "opbouwModuleOnder", "opbouwModuleKap", "opbouwModulePast"])
      for (const t of [nl, en] as Record<string, string>[]) for (const d of ["reden", "remedie"]) expect(t[`weiger.${c}.${d}`], `${c}.${d}`).toBeTruthy();
  });
});
