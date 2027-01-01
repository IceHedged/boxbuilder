// 27.35 OB3, OB8, ZO6, ZO7, AK3, AK4, AK6, AK7, AT2, BN1, BN2, VG1, KA1, KA3, BO7, BO8 (0.9.12, fase E; hoofdstuk 10 van het plan): doos 4 en
// doos 5 als geheel, proefontwerpen die echt botsen, brede armen die elkaar in het midden raken, en wat bij een combinatie van
// lagen, een trap en een romp eronder anders is. Elke combinatie door de hele matrix: opbouw-combinaties.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import type { Ruimte } from "../../../src/boxbuilder/kern/modulair/boom";
import { metRompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { omhulling } from "../../../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { zwenkPlafond } from "../../../src/boxbuilder/vormen/zwenk/beeld";
import { baan, blokkeert, kantelGevallen, kleinsteDoos, openFasen, plaatsFout, volgorde, zwenkStellen } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { boomFouten, lagenVan, opbouwVan, STANDAARD_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos4, doos5, doos6Kaal, metLagen, metMaten, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import { codeFouten, doorElkaar, gatFouten, penFouten } from "../../helpers/matrix-opbouw";
import { metBoom } from "../../helpers/opbouw-combinaties";

const D4 = doos4();
const D5 = doos5();
const R4 = berekenTemplate(D4);
const codes = (o: Ontwerp) => zwenkFouten(o).map((f) => f.code);
const vak = (niveau: object): Ruimte => ({ vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: { "0.0": [niveau] } }) as unknown as Ruimte;
/** Een doos zonder middenbak met armen van deze breedte; `Li`: elke zwenkbak vastgezet. */
const breed = (lengte: number, breedte: number, Li?: number): Ontwerp => metBoom(metMaten({ Li: lengte, Wi: 100, Hi: 50, hb: 40 }, metLagen(STANDAARD_OPBOUW, 0, 0, breedte)), (ob) => { if (Li) for (const k of Object.values(ob.knopen)) k.maten = { Li }; });

describe("OB3, OB8, ZO6, ZO7: doos 4 en doos 5 als geheel", () => {
  it("doos 5 past precies: de ladekast op laag 0 tot en met de bovenste bakken op laag 4; een laag erbij: `opbouwLaag`", () => {
    const lagen = lagenVan(opbouwVan(D5), "bak");
    expect(["r6", "bak", "zwenkLinks", "r2", "r4"].map((n) => lagen.get(n))).toEqual([0, 1, 2, 3, 4]);
    expect([boomFouten(opbouwVan(D5), "bak"), codes(D5)]).toEqual([[], []]);
    const meer = metBoom(D5, (ob) => {
      for (const [n, ouder, a] of [["r7", "r4", "a7"], ["r8", "r5", "a8"]] as const) {
        ob.knopen[n] = { ouder, plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: a }, korter: 15 };
        ob.armstellen![a] = { soort: "ketting", breedte: 12 };
      }
    });
    expect(boomFouten(opbouwVan(meer), "bak").map((f) => [f.code, f.romp, f.waarden.laag])).toEqual([["opbouwLaag", "r7", 5], ["opbouwLaag", "r8", 5]]);
    expect(codes(meer)).toContain("opbouwLaag");
  });
  it("ZO7: `korter` 15 op laag 3 en 4 van doos 5; de plaats van elke romp is op 0,000001 (122,6, geen 122,60000000000001)", () => {
    const m = new Map(rompMaten(D5).rompen.map((x) => [x.naam, x]));
    expect(["zwenkLinks", "r2", "r4"].map((n) => [m.get(n)!.laag, m.get(n)!.Li, m.get(n)!.y])).toEqual([[2, 146.5, 42.2], [3, 131.5, 82.4], [4, 116.5, 122.6]]);
    for (const o of [D4, D5, proefstukTrap()]) for (const x of rompMaten(o).rompen) expect([x.x, x.y]).toEqual([x.x, x.y].map((v) => Math.round(v * 1e6) / 1e6 + 0));
  });
  it("de maat dicht in het plan telt de romp eronder mee: 44,2 + 122,6 en 132,2 + 162,9", () => {
    expect([R4, berekenTemplate(D5)].map((r) => r.modulair!.zwenk!.dicht.hoogte)).toEqual([166.8, 295.1]);
  });
  it("VG1: doos 4: laag 1, laag 2, dan de kleppen, dan de lade van het ladevak", () => {
    expect(openFasen(R4).map((f) => [f.soort, f.ids])).toEqual([
      ["zwenk", ["zwenkLinks.arm.voor1", "zwenkRechts.arm.voor1"]],
      ["zwenk", ["r2.arm.voor1", "r3.arm.voor1"]],
      ["inhoud", ["r2~klep.0.0.0", "r3~klep.0.0.0"]],
      ["inhoud", ["r4~0.0.0"]],
    ]);
    expect(volgorde(R4)).toEqual([]);
  });
  it("KA1, KA3: een korte doos met drie volle lagen aan één kant kantelt, doos 6 niet, een trap op een ladekast ook niet", () => {
    const erg = (o: Ontwerp) => Math.max(...kantelGevallen(o, berekenTemplate(o)).filter((g) => g.geval === "eenKant" || g.geval === "trap").map((g) => g.buiten));
    expect(erg(metMaten({ Li: 260, Wi: 100, Hi: 50, hb: 40 }, metLagen(STANDAARD_OPBOUW, 2, 0, 12)))).toBeGreaterThan(50);
    expect(erg(doos6Kaal())).toBeLessThan(0);
  });
});

/** Twee lagen zonder middenbak, met smalle armen. */
const TWEE = metMaten({ Li: 300, Wi: 100, Hi: 50, hb: 40 }, metLagen(STANDAARD_OPBOUW, 1, 0, 12));

describe("BN1, BN2: proefontwerpen die echt botsen: eerst rood", () => {
  it("een zwenkbak die te lang is vastgezet, steekt in de middenbak: geweigerd (`opbouwMaat`), en INV1 en de stand dicht zijn rood", () => {
    const o = metBoom(D4, (ob) => void (ob.knopen.zwenkLinks!.maten = { Li: 135 }));
    const r = berekenTemplate(o);
    expect(codes(o)).toContain("opbouwMaat");
    expect(invarianten(r).some((f) => f.code === "INV1")).toBe(true);
    expect(doorElkaar(r, "dicht").some((f) => f.includes("zwenkLinks~") && f.includes("r1~"))).toBe(true);
    expect(doorElkaar(R4, "dicht")).toEqual([]);
  });
  it("een klep in een bak van laag 1 (uit een bestand) komt tegen de bak van laag 2: geweigerd (`klepOnderRomp`), en KB5 is rood", () => {
    const o = metRompRuimte(TWEE, "zwenkLinks", vak({ dek: { soort: "klep" } }));
    expect(codes(o)).toEqual(["klepOnderRomp"]);
    const fout = baan(berekenTemplate(o));
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.some((f) => [f.a, f.b].some((id) => id.startsWith("r1~")) && [f.a, f.b].some((id) => id.startsWith("zwenkLinks~")))).toBe(true);
    expect(kb5Van(berekenTemplate(TWEE))).toEqual([]);
  });
  it("BN2: een klep van laag 2 naar een middenbak die boven haar uitkomt (uit een bestand): KB5 rood, VG2 noemt de twee delen", () => {
    const hoog = metBoom(TWEE, (ob) => void (ob.knopen.r9 = { plaats: { op: "midden" }, koppeling: { soort: "vast" }, maten: { Hi: 120 } }));
    const r = berekenTemplate(metRompRuimte(hoog, "r1", vak({ dek: { soort: "klep", kant: "rechts" } })));
    expect(baan(r).length).toBeGreaterThan(0);
    expect(blokkeert(r).length).toBeGreaterThan(0);
  });
});

describe("AK7, ZN2: brede armen van links en rechts raken elkaar dicht niet in het midden", () => {
  it("zonder middenbak, armen van 20, doos 225: niet gebouwd, `zwenkLengte` met de kleinste lengte (239); vanaf daar vrij", () => {
    const [f] = zwenkFouten(breed(225, 20));
    expect(f).toMatchObject({ code: "zwenkLengte", romp: "zwenkLinks", waarden: { lengte: 225, min: 239 } });
    expect(zwenkStellen(breed(225, 20)).map((s) => [s.midden, s.a.past])).toEqual([[true, false], [true, false]]);
    expect(berekenTemplate(breed(225, 20)).modulair!.zwenk!.bakken).toEqual([]);
    expect(kleinsteDoos(breed(225, 20))).toBe(239);
    expect(codes(breed(238.5, 20))).toEqual(["zwenkLengte"]);
    for (const Li of [239, 239.5, 240, 250, 275.5]) {
      const r = berekenTemplate(breed(Li, 20));
      expect(r.modulair!.zwenk!.bakken, String(Li)).toHaveLength(2);
      expect([...invarianten(r).map((x) => x.fout), ...doorElkaar(r, "dicht")], String(Li)).toEqual([]);
    }
  });
  it("armen van 25: 342; armen tot en met 16 raken nooit: de grens van 27.31 blijft (177,5 bij 15)", () => {
    expect(kleinsteDoos(breed(225, 25))).toBe(342);
    expect(invarianten(berekenTemplate(breed(342, 25)))).toEqual([]);
    expect([10, 15, 16].map((b) => kleinsteDoos(breed(240, b)))).toEqual([140.5, 177.5, 185.5]);
    expect(zwenkStellen(breed(185.5, 16)).every((s) => s.a.past)).toBe(true);
  });
  it("met vastgezette lengten helpt een langere doos ook: de naad wordt breder", () => {
    expect(zwenkFouten(breed(225, 20, 109.5)).map((f) => [f.code, f.waarden.min])).toEqual([["zwenkLengte", 227.5]]);
    expect(codes(breed(227.5, 20, 109.5))).toEqual([]);
  });
  it("met een middenbak ertussen: geen andere grens (doos 6 met armen van 20 en 25)", () => {
    for (const b of [20, 25]) expect(zwenkStellen(metBoom(doos6Kaal(), (ob) => { for (const a of Object.values(ob.armstellen!)) a.breedte = b; })).every((s) => !s.midden)).toBe(true);
  });
});

describe("AK3: de weigering noemt de bovenste bak van de twee", () => {
  it("laag 2 is 60 korter en laag 3 past daar niet meer op: `armstelPlaats` bij laag 3 (r3), niet bij laag 2", () => {
    const ob = metLagen(STANDAARD_OPBOUW, 2);
    for (const n of ["r1", "r2"]) ob.knopen[n]!.korter = 60;
    const o = metMaten({ Li: 300, Wi: 100, Hi: 50, hb: 40 }, ob);
    expect(plaatsFout(o)).toEqual([{ code: "armstelPlaats", romp: "r3", waarden: { lengte: 300, min: 374.5 } }]);
    // zonder laag 3 past laag 2 wel
    expect(plaatsFout(metBoom(o, (x) => { for (const n of ["r3", "r4"]) delete x.knopen[n]; }))).toEqual([]);
  });
  it("twee lagen met armen van 25: laag 2 zelf past niet: bij laag 2", () => {
    expect(plaatsFout(metMaten({ Li: 400, Wi: 100, Hi: 50, hb: 40 }, metLagen(STANDAARD_OPBOUW, 1, 0, 25))).map((f) => [f.code, f.romp])).toEqual([["armstelPlaatsVast", "r1"]]);
  });
});

describe("BO7, BO8, RP5: de toetsen van de matrix zien een fout", () => {
  const r = berekenTemplate(proefstukTrap());
  it("drie bakjes met dezelfde code en gaten op een andere plaats: rood", () => {
    const naar = (code: string) => code.replace(/ZT[BC]$/, "ZTA");
    const fout = { ...r, blokken: r.blokken.map((b) => ({ ...b, code: naar(b.code) })) };
    expect(gatFouten(r)).toEqual([]);
    expect(gatFouten(fout).filter((f) => f.startsWith("BZTA: andere gaten"))).toHaveLength(4);
  });
  it("een wand die 1 opschuift, een splitpen te weinig, een plaat met een andere maat: rood", () => {
    const schuif = { ...r, blokken: r.blokken.map((b) => (b.id === "r2~B2" ? { ...b, min: [b.min[0] + 150, b.min[1], b.min[2]] as typeof b.min, max: [b.max[0] + 150, b.max[1], b.max[2]] as typeof b.max } : b)) };
    expect(gatFouten(schuif).length).toBeGreaterThan(0);
    expect(penFouten({ ...r, hulpmiddelen: r.hulpmiddelen!.map((h) => (h.code === "splitpenBeen" ? { ...h, aantal: 15 } : h)) })).toEqual(["15 splitpennen in de stuklijst, 16 draaipunten"]);
    expect(codeFouten({ ...r, karton: r.karton.map((k) => (k.code === "AZTB" ? { ...k, lengte: 200 } : k)) })).toEqual(["AZTB: r2~A is 240 × 120, de plaat 200 × 120"]);
  });
});

describe("de combinaties in 3D en in de maten", () => {
  it("AT2, MU9: een losse bak in een onderste bakje van een trap stopt onder het bakje erboven; in het bovenste niet", () => {
    const o = ["r1", "r2", "r3"].reduce<Ontwerp>((x, n) => metRompRuimte(x, n, vak({ module: { soort: "bak", ruimte: vak({}) } })), proefstukTrap());
    const r = berekenTemplate(o);
    const kist = (n: string) => omhulling(r.blokken.filter((b) => b.id.startsWith(`${n}~A`)));
    // gezien vanuit r1, dicht: de bodem van r2 hangt open 30,2 + 29,28 hoger
    expect(zwenkPlafond(r, kist("r1"), "r1~")).toBeCloseTo(kist("r2").min[1] + 29.2824, 3);
    expect(zwenkPlafond(r, kist("r3"), "r3~")).toBeUndefined();
    expect(doorElkaar(r, "uitElkaar")).toEqual([]);
  });
  it("PA1: een te lange vastgezette bak van laag 2 (uit een bestand) telt mee in de buitenmaat (INV6)", () => {
    const o = metBoom(D4, (ob) => void (ob.knopen.r2!.maten = { Li: 140 }));
    const r = berekenTemplate(o);
    expect(codes(o)).toEqual(["opbouwMaat"]);
    expect(r.buitenmaat.lengte).toBe(337.5);
    expect(invarianten(r)).toEqual([]);
  });
  it("AT6: een brede strip steekt dicht boven het bovenste bakje uit: de buitenmaat telt haar mee (INV6)", () => {
    const o = metBoom(metMaten({ Li: 300, Wi: 120, Hi: 50, hb: 30 }, opbouwVan(proefstukTrap())), (ob) => { delete ob.knopen.r3; ob.armstellen!.a1!.breedte = 25; });
    const r = berekenTemplate(o);
    expect(r.buitenmaat.hoogte).toBeCloseTo(114.48, 2);
    expect(invarianten(r)).toEqual([]);
  });
});
