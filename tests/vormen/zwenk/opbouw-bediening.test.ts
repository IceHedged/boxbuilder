// 27.35 BD1, BD4, BD5, OB6, GG2, GG4, ZO1, KL3, FA9, FA10, BO4, BO5 (0.9.12, fase D): de bediening van de opbouw: de
// zuivere bewerkingen achter het venster Opbouw, door het gereedschap van de vorm (`pasToe`).
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { isWeigering, pasToe, type Gereedschap } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { rompNamen } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { heeftOpbouw, opbouwVan, STANDAARD_OPBOUW, werkwijze, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { haalWeg, koppelingKan, metTitel, opbouwStand, vervalt, voegRomp, zoneKeuzes, type OpbouwWijziging } from "../../../src/boxbuilder/vormen/zwenk/opbouw-bediening";
import { doos6, VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import nl from "../../../src/i18n/nl.json";

const ZD = voorbeeldRomp("zwenk");
const doe = (o: Ontwerp, w: OpbouwWijziging) => pasToe(o, { soort: "zwenk", ...w } as Gereedschap, "");
const mag = (o: Ontwerp, w: OpbouwWijziging): Ontwerp => {
  const uit = doe(o, w);
  if (isWeigering(uit)) throw new Error(uit.reden);
  return uit;
};
const reden = (o: Ontwerp, w: OpbouwWijziging): string => {
  const uit = doe(o, w);
  return isWeigering(uit) ? uit.reden : "";
};

describe("BD1, ZO1: een romp op de rand toevoegen", () => {
  it("ZO1: de zones van de standaard: links en rechts bezet, het midden vrij, de hele rand niet", () => {
    expect(zoneKeuzes(ZD)).toEqual([{ zone: "links", vrij: false }, { zone: "midden", vrij: true }, { zone: "rechts", vrij: false }, { zone: "heleRand", vrij: false }]);
    expect(zoneKeuzes({ modulair: { ...ZD.modulair!, zwenk: { opbouw: { knopen: {} } } } }).every((z) => z.vrij)).toBe(true);
  });
  it("KL1, GG2, GG4: een vaste middenbak heet r1; de hele boom staat in het veld en het is de boom van doos 6", () => {
    const { opbouw, naam } = voegRomp(ZD, { zone: "midden", koppeling: "vast" });
    expect(naam).toBe("r1");
    const o = mag(ZD, { opbouw });
    expect(heeftOpbouw(o)).toBe(true);
    expect(o.modulair!.zwenk!.opbouw).toEqual(doos6().modulair!.zwenk!.opbouw);
    expect(rompNamen(o)).toEqual(["bak", "zwenkLinks", "zwenkRechts", "r1"]);
    // het bestand leest en schrijft de boom (GG3)
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok && terug.ontwerp.modulair!.zwenk!.opbouw).toEqual(opbouw);
    // de app bouwt haar: twee zwenkbakken en één romp zonder armen
    const plan = berekenTemplate(o).modulair!.zwenk!;
    expect(plan.bakken.length).toBe(2);
    expect(plan.anderen?.map((a) => [a.koppeling, a.ouder])).toEqual([["vast", "bak"]]);
  });
  it("KL2: een losse bak op het midden", () => {
    const o = mag(ZD, { opbouw: voegRomp(ZD, { zone: "midden", koppeling: "los" }).opbouw });
    expect(opbouwStand(o).rompen.map((r) => [r.naam, r.zone, r.koppeling])).toEqual([["zwenkLinks", "links", "zwenk"], ["zwenkRechts", "rechts", "zwenk"], ["r1", "midden", "los"]]);
    expect(berekenTemplate(o).modulair!.zwenk!.anderen?.[0]?.koppeling).toBe("los");
  });
  it("ZO1, FA9: een bezette zone is een weigering (`opbouwZone`) en het ontwerp verandert niet", () => {
    expect(reden(ZD, { opbouw: voegRomp(ZD, { zone: "links", koppeling: "vast" }).opbouw })).toBe("weiger.opbouwZone.reden");
    expect(reden(ZD, { opbouw: voegRomp(ZD, { zone: "heleRand", koppeling: "los" }).opbouw })).toBe("weiger.opbouwZone.reden");
  });
  it("KL3 (voorlopig): een zwenkbak hangt op links of rechts; op het midden of de hele rand: `opbouwPlaats`", () => {
    expect(koppelingKan("links", "zwenk") && koppelingKan("rechts", "zwenk")).toBe(true);
    expect(koppelingKan("midden", "zwenk") || koppelingKan("heleRand", "zwenk")).toBe(false);
    expect(koppelingKan("midden", "vast") && koppelingKan("heleRand", "los")).toBe(true);
    expect(reden(ZD, { opbouw: voegRomp(ZD, { zone: "midden", koppeling: "zwenk" }).opbouw })).toBe("weiger.opbouwPlaats.reden");
  });
  it("ZO4: een middenbak die niet past, is een weigering (`opbouwMaat`)", () => {
    const ob = voegRomp(ZD, { zone: "midden", koppeling: "vast" }).opbouw;
    ob.knopen.r1 = { ...ob.knopen.r1!, maten: { Li: 20 } };
    expect(reden(ZD, { opbouw: ob })).toBe("weiger.opbouwMaat.reden");
  });
  it("elke weigering van de opbouw heeft een reden en een remedie", () => {
    for (const code of ["opbouwZone", "opbouwMaat", "opbouwPlaats", "opbouwOuder", "opbouwLaag", "opbouwArmstel", "opbouwVoorbeeld", "opbouwBeen"]) {
      expect((nl as Record<string, string>)[`weiger.${code}.reden`], code).toBeTruthy();
      expect((nl as Record<string, string>)[`weiger.${code}.remedie`], code).toBeTruthy();
    }
  });
});

describe("OB6: een romp weghalen", () => {
  it("de romp, haar armstel en haar inhoud vervallen; de andere bak volgt haar niet meer (BD5)", () => {
    const vol: Ontwerp = { ...ZD, modulair: { ...ZD.modulair!, rompen: { zwenkRechts: { ruimte: structuredClone(ZD.modulair!.ruimte) }, zwenkLinks: { ruimte: structuredClone(ZD.modulair!.ruimte) } } } };
    expect(vervalt(vol, "zwenkRechts")).toEqual(["zwenkRechts"]);
    const o = mag(vol, { opbouw: haalWeg(vol, "zwenkRechts") });
    expect(opbouwVan(o)).toEqual({ knopen: { zwenkLinks: { plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" } } }, armstellen: { a1: { soort: "ketting" } } });
    expect(Object.keys(o.modulair!.rompen ?? {})).toEqual(["zwenkLinks"]);
    expect(rompNamen(o)).toEqual(["bak", "zwenkLinks"]);
    expect(berekenTemplate(o).modulair!.zwenk!.bakken.length).toBe(1);
  });
  it("GG2, GG4, BD5: dezelfde bak er weer bij: de naam van altijd, weer gekoppeld; de boom is de standaard en het veld verdwijnt", () => {
    const zonder = mag(ZD, { opbouw: haalWeg(ZD, "zwenkRechts") });
    const { opbouw, naam } = voegRomp(zonder, { zone: "rechts", koppeling: "zwenk" });
    expect(naam).toBe("zwenkRechts");
    const terug = mag(zonder, { opbouw });
    expect(terug.modulair!.zwenk).toBeUndefined();
    expect(opbouwVan(terug)).toBe(STANDAARD_OPBOUW);
    // en links: zij staat weer vooraan
    const links = mag(mag(ZD, { opbouw: haalWeg(ZD, "zwenkLinks") }), { opbouw: voegRomp(mag(ZD, { opbouw: haalWeg(ZD, "zwenkLinks") }), { zone: "links", koppeling: "zwenk" }).opbouw });
    expect(links.modulair!.zwenk).toBeUndefined();
  });
  it("alles weg: een doos zonder iets op de rand; alle zones zijn vrij", () => {
    const een = mag(ZD, { opbouw: haalWeg(ZD, "zwenkLinks") });
    const leeg = mag(een, { opbouw: haalWeg(een, "zwenkRechts") });
    expect(opbouwStand(leeg).rompen).toEqual([]);
    expect(opbouwStand(leeg).zones.every((z) => z.vrij)).toBe(true);
    expect(rompNamen(leeg)).toEqual(["bak"]);
    expect(berekenTemplate(leeg).modulair!.zwenk!.bakken.length).toBe(0);
  });
  it("een nieuwe romp krijgt niet de naam of de inhoud van een romp die weg is", () => {
    const o6 = doos6();
    const vol: Ontwerp = { ...o6, modulair: { ...o6.modulair!, rompen: { r1: { ruimte: structuredClone(o6.modulair!.ruimte) } } } };
    const zonder = mag(vol, { opbouw: haalWeg(vol, "r1") });
    expect(zonder.modulair!.rompen).toBeUndefined();
    expect(voegRomp(zonder, { zone: "midden", koppeling: "los" }).naam).toBe("r1");
  });
});

describe("BD4, GG2: een titel", () => {
  it("de titel staat in de knoop (ten hoogste 60 tekens); leeg: de afgeleide naam", () => {
    const o = mag(ZD, { opbouw: metTitel(ZD, "zwenkLinks", "  Penselen  ") });
    expect(opbouwVan(o).knopen.zwenkLinks!.titel).toBe("Penselen");
    expect(opbouwStand(o).rompen[0]!.titel).toBe("Penselen");
    expect(metTitel(ZD, "zwenkLinks", "x".repeat(80)).knopen.zwenkLinks!.titel).toHaveLength(60);
    // GG4: zonder titel is de boom weer de standaard
    expect(mag(o, { opbouw: metTitel(o, "zwenkLinks", "") }).modulair!.zwenk).toBeUndefined();
    expect(metTitel(ZD, "r9", "x")).toBe(STANDAARD_OPBOUW);
  });
});

describe("BO4, BO5: de werkwijze voor de gaten en het been", () => {
  it("BO4: zonder het veld: prikken; boren zet het veld en de standaarden van BO2; terug haalt het veld weg", () => {
    expect(opbouwStand(ZD).boren).toBe(false);
    expect(ZD.modulair!.zwenk).toBeUndefined();
    const boren = mag(ZD, { gaten: "boren" });
    expect(boren.modulair!.zwenk).toEqual({ gaten: "boren" });
    expect(werkwijze(boren)).toMatchObject({ boren: true, lagen: 2, splitpen: 3, been: 12 });
    expect(opbouwStand(boren)).toMatchObject({ boren: true, been: { waarde: 12, vrij: false, min: 8, max: 25 } });
    expect(mag(boren, { gaten: null })).toEqual(ZD);
  });
  it("BO4: een waarde die de gebruiker zelf heeft vastgezet, blijft", () => {
    const eigen = mag(ZD, { splitpen: 5 } as OpbouwWijziging);
    expect(werkwijze(mag(eigen, { gaten: "boren" })).splitpen).toBe(5);
    expect(mag(mag(eigen, { gaten: "boren" }), { gaten: null }).modulair!.zwenk).toEqual({ splitpen: 5 });
    // de boom blijft bij het wisselen
    const o6 = doos6();
    expect(mag(o6, { gaten: null }).modulair!.zwenk!.opbouw).toEqual(o6.modulair!.zwenk!.opbouw);
  });
  it("BO5: het been 8 tot en met 25; daarbuiten `opbouwBeen`; null: de standaard 12", () => {
    const boren = mag(ZD, { gaten: "boren" });
    const lang = mag(boren, { been: 20 });
    expect(opbouwStand(lang).been).toMatchObject({ waarde: 20, vrij: true });
    expect(mag(mag(boren, { been: 8 }), { been: 25 }).modulair!.zwenk!.been).toBe(25);
    for (const fout of [7.5, 26, Number.NaN]) expect(reden(boren, { been: fout })).toBe("weiger.opbouwBeen.reden");
    expect(mag(lang, { been: null }).modulair!.zwenk).toEqual({ gaten: "boren" });
  });
});

describe("FA10: een voorbeeld", () => {
  it("een voorbeeld vervangt het ontwerp; elk voorbeeld van de lijst wordt gebouwd", () => {
    for (const v of VOORBEELDEN_OPBOUW) {
      const o = mag(ZD, { voorbeeld: v.ontwerp() });
      expect(o).toEqual(v.ontwerp());
      expect((nl as Record<string, string>)[v.naam], v.id).toBeTruthy();
    }
    const o6 = mag(ZD, { voorbeeld: doos6() });
    expect(opbouwStand(o6).rompen.map((r) => r.naam)).toEqual(["zwenkLinks", "zwenkRechts", "r1"]);
    expect(opbouwStand(o6).boren).toBe(true);
  });
  it("een ontwerp van een andere basis is geen voorbeeld (`opbouwVoorbeeld`)", () => {
    expect(reden(ZD, { voorbeeld: voorbeeldRomp("ladetoren") })).toBe("weiger.opbouwVoorbeeld.reden");
  });
});

describe("OU1: de zwenkdoos van nu verandert niet", () => {
  it("de hoogte van de bakken en de splitpen gaan door het gereedschap van altijd", () => {
    expect(mag(ZD, { hb: 50 } as OpbouwWijziging).modulair!.zwenk).toEqual({ hb: 50 });
    expect(opbouwStand(ZD).rompen.map((r) => [r.naam, r.zone, r.koppeling, r.titel])).toEqual([["zwenkLinks", "links", "zwenk", ""], ["zwenkRechts", "rechts", "zwenk", ""]]);
  });
  it("null als opbouw: terug naar de standaard", () => {
    const o = mag(ZD, { opbouw: voegRomp(ZD, { zone: "midden", koppeling: "vast" }).opbouw });
    expect(mag(o, { opbouw: null }).modulair!.zwenk).toBeUndefined();
    const ob: Opbouw = opbouwVan(mag(o, { opbouw: null }));
    expect(ob).toBe(STANDAARD_OPBOUW);
  });
});
