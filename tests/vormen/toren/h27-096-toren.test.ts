// H27, 27.31 TO1–TO3 (V516, V522–V524; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de basis toren met de echte
// kern: de maten van een torenbak (TO1), de gelijkheid met de Bakkentoren (TO3) en de weigeringen van TO2.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { BASIS } from "../../../src/boxbuilder/kern/modulair/basis";
import { legeRuimte } from "../../../src/boxbuilder/kern/modulair/boom";
import { doosMaten } from "../../../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { dichteWandenVan, rompNamen, rompOntwerp, torenBak } from "../../../src/boxbuilder/kern/modulair/rompen";
import { torenFouten, voetjesFout, vrijeHoogte } from "../../../src/boxbuilder/vormen/toren/regels";
import { voorbeeldRomp, VOORBEELDEN_ROMPEN } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { VOORBEELDEN } from "../../../src/boxbuilder/kern/modulair/voorbeeld-bomen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan, templateInfo } from "../../../src/boxbuilder/kern/templates";
import nl from "../../../src/i18n/nl.json";
import en from "../../../src/i18n/en.json";

const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const met = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const weigering = (o: Ontwerp, g: Gereedschap, pad: string): Weigering => {
  const x = pasToe(o, g, pad);
  if (!isWeigering(x)) throw new Error("geen weigering");
  return x;
};
const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

/** Een Bakkentoren als toren: dezelfde invoer, de template modulair met de basis toren. */
const alsToren = (o: Ontwerp): Ontwerp => ({ ...o, template: "modulair", modulair: { basis: "toren", ruimte: legeRuimte() } });
const bta = nieuwOntwerpVan("bakkentoren", "nl", "d1");
const bte = nieuwOntwerpVan("bakkentoren", "nl", "d5");
// BT-f: Ab = 155, Db = 95, n = 3, dak
const btf: Ontwerp = { ...bta, parameters: { ...bta.parameters, Ab: par(155), Db: par(95), n: par(3) } };
const TA = alsToren(bta);
const TE = alsToren(bte);

describe("TO1: de basis toren en de maten van een torenbak", () => {
  it("de tabel: de template Bakkentoren, elke bak een romp, de invoer van H17.2, het segment laag1", () => {
    expect(BASIS.toren).toMatchObject({ template: "bakkentoren", rompen: "lagen", invoer: "toren", segment: "laag1", kast: false, klepstop: null, rug: null, voorklep: false, voetjes: false });
  });

  it("BT-a: Li × Wi × Hi = 112,5 × 112,5 × 28; netto 112,1 × 112,1, Hr = 27,8", () => {
    expect(torenBak(TA)).toEqual({ Li: 112.5, Wi: 112.5, Hi: 28 });
    const d = doosMaten(TA);
    expect(d.netto.lengte).toBeCloseTo(112.1, 9);
    expect(d.netto.breedte).toBeCloseTo(112.1, 9);
    expect(d.Hr).toBeCloseTo(27.8, 9);
  });

  it("BT-e: netto 119,1 × 119,1, Hr = 59,8", () => {
    expect(torenBak(TE)).toEqual({ Li: 119.5, Wi: 119.5, Hi: 60 });
    const d = doosMaten(TE);
    expect(d.netto.lengte).toBeCloseTo(119.1, 9);
    expect(d.Hr).toBeCloseTo(59.8, 9);
  });

  it("BT-a: één niveau (een tweede is geweigerd, met de remedie van de toren); BT-e: twee niveaus kunnen", () => {
    const w = weigering(TA, { soort: "niveau" }, "0.0.0");
    expect(w.remedie).toBe("weiger.torenKaderHoogte.remedie");
    expect(nl["weiger.torenKaderHoogte.remedie"]).toBe("Kies minder lagen of maak de toren hoger.");
    expect(nl["weiger.torenKaderBreedte.remedie"]).toBe("Kies minder vakken of maak de toren breder.");
    const twee = met(TE, { soort: "niveau" }, "0.0.0");
    expect(doosMaten(twee).vakken[0]!.niveaus).toHaveLength(2);
    // het aantal lagen is geen niveau: elke bak begint met één niveau
    expect(doosMaten(rompOntwerp(twee, "laag2")).vakken[0]!.niveaus).toHaveLength(1);
  });

  it("de rompen: BT-a laag1 … laag5, BT-e laag1 en laag2; een toren zonder invoer krijgt de standaard (5 lagen)", () => {
    expect(rompNamen(TA)).toEqual(["laag1", "laag2", "laag3", "laag4", "laag5"]);
    expect(rompNamen(TE)).toEqual(["laag1", "laag2"]);
    const kaal: Ontwerp = { ...TA, parameters: {} };
    expect(rompNamen(kaal)).toHaveLength(5);
    expect(() => berekenTemplate(kaal)).not.toThrow();
  });

  it("het bestand leest en schrijft een toren (met de invoer van H17.2, zonder Li, Wi en Hi)", () => {
    const o = voorbeeldRomp("toren");
    expect(o.parameters.Li).toBeUndefined();
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok).toBe(true);
    if (terug.ok) expect(terug.ontwerp.modulair).toEqual(o.modulair);
  });

  it("SI2: voetjes onder een toren: voetjesBasis (met reden en remedie); onder een bak niet", () => {
    expect(voetjesFout(TA)).toBe("voetjesBasis");
    expect(voetjesFout(nieuwOntwerpVan("modulair", "nl", "leeg"))).toBeUndefined();
    expect(nl["weiger.voetjesBasis.reden"]).toBe("De helften of rompen van deze doos draaien over de tafel.");
    expect(nl["weiger.voetjesBasis.remedie"]).toBe("Kies voetjes bij een andere basis.");
  });
});

describe("TO3: een toren zonder modules is de Bakkentoren met dezelfde invoer", () => {
  for (const [naam, o] of [["BT-a", bta], ["BT-e", bte], ["BT-f", btf]] as const) {
    it(`${naam}: karton, bekleding, blokken, buitenmaat, afgeleid, scharnieren, sluiting, lagen, segmenten en de stappen`, () => {
      const oud = berekenTemplate(o);
      const nieuw = berekenTemplate(alsToren(o));
      expect(nieuw.template).toBe("modulair");
      for (const k of ["karton", "bekleding", "blokken", "buitenmaat", "afgeleid", "scharnieren", "sluiting", "lagen", "segmenten", "lades", "botsing"] as const) {
        // V892 (O-097-45): met een los deksel (BT-e) hebben het deksel en helft B een fase; verder is alles gelijk
        const kaal = (x: unknown) => (naam === "BT-e" && Array.isArray(x) && (k === "scharnieren" || k === "lades") ? x.map(({ fase: _f, ...rest }) => rest) : x);
        expect(kaal(nieuw[k]), k).toEqual(oud[k]);
      }
      if (naam === "BT-e") expect([nieuw.lades!.map((l) => l.fase), nieuw.scharnieren!.map((s) => s.fase)]).toEqual([[1], [2]]);
      expect(nieuw.meldingen).toEqual(oud.meldingen);
      // de volgorde van de stappen: het bouwplan van de Bakkentoren
      const plan = templateInfo("modulair").bouwplan(nieuw, nieuw.bekleding);
      const planOud = templateInfo("bakkentoren").bouwplan(oud, oud.bekleding);
      expect(plan.delen.map((d) => d.id)).toEqual(planOud.delen.map((d) => d.id));
      expect(JSON.stringify(plan)).toBe(JSON.stringify(planOud));
    });
  }

  it("BT-a als toren: WL 122 × 160 (2×), WK 118 × 160 (2×), DD (4×), A 112,5 × 112,5 (5×), B 116,5 × 30 (10×), C 112,5 × 30 (10×); buitenmaat 122 × 122 × 160", () => {
    const r = berekenTemplate(voorbeeldRomp("toren"));
    const k = (code: string) => r.karton.find((x) => x.code === code)!;
    expect([k("WL").lengte, k("WL").breedte, k("WL").aantal]).toEqual([122, 160, 2]);
    expect([k("WK").lengte, k("WK").breedte, k("WK").aantal]).toEqual([118, 160, 2]);
    expect(k("DD").aantal).toBe(4);
    expect([k("A").lengte, k("A").breedte, k("A").aantal]).toEqual([112.5, 112.5, 5]);
    expect([k("B").lengte, k("B").breedte, k("B").aantal]).toEqual([116.5, 30, 10]);
    expect([k("C").lengte, k("C").breedte, k("C").aantal]).toEqual([112.5, 30, 10]);
    expect(r.buitenmaat).toEqual({ lengte: 122, breedte: 122, hoogte: 160 });
    // het voorbeeld is de kaart BT-a
    expect(r.karton).toEqual(berekenTemplate(bta).karton);
  });

  it("de cellen van elke bak staan in het plan, met het pad van de romp, binnen de bodem van hun bak", () => {
    const r = berekenTemplate(TA);
    expect(r.modulair!.cellen.map((c) => c.pad)).toEqual(["0.0.0", "laag2~0.0.0", "laag3~0.0.0", "laag4~0.0.0", "laag5~0.0.0"]);
    r.modulair!.cellen.forEach((c, i) => {
      const A = r.blokken.find((b) => b.id === `L${i + 1}A`)!;
      expect(c.min[0]).toBeGreaterThanOrEqual(A.min[0]);
      expect(c.max[0]).toBeLessThanOrEqual(A.max[0]);
      expect(c.min[2]).toBeGreaterThanOrEqual(A.min[2]);
      expect(c.max[2]).toBeLessThanOrEqual(A.max[2]);
      expect(c.min[1]).toBeGreaterThanOrEqual(A.max[1]);
    });
    // M9: met de scharnierhoek voor spiegelt de toren, met de cellen mee
    const voor = berekenTemplate({ ...TA, parameters: { ...TA.parameters, scharnierhoek: par(1) } });
    voor.modulair!.cellen.forEach((c, i) => {
      const A = voor.blokken.find((b) => b.id === `L${i + 1}A`)!;
      expect(c.min[2]).toBeGreaterThanOrEqual(A.min[2]);
      expect(c.max[2]).toBeLessThanOrEqual(A.max[2]);
    });
  });

  it("de vakindeling van een romp bouwt de toren als de schotten van die bak (K6), alleen in die bak", () => {
    const o = met(TE, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, "laag2~");
    expect(o.modulair!.rompen!.laag2!.ruimte.vakindeling).not.toEqual(legeRuimte().vakindeling);
    expect(o.modulair!.ruimte).toEqual(legeRuimte());
    const r = berekenTemplate(o);
    expect(r.segmenten.laag2!.vakindeling).toEqual(o.modulair!.rompen!.laag2!.ruimte.vakindeling);
    expect(r.blokken.filter((b) => b.groep === "schot").every((b) => b.segment === "laag2")).toBe(true);
    expect(r.blokken.some((b) => b.groep === "schot")).toBe(true);
  });

  it("de handleiding en de invarianten lopen op een toren (geen crash): dezelfde stappen en dezelfde invarianten als de Bakkentoren", () => {
    for (const [oud, nieuw] of [[bta, TA], [bte, TE]] as const) {
      const ro = berekenTemplate(oud);
      const rn = berekenTemplate(nieuw);
      const stappen = handleidingStappen(nieuw, rn);
      expect(stappen.length).toBeGreaterThan(0);
      expect(stappen.map((s) => s.id)).toEqual(handleidingStappen(oud, ro).map((s) => s.id));
      expect(invarianten(rn)).toEqual(invarianten(ro));
    }
    // met inhoud in een bak (V565: nu gebouwd, de melding toren-inhoud is vervallen): ook geen crash
    const o = met(TE, { soort: "bak" }, "laag2~0.0.0");
    const r = berekenTemplate(o);
    expect(r.meldingen).toEqual([]);
    expect(r.karton.map((k) => k.code)).toEqual(expect.arrayContaining(["MA1T2", "MB1T2", "MC1T2"]));
    expect(handleidingStappen(o, r).length).toBeGreaterThan(0);
    expect(invarianten(r)).toEqual(invarianten(berekenTemplate(bte)));
  });

  it("G22: de voorbeelden met meer rompen staan in een eigen lijst; VOORBEELDEN (kaarten en matrix) is niet veranderd", () => {
    // LO1 (stap C): het voorbeeld Ladetoren staat erbij (de test ervan: tests/h27-096-ladetoren.test.ts)
    expect(Object.keys(VOORBEELDEN_ROMPEN)).toEqual(["toren", "torenDeksel", "ladetoren", "zwenk"]);
    expect(Object.keys(VOORBEELDEN)).toHaveLength(21);
    expect(Object.values(VOORBEELDEN).some((v) => BASIS[v.modulair.basis].rompen !== "een")).toBe(false);
    for (const naam of ["toren", "torenDeksel"] as const) expect(() => berekenTemplate(voorbeeldRomp(naam, "en"))).not.toThrow();
  });
});

describe("TO2: modules in de toren", () => {
  const CODES = ["torenKlepDak", "torenKlepLaag", "torenLadeWand", "torenLadeLaag", "torenLadeGreep", "torenVrijeHoogte", "basisRompen", "voetjesBasis", "rompOnbekend"];

  it("elke weigering heeft een reden en een remedie, in het Nederlands en het Engels", () => {
    for (const c of CODES) for (const taal of [nl, en] as Record<string, string>[]) {
      expect(taal[`weiger.${c}.reden`], c).toBeTruthy();
      expect(taal[`weiger.${c}.remedie`], c).toBeTruthy();
    }
    expect(nl["weiger.torenKlepDak.reden"]).toBe("Het dak ligt te dicht boven de bak.");
    expect(nl["weiger.torenKlepLaag.remedie"]).toBe("Zet de klep op de bovenste bak.");
    expect(nl["weiger.torenLadeWand.remedie"]).toBe("Zet de lade aan de open kant.");
    expect(nl["weiger.torenLadeLaag.remedie"]).toBe("Zet de lade in bak 1 en bak 1 in helft A.");
    expect(nl["weiger.torenLadeGreep.remedie"]).toBe("Kies een lusje of een halve maan.");
    expect(nl["weiger.torenVrijeHoogte.remedie.deksel"]).toBe("Zet dit in de bovenste bak.");
    expect(nl["weiger.torenVrijeHoogte.remedie.dak"]).toBe("Kies een deksel in plaats van een dak.");
  });

  it("(a) een klep: bij een dak geweigerd (torenKlepDak); bij een deksel alleen op de bovenste bak (torenKlepLaag)", () => {
    expect(weigering(TA, { soort: "dek", dek: { soort: "klep" } }, "laag5~0.0.0").reden).toBe("weiger.torenKlepDak.reden");
    expect(weigering(TE, { soort: "dek", dek: { soort: "klep" } }, "0.0.0").reden).toBe("weiger.torenKlepLaag.reden");
    const o = met(TE, { soort: "dek", dek: { soort: "klep" } }, "laag2~0.0.0");
    expect(o.modulair!.rompen!.laag2!.ruimte.inhoud["0.0"]![0]!.dek?.soort).toBe("klep");
    expect(torenFouten(o)).toEqual([]);
    // een dekseltje volgt dezelfde regel
    expect(weigering(TE, { soort: "dek", dek: { soort: "los" } }, "0.0.0").reden).toBe("weiger.torenKlepLaag.reden");
  });

  it("(b) een lade: alleen in bak 1 in helft A, voor, zonder knop en zonder frontplaat", () => {
    const dicht = met(TE, { soort: "dek", dek: { soort: "vast" } }, "0.0.0");
    const o = met(dicht, { soort: "lade", kant: "voor" }, "0.0.0");
    expect(o.modulair!.ruimte.inhoud["0.0"]![0]!.module?.soort).toBe("lade");
    for (const kant of ["achter", "links", "rechts"] as const) expect(weigering(dicht, { soort: "lade", kant }, "0.0.0").reden, kant).toBe("weiger.torenLadeWand.reden");
    // een andere bak dan de onderste
    const dicht2 = met(TE, { soort: "dek", dek: { soort: "vast" } }, "laag2~0.0.0");
    expect(weigering(dicht2, { soort: "lade", kant: "voor" }, "laag2~0.0.0").reden).toBe("weiger.torenLadeLaag.reden");
    // de onderste bak in helft B
    const inB: Ontwerp = { ...dicht, parameters: { ...dicht.parameters, helft1: par(1) } };
    expect(weigering(inB, { soort: "lade", kant: "voor" }, "0.0.0").reden).toBe("weiger.torenLadeLaag.reden");
    // een knop of een frontplaat
    expect(weigering(o, { soort: "greep", greep: "knop" } as Gereedschap, "0.0.0").reden).toBe("weiger.torenLadeGreep.reden");
  });

  it("(b) de dichte wanden: helft A achter en rechts; helft B de wanden ertegenover", () => {
    expect(dichteWandenVan(TA, "laag1")).toEqual(["achter", "rechts"]);
    expect(dichteWandenVan(TA, "laag2")).toEqual(["voor", "links"]);
  });

  it("(c) de vrije hoogte: BT-a 30 + 2 = 32 boven bak 2; een losse bak in bak 2 moet 38,5 omhoog: geweigerd", () => {
    expect(vrijeHoogte(TA, 2)).toBeCloseTo(32, 9);
    expect(vrijeHoogte(TE, 2)).toBe(Infinity);
    const w = weigering(TA, { soort: "bak" }, "laag2~0.0.0");
    expect(w.reden).toBe("weiger.torenVrijeHoogte.reden");
    expect(w.remedie).toBe("weiger.torenVrijeHoogte.remedie.dak");
    expect(w.waarden).toMatchObject({ nodig: 38.5, vrij: 32 });
    // bij een deksel in de bovenste bak: onbeperkt
    expect(() => met(TE, { soort: "bak" }, "laag2~0.0.0")).not.toThrow();
    // bij een deksel in de onderste bak (boven bak 1 ligt de wand van de toren niet, maar bak 2 staat in de andere helft): vrij tot het deksel
    expect(vrijeHoogte(TE, 1)).toBe(Infinity);
  });

  it("een bestand met iets wat niet mag: het bouwen meldt het (geen crash), met de code van de weigering", () => {
    const o: Ontwerp = { ...TA, modulair: { basis: "toren", ruimte: legeRuimte(), rompen: { laag5: { ruimte: { ...legeRuimte(), inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } } } } };
    expect(torenFouten(o).map((f) => `${f.code}|${f.pad}`)).toEqual(["torenKlepDak|laag5~0.0.0"]);
    const r = berekenTemplate(o);
    // V565: de melding toren-inhoud is vervallen: de klep wordt gebouwd en gemeld (KB5 meldt de botsing met het dak)
    expect(r.meldingen.map((m) => m.code)).toEqual(["toren-torenKlepDak"]);
    expect(r.blokken.some((x) => x.id === "laag5~KL1a")).toBe(true);
    for (const m of r.meldingen) expect((nl as Record<string, string>)[`melding.${m.code}`], m.code).toBeTruthy();
  });
});
