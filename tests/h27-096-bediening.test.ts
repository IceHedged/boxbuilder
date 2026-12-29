// H27, 27.31 RP1, RP6, TO1, TO2, ZN1–ZN4, LO1–LO3 en 27.32 V574–V576 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap D):
// de bediening van de drie nieuwe basissen en van meer rompen, voor zover de kern haar levert (MK4: de UI rekent niets
// uit). (a) de zes chips van de basis, de melding `basisMaat` en de weigering `basisRompen`; (b) de invoer per basis;
// (c) de keuzes in elke romp, gekeurd op het hele ontwerp; de rompen als keuze, in het venster Opbouw en onder de muis;
// (d) elke weigering met reden en remedie (nl en en); (e) de regels van de botsingscontrole (KB5) voor de gebruiker;
// (f) V575: een knop op een valklep in de wand van een zwenkbak.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { BASISSEN } from "../src/boxbuilder/kern/modulair/basis";
import * as oud from "../src/boxbuilder/kern/modulair/bediening";
import { basisKeuzes } from "../src/boxbuilder/kern/modulair/bediening";
import { LADETOREN, ZWENK, ZWENK_SPLITPEN } from "../src/boxbuilder/kern/modulair/boom";
import { isWeigering, pasToe, pasToeMeldingen, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { celMaat as celMaatOud, cellenOnder, opbouwBoom, zetVakindeling } from "../src/boxbuilder/kern/modulair/plaats";
import * as rb from "../src/boxbuilder/kern/modulair/romp-bediening";
import { ROMP_RECHTS, ZWENK_LINKS, ZWENK_RECHTS } from "../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { zwenkFouten } from "../src/boxbuilder/vormen/zwenk/regels";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { werkerBotsing } from "../src/boxbuilder/ui/studio/botsingoordeel";
import { maakControle, RUST_MS, type ControleStaat } from "../src/boxbuilder/ui/studio/handleidingcontrole";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};
const weiger = (o: Ontwerp, g: Gereedschap, pad: string): Weigering => {
  const x = pasToe(o, g, pad);
  if (!isWeigering(x)) throw new Error("niet geweigerd");
  return x;
};
/** (d): een weigering heeft een reden en een remedie met een tekst in nl en en. */
const metTekst = (w: Weigering | undefined) => {
  expect(w).toBeDefined();
  for (const t of [NL, EN]) {
    expect(t[w!.reden], w!.reden).toBeTruthy();
    expect(t[w!.remedie], w!.remedie).toBeTruthy();
  }
};
const T = voorbeeldRomp("toren");
const Z = voorbeeldRomp("zwenk");
const L = voorbeeldRomp("ladetoren");
const LEEG = voorbeeld("leeg");
const NAAI = voorbeeld("naaidoos");

describe("(a) V574, RP6: de basiskeuze toont alle basissen; wisselen meldt `basisMaat`; `basisRompen` weigert met reden en remedie", () => {
  it("MU40, V574: zes chips in de volgorde van de tabel BASIS, elk met een naam in nl en en", () => {
    expect(basisKeuzes(LEEG).map((k) => k.waarde)).toEqual(["bak", "scharnier", "magneet", "toren", "ladetoren", "zwenk"]);
    expect(basisKeuzes(LEEG).map((k) => k.waarde)).toEqual([...BASISSEN]);
    expect(["toren", "ladetoren", "zwenk"].map((b) => NL[`box.cel.basis.${b}`])).toEqual(["Toren", "Ladetoren", "Zwenkniveaus"]);
    for (const b of BASISSEN) expect(EN[`box.cel.basis.${b}`], b).toBeTruthy();
    for (const [o, basis] of [[T, "toren"], [Z, "zwenk"], [L, "ladetoren"]] as const) expect(basisKeuzes(o).filter((k) => k.aan).map((k) => k.waarde)).toEqual([basis]);
  });
  it("RP6 (V521, V569): van de Naaidoos naar elke nieuwe basis kan; de melding noemt de maten die hun standaard kregen", () => {
    expect(basisKeuzes(NAAI).filter((k) => ["toren", "ladetoren", "zwenk"].includes(k.waarde)).map((k) => k.weigering)).toEqual([undefined, undefined, undefined]);
    expect(pasToeMeldingen(NAAI, { soort: "basis", basis: "toren" }, "")).toEqual([{ code: "basisMaat", waarden: { maten: "Ab, Db, n, H" } }]);
    expect(pasToeMeldingen(NAAI, { soort: "basis", basis: "zwenk" }, "")).toEqual([{ code: "basisMaat", waarden: { maten: "hb, splitpen" } }]);
    expect(pasToeMeldingen(NAAI, { soort: "basis", basis: "ladetoren" }, "")).toEqual([{ code: "basisMaat", waarden: { maten: "Li, Wi, Hi" } }]);
    expect(pasToeMeldingen(NAAI, { soort: "basis", basis: "magneet" }, "")).toEqual([]);
    expect(NL["melding.basisMaat"]).toBe("De basis is gewisseld: deze maten kregen hun standaard: {maten}.");
    expect(EN["melding.basisMaat"]).toContain("{maten}");
  });
  it("RP6: `basisRompen`: met inhoud in een andere romp is elke andere basis grijs, met reden en remedie", () => {
    const o = doe(T, { soort: "inzet" }, "laag2~0.0.0");
    const k = basisKeuzes(o);
    expect(k.map((x) => [x.waarde, x.weigering?.reden])).toEqual([
      ["bak", "weiger.basisRompen.reden"],
      ["scharnier", "weiger.basisRompen.reden"],
      ["magneet", "weiger.basisRompen.reden"],
      ["toren", undefined],
      ["ladetoren", "weiger.basisRompen.reden"],
      ["zwenk", "weiger.basisRompen.reden"],
    ]);
    metTekst(k[0]!.weigering);
    expect([NL["weiger.basisRompen.reden"], NL["weiger.basisRompen.remedie"]]).toEqual(["De andere bakken hebben nog inhoud.", "Maak ze eerst leeg."]);
  });
});

describe("(b) de invoer per basis (TO1, ZN1, ZN3, LO1)", () => {
  it("toren: de invoer van H17.2 (het paneel van de Bakkentoren); een basis met één romp: geen eigen invoer", () => {
    expect(rb.basisInvoer(T)).toEqual({ soort: "toren" });
    expect(rb.basisInvoer(LEEG)).toBeNull();
    expect(rb.basisInvoer(NAAI)).toBeNull();
    // de uitkomst heeft de lagen en de afgeleide maten die het paneel toont
    const r = berekenTemplate(T);
    expect(r.lagen?.map((l) => [l.i, l.helft])).toEqual([[1, "A"], [2, "B"], [3, "A"], [4, "B"], [5, "A"]]);
    expect([r.afgeleid.H, r.afgeleid.hb, r.afgeleid.Sx]).toEqual([160, 30, 122]);
  });
  it("zwenkniveaus: hb (standaard 40) en de splitpen (standaard 4; 2 tot en met 8), door het gereedschap Zwenk", () => {
    expect(rb.basisInvoer(Z)).toEqual({ soort: "zwenk", hb: { waarde: ZWENK.hb, vrij: false }, splitpen: { waarde: ZWENK.splitpen, vrij: false, min: ZWENK_SPLITPEN.min, max: ZWENK_SPLITPEN.max } });
    expect(rb.ZWENK_HB).toBe(40);
    const o = doe(doe(Z, { soort: "zwenk", hb: 50 }, ""), { soort: "zwenk", splitpen: 6 }, "");
    expect(rb.basisInvoer(o)).toMatchObject({ hb: { waarde: 50, vrij: true }, splitpen: { waarde: 6, vrij: true } });
    // terug naar de standaard (het slot)
    expect(rb.basisInvoer(doe(o, { soort: "zwenk", hb: null }, ""))).toMatchObject({ hb: { waarde: 40, vrij: false }, splitpen: { waarde: 6, vrij: true } });
    // ZN3 (V567): buiten 2 tot en met 8: geweigerd met reden en remedie
    const w = weiger(Z, { soort: "zwenk", splitpen: 9 }, "");
    expect(w.reden).toBe("weiger.zwenkSplitpen.reden");
    metTekst(w);
  });
  it("ladetoren: Dm (standaard 60; 30 tot en met 300), de lade onderin (ladevak 42) en de sluiting, door het gereedschap Ladetoren", () => {
    expect(rb.basisInvoer(L)).toEqual({ soort: "ladetoren", dm: { waarde: LADETOREN.dm, vrij: false, min: LADETOREN.dmMin, max: LADETOREN.dmMax }, lade: { aan: false, hoogte: { waarde: LADETOREN.ladevak, vrij: false }, greep: "lusje" }, sluiting: false });
    const o = doe(doe(doe(L, { soort: "ladetoren", dm: 80 }, ""), { soort: "ladetoren", lade: {} }, ""), { soort: "ladetoren", sluiting: "penLus" }, "");
    expect(rb.basisInvoer(o)).toMatchObject({ dm: { waarde: 80, vrij: true }, lade: { aan: true, hoogte: { waarde: 42, vrij: false } }, sluiting: true });
    expect(rb.basisInvoer(doe(o, { soort: "ladetoren", lade: null }, ""))).toMatchObject({ lade: { aan: false } });
    const w = weiger(L, { soort: "ladetoren", dm: 20 }, "");
    expect(w.reden).toBe("weiger.ladetorenDiepte.reden");
    metTekst(w);
  });
  it("LO3, V546: het aantal lades van een romp en de keuze Lade erboven; in de Ladetoren (5 lades van 26) past er geen bij: reden en remedie", () => {
    const rechts = rb.ladesInRomp(L, ROMP_RECHTS)!;
    expect([rechts.aantal, rechts.pad, rechts.keuze.waarde]).toEqual([5, `${ROMP_RECHTS}~0.0.4`, "boven"]);
    expect(rechts.keuze.gereedschap).toEqual({ soort: "lade", boven: true });
    expect(rechts.keuze.weigering?.reden).toBe("weiger.lade.reden");
    metTekst(rechts.keuze.weigering);
    expect(rb.ladesInRomp(L, "bak")!.pad).toBe("0.0.4");
    // een lade minder: er past er weer een boven (de keuze is niet grijs en doet wat zij zegt)
    const vier = doe(L, { soort: "gum" }, `${ROMP_RECHTS}~0.0.4`);
    const k = rb.ladesInRomp(vier, ROMP_RECHTS)!;
    expect([k.aantal, k.keuze.weigering]).toEqual([4, undefined]);
    expect(rb.ladesInRomp(doe(vier, k.keuze.gereedschap, k.pad), ROMP_RECHTS)!.aantal).toBe(5);
    // een andere basis, of een romp die er niet is: niets
    expect(rb.ladesInRomp(T, "laag1")).toBeUndefined();
    expect(rb.ladesInRomp(L, "laag2")).toBeUndefined();
  });
});

describe("(c) RP1, V574: werken in elke romp", () => {
  it("de rompen als keuze: per laag van de toren, de doos en de twee zwenkbakken, de twee rompen van de ladetoren; één romp: geen keuze", () => {
    expect(rb.rompKeuzes(T, "laag3").map((r) => [r.romp, r.naam.sleutel, r.naam.nummer, r.pad, r.aan])).toEqual([
      ["laag1", "box.romp.laag", 1, "", false],
      ["laag2", "box.romp.laag", 2, "laag2~", false],
      ["laag3", "box.romp.laag", 3, "laag3~", true],
      ["laag4", "box.romp.laag", 4, "laag4~", false],
      ["laag5", "box.romp.laag", 5, "laag5~", false],
    ]);
    expect(rb.rompKeuzes(Z, null).map((r) => [r.romp, r.naam.sleutel, r.aan])).toEqual([["bak", "box.romp.doos", true], [ZWENK_LINKS, "box.romp.zwenkLinks", false], [ZWENK_RECHTS, "box.romp.zwenkRechts", false]]);
    expect(rb.rompKeuzes(L, ROMP_RECHTS).map((r) => [r.romp, r.naam.sleutel, r.aan, r.leeg])).toEqual([["bak", "box.romp.links", false, false], [ROMP_RECHTS, "box.romp.rechts", true, false]]);
    // een romp die er niet (meer) is: de eerste; een doos met één romp: geen chips (G22)
    expect(rb.rompKeuzes(T, "laag9").find((r) => r.aan)?.romp).toBe("laag1");
    expect(rb.rompKeuzes(NAAI, null)).toEqual([]);
    expect(rb.rompKeuzes(voorbeeld("leeg"), "laag2")).toEqual([]);
    // de namen staan in nl en en
    for (const s of ["box.romp.werk", "box.romp.laag", "box.romp.doos", "box.romp.links", "box.romp.rechts", "box.romp.zwenkLinks", "box.romp.zwenkRechts", "box.romp.alleen", "box.romp.alleen.tip"]) {
      expect(NL[s], s).toBeTruthy();
      expect(EN[s], s).toBeTruthy();
    }
    expect([NL["box.romp.laag"], NL["box.romp.zwenkLinks"], NL["box.romp.rechts"]]).toEqual(["Bak {n}", "Zwenkbak links", "Romp rechts"]);
  });
  it("TO2: een keuze in laag 2 wordt gekeurd op het hele ontwerp: een lade kan alleen in de onderste bak (in de romp alleen zou zij mogen)", () => {
    const laag2 = rb.ladeKanten(T, "laag2~0.0.0");
    expect(laag2.map((k) => k.weigering?.reden)).toEqual(Array(4).fill("weiger.torenLadeLaag.reden"));
    metTekst(laag2[0]!.weigering);
    // in laag 1 mag de lade naar voren; de andere wanden staan tegen de toren
    expect(rb.ladeKanten(T, "0.0.0").map((k) => [k.waarde, k.weigering?.reden])).toEqual([["voor", undefined], ["rechts", "weiger.torenLadeWand.reden"], ["achter", "weiger.torenLadeWand.reden"], ["links", "weiger.torenLadeWand.reden"]]);
    // TO2: een klep onder het dak of onder de bak erboven; een dicht dek mag. SF1, V334 (0.9.7, stap D; V842): het
    // schuifdeksel kan niet naar voren (de wand tegen de toren), wel naar rechts: de chip kiest die wand (was: grijs)
    const klep = rb.klepKeuzes(T, "laag2~0.0.0");
    expect(klep.map((k) => [k.waarde, k.weigering?.reden])).toEqual([["klep", "weiger.torenKlepDak.reden"], ["los", "weiger.torenKlepDak.reden"], ["schuif", undefined], ["vast", undefined]]);
    expect(klep[2]!.gereedschap).toMatchObject({ dek: { soort: "schuif", kant: "rechts" } });
    for (const k of klep.filter((x) => x.weigering)) metTekst(k.weigering);
    // de keuze doet wat zij zegt, in haar romp
    const na = doe(T, klep[3]!.gereedschap, "laag2~0.0.0");
    expect(Object.keys(na.modulair!.rompen ?? {})).toEqual(["laag2"]);
    expect(rb.celIn(na, "laag2~0.0.0")?.niveau.dek?.soort).toBe("vast");
    expect(rb.celIn(na, "0.0.0")?.niveau.dek).toBeUndefined();
  });
  it("ZN1, ZN2: in een zwenkbak en in de doos eronder: de wanden met de armen, de naad en de rand, elk met reden en remedie", () => {
    const deur = rb.deurKeuzes(Z, `${ZWENK_LINKS}~0.0.0`).kanten;
    expect(deur.map((k) => [k.waarde, k.weigering?.reden])).toEqual([["voor", "weiger.zwenkArmWand.reden"], ["rechts", "weiger.zwenkNaadWand.reden"], ["achter", "weiger.zwenkArmWand.reden"], ["links", undefined]]);
    for (const k of deur.filter((x) => x.weigering)) metTekst(k.weigering);
    expect(rb.ladeKanten(Z, "0.0.0").map((k) => k.weigering?.reden)).toEqual(["weiger.zwenkArmWand.reden", undefined, "weiger.zwenkArmWand.reden", undefined]);
    const klep = rb.klepKeuzes(Z, "0.0.0");
    expect(klep.map((k) => [k.waarde, k.weigering?.reden])).toEqual([["klep", "weiger.zwenkRand.reden"], ["los", "weiger.zwenkRand.reden"], ["schuif", undefined], ["vast", undefined]]);
    metTekst(klep[0]!.weigering);
    // de maat van een cel in een zwenkbak is die van de bak, niet van de doos
    expect(rb.celMaat(Z, `${ZWENK_LINKS}~0.0.0`)!.netto.lengte).toBeLessThan(rb.celMaat(Z, "0.0.0")!.netto.lengte / 2);
  });
  it("LO2: in een romp van de ladetoren: de dichte wanden; een lade naar voren mag", () => {
    const k = rb.ladeKanten(L, `${ROMP_RECHTS}~0.0.4`);
    expect(k.map((x) => [x.waarde, x.aan, x.weigering?.reden])).toEqual([["voor", true, undefined], ["rechts", false, "weiger.ladeTorenWand.reden"], ["achter", false, "weiger.ladeTorenWand.reden"], ["links", false, "weiger.ladeTorenWand.reden"]]);
    metTekst(k[1]!.weigering);
    expect(rb.celIn(L, `${ROMP_RECHTS}~0.0.4`)?.niveau.module?.soort).toBe("lade");
    expect(rb.gumDoel(L, `${ROMP_RECHTS}~0.0.4`)).toBe("lade");
    expect(rb.greepCel(L, [`${ROMP_RECHTS}~0.0.2`])).toBe(`${ROMP_RECHTS}~0.0.2`);
    expect(rb.volgendeGreep(L, `${ROMP_RECHTS}~0.0.2`)).toEqual({ soort: "greep", greep: "halveMaan" });
  });
  it("een romp die er niet is, of een cel die er niet is: geen keuzes (zoals een cel die niet bestaat)", () => {
    expect(rb.celIn(T, "laag9~0.0.0")).toBeUndefined();
    expect(rb.celMaat(T, "laag9~0.0.0")).toBeUndefined();
    expect(rb.klepKeuzes(T, "laag2~3.3.3")).toEqual(oud.klepKeuzes(T, "3.3.3"));
    expect(rb.ladeBovenKeuze(T, "laag9~0.0.0")).toBeUndefined();
  });
  it("G22: een doos met één romp krijgt precies de keuzes van vóór 0.9.6 (dezelfde functie, hetzelfde pad)", () => {
    const paden = ["0.0.0", "0.1.0", "0.0.1", "0.0.0/0.0.0"];
    for (const naam of ["naaidoos", "schrijfdoos", "leeg"] as const) {
      const o = voorbeeld(naam);
      for (const pad of paden) {
        expect(rb.ladeKanten(o, pad)).toEqual(oud.ladeKanten(o, pad));
        expect(rb.klepKeuzes(o, pad)).toEqual(oud.klepKeuzes(o, pad));
        expect(rb.deurKeuzes(o, pad)).toEqual(oud.deurKeuzes(o, pad));
        expect(rb.greepKeuzes(o, pad)).toEqual(oud.greepKeuzes(o, pad));
        expect(rb.dragerKeuzes(o, pad, "niveau")).toEqual(oud.dragerKeuzes(o, pad, "niveau"));
        expect(rb.celMaat(o, pad)).toEqual(celMaatOud(o, pad));
        expect(rb.vakkenDoel(o, pad, false)).toBe(oud.vakkenDoel(o, pad, false));
        expect(rb.volgendeGreep(o, pad)).toEqual(oud.volgendeGreep(o, pad));
      }
      expect(rb.opbouwBomen(o)).toEqual(opbouwBoom(o));
      expect(rb.greepCel(o, paden)).toBe(oud.greepCel(o, paden));
      const r = berekenTemplate(o);
      const c = r.modulair!.cellen[0]!;
      expect(rb.cellenOnderRomp(o, r.modulair!, c.min[0] + 1, c.min[2] + 1, "laag2", "laag3")).toEqual(cellenOnder(r.modulair!, c.min[0] + 1, c.min[2] + 1));
      expect(r.blokken.map((b) => rb.rompVanBlok(o, b)).filter((x) => x !== undefined)).toEqual([]);
      expect(rb.segmentVanPad(o, "")).toBe("bak");
      expect(rb.padVanSegment(o, "bak")).toBe("");
      expect(rb.padVanSegment(o, "0.0.0")).toBe("0.0.0");
    }
  });
  it("MU5 (V580): onder de muis tellen de cellen van één romp: die van het blok onder de muis (wat je ziet), anders de romp waarin gewerkt wordt, anders de eerste", () => {
    const r = berekenTemplate(T);
    const c = r.modulair!.cellen[0]!;
    const [x, z] = [(c.min[0] + c.max[0]) / 2, (c.min[2] + c.max[2]) / 2];
    // de bakken van de toren liggen boven elkaar: zonder regel zouden vijf cellen onder de muis liggen
    expect(cellenOnder(r.modulair!, x, z)).toHaveLength(5);
    expect(rb.cellenOnderRomp(T, r.modulair!, x, z, null)).toEqual(["0.0.0"]);
    expect(rb.cellenOnderRomp(T, r.modulair!, x, z, "laag3")).toEqual(["laag3~0.0.0"]);
    expect(rb.cellenOnderRomp(T, r.modulair!, x, z, null, "laag4")).toEqual(["laag4~0.0.0"]);
    // stap D (V580): het deel onder de muis is van bak 4: die bak telt, ook als er in bak 3 gewerkt wordt (de blinde
    // gebruiker zette met "Werken in: Doos" een inzet in de doos terwijl de muis op de open zwenkbak stond)
    expect(rb.cellenOnderRomp(T, r.modulair!, x, z, "laag3", "laag4")).toEqual(["laag4~0.0.0"]);
    expect(rb.cellenOnderRomp(T, r.modulair!, -999, -999, "laag3")).toEqual([]);
    // V580 (O-096-15): een klik op de buitenkant van een wand (het punt ligt net buiten elke cel): de cel ernaast, van de
    // romp waarin gewerkt wordt (de wand van de toren hoort bij geen romp); verder weg dan de marge: niets
    expect(rb.cellenOnderRomp(T, r.modulair!, c.min[0] - 6, z, "laag3")).toEqual(["laag3~0.0.0"]);
    expect(rb.cellenOnderRomp(T, r.modulair!, x, c.max[2] + rb.WAND_MARGE - 1, null)).toEqual(["0.0.0"]);
    expect(rb.cellenOnderRomp(T, r.modulair!, c.min[0] - 3 * rb.WAND_MARGE, z, "laag3")).toEqual([]);
    // de ladetoren: de rompen staan naast elkaar: een klik in de andere romp gaat naar die romp
    const rl = berekenTemplate(L);
    const cr = rl.modulair!.cellen.find((k) => k.pad === `${ROMP_RECHTS}~0.0.4`)!;
    expect(rb.cellenOnderRomp(L, rl.modulair!, (cr.min[0] + cr.max[0]) / 2, (cr.min[2] + cr.max[2]) / 2, "bak")[0]).toBe(`${ROMP_RECHTS}~0.0.4`);
  });
  it("de romp van een blok: de bakken van de toren, de zwenkbakken, de rompen van de ladetoren; de wanden, het middendeel en de armen horen bij geen romp", () => {
    const tel = (o: Ontwerp) => {
      const per: Record<string, number> = {};
      for (const b of berekenTemplate(o).blokken) per[rb.rompVanBlok(o, b) ?? "-"] = (per[rb.rompVanBlok(o, b) ?? "-"] ?? 0) + 1;
      return per;
    };
    expect(tel(T)).toEqual({ "-": 8, laag1: 5, laag2: 5, laag3: 5, laag4: 5, laag5: 5 });
    expect(tel(Z)).toEqual({ "-": 24, bak: 5, [ZWENK_LINKS]: 5, [ZWENK_RECHTS]: 5 });
    const lt = tel(L);
    expect([lt.bak, lt[ROMP_RECHTS]]).toEqual([29, 34]);
    expect(rb.rompVanPad(T, "laag4~0.0.0")).toBe("laag4");
    expect(rb.rompVanPad(T, "0.0.0")).toBe("laag1");
    expect(rb.rompVanPad(Z, "0.0.0")).toBe("bak");
    expect(rb.padZonderRomp("laag4~0.0.0/0.1.0")).toBe("0.0.0/0.1.0");
  });
  it("MU8: het venster Opbouw heeft een knoop per romp, met de paden van het hele ontwerp", () => {
    const boom = rb.opbouwBomen(Z);
    expect(boom.soort).toBe("doos");
    expect(boom.kinderen.map((k) => [k.soort, k.romp?.sleutel, k.pad])).toEqual([["romp", "box.romp.doos", ""], ["romp", "box.romp.zwenkLinks", `${ZWENK_LINKS}~`], ["romp", "box.romp.zwenkRechts", `${ZWENK_RECHTS}~`]]);
    expect(boom.kinderen[1]!.kinderen[0]!.kinderen[0]).toMatchObject({ soort: "niveau", pad: `${ZWENK_LINKS}~0.0.0` });
    const lt = rb.opbouwBomen(L);
    const lades = lt.kinderen[1]!.kinderen[0]!.kinderen.map((n) => n.kinderen.find((k) => k.soort === "lade")?.pad);
    expect(lades).toEqual([0, 1, 2, 3, 4].map((i) => `${ROMP_RECHTS}~0.0.${i}`));
    expect(rb.opbouwBomen(T).kinderen.map((k) => k.romp?.nummer)).toEqual([1, 2, 3, 4, 5]);
  });
  it("MA7: de vakindeling van een romp: het segment heet naar de romp; `zetVakindeling` zet haar in die romp", () => {
    expect([rb.segmentVanPad(T, ""), rb.segmentVanPad(T, "laag2~"), rb.segmentVanPad(Z, ""), rb.segmentVanPad(Z, `${ZWENK_LINKS}~`), rb.segmentVanPad(T, "laag2~0.0.0")]).toEqual(["laag1", "laag2", "bak", ZWENK_LINKS, "laag2~0.0.0"]);
    expect([rb.padVanSegment(T, "laag1"), rb.padVanSegment(T, "laag3"), rb.padVanSegment(Z, "bak"), rb.padVanSegment(Z, ZWENK_RECHTS)]).toEqual(["", "laag3~", "", `${ZWENK_RECHTS}~`]);
    expect(rb.vakkenDoel(T, "laag2~0.0.0", false)).toBe("laag2~");
    expect(Object.keys(berekenTemplate(T).segmenten)).toEqual(["laag1", "laag2", "laag3", "laag4", "laag5"]);
    const twee = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] } as const;
    for (const [o, segment, romp] of [[T, "laag3", "laag3"], [Z, ZWENK_RECHTS, ZWENK_RECHTS]] as const) {
      const na = zetVakindeling(o, segment, structuredClone(twee) as never);
      if (isWeigering(na)) throw new Error(na.reden);
      expect(Object.keys(na.modulair!.rompen ?? {})).toEqual([romp]);
      expect(berekenTemplate(na).modulair!.cellen.filter((c) => c.pad.startsWith(`${romp}~`)).map((c) => c.pad)).toEqual([`${romp}~0.0.0`, `${romp}~0.1.0`]);
      expect(rb.vakkenSegment(na, berekenTemplate(na), `${romp}~0.1.0`)?.netto.lengte).toBeGreaterThan(0);
    }
    // de eerste romp van de toren heet laag1 (niet "bak")
    const eerste = zetVakindeling(T, "laag1", structuredClone(twee) as never);
    if (isWeigering(eerste)) throw new Error(eerste.reden);
    expect(eerste.modulair!.rompen).toBeUndefined();
    expect(eerste.modulair!.ruimte.vakindeling.rijen[0]!.vakken).toHaveLength(2);
  });
});

describe("(f) V575: een knop op een valklep in de wand van een zwenkbak", () => {
  const PAD = `${ZWENK_LINKS}~0.0.0`;
  const deur = doe(Z, { soort: "deur", kant: "links" }, PAD);
  /** Het ontwerp zoals het uit een bestand kan komen: de regel van `pasToe` voorbij. */
  const uitBestand = (scharnier: "onder" | "boven"): Ontwerp => {
    const o = JSON.parse(JSON.stringify(deur)) as Ontwerp;
    o.modulair!.rompen![ZWENK_LINKS]!.ruimte.inhoud["0.0"]![0]!.deur = { kant: "links", scharnier, greep: "knop" };
    return o;
  };
  it("de knop wordt geweigerd bij het scharnier onder en boven (in welke volgorde ook); links, rechts en een lipje mogen", () => {
    for (const scharnier of ["onder", "boven"] as const) {
      const val = doe(deur, { soort: "deur", scharnier }, PAD);
      const w = weiger(val, { soort: "greep", greep: "knop" }, PAD);
      expect([w.reden, w.remedie, w.waarden]).toEqual(["weiger.zwenkDeurKnop.reden", "weiger.zwenkDeurKnop.remedie", { kant: "links" }]);
      metTekst(w);
      // eerst de knop, dan het scharnier
      expect(weiger(doe(deur, { soort: "greep", greep: "knop" }, PAD), { soort: "deur", scharnier }, PAD).reden).toBe("weiger.zwenkDeurKnop.reden");
      // de optiezone: de chip Knop is grijs met de reden
      expect(rb.greepKeuzes(val, PAD).map((k) => [k.waarde, k.weigering?.reden])).toEqual([["lipje", undefined], ["knop", "weiger.zwenkDeurKnop.reden"]]);
    }
    expect(rb.greepKeuzes(deur, PAD).map((k) => k.weigering)).toEqual([undefined, undefined]);
    expect(zwenkFouten(doe(deur, { soort: "greep", greep: "knop" }, PAD))).toEqual([]);
    expect([NL["weiger.zwenkDeurKnop.reden"], NL["weiger.zwenkDeurKnop.remedie"]]).toEqual(["De knop raakt de wand of de bodem van de zwenkbak als het deurtje opengaat.", "Kies een lipje, of een scharnier links of rechts."]);
  });
  it("in de doos (niet een zwenkbak) geldt de regel niet", () => {
    const o = doe(doe(doe(Z, { soort: "deur", kant: "links" }, "0.0.0"), { soort: "deur", scharnier: "onder" }, "0.0.0"), { soort: "greep", greep: "knop" }, "0.0.0");
    expect(zwenkFouten(o)).toEqual([]);
  });
  it("uit een bestand: gebouwd en gemeld (`zwenk-zwenkDeurKnop`); KB5 laat de botsing zien (2 mm onder, 0,42 mm boven)", () => {
    for (const [scharnier, diep] of [["onder", 2], ["boven", 0.42]] as const) {
      const gelezen = leesOntwerp(schrijfOntwerp(uitBestand(scharnier)));
      if (!gelezen.ok) throw new Error("niet gelezen");
      const o = gelezen.ontwerp;
      expect(zwenkFouten(o)).toEqual([{ code: "zwenkDeurKnop", pad: PAD, waarden: { kant: "links" } }]);
      const r = berekenTemplate(o);
      expect(r.meldingen).toEqual([{ code: "zwenk-zwenkDeurKnop", waarden: { kant: "links" } }]);
      const kb = kb5Van(r)!;
      expect(kb.length).toBeGreaterThan(0);
      expect(Math.round(Math.max(...kb.map((b) => b.diep)) * 100) / 100).toBe(diep);
      expect(kb.every((b) => b.b === `${ZWENK_LINKS}~knop.DE1a`)).toBe(true);
    }
    for (const t of [NL, EN]) expect(t["melding.zwenk-zwenkDeurKnop"]).toContain("{kant}");
    // zonder de knop (een lipje): geen botsing
    expect(kb5Van(berekenTemplate(doe(deur, { soort: "deur", scharnier: "onder" }, PAD)))).toEqual([]);
  });
});

describe("(e) V576, KB5: de botsingscontrole voor de gebruiker: de twee delen die botsen", () => {
  it("per paar één regel (het diepste), met de code van elk deel, zijn romp en de cel om te kiezen", () => {
    const o = JSON.parse(JSON.stringify(doe(Z, { soort: "deur", kant: "links" }, `${ZWENK_LINKS}~0.0.0`))) as Ontwerp;
    o.modulair!.rompen![ZWENK_LINKS]!.ruimte.inhoud["0.0"]![0]!.deur = { kant: "links", scharnier: "onder", greep: "knop" };
    const r = berekenTemplate(o);
    const kb = kb5Van(r)!;
    // dezelfde paren botsen in "fase 2" en in "bakken dicht: fase 2": 5 regels van KB5, 3 paren
    expect(kb).toHaveLength(5);
    const regels = rb.botsRegels(o, r, kb);
    expect(regels.map((x) => [x.a.code, x.a.romp?.sleutel, x.b.code, x.b.romp?.sleutel, x.diep, x.cel])).toEqual([
      ["WG1Z", "box.romp.zwenkLinks", "knop", "box.romp.zwenkLinks", 2, `${ZWENK_LINKS}~0.0.0`],
      ["AZ", "box.romp.zwenkLinks", "knop", "box.romp.zwenkLinks", 2, `${ZWENK_LINKS}~0.0.0`],
      ["C", "box.romp.doos", "knop", "box.romp.zwenkLinks", 2, `${ZWENK_LINKS}~0.0.0`],
    ]);
    expect(regels.every((x) => x.bij > 0 && x.bij < 1)).toBe(true);
    expect(rb.botsRegels(o, r, [])).toEqual([]);
    // MU20, RP1: de cel van een blok van een module in een andere romp (het deurtje, zijn knop); een wand hoort bij geen cel
    expect(rb.celVanBlok(o, r, `${ZWENK_LINKS}~DE1a`)).toBe(`${ZWENK_LINKS}~0.0.0`);
    expect(rb.celVanBlok(o, r, `${ZWENK_LINKS}~knop.DE1a`, `${ZWENK_LINKS}~DE1a`)).toBe(`${ZWENK_LINKS}~0.0.0`);
    expect(rb.celVanBlok(o, r, `${ZWENK_LINKS}~A`)).toBeUndefined();
    expect(rb.celVanBlok(o, r, "A")).toBeUndefined();
    // een deurtje in de doos zelf (de eerste romp: een blok zonder naam van een romp)
    const od = doe(Z, { soort: "deur", kant: "links" }, "0.0.0");
    expect(rb.celVanBlok(od, berekenTemplate(od), "DE1a")).toBe("0.0.0");
    const rl = berekenTemplate(L);
    expect(rb.celVanBlok(L, rl, `${ROMP_RECHTS}~LB1.3`)).toBe(`${ROMP_RECHTS}~0.0.2`);
    expect(rb.celVanBlok(L, rl, "LB1.3")).toBe("0.0.2");
    expect(rb.celVanBlok(NAAI, berekenTemplate(NAAI), "onbekend")).toBeUndefined();
    for (const t of [NL, EN]) for (const v of ["{a}", "{b}", "{diep}", "{bij}"]) expect(t["box.melding.botsing"]).toContain(v);
    expect(NL["box.melding.botsingTijd"]).toBe("Botsingscontrole: {ms} ms");
  });
  it("de controle in de worker: alleen bij een doos met meer rompen; de uitkomst en de rekentijd (gemeten: 60 tot 150 ms)", () => {
    // een doos met één romp: KB5 loopt daar niet (het oordeel van de handleiding blijft zoals het was, G22)
    expect(werkerBotsing(NAAI)).toBeUndefined();
    // een klok die telt: de rekentijd is het verschil
    let klok = 100;
    const u = werkerBotsing(L, () => (klok += 72))!;
    expect(u).toEqual({ botsingen: [], kbMs: 72 });
    const echt = werkerBotsing(Z)!;
    expect(echt.botsingen).toEqual([]);
    // ruim onder de rust van 400 ms (RUST_MS): het oordeel komt binnen een halve seconde na het typen
    expect(echt.kbMs).toBeLessThan(RUST_MS);
    // de lege toren heeft geen fasen: geen KB5
    expect(werkerBotsing(T)).toBeUndefined();
    // de worker rekent de controle na het oordeel en stuurt haar mee; het antwoord draagt haar door
    const werker = readFileSync("src/boxbuilder/ui/studio/handleiding.worker.ts", "utf8");
    expect(werker).toContain("...(werkerBotsing(ontwerp) ?? {})");
    const gemeld: ControleStaat[] = [];
    let gevraagd = -1;
    vi.useFakeTimers();
    try {
      const c = maakControle<number>({ stuur: (nr) => (gevraagd = nr), meld: (x) => gemeld.push(x) });
      c.wijzig(1);
      vi.advanceTimersByTime(RUST_MS);
      c.antwoord(gevraagd, { fouten: [], bekend: 0, ms: 5, botsingen: [{ a: "A", b: "B", diep: 2, deel: "fase 2", bij: 0.5 }], kbMs: 72 });
      c.stop();
    } finally {
      vi.useRealTimers();
    }
    expect(gemeld[gemeld.length - 1]).toMatchObject({ soort: "goed", kbMs: 72, botsingen: [{ a: "A", b: "B" }] });
  });
  it("de voorbeelden van de nieuwe basissen botsen niet; een doos met één romp heeft geen KB5 (null)", () => {
    for (const o of [Z, L]) expect(kb5Van(berekenTemplate(o))).toEqual([]);
    expect(kb5Van(berekenTemplate(NAAI))).toBeNull();
  });
});

describe("(d) elke melding van TO2, ZN1–ZN4, LO1–LO3 en RP6 uit een bestand heeft een tekst (nl en en)", () => {
  it("de meldingen van de drie basissen en van de rompen", () => {
    const codes = Object.keys(NL).filter((k) => /^melding\.(toren-|zwenk-|ladetoren-|romp-|basisMaat)/.test(k));
    expect(codes.length).toBeGreaterThan(25);
    for (const k of codes) expect(EN[k], k).toBeTruthy();
    // en elke weigering van de drie basissen heeft een reden en een remedie
    const redenen = Object.keys(NL).filter((k) => /^weiger\.(toren|zwenk|lade[tT]oren|basisRompen|rompOnbekend)[A-Za-z]*\.reden$/.test(k));
    expect(redenen.length).toBeGreaterThan(25);
    for (const k of redenen) {
      expect(EN[k], k).toBeTruthy();
      const remedie = k.replace(/\.reden$/, ".remedie");
      expect(Object.keys(NL).some((x) => x === remedie || x.startsWith(`${remedie}.`)), remedie).toBe(true);
    }
  });
  it("een bestand met inhoud in een laag die er niet meer is: de melding `romp-zonder-plaats` noemt de bak", () => {
    const o = doe(T, { soort: "dek", dek: { soort: "vast" } }, "laag5~0.0.0");
    const minder: Ontwerp = { ...o, parameters: { ...o.parameters, n: { waarde: 4, bron: "gebruiker", status: "vastgezet" } } };
    const m = berekenTemplate(minder).meldingen.filter((x) => x.code === "romp-zonder-plaats");
    expect(m).toEqual([{ code: "romp-zonder-plaats", waarden: { romp: "laag5" } }]);
    expect(rb.rompKeuzes(minder, "laag5").map((r) => r.romp)).toEqual(["laag1", "laag2", "laag3", "laag4"]);
  });
});
