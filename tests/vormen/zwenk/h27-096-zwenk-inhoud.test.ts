// H27, 27.31 ZN1–ZN4 met RP2, RP3 en RP4 (V567, voorlopig; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C deel 3): wat
// IN de doos en in de bakken van de zwenkniveaus mag. De nakijkers van deel 2 vonden vijf gaten; elk is eerst nagerekend
// met KB5 (`kb5Van`) en de invarianten, en daarna gedicht met een weigering (code, reden en remedie, nl en en):
// (1) `zwenkRand`: een klep, een dekseltje of een plateau in een vak van de doos tegen haar linker- of rechterwand (de
//     open bak ligt 2,9 over dat vak); `zwenkArmWand` ook voor een schuifdeksel door een wand met armen;
// (2) `zwenkNaadWand`: de wand van een zwenkbak aan de naad is dicht voor een lade met een knop, een deurtje en een
//     schuifdeksel; `zwenkKlepNaad`: een klep die aan de naad scharniert; `zwenkFrontplaat`: een frontplaat;
//     `zwenkKlepWand`: een klep onder de rand die naar een wand van de romp scharniert;
// (3) KB5 toetst wat in of op een zwenkbak zit ook met de bakken dicht;
// (4) `zwenkSplitpen`: de doorsnee van de splitpen 2 tot en met 8;
// (5) RP3 (a): wat onder een dek ligt dat beweegt (een plateau onder een klep), komt een fase later.
// Wat uit een bestand komt, wordt gebouwd en gemeld (`zwenk-…`, MR22); KB5 laat dan de botsing zien (de rode tests).
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { KB5_BAKKEN_DICHT, kb5, kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { BASIS, BASISSEN } from "../../../src/boxbuilder/kern/modulair/basis";
import { ZWENK, ZWENK_SPLITPEN } from "../../../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { dichteWandenVan, metRompRuimte, naadWandenVan, ZWENK_LINKS, ZWENK_RECHTS } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../../../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { splitpenPast, zwenkFouten, zwenkMaten } from "../../../src/boxbuilder/vormen/zwenk/regels";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../../../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";
import { type Stap, isW, doe, code, ZD, M, L, R, KANTEN, type K, dek, lade, deur, knop, plateau, vak, hb, ruimteVan, uitBestand, meldingen, teksten, NIEUW } from "../../helpers/zwenk-inhoud";

describe("V567: de tabel en de teksten", () => {
  it("RP2: de tabel BASIS heeft per zwenkbak haar wand aan de naad; de wanden met armen blijven voor en achter; een andere basis heeft geen naad", () => {
    expect(BASIS.zwenk.naadWanden).toEqual({ zwenkLinks: ["rechts"], zwenkRechts: ["links"] });
    expect([naadWandenVan(ZD, "bak"), naadWandenVan(ZD, ZWENK_LINKS), naadWandenVan(ZD, ZWENK_RECHTS)]).toEqual([[], ["rechts"], ["links"]]);
    for (const romp of ["bak", ZWENK_LINKS, ZWENK_RECHTS]) expect(dichteWandenVan(ZD, romp)).toEqual(["voor", "achter"]);
    for (const b of BASISSEN.filter((x) => x !== "zwenk")) expect(BASIS[b].naadWanden).toBeUndefined();
    expect(naadWandenVan(voorbeeld("leeg"), "bak")).toEqual([]);
    expect(naadWandenVan(voorbeeldRomp("ladetoren"), "rompRechts")).toEqual([]);
  });

  it("elke nieuwe weigering heeft een reden en een remedie, en een melding voor een bestand, in nl en en", () => {
    for (const t of teksten) {
      for (const c of NIEUW) {
        expect(t[`weiger.${c}.reden`], c).toBeTruthy();
        expect(t[`weiger.${c}.remedie`], c).toBeTruthy();
        expect(t[`melding.zwenk-${c}`], c).toBeTruthy();
      }
    }
    expect([nl["weiger.zwenkRand.reden"], nl["weiger.zwenkRand.remedie"]]).toEqual([
      // V568 (5), V571: de reden noemt ook de valse bodem
      "De open zwenkbak ligt over dit vak: een klep, een dekseltje, een plateau of een valse bodem kan er niet langs.",
      "Kies een vak dat niet tegen de linker- of de rechterwand ligt, of een schuifdeksel naar links of rechts.",
    ]);
    expect([nl["weiger.zwenkNaadWand.reden"], nl["weiger.zwenkNaadWand.remedie"]]).toEqual(["De andere zwenkbak staat vlak voor deze wand.", "Kies de buitenwand van de bak."]);
    expect([nl["weiger.zwenkKlepNaad.reden"], nl["weiger.zwenkKlepNaad.remedie"]]).toEqual(["De klep draait open over de andere zwenkbak.", "Kies een andere scharnierkant."]);
    expect([nl["weiger.zwenkFrontplaat.reden"], nl["weiger.zwenkFrontplaat.remedie"]]).toEqual(["Een frontplaat steekt buiten de doos met de zwenkbakken.", "Kies een lade zonder frontplaat."]);
  });

  it("een andere basis heeft geen fouten van de zwenkniveaus; het lege voorbeeld Zwenkdoos ook niet", () => {
    expect(zwenkFouten(doe(voorbeeld("leeg"), [dek("klep", "0.0.0")]))).toEqual([]);
    expect(zwenkFouten(ZD)).toEqual([]);
  });
});

describe("(1) ZN2 (V567): in de doos, onder de open bakken", () => {
  it("de open bak rust 5,3 op de rand en ligt 5,3 − 2,4 = 2,9 over de binnenruimte van de doos", () => {
    expect([Math.round(M.rust * 10) / 10, M.ts, Math.round((M.rust - M.ts) * 10) / 10]).toEqual([5.3, 2.4, 2.9]);
  });

  it("`zwenkRand`: een klep (elke scharnierkant), een dekseltje of een plateau in het ene vak van de doos wordt geweigerd, met reden en remedie", () => {
    for (const k of KANTEN) expect(code(ZD, [dek("klep", "0.0.0", k)]), k).toBe("zwenkRand");
    expect(code(ZD, [dek("los", "0.0.0")])).toBe("zwenkRand");
    expect(code(ZD, [dek("los", "0.0.0", undefined, "knop")])).toBe("zwenkRand");
    expect(code(ZD, [plateau("0.0.0")])).toBe("zwenkRand");
    const w = pasToe(ZD, { soort: "dek", dek: { soort: "klep" } }, "0.0.0") as Weigering;
    expect([w.reden, w.remedie]).toEqual(["weiger.zwenkRand.reden", "weiger.zwenkRand.remedie"]);
    expect(Math.round((w.waarden!.over as number) * 10) / 10).toBe(2.9);
  });

  // W1 (een test van meer dan 1 s is een fout): deze toets was één test van 0,97 s; nu per deel een eigen test, met
  // dezelfde controles (KB5 en alle invarianten per geval)
  const DRIE = doe(ZD, [vak(), vak()]);
  it("met drie vakken: in de vakken tegen de linker- en de rechterwand geweigerd", () => {
    for (const pad of ["0.0.0", "0.2.0"]) {
      expect(code(DRIE, [dek("klep", pad)]), pad).toBe("zwenkRand");
      expect(code(DRIE, [dek("los", pad)]), pad).toBe("zwenkRand");
      expect(code(DRIE, [plateau(pad)]), pad).toBe("zwenkRand");
    }
  });
  it.each([
    ["een klep met een knop", [dek("klep", "0.1.0", "links", "knop")]],
    ["een dekseltje met een knop", [dek("los", "0.1.0", undefined, "knop")]],
    ["een plateau", [plateau("0.1.0")]],
  ] as [string, Stap[]][])("met drie vakken: in het middelste vak mag %s en botst het niet", (_naam, lijst) => {
    const r = berekenTemplate(doe(DRIE, lijst));
    expect(kb5Van(r)).toEqual([]);
    expect(invarianten(r)).toEqual([]);
  });

  it("wat niet omhoog komt, mag: een vast dek, een losse bak, een inzet, een lade of een deurtje in de linker- of de rechterwand", () => {
    for (const lijst of [[dek("vast", "0.0.0")], [[{ soort: "bak" }, "0.0.0"] as Stap], [[{ soort: "inzet" }, "0.0.0"] as Stap], [lade("0.0.0", "links"), knop("0.0.0")], [deur("0.0.0", "rechts"), knop("0.0.0")]]) expect(code(ZD, lijst), JSON.stringify(lijst)).toBe("");
  });

  it("een plateau onder een hoger niveau komt niet boven de rand: het mag; een dekseltje op het bovenste niveau niet", () => {
    const twee = doe(ZD, [[{ soort: "niveau" }, "0.0.0"]]);
    expect(code(twee, [plateau("0.0.0")])).toBe("");
    expect(code(twee, [dek("los", "0.0.1")])).toBe("zwenkRand");
  });

  it("in een losse bak in de doos: het dekseltje en een klep naar voor of achter kunnen langs de bak; een klep die naar de linker- of de rechterwand opendraait niet", () => {
    const bak = doe(ZD, [[{ soort: "bak" }, "0.0.0"]]);
    const in1 = "0.0.0/0.0.0";
    expect([code(bak, [dek("los", in1)]), code(bak, [dek("klep", in1, "voor")]), code(bak, [dek("klep", in1, "achter")])]).toEqual(["", "", ""]);
    expect([code(bak, [dek("klep", in1, "links")]), code(bak, [dek("klep", in1, "rechts")])]).toEqual(["zwenkRand", "zwenkRand"]);
    const r = berekenTemplate(doe(bak, [dek("klep", in1, "voor")]));
    expect(kb5Van(r)).toEqual([]);
  });

  it("rood, uit een bestand: de klep in de doos wordt gebouwd en gemeld (`zwenk-zwenkRand`); KB5 vindt de botsing met de open bakken", () => {
    const o = uitBestand("bak", [dek("klep", "0.0.0", "achter")]);
    expect(zwenkFouten(o).map((f) => [f.code, f.pad])).toEqual([["zwenkRand", "0.0.0"]]);
    const r = berekenTemplate(o);
    expect(r.meldingen.filter((m) => m.code.startsWith("zwenk-")).map((m) => m.code)).toEqual(["zwenk-zwenkRand"]);
    expect(r.blokken.some((b) => b.id === "KL1a")).toBe(true);
    const fout = kb5Van(r)!;
    // de klep raakt de binnenwand van elke open bak (C2 van de linker, C1 van de rechter) bij de eerste graden
    expect(fout.filter((f) => f.a === "KL1a").map((f) => [f.b, f.deel])).toEqual(expect.arrayContaining([["zwenkLinks~C2", "fase 2"], ["zwenkRechts~C1", "fase 2"]]));
    expect(invarianten(r).map((x) => x.code)).toContain("INV5");
    // zij houdt een andere wijziging niet tegen (MR22: alleen een nieuwe fout weigert)
    expect(isW(pasToe(o, { soort: "zwenk", hb: 45 }, ""))).toBe(false);
  });

  it("rood, uit een bestand: het dekseltje en het plateau in de doos botsen met de open bakken", () => {
    for (const [lijst, blok] of [[[dek("los", "0.0.0")], "DS1a"], [[plateau("0.0.0")], "plateau.laag3"]] as [Stap[], string][]) {
      const o = uitBestand("bak", lijst);
      expect(meldingen(o).map((m) => m.code), blok).toEqual(["zwenk-zwenkRand"]);
      const fout = kb5Van(berekenTemplate(o))!;
      expect(fout.some((f) => f.a === blok && f.b === "zwenkLinks~C2"), blok).toBe(true);
    }
  });

  it("`zwenkArmWand` ook voor een schuifdeksel: naar voor of achter schuift het door de armen; naar links of rechts mag in de doos", () => {
    for (const k of ["voor", "achter"] as const) {
      const w = pasToe(ZD, { soort: "dek", dek: { soort: "schuif", kant: k } }, "0.0.0") as Weigering;
      expect([w.reden, w.remedie, w.waarden], k).toEqual(["weiger.zwenkArmWand.reden", "weiger.zwenkArmWand.remedie", { kant: k }]);
    }
    // zonder gekozen kant schuift het in de doos naar rechts (27.25: langs de lengte)
    for (const lijst of [[dek("schuif", "0.0.0", "links")], [dek("schuif", "0.0.0", "rechts")], [dek("schuif", "0.0.0")]]) {
      const o = doe(ZD, lijst);
      expect(kb5Van(berekenTemplate(o))).toEqual([]);
    }
  });

  it("rood, uit een bestand: een schuifdeksel naar voor in de doos zit bij de eerste millimeter in de armen", () => {
    const o = uitBestand("bak", [dek("schuif", "0.0.0", "voor")]);
    expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkArmWand", waarden: { kant: "voor" } }]);
    const fout = kb5Van(berekenTemplate(o))!;
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => f.a === "SH1a" && /~ZA\.voor[12]\.\d$/.test(f.b))).toBe(true);
  });
});

describe("(2) ZN1 (V567): de wanden van een zwenkbak", () => {
  it("de naad is 1,6: een knop (GP4: 10) past er niet in", () => {
    expect(M.naad).toBe(1.6);
  });

  it("`zwenkNaadWand`: een lade met een knop, een deurtje en een schuifdeksel in de wand aan de naad worden geweigerd; in de buitenwand mogen zij", () => {
    for (const [pad, naad, buiten] of [[L, "rechts", "links"], [R, "links", "rechts"]] as [string, K, K][]) {
      expect(code(ZD, [lade(pad, naad), knop(pad)]), pad).toBe("zwenkNaadWand");
      expect(code(ZD, [deur(pad, naad)]), pad).toBe("zwenkNaadWand");
      expect(code(ZD, [dek("schuif", pad, naad)]), pad).toBe("zwenkNaadWand");
      expect([code(ZD, [lade(pad, buiten), knop(pad)]), code(ZD, [deur(pad, buiten), knop(pad)]), code(ZD, [dek("schuif", pad, buiten)])], pad).toEqual(["", "", ""]);
    }
    const w = pasToe(ZD, { soort: "deur", kant: "rechts" }, L) as Weigering;
    expect([w.reden, w.remedie, w.waarden]).toEqual(["weiger.zwenkNaadWand.reden", "weiger.zwenkNaadWand.remedie", { kant: "rechts", naad: 1.6 }]);
  });

  it("ZN1: een lade met een lusje of een halve maan in de wand aan de naad mag: zij kan open als de bakken uit zijn; KB5 laat haar weg met de bakken dicht", () => {
    for (const greep of [undefined, "halveMaan"] as const) {
      const o = doe(ZD, [lade(L, "rechts"), ...(greep ? [[{ soort: "greep", greep }, L] as Stap] : [])]);
      const r = berekenTemplate(o);
      expect(r.modulair!.zwenk!.bakken.map((b) => b.naadLades), String(greep)).toEqual([[`${ZWENK_LINKS}~0.0.0`], []]);
      expect(kb5Van(r), String(greep)).toEqual([]);
    }
    // een lade in de buitenwand schuift niet door de naad
    expect(berekenTemplate(doe(ZD, [lade(L, "links")])).modulair!.zwenk!.bakken[0]!.naadLades).toEqual([]);
  });

  it("rood, uit een bestand: de knop van een lade in de wand aan de naad zit dicht in de andere bak", () => {
    const o = uitBestand(ZWENK_LINKS, [lade("0.0.0", "rechts"), knop("0.0.0")]);
    expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkNaadWand", waarden: { kant: "rechts", naad: 1.6 } }]);
    const fout = kb5Van(berekenTemplate(o))!;
    expect(fout.map((f) => [f.a, f.b, f.deel])).toEqual([["zwenkLinks~knop.LV1a", "zwenkRechts~C1", "dicht"]]);
  });

  it("rood, uit een bestand: een deurtje en een schuifdeksel in de wand aan de naad botsen met de bakken dicht (met de bakken open niet)", () => {
    for (const [lijst, blok] of [[[deur("0.0.0", "rechts")], "zwenkLinks~DE1a"], [[dek("schuif", "0.0.0", "rechts")], "zwenkLinks~SH1a"]] as [Stap[], string][]) {
      const o = uitBestand(ZWENK_LINKS, lijst);
      expect(meldingen(o).map((m) => m.code), blok).toEqual(["zwenk-zwenkNaadWand"]);
      const fout = kb5Van(berekenTemplate(o))!;
      expect(fout.length, blok).toBeGreaterThan(0);
      expect(fout.every((f) => f.a === blok && f.b.startsWith(`${ZWENK_RECHTS}~`) && f.deel.startsWith(KB5_BAKKEN_DICHT)), blok).toBe(true);
    }
  });

  it("`zwenkArmWand`: een schuifdeksel door de voorwand of de achterwand van een bak; zonder gekozen kant schuift het in een bak naar voor (27.25): kies een kant", () => {
    for (const pad of [L, R]) {
      for (const k of ["voor", "achter"] as const) expect(code(ZD, [dek("schuif", pad, k)]), `${pad} ${k}`).toBe("zwenkArmWand");
      expect(code(ZD, [dek("schuif", pad)]), pad).toBe("zwenkArmWand");
    }
  });

  it("rood, uit een bestand: in een bak van 32 hoog schuift het schuifdeksel naar voor door de armen", () => {
    const laag = doe(ZD, [hb(32)]);
    const o = metRompRuimte(laag, ZWENK_LINKS, ruimteVan([117, 150, 30], [dek("schuif", "0.0.0", "voor")]));
    expect(meldingen(o).map((m) => m.code)).toEqual(["zwenk-zwenkArmWand"]);
    const fout = kb5Van(berekenTemplate(o))!;
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => f.a === "zwenkLinks~SH1a" && /^zwenkLinks~ZA\.voor[12]\.\d$/.test(f.b))).toBe(true);
  });

  it("`zwenkKlepNaad`: een klep op een zwenkbak met het scharnier aan de naad wordt geweigerd; elke andere scharnierkant mag, op beide bakken tegelijk", () => {
    expect([code(ZD, [dek("klep", L, "rechts")]), code(ZD, [dek("klep", R, "links")])]).toEqual(["zwenkKlepNaad", "zwenkKlepNaad"]);
    const w = pasToe(ZD, { soort: "dek", dek: { soort: "klep", kant: "rechts" } }, L) as Weigering;
    expect([w.reden, w.remedie, w.waarden]).toEqual(["weiger.zwenkKlepNaad.reden", "weiger.zwenkKlepNaad.remedie", { kant: "rechts" }]);
    for (const [a, b] of [["links", "rechts"], ["achter", "achter"], ["voor", "achter"]] as [K, K][]) {
      const r = berekenTemplate(doe(ZD, [dek("klep", L, a, "knop"), dek("klep", R, b, "knop")]));
      expect(kb5Van(r), `${a} ${b}`).toEqual([]);
    }
  });

  it("`zwenkKlepNaad` op elke diepte: ook een klep op een losse bak in een zwenkbak die aan de naad scharniert", () => {
    const o = doe(ZD, [hb(60), [{ soort: "bak" }, L]]);
    const in1 = `${ZWENK_LINKS}~0.0.0/0.0.0`;
    expect([code(o, [dek("klep", in1, "rechts")]), code(o, [dek("klep", in1, "links")]), code(o, [dek("klep", in1, "achter")])]).toEqual(["zwenkKlepNaad", "", ""]);
  });

  it("rood, uit een bestand: twee kleppen die aan de naad scharnieren, draaien met de bakken dicht tegen elkaar open", () => {
    const o = uitBestand(ZWENK_RECHTS, [dek("klep", "0.0.0", "links")], uitBestand(ZWENK_LINKS, [dek("klep", "0.0.0", "rechts")]));
    expect(meldingen(o)).toEqual([
      { code: "zwenk-zwenkKlepNaad", waarden: { kant: "rechts" } },
      { code: "zwenk-zwenkKlepNaad", waarden: { kant: "links" } },
    ]);
    expect(kb5Van(berekenTemplate(o))!.map((f) => [f.a, f.b, f.deel])).toEqual([["zwenkLinks~KL1a", "zwenkRechts~KL1a", `${KB5_BAKKEN_DICHT}fase 2`]]);
  });

  it("`zwenkKlepWand`: een klep onder de rand (in de eigen ruimte van een cel onder een hoger niveau) die naar een wand scharniert, wordt geweigerd; aan het schot mag zij en botst zij niet", () => {
    const hoog = doe(ZD, [hb(60)]);
    for (const romp of ["", `${ZWENK_LINKS}~`]) {
      // de cel onderin krijgt een eigen ruimte met twee vakken; het linker vak raakt voor, achter en links
      const o = doe(hoog, [[{ soort: "niveau" }, `${romp}0.0.0`], vak(`${romp}0.0.0`)]);
      const cel = `${romp}0.0.0/0.0.0`;
      for (const k of ["voor", "achter", "links"] as const) {
        const w = pasToe(o, { soort: "dek", dek: { soort: "klep", kant: k } }, cel) as Weigering;
        expect([w.reden, w.remedie, w.waarden], `${romp} ${k}`).toEqual(["weiger.zwenkKlepWand.reden", "weiger.zwenkKlepWand.remedie", { kant: k }]);
      }
      const r = berekenTemplate(doe(o, [dek("klep", cel, "rechts")]));
      expect(kb5Van(r), romp).toEqual([]);
      expect(invarianten(r), romp).toEqual([]);
    }
    // ook in een losse bak onder een hoger niveau (de wand en de speling van die bak zijn te weinig)
    const bak = doe(hoog, [[{ soort: "niveau" }, L], [{ soort: "bak" }, L]]);
    expect(code(bak, [dek("klep", `${L}/0.0.0`, "links")])).toBe("zwenkKlepWand");
  });

  it("rood, uit een bestand: een klep onder de rand die tegen de wand scharniert, ligt voorbij rechtop in die wand", () => {
    const hoog = doe(ZD, [hb(60)]);
    const ruimte = ruimteVan([117, 150, 58], [[{ soort: "niveau" }, "0.0.0"], vak("0.0.0"), dek("klep", "0.0.0/0.0.0", "links")]);
    const o = metRompRuimte(hoog, ZWENK_LINKS, ruimte);
    expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkKlepWand", waarden: { kant: "links" } }]);
    const fout = kb5Van(berekenTemplate(o))!;
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => f.a === "zwenkLinks~C1" && f.b.endsWith("KL1a"))).toBe(true);
  });

  it("`zwenkFrontplaat`: een frontplaat op een lade in een wand van de doos of van een bak wordt geweigerd (zij steekt buiten de buitenmaat van ZN1)", () => {
    for (const [pad, k] of [["0.0.0", "links"], ["0.0.0", "rechts"], [L, "links"], [R, "rechts"]] as [string, K][]) {
      const met = doe(ZD, [lade(pad, k)]);
      const w = pasToe(met, { soort: "frontplaat", aan: true }, pad) as Weigering;
      expect([w.reden, w.remedie, w.waarden], pad).toEqual(["weiger.zwenkFrontplaat.reden", "weiger.zwenkFrontplaat.remedie", { kant: k }]);
    }
  });

  it("rood, uit een bestand: de frontplaat wordt gebouwd en gemeld; de doos meet dan meer dan haar buitenmaat (INV6)", () => {
    const o = uitBestand("bak", [lade("0.0.0", "links"), [{ soort: "frontplaat", aan: true }, "0.0.0"]]);
    expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkFrontplaat", waarden: { kant: "links" } }]);
    const r = berekenTemplate(o);
    expect(r.blokken.some((b) => b.id === "LF1")).toBe(true);
    expect(invarianten(r).map((x) => x.code)).toEqual(["INV6"]);
  });
});

describe("(3) RP4, ZN4 (V567): KB5 toetst de inhoud van een zwenkbak ook met de bakken dicht", () => {
  const metKlep = berekenTemplate(doe(ZD, [dek("klep", L, "links")]));

  it("een klep bovenop een bak: de baan loopt met de bakken open en met de bakken dicht; het voorbeeld botst in geen van beide", () => {
    expect(kb5Van(metKlep)).toEqual([]);
    expect(invarianten(metKlep)).toEqual([]);
  });

  it("rood: een blok boven de DICHTE linker bak, in de baan van haar klep: alleen de toets met de bakken dicht vindt het", () => {
    // de klep scharniert links (x ≈ −122, y ≈ 102) en is ruim 115 lang; het blok ligt 50 … 60 naar het midden en 58 … 68
    // boven het scharnier (77 … 90 van de as). Met de bak open ligt het scharnier 116,1 verder naar links: buiten bereik.
    // De bak zelf komt onderweg niet hoger dan 102,2 + 30,5 = 132,7: onder het blok (160)
    const blok: Blok3D = { id: "boven", code: "X", groep: "bak", materiaal: "karton", min: [-72, 160, -10], max: [-62, 170, 10] };
    const r = { ...metKlep, blokken: [...metKlep.blokken, blok] };
    // de baan zoals deel 2 haar toetste (alleen met de bakken open): niets
    expect(kb5(r)).toEqual([]);
    const fout = kb5Van(r)!;
    expect(fout.map((f) => [f.a, f.b, f.deel])).toEqual([["boven", "zwenkLinks~KL1a", `${KB5_BAKKEN_DICHT}fase 2`]]);
    expect(fout[0]!.bij).toBeGreaterThan(0);
  });

  it("zonder inhoud in de bakken is er geen tweede toets: de uitkomst is die van KB5 zelf; wat in de doos zit, beweegt dicht niet mee", () => {
    const leeg = berekenTemplate(ZD);
    expect(kb5Van(leeg)).toEqual(kb5(leeg));
    // een lade in de doos (onder de bakken) en niets in de bakken: geen deel "bakken dicht"
    const blok: Blok3D = { id: "naast", code: "X", groep: "bak", materiaal: "karton", min: [-140, 10, -10], max: [-130, 50, 10] };
    const doosLade = berekenTemplate(doe(ZD, [lade("0.0.0", "links")]));
    const fout = kb5Van({ ...doosLade, blokken: [...doosLade.blokken, blok] })!;
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.some((f) => f.deel.startsWith(KB5_BAKKEN_DICHT))).toBe(false);
  });
});

describe("(4) ZN3 (V567): het kader van de splitpen", () => {
  const zwenk = (splitpen: number) => pasToe(ZD, { soort: "zwenk", splitpen }, "");

  it("2 tot en met 8: het grootste gat (8,5) laat in de arm van 15 aan elke kant 3,25 karton (ten minste 3)", () => {
    expect(ZWENK_SPLITPEN).toEqual({ min: 2, max: 8, rand: 3 });
    expect((ZWENK.armBreed - (ZWENK_SPLITPEN.max + ZWENK.gatSpel)) / 2).toBe(3.25);
    expect((ZWENK.armBreed - (ZWENK_SPLITPEN.max + ZWENK.gatSpel)) / 2).toBeGreaterThanOrEqual(ZWENK_SPLITPEN.rand);
    expect([1.9, 2, 4, 8, 8.1, 0, -1, Number.NaN, Number.POSITIVE_INFINITY].map(splitpenPast)).toEqual([false, true, true, true, false, false, false, false, false]);
    // de standaard ligt in het kader, en de tekst noemt het kader
    expect(splitpenPast(ZWENK.splitpen)).toBe(true);
    for (const t of teksten) expect(t["weiger.zwenkSplitpen.reden"]).toContain(`${ZWENK_SPLITPEN.min} `);
    expect(nl["weiger.zwenkSplitpen.reden"]).toBe("De doorsnee van de splitpen moet 2 tot en met 8 mm zijn.");
  });

  it("`zwenkSplitpen`: 1,5, 8,5 en 20 worden geweigerd met het kader in de waarden; 2 en 8 gaan door (gat 2,5 en 8,5)", () => {
    for (const d of [1.5, 8.5, 20]) {
      const w = zwenk(d);
      expect(isW(w) && [w.reden, w.remedie, w.waarden], String(d)).toEqual(["weiger.zwenkSplitpen.reden", "weiger.zwenkSplitpen.remedie", { doorsnee: String(d), min: 2, max: 8 }]);
    }
    for (const [d, gat] of [[2, 2.5], [8, 8.5]] as const) {
      const o = zwenk(d);
      expect(isW(o), String(d)).toBe(false);
      if (!isW(o)) expect(zwenkMaten(o).splitpen).toMatchObject({ doorsnee: d, gat });
    }
  });

  it("uit een bestand: een splitpen van 20 wordt gelezen en gemeld (`zwenk-zwenkSplitpen`); een andere wijziging gaat door, een nieuwe splitpen buiten het kader niet", () => {
    const o: Ontwerp = { ...ZD, modulair: { ...ZD.modulair!, zwenk: { splitpen: 20 } } };
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok && terug.ontwerp.modulair!.zwenk).toEqual({ splitpen: 20 });
    expect(zwenkFouten(o)).toEqual([{ code: "zwenkSplitpen", pad: "", waarden: { doorsnee: 20, min: 2, max: 8 } }]);
    expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkSplitpen", waarden: { doorsnee: 20, min: 2, max: 8 } }]);
    expect(isW(pasToe(o, { soort: "zwenk", hb: 45 }, ""))).toBe(false);
    expect(isW(pasToe(o, { soort: "zwenk", splitpen: 12 }, ""))).toBe(true);
    expect(isW(pasToe(o, { soort: "zwenk", splitpen: 5 }, ""))).toBe(false);
  });
});
