// 27.35 BD1, BD3–BD6, OB5, OB6, GG2, GG4, ZO1, KL3, KL5, AK7, MO3, FA9, FA10, BO4, BO5 (0.9.12, fase D): de bediening van de opbouw: de
// zuivere bewerkingen achter het venster Opbouw, door het gereedschap van de vorm (`pasToe`).
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { isWeigering, pasToe, type Gereedschap } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { metRompRuimte, rompNamen } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { heeftOpbouw, opbouwVan, STANDAARD_OPBOUW, werkwijze, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { haalWeg, koppelingKan, metTitel, opbouwStand, vervalt, vervaltArmstel, voegRomp, voorbeeldIn, zoneKeuzes, type OpbouwWijziging } from "../../../src/boxbuilder/vormen/zwenk/opbouw-bediening";
import { rompNaamVan } from "../../../src/boxbuilder/vormen/zwenk/namen";
import { metArmstel, metKoppeling, metMaat, metPaar, metPlaats, paarKan, paarVan, rompStand, snel, snelleKeuzes } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { doos6, doos6Kaal, VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaat } from "../../../src/boxbuilder/vormen/zwenk/zones";
import en from "../../../src/i18n/en.json";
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
  it("ZO4: een middenbak die niet past, is een weigering: onder 30 te klein (`opbouwMaatKlein`), langer dan de rand te groot (`opbouwMaat`)", () => {
    const ob = voegRomp(ZD, { zone: "midden", koppeling: "vast" }).opbouw;
    ob.knopen.r1 = { ...ob.knopen.r1!, maten: { Li: 20 } };
    expect(reden(ZD, { opbouw: ob })).toBe("weiger.opbouwMaatKlein.reden");
    ob.knopen.r1 = { ...ob.knopen.r1!, maten: { Li: 400 } };
    expect(reden(ZD, { opbouw: ob })).toBe("weiger.opbouwMaat.reden");
  });
  it("elke weigering van de opbouw heeft een reden en een remedie", () => {
    for (const code of ["opbouwZone", "opbouwMaat", "opbouwPlaats", "opbouwOuder", "opbouwLaag", "opbouwArmstel", "opbouwVoorbeeld", "opbouwBeen", "opbouwMaatKlein", "opbouwMaatWi", "opbouwArmstelMaat", "handvatOpbouw", "handvatSchot", "handvatUitsteek", "handvatSmal"]) {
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
  it("OB6: de vraag noemt het armstel alleen als een romp die vervalt aan armen hangt", () => {
    const o6 = doos6();
    expect(["zwenkLinks", "zwenkRechts", "r1"].map((n) => vervaltArmstel(o6, n))).toEqual([true, true, false]);
    expect(vervaltArmstel(mag(ZD, { opbouw: metKoppeling(ZD, "zwenkLinks", "los") }), "zwenkLinks")).toBe(false);
    // een vaste romp met een zwenkbak erop: het armstel vervalt mee
    const ob: Opbouw = { knopen: { r1: { plaats: { op: "heleRand" }, koppeling: { soort: "vast" } }, r2: { ouder: "r1", plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" } } }, armstellen: { a1: { soort: "ketting" } } };
    expect(vervaltArmstel({ modulair: { ...ZD.modulair!, zwenk: { opbouw: ob } } }, "r1")).toBe(true);
    for (const t of [nl, en]) expect(t["box.opbouwb.wegGevolgKaal"]).not.toMatch(/armstel|arm set/);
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
  it("een voorbeeld heet naar het voorbeeld, in de taal van de app: elk een andere naam (de titel en de naam van het bestand)", () => {
    const namen = (["nl", "en"] as const).flatMap((taal) =>
      VOORBEELDEN_OPBOUW.map((v) => {
        const naam = ({ nl, en }[taal] as Record<string, string>)[v.naam]!;
        const o = mag(ZD, { voorbeeld: voorbeeldIn(v.ontwerp(), naam, taal) });
        expect([o.naam, o.taal]).toEqual([naam, taal]);
        expect(o.papiersoorten!.find((p) => p.id === "p2")!.naam).toBe(taal === "nl" ? "Binnenpapier" : "Lining paper");
        expect(o.modulair).toEqual(v.ontwerp().modulair);
        return naam;
      }),
    );
    expect(new Set(namen).size).toBe(2 * VOORBEELDEN_OPBOUW.length);
  });
  it("een ontwerp van een andere basis is geen voorbeeld (`opbouwVoorbeeld`)", () => {
    expect(reden(ZD, { voorbeeld: voorbeeldRomp("ladetoren") })).toBe("weiger.opbouwVoorbeeld.reden");
  });
});

describe("BD4, KL5: de koppeling van een romp wijzigen", () => {
  it("BD5: links en rechts zijn een paar: de koppeling Los geldt voor allebei en de armstellen vervallen", () => {
    expect(paarVan(STANDAARD_OPBOUW, "zwenkLinks")).toBe("zwenkRechts");
    const los = mag(ZD, { opbouw: metKoppeling(ZD, "zwenkLinks", "los") });
    expect(opbouwStand(los).rompen.map((r) => r.koppeling)).toEqual(["los", "los"]);
    expect(opbouwVan(los).armstellen).toBeUndefined();
    const plan = berekenTemplate(los).modulair!.zwenk!;
    expect(plan.bakken.length).toBe(0);
    expect(plan.anderen?.map((a) => a.koppeling)).toEqual(["los", "los"]);
    // GG4: terug naar zwenk: elk een nieuw armstel ketting; de boom is weer de standaard en het veld verdwijnt
    expect(mag(los, { opbouw: metKoppeling(los, "zwenkRechts", "zwenk") }).modulair!.zwenk).toBeUndefined();
  });
  it("BD5: met de schakelaar uit wijzigt alleen de gekozen romp", () => {
    const uit = mag(ZD, { opbouw: metPaar(ZD, "zwenkLinks", false) });
    expect(heeftOpbouw(uit)).toBe(true);
    expect(rompStand(uit, "zwenkLinks")).toMatchObject({ paarKan: true });
    expect(rompStand(uit, "zwenkLinks")!.paar).toBeUndefined();
    const een = mag(uit, { opbouw: metKoppeling(uit, "zwenkLinks", "vast") });
    expect(opbouwStand(een).rompen.map((r) => r.koppeling)).toEqual(["vast", "zwenk"]);
    expect(opbouwVan(een).armstellen).toEqual({ a2: { soort: "ketting" } });
    // een paar kan alleen met dezelfde koppeling aan de overkant
    expect(paarKan(opbouwVan(een), "zwenkLinks")).toBeUndefined();
    expect(metPaar(een, "zwenkLinks", true)).toEqual(opbouwVan(een));
    // en weer aan: de standaard
    expect(mag(uit, { opbouw: metPaar(uit, "zwenkRechts", true) }).modulair!.zwenk).toBeUndefined();
  });
  it("KL3, FA9: de middenbak aan een armstel kan niet (`opbouwPlaats`); een romp die er niet is, verandert niets", () => {
    const o6 = doos6();
    expect(reden(o6, { opbouw: metKoppeling(o6, "r1", "zwenk") })).toBe("weiger.opbouwPlaats.reden");
    expect(mag(o6, { opbouw: metKoppeling(o6, "r1", "los") }).modulair!.zwenk!.opbouw!.knopen.r1!.koppeling).toEqual({ soort: "los" });
    expect(metKoppeling(o6, "r9", "los")).toEqual(opbouwVan(o6));
  });
});

describe("BD3, BD4: de plaats van een romp wijzigen", () => {
  it("ZO1: een bezette zone weigert (`opbouwZone`); naar een vrije zone gaat de romp, met haar naam (GG2) en haar inhoud", () => {
    const o6 = doos6();
    expect(reden(o6, { opbouw: metPlaats(o6, "r1", "links") })).toBe("weiger.opbouwZone.reden");
    expect(rompStand(o6, "r1")!.zones).toEqual([{ zone: "links", vrij: false }, { zone: "midden", vrij: true }, { zone: "rechts", vrij: false }, { zone: "heleRand", vrij: false }]);
    const zonder = mag(o6, { opbouw: haalWeg(o6, "zwenkRechts") });
    const rechts = mag(zonder, { opbouw: metPlaats(zonder, "r1", "rechts") });
    expect(opbouwStand(rechts).rompen.map((r) => [r.naam, r.zone])).toEqual([["zwenkLinks", "links"], ["r1", "rechts"]]);
    expect(rechts.modulair!.rompen!.r1!.ruimte.handvat).toEqual({ schot: 0 });
    expect(berekenTemplate(rechts).modulair!.zwenk!.anderen?.map((a) => a.romp)).toEqual(["r1"]);
  });
  it("BD5: een romp die verplaatst is, is niet meer gekoppeld; een zwenkbak naar het midden kan niet (`opbouwPlaats`)", () => {
    const een = mag(ZD, { opbouw: haalWeg(ZD, "zwenkRechts") });
    expect(reden(een, { opbouw: metPlaats(een, "zwenkLinks", "midden") })).toBe("weiger.opbouwPlaats.reden");
    const los = mag(ZD, { opbouw: metKoppeling(ZD, "zwenkLinks", "los") });
    const midden = mag(los, { opbouw: metPlaats(los, "zwenkLinks", "midden") });
    expect(opbouwVan(midden).knopen.zwenkLinks).toEqual({ plaats: { op: "midden" }, koppeling: { soort: "los" } });
    expect(opbouwVan(midden).knopen.zwenkRechts!.gelijkAan).toBeUndefined();
    // dezelfde zone: er verandert niets
    expect(metPlaats(ZD, "zwenkLinks", "links")).toBe(STANDAARD_OPBOUW);
  });
  it("GG2: een zwenkbak naar de andere kant houdt haar naam in het bestand en heet voor de gebruiker naar haar kant", () => {
    const een = mag(ZD, { opbouw: haalWeg(ZD, "zwenkRechts") });
    const rechts = mag(een, { opbouw: metPlaats(een, "zwenkLinks", "rechts") });
    expect(rompNaamVan(rechts, "zwenkLinks")).toEqual({ sleutel: "box.romp.zwenkRechts" });
    expect(rompNaamVan(ZD, "zwenkLinks")).toEqual({ sleutel: "box.romp.zwenkLinks" });
    expect(berekenTemplate(rechts).modulair!.zwenk!.bakken.map((b) => [b.romp, b.kant])).toEqual([["zwenkLinks", "rechts"]]);
  });
  it("GG2, HB9: een verplaatste zwenkbak geeft dezelfde doos en dezelfde stappen als de bak die daar hoort; alleen haar naam in het bestand is anders", () => {
    const een = mag(ZD, { opbouw: haalWeg(ZD, "zwenkRechts") });
    const verplaatst = mag(een, { opbouw: metPlaats(een, "zwenkLinks", "rechts") });
    const hoort = mag(ZD, { opbouw: haalWeg(ZD, "zwenkLinks") });
    // het deel van de linker bak heet in het bouwplan "zwenkbak" (RP5)
    const gelijk = (x: unknown) => JSON.parse(JSON.stringify(x).replaceAll("zwenkLinks", "zwenkRechts").replaceAll("zwenkbak", "zwenkRechts")) as unknown;
    const [a, b] = [berekenTemplate(verplaatst), berekenTemplate(hoort)];
    expect(gelijk(a)).toEqual(gelijk(b));
    expect(gelijk(handleidingStappen(verplaatst, a))).toEqual(gelijk(handleidingStappen(hoort, b)));
  });
  it("FA3, GG1: na verplaatsen staat links vóór rechts: een linker bak met een andere inhoud heeft Z, de rechter ZR (Zwenkbak rechts)", () => {
    const vol = doos6().modulair!.rompen!.zwenkLinks!.ruimte;
    /** Per romp haar plaats en de letter achter de code van haar bodem. */
    const letters = (o: Ontwerp) => {
      const r = berekenTemplate(metRompRuimte(o, "zwenkLinks", vol));
      const codes = r.karton.map((k) => k.code).filter((c) => /^AZ/.test(c));
      return opbouwStand(o).rompen.map((x, i) => [x.naam, x.zone, codes[i]]);
    };
    // een nieuwe bak op links, na het verplaatsen van de linker bak naar rechts
    const een = mag(ZD, { opbouw: haalWeg(ZD, "zwenkRechts") });
    const rechts = mag(een, { opbouw: metPlaats(een, "zwenkLinks", "rechts") });
    const twee = mag(rechts, { opbouw: voegRomp(rechts, { zone: "links", koppeling: "zwenk" }).opbouw });
    expect(letters(twee)).toEqual([["r1", "links", "AZ"], ["zwenkLinks", "rechts", "AZR"]]);
    // twee losse bakken: links naar het midden, rechts naar links, en het midden naar rechts
    let los = mag(ZD, { opbouw: metKoppeling(ZD, "zwenkLinks", "los") });
    for (const [n, z] of [["zwenkLinks", "midden"], ["zwenkRechts", "links"], ["zwenkLinks", "rechts"]] as const) los = mag(los, { opbouw: metPlaats(los, n, z) });
    expect(opbouwStand(los).rompen.map((x) => [x.naam, x.zone])).toEqual([["zwenkRechts", "links"], ["zwenkLinks", "rechts"]]);
  });
});

describe("BD4, OB5: een maat vastzetten of weer laten afleiden", () => {
  it("ZO3, ZO4, PA2: de lengte van de middenbak: 56 afgeleid; vastgezet op 70 volgen de bakken naast haar; null: weer afgeleid", () => {
    const o6 = doos6();
    expect(rompStand(o6, "r1")!.maten).toEqual({ Li: { waarde: 56, vrij: false }, Wi: { waarde: 150, vrij: false }, Hi: { waarde: 58, vrij: false } });
    const lang = mag(o6, { opbouw: metMaat(o6, "r1", "Li", 70) });
    expect(rompStand(lang, "r1")!.maten.Li).toEqual({ waarde: 70, vrij: true });
    expect([rompMaat(o6, "zwenkLinks")!.Li, rompMaat(lang, "zwenkLinks")!.Li]).toEqual([116.5, 109.5]);
    expect(mag(lang, { opbouw: metMaat(lang, "r1", "Li", null) }).modulair!.zwenk!.opbouw).toEqual(o6.modulair!.zwenk!.opbouw);
  });
  it("FA9: een maat die niet past, is een weigering: te klein, te groot, of de armen passen niet meer", () => {
    const o6 = doos6();
    expect(reden(o6, { opbouw: metMaat(o6, "r1", "Li", 20) })).toBe("weiger.opbouwMaatKlein.reden");
    expect(reden(o6, { opbouw: metMaat(o6, "r1", "Li", 400) })).toBe("weiger.opbouwMaat.reden");
    expect(reden(o6, { opbouw: metMaat(o6, "r1", "Li", 150) })).toBe("weiger.zwenkLengte.reden");
    expect(reden(o6, { opbouw: metMaat(o6, "r1", "Hi", 0) })).toBe("weiger.opbouwMaatKlein.reden");
    expect(reden(o6, { opbouw: metMaat(o6, "zwenkLinks", "Hi", 5) })).toBe("weiger.zwenkHoogte.reden");
    // een andere waarde die ook niet past, is een nieuwe fout
    const fout: Ontwerp = { ...o6, modulair: { ...o6.modulair!, zwenk: { ...o6.modulair!.zwenk!, opbouw: metMaat(o6, "r1", "Li", 400) } } };
    expect(reden(fout, { opbouw: metMaat(fout, "r1", "Li", 500) })).toBe("weiger.opbouwMaat.reden");
  });
  it("BD5, ZO5: de hoogte van een zwenkbak geldt voor het paar; de middenbak volgt de bakken naast haar", () => {
    const o6 = doos6();
    const laag = mag(o6, { opbouw: metMaat(o6, "zwenkLinks", "Hi", 50) });
    expect(["zwenkLinks", "zwenkRechts", "r1"].map((n) => rompMaat(laag, n)!.Hi)).toEqual([50, 50, 50]);
    const uit = mag(o6, { opbouw: metPaar(o6, "zwenkLinks", false) });
    const een = mag(uit, { opbouw: metMaat(uit, "zwenkLinks", "Hi", 50) });
    expect(["zwenkLinks", "zwenkRechts"].map((n) => rompMaat(een, n)!.Hi)).toEqual([50, 58]);
    // weer aan: de bak aan de overkant neemt de maten van deze bak over
    expect(rompMaat(mag(een, { opbouw: metPaar(een, "zwenkLinks", true) }), "zwenkRechts")!.Hi).toBe(50);
  });
  it("de breedte: een zwenkbak is zo breed als de doos (`opbouwMaatWi`); een vaste bak mag smaller, niet breder (`opbouwMaat`)", () => {
    const o6 = doos6();
    expect(rompStand(o6, "zwenkLinks")!.wiVast).toBe(true);
    expect(rompStand(o6, "r1")!.wiVast).toBe(false);
    expect(reden(o6, { opbouw: metMaat(o6, "zwenkLinks", "Wi", 100) })).toBe("weiger.opbouwMaatWi.reden");
    expect(reden(o6, { opbouw: metMaat(o6, "r1", "Wi", 200) })).toBe("weiger.opbouwMaat.reden");
    const smal = mag(o6, { opbouw: metMaat(o6, "r1", "Wi", 100) });
    expect(rompMaat(smal, "r1")).toEqual({ Li: 56, Wi: 100, Hi: 58 });
    expect(berekenTemplate(smal).meldingen).toEqual(berekenTemplate(o6).meldingen);
    // een bak met een vaste breedte kan niet aan een armstel
    const los = mag(ZD, { opbouw: metKoppeling(ZD, "zwenkLinks", "los") });
    const losSmal = mag(los, { opbouw: metMaat(los, "zwenkLinks", "Wi", 100) });
    expect(reden(losSmal, { opbouw: metKoppeling(losSmal, "zwenkLinks", "zwenk") })).toBe("weiger.opbouwMaatWi.reden");
  });
});

describe("BD4, AK7: het armstel van een romp", () => {
  it("de lagen, de breedte en de splitpen: de standaard van de werkwijze, of vastgezet (voor het paar); null: de standaard", () => {
    const o6 = doos6();
    expect(rompStand(o6, "zwenkLinks")!.armstel).toEqual({ lagen: { waarde: 2, vrij: false, min: 2, max: 4 }, breedte: { waarde: 15, vrij: false, min: 10, max: 25 }, splitpen: { waarde: 3, vrij: false, min: 2, max: 8 } });
    expect(rompStand(ZD, "zwenkLinks")!.armstel).toMatchObject({ lagen: { waarde: 3 }, splitpen: { waarde: 4 } });
    expect(rompStand(o6, "r1")!.armstel).toBeUndefined();
    const breed = mag(o6, { opbouw: metArmstel(o6, "zwenkLinks", "breedte", 20) });
    expect(opbouwVan(breed).armstellen).toEqual({ a1: { soort: "ketting", breedte: 20 }, a2: { soort: "ketting", breedte: 20 } });
    expect(berekenTemplate(breed).modulair!.zwenk!.bakken.map((b) => b.maten?.breedte)).toEqual([20, 20]);
    expect(rompStand(breed, "zwenkRechts")!.armstel!.breedte).toMatchObject({ waarde: 20, vrij: true });
    expect(mag(breed, { opbouw: metArmstel(breed, "zwenkRechts", "breedte", null) }).modulair!.zwenk!.opbouw).toEqual(o6.modulair!.zwenk!.opbouw);
    expect(berekenTemplate(mag(o6, { opbouw: metArmstel(o6, "zwenkLinks", "lagen", 4) })).modulair!.zwenk!.bakken[0]!.maten?.lagen).toBe(4);
  });
  it("FA9: een waarde buiten het kader is een weigering (`opbouwArmstelMaat`)", () => {
    const o6 = doos6();
    for (const [veld, fout] of [["breedte", 30], ["breedte", 9], ["lagen", 2.5], ["lagen", 5], ["splitpen", 1], ["splitpen", Number.NaN]] as const) expect(reden(o6, { opbouw: metArmstel(o6, "zwenkLinks", veld, fout) }), `${veld} ${fout}`).toBe("weiger.opbouwArmstelMaat.reden");
    // een romp zonder armstel: er verandert niets
    expect(metArmstel(o6, "r1", "breedte", 20)).toEqual(opbouwVan(o6));
  });
});

describe("BD6: de snelle keuzes", () => {
  it("Middenbak doet hetzelfde als + Romp op het midden met Vast; daarna is de keuze grijs", () => {
    expect(snelleKeuzes(ZD)[0]).toEqual({ id: "middenbak", kan: true });
    expect(snel(ZD, "middenbak")).toEqual(voegRomp(ZD, { zone: "midden", koppeling: "vast" }));
    const o = mag(doos6Kaal(), { opbouw: null });
    expect(mag(o, { opbouw: snel(o, "middenbak").opbouw }).modulair!.zwenk!.opbouw).toEqual(doos6().modulair!.zwenk!.opbouw);
    expect(snelleKeuzes(doos6())[0]).toEqual({ id: "middenbak", kan: false, reden: "midden" });
  });
});

describe("MO3: het handvat op een doorlopend schot van een romp op de rand", () => {
  it("de keuze staat in de ruimte van de romp; de uitsteek 25 tot en met 80 (standaard 40); null: het schot zonder handvat", () => {
    const o6 = doos6();
    expect(rompStand(o6, "r1")!.handvat).toEqual({ kan: true, schotten: 1, aan: true, schot: 0, uitsteek: { waarde: 40, vrij: false, min: 25, max: 80 } });
    const hoog = mag(o6, { handvat: { romp: "r1", keuze: { schot: 0, uitsteek: 60 } } });
    expect(hoog.modulair!.rompen!.r1!.ruimte.handvat).toEqual({ schot: 0, uitsteek: 60 });
    expect(rompStand(hoog, "r1")!.handvat.uitsteek).toMatchObject({ waarde: 60, vrij: true });
    expect(hoog.modulair!.zwenk).toEqual(o6.modulair!.zwenk);
    const zonder = mag(hoog, { handvat: { romp: "r1", keuze: null } });
    expect(zonder.modulair!.rompen!.r1!.ruimte.handvat).toBeUndefined();
    expect(rompStand(zonder, "r1")!.handvat).toMatchObject({ kan: true, aan: false });
    expect(mag(zonder, { handvat: { romp: "r1", keuze: { schot: 0 } } }).modulair!.rompen!.r1).toEqual(o6.modulair!.rompen!.r1);
    // het bestand leest en schrijft de keuze
    const terug = leesOntwerp(schrijfOntwerp(hoog));
    expect(terug.ok && terug.ontwerp.modulair!.rompen!.r1!.ruimte.handvat).toEqual({ schot: 0, uitsteek: 60 });
  });
  it("FA9: de uitsteek buiten 25–80 (`handvatUitsteek`), een schot dat er niet is (`handvatSchot`), de doos zelf (`opbouwPlaats`)", () => {
    const o6 = doos6();
    for (const u of [24, 81, Number.NaN]) expect(reden(o6, { handvat: { romp: "r1", keuze: { schot: 0, uitsteek: u } } })).toBe("weiger.handvatUitsteek.reden");
    expect(reden(o6, { handvat: { romp: "r1", keuze: { schot: 1 } } })).toBe("weiger.handvatSchot.reden");
    expect(reden(doos6Kaal(), { handvat: { romp: "r1", keuze: { schot: 0 } } })).toBe("weiger.handvatSchot.reden");
    expect(rompStand(doos6Kaal(), "r1")!.handvat).toMatchObject({ kan: false, schotten: 0 });
    expect(reden(o6, { handvat: { romp: "bak", keuze: { schot: 0 } } })).toBe("weiger.opbouwPlaats.reden");
  });
  it("de standaardopbouw bouwt geen handvatschot (`handvatOpbouw`); een bak smaller dan 50 weigert de controle (`handvatSmal`)", () => {
    expect(reden(ZD, { handvat: { romp: "zwenkLinks", keuze: { schot: 0 } } })).toBe("weiger.handvatOpbouw.reden");
    expect(mag(ZD, { handvat: { romp: "zwenkLinks", keuze: null } })).toBe(ZD);
    const zonder = mag(doos6(), { handvat: { romp: "r1", keuze: null } });
    const smal: Ontwerp = { ...zonder, parameters: { ...zonder.parameters, Wi: { ...zonder.parameters.Wi!, waarde: 44 } } };
    expect(reden(smal, { handvat: { romp: "r1", keuze: { schot: 0 } } })).toBe("weiger.handvatSmal.reden");
  });
});

describe("OU1: de zwenkdoos van nu verandert niet", () => {
  it("BD4: de stand van een romp van de standaard: een paar, de maten afgeleid, geen handvat; de doos heeft geen stand", () => {
    expect(rompStand(ZD, "zwenkLinks")).toMatchObject({ zone: "links", koppeling: "zwenk", paar: "zwenkRechts", paarKan: true, maten: { Li: { waarde: 117, vrij: false }, Hi: { waarde: 38, vrij: false } }, wiVast: true, handvat: { kan: false, aan: false } });
    expect(rompStand(ZD, "bak")).toBeUndefined();
    expect(rompStand(ZD, "r9")).toBeUndefined();
    expect(ZD.modulair!.zwenk).toBeUndefined();
  });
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
