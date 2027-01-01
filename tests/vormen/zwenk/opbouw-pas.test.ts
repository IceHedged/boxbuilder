// 27.35 KL2, OB5, PA1, ZO2, ZO5, ZO9, AK1, AK7, KL3, KL5 (0.9.12): wat de rekenkern van een vastgezette maat, een armstel en
// een plaats weigert (ET5), ook als het ontwerp uit een bestand komt: met de grens, en zonder een half gebouwde romp.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { ZWENK_SPLITPEN, type Ruimte } from "../../../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { zwenkKleinsteLengte, zwenkMaten } from "../../../src/boxbuilder/vormen/zwenk/armstel";
import { baan, kleinsteDoos, pas } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { moduleFouten } from "../../../src/boxbuilder/vormen/zwenk/modules";
import { BOREN, metOpbouw, opbouwVan, STANDAARD_OPBOUW, type Armstel, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos6Kaal, metMaten, uitneembaar } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { ARMSTEL, rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";
import { code, dek, deur, lade } from "../../helpers/zwenk-inhoud";

const D6 = doos6Kaal();
const met = (wijzig: (ob: Opbouw) => void, o: Ontwerp = D6): Ontwerp => {
  const ob = structuredClone(opbouwVan(o)) as Opbouw;
  wijzig(ob);
  return metOpbouw(o, ob);
};
const meldingen = (o: Ontwerp) => berekenTemplate(o).meldingen.filter((m) => !m.code.includes("Kantelt")).map((m) => [m.code, m.rompen]);

describe("OB5, PA1, ZO5: een vastgezette breedte Wi", () => {
  it("aan een armstel is Wi gelijk aan die van de ouder: smaller en breder geweigerd met die breedte (`opbouwMaatWi`)", () => {
    for (const Wi of [100, 200]) {
      const o = met((ob) => void (ob.knopen.zwenkLinks!.maten = { Wi }));
      expect(pas(o)).toEqual([{ code: "opbouwMaatWi", romp: "zwenkLinks", waarden: { maat: "Wi", waarde: Wi, max: 150 } }]);
      expect(meldingen(o)).toContainEqual(["zwenk-opbouwMaatWi", ["zwenkLinks"]]);
    }
    expect(pas(met((ob) => void (ob.knopen.zwenkLinks!.maten = { Wi: 150 })))).toEqual([]);
  });
  it("een vaste romp mag smaller zijn, niet breder (`opbouwMaat` met de grootste waarde)", () => {
    expect(pas(met((ob) => void (ob.knopen.r1!.maten = { Wi: 120 })))).toEqual([]);
    expect(pas(met((ob) => void (ob.knopen.r1!.maten = { Wi: 200 })))).toEqual([{ code: "opbouwMaat", romp: "r1", waarden: { maat: "Wi", waarde: 200, max: 150 } }]);
    // de grens van de lengte (117: de armen ernaast) blijft een eigen fout
    expect(pas(met((ob) => void (ob.knopen.r1!.maten = { Li: 150, Wi: 200 }))).map((f) => [f.waarden.maat, f.waarden.max])).toEqual([["Wi", 150], ["Li", 117]]);
  });
});

describe("ZO9: links en rechts apart vastgezet", () => {
  const DOOS300 = metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 40 }, STANDAARD_OPBOUW);
  const lang = (links: number | undefined, rechts: number | undefined) =>
    met((ob) => {
      if (links !== undefined) ob.knopen.zwenkLinks!.maten = { Li: links };
      if (rechts !== undefined) ob.knopen.zwenkRechts!.maten = { Li: rechts };
    }, DOOS300);
  it("zonder middenbak telt de som: 160 + 100 past (164,4 + 104,4 + 1 in 304,4) en zwenkt vrij", () => {
    const o = lang(160, 100);
    expect(pas(o)).toEqual([]);
    const r = berekenTemplate(o);
    expect(r.modulair!.zwenk!.bakken).toHaveLength(2);
    expect(baan(r)).toEqual([]);
    expect(invarianten(r)).toEqual([]);
  });
  it("160 + 147 past niet: de grootste lengte naast 147 is 147,5; naast een afgeleide kant is het de helft (147)", () => {
    expect(pas(lang(160, 147))).toEqual([{ code: "opbouwMaat", romp: "zwenkLinks", waarden: { maat: "Li", waarde: 160, max: 147.5 } }]);
    expect(pas(lang(160, undefined))).toEqual([{ code: "opbouwMaat", romp: "zwenkLinks", waarden: { maat: "Li", waarde: 160, max: 147 } }]);
    // naast 100 is ten hoogste 194,5 over: 194,5 + 4,4 + 104,4 + 1 = 304,3
    expect(pas(lang(194.5, 100))).toEqual([]);
    expect(pas(lang(195, 100)).map((f) => f.waarden.max)).toEqual([194.5]);
  });
});

describe("AK1, PA1: de kleinste lengte in de melding hoort bij de romp die niet past", () => {
  const armen = (o: Ontwerp) => zwenkFouten(o).filter((f) => f.code !== "opbouwArmstelMaat");
  it("een vastgezette Li van 80: de kleinste Li van die bak (`opbouwMaatKlein`), niet een lengte van de doos; met die lengte past zij", () => {
    for (const romp of ["zwenkLinks", "zwenkRechts"]) {
      const o = met((ob) => void (ob.knopen[romp]!.maten = { Li: 80 }));
      const [f, ...rest] = armen(o);
      expect(rest).toEqual([]);
      expect(f).toMatchObject({ code: "opbouwMaatKlein", romp, waarden: { maat: "Li", waarde: 80 } });
      const min = Number(f!.waarden.min);
      const zet = (Li: number) => met((ob) => void (ob.knopen[romp]!.maten = { Li }));
      expect(armen(zet(min))).toEqual([]);
      expect(armen(zet(min - 0.5))).toHaveLength(1);
      // de armen passen niet: de bakken staan er niet half
      expect(berekenTemplate(o).modulair!.zwenk!.bakken).toEqual([]);
    }
  });
  it("een afgeleide Li: de kleinste lengte van de doos voor elke bak die niet past; met die lengte passen zij, 0,5 korter niet", () => {
    // (rechts bredere armen: die bak heeft meer lengte nodig dan de linker)
    const doos = (Li: number) => met((ob) => void (ob.armstellen!.a2 = { soort: "ketting", breedte: 20 }), { ...D6, parameters: { ...D6.parameters, Li: { ...D6.parameters.Li!, waarde: Li } } });
    const [f] = armen(doos(200));
    expect(f).toMatchObject({ code: "zwenkLengte", romp: "zwenkLinks", waarden: { lengte: 200 } });
    const min = Number(f!.waarden.min);
    expect(armen(doos(min))).toEqual([]);
    // (de middenbak ernaast meldt dan ook dat zij te lang is: ZO3)
    expect(armen(doos(min - 0.5)).map((x) => [x.code, x.romp])).toEqual([["zwenkLengte", "zwenkRechts"], ["opbouwMaat", "r1"]]);
    expect(berekenTemplate(doos(300)).modulair!.zwenk!.kleinsteLengte).toBe(min);
  });
  it("de zwenkdoos van 27.31: dezelfde lengte als altijd (177,5); een vastgezette bak die past, telt niet mee", () => {
    const ZD = metMaten({ Li: 240, Wi: 150, Hi: 60, hb: 40 }, STANDAARD_OPBOUW);
    expect([kleinsteDoos(ZD), zwenkKleinsteLengte(ZD)]).toEqual([177.5, 177.5]);
    const links = met((ob) => void (ob.knopen.zwenkLinks!.maten = { Li: 110 }));
    expect(kleinsteDoos(links)).toBe(kleinsteDoos(D6));
  });
});

describe("KL2, MS1: een losse romp op de rand krijgt de pasregel van de losse bak langs Li", () => {
  const maat = (o: Ontwerp, naam: string) => rompMaten(o).rompen.find((x) => x.naam === naam)!;
  const los = (speling?: number) =>
    met((ob) => {
      ob.knopen.r2 = { ...ob.knopen.r2!, koppeling: { soort: "los", ...(speling !== undefined ? { speling } : {}) } };
    }, uitneembaar());
  it("1,0 per zijde: 84,5 waar een zwenkbak 86,5 lang is; binnen de kopwand 1,0, naar de middenbak ten minste c + 1", () => {
    const o = los();
    expect([maat(o, "r2").Li, maat(o, "zwenkRechts").Li]).toEqual([84.5, 86.5]);
    const r2 = maat(o, "r2");
    expect(r2.x - r2.bak.bekleed.lengte / 2).toBeCloseTo(-122.2 + 1, 6);
    const midden = maat(o, "r1");
    expect(midden.x - midden.bak.bekleed.lengte / 2 - (r2.x + r2.bak.bekleed.lengte / 2)).toBeGreaterThanOrEqual(2);
  });
  it("een eigen speling en de pasregel van het materiaalprofiel tellen; een te lange losse romp is geweigerd", () => {
    expect(maat(los(0), "r2").Li).toBe(86.5);
    expect(maat(los(2), "r2").Li).toBe(82.5);
    const o = los();
    expect(maat({ ...o, instellingen: { ...o.instellingen, pas: { losseBak: 1.5 } } }, "r2").Li).toBe(83.5);
    expect(pas(met((ob) => void (ob.knopen.r2!.maten = { Li: 86.5 }), o))).toEqual([{ code: "opbouwMaat", romp: "r2", waarden: { maat: "Li", waarde: 86.5, max: 84.5 } }]);
  });
});

describe("AK7, BO5, GG3: het kader van een armstel en van het been", () => {
  const stel = (a: Partial<Armstel>) => met((ob) => void (ob.armstellen!.a1 = { soort: "ketting", ...a }));
  const leest = (o: Ontwerp) => leesOntwerp(schrijfOntwerp(o)).ok;
  it("de lagen 2 tot en met 4, de breedte 10 tot en met 25: buiten de grens een fout met de grens", () => {
    for (const a of [{ lagen: 2 }, { lagen: 4 }, { breedte: 10 }, { breedte: 25 }]) expect(zwenkFouten(stel(a)).filter((f) => f.code === "opbouwArmstelMaat"), JSON.stringify(a)).toEqual([]);
    for (const [a, maat, min, max] of [[{ lagen: 1 }, "lagen", 2, 4], [{ lagen: 7 }, "lagen", 2, 4], [{ breedte: 5 }, "breedte", 10, 25], [{ breedte: 26 }, "breedte", 10, 25]] as const)
      expect(zwenkFouten(stel(a)).filter((f) => f.code === "opbouwArmstelMaat"), JSON.stringify(a)).toEqual([{ code: "opbouwArmstelMaat", pad: "", romp: "zwenkLinks", waarden: { maat, waarde: Object.values(a)[0], min, max } }]);
  });
  it("de lagen en de breedte hebben elk hun eigen melding, in beide talen", () => {
    const codes = berekenTemplate(stel({ lagen: 7, breedte: 5 })).meldingen.map((m) => m.code);
    for (const c of ["zwenk-opbouwArmstelMaatLagen", "zwenk-opbouwArmstelMaatBreedte"]) {
      expect(codes).toContain(c);
      for (const t of [nl, en] as Record<string, string>[]) expect(t[`melding.${c}`], c).toBeTruthy();
    }
  });
  it("een bestand buiten het kader leest de app niet; de grenzen van het schema zijn die van de vorm", () => {
    const { lagenMin, lagenMax, breedteMin, breedteMax } = ARMSTEL;
    for (const a of [{ lagen: lagenMin }, { lagen: lagenMax }, { breedte: breedteMin }, { breedte: breedteMax }, { splitpen: ZWENK_SPLITPEN.min }, { splitpen: ZWENK_SPLITPEN.max }]) expect(leest(stel(a)), JSON.stringify(a)).toBe(true);
    for (const a of [{ lagen: lagenMin - 1 }, { lagen: lagenMax + 1 }, { breedte: breedteMin - 0.5 }, { breedte: breedteMax + 0.5 }, { splitpen: ZWENK_SPLITPEN.min - 0.5 }, { splitpen: ZWENK_SPLITPEN.max + 0.5 }]) expect(leest(stel(a)), JSON.stringify(a)).toBe(false);
    const been = (x: number): Ontwerp => ({ ...D6, modulair: { ...D6.modulair!, zwenk: { ...D6.modulair!.zwenk, been: x } } });
    expect([3, BOREN.beenMin, 12, BOREN.beenMax, 40].map((x) => leest(been(x)))).toEqual([false, true, true, true, false]);
  });
});

describe("AK7, ZN2, INV6: de buitenmaat telt een brede arm mee die voorbij de kopwand steekt", () => {
  const breed = (breedte: number) => berekenTemplate(met((ob) => void (ob.armstellen = { a1: { soort: "ketting", breedte }, a2: { soort: "ketting", breedte } }), metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 40 }, STANDAARD_OPBOUW)));
  it("breedte 15: de lengte van de doos (304); breedte 20: 307,54; geen blok buiten de buitenmaat", () => {
    expect(berekenTemplate(D6).buitenmaat.lengte).toBe(304);
    const r = breed(20);
    expect(r.buitenmaat.lengte).toBeCloseTo(307.54, 2);
    expect(invarianten(r)).toEqual([]);
  });
});

describe("KL3, KL5, AK5: de koppeling zwenk vraagt een kant", () => {
  it("op het midden: `opbouwPlaats`, niet gebouwd, en geen armstel te veel geteld", () => {
    const o = met((ob) => {
      ob.knopen.r1 = { plaats: { op: "midden" }, koppeling: { soort: "zwenk", armstel: "a3" } };
      ob.armstellen!.a3 = { soort: "ketting" };
    });
    expect(pas(o)).toEqual([{ code: "opbouwPlaats", romp: "r1", waarden: {} }]);
    expect(rompMaten(o).rompen.map((x) => x.naam)).toEqual(["bak", "zwenkLinks", "zwenkRechts"]);
    const r = berekenTemplate(o);
    expect(r.modulair!.zwenk!.anderen).toBeUndefined();
    expect(r.modulair!.zwenk!.splitpen.aantal).toBe(16);
    expect(r.blokken.some((b) => b.id.startsWith("r1~"))).toBe(false);
    expect(meldingen(o)).toEqual([["zwenk-opbouwPlaats", ["r1"]]]);
    expect(invarianten(r)).toEqual([]);
  });
  it("op de hele rand van de doos: `opbouwPlaats`, geen armen en geen splitpennen; op de hele rand van een zwenkbak mag het (ZO6)", () => {
    const o = met((ob) => {
      ob.knopen = { r1: { plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a1" } } };
      ob.armstellen = { a1: { soort: "ketting" } };
    });
    expect(pas(o)).toEqual([{ code: "opbouwPlaats", romp: "r1", waarden: {} }]);
    expect(zwenkMaten(o).splitpen.aantal).toBe(0);
    expect(meldingen(o)).toEqual([["zwenk-opbouwPlaats", ["r1"]]]);
    const hoger = met((ob) => {
      ob.knopen.r2 = { ouder: "zwenkLinks", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a3" } };
      ob.armstellen!.a3 = { soort: "ketting" };
    });
    expect(pas(hoger)).toEqual([]);
  });
  it("AT1 (voorlopig, tot fase F): een armstel van de soort trap is geweigerd, niet stil als ketting gebouwd", () => {
    const o = met((ob) => void (ob.armstellen!.a1 = { soort: "trap" }));
    expect(pas(o)).toEqual([{ code: "opbouwTrap", romp: "zwenkLinks", waarden: {} }]);
    expect(berekenTemplate(o).modulair!.zwenk!.bakken.map((b) => b.romp)).toEqual(["zwenkRechts"]);
  });
});

describe("MO2, KL1, KL2: wat omhoog moet in de doos onder een romp zonder armen", () => {
  const DRIE = { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: {} } as Ruimte;
  /** 300 × 150 × 60 met links een romp zonder armen, rechts een zwenkbak; 3 vakken. */
  const naast = (koppeling: "vast" | "los"): Ontwerp => {
    const o = metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 40 }, { knopen: { r2: { plaats: { op: "links" }, koppeling: { soort: koppeling } }, zwenkRechts: { plaats: { op: "rechts" }, koppeling: { soort: "zwenk", armstel: "a2" } } }, armstellen: { a2: { soort: "ketting" } } });
    return { ...o, modulair: { ...o.modulair!, ruimte: DRIE } };
  };
  const met1 = (o: Ontwerp, pad: string, niveau: object): Ontwerp => ({ ...o, modulair: { ...o.modulair!, ruimte: { ...DRIE, inhoud: { [pad]: [niveau] } as Ruimte["inhoud"] } } });
  const DELEN = [{ dek: { soort: "klep" } }, { dek: { soort: "los" } }, { dek: { soort: "vals" } }, { module: { soort: "plateau" } }];
  it("in het vak tegen de kopwand onder een vaste of een losse romp: `klepOnderRomp`, als weigering en als melding", () => {
    for (const k of ["vast", "los"] as const) {
      for (const d of DELEN) expect(moduleFouten(met1(naast(k), "0.0", d)), `${k} ${JSON.stringify(d)}`).toEqual([{ code: "klepOnderRomp", pad: "0.0.0", waarden: {} }]);
      for (const soort of ["klep", "los"] as const) expect(code(naast(k), [dek(soort, "0.0.0")]), soort).toBe("klepOnderRomp");
      expect(meldingen(met1(naast(k), "0.0", DELEN[0]!))).toContainEqual(["zwenk-klepOnderRomp", undefined]);
    }
  });
  it("aan de kant van de zwenkbak blijft het `zwenkRand`; een vak zonder romp erboven is vrij", () => {
    expect(zwenkFouten(met1(naast("vast"), "0.2", DELEN[0]!)).map((f) => f.code)).toEqual(["zwenkRand"]);
    // alleen een middenbak (56 lang) op de doos: de vakken aan de kopwanden liggen vrij, het middelste niet
    const midden = { ...naast("vast"), modulair: { ...naast("vast").modulair!, zwenk: { gaten: "boren" as const, opbouw: { knopen: { r1: { plaats: { op: "midden" as const }, koppeling: { soort: "vast" as const } } } } } } };
    expect(["0.0", "0.1", "0.2"].map((v) => moduleFouten(met1(midden, v, DELEN[0]!)).length)).toEqual([0, 1, 0]);
  });
});

describe("KL1, KL2, BN1: een wand waar een romp zonder armen voor staat", () => {
  const U = uitneembaar();
  it("een lade, een deurtje en een schuifdeksel tussen de middenbak en de losse romp: geweigerd (`opbouwBuurWand` of de wand aan de naad)", () => {
    expect(code(U, [lade("r1~0.0.0", "links")])).toBe("opbouwBuurWand");
    expect(code(U, [lade("r2~0.0.0", "rechts")])).toBe("opbouwBuurWand");
    expect(["opbouwBuurWand", "zwenkNaadWand"]).toContain(code(U, [deur("r1~0.0.0", "links")]));
    // ook als de losse romp verder weg staat (een grote speling)
    const ver = met((ob) => void (ob.knopen.r2!.koppeling = { soort: "los", speling: 3 }), U);
    expect([code(ver, [lade("r1~0.0.0", "links")]), code(ver, [deur("r1~0.0.0", "links")])]).toEqual(["opbouwBuurWand", "opbouwBuurWand"]);
  });
  it("naar een zwenkbak, naar voren en door de vrije kopwand mag een lade", () => {
    for (const [pad, kant] of [["r1~0.0.0", "rechts"], ["r1~0.0.0", "voor"], ["r2~0.0.0", "links"]] as const) expect(code(U, [lade(pad, kant)]), `${pad} ${kant}`).toBe("");
  });
});

describe("ET5: elke weigering heeft een reden en een remedie, en een melding voor een bestand", () => {
  it("in beide talen", () => {
    for (const t of [nl, en] as Record<string, string>[]) for (const c of ["opbouwMaatWi", "opbouwTrap", "opbouwBuurWand", "klepOnderRomp"]) for (const k of [`weiger.${c}.reden`, `weiger.${c}.remedie`, `melding.zwenk-${c}`]) expect(t[k], k).toBeTruthy();
  });
  it("een ontwerp zonder fout: geen", () => {
    expect(zwenkFouten(D6)).toEqual([]);
  });
});
