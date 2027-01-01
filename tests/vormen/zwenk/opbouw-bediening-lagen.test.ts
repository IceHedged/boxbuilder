// 27.35 BD1, BD3–BD8, OB3, OB6, OB8, ZO6, ZO7, AK3, AK4, AT1, AT4, MO5 (0.9.12, fase E): de bediening van meer lagen, van
// de romp onder de doos en van een trap: de zuivere bewerkingen achter het venster Opbouw, door `pasToe`.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { isWeigering, pasToe, type Gereedschap } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { rompRuimte, rompSoorten } from "../../../src/boxbuilder/kern/modulair/rompen";
import { schuiven } from "../../../src/boxbuilder/kern/modulair/schuiven";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { rompNaamVan } from "../../../src/boxbuilder/vormen/zwenk/namen";
import { opbouwVan, trapLeden } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { haalWeg, koppelingKan, opbouwStand, vervalt, voegRomp, zoneKeuzes, type OpbouwWijziging } from "../../../src/boxbuilder/vormen/zwenk/opbouw-bediening";
import { metOnderHoogte, onderStand, ouderInfo, ouderKeuze, plaatsVlakken } from "../../../src/boxbuilder/vormen/zwenk/opbouw-lagen";
import { metArmstel, metKorter, metMaat, metPaar, metPlaats, paarKan, rompStand, sleepDoelen, snel, snelleKeuzes } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { doos4, doos4Boven, doos5, doos6Kaal, ladevakOnder, metMaten, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaat, rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const ZD = voorbeeldRomp("zwenk");
const doe = (o: Ontwerp, w: OpbouwWijziging) => pasToe(o, { soort: "zwenk", ...w } as Gereedschap, "");
const mag = (o: Ontwerp, w: OpbouwWijziging): Ontwerp => {
  const uit = doe(o, w);
  if (isWeigering(uit)) throw new Error(`${uit.reden} ${JSON.stringify(uit.waarden)}`);
  return uit;
};
const reden = (o: Ontwerp, w: OpbouwWijziging): string => {
  const uit = doe(o, w);
  return isWeigering(uit) ? uit.reden.slice(7, -6) : "";
};
const T = nl as Record<string, string>;
const naam = (o: Ontwerp, romp: string): string => {
  const n = rompNaamVan(o, romp);
  return n ? T[n.sleutel]!.replace("{n}", String(n.nummer ?? "")) : "Doos";
};
/** Een lege doos zonder iets op de rand, met boren. */
const kaal = (Li = 240) => metMaten({ Li, Wi: 120, Hi: 50, hb: 30 }, { knopen: {} });
const gebouwd = (o: Ontwerp) => berekenTemplate(o).modulair!.zwenk!;

describe("BD1, ZO6, OB3: een romp op een andere romp", () => {
  it("ZO6: op een zwenkbak kan alleen de hele rand, met elke koppeling; op de hele rand van de doos geen zwenkbak", () => {
    const info = ouderInfo(opbouwVan(ZD), "zwenkLinks");
    expect(info).toEqual({ zwenkt: true, kant: true, bakje: false });
    expect(zoneKeuzes(ZD, "zwenkLinks")).toEqual([{ zone: "links", vrij: false, niet: true }, { zone: "midden", vrij: false, niet: true }, { zone: "rechts", vrij: false, niet: true }, { zone: "heleRand", vrij: true }]);
    expect((["vast", "los", "zwenk"] as const).map((k) => koppelingKan("heleRand", k, info))).toEqual([true, true, true]);
    expect(koppelingKan("links", "vast", info)).toBe(false);
    expect(koppelingKan("heleRand", "zwenk")).toBe(false);
    expect(reden(ZD, { opbouw: voegRomp(ZD, { zone: "links", koppeling: "vast", ouder: "zwenkLinks" }).opbouw })).toBe("opbouwPlaats");
  });
  it("een zwenkbak op een zwenkbak heet r1, krijgt een eigen ketting met de velden van die eronder en wordt gebouwd; BD5: de tweede is haar paar", () => {
    const o6 = doos6Kaal();
    const breed = mag(o6, { opbouw: metArmstel(o6, "zwenkLinks", "breedte", 14) });
    const een = voegRomp(breed, { zone: "heleRand", koppeling: "zwenk", ouder: "zwenkLinks" });
    expect([een.naam, een.opbouw.knopen[een.naam]]).toEqual(["r2", { ouder: "zwenkLinks", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a3" } }]);
    expect(een.opbouw.armstellen!.a3).toEqual({ soort: "ketting", breedte: 14 });
    const o = mag(breed, { opbouw: een.opbouw });
    const twee = mag(o, { opbouw: voegRomp(o, { zone: "heleRand", koppeling: "zwenk", ouder: "zwenkRechts" }).opbouw });
    expect([opbouwVan(twee).knopen.r2!.gelijkAan, opbouwVan(twee).knopen.r3!.gelijkAan]).toEqual(["r3", "r2"]);
    expect(gebouwd(twee).bakken.map((b) => b.romp)).toEqual(["zwenkLinks", "zwenkRechts", "r2", "r3"]);
    const terug = leesOntwerp(schrijfOntwerp(twee));
    expect(terug.ok && terug.ontwerp.modulair!.zwenk!.opbouw).toEqual(opbouwVan(twee));
  });
  it("OB3: op laag 4 kan niets meer staan (`laag`); op een bakje van een trap ook niet; de romp onder de doos: dan is de doos de ouder", () => {
    const o5 = doos5();
    expect(ouderKeuze(o5, null)).toEqual({ ouder: "bak" });
    expect(ouderKeuze(o5, "r2")).toEqual({ ouder: "r2" });
    expect(ouderKeuze(o5, "r4")).toEqual({ ouder: "r4", reden: "laag" });
    expect(ouderKeuze(o5, "r6")).toEqual({ ouder: "bak" });
    expect(reden(o5, { opbouw: voegRomp(o5, { zone: "heleRand", koppeling: "vast", ouder: "r4" }).opbouw })).toBe("opbouwLaag");
    const p = proefstukTrap();
    expect(ouderKeuze(p, "r3")).toEqual({ ouder: "r3", reden: "bakje" });
    expect(reden(p, { opbouw: voegRomp(p, { zone: "heleRand", koppeling: "vast", ouder: "r3" }).opbouw })).toBe("opbouwPlaats");
  });
  it("BD1: de boom: elke romp vóór wat op haar staat, met inspringing; OB8: de romp eronder en de doos vooraan", () => {
    const rijen = (o: Ontwerp) => opbouwStand(o).rompen.map((r) => `${"  ".repeat(r.inspring)}${naam(o, r.naam)}${r.soort ? ` (${r.soort})` : ""}`);
    expect(rijen(ZD)).toEqual(["Zwenkbak links", "Zwenkbak rechts"]);
    expect(rijen(doos4())).toEqual(["Ladevak (onder)", "  Doos (doos)", "    Zwenkbak links", "      Zwenkbak links, laag 2", "    Zwenkbak rechts", "      Zwenkbak rechts, laag 2", "    Middenbak"]);
    expect(rijen(proefstukTrap())).toEqual([1, 2, 3].map((n) => `Bakje ${n} van de trap (bakje)`));
  });
  it("BD1: de vrije plaatsen in 3D: vlakken op de rand van de ouder, samen zo lang als zij", () => {
    const [a, b, c] = plaatsVlakken(ZD, "bak", ["links", "midden", "rechts", "heleRand"]);
    expect([a!.id, c!.id]).toEqual(["plaats:bak:links", "plaats:bak:rechts"]);
    const doos = rompMaten(ZD).rompen[0]!.bak.bekleed;
    expect(c!.max[0] - a!.min[0]).toBeCloseTo(doos.lengte - 2, 6);
    expect(b!.min[1]).toBeCloseTo(doos.hoogte + 0.5, 6);
    const bak = rompMaten(ZD).rompen[1]!;
    expect(plaatsVlakken(ZD, "zwenkLinks", ["heleRand"])[0]!.min[1]).toBeCloseTo(bak.y + bak.bak.bekleed.hoogte + 0.5, 6);
    expect(plaatsVlakken(ZD, "r9", ["heleRand"])).toEqual([]);
  });
});

describe("BD3: slepen naar een andere ouder", () => {
  it("alles wat eraan hangt, gaat mee; ZO7: korter vervalt buiten een bak; de paren per laag gaan los", () => {
    const o = mag(doos4Boven(), { opbouw: haalWeg(doos4Boven(), "r1") });
    const zonderRechts = mag(o, { opbouw: haalWeg(o, "zwenkRechts") });
    const vast = mag(zonderRechts, { opbouw: metPlaats(zonderRechts, "zwenkLinks", "rechts") });
    expect(opbouwStand(vast).rompen.map((r) => [r.naam, r.zone, r.inspring])).toEqual([["zwenkLinks", "rechts", 0], ["r2", "heleRand", 1]]);
    expect(naam(vast, "r2")).toBe("Zwenkbak rechts, laag 2");
    // de bovenste bak van de linker stapel naar de vrije kant van de doos
    const van = mag(zonderRechts, { opbouw: metKorter(zonderRechts, "r2", 10) });
    const los = mag(van, { opbouw: metPlaats(van, "r2", "rechts", "bak") });
    expect(opbouwVan(los).knopen.r2).toEqual({ plaats: { op: "rechts" }, koppeling: { soort: "zwenk", armstel: "a3" } });
    expect(rompRuimte(los, "r2")).toEqual(rompRuimte(o, "r2"));
    expect(gebouwd(los).bakken.map((b) => [b.romp, b.kant])).toEqual([["zwenkLinks", "links"], ["r2", "rechts"]]);
  });
  it("de doelen: de andere zones van haar ouder, en de vrije plaatsen op de andere rompen; niet op zichzelf; een te diepe plaats is grijs (OB3)", () => {
    const o4 = doos4Boven();
    expect(sleepDoelen(o4, "zwenkLinks").filter((d) => d.ouder === "bak")).toEqual([{ ouder: "bak", zone: "midden", reden: "bezet" }, { ouder: "bak", zone: "rechts", reden: "bezet" }, { ouder: "bak", zone: "heleRand", reden: "bezet" }]);
    expect(sleepDoelen(o4, "zwenkLinks").some((d) => d.ouder === "zwenkLinks" || d.ouder === "r2")).toBe(false);
    // een zwenkbak kan links en rechts op de middenbak en op de hele rand van een zwenkbak
    expect(sleepDoelen(o4, "r2")).toEqual([{ ouder: "r1", zone: "links" }, { ouder: "r1", zone: "rechts" }, { ouder: "r3", zone: "heleRand" }]);
    const een = mag(o4, { opbouw: haalWeg(o4, "r3") });
    expect(sleepDoelen(een, "r2")).toContainEqual({ ouder: "zwenkRechts", zone: "heleRand" });
    const naar = mag(een, { opbouw: metPlaats(een, "r2", "heleRand", "zwenkRechts") });
    expect(opbouwVan(naar).knopen.r2!.ouder).toBe("zwenkRechts");
    expect(opbouwVan(naar).knopen.r2!.gelijkAan).toBeUndefined();
    // doos 5: een vaste middenbak kan nergens op een zwenkbak zonder romp boven laag 4
    expect(sleepDoelen(doos5(), "r1").filter((d) => d.ouder !== "bak")).toEqual([{ ouder: "r4", zone: "heleRand", reden: "laag" }, { ouder: "r5", zone: "heleRand", reden: "laag" }]);
    expect(sleepDoelen(doos5(), "r6")).toEqual([]);
    expect(sleepDoelen(proefstukTrap(), "r1")).toEqual([]);
  });
});

describe("BD6: de snelle keuzes", () => {
  it("de keuzes met hun reden (de kap: opbouw-bediening-kap.test.ts)", () => {
    expect(snelleKeuzes(ZD)).toEqual([{ id: "middenbak", kan: true }, { id: "laagErbij", kan: true }, { id: "trap", kan: false, reden: "heleRand" }, { id: "kap", kan: false, reden: "ketting" }, { id: "ladevak", kan: true }, { id: "ladekast", kan: true }]);
    expect(snelleKeuzes(doos5()).map((s) => s.reden ?? (s.aan ? "aan" : ""))).toEqual(["midden", "laag", "heleRand", "ketting", "", "aan"]);
    expect(snelleKeuzes(kaal()).map((s) => s.reden ?? "")).toEqual(["", "geenZwenk", "", "", "", ""]);
  });
  it("Laag erbij: links en rechts samen, per laag een paar (BD5); nog een keer: laag 3; de maten van de laag eronder (korter)", () => {
    const o6 = metMaten({ Li: 360, Wi: 180, Hi: 40, hb: 40 }, opbouwVan(doos6Kaal()));
    const smal = mag(o6, { opbouw: metArmstel(o6, "zwenkLinks", "breedte", 12) });
    const twee = mag(smal, { opbouw: snel(smal, "laagErbij").opbouw });
    expect(opbouwStand(twee).rompen.map((r) => naam(twee, r.naam))).toEqual(["Zwenkbak links", "Zwenkbak links, laag 2", "Zwenkbak rechts", "Zwenkbak rechts, laag 2", "Middenbak"]);
    const kort = mag(twee, { opbouw: metKorter(twee, "r2", 15) });
    expect([rompMaat(kort, "r2")!.Li, rompMaat(kort, "r3")!.Li]).toEqual([131.5, 131.5]);
    const drie = mag(kort, { opbouw: snel(kort, "laagErbij").opbouw });
    expect([rompMaat(drie, "r4")!.Li, rompMaat(drie, "r5")!.Li]).toEqual([116.5, 116.5]);
    expect(paarKan(opbouwVan(drie), "r4")).toBe("r5");
    expect(opbouwVan(drie).knopen.r5!.gelijkAan).toBe("r4");
    expect(berekenTemplate(drie).meldingen.map((m) => m.code).filter((c) => !/Kantelt/.test(c))).toEqual([]);
    // ZO5: de middenbak volgt de drie lagen
    expect(rompMaat(drie, "r1")!.Hi).toBeCloseTo(3 * 40.2 - 2.2, 6);
  });
  it("Laag erbij op een bak met een klep: de kern weigert met haar reden (MO2)", () => {
    const o4 = doos4();
    expect(reden(o4, { opbouw: snel(o4, "laagErbij").opbouw })).toBe("klepOnderRomp");
  });
  it("OB8: Zet eronder: een ladevak met zijn lade, een ladekast met 3 rijen, en weer weg: het ontwerp van daarvoor", () => {
    const vak = mag(ZD, { onder: "ladevak" });
    expect(onderStand(vak)).toEqual({ naam: "r1", soort: "ladevak", rijen: 1, Hi: { waarde: 42, vrij: false } });
    expect(gebouwd(vak).onder!.hoogte).toBeCloseTo(44.2, 6);
    expect(vak.modulair!.rompen!.r1!.ruimte.inhoud["0.0"]![0]!.module).toEqual({ soort: "lade", kant: "voor" });
    const kast = mag(vak, { onder: "ladekast" });
    expect(onderStand(kast)).toEqual({ naam: "r1", soort: "ladekast", rijen: 3, Hi: { waarde: 130, vrij: false } });
    expect(mag(kast, { onder: null })).toEqual(ZD);
    expect(vervalt(kast, "r1")).toEqual(["r1"]);
    // OB3: met 4 lagen op de doos kan er niets meer onder
    const o5 = mag(doos5(), { onder: null });
    const diep = { ...o5, modulair: { ...o5.modulair!, zwenk: { ...o5.modulair!.zwenk!, opbouw: voegRomp(o5, { zone: "heleRand", koppeling: "los", ouder: "r4" }).opbouw } } };
    expect(snelleKeuzes(diep).find((s) => s.id === "ladevak")).toEqual({ id: "ladevak", kan: false, reden: "laag" });
    expect(reden(diep, { onder: "ladevak" })).toBe("opbouwLaag");
  });
  it("Trap: 3 bakjes aan één armstel op de hele rand van de doos: de boom van het proefstuk", () => {
    const o = mag(kaal(), { opbouw: snel(kaal(), "trap").opbouw });
    expect(opbouwVan(o)).toEqual(opbouwVan(proefstukTrap()));
    expect(gebouwd(o).trappen!.length).toBe(1);
    // de standaarddoos is te kort: de reden en de kleinste lengte
    expect(reden(kaal(200), { opbouw: snel(kaal(200), "trap").opbouw })).toBe("trapLengte");
  });
});

describe("BD4, MO5: de romp onder de doos", () => {
  it("de rijen: de hoogte volgt zolang zij niet vastgezet is; de lades die blijven, houden hun greep", () => {
    const vak = ladevakOnder();
    const n = onderStand(vak)!.naam;
    const knop = structuredClone(vak);
    (knop.modulair!.rompen![n]!.ruimte.inhoud["0.0"]![0]!.module as { greep?: string }).greep = "knop";
    const twee = mag(knop, { rijen: 2 });
    expect(onderStand(twee)).toMatchObject({ soort: "ladekast", rijen: 2, Hi: { waarde: 86.5, vrij: false } });
    expect(twee.modulair!.rompen![n]!.ruimte.inhoud["0.0"]!.map((x) => (x.module as { greep?: string }).greep)).toEqual(["knop", undefined]);
    expect(mag(twee, { rijen: 1 })).toEqual(knop);
    expect(gebouwd(twee).onder!.hoogte).toBeCloseTo(88.7, 6);
    const vast = mag(twee, { opbouw: opbouwVan(metOnderHoogte(twee, 110)) });
    expect(onderStand(mag(vast, { rijen: 3 }))!.Hi).toEqual({ waarde: 110, vrij: true });
    for (const fout of [0, 7, 1.5, Number.NaN]) expect(reden(vak, { rijen: fout })).toBe("opbouwRijenAantal");
  });
  it("FA9, LC6: een hoogte waar de lades niet in passen, is een weigering met de kleinste hoogte; die hoogte past", () => {
    const kast = mag(ladevakOnder(), { onder: "ladekast" });
    const uit = doe(kast, { opbouw: opbouwVan(metOnderHoogte(kast, 40)) });
    if (!isWeigering(uit)) throw new Error("geen weigering");
    expect(uit.reden).toBe("weiger.opbouwRijen.reden");
    const min = Number(uit.waarden!.min);
    const past = mag(kast, { opbouw: opbouwVan(metOnderHoogte(kast, min)) });
    expect(berekenTemplate(past).meldingen.filter((m) => m.code.startsWith("kader-"))).toEqual([]);
    expect(reden(kast, { opbouw: opbouwVan(metOnderHoogte(kast, min - 0.5)) })).toBe("opbouwRijen");
    expect(reden(kast, { opbouw: opbouwVan(metOnderHoogte(kast, 0)) })).toBe("opbouwMaatKlein");
  });
});

describe("BD4, BD5, ZO7, AK3, AK4: een bak op een bak", () => {
  it("korter geldt voor het paar; 0: even lang; een negatieve waarde is een weigering; een te korte bak weigert de kern", () => {
    const o4 = doos4Boven();
    expect(rompStand(o4, "r2")).toMatchObject({ paar: "r3", korter: { waarde: 0, vrij: false, uit: false }, zones: [{ niet: true }, { niet: true }, { niet: true }, { zone: "heleRand", vrij: true }] });
    expect(rompStand(o4, "zwenkLinks")!.korter).toBeUndefined();
    const kort = mag(o4, { opbouw: metKorter(o4, "r2", 10) });
    expect([opbouwVan(kort).knopen.r2!.korter, opbouwVan(kort).knopen.r3!.korter]).toEqual([10, 10]);
    expect(mag(kort, { opbouw: metKorter(kort, "r3", 0) })).toEqual(o4);
    expect(reden(o4, { opbouw: metKorter(o4, "r2", -5) })).toBe("opbouwMaatKlein");
    expect(reden(o4, { opbouw: metKorter(o4, "r2", 80) })).toMatch(/^(zwenkLengte|armstelPlaats|armstelPlaatsVast|opbouwMaatKlein)$/);
    const los = mag(kort, { opbouw: metPaar(kort, "r2", false) });
    const anders = mag(los, { opbouw: metKorter(los, "r2", 0) });
    expect(opbouwVan(mag(anders, { opbouw: metPaar(anders, "r2", true) })).knopen.r3!.korter).toBeUndefined();
  });
  it("AK3, AK4: de verschuiving en de armen verder naar buiten zijn een uitkomst, gelijk aan wat de kern bouwt", () => {
    for (const o of [doos4(), doos5(), mag(doos4(), { opbouw: metArmstel(doos4(), "r2", "breedte", 15) })]) {
      for (const b of gebouwd(o).bakken) {
        const plek = rompStand(o, b.romp)!.armplaats;
        expect([plek?.schuif ?? 0, plek?.buiten ?? 0], b.romp).toEqual([b.maten!.schuif ?? 0, b.maten!.buiten ?? 0]);
      }
    }
    // (doos 4 heeft armen van 14: alle in één vlak, zonder verschuiving; met 15 liggen die van laag 2 verder naar buiten)
    expect(rompStand(doos4(), "r2")!.armplaats).toBeUndefined();
    expect(rompStand(mag(doos4(), { opbouw: metArmstel(doos4(), "r2", "breedte", 15) }), "r2")!.armplaats!.buiten).toBeCloseTo(4.4, 6);
  });
});

describe("BD4, AT1, AT4: de trap", () => {
  const p = proefstukTrap();
  it("het aantal bakjes 2 tot en met 4; een bakje erbij heeft dezelfde inhoud en staat bovenop", () => {
    expect(rompStand(p, "r2")).toMatchObject({ trap: { aantal: { waarde: 3, min: 2, max: 4 }, openHoek: { waarde: 100, vrij: false, min: 90, max: 120 } }, handvat: { kan: false } });
    const twee = mag(p, { trap: { romp: "r2", aantal: 2 } });
    expect(Object.keys(opbouwVan(twee).knopen)).toEqual(["r1", "r2"]);
    for (const fout of [1, 5, 2.5]) expect(reden(p, { trap: { romp: "r1", aantal: fout } })).toBe("trapAantal");
  });
  it("een maat, de breedte van de strip en de open hoek gelden voor alle bakjes", () => {
    const lang = mag(kaal(260), { opbouw: snel(kaal(260), "trap").opbouw });
    const hoog = mag(lang, { opbouw: metMaat(lang, "r2", "Hi", 32) });
    expect(["r1", "r2", "r3"].map((n) => rompMaat(hoog, n)!.Hi)).toEqual([32, 32, 32]);
    const hoek = mag(p, { opbouw: metArmstel(p, "r3", "openHoek", 110) });
    expect(opbouwVan(hoek).armstellen).toEqual({ a1: { soort: "trap", openHoek: 110 } });
    expect(gebouwd(hoek).trappen![0]!.beta).toBeCloseTo(110, 6);
    expect(mag(hoek, { opbouw: metArmstel(hoek, "r1", "openHoek", null) })).toEqual(p);
    expect(reden(p, { opbouw: metArmstel(p, "r1", "openHoek", 130) })).toBe("trapHoek");
  });
  it("wat de gebruiker in één bakje zet, komt in elk bakje: de bakjes blijven één soort", () => {
    const lade = pasToe(p, { soort: "lade", kant: "rechts" }, "r2~0.0.0");
    if (isWeigering(lade)) throw new Error(lade.reden);
    expect(["r1", "r2", "r3"].map((n) => rompRuimte(lade, n).inhoud["0.0"]![0]!.module?.soort)).toEqual(["lade", "lade", "lade"]);
    expect(rompSoorten(lade).map((s) => s.rompen)).toEqual([["bak"], ["r1", "r2", "r3"]]);
    const vier = doe(lade, { trap: { romp: "r1", aantal: 4 } });
    if (isWeigering(vier)) expect(vier.reden).not.toBe("weiger.trapGelijk.reden");
    else expect(rompRuimte(vier, trapLeden(opbouwVan(vier), "r1")[3]!)).toEqual(rompRuimte(lade, "r1"));
    // BD7: elk bakje noemt zijn plaats in de schuiven
    expect(schuiven(lade, berekenTemplate(lade)).map((s) => naam(lade, ["r1", "r2", "r3"].find((n) => s.id.startsWith(n))!))).toEqual([1, 2, 3].map((n) => `Bakje ${n} van de trap`));
  });
  it("OB6: een bakje weghalen haalt de hele trap weg, met haar armstel", () => {
    expect(vervalt(p, "r2")).toEqual(["r1", "r2", "r3"]);
    expect(opbouwVan(mag(p, { opbouw: haalWeg(p, "r2") }))).toEqual({ knopen: {} });
  });
});

it("BD7: de schuiven van doos 4 en doos 5 noemen hun romp", () => {
  const namen = (o: Ontwerp) => schuiven(o, berekenTemplate(o)).map((s) => `${T[s.romp!.sleutel]!.replace("{n}", String(s.romp!.nummer ?? ""))}${s.sleutel === "box.schuif.romp" ? "" : ` · ${T[s.sleutel]}${s.nummer ? ` ${s.nummer}` : ""}`}`);
  expect(namen(doos4())).toEqual(["Zwenkbak links", "Zwenkbak rechts", "Zwenkbak links, laag 2", "Zwenkbak rechts, laag 2", "Zwenkbak links, laag 2 · Klep", "Zwenkbak rechts, laag 2 · Klep", "Ladevak · Lade"]);
  expect(namen(doos5()).slice(-4)).toEqual(["Middenbak · Dekseltje", "Ladekast · Lade 1", "Ladekast · Lade 2", "Ladekast · Lade 3"]);
});

it("BD8, ET5: elke weigering van deze bediening heeft een reden en een remedie, in beide talen", () => {
  for (const code of ["opbouwLaag", "opbouwRijen", "opbouwRijenAantal", "trapAantal", "trapHoek", "trapLengte", "trapGelijk", "opbouwTrap", "armstelPlaats", "armstelPlaatsVast", "opbouwOnderDicht", "klepOnderRomp"])
    for (const t of [nl, en] as Record<string, string>[]) for (const x of ["reden", "remedie"]) expect(t[`weiger.${code}.${x}`], `${code} ${x}`).toBeTruthy();
});
