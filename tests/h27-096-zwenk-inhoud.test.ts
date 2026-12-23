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
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { KB5_BAKKEN_DICHT, kb5, kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { BASIS, BASISSEN } from "../src/boxbuilder/kern/modulair/basis";
import { legeRuimte, ZWENK, ZWENK_SPLITPEN, type Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { bewaarAlsModule, plaatsModule } from "../src/boxbuilder/kern/modulair/eigen-module";
import { pasToe, zetDoosMaat, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { ladeFase, onderDek } from "../src/boxbuilder/kern/modulair/ladetoren";
import { dichteWandenVan, metRompRuimte, naadWandenVan, ZWENK_LINKS, ZWENK_RECHTS } from "../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { splitpenPast, zwenkFouten, zwenkMaten } from "../src/boxbuilder/kern/modulair/zwenk";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D, Ladebeweging } from "../src/boxbuilder/kern/ruimte";
import { aantalFasen } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

type Stap = [Gereedschap, string];
const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
/** Een rij gereedschappen; de uitkomst is het ontwerp of de eerste weigering. */
const stappen = (o: Ontwerp, lijst: Stap[]): Ontwerp | Weigering => {
  let x: Ontwerp | Weigering = o;
  for (const [g, pad] of lijst) {
    if (isW(x)) return x;
    x = pasToe(x, g, pad);
  }
  return x;
};
const doe = (o: Ontwerp, lijst: Stap[]): Ontwerp => {
  const x = stappen(o, lijst);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
/** De code van de weigering ("zwenkRand"), of "" als het gereedschap het aanvaardt. */
const code = (o: Ontwerp, lijst: Stap[]): string => {
  const x = stappen(o, lijst);
  return isW(x) ? (/^weiger\.(.+)\.reden$/.exec(x.reden)?.[1] ?? x.reden) : "";
};
const ZD = voorbeeldRomp("zwenk");
const M = zwenkMaten(ZD);
const L = `${ZWENK_LINKS}~0.0.0`;
const R = `${ZWENK_RECHTS}~0.0.0`;
const KANTEN = ["voor", "achter", "links", "rechts"] as const;
type K = (typeof KANTEN)[number];
const dek = (soort: "klep" | "los" | "vast" | "schuif", pad: string, kant?: K, greep?: "knop"): Stap => [{ soort: "dek", dek: { soort, ...(kant ? { kant } : {}), ...(greep ? { greep } : {}) } } as Gereedschap, pad];
const lade = (pad: string, kant: K): Stap => [{ soort: "lade", kant }, pad];
const deur = (pad: string, kant: K): Stap => [{ soort: "deur", kant }, pad];
const knop = (pad: string): Stap => [{ soort: "greep", greep: "knop" }, pad];
const plateau = (pad: string): Stap => [{ soort: "plateau" }, pad];
const vak = (pad = ""): Stap => [{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, pad];
const hb = (waarde: number): Stap => [{ soort: "zwenk", hb: waarde }, ""];
/** Een doos met de basis bak en deze binnenmaten: daar gelden de regels van de zwenkniveaus niet ("uit een bestand"). */
const kaal = (Li: number, Wi: number, Hi: number): Ontwerp => {
  let o = voorbeeld("leeg");
  for (const [naam, w] of [["Li", Li], ["Wi", Wi], ["Hi", Hi]] as const) {
    const x = zetDoosMaat(o, naam, w);
    if (isW(x)) throw new Error("weigering");
    o = x;
  }
  return o;
};
/** De ruimte van een doos met deze maten na een rij gereedschappen, buiten de regels van de zwenkniveaus om. */
const ruimteVan = (maat: [number, number, number], lijst: Stap[]): Ruimte => doe(kaal(...maat), lijst).modulair!.ruimte;
const DOOS: [number, number, number] = [240, 150, 60];
const BAK: [number, number, number] = [117, 150, 38];
/** "Uit een bestand": de inhoud staat in het ontwerp zonder dat het gereedschap haar toetste. */
const uitBestand = (romp: string, lijst: Stap[], o: Ontwerp = ZD): Ontwerp => metRompRuimte(o, romp, ruimteVan(romp === "bak" ? DOOS : BAK, lijst));
const meldingen = (o: Ontwerp) => berekenTemplate(o).meldingen.filter((m) => m.code.startsWith("zwenk-"));
const teksten = [nl, en] as Record<string, string>[];
const NIEUW = ["zwenkRand", "zwenkNaadWand", "zwenkKlepNaad", "zwenkKlepWand", "zwenkFrontplaat", "zwenkSplitpen"] as const;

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

describe("(5) RP3 (a), EG2 (V567): wat onder een dek ligt dat beweegt, komt een fase later", () => {
  it("`onderDek`: een plateau, een inzet of een losse bak in een cel met een klep, een dekseltje, een schuifdeksel of een valse bodem", () => {
    const l = (id: string, naBak?: string): Ladebeweging => ({ id, blokken: [], richting: [0, 1, 0], afstand: 10, ...(naBak ? { naBak } : {}) });
    const r = { scharnieren: [{ id: "klep.0.0.0", blokken: [], punt: [0, 0, 0] as [number, number, number], as: [1, 0, 0] as [number, number, number], hoek: 1, volgorde: 1 }], lades: [l("plateau.0.0.0"), l("plateau.0.1.0"), l("dekseltje.0.2.0"), l("inzet.0.2.0"), l("schuif.1.0.0"), l("bak.1.0.0"), l("1.0.0/0.0.0", "bak.1.0.0"), l("vals.1.1.0"), l("plateau.1.1.0"), l("0.3.0")] };
    const later = onderDek(r);
    // V568: de uitkomst is het aantal fasen later per beweging; ook de lade IN de losse bak onder het schuifdeksel staat
    // erin (zij ligt in de ruimte onder dat dek; vóór V568 kwam zij via `naBak` op dezelfde fase 4 uit)
    expect([...later].sort()).toEqual([["1.0.0/0.0.0", 1], ["bak.1.0.0", 1], ["inzet.0.2.0", 1], ["plateau.0.0.0", 1], ["plateau.1.1.0", 1]]);
    // fase 2: het dek en wat vrij ligt; onder een dek fase 3; een lade in een losse bak fase 3, onder een dek fase 4
    expect(r.lades.map((x) => ladeFase(x, 2, later))).toEqual([3, 2, 2, 3, 2, 3, 4, 2, 3, 2]);
    expect(onderDek({})).toEqual(new Map());
  });

  it("een klep met een plateau eronder op een zwenkbak (als module geplaatst): de klep fase 2, het plateau fase 3; KB5 en de invarianten zijn schoon", () => {
    const bron = doe(voorbeeld("leeg"), [dek("klep", "0.0.0"), plateau("0.0.0")]);
    const m = bewaarAlsModule(bron, "0.0.0", "Klep met plateau");
    if (isW(m)) throw new Error("weigering");
    const o = plaatsModule(ZD, m.module, L);
    expect(isW(o)).toBe(false);
    if (isW(o)) return;
    const r = berekenTemplate(o);
    expect(r.scharnieren!.find((s) => s.id === `${ZWENK_LINKS}~klep.0.0.0`)!.fase).toBe(2);
    expect(r.lades!.find((x) => x.id === `${ZWENK_LINKS}~plateau.0.0.0`)!.fase).toBe(3);
    expect(aantalFasen(r)).toBe(3);
    expect(kb5Van(r)).toEqual([]);
    expect(invarianten(r)).toEqual([]);
  });

  it("rood: met het plateau in dezelfde fase als de klep (zoals vóór dit besluit) stoot het plateau tegen de dichte klep", () => {
    const r = berekenTemplate(doe(ZD, [dek("klep", L, "achter"), plateau(L)]));
    const samen = { ...r, lades: r.lades!.map((x) => ({ ...x, fase: 2 })) };
    const fout = kb5Van(samen)!;
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => f.a === "zwenkLinks~KL1a" && f.b.startsWith("zwenkLinks~plateau."))).toBe(true);
  });

  it("in de toren en de ladetoren geldt hetzelfde: een klep met een plateau eronder botst niet (BT-e, de bovenste bak; een romp van de ladetoren)", () => {
    const toren = berekenTemplate(doe(voorbeeldRomp("torenDeksel"), [dek("klep", "laag2~0.0.0", "voor"), plateau("laag2~0.0.0")]));
    expect([toren.scharnieren!.find((s) => s.id === "laag2~klep.0.0.0")!.fase, toren.lades!.find((x) => x.id === "laag2~plateau.0.0.0")!.fase]).toEqual([3, 4]);
    expect(kb5Van(toren)).toEqual([]);
    // een ladetoren met lege rompen (uit een bestand): de klep fase 2, het plateau fase 3
    const LT = voorbeeldRomp("ladetoren");
    const leeg: Ontwerp = { ...LT, modulair: { basis: "ladetoren", ruimte: legeRuimte() } };
    const lt = berekenTemplate(doe(leeg, [dek("klep", "0.0.0", "achter"), plateau("0.0.0")]));
    expect([lt.scharnieren!.find((s) => s.id === "klep.0.0.0")!.fase, lt.lades!.find((x) => x.id === "plateau.0.0.0")!.fase]).toEqual([2, 3]);
    expect(kb5Van(lt)).toEqual([]);
  });

  it("G22: een oud ontwerp heeft geen fasen: een klep met een plateau eronder in de basis bak verandert niet", () => {
    const r = berekenTemplate(doe(voorbeeld("leeg"), [dek("klep", "0.0.0"), plateau("0.0.0")]));
    expect((r.lades ?? []).every((x) => x.fase === undefined)).toBe(true);
    expect(kb5Van(r)).toBeNull();
  });

  it("een module uit een oude doos in de doos van de zwenkniveaus: de regels van de zwenkniveaus weigeren haar zoals het gereedschap", () => {
    const klep = bewaarAlsModule(voorbeeld("luikjes"), "0.0.0", "Klep");
    if (isW(klep)) throw new Error("weigering");
    const w = plaatsModule(ZD, klep.module, "0.0.0");
    expect(isW(w) && w.reden).toBe("weiger.zwenkRand.reden");
    // op een zwenkbak mag zij, en zij botst niet
    const o = plaatsModule(ZD, klep.module, R);
    expect(isW(o)).toBe(false);
    if (!isW(o)) expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
});

// V568 (voorlopig; herstel na de tweede controle): een willekeurige lus over ketens van gereedschappen (3200 ontwerpen)
// vond vier ketens die het gereedschap aanvaardde terwijl INV5 rood was. Elk is nagerekend met KB5 en gedicht.
describe("V568: herstel na de tweede controle van de zwenkniveaus", () => {
  const BIN = `${L}/0.0.0`;
  const bak: Stap = [{ soort: "bak" }, L];
  const kb5Tekst = (o: Ontwerp) => (kb5Van(berekenTemplate(o)) ?? []).map((b) => `${b.deel}: ${b.a} en ${b.b}`);

  it("de twee nieuwe weigeringen hebben een reden, een remedie en een melding voor een bestand, in nl en en", () => {
    for (const t of teksten) {
      for (const c of ["zwenkDeurBoven", "zwenkKnop"]) {
        expect(t[`weiger.${c}.reden`], c).toBeTruthy();
        expect(t[`weiger.${c}.remedie`], c).toBeTruthy();
        expect(t[`melding.zwenk-${c}`], c).toBeTruthy();
      }
    }
    expect([nl["weiger.zwenkDeurBoven.reden"], nl["weiger.zwenkDeurBoven.remedie"]]).toEqual(["Het deurtje draait omhoog tegen de open zwenkbak.", "Kies een scharnier links, rechts of onder."]);
    expect([nl["weiger.zwenkKnop.reden"], nl["weiger.zwenkKnop.remedie"]]).toEqual(["De knop steekt in de zwenkbak die op de doos ligt.", "Kies een lipje of een duimuitsparing."]);
  });

  it("RP3 (a): `onderDek` telt per dek erboven één fase voor elke beweging in de ruimte van de cel: een klep, een dekseltje, een deurtje, een lade", () => {
    const l = (id: string): Ladebeweging => ({ id, blokken: [], richting: [0, 1, 0], afstand: 10 });
    const sch = (id: string) => ({ id, blokken: [], punt: [0, 0, 0] as [number, number, number], as: [1, 0, 0] as [number, number, number], hoek: 1, volgorde: 1 });
    const r = { scharnieren: [sch("klep.0.0.0/0.0.0"), sch("deurtje.0.0.0/0.1.0"), sch("klep.0.1.0"), sch("deurtje.0.1.0")], lades: [l("dekseltje.0.0.0"), l("dekseltje.0.0.0/0.0.0/0.0.0"), l("plateau.0.0.0/0.0.0"), l("0.0.0/0.2.0"), l("plateau.0.1.0"), l("0.2.0")] };
    // onder het dekseltje van 0.0.0: de klep en het deurtje in de bak (1); onder die klep: het plateau (1 + 1) en een
    // dekseltje nog een ruimte dieper (2); naast een klep in dezelfde cel: het plateau (1), het deurtje in de wand niet
    expect(Object.fromEntries(onderDek(r))).toEqual({ "klep.0.0.0/0.0.0": 1, "deurtje.0.0.0/0.1.0": 1, "dekseltje.0.0.0/0.0.0/0.0.0": 2, "plateau.0.0.0/0.0.0": 2, "0.0.0/0.2.0": 1, "plateau.0.1.0": 1 });
  });

  it("een klep in een losse bak onder een dekseltje op een zwenkbak: het dekseltje fase 2, de klep fase 3; het dekseltje is daarna weg (MR29); KB5 is schoon", () => {
    const o = doe(ZD, [bak, dek("los", L), dek("klep", BIN, "voor")]);
    const r = berekenTemplate(o);
    expect(r.lades!.find((x) => x.id === `${ZWENK_LINKS}~dekseltje.0.0.0`)!.fase).toBe(2);
    expect(r.scharnieren!.find((x) => x.id === `${ZWENK_LINKS}~klep.0.0.0/0.0.0`)!.fase).toBe(3);
    expect(aantalFasen(r)).toBe(3);
    expect(kb5Van(r)).toEqual([]);
    // rood, deel 1: zonder "weg" (het dekseltje blijft boven de bak hangen) raakt de klep het dekseltje
    const hangt = kb5(r).map((b) => `${b.deel}: ${b.a} en ${b.b}`);
    expect(hangt).toContain(`fase 3: ${ZWENK_LINKS}~DS1a en ${ZWENK_LINKS}~KL1a`);
    // rood, deel 2: met de klep in dezelfde fase als het dekseltje (zoals vóór dit besluit) stoot zij tegen het dichte dekseltje
    const samen = { ...r, scharnieren: r.scharnieren!.map((x) => (x.id === `${ZWENK_LINKS}~klep.0.0.0/0.0.0` ? { ...x, fase: 2 } : x)) };
    expect((kb5Van(samen) ?? []).map((b) => `${b.a} en ${b.b}`)).toContain(`${ZWENK_LINKS}~DS1a en ${ZWENK_LINKS}~KL1a`);
  });

  it("een klep of een dekseltje in een losse bak onder een klep, een dekseltje of een schuifdeksel: de invarianten zijn schoon", () => {
    for (const [buiten, binnen] of [[dek("klep", L, "links"), dek("klep", BIN, "achter", "knop")], [dek("los", L, undefined, "knop"), dek("los", BIN, undefined, "knop")], [dek("schuif", L, "links"), dek("klep", BIN, "achter", "knop")]] as [Stap, Stap][]) {
      const o = doe(ZD, [bak, buiten, binnen]);
      expect(invarianten(berekenTemplate(o)), JSON.stringify([buiten[0], binnen[0]])).toEqual([]);
    }
  });

  it("`zwenkDeurBoven`: een deurtje in de linker- of de rechterwand van de doos met het scharnier boven wordt geweigerd; links, rechts en onder mogen; op een zwenkbak mag boven", () => {
    const deurMet = (pad: string, kant: K, scharnier: string): Stap => [{ soort: "deur", kant, scharnier } as Gereedschap, pad];
    for (const k of ["links", "rechts"] as const) {
      const w = pasToe(ZD, { soort: "deur", kant: k, scharnier: "boven" }, "0.0.0") as Weigering;
      expect([w.reden, w.remedie, w.waarden], k).toEqual(["weiger.zwenkDeurBoven.reden", "weiger.zwenkDeurBoven.remedie", { kant: k }]);
      for (const sch of ["links", "rechts", "onder"]) expect(code(ZD, [deurMet("0.0.0", k, sch)]), `${k} ${sch}`).toBe("");
    }
    // de buitenwand van een zwenkbak: het deurtje draait daar vrij omhoog
    const o = doe(ZD, [deurMet(L, "links", "boven")]);
    expect(zwenkFouten(o)).toEqual([]);
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });

  it("rood, uit een bestand: het deurtje met het scharnier boven wordt gebouwd en gemeld, en KB5 ziet het tegen de bodem van de open bak draaien", () => {
    const o = uitBestand("bak", [[{ soort: "deur", kant: "links", scharnier: "boven" } as Gereedschap, "0.0.0"]]);
    expect(zwenkFouten(o)).toEqual([{ code: "zwenkDeurBoven", pad: "0.0.0", waarden: { kant: "links" } }]);
    expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkDeurBoven", waarden: { kant: "links" } }]);
    expect(kb5Tekst(o)).toContain(`fase 2: DE1a en ${ZWENK_LINKS}~A`);
    // een andere wijziging gaat door (MR22)
    expect(isW(pasToe(o, { soort: "zwenk", hb: 45 }, ""))).toBe(false);
  });

  it("`zwenkKnop`: een knop op een schuifdeksel bovenaan in de doos wordt geweigerd; een lipje en een duimuitsparing mogen en zijn schoon", () => {
    const w = pasToe(ZD, { soort: "dek", dek: { soort: "schuif", kant: "links", greep: "knop" } }, "0.0.0") as Weigering;
    expect([w.reden, w.remedie]).toEqual(["weiger.zwenkKnop.reden", "weiger.zwenkKnop.remedie"]);
    expect(code(ZD, [dek("schuif", "0.0.0", "rechts"), knop("0.0.0")])).toBe("zwenkKnop");
    for (const greep of ["lipje", "duim"]) {
      const o = doe(ZD, [dek("schuif", "0.0.0", "links"), [{ soort: "greep", greep }, "0.0.0"]]);
      expect(invarianten(berekenTemplate(o)), greep).toEqual([]);
    }
    // op een zwenkbak ligt niets boven het schuifdeksel: daar mag de knop
    expect(code(ZD, [dek("schuif", L, "links"), knop(L)])).toBe("");
  });

  it("rood, uit een bestand: de knop op het schuifdeksel van de doos zit in de dichte stand in de bodem van de bak", () => {
    const o = uitBestand("bak", [dek("schuif", "0.0.0", "links"), knop("0.0.0")]);
    expect(zwenkFouten(o)).toEqual([{ code: "zwenkKnop", pad: "0.0.0", waarden: {} }]);
    expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkKnop", waarden: {} }]);
    expect(kb5Tekst(o)).toContain(`dicht: knop.SH1a en ${ZWENK_LINKS}~A`);
  });

  it("`zwenkRand` geldt ook voor een valse bodem in een vak van de doos tegen de linker- of de rechterwand, op elk niveau; in het middelste vak mag zij", () => {
    const niveau = (pad: string): Stap => [{ soort: "niveau" }, pad];
    const vals = (pad: string): Stap => [{ soort: "dek", dek: { soort: "vals" } } as Gereedschap, pad];
    expect(code(ZD, [niveau("0.0.0"), vals("0.0.0")])).toBe("zwenkRand");
    const drie = doe(ZD, [vak(), vak()]);
    for (const pad of ["0.0.0", "0.2.0"]) expect(code(drie, [niveau(pad), vals(pad)]), pad).toBe("zwenkRand");
    const midden = doe(drie, [niveau("0.1.0"), vals("0.1.0")]);
    expect(zwenkFouten(midden)).toEqual([]);
    expect(invarianten(berekenTemplate(midden))).toEqual([]);
    // rood, uit een bestand: de valse bodem gaat omhoog tegen de wand van de open bak
    const o = uitBestand("bak", [niveau("0.0.0"), vals("0.0.0")]);
    expect(zwenkFouten(o).map((f) => [f.code, f.pad])).toEqual([["zwenkRand", "0.0.0"]]);
    expect(kb5Tekst(o)).toEqual([`fase 2: VB1a en ${ZWENK_LINKS}~C2`, `fase 2: VB1a en ${ZWENK_RECHTS}~C1`]);
  });
});
