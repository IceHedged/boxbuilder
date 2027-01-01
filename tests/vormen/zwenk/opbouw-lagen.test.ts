// 27.35, besluiten: FA12, FA15.
// 27.35 ZO5–ZO7, AK3, AK4, AK6, VG1, BN2, OB7, KA3, BO5, BO7, MO2, HB3 (0.9.12, fase E): meer lagen zwenkbakken: de maten
// en de plaats, de draaipunten van twee armstellen in één wand, de armen in één vlak of verder naar buiten, de open stand,
// de afleiding, de weigeringen, de boorgaten, de namen en het bouwplan. De hele baan: opbouw-lagen.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { omhulling } from "../../../src/boxbuilder/kern/ruimte";
import { standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../../../src/boxbuilder/kern/templates/type";
import { etiketBedekt, naadWanden, soortSleutel } from "../../../src/boxbuilder/vormen/zwenk/afleiding";
import { zwenkMaten } from "../../../src/boxbuilder/vormen/zwenk/armstel";
import { zwenkInBeeld, zwenkPlafond } from "../../../src/boxbuilder/vormen/zwenk/beeld";
import { boorgaten, boorgatenInBlokken, boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { splitpenVan } from "../../../src/boxbuilder/vormen/zwenk/boorstap";
import { kantelGevallen, openFasen, plaatsFout, splitpenKort, volgorde, zwenkStellen, type Zwenkstel } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { zwenkFouten, zwenkLosseBakken } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { armplaatsen } from "../../../src/boxbuilder/vormen/zwenk/koppeling/armplaats";
import { metOpbouw, opbouwVan, STANDAARD_OPBOUW, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { zwenkBouwplan, zwenkStand } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { doos4Boven, doos5Boven, doos6, metLagen, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";

const D4 = doos4Boven();
const D5 = doos5Boven();
const R4 = berekenTemplate(D4);
const R5 = berekenTemplate(D5);
const r2 = (x: number) => Math.round(x * 100) / 100 + 0;
const met = (o: Ontwerp, wijzig: (ob: Opbouw) => void): Ontwerp => {
  const ob = structuredClone(opbouwVan(o)) as Opbouw;
  wijzig(ob);
  return metOpbouw(o, ob);
};
/** Een kale doos zonder middenbak: r1, r2 op laag 2; r3, r4 op laag 3. */
const kaal = (Li: number, lagen: number, korter = 0, breedte?: number, hb = 40) => metMaten({ Li, Wi: 100, Hi: 50, hb }, metLagen(STANDAARD_OPBOUW, lagen - 1, korter, breedte));
const inVak = (o: Ontwerp, romp: string, vak: object): Ontwerp => {
  const ruimte = { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: { "0.0": [vak] } };
  return (romp === "" ? { ...o, modulair: { ...o.modulair!, ruimte } } : { ...o, modulair: { ...o.modulair!, rompen: { ...o.modulair!.rompen, [romp]: { ruimte } } } }) as unknown as Ontwerp;
};
const codes = (o: Ontwerp) => zwenkFouten(o).map((f) => f.code);
/** De omhulling van het karton van een bak in een stand. */
const bakIn = (r: TemplateResultaat, stand: "dicht" | "open", romp: string) => omhulling(standVan(r, zwenkStand(r, stand)).filter((b) => b.groep === "bak" && b.materiaal === "karton" && (romp === "bak" ? !b.id.includes("~") : b.id.startsWith(`${romp}~`))));

describe("ZO5, ZO6, ZO7: de maten van de lagen", () => {
  it("doos 4: laag 2 is zo lang als laag 1; de middenbak is zo hoog als de twee lagen", () => {
    const m = new Map(rompMaten(D4).rompen.map((x) => [x.naam, x]));
    expect(rompMaten(D4).fouten).toEqual([]);
    expect([...m.values()].map((x) => [x.naam, x.laag, x.Li, x.Hi])).toEqual([["bak", 0, 320, 40], ["zwenkLinks", 1, 126.5, 38], ["zwenkRechts", 1, 126.5, 38], ["r1", 1, 56, 78.2], ["r2", 2, 126.5, 38], ["r3", 2, 126.5, 38]]);
    // (het karton op 0,5, H1.1: de middenbak 80,2 naast twee lagen van 40,2)
    expect(Math.abs(m.get("r1")!.bak.bekleed.hoogte - 2 * m.get("r2")!.bak.bekleed.hoogte)).toBeLessThan(0.3);
  });
  it("ZO7: doos 5: elke hogere bak 15 korter, gelijk met haar ouder aan de kant van het midden", () => {
    const m = new Map(rompMaten(D5).rompen.map((x) => [x.naam, x]));
    expect(["zwenkLinks", "r2", "r4"].map((n) => m.get(n)!.Li)).toEqual([146.5, 131.5, 116.5]);
    for (const [kant, rij] of [[-1, ["zwenkLinks", "r2", "r4"]], [1, ["zwenkRechts", "r3", "r5"]]] as const) {
      const binnen = rij.map((n) => r2(m.get(n)!.x - (kant * m.get(n)!.bak.bekleed.lengte) / 2));
      expect(new Set(binnen).size).toBe(1);
      for (const n of rij) expect(m.get(n)!.eind).toBeCloseTo(m.get(n)!.x + (kant * m.get(n)!.bak.bekleed.lengte) / 2, 6);
    }
  });
  it("de buitenmaat telt alle lagen: dicht de hoogte, open de lengte", () => {
    // doos 42,2 en twee lagen van 40,2; open: de doos + 2 × 2 × de weg van één laag
    expect(zwenkMaten(D4).dicht.hoogte).toBe(122.6);
    expect(R4.modulair!.zwenk!.dicht.hoogte).toBe(122.6);
    expect(R4.modulair!.zwenk!.open.lengte).toBeCloseTo(324.4 + 4 * zwenkMaten(D4).opzij, 5);
    expect(R5.modulair!.zwenk!.dicht.hoogte).toBe(162.9); // de middenbak: 42,2 + 120,7
    for (const [r, top] of [[R4, "r2"], [R5, "r4"]] as const) expect(-2 * (bakIn(r, "open", top).min[0] - 0.2)).toBeCloseTo(r.modulair!.zwenk!.open.lengte, 4);
  });
});

describe("AK6: een open bak op laag 2 staat naast laag 1, die naast de doos staat, op dezelfde hoogte als dicht", () => {
  it.each([["doos 4", R4, ["zwenkLinks", "r2"]], ["doos 5", R5, ["zwenkLinks", "r2", "r4"]]] as const)("%s", (_n, r, rij) => {
    let onder = "bak";
    for (const romp of rij) {
      const [dicht, open, drager] = [bakIn(r, "dicht", romp), bakIn(r, "open", romp), bakIn(r, "open", onder)];
      expect(open.min[1]).toBeCloseTo(dicht.min[1], 5);
      // zij steekt buiten haar ouder en rust ten minste ts + 2 = 4,4 (bekleed) op haar rand
      const rust = open.max[0] - drager.min[0] + 0.4;
      expect(rust).toBeGreaterThanOrEqual(4.4 - 1e-6);
      expect(rust).toBeLessThan(7);
      expect(open.min[0]).toBeLessThan(drager.min[0] - 90);
      onder = romp;
    }
  });
});

/** AK3: alle draaipunten in de wand van elke bak die een bak draagt, langs de wand vanaf haar linkereind. */
const inWand = (stellen: Zwenkstel[]) =>
  stellen.flatMap((s) => {
    const boven = stellen.filter((x) => x.ouder === s.romp);
    if (!boven.length) return [];
    const k = s.maat.kant!;
    return [{ lengte: s.maat.bak.bekleed.lengte, u: [...s.a.inBak, ...boven.flatMap((b) => b.a.inDoos.map((x) => k * (s.maat.eind! - b.maat.eind!) + x))] }];
  });

describe("AK3: de draaipunten van twee armstellen in één wand", () => {
  it.each([["doos 4", D4], ["doos 5", D5], ["4 lagen", kaal(300, 4)], ["korter 40", kaal(400, 3, 40)], ["lage bakken", kaal(300, 2, 20, undefined, 32)]] as const)("%s: ten minste 12 van elkaar en van de einden", (_n, o) => {
    const wanden = inWand(zwenkStellen(o));
    expect(wanden.length).toBeGreaterThan(0);
    for (const { lengte, u } of wanden) {
      for (const [i, x] of u.entries()) {
        expect(x).toBeGreaterThanOrEqual(12 - 1e-5);
        expect(x).toBeLessThanOrEqual(lengte - 12 + 1e-5);
        for (const y of u.slice(i + 1)) expect(Math.abs(x - y)).toBeGreaterThanOrEqual(12 - 1e-5);
      }
    }
    for (const s of zwenkStellen(o)) for (const x of s.a.inBak) expect(x >= 12 - 1e-5 && x <= s.maat.bak.bekleed.lengte - 12 + 1e-5).toBe(true);
  });
  it("doos 5: geen verschuiving nodig; elk armstel staat 12 van de kopwand van zijn ouder, ook bij een bak die 15 terug ligt", () => {
    expect(zwenkStellen(D5).every((s) => s.schuif === undefined && s.buiten === undefined)).toBe(true);
    for (const s of zwenkStellen(D5)) expect(s.a.inDoos[0] + (s.maat.terug ?? 0)).toBeCloseTo(12, 6);
    expect(zwenkStellen(D5).map((s) => s.maat.terug ?? 0).map(r2)).toEqual([0, 0, 15, 15, 15, 15]);
  });
  it("de kleinste verschuiving naar het midden als het hogere armstel anders te dicht op dat van de bak zelf staat", () => {
    const o = kaal(260, 3, 40, 10);
    const s = zwenkStellen(o).find((x) => x.romp === "r1")!;
    // de bak van 128 ligt 40 terug: haar eigen armen staan 9 verder naar het midden, zodat de armen van laag 3 langs haar
    // wand passen
    expect([s.a.past, s.schuif, s.buiten]).toEqual([true, 9, undefined]);
    const r = berekenTemplate(o);
    expect(r.modulair!.zwenk!.bakken.find((b) => b.romp === "r1")!.maten!.schuif).toBe(s.schuif);
    const arm = r.modulair!.zwenk!.bakken.find((b) => b.romp === "r1")!.armen[0]!;
    expect(arm.inDoos[0]).toBeCloseTo(s.maat.eind! + s.a.inDoos[0], 5);
  });
  it("27.31 (de kleinste lengte): passen de armen zelf niet, dan noemt de weigering meteen de lengte waarbij alles past", () => {
    const [f] = zwenkFouten(kaal(200, 3, 25));
    expect(f).toMatchObject({ code: "zwenkLengte", romp: "r3", waarden: { lengte: 200, min: 243.5 } });
    expect(codes(kaal(243.5, 3, 25))).toEqual([]);
  });
  it("een langere doos helpt niet (elke lengte vastgezet): `armstelPlaatsVast`", () => {
    const o = met(kaal(300, 3), (ob) => { for (const [n, Li] of [["zwenkLinks", 145], ["zwenkRechts", 145], ["r1", 99], ["r2", 99], ["r3", 94.5], ["r4", 94.5]] as const) ob.knopen[n]!.maten = { Li }; });
    expect(plaatsFout(o).map((f) => f.code)).toEqual(["armstelPlaatsVast"]);
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("zwenk-armstelPlaatsVast");
  });
  it("zonder lagen verandert er niets: geen verschuiving", () => {
    expect(zwenkStellen(doos6()).every((s) => s.schuif === undefined && s.buiten === undefined && s.a.inDoos[0] === 12)).toBe(true);
    expect(plaatsFout(doos6())).toEqual([]);
    expect(armplaatsen([]).fout).toBeUndefined();
  });
});

describe("AK4: de armen van twee lagen", () => {
  it("doos 4 en doos 5: de armen (14 en 12 breed) liggen in één vlak: het been van 12 is genoeg, geen melding (BO5)", () => {
    for (const o of [D4, D5]) {
      expect(zwenkStellen(o).every((s) => s.buiten === undefined)).toBe(true);
      expect(splitpenKort(o)).toEqual([]);
    }
    expect(R4.hulpmiddelen!.find((h) => h.code === "splitpenBeen")).toMatchObject({ lengte: 12, breedte: 3, aantal: 32 });
    expect(R5.hulpmiddelen!.find((h) => h.code === "splitpenBeen")).toMatchObject({ lengte: 12, breedte: 3, aantal: 48 });
  });
  const breed = met(D4, (ob) => { for (const a of Object.values(ob.armstellen!)) delete a.breedte; });
  it("armen van 15 breed (de standaard): laag 2 ligt 4,4 verder naar buiten; het been, de buitenmaat en de blokken tellen het mee", () => {
    const s = zwenkStellen(breed).find((x) => x.romp === "r2")!;
    expect([s.schuif ?? 0, s.buiten, s.a.splitpen.nodig]).toEqual([0, 4.4, 17]);
    expect(splitpenKort(breed).map((f) => [f.code, f.romp, f.waarden.nodig])).toEqual([["splitpenKortBuiten", "r2", 17], ["splitpenKortBuiten", "r3", 17]]);
    const r = berekenTemplate(breed);
    expect(r.meldingen.map((m) => m.code)).toContain("zwenk-splitpenKortBuiten");
    expect(r2(r.buitenmaat!.breedte - R4.buitenmaat!.breedte)).toBe(8.8);
    expect(r2(r.modulair!.zwenk!.dicht.breedte - R4.modulair!.zwenk!.dicht.breedte)).toBe(8.8);
    const z = (romp: string) => Math.max(...r.blokken.filter((b) => b.id.startsWith(`${romp}~ZA.voor`)).map((b) => b.max[2]));
    expect(r2(z("r2") - z("zwenkLinks"))).toBe(4.4);
    expect(invarianten(r)).toEqual([]);
  });
  it("met een been van 17 is er geen melding; zonder boren is de splitpen van laag 2 zoveel langer", () => {
    const lang = { ...breed, modulair: { ...breed.modulair!, zwenk: { ...breed.modulair!.zwenk!, been: 17 } } };
    expect(splitpenKort(lang)).toEqual([]);
    const { gaten: _g, ...prik } = breed.modulair!.zwenk!;
    void _g;
    const o = { ...breed, modulair: { ...breed.modulair!, zwenk: prik } } as Ontwerp;
    const r = berekenTemplate(o);
    const van = (romp: string) => r.modulair!.zwenk!.bakken.find((b) => b.romp === romp)!.maten!;
    expect(van("r2").buiten).toBe(6.4);
    expect(van("r2").been - van("zwenkLinks").been).toBeGreaterThanOrEqual(6);
    expect(r.hulpmiddelen!.filter((h) => h.code === "splitpen").map((h) => [h.lengte, h.aantal])).toEqual([[van("zwenkLinks").been, 16], [van("r2").been, 16]]);
    expect(splitpenVan(r, "armenOpDoos.zwenkbak")).toMatchObject({ soorten: [{ lengte: van("r2").been, aantal: 8 }] });
  });
  it("de laag boven armen die verder naar buiten liggen, ligt weer tegen de wand", () => {
    expect(zwenkStellen(kaal(260, 4)).filter((s) => s.zijde === "links").map((s) => s.buiten ?? 0)).toEqual([0, 4.4, 0, 4.4]);
  });
});

describe("de afleiding en de weigeringen per laag", () => {
  it("ET3: de wand van laag 2 aan de naad: de middenbak, of de bak van dezelfde laag; een lagere middenbak staat er niet voor", () => {
    expect([naadWanden(D5, "r2"), naadWanden(D5, "r4"), naadWanden(D5, "r5")]).toEqual([["rechts"], ["rechts"], ["links"]]);
    expect(naadWanden(kaal(300, 2), "r1")).toEqual(["rechts"]);
    expect(etiketBedekt(D5, "r4").sort()).toEqual(["achter", "rechts", "voor"]);
    const laag = met(D4, (ob) => void (ob.knopen.r1!.maten = { Hi: 30 }));
    expect([naadWanden(laag, "zwenkLinks"), naadWanden(laag, "r2")]).toEqual([["rechts"], []]);
  });
  it("OB7: links en rechts op dezelfde laag zijn één soort (ZB, ZC), elke laag een eigen; een ander armstel eronder: twee soorten", () => {
    expect(R5.modulair!.zwenk!.soorten.map((s) => s.rompen)).toEqual([["bak"], ["zwenkLinks", "zwenkRechts"], ["r1"], ["r2", "r3"], ["r4", "r5"]]);
    expect(R5.karton.filter((k) => /^A/.test(k.code)).map((k) => [k.code, k.aantal])).toEqual([["A", 1], ["AZ", 2], ["AZM", 1], ["AZB", 2], ["AZC", 2]]);
    // drie gelijke lagen: geen twee lagen in één soort
    expect(berekenTemplate(kaal(300, 3)).modulair!.zwenk!.soorten.map((s) => s.rompen.length)).toEqual([1, 2, 2, 2]);
    const anders = met(D4, (ob) => void (ob.armstellen!.a1!.breedte = 12));
    expect(soortSleutel(anders, "r2")).not.toBe(soortSleutel(anders, "r3"));
  });
  it("MO2: geen klep, dekseltje, plateau of valse bodem in een bak waar een bak op staat; wel in de bovenste", () => {
    for (const vak of [{ dek: { soort: "klep" } }, { dek: { soort: "los" } }, { dek: { soort: "vals" } }, { module: { soort: "plateau" } }]) {
      for (const romp of ["zwenkLinks", "r3"]) expect(codes(inVak(D5, romp, vak)), `${romp} ${JSON.stringify(vak)}`).toEqual(["klepOnderRomp"]);
      expect(codes(inVak(D5, "r5", vak))).toEqual([]);
    }
    expect(R4.scharnieren!.filter((s) => /klep\./.test(s.id)).map((s) => s.id)).toEqual(["r2~klep.0.0.0", "r3~klep.0.0.0"]);
  });
  it("de regels van de doos gelden ook in een bak die draagt: een deurtje met het scharnier boven, een knop op een schuifdeksel, een losse bak", () => {
    const deur = (romp: string) => zwenkFouten(inVak(D5, romp, { deur: { kant: "links", scharnier: "boven", greep: "lusje" } })).map((f) => [f.code, f.waarden.deel]);
    expect(deur("r2")).toEqual([["zwenkDeurBoven", "bak"]]);
    expect(deur("r4")).toEqual([]);
    const knop = inVak(D5, "r2", { dek: { soort: "schuif", kant: "links", greep: "knop" } });
    expect(codes(knop)).toEqual(["zwenkKnop"]);
    expect(berekenTemplate(knop).meldingen.map((m) => m.code)).toContain("zwenk-zwenkKnopBak");
    expect(codes(inVak(D5, "r4", { dek: { soort: "schuif", kant: "links", greep: "knop" } }))).toEqual([]);
    const bak = inVak(D5, "r2", { module: { soort: "bak", ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} } } });
    expect(zwenkLosseBakken(bak)).toMatchObject([{ bak: true }]);
    expect(berekenTemplate(bak).meldingen.map((m) => m.code)).toContain("zwenk-zwenkLosseBakBak");
    expect(zwenkLosseBakken(inVak(D5, "r4", { module: { soort: "bak", ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} } } }))).toEqual([]);
  });
  it("27.31 (de hoogte): een bak op laag 2 van 31 hoog, en een te lage vaste romp die een zwenkbak draagt: `zwenkHoogte`", () => {
    expect(zwenkFouten(met(D4, (ob) => void (ob.knopen.r2!.maten = { Hi: 29 }))).map((f) => [f.code, f.romp])).toEqual([["zwenkHoogte", "r2"]]);
    const vast = met(kaal(300, 1), (ob) => {
      ob.knopen = { r1: { plaats: { op: "heleRand" }, koppeling: { soort: "vast" }, maten: { Hi: 25 } }, r2: { ouder: "r1", plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" } } };
      delete ob.armstellen!.a2;
    });
    expect(zwenkFouten(vast).map((f) => [f.code, f.romp])).toEqual([["zwenkHoogte", "r1"]]);
  });
});

describe("VG1, KA3: de volgorde en het kantelen", () => {
  it("laag 1, laag 2, laag 3, dan wat erin zit", () => {
    expect(openFasen(R5).map((f) => [f.fase, f.soort, f.ids.length])).toEqual([[1, "zwenk", 2], [2, "zwenk", 2], [3, "zwenk", 2], [4, "inhoud", 1]]);
    expect(volgorde(R5)).toEqual([]);
    expect(R4.scharnieren!.find((s) => s.id === "r2.arm.voor1")!.ouder).toBe("zwenkLinks");
  });
  it("elke laag aan één kant brengt het zwaartepunt verder naar buiten; drie volle lagen kantelen, leeg niet", () => {
    const eenKant = [1, 2, 3].map((n) => { const o = kaal(300, n); return kantelGevallen(o, berekenTemplate(o)).find((g) => g.geval === "eenKant" && g.kant === "links")!; });
    expect(eenKant[1]!.x).toBeLessThan(eenKant[0]!.x);
    expect(eenKant[2]!.x).toBeLessThan(eenKant[1]!.x);
    expect(R5.meldingen.map((m) => m.code)).toEqual(["zwenk-opbouwKanteltEenKantLagen"]);
    expect(R4.meldingen.map((m) => m.code)).toEqual(["klepstopLus", "zwenk-opbouwKanteltEenKantLagen"]);
  });
});

describe("BO7, BO8: de boorgaten van twee armstellen in één wand", () => {
  it("de wand van een bak die draagt, heeft 4 gaten; elk draaipunt één gat op zijn plaats; elke gelijke wand hetzelfde of gespiegeld", () => {
    const g = boorgaten(R5)!;
    expect(Object.fromEntries(Object.entries(g).map(([c, l]) => [c, l.length]))).toEqual({ B: 4, BZ: 4, BZB: 4, BZC: 2, ZA: 2, ZAB: 2 });
    // 6 armstellen × 4 armen × (2 lagen × 2 gaten + 2 wanden)
    expect(boorgatTelling(R5).totaal).toBe(6 * 4 * 6);
    const alle = boorgatenInBlokken(R5);
    for (const code of ["BZ", "BZB", "BZC"]) {
      const lengte = R5.karton.find((k) => k.code === code)!.lengte;
      const vorm = (x: number[]) => x.map(r2).sort((a, b) => a - b).join();
      const goed = [vorm(g[code]!.map((p) => p.x)), vorm(g[code]!.map((p) => lengte - p.x))];
      const wanden = new Map<string, number[]>();
      for (const p of alle.filter((q) => q.code === code)) wanden.set(p.blok, [...(wanden.get(p.blok) ?? []), p.x]);
      expect(wanden.size).toBe(4);
      for (const w of wanden.values()) expect(goed).toContain(vorm(w));
    }
  });
});

describe("HB3: het bouwplan en de handleiding", () => {
  it("per ouder de armen en de bakken, van onder naar boven; gelijke bakken samen", () => {
    expect(zwenkBouwplan(R5).samen.map((s) => s.id)).toEqual(["armenOpDoos", "vastOpRand.r1", "bakkenOpArmen", "armenOpDoos.zwenkbak", "bakkenOpArmen.zwenkbak", "armenOpDoos.r2", "bakkenOpArmen.r2", "ladePassen"]);
    expect(zwenkBouwplan(R5).samen.find((s) => s.id === "armenOpDoos.zwenkbak")!.delen).toEqual(["zwenkbak", "arm"]);
  });
  it("de stappen rekenen zonder fout, in die volgorde", () => {
    for (const [o, r] of [[D4, R4], [D5, R5]] as const) {
      const ids = handleidingStappen(o, r).flatMap((s) => (s.samenvoeging ? [s.samenvoeging] : []));
      expect(ids.indexOf("bakkenOpArmen")).toBeLessThan(ids.indexOf("armenOpDoos.zwenkbak"));
      expect(ids).toContain("bakkenOpArmen.zwenkbak");
    }
  });
  it("GG3: het bestand heen en terug", () => {
    for (const o of [D4, D5]) {
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok && terug.ontwerp).toEqual(o);
    }
  });
});

describe("3D: wat in een bak ligt waar een bak op staat", () => {
  it("een inzet stopt onder de open bak van de volgende laag; in de bovenste bak niet", () => {
    const o = inVak(D5, "r2", { module: { soort: "inzet", uitsnedes: [] } });
    const r = berekenTemplate(o);
    const inzet = r.lades!.find((l) => l.id.startsWith("r2~inzet"))!;
    const kist = omhulling(r.blokken.filter((b) => inzet.blokken.includes(b.id)));
    expect(zwenkPlafond(r, kist, "r2~")).toBeCloseTo(bakIn(r, "dicht", "r4").min[1], 5);
    expect(zwenkPlafond(r, kist, "r4~")).toBeUndefined();
    expect(zwenkPlafond(r, { min: [5000, 0, 0], max: [5010, 10, 10] }, "r2~")).toBeUndefined();
    const s = zwenkInBeeld(r, zwenkStand(r, "allesOpen"));
    expect(s.lades[inzet.id]! * inzet.afstand).toBeLessThanOrEqual(bakIn(r, "dicht", "r4").min[1] - kist.max[1] + 1e-6);
  });
});
