// 27.35 FA22, FA23 (0.9.12): het handvat langs de lange of de korte zijde van een bak, en de vakken tot 1 : 10 in een romp op
// de rand van een opbouw (besluiten van de gebruiker bij STOP 2). Het geval: doos 6, de lege middenbak van 56 × 150.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { bewerk, controleer, gelijkeIndeling, sleepSchot, vakMaten, vakRechthoeken, varianten } from "../../../src/boxbuilder/kern/bouwstenen/vakindeling";
import type { Niveau, Ruimte } from "../../../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { vakregelsVan, zetVakindeling } from "../../../src/boxbuilder/kern/modulair/plaats";
import { metRompRuimte, rompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp, Vakindeling } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import type { OpbouwWijziging } from "../../../src/boxbuilder/vormen/zwenk/opbouw-bediening";
import { handvatVervalt } from "../../../src/boxbuilder/vormen/zwenk/handvat-vraag";
import { handvatKanten, kantNu, WAND, type HandvatKant } from "../../../src/boxbuilder/vormen/zwenk/opbouw-handvat";
import { rompStand } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { doos6, doos6Kaal, ladevakOnder, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { metMiddenbak } from "../../helpers/zwenk-modules";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x;
const pas = (o: Ontwerp, w: OpbouwWijziging) => pasToe(o, { soort: "zwenk", ...w } as Gereedschap, "");
const mag = (x: Ontwerp | Weigering): Ontwerp => {
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const zet = (o: Ontwerp, kant: HandvatKant, zonder: string[] = [], uitsteek?: number) => pas(o, { handvat: { romp: "r1", kant, zonder, keuze: { schot: 0, ...(uitsteek !== undefined ? { uitsteek } : {}) } } });
const ruimte = (o: Ontwerp): Ruimte => rompRuimte(o, "r1");
const vervalt = (o: Ontwerp, kant: HandvatKant) => handvatVervalt(o, "r1", kant);
const metVakken = (vakindeling: Vakindeling, inhoud: Ruimte["inhoud"] = {}, o = doos6Kaal()): Ontwerp => metRompRuimte(o, "r1", { vakindeling, inhoud });
const KLEP: Niveau[] = [{ dek: { soort: "klep" } }] as Niveau[];
/** De lengte van het handvatschot in de doos langs x (Li) en z (Wi). */
const schotMaat = (o: Ontwerp) => {
  const hv = berekenTemplate(o).blokken.filter((b) => b.id.startsWith("r1~HV"));
  const maat = (i: 0 | 2) => Math.max(...hv.map((b) => b.max[i])) - Math.min(...hv.map((b) => b.min[i]));
  return hv.length ? [maat(0), maat(2)] : [];
};

describe("FA23: in een romp op de rand van een opbouw mag een vak 1 : 10 zijn", () => {
  const o = doos6Kaal();
  const seg = berekenTemplate(o).segmenten.r1!;
  const lijst = (x: Ontwerp, n: number) => varianten(n, seg.netto, seg.maten.ts, vakregelsVan(x, "r1"));
  it("alleen die romp: niet de doos, de standaardopbouw, de romp onder de doos of een andere basis; een grotere vmax gaat voor, vmin blijft 20", () => {
    expect(vakregelsVan(o, "r1")).toEqual({ vmin: 20, vmax: 10, eigen: true });
    expect(vakregelsVan(o, "r1~0.0.0")).toMatchObject({ vmax: 10 });
    expect(vakregelsVan(o, "zwenkLinks")).toMatchObject({ vmax: 10 });
    expect(vakregelsVan(o, "bak")).toEqual({ vmin: 20, vmax: 4, eigen: false });
    expect(vakregelsVan(voorbeeldRomp("zwenk"), "zwenkLinks")).toEqual({ vmin: 20, vmax: 4, eigen: false });
    const onder = ladevakOnder();
    expect(vakregelsVan(onder, onder.modulair!.zwenk!.opbouw!.onder!)).toMatchObject({ vmax: 4, eigen: false });
    expect(vakregelsVan(voorbeeldRomp("toren"), "laag2")).toMatchObject({ vmax: 4, eigen: false });
    const met = (vmax: number): Ontwerp => ({ ...o, instellingen: { ...o.instellingen, vmax } });
    expect(vakregelsVan(met(12), "r1").vmax).toBe(12);
    expect(vakregelsVan(met(3), "r1").vmax).toBe(10);
    expect(vakregelsVan(met(3), "bak").vmax).toBe(3);
  });
  it("twee vakken in de lege middenbak: ook de indeling met het schot over de lange zijde; met 1 : 4 was zij er niet", () => {
    const lang = (v: ReturnType<typeof lijst>[number]) => v.maten.rijen.flatMap((r) => r.vakken.map((k) => Math.max(k, r.maat))).every((m) => m > 140) && v.score > 0;
    expect(lijst(o, 2).filter(lang).length).toBeGreaterThan(0);
    expect(varianten(2, seg.netto, seg.maten.ts).filter(lang)).toEqual([]);
  });
  it("Draai en slepen gaan door met die indeling; gebouwd geeft zij geen melding", () => {
    const regels = vakregelsVan(o, "r1");
    const twee = gelijkeIndeling("lengte", [1, 1]);
    const gedraaid = bewerk(twee, { soort: "draai" });
    expect(controleer(gedraaid, seg.netto, seg.maten.ts, regels)).toEqual([]);
    const na = mag(zetVakindeling(o, "r1", gedraaid));
    expect(berekenTemplate(na).meldingen.filter((m) => /erhouding/.test(m.code))).toEqual([]);
    const s = sleepSchot(gedraaid, seg.netto, seg.maten.ts, regels, { soort: "rij", na: 0 }, 3);
    expect(s).toMatchObject({ verschuiving: 3, begrensd: false });
  });
  it("boven 1 : 10 is er een melding met die verhouding; een andere romp houdt 1 : 4", () => {
    const breed = metMaten({ Li: 300, Wi: 260, Hi: 60, hb: 60 }, metMiddenbak(50));
    const smal = berekenTemplate(metRompRuimte(breed, "r1", { vakindeling: gelijkeIndeling("breedte", [1, 1]), inhoud: {} })).meldingen.filter((m) => /erhouding/.test(m.code));
    expect(smal[0]).toMatchObject({ code: "zwenk-vakVerhouding", waarden: { rij: 1, vak: 1, vmax: 10 }, rompen: ["r1"] });
    const doos = { ...o, modulair: { ...o.modulair!, ruimte: { vakindeling: gelijkeIndeling("lengte", [1, 1, 1, 1]), inhoud: {} } } };
    expect(berekenTemplate(doos).meldingen.some((m) => m.code === "vak-verhouding")).toBe(true);
  });
});

describe("FA22: het handvat op de lange of de korte zijde", () => {
  it("een lege bak krijgt twee gelijke vakken met het doorlopende schot aan de gekozen kant", () => {
    const o = doos6Kaal();
    expect(kantNu(o, "r1")).toBeUndefined();
    expect(rompStand(o, "r1")!.handvat).toMatchObject({ kan: true, aan: false });
    expect(handvatKanten(o, "r1")).toEqual([{ kant: "lang", breedte: 150, past: true }, { kant: "kort", breedte: 56, past: true }]);
    const lang = mag(zet(o, "lang"));
    expect(ruimte(lang)).toEqual({ vakindeling: gelijkeIndeling("breedte", [1, 1]), inhoud: {}, handvat: { schot: 0 } });
    expect(kantNu(lang, "r1")).toBe("lang");
    const [x, z] = schotMaat(lang);
    expect(x).toBeLessThan(6);
    expect(z).toBeGreaterThan(145);
    const kort = mag(zet(o, "kort"));
    expect(ruimte(kort).vakindeling.richting).toBe("lengte");
    expect(kantNu(kort, "r1")).toBe("kort");
    const [kx, kz] = schotMaat(kort);
    expect(kx).toBeGreaterThan(50);
    expect(kz).toBeLessThan(6);
  });
  it("van kant wisselen houdt de uitsteek; uitzetten haalt alleen het handvat weg; het bestand krijgt geen nieuw veld", () => {
    const lang = mag(zet(doos6Kaal(), "lang", [], 60));
    const kort = mag(zet(lang, "kort", [], rompStand(lang, "r1")!.handvat.uitsteek.waarde));
    expect(ruimte(kort)).toEqual({ vakindeling: gelijkeIndeling("lengte", [1, 1]), inhoud: {}, handvat: { schot: 0, uitsteek: 60 } });
    const uit = mag(pas(kort, { handvat: { romp: "r1", keuze: null } }));
    expect(ruimte(uit)).toEqual({ vakindeling: gelijkeIndeling("lengte", [1, 1]), inhoud: {} });
    const terug = leesOntwerp(schrijfOntwerp(kort));
    expect(terug.ok && terug.ontwerp).toEqual(kort);
  });
  it("doos 6: een raster houdt zijn vakken op hun plaats, met hun inhoud; alleen het andere schot loopt door", () => {
    const o = metRompRuimte(doos6(), "r1", { ...ruimte(doos6()), inhoud: { "0.1": [{ drager: "kort" }, {}] as Niveau[] } });
    expect(kantNu(o, "r1")).toBe("lang");
    expect(vervalt(o, "kort")).toEqual([]);
    const kort = mag(zet(o, "kort"));
    expect(ruimte(kort).vakindeling).toEqual(gelijkeIndeling("lengte", [2, 2]));
    expect(Object.keys(ruimte(kort).inhoud)).toEqual(["1.0"]);
    expect(mag(zet(kort, "lang"))).toEqual(o);
    const zonder = (x: Ontwerp) => berekenTemplate(mag(pas(x, { handvat: { romp: "r1", keuze: null } }))).segmenten.r1!.netto;
    expect(zonder(kort)).toEqual(zonder(o));
  });
  it("één rij met schotten aan de goede kant: dezelfde vakken, het schot loopt nu door (ook met ongelijke en vaste maten)", () => {
    const rij: Vakindeling = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1, vastMm: 30 }, { aandeel: 1 }] }] };
    const o = metVakken(rij, { "0.1": KLEP });
    expect(kantNu(o, "r1")).toBe("lang");
    const lang = mag(zet(o, "lang"));
    expect(ruimte(lang)).toEqual({ vakindeling: { richting: "breedte", methode: "doorlopend", rijen: [{ aandeel: 1, vastMm: 30, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: { "1.0": KLEP }, handvat: { schot: 0 } });
  });
  it("een indeling die moet draaien: vaste maten worden hun aandeel; een rij met schotten de verkeerde kant op ook", () => {
    const o = metVakken({ richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vastMm: 97.6, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] });
    const [a, b] = ruimte(mag(zet(o, "lang"))).vakindeling.rijen;
    expect([a!.vastMm, b!.vastMm]).toEqual([undefined, undefined]);
    expect(a!.aandeel).toBeCloseTo(97.6, 6);
    expect(a!.aandeel).toBeGreaterThan(b!.aandeel);
    expect(ruimte(mag(zet(metVakken(gelijkeIndeling("lengte", [2])), "kort"))).vakindeling).toEqual(gelijkeIndeling("lengte", [1, 1]));
  });
  it("past er iets niet meer, dan noemt de app het vooraf; de rest blijft in zijn vak", () => {
    const g = (o: Ontwerp, pad: string, x: object) => mag(pasToe(o, x as Gereedschap, pad));
    // een klep op de lege bak past niet op een vak van 25; een plateau in de eerste rij wel
    const leeg = g(doos6Kaal(), "r1~0.0.0", { soort: "dek", dek: { soort: "klep" } });
    expect(vervalt(leeg, "lang")).toEqual(["0.0"]);
    expect(ruimte(mag(zet(leeg, "lang", ["0.0"]))).inhoud).toEqual({});
    const twee = g(g(metVakken(gelijkeIndeling("lengte", [1, 1])), "r1~0.0.0", { soort: "plateau" }), "r1~1.0.0", { soort: "lade", kant: "voor" });
    expect(vervalt(twee, "lang")).toEqual(["1.0"]);
    expect(Object.keys(ruimte(mag(zet(twee, "lang", ["1.0"]))).inhoud)).toEqual(["0.0"]);
    // een deurtje van een vak dat alleen met het dikke schot te smal wordt (27.35, MO3)
    expect(vervalt(g(metVakken(gelijkeIndeling("lengte", [1, 1])), "r1~1.0.0", { soort: "deur", kant: "voor" }), "lang")).toEqual(["1.0"]);
  });
  it("een bak te smal voor twee vakken: de weigering van de vakken, en er verandert niets", () => {
    expect(vervalt(metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak(40)), "lang")).toMatchObject({ reden: "weiger.vak.reden" });
  });
  it("een losse wand hoort bij een schot van de oude indeling: zij vervalt, na de vraag", () => {
    const o = mag(pasToe(metVakken(gelijkeIndeling("lengte", [1, 1])), { soort: "losseWand", wand: 0, aan: true } as Gereedschap, "r1~"));
    expect(vervalt(o, "lang")).toEqual([WAND]);
    expect(ruimte(mag(zet(o, "lang", [WAND]))).losseWanden).toBeUndefined();
  });
  it("een bak te smal aan die kant (`handvatSmal`): de kant kan niet; een vierkante bak: lang is langs Li", () => {
    const smal = metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak(46));
    expect(handvatKanten(smal, "r1").map((k) => k.past)).toEqual([true, false]);
    expect(isW(zet(smal, "lang"))).toBe(false);
    expect(zet(smal, "kort")).toMatchObject({ reden: "weiger.handvatSmal.reden" });
    const vierkant = metMaten({ Li: 400, Wi: 100, Hi: 60, hb: 60 }, metMiddenbak(100));
    expect(ruimte(mag(zet(vierkant, "lang"))).vakindeling.richting).toBe("lengte");
  });
});

describe("FA22, MO3: het paneel Vakken naast het handvat", () => {
  it("slepen en Draai houden het handvat; het afgeleide veld `schotDikker` komt niet in het ontwerp", () => {
    const o = mag(zet(doos6Kaal(), "lang", [], 60));
    const seg = berekenTemplate(o).segmenten.r1!;
    expect(seg.vakindeling.rijen[0]!.schotDikker).toBe(2);
    const s = sleepSchot(seg.vakindeling, seg.netto, seg.maten.ts, vakregelsVan(o, "r1"), { soort: "rij", na: 0 }, 3);
    const na = mag(zetVakindeling(o, "r1", s.vakindeling));
    expect(ruimte(na).handvat).toEqual({ schot: 0, uitsteek: 60 });
    expect(JSON.stringify(ruimte(na))).not.toContain("schotDikker");
    const draai = mag(zetVakindeling(o, "r1", bewerk(seg.vakindeling, { soort: "draai" })));
    expect(kantNu(draai, "r1")).toBe("kort");
    expect(ruimte(draai).handvat).toEqual({ schot: 0, uitsteek: 60 });
  });
  it("één rij met twee of meer vakken: het handvat draait mee; elk vak houdt zijn plaats en zijn inhoud", () => {
    // twee rijen van één vak, dan één rij met twee vakken: dezelfde vakken als rijen in de andere richting
    const o = mag(zet(doos6Kaal(), "lang", [], 60));
    const na = mag(zetVakindeling(o, "r1", gelijkeIndeling("breedte", [2])));
    expect(ruimte(na).handvat).toEqual({ schot: 0, uitsteek: 60 });
    expect(ruimte(na).vakindeling).toMatchObject({ richting: "lengte", methode: "doorlopend", rijen: [{ vakken: [{ aandeel: 1 }] }, { vakken: [{ aandeel: 1 }] }] });
    const plek = (v: Vakindeling) => { const seg = berekenTemplate(metVakken(v)).segmenten.r1!; return vakRechthoeken(vakMaten(v, seg.netto, seg.maten.ts)).map((x) => [x.x, x.y, x.b, x.h].map((m) => Math.round(m * 10) / 10)); };
    expect(plek(ruimte(na).vakindeling)).toEqual(plek(gelijkeIndeling("breedte", [2])));
    // een raster van 2 × 2 (doos 6) met een plateau in rij 1, vak 2, dan één rij van 2: het plateau blijft in zijn vak
    const vol = mag(pasToe(doos6(), { soort: "plateau" } as Gereedschap, "r1~0.1.0"));
    const een = mag(zetVakindeling(vol, "r1", gelijkeIndeling("breedte", [2])));
    expect(ruimte(een).handvat).toEqual({ schot: 0 });
    expect(Object.keys(ruimte(een).inhoud)).toEqual(["1.0"]);
    expect(kantNu(een, "r1")).toBe("kort");
  });
  it("een rij minder: het handvat gaat naar het laatste schot dat er nog is", () => {
    const o = metRompRuimte(doos6Kaal(), "r1", { vakindeling: gelijkeIndeling("lengte", [1, 1, 1]), inhoud: {}, handvat: { schot: 1 } });
    expect(ruimte(mag(zetVakindeling(o, "r1", gelijkeIndeling("lengte", [1, 1])))).handvat).toEqual({ schot: 0 });
  });
  it("zonder schot van wand tot wand (één vak, een kruis) vervalt het handvat; ook als het schot daar te smal is voor een greep", () => {
    expect(ruimte(mag(zetVakindeling(doos6(), "r1", gelijkeIndeling("breedte", [1])))).handvat).toBeUndefined();
    expect(ruimte(mag(zetVakindeling(doos6(), "r1", { ...gelijkeIndeling("breedte", [2, 2]), methode: "kruis" }))).handvat).toBeUndefined();
    const smal = metRompRuimte(metMaten({ Li: 300, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak(46)), "r1", { vakindeling: gelijkeIndeling("breedte", [2, 2]), inhoud: {}, handvat: { schot: 0 } });
    expect(ruimte(mag(zetVakindeling(smal, "r1", gelijkeIndeling("breedte", [2])))).handvat).toBeUndefined();
  });
});
