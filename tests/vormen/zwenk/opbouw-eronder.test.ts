// 27.35, besluiten: FA2, FA19.
// 27.35 OB8, MO5, FA2, KA1, VG1, HB1, HB3 (0.9.12, fase E): "Zet eronder": een ladevak of een ladekast onder de doos.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { rompNaam } from "../../../src/boxbuilder/kern/modulair/romp-bediening";
import { losseRompen } from "../../../src/boxbuilder/kern/modulair/romp-los";
import { legeRuimte, type Ruimte, type Voetjes } from "../../../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { etiketBedekt, soortSleutel } from "../../../src/boxbuilder/vormen/zwenk/afleiding";
import { boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { montages, zwenkBouwplan } from "../../../src/boxbuilder/vormen/zwenk/bouwplan";
import { kantelGevallen, openFasen } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { haalEronderWeg, isLadekast, ladeRijen, zetEronder } from "../../../src/boxbuilder/vormen/zwenk/eronder";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { LETTER_NAMEN, rompLetters, soortNaamVan } from "../../../src/boxbuilder/vormen/zwenk/namen";
import { boomFouten, lagenVan, metOpbouw, opbouwVan, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos6, ladekastOnder, ladevakOnder, VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import { blokkenZonderPlaat } from "../../helpers/matrix-opbouw";

const VAK = ladevakOnder();
const KAST = ladekastOnder();
const rVak = berekenTemplate(VAK);
const rKast = berekenTemplate(KAST);
const onderVan = (o: Ontwerp) => opbouwVan(o).onder!;
const maat = (o: Ontwerp, naam: string) => rompMaten(o).rompen.find((x) => x.naam === naam)!;
/** De karton-omhulling langs y van de blokken met dit voorvoegsel ("" = de doos). */
const hoogte = (r: typeof rVak, voor: string) => {
  const b = r.blokken.filter((x) => x.materiaal === "karton" && (voor ? x.id.startsWith(voor) : !x.id.includes("~") && x.groep === "bak"));
  return [Math.min(...b.map((x) => x.min[1])), Math.max(...b.map((x) => x.max[1]))];
};
/** Het ontwerp met een andere ruimte in de romp onder de doos. */
const metOnder = (o: Ontwerp, ruimte: Ruimte): Ontwerp => ({ ...o, modulair: { ...o.modulair!, rompen: { ...o.modulair!.rompen, [onderVan(o)]: { ruimte } } } });

describe("OB8, FA2: zetEronder en haalEronderWeg", () => {
  it("de doos houdt haar invoer, haar ruimte en haar paden; zij krijgt een knoop met Vast op de hele rand", () => {
    const voor = haalEronderWeg(VAK);
    expect(opbouwVan(voor).onder).toBeUndefined();
    expect(voor.modulair!.rompen).toBeUndefined();
    const na = zetEronder(voor, "ladevak");
    expect(na).toEqual(VAK);
    expect(na.parameters).toEqual(voor.parameters);
    expect(na.modulair!.ruimte).toBe(voor.modulair!.ruimte);
    expect(opbouwVan(na).onder).toBe("r2");
    expect(opbouwVan(na).knopen.bak).toEqual({ ouder: "r2", plaats: { op: "heleRand" }, koppeling: { soort: "vast" } });
  });
  it("alle lagen schuiven één op", () => {
    expect([...lagenVan(opbouwVan(VAK), "bak")].sort()).toEqual([["bak", 1], ["r1", 2], ["r2", 0], ["zwenkLinks", 2], ["zwenkRechts", 2]]);
  });
  it("een tweede keer: de romp wordt vervangen, haar naam en haar titel blijven, de inhoud van de andere rompen ook", () => {
    const ob = opbouwVan(VAK);
    const metTitel = metOpbouw(VAK, { ...ob, knopen: { ...ob.knopen, r2: { ...ob.knopen.r2!, titel: "Onderin" } } });
    const na = zetEronder(metTitel, "ladekast");
    expect(opbouwVan(na).onder).toBe("r2");
    expect(opbouwVan(na).knopen.r2).toMatchObject({ titel: "Onderin", maten: { Hi: 130 } });
    const zes = zetEronder(doos6(), "ladevak");
    expect(zes.modulair!.rompen!.r1).toEqual(doos6().modulair!.rompen!.r1);
    expect(haalEronderWeg(zes)).toEqual(doos6());
  });
  it("GG4: eronder en weer weg bij de standaard: het veld opbouw verdwijnt", () => {
    const { opbouw: _o, ...z } = VAK.modulair!.zwenk!;
    void _o;
    const { rompen: _r, ...m } = VAK.modulair!;
    void _r;
    const kaal: Ontwerp = { ...VAK, modulair: { ...m, zwenk: z } };
    expect(haalEronderWeg(zetEronder(kaal, "ladekast"))).toEqual(kaal);
    expect(haalEronderWeg(kaal)).toBe(kaal);
  });
  it("OB3: met 3 lagen bakken op de doos past het precies (laag 4); met 4 lagen is het laag 5: opbouwLaag", () => {
    const metLagen = (n: number): Ontwerp => {
      const ob = structuredClone(opbouwVan(haalEronderWeg(VAK))) as Opbouw;
      for (let i = 2; i <= n; i++) ob.knopen[`r${i}`] = { ouder: i === 2 ? "zwenkLinks" : `r${i - 1}`, plaats: { op: "heleRand" }, koppeling: { soort: "vast" } };
      return metOpbouw(haalEronderWeg(VAK), ob);
    };
    expect(boomFouten(opbouwVan(zetEronder(metLagen(3), "ladevak")), "bak")).toEqual([]);
    expect(boomFouten(opbouwVan(metLagen(4)), "bak")).toEqual([]);
    const vijf = zetEronder(metLagen(4), "ladevak");
    expect(boomFouten(opbouwVan(vijf), "bak")).toEqual([{ code: "opbouwLaag", romp: "r4", waarden: { laag: 5, max: 4 } }]);
    expect(zwenkFouten(vijf).map((f) => f.code)).toContain("opbouwLaag");
  });
  it("ZO1: op de romp eronder past naast de doos geen andere romp", () => {
    const ob = structuredClone(opbouwVan(VAK)) as Opbouw;
    ob.knopen.r3 = { ouder: "r2", plaats: { op: "links" }, koppeling: { soort: "vast" } };
    const o = metOpbouw(VAK, ob);
    expect(zwenkFouten(o).map((f) => [f.code, f.romp])).toEqual([["opbouwZone", "r3"]]);
    expect(berekenTemplate(o).blokken.some((b) => b.id.startsWith("r3~"))).toBe(false);
  });
  it("GG3: het bestand heen en terug; de voorbeelden staan nog niet in de keuzelijst", () => {
    for (const o of [VAK, KAST]) {
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok && terug.ontwerp).toEqual(o);
    }
    expect(VOORBEELDEN_OPBOUW.map((v) => v.id)).not.toContain("ladevak");
  });
});

describe("FA2, MO5: de maten en de plaats", () => {
  it("Li en Wi van de doos, een eigen Hi: 320 × 150 × 42 en 360 × 180 × 130", () => {
    for (const [o, m, h] of [[VAK, [320, 150, 42], 44.2], [KAST, [360, 180, 130], 132.2]] as const) {
      const x = maat(o, onderVan(o));
      expect([x.Li, x.Wi, x.Hi]).toEqual(m);
      expect([x.x, x.y]).toEqual([0, -h]);
      expect(maat(o, "bak").y).toBe(0);
    }
  });
  it("de doos en alles erop blijven op hun plaats; de romp eronder ligt van − haar hoogte tot onder de doos", () => {
    for (const [o, r, h] of [[VAK, rVak, 44.2], [KAST, rKast, 132.2]] as const) {
      const zonder = berekenTemplate(haalEronderWeg(o));
      const voor = `${onderVan(o)}~`;
      expect(r.blokken.filter((b) => !b.id.startsWith(voor))).toEqual(zonder.blokken);
      expect(hoogte(r, voor)[0]).toBeCloseTo(-h, 6);
      expect(hoogte(r, voor)[1]).toBeCloseTo(-0.2, 6);
      expect(hoogte(r, "")[0]).toBe(0);
      expect(r.buitenmaat.hoogte).toBeCloseTo(zonder.buitenmaat.hoogte + h, 6);
      expect([r.buitenmaat.lengte, r.buitenmaat.breedte]).toEqual([zonder.buitenmaat.lengte, zonder.buitenmaat.breedte]);
    }
    expect([rVak.buitenmaat.hoogte, rKast.buitenmaat.hoogte]).toEqual([126.4, 214.4]);
  });
  it("MO5, LC2, LK1: één lade over de volle lengte onder een dicht dek; of 3 rijen met ladeplanken en een bovenplaat", () => {
    const karton = (r: typeof rVak) => Object.fromEntries(r.karton.filter((k) => /Z[OP]$/.test(k.code)).map((k) => [k.code, [k.lengte, k.breedte, k.aantal]]));
    expect(karton(rVak)).toEqual({ AZO: [320, 152, 1], BZO: [324, 44, 1], CZO: [152, 44, 2], ST1ZO: [149.5, 38.5, 2], DK1ZO: [318, 150.5, 1], LB1ZO: [309, 146, 1], LV1ZO: [313, 37, 2], LZ1ZO: [146, 37, 2] });
    expect(karton(rKast)).toMatchObject({ AZP: [360, 182, 1], BZP: [364, 132, 1], CZP: [182, 132, 2], LG1ZP: [359.5, 181.5, 3], LV1ZP: [358, 39, 4], LV2ZP: [358, 40, 2] });
    expect([rVak.lades!.length, rKast.lades!.length]).toEqual([1, 3]);
    for (const l of [...rVak.lades!, ...rKast.lades!]) expect(l.richting).toEqual([0, 0, 1]);
    for (const r of [rVak, rKast]) expect(r.meldingen).toEqual([]);
    for (const r of [rVak, rKast]) expect(blokkenZonderPlaat(r)).toEqual([]);
  });
  it("MO5: de wanden C lopen door tot de voorrand, in het geheel en in de losse doos van de handleiding", () => {
    for (const [o, r, z] of [[VAK, rVak, "ZO"], [KAST, rKast, "ZP"]] as const) {
      const voor = `${onderVan(o)}~`;
      const c = r.blokken.find((b) => b.id === `${voor}C1`)!;
      expect(c.max[2]).toBe(r.blokken.find((b) => b.id === "B2")!.max[2]);
      const los = losseRompen(o, r).find((d) => d.romp === onderVan(o))!;
      expect(los.r.karton.map((k) => [`${k.code}${z}`, k.lengte, k.breedte, k.aantal])).toEqual(r.karton.filter((k) => k.code.endsWith(z)).map((k) => [k.code, k.lengte, k.breedte, k.aantal]));
    }
  });
  it("SI2: de voetjes staan onder de romp eronder, op dezelfde plaatsen als onder een doos", () => {
    for (const voetjes of [{ soort: "blokjes" }, { soort: "gekocht" }] as Voetjes[]) {
      const met = (o: Ontwerp): Ontwerp => ({ ...o, modulair: { ...o.modulair!, voetjes } });
      const r = berekenTemplate(met(VAK));
      const gewoon = berekenTemplate(met(haalEronderWeg(VAK)));
      const plan = r.modulair!.voetjes!;
      expect(plan.onderkant).toEqual({ lengte: 324, breedte: 154, blok: "r2~A" });
      expect(plan.plaatsen).toEqual(gewoon.modulair!.voetjes!.plaatsen);
      for (const id of plan.blokken) expect(r.blokken.find((b) => b.id === id)!.max[1]).toBeLessThanOrEqual(-44.2);
      expect(r.blokken.filter((b) => plan.blokken.includes(b.id)).map((b) => [b.min[0], b.min[2]])).toEqual(gewoon.blokken.filter((b) => gewoon.modulair!.voetjes!.blokken.includes(b.id)).map((b) => [b.min[0], b.min[2]]));
      expect(r.buitenmaat.hoogte).toBeCloseTo(126.4 + plan.hoogte, 6);
      expect(() => handleidingStappen(met(VAK), r)).not.toThrow();
    }
  });
});

describe("FA3, OB7, ET3: de naam, de letter en wat zij afleidt", () => {
  it("Ladevak (de letter ZO), of Ladekast bij meer rijen (ZP); een eigen soort", () => {
    expect(rompNaam(VAK, "r2")).toEqual({ sleutel: "box.romp.onder" });
    expect(rompNaam(KAST, "r2")).toEqual({ sleutel: "box.romp.ladekast" });
    expect(soortNaamVan(KAST, "r2")).toEqual({ sleutel: "box.romp.ladekast" });
    expect([isLadekast(VAK), isLadekast(KAST), isLadekast(doos6())]).toEqual([false, true, false]);
    expect(rompLetters(VAK, rVak.modulair!.zwenk!.soorten).get("r2")).toBe("ZO");
    expect(rompLetters(KAST, rKast.modulair!.zwenk!.soorten).get("r2")).toBe("ZP");
    // de naam van een deel met die letter (de stuklijst in de app)
    expect(["AZO", "AZP"].map((c) => LETTER_NAMEN.find(([p]) => p.test(c))?.[1])).toEqual(["box.romp.onder", "box.romp.ladekast"]);
    expect(soortSleutel(VAK, "r2")).toContain("|onder|");
    expect(rKast.modulair!.rompDelen!.find((d) => d.romp === "r2")!.naam).toEqual({ sleutel: "box.romp.ladekast" });
  });
  it("een etiket mag op elke wand van de romp eronder; de doos houdt haar wanden met armen", () => {
    expect(etiketBedekt(VAK, "r2")).toEqual([]);
    expect(etiketBedekt(VAK, "bak")).toEqual(["voor", "achter"]);
  });
  it("BO8: geen boorgat in de romp eronder; evenveel gaten als zonder haar", () => {
    const telling = boorgatTelling(rVak);
    expect(telling).toEqual(boorgatTelling(berekenTemplate(haalEronderWeg(VAK))));
    expect(Object.keys(telling.perCode).filter((c) => c.endsWith("ZO"))).toEqual([]);
  });
});

describe("OB8, LC2: de bovenkant van de romp eronder is dicht", () => {
  const fouten = (cel: Ruimte["inhoud"][string]) => zwenkFouten(metOnder(VAK, { ...ladeRijen(1), inhoud: { "0.0": cel } })).map((f) => [f.code, f.pad]);
  it("een klep, een dekseltje en een plateau: klepOnderRomp; een losse bak, een inzet en een schuifdeksel: opbouwOnderDicht", () => {
    for (const cel of [[{ dek: { soort: "klep" } }], [{ dek: { soort: "los" } }], [{ module: { soort: "plateau" } }]] as Ruimte["inhoud"][string][]) expect(fouten(cel)).toEqual([["klepOnderRomp", "r2~0.0.0"]]);
    for (const cel of [[{ module: { soort: "bak", ruimte: legeRuimte() } }], [{ module: { soort: "inzet" } }], [{ dek: { soort: "schuif" } }]] as Ruimte["inhoud"][string][]) expect(fouten(cel)).toEqual([["opbouwOnderDicht", "r2~0.0.0"]]);
    expect(fouten(ladeRijen(1).inhoud["0.0"]!)).toEqual([]);
  });
});

describe("HB1, HB3, VG1, KA1: de volgorde en het kantelen", () => {
  it("de doos op de romp eronder lijmen is de eerste samenvoeging, met de doos alleen buiten bekleed", () => {
    const { samen, montage } = montages(rVak.modulair!.zwenk!);
    expect(samen.map((s) => s.id)).toEqual(["vastOpRand.bak", "armenOpDoos", "vastOpRand.r1", "bakkenOpArmen"]);
    expect(samen[0]).toEqual({ id: "vastOpRand.bak", delen: ["r2", "bak"], verbinding: "lijm", opRand: true, fase: { bak: 3 }, voor: { bak: 4 } });
    expect(samen.slice(1).map((s) => s.na)).toEqual([["vastOpRand.bak"], ["armenOpDoos"], ["armenOpDoos", "vastOpRand.r1"]]); // FA21
    expect(montage.has("r2")).toBe(false);
    expect(zwenkBouwplan(rVak).delen[0]).toMatchObject({ id: "r2", lid: "lid.rompOnder", naam: "box.romp.onder" });
  });
  it("een doos zonder armen op een romp eronder: dezelfde eerste samenvoeging, de doos is dan al af", () => {
    const o = zetEronder(metOpbouw(haalEronderWeg(VAK), { knopen: {} }), "ladevak");
    const r = berekenTemplate(o);
    expect(zwenkBouwplan(r).samen[0]).toEqual({ id: "vastOpRand.bak", delen: ["r1", "bak"], verbinding: "lijm", opRand: true });
    expect(() => handleidingStappen(o, r)).not.toThrow();
  });
  it("handleidingStappen: eerst de romp eronder, dan de doos erop; niets ontbreekt", () => {
    for (const [o, r] of [[VAK, rVak], [KAST, rKast]] as const) {
      const ids = handleidingStappen(o, r).map((s) => s.id);
      const op = (id: string) => ids.findIndex((x) => x.startsWith(id));
      expect(op("r2~")).toBeGreaterThan(0);
      expect(op("r2~")).toBeLessThan(op("bak~"));
      expect(ids.map((x) => x.startsWith("r2~")).lastIndexOf(true)).toBeLessThan(op("samen.vastOpRand.bak"));
      expect(op("samen.vastOpRand.bak")).toBeLessThan(op("samen.vastOpRand.r1"));
      expect(op("samen.armenOpDoos")).toBeLessThan(op("samen.bakkenOpArmen"));
      expect(ids.at(-1)).toBe("klaar");
    }
  });
  it("VG1: de lades van de romp eronder openen in de laatste fase, ook na een klep op een zwenkbak", () => {
    expect(openFasen(rKast).map((f) => [f.soort, f.ids.length])).toEqual([["zwenk", 2], ["inhoud", 3]]);
    const klep: Ruimte = { ...ladeRijen(1), inhoud: { "0.0": [{ dek: { soort: "klep" } }] } };
    const r = berekenTemplate({ ...VAK, modulair: { ...VAK.modulair!, rompen: { ...VAK.modulair!.rompen, zwenkRechts: { ruimte: klep } } } });
    expect(openFasen(r).at(-1)!.ids).toEqual(["r2~0.0.0"]);
    expect(openFasen(r)).toHaveLength(3);
  });
  it("KA1: het grondvlak is de romp eronder; haar massa telt mee en zij is niet vol bij één kant vol", () => {
    const zonder = kantelGevallen(haalEronderWeg(KAST), berekenTemplate(haalEronderWeg(KAST)));
    const met = kantelGevallen(KAST, rKast);
    const een = (l: typeof met) => l.find((g) => g.geval === "eenKant")!;
    expect(een(met).massa).toBeGreaterThan(een(zonder).massa);
    expect(Math.abs(een(met).x)).toBeLessThan(Math.abs(een(zonder).x));
    expect(met.every((g) => g.buiten < 0)).toBe(true);
  });
});
