// 27.35 PA1, PA2, BN1, BN2, VG1, VG2, KA1–KA4, BO5 (0.9.12): de controles van de opbouw (pas, baan, volgorde, kantelen),
// het been van de splitpen bij boren, en de weigeringen van 27.31 per romp en per kant (een middenbak, een losse romp).
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { metRompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { armstelMaten } from "../../../src/boxbuilder/vormen/zwenk/armstel";
import { baan, blokkeert, KANTEL, kantelen, kantelGevallen, kantelKeuze, openFasen, openZijden, pas, splitpenKort, volgorde, zwenkStellen } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { zwenkFouten, zwenkfoutSleutel, zwenkLosseBakken } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { BOREN, metOpbouw, opbouwVan, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos2, doos6, doos6Kaal, uitneembaar } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";
import { code, dek, doe, lade, ruimteVan, uitBestand, vak, ZD, type Stap } from "../../helpers/zwenk-inhoud";

const D6 = doos6Kaal();
const R6 = berekenTemplate(D6);
/** Doos 6 met een andere boom. */
const met = (wijzig: (ob: Opbouw) => void, o: Ontwerp = D6): Ontwerp => {
  const ob = structuredClone(opbouwVan(o)) as Opbouw;
  wijzig(ob);
  return metOpbouw(o, ob);
};
const middenbak = (Li: number) => met((ob) => void (ob.knopen.r1!.maten = { Li }));
/** Doos 6 met links een losse romp in plaats van een zwenkbak (KL2). */
const LOS = met((ob) => {
  ob.knopen.zwenkLinks = { plaats: { op: "links" }, koppeling: { soort: "los" } };
  delete ob.armstellen!.a1;
});
const zwenkMeldingen = (o: Ontwerp) => berekenTemplate(o).meldingen.filter((m) => /^zwenk-(opbouw|splitpen)/.test(m.code));
const teksten = [nl, en] as Record<string, string>[];

describe("de zwenkdoos van 27.31 (zonder opbouw, zonder boren) verandert niet", () => {
  it("geen fouten, geen nieuwe meldingen; de open bak ligt links en rechts 2,9 over de doos", () => {
    expect(zwenkFouten(ZD)).toEqual([]);
    expect(pas(ZD)).toEqual([]);
    expect(splitpenKort(ZD)).toEqual([]);
    expect(berekenTemplate(ZD).meldingen).toEqual([]);
    const z = openZijden(ZD);
    expect([Math.round((z.links! - 2.4) * 10) / 10, Math.round((z.rechts! - 2.4) * 10) / 10]).toEqual([2.9, 2.9]);
    expect(zwenkStellen(ZD).map((s) => [s.romp, s.ouder, s.zijde, s.hb, s.keuze.lagen, s.a.arm])).toEqual([["zwenkLinks", "bak", "links", 40, 3, 70.5], ["zwenkRechts", "bak", "rechts", 40, 3, 70.5]]);
  });
});

describe("PA1, PA2: pas", () => {
  it("doos 6 past: geen fouten en geen meldingen", () => {
    expect(pas(D6)).toEqual([]);
    expect(zwenkFouten(D6)).toEqual([]);
    expect(R6.meldingen).toEqual([]);
  });
  it("ZO4: een middenbak korter dan 30: `opbouwMaatKlein` bij de middenbak, als weigering en als melding", () => {
    const o = middenbak(20);
    expect(pas(o)).toEqual([{ code: "opbouwMaatKlein", romp: "r1", waarden: { maat: "Li", waarde: 20, min: 30 } }]);
    expect(zwenkFouten(o).map((f) => [f.code, f.romp])).toEqual([["opbouwMaatKlein", "r1"]]);
    expect(zwenkMeldingen(o)).toContainEqual({ code: "zwenk-opbouwMaatKlein", waarden: { maat: "Li", waarde: 20, min: 30 }, rompen: ["r1"] });
  });
  it("ZO3, PA1: een te lange middenbak is geweigerd met de grootste lengte waarbij de armen van de bakken ernaast passen (117)", () => {
    expect(pas(middenbak(100))).toEqual([]);
    expect(pas(middenbak(117))).toEqual([]);
    for (const Li of [117.5, 150, 170]) {
      const o = middenbak(Li);
      expect(pas(o), String(Li)).toEqual([{ code: "opbouwMaat", romp: "r1", waarden: { maat: "Li", waarde: Li, max: 117 } }]);
      expect(zwenkStellen(o).some((s) => !s.a.past), String(Li)).toBe(true);
    }
    expect(zwenkStellen(middenbak(117)).every((s) => s.a.past)).toBe(true);
    // de bakken en de armen worden dan niet gebouwd (27.31: `zwenkLengte`), en de melding staat bij de middenbak
    const o = middenbak(150);
    expect(zwenkFouten(o).map((f) => [f.code, f.romp])).toEqual([["zwenkLengte", "zwenkLinks"], ["opbouwMaat", "r1"]]);
    expect(zwenkMeldingen(o)).toEqual([{ code: "zwenk-opbouwMaat", waarden: { maat: "Li", waarde: 150, max: 117 }, rompen: ["r1"] }]);
    expect(berekenTemplate(o).modulair!.zwenk!.bakken).toEqual([]);
  });
  it("PA1: een middenbak langer dan de rand: de grootste waarde is die waarbij de armen passen, niet de lengte van de rand", () => {
    expect(pas(middenbak(400))).toEqual([{ code: "opbouwMaat", romp: "r1", waarden: { maat: "Li", waarde: 400, max: 117 } }]);
  });
  it("ZO9: een vastgezette lengte van een zwenkbak die niet naast de middenbak past: `opbouwMaat` met de grootste die past (116,5)", () => {
    const o = met((ob) => void (ob.knopen.zwenkLinks!.maten = { Li: 130 }));
    expect(pas(o)).toEqual([{ code: "opbouwMaat", romp: "zwenkLinks", waarden: { maat: "Li", waarde: 130, max: 116.5 } }]);
  });
  it("ZO1, OB2, OB3: twee rompen op één zone, een ouder die er niet is, een armstel dat er niet is: bij hun romp", () => {
    const o = met((ob) => {
      ob.knopen.r2 = { plaats: { op: "midden" }, koppeling: { soort: "vast" } };
      ob.knopen.r3 = { ouder: "weg", plaats: { op: "heleRand" }, koppeling: { soort: "vast" } };
      ob.knopen.zwenkRechts = { ...ob.knopen.zwenkRechts!, koppeling: { soort: "zwenk", armstel: "a9" } };
    });
    expect(pas(o).map((f) => [f.code, f.romp])).toEqual([["opbouwArmstel", "zwenkRechts"], ["opbouwOuder", "r3"], ["opbouwZone", "r2"]]);
    expect(zwenkMeldingen(o).filter((m) => m.code !== "zwenk-opbouwKanteltEenKant").map((m) => [m.code, m.rompen])).toEqual([["zwenk-opbouwArmstel", ["zwenkRechts"]], ["zwenk-opbouwOuder", ["r3"]], ["zwenk-opbouwZone", ["r2"]]]);
  });
  it("MR22: alleen een nieuwe fout weigert: de sleutel noemt de romp", () => {
    const f = zwenkFouten(middenbak(20))[0]!;
    expect(zwenkfoutSleutel(f)).toBe("opbouwMaatKlein|||r1");
    expect(zwenkfoutSleutel({ code: "zwenkLengte", pad: "", waarden: {} })).toBe("zwenkLengte||");
  });
  it("elke weigering heeft een reden en een remedie, elke melding een tekst, in nl en en", () => {
    for (const t of teksten) {
      for (const c of ["opbouwLaag", "opbouwOuder", "opbouwArmstel", "opbouwZone", "opbouwMaat", "opbouwMaatKlein", "opbouwPlaats"]) {
        expect(t[`weiger.${c}.reden`], c).toBeTruthy();
        expect(t[`weiger.${c}.remedie`], c).toBeTruthy();
        expect(t[`melding.zwenk-${c}`], c).toBeTruthy();
      }
      for (const c of ["splitpenKort", "opbouwVolgorde", "opbouwBlokkeert", "opbouwKanteltLeeg", "opbouwKanteltVol", "opbouwKanteltEenKant"]) expect(t[`melding.zwenk-${c}`], c).toBeTruthy();
    }
    expect(nl["weiger.opbouwLaag.reden"]).toBe("De opbouw is ten hoogste {max} lagen diep.");
    expect(nl["weiger.opbouwLaag.remedie"]).toBe("Hang de romp aan een lagere romp.");
  });
});

describe("BN1, BN2, VG2: baan", () => {
  it("doos 6: een zwenkbak naast de vaste middenbak draait vrij (KB5 over de hele baan: geen botsing)", () => {
    expect(baan(R6)).toEqual([]);
    expect(blokkeert(R6)).toEqual([]);
  });
  it("VG2: een botsing geeft per paar één regel met de twee delen", () => {
    // uit een bestand: een klep op een zwenkbak die naar een hogere middenbak scharniert (het gereedschap weigert haar: `zwenkKlepNaad`)
    const r = berekenTemplate(uitBestand("zwenkLinks", [dek("klep", "0.0.0", "rechts")], met((ob) => void (ob.knopen.r1!.maten = { Hi: 120 }))));
    const paren = blokkeert(r);
    expect(paren.length).toBeGreaterThan(0);
    for (const p of paren) expect([p.code, typeof p.waarden.a, typeof p.waarden.b, Number(p.waarden.diep) > 0]).toEqual(["opbouwBlokkeert", "string", "string", true]);
    expect(new Set(paren.map((p) => [p.waarden.a, p.waarden.b].sort().join("|"))).size).toBe(paren.length);
  });
});

describe("VG2: de melding van twee delen die elkaar blokkeren", () => {
  it("een lade uit een bestand naar een romp die niet opzij gaat: één melding met de codes van de twee delen, ook bij het bouwen", () => {
    const o = metRompRuimte(uitneembaar(), "r1", ruimteVan([56, 150, 38], [lade("0.0.0", "links")]));
    const r = berekenTemplate(o);
    const van = r.meldingen.filter((m) => m.code === "zwenk-opbouwBlokkeert");
    expect(van).toHaveLength(1);
    const codes = new Set(r.karton.map((k) => k.code));
    expect([codes.has(String(van[0]!.waarden!.a)), codes.has(String(van[0]!.waarden!.b)), van[0]!.waarden!.diep]).toEqual([true, true, 2]);
    // de hele baan geeft hetzelfde paar
    expect(blokkeert(r)).toHaveLength(1);
  });
  it("een lade naar een zwenkbak (die gaat opzij) en de voorbeelden: geen melding", () => {
    for (const o of [doe(uitneembaar(), [lade("r1~0.0.0", "rechts")]), doos6(), doos2(), uitneembaar()]) expect(berekenTemplate(o).meldingen.filter((m) => m.code === "zwenk-opbouwBlokkeert")).toEqual([]);
  });
});

describe("VG1: volgorde", () => {
  it("doos 2: eerst de zwenkbakken, dan de kleppen, dan de lade in de doos", () => {
    const r = berekenTemplate(doos2());
    expect(openFasen(r).map((f) => f.ids)).toEqual([["zwenkLinks.arm.voor1", "zwenkRechts.arm.voor1"], ["zwenkLinks~klep.0.0.0", "zwenkRechts~klep.0.0.0"], ["0.1.0"]]);
    expect(volgorde(r)).toEqual([]);
  });
  it("doos 6: fase 1 de twee zwenkbakken (hun vrije arm); de volgorde klopt", () => {
    expect(openFasen(R6)).toEqual([{ fase: 1, soort: "zwenk", ids: ["zwenkLinks.arm.voor1", "zwenkRechts.arm.voor1"] }]);
    expect(volgorde(R6)).toEqual([]);
  });
  it("wat in een romp zit, opent na de zwenkbakken (fase 2)", () => {
    const r = berekenTemplate(doe(D6, [dek("klep", "zwenkLinks~0.0.0", "links")]));
    const f = openFasen(r);
    expect(f.map((x) => [x.fase, x.soort])).toEqual([[1, "zwenk"], [2, "inhoud"]]);
    expect(volgorde(r)).toEqual([]);
  });
  it("opent iets in de fase van de zwenkbakken, of ontbreekt een fase: `opbouwVolgorde` met het deel", () => {
    const klep = { id: "klep.0", blokken: [], punt: [0, 0, 0] as [number, number, number], as: [0, 0, 1] as [number, number, number], hoek: 1, volgorde: 1, fase: 1 };
    expect(volgorde({ scharnieren: [...(R6.scharnieren ?? []), klep] })).toEqual([{ code: "opbouwVolgorde", waarden: { deel: "klep.0", fase: 1, na: 1 } }]);
    const later = (R6.scharnieren ?? []).map((s) => ({ ...s, fase: 2 }));
    expect(volgorde({ scharnieren: later })).toEqual([{ code: "opbouwVolgorde", waarden: { deel: "", fase: 1, na: 2 } }]);
    expect(volgorde({ scharnieren: [klep] })).toEqual([]);
  });
});

describe("KA1–KA4: kantelen", () => {
  it("KA4: de standaard: marge 10, karton 1250 g per m² bij 2 mm, lading 0,5 kg per liter; een instelling gaat voor en staat in het bestand", () => {
    expect(kantelKeuze(D6)).toEqual({ marge: 10, karton: 1250, lading: 0.5 });
    expect(KANTEL).toEqual({ marge: 10, karton: 1250, lading: 0.5 });
    const o: Ontwerp = { ...D6, instellingen: { ...D6.instellingen, kantel: { marge: 25 } } };
    expect(kantelKeuze(o)).toEqual({ marge: 25, karton: 1250, lading: 0.5 });
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok && terug.ontwerp.instellingen.kantel).toEqual({ marge: 25 });
    expect(schrijfOntwerp(D6)).not.toContain("kantel");
  });
  it("KA2, KA3: doos 6: zes gevallen; leeg 319 g; dicht en alles open ligt het zwaartepunt in het midden", () => {
    const g = kantelGevallen(D6, R6);
    expect(g.map((x) => [x.geval, x.stand, x.kant])).toEqual([["leeg", "dicht", undefined], ["vol", "dicht", undefined], ["leeg", "open", undefined], ["vol", "open", undefined], ["eenKant", "open", "links"], ["eenKant", "open", "rechts"]]);
    expect(Math.round(g[0]!.massa)).toBe(319);
    for (const x of g.slice(0, 4)) expect([Math.abs(x.x) < 1e-6, Math.abs(x.z) < 1e-6, x.buiten]).toEqual([true, true, -67.2]);
    // de lading: 0,5 kg per liter netto inhoud van de doos, de middenbak en de twee zwenkbakken
    expect(Math.round(g[1]!.massa - g[0]!.massa)).toBe(2584);
  });
  it("KA1, KA3: één kant vol en open: doos 6 blijft 5,4 binnen de veilige rand (geen melding); links en rechts zijn elkaars spiegelbeeld", () => {
    const [links, rechts] = kantelGevallen(D6, R6).slice(4);
    expect([Math.round(links!.x * 10) / 10, Math.round(links!.buiten * 10) / 10]).toEqual([-136.8, -5.4]);
    expect(rechts!.x).toBeCloseTo(-links!.x, 6);
    expect(kantelen(D6, R6)).toEqual([]);
  });
  it("KA1, KA4: met een marge van 25 kantelt doos 6 met één kant vol en open: de melding `opbouwKanteltEenKant`, geen weigering", () => {
    const o: Ontwerp = { ...D6, instellingen: { ...D6.instellingen, kantel: { marge: 25 } } };
    expect(kantelen(o, berekenTemplate(o))).toEqual([{ code: "opbouwKanteltEenKant", waarden: { buiten: 9.6, marge: 25 } }]);
    expect(zwenkMeldingen(o)).toEqual([{ code: "zwenk-opbouwKanteltEenKant", waarden: { buiten: 9.6, marge: 25 } }]);
    expect(zwenkFouten(o)).toEqual([]);
  });
  it("KA2: zwaarder karton of geen lading: het zwaartepunt schuift naar het midden", () => {
    const zonder: Ontwerp = { ...D6, instellingen: { ...D6.instellingen, kantel: { lading: 0 } } };
    const g = kantelGevallen(zonder, R6);
    expect(g[1]!.massa).toBe(g[0]!.massa);
    expect(Math.abs(g[4]!.x)).toBeLessThan(60);
  });
  it("de zwenkdoos van 27.31 met boren (een nieuw ontwerp, BO3): 240 lang kantelt met één kant vol en open (gemeld)", () => {
    const o: Ontwerp = { ...ZD, modulair: { ...ZD.modulair!, zwenk: { gaten: "boren" } } };
    expect(zwenkMeldingen(o)).toEqual([{ code: "zwenk-opbouwKanteltEenKant", waarden: { buiten: 4, marge: 10 } }]);
  });
});

describe("BO5: het been van de splitpen bij boren", () => {
  it("been 12 bij 2 lagen en t = 2: het pakket 4,4 + 2,4 = 6,8, met 5 om te spreiden 11,8 → 12: past (doos 6: geen melding)", () => {
    expect(BOREN).toMatchObject({ been: 12, beenMin: 8, beenMax: 25, spreiden: 5 });
    expect(zwenkStellen(D6).map((s) => [s.keuze.lagen, s.a.splitpen.lengte, s.a.splitpen.nodig])).toEqual([[2, 12, 12], [2, 12, 12]]);
    expect(splitpenKort(D6)).toEqual([]);
  });
  it("het kleinste been per aantal lagen (t = 2): 2 lagen 12, 3 lagen 14, 4 lagen 16; met de 6 van 27.31: 13, 15, 17", () => {
    const nodig = (lagen: number, spreiden: number, t = 2) => armstelMaten({ lengte: 121, t, p: 0.2, lagen, breedte: 15, splitpen: 3, spreiden, been: 12 }).splitpen.nodig;
    expect([2, 3, 4].map((n) => nodig(n, 5))).toEqual([12, 14, 16]);
    expect([2, 3, 4].map((n) => nodig(n, 6))).toEqual([13, 15, 17]);
    // dikker karton: bij 2 lagen is 12 alleen genoeg tot t = 2
    expect([1.5, 2, 2.5, 3].map((t) => nodig(2, 5, t))).toEqual([11, 12, 14, 15]);
  });
  it("een armstel van 4 lagen: `splitpenKort` bij haar romp, met de maat die nodig is (16); een melding, geen weigering", () => {
    const o = met((ob) => void (ob.armstellen!.a1 = { soort: "ketting", lagen: 4 }));
    expect(splitpenKort(o)).toEqual([{ code: "splitpenKort", romp: "zwenkLinks", waarden: { been: 12, nodig: 16, lagen: 4 } }]);
    expect(zwenkMeldingen(o)).toEqual([{ code: "zwenk-splitpenKort", waarden: { been: 12, nodig: 16, lagen: 4 }, rompen: ["zwenkLinks"] }]);
    expect(zwenkFouten(o)).toEqual([]);
  });
  it("een korter been (8): te kort bij elk armstel (nodig 12); een langer been (16) past bij 4 lagen", () => {
    const kort: Ontwerp = { ...D6, modulair: { ...D6.modulair!, zwenk: { ...D6.modulair!.zwenk, been: 8 } } };
    expect(zwenkMeldingen(kort)).toEqual([{ code: "zwenk-splitpenKort", waarden: { been: 8, nodig: 12, lagen: 2 }, rompen: ["zwenkLinks", "zwenkRechts"] }]);
    const lang = met((ob) => void (ob.armstellen!.a1 = { soort: "ketting", lagen: 4 }), { ...D6, modulair: { ...D6.modulair!, zwenk: { ...D6.modulair!.zwenk, been: 16 } } });
    expect(splitpenKort(lang)).toEqual([]);
  });
  it("zonder boren is het been een uitkomst (27.31): nooit te kort", () => {
    const o = met((ob) => void (ob.armstellen!.a1 = { soort: "ketting", lagen: 4 }), { ...D6, modulair: { ...D6.modulair!, zwenk: { hb: 60, opbouw: D6.modulair!.zwenk!.opbouw! } } });
    expect(splitpenKort(o)).toEqual([]);
  });
});

describe("27.31 per romp en per kant: een middenbak en een losse romp (KL1, KL2)", () => {
  const TWEE = [vak()];
  it("doos 6: de open bakken liggen links en rechts 2,4 over de doos; de middenbak heeft geen armen en geen grens van 32", () => {
    const z = openZijden(D6);
    expect([Math.round((z.links! - 2.4) * 10) / 10, Math.round((z.rechts! - 2.4) * 10) / 10]).toEqual([2.4, 2.4]);
    expect(zwenkStellen(D6).map((s) => s.romp)).toEqual(["zwenkLinks", "zwenkRechts"]);
    // een lage middenbak (20 hoog) is geen fout: zij heeft geen draaipunten
    expect(zwenkFouten(met((ob) => void (ob.knopen.r1!.maten = { Hi: 18 })))).toEqual([]);
  });
  it("`zwenkRand` in de doos: onder de twee zwenkbakken zoals 27.31, met de rust van deze bakken (2,4)", () => {
    expect(code(D6, [dek("klep", "0.0.0", "voor")])).toBe("zwenkRand");
    const f = zwenkFouten(uitBestand("bak", [dek("klep", "0.0.0", "voor")], D6));
    expect(f.map((x) => [x.code, x.pad, x.waarden.over])).toEqual([["zwenkRand", "0.0.0", 2.392291]]);
  });
  it("een losse romp links: geen open bak aan die kant, maar de romp zelf staat boven het linker vak (`klepOnderRomp`); rechts `zwenkRand`", () => {
    expect(openZijden(LOS)).toEqual({ rechts: openZijden(D6).rechts });
    expect(zwenkStellen(LOS).map((s) => s.romp)).toEqual(["zwenkRechts"]);
    expect(zwenkFouten(LOS)).toEqual([]);
    expect(code(D6, [...TWEE, dek("klep", "0.0.0", "voor")])).toBe("zwenkRand");
    expect(code(LOS, [...TWEE, dek("klep", "0.0.0", "voor")])).toBe("klepOnderRomp");
    expect(code(LOS, [...TWEE, dek("klep", "0.1.0", "voor")])).toBe("zwenkRand");
  });
  it("de losse romp en de middenbak worden gebouwd zonder armen; de splitpennen tellen alleen het ene armstel (8)", () => {
    const r = berekenTemplate(LOS);
    expect(r.modulair!.zwenk!.bakken.map((b) => b.romp)).toEqual(["zwenkRechts"]);
    expect(r.modulair!.zwenk!.anderen!.map((b) => [b.romp, b.koppeling])).toEqual([["zwenkLinks", "los"], ["r1", "vast"]]);
    expect(r.hulpmiddelen!.find((h) => h.code === "splitpen" || h.code === "splitpenBeen")!.aantal).toBe(8);
  });
  it("de melding van de losse bak in de doos (`zwenkLosseBak`): alleen aan een kant met een zwenkbak", () => {
    const bak: Stap = [{ soort: "bak" } as Stap[0], "0.0.0"];
    const o = doe(D6, [...TWEE, bak]);
    expect(zwenkLosseBakken(o)).toEqual([{ pad: "0.0.0", over: 2.4 }]);
    expect(zwenkLosseBakken(doe(LOS, [...TWEE, bak]))).toEqual([]);
  });
  it("elk armstel apart: een zwenkbak die te laag is (hb 30) of hoger dan zij lang is: bij haar romp", () => {
    const laag = met((ob) => void (ob.knopen.zwenkRechts!.maten = { Hi: 28 }));
    expect(zwenkFouten(laag).map((f) => [f.code, f.romp, f.waarden.deel, f.waarden.hoogte])).toEqual([["zwenkHoogte", "zwenkRechts", "bak", 30]]);
    const hoog = met((ob) => void (ob.knopen.zwenkRechts!.maten = { Hi: 130 }));
    expect(zwenkFouten(hoog).map((f) => [f.code, f.romp, f.waarden.hoogte, f.waarden.max])).toEqual([["zwenkHoog", "zwenkRechts", 132, 120.5]]);
  });
  it("de splitpen per armstel: een doorsnee buiten 2 tot en met 8 bij haar romp", () => {
    const o = met((ob) => void (ob.armstellen!.a2 = { soort: "ketting", splitpen: 9 }));
    expect(zwenkFouten(o).map((f) => [f.code, f.romp, f.waarden.doorsnee])).toEqual([["zwenkSplitpen", "zwenkRechts", 9]]);
  });
  it("`zwenkNaadWand` naast de middenbak noemt de ruimte tot de middenbak (1,1), niet de naad van 27.31", () => {
    expect(code(D6, [dek("schuif", "zwenkLinks~0.0.0", "rechts")])).toBe("zwenkNaadWand");
    const f = zwenkFouten(uitBestand("zwenkLinks", [dek("schuif", "0.0.0", "rechts")], D6));
    expect(f.map((x) => [x.code, x.waarden.kant, x.waarden.naad])).toEqual([["zwenkNaadWand", "rechts", 1.1]]);
  });
});
