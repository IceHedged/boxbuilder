// 27.35 MO2–MO4, FA1, FA7, FA8 (0.9.12): de modules in een romp van de opbouw: het handvatschot, de klep met klepstop op
// een zwenkbak, de lade onder de middenbak en het vrije deel van een wand met draaipunten. De botsingen en de handleiding:
// opbouw-modules.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { HANDVAT, handvatMaten, handvatPlaat } from "../../../src/boxbuilder/kern/modulair/module/handvat";
import { metRompRuimte, rompOntwerp } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { dichteDelen } from "../../../src/boxbuilder/vormen/zwenk/afleiding";
import { buitenKant, dichtBereik, metKlepstop, moduleFouten, rompBeweegt } from "../../../src/boxbuilder/vormen/zwenk/modules";
import { STANDAARD_OPBOUW, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { doos6Kaal, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";
import { DOOS2_RUIMTE, doos2, HANDVAT_RUIMTE, metMiddenbak } from "../../helpers/zwenk-modules";

const ZD = voorbeeldRomp("zwenk");
const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x;
const code = (o: Ontwerp, g: object, pad: string): string => {
  const x = pasToe(o, g as Gereedschap, pad);
  return isW(x) ? (/^weiger\.(.+)\.reden$/.exec(x.reden)?.[1] ?? x.reden) : "";
};
const doe = (o: Ontwerp, g: object, pad: string): Ontwerp => {
  const x = pasToe(o, g as Gereedschap, pad);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const D6 = metRompRuimte(doos6Kaal(), "r1", HANDVAT_RUIMTE);
const R6 = berekenTemplate(D6);
const D2 = doos2();

describe("MO3: de maten van het handvatschot", () => {
  it("de uitsteek 40 (25 tot en met 80); het greepgat 80 × 25 met ronde einden 12,5", () => {
    expect(handvatMaten(150)).toEqual({ uitsteek: 40, gat: { lengte: 80, hoogte: 25, straal: 12.5 }, past: true });
    expect([handvatMaten(150, 10).uitsteek, handvatMaten(150, 25).uitsteek, handvatMaten(150, 80).uitsteek, handvatMaten(150, 95).uitsteek]).toEqual([25, 25, 80, 80]);
  });
  it("een bak smaller dan 110: het gat is Wi − 30; onder 50: het past niet", () => {
    expect(handvatMaten(110).gat.lengte).toBe(80);
    expect(handvatMaten(100).gat.lengte).toBe(70);
    expect(handvatMaten(50)).toMatchObject({ gat: { lengte: 20, straal: 10 }, past: true });
    expect(handvatMaten(49.5).past).toBe(false);
  });
  it("de plaat: het gat midden in de lengte, 12 onder de bovenrand; de bovenhoeken rond met straal 12", () => {
    const { omtrek, gat } = handvatPlaat(149.5, 98, handvatMaten(150).gat);
    expect(gat).toMatchObject({ x: 34.75, y: 61, l: 80, b: 25, vorm: { vorm: "afgerond", straal: 12.5 } });
    expect(98 - (gat.y + gat.b)).toBe(HANDVAT.gat.onderRand);
    // de onderhoeken recht, de bovenhoeken een boog: het punt (L, H) zelf ligt niet op de omtrek
    expect(omtrek.slice(0, 2)).toEqual([[0, 0], [149.5, 0]]);
    expect(omtrek.some(([x, y]) => x === 149.5 && y === 98)).toBe(false);
    expect(omtrek).toContainEqual([149.5, 86]);
    expect(omtrek).toContainEqual([137.5, 98]);
    for (const [x, y] of omtrek.filter(([px, py]) => px > 137.5 && py > 86)) expect(Math.hypot(x - 137.5, y - 86)).toBeCloseTo(12, 5);
  });
});

describe("MO3, FA8: het handvatschot in de middenbak van doos 6", () => {
  const hv = R6.blokken.filter((b) => b.code === "HVZM");
  it("de stuklijst: twee lagen grijsbord van 149,5 × 98 met het greepgat; het doorlopende schot vervalt", () => {
    const plaat = R6.karton.find((k) => k.code === "HVZM")!;
    expect(plaat).toMatchObject({ aantal: 2, lengte: 149.5, breedte: 98 });
    expect(plaat.gaten).toHaveLength(1);
    expect(plaat.gaten![0]).toMatchObject({ l: 80, b: 25, y: 61 });
    expect(plaat.vorm!.length).toBeGreaterThan(4);
    expect(R6.karton.some((k) => k.code === "SLZM")).toBe(false);
    expect((nl as Record<string, string>)["deel.HV"]).toBe("Handvatschot");
  });
  it("3D: twee lagen naast elkaar op de plaats van het schot, 40 boven de rand, met het gat erin", () => {
    const rand = Math.max(...R6.blokken.filter((b) => b.code === "BZM").map((b) => b.max[1]));
    const top = Math.max(...hv.map((b) => b.max[1]));
    // de rand van het karton + de bekleding (0,2) + de uitsteek, op 0,5 (H1.1)
    expect(top - rand - 0.2).toBeCloseTo(40, 0);
    expect(new Set(hv.map((b) => b.stuk))).toEqual(new Set(["r1~HV1.1", "r1~HV1.2"]));
    expect([Math.min(...hv.map((b) => b.min[0])), Math.max(...hv.map((b) => b.max[0]))]).toEqual([-2, 2]);
    for (const b of hv) expect(b.max[0] - b.min[0]).toBeCloseTo(2, 6);
    // het midden van het greepgat (z = 0, 24,5 onder de bovenrand): geen stuk van de plaat
    const y = top - HANDVAT.gat.onderRand - HANDVAT.gat.hoogte / 2;
    expect(hv.filter((b) => b.min[2] < -1 && b.max[2] > 1 && b.min[1] < y && b.max[1] > y)).toEqual([]);
    // naast het gat (z = 60) wel
    expect(hv.filter((b) => b.min[2] < 60 && b.max[2] > 60 && b.min[1] < y && b.max[1] > y)).toHaveLength(2);
  });
  it("de korte schotten tegen het handvatschot zijn t ÷ 2 korter: 25,5 in plaats van 26,5", () => {
    // (zonder handvat: 26,5; opbouw-modules.zwaar.test.ts)
    expect(R6.karton.filter((k) => k.code === "SKZM")).toMatchObject([{ aantal: 2, lengte: 25.5 }]);
    const sk = R6.blokken.filter((b) => b.code === "SKZM");
    expect(sk.map((b) => [b.min[0], b.max[0]]).sort((a, b) => a[0]! - b[0]!)).toEqual([[-27.8, -2.2], [2.2, 27.8]]);
  });
  it("de bekleding: schotpapier om beide lagen, (L + 16) × (2H + 2t); de buitenmaat telt het handvat mee", () => {
    const papier = R6.bekleding.find((v) => v.id === "r1~schotten")!.extra!.schotten!;
    // (FA33: met de hoogte van de rand van de bak, waar de flappen ophouden)
    expect(papier).toMatchObject([{ code: "SKZM", lengte: 41.5, breedte: 115, aantal: 2 }, { code: "HVZM", lengte: 165.5, breedte: 200, aantal: 1, rand: 4, handvat: { rand: 57.5, hoek: 12 } }]);
    expect(papier).toHaveLength(2);
    expect(R6.bekleding.find((v) => v.id === "r1~schotten")!.blokken.filter((b) => b.id.startsWith("r1~HV"))).toHaveLength(hv.length);
    expect(R6.buitenmaat.hoogte).toBeCloseTo(Math.max(...hv.map((b) => b.max[1])), 6);
    expect(R6.meldingen).toEqual([]);
  });
  it("het bestand bewaart de keuze; een uitsteek buiten 25 tot en met 80 leest het niet", () => {
    const terug = leesOntwerp(schrijfOntwerp(D6));
    expect(terug.ok && terug.ontwerp.modulair?.rompen?.r1?.ruimte.handvat).toEqual({ schot: 0 });
    const fout = metRompRuimte(doos6Kaal(), "r1", { ...HANDVAT_RUIMTE, handvat: { schot: 0, uitsteek: 90 } });
    expect(leesOntwerp(schrijfOntwerp(fout)).ok).toBe(false);
    expect(leesOntwerp(schrijfOntwerp(metRompRuimte(doos6Kaal(), "r1", { ...HANDVAT_RUIMTE, handvat: { schot: 0, uitsteek: 60 } }))).ok).toBe(true);
  });
  it("de zwenkdoos van nu (zonder opbouw) bouwt geen handvat", () => {
    const o = { ...ZD, modulair: { ...ZD.modulair!, ruimte: HANDVAT_RUIMTE } };
    const r = berekenTemplate(o);
    expect(r.karton.some((k) => k.code.startsWith("HV"))).toBe(false);
    expect(r.karton.some((k) => k.code === "SL")).toBe(true);
    expect(moduleFouten(o)).toEqual([]);
  });
});

describe("MO3: wat het handvatschot weigert", () => {
  it("`handvatSmal`: een bak smaller dan 50: gemeld en zonder handvat gebouwd", () => {
    const o = metRompRuimte(metMaten({ Li: 300, Wi: 45, Hi: 60, hb: 60 }, metMiddenbak()), "r1", HANDVAT_RUIMTE);
    expect(moduleFouten(o)).toEqual([{ code: "handvatSmal", pad: "r1~", waarden: { breedte: 45, min: 50 } }]);
    const r = berekenTemplate(o);
    expect(r.meldingen.filter((m) => m.code === "zwenk-handvatSmal")).toHaveLength(1);
    expect(r.karton.some((k) => k.code.startsWith("HV"))).toBe(false);
  });
  it("`handvatRand`: in een romp met een romp op haar rand (de doos): gemeld en niet gebouwd", () => {
    const o = { ...doos6Kaal(), modulair: { ...doos6Kaal().modulair!, ruimte: HANDVAT_RUIMTE } };
    expect(moduleFouten(o)).toEqual([{ code: "handvatRand", pad: "", waarden: {} }]);
    expect(berekenTemplate(o).karton.some((k) => k.code.startsWith("HV"))).toBe(false);
  });
  it("elke weigering heeft een reden, een remedie en een melding, in beide talen", () => {
    for (const t of [nl, en] as Record<string, string>[])
      for (const c of ["handvatSmal", "handvatRand", "klepOnderRomp"]) for (const k of [`weiger.${c}.reden`, `weiger.${c}.remedie`, `melding.zwenk-${c}`]) expect(t[k], k).toBeTruthy();
  });
});

describe("MO2, FA7: een klep op een romp die beweegt, heeft altijd een klepstop", () => {
  const metKlep = doe(D2, { soort: "dek", dek: { soort: "klep" } }, "zwenkLinks~0.0.0");
  it("welke rompen bewegen: de zwenkbakken, niet de doos en niet de middenbak", () => {
    expect(["bak", "r1", "zwenkLinks", "zwenkRechts"].map((n) => rompBeweegt(D2, n))).toEqual([false, false, true, true]);
    expect([buitenKant(D2, "zwenkLinks"), buitenKant(D2, "zwenkRechts"), buitenKant(D2, "r1")]).toEqual(["links", "rechts", undefined]);
  });
  it("de klep krijgt vanzelf de klepstop en scharniert aan de buitenkant van de doos", () => {
    const ro = rompOntwerp(metKlep, "zwenkLinks");
    expect(ro.modulair!.ruimte.inhoud["0.0"]![0]!.dek).toEqual({ soort: "klep" });
    expect(metKlepstop(metKlep, "zwenkLinks", ro).modulair!.ruimte.inhoud["0.0"]![0]!.dek).toEqual({ soort: "klep", klepstop: {}, kant: "links" });
    // (gebouwd hetzelfde als met de klepstop en de kant uitgeschreven: opbouw-modules.zwaar.test.ts)
    const r = berekenTemplate(metKlep);
    const s = r.scharnieren!.find((x) => x.id === "zwenkLinks~klep.0.0.0")!;
    // 27.25, klepstop: ten hoogste 100°; het scharnier ligt aan de linker kopwand van de linker bak
    expect((s.hoek * 180) / Math.PI).toBeLessThanOrEqual(100 + 1e-6);
    expect(s.punt[0]).toBeLessThan(-150);
    expect(r.band?.length ?? 0).toBeGreaterThan(0);
  });
  it("een gekozen scharnierkant en een gekozen klepstop blijven", () => {
    const o = doe(D2, { soort: "dek", dek: { soort: "klep", kant: "achter", klepstop: { hoek: 90 } } }, "zwenkRechts~0.0.0");
    const ro = rompOntwerp(o, "zwenkRechts");
    expect(metKlepstop(o, "zwenkRechts", ro)).toBe(ro);
  });
  it("de middenbak beweegt niet: haar klep blijft zonder klepstop; de zwenkdoos van nu ook", () => {
    const o = doe(D2, { soort: "dek", dek: { soort: "klep" } }, "r1~0.0.0");
    const ro = rompOntwerp(o, "r1");
    expect(metKlepstop(o, "r1", ro)).toBe(ro);
    const zd = doe(ZD, { soort: "dek", dek: { soort: "klep" } }, "zwenkLinks~0.0.0");
    const rz = rompOntwerp(zd, "zwenkLinks");
    expect(metKlepstop(zd, "zwenkLinks", rz)).toBe(rz);
  });
  it("`klepOnderRomp`: een klep in het vak van de doos onder de middenbak, en op een bak met een bak erop", () => {
    const o = { ...D2, modulair: { ...D2.modulair!, ruimte: { ...DOOS2_RUIMTE, inhoud: {} } } };
    expect(code(o, { soort: "dek", dek: { soort: "klep" } }, "0.1.0")).toBe("klepOnderRomp");
    // op een zwenkbak met een tweede laag erop
    const ob = structuredClone(D2.modulair!.zwenk!.opbouw!) as Opbouw;
    ob.knopen.r2 = { ouder: "zwenkLinks", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a3" } };
    ob.armstellen!.a3 = { soort: "ketting" };
    const hoog = { ...o, modulair: { ...o.modulair!, zwenk: { ...o.modulair!.zwenk!, opbouw: ob } } };
    expect(code(hoog, { soort: "dek", dek: { soort: "klep" } }, "zwenkLinks~0.0.0")).toBe("klepOnderRomp");
    expect(code(hoog, { soort: "dek", dek: { soort: "klep" } }, "r2~0.0.0")).toBe("");
    // uit een bestand: gemeld
    const best = metRompRuimte(hoog, "zwenkLinks", { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: { "0.0": [{ dek: { soort: "klep" } }] } });
    expect(zwenkFouten(best).map((f) => [f.code, f.pad])).toContainEqual(["klepOnderRomp", "zwenkLinks~0.0.0"]);
  });
  it("de zwenkdoos van nu: een klep in het middelste vak van de doos mag, zoals altijd", () => {
    const o = { ...ZD, modulair: { ...ZD.modulair!, ruimte: { ...DOOS2_RUIMTE, inhoud: {} } } };
    expect(code(o, { soort: "dek", dek: { soort: "klep" } }, "0.1.0")).toBe("");
  });
});

describe("FA1: het dichte deel van een wand met draaipunten", () => {
  it("doos 2: dicht tot 40,5 + 58,05 + 12 = 110,55 van elke kopwand; vrij in het midden 103,3", () => {
    expect(dichtBereik(D2, "zwenkLinks")).toBeCloseTo(110.55, 2);
    const delen = dichteDelen(D2, "bak", (k) => dichtBereik(D2, k)) as { van: number; tot: number }[];
    expect(delen.map((d) => [d.van, d.tot].map((x) => Math.round(x * 100) / 100))).toEqual([[-162.2, -51.65], [51.65, 162.2]]);
    expect(delen[1]!.van - delen[0]!.tot).toBeCloseTo(103.3, 1);
  });
  it("de standaard en een romp die zelf zwenkt: de hele wand; de middenbak: geen dicht deel", () => {
    expect(dichteDelen(ZD, "bak", () => 100)).toBe("heel");
    expect(dichteDelen(D2, "zwenkLinks", () => 100)).toBe("heel");
    expect(dichteDelen(D2, "r1", () => 100)).toEqual([]);
    expect(dichtBereik(D2, "r1")).toBeUndefined();
  });
});

describe("MO4: een lade in het middelste vak van de doos onder de middenbak (doos 2)", () => {
  const leeg = { ...D2, modulair: { ...D2.modulair!, ruimte: { ...DOOS2_RUIMTE, inhoud: {} } } };
  it("de lade naar voren mag in het middelste vak (80 breed), niet in een vak bij de draaipunten", () => {
    expect(code(leeg, { soort: "lade", kant: "voor" }, "0.1.0")).toBe("");
    expect(code(leeg, { soort: "lade", kant: "achter" }, "0.1.0")).toBe("");
    expect(code(leeg, { soort: "lade", kant: "voor" }, "0.0.0")).toBe("zwenkArmWand");
    expect(code(leeg, { soort: "lade", kant: "voor" }, "0.2.0")).toBe("zwenkArmWand");
  });
  it("een middelste vak dat breder is dan het vrije deel (3 gelijke vakken: 104,9): geweigerd", () => {
    const breed = { ...leeg, modulair: { ...leeg.modulair!, ruimte: { ...DOOS2_RUIMTE, vakindeling: { ...DOOS2_RUIMTE.vakindeling, rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: {} } } };
    expect(code(breed, { soort: "lade", kant: "voor" }, "0.1.0")).toBe("zwenkArmWand");
  });
  it("de zwenkdoos van nu houdt de hele wand dicht", () => {
    const o = { ...ZD, modulair: { ...ZD.modulair!, ruimte: { ...DOOS2_RUIMTE, inhoud: {} } } };
    expect(code(o, { soort: "lade", kant: "voor" }, "0.1.0")).toBe("zwenkArmWand");
  });
  it("doos 2 bouwt: de lade met een dichte bovenkant (LC2), zonder melding van de armen", () => {
    expect(D2.modulair!.ruimte.inhoud["0.1"]![0]).toMatchObject({ dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } });
    expect(zwenkFouten(D2)).toEqual([]);
    const r = berekenTemplate(D2);
    expect(r.lades!.find((l) => l.id === "0.1.0")).toMatchObject({ richting: [0, 0, 1] });
    expect(r.meldingen.filter((m) => m.code.startsWith("zwenk-"))).toEqual([]);
  });
  it("de standaardboom van de opbouw is niet veranderd", () => {
    expect(Object.keys(STANDAARD_OPBOUW.knopen)).toEqual(["zwenkLinks", "zwenkRechts"]);
  });
});
