// H27, 27.31 TO2, LO2, RP1, LO1 met 27.32 V633–V635 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G: het herstel
// vóór de blinde lezer; O-096-61, O-096-65, O-096-69 (1)).
// V633: een klep onder de rand die naar een wand scharniert (toren, ladetoren) gaat open tot 1° vóór de wand, gemeten;
//       de kern meldt `klep-wand`; KB5 en de invarianten blijven leeg; de losse doos van de handleiding volgt.
// V634: onder het dek van een cel met vakken blijft het bovenste niveau van elk vak leeg (`vakOnderDek`), in een doos met
//       meer rompen; sinds 0.9.7 (V668, O-096-71) ook in een doos met één romp. Een bestand dat de combinatie al heeft,
//       wordt gebouwd zoals het was (MR22).
// V635: "Nodig" bij de stappen van de ladeplanken en de bovenplaat noemt het karton van het eigen vlak.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { legeRuimte } from "../src/boxbuilder/kern/modulair/boom";
import { volOnderDek } from "../src/boxbuilder/kern/modulair/dek-onder-dek";
import { KLEP_WAND_MARGE, metKlepTegenWand, raakHoek } from "../src/boxbuilder/kern/modulair/klep-wand";
import { losseRompen } from "../src/boxbuilder/kern/modulair/romp-los";
import { kernMeldingenVan } from "../src/boxbuilder/kern/modulair/romp-bediening";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { ladetoren, reeks } from "./helpers/ladetorens";
import { ZD, type K, type Stap, code, dek, doe, isW, lade, stappen, vak } from "./helpers/zwenk-inhoud";

const N = (pad: string): Stap => [{ soort: "niveau" }, pad];
const BAK = (pad: string): Stap => [{ soort: "bak" }, pad];
const TOREN = voorbeeldRomp("torenDeksel");
const LT = (() => {
  const o = voorbeeldRomp("ladetoren");
  const { rompen: _r, ...m } = o.modulair!;
  void _r;
  return { ...o, modulair: { ...m, ruimte: legeRuimte() } } as Ontwerp;
})();
/** De romp van de ladetoren als een gewone doos met één romp (basis bak, zonder deksel): de code van vóór 0.9.6. */
const GEWOON = (() => {
  const { ladetoren: _l, ...m } = LT.modulair as Ontwerp["modulair"] & { ladetoren?: unknown };
  void _l;
  return { ...LT, modulair: { ...m, basis: "bak", deksel: false } } as Ontwerp;
})();
const eigen = (o: Ontwerp, voor: string, kant: K) => doe(o, [N(`${voor}0.0.0`), vak(`${voor}0.0.0`), dek("klep", `${voor}0.0.0/0.0.0`, kant)]);
const graden = (rad: number) => Math.round((Math.abs(rad) * 1800) / Math.PI) / 10;
const klep = (o: Ontwerp) => berekenTemplate(o).scharnieren!.filter((s) => s.module);

describe("V633 (O-096-61): een klep onder de rand die naar een wand scharniert, gaat open tot de wand", () => {
  it("de hoek is gemeten, geen vaste waarde: zij hangt af van hoe ver de klep reikt", () => {
    // de klep van 75 lang naar voor of achter raakt de wand al binnen 1° voorbij rechtop: rechtop (90°)
    // dezelfde klep naar links (43,5 breed) reikt minder ver: 92°; in de toren (bak 119 × 119): 94°
    expect(klep(eigen(LT, "", "achter")).map((s) => graden(s.hoek))).toEqual([90]);
    expect(klep(eigen(LT, "", "voor")).map((s) => graden(s.hoek))).toEqual([90]);
    expect(klep(eigen(LT, "", "links")).map((s) => graden(s.hoek))).toEqual([92]);
    expect(klep(eigen(LT, "rompRechts~", "links")).map((s) => graden(s.hoek))).toEqual([92]);
    expect(klep(eigen(TOREN, "laag2~", "links")).map((s) => graden(s.hoek))).toEqual([94]);
    expect(klep(eigen(TOREN, "laag2~", "voor")).map((s) => graden(s.hoek))).toEqual([90]);
    // naar het schot: 100° (KP7), zoals altijd
    expect(klep(eigen(LT, "", "rechts")).map((s) => graden(s.hoek))).toEqual([100]);
  });

  it("raakHoek: de hoek waarop het papier van de klep dat van de wand raakt; de klep stopt 1° eerder (KP8), ten minste rechtop", () => {
    expect(KLEP_WAND_MARGE).toBe(1);
    const o = eigen(LT, "", "links");
    const r = berekenTemplate(o);
    // op 100° gemeten (de hoek van vóór V633): de wand ligt in de weg bij 93°
    const vol = { ...r, scharnieren: r.scharnieren!.map((s) => (s.module ? { ...s, hoek: (Math.sign(s.hoek) * 100 * Math.PI) / 180 } : s)) };
    const raak = raakHoek(vol, "klep.0.0.0/0.0.0", 0.2)!;
    expect(raak).toBeGreaterThan(92.9);
    expect(raak).toBeLessThan(93.1);
    expect(graden(klep(o)[0]!.hoek)).toBe(Math.floor((raak - 1) * 10) / 10);
    // tot haar nieuwe hoek raakt zij niets
    expect(raakHoek(r, "klep.0.0.0/0.0.0", 0.2)).toBeUndefined();
    // een scharnier dat niet bestaat: niets
    expect(raakHoek(r, "klep.bestaat.niet", 0.2)).toBeUndefined();
  });

  it("geen botsing meer: KB5 en de invarianten zijn leeg (INV5 was rood); de melding klep-wand noemt de klep, de hoek en de romp", () => {
    for (const [basis, voor, kant, codeKlep, hoek, romp] of [
      [TOREN, "laag2~", "voor", "KL1T2", 90, "laag2"],
      [TOREN, "laag2~", "links", "KL1T2", 94, "laag2"],
      [LT, "", "links", "KL1", 92, "bak"],
      [LT, "rompRechts~", "achter", "KL1R", 90, "rompRechts"],
    ] as [Ontwerp, string, K, string, number, string][]) {
      const o = eigen(basis, voor, kant);
      const r = berekenTemplate(o);
      expect(kb5Van(r), `${voor}${kant}`).toEqual([]);
      expect(invarianten(r), `${voor}${kant}`).toEqual([]);
      expect(r.meldingen, `${voor}${kant}`).toEqual([{ code: "klep-wand", waarden: { code: codeKlep, hoek, vol: 100 }, rompen: [romp] }]);
      // het venster Meldingen toont haar (een doos met meer rompen: elke melding van de kern)
      expect(kernMeldingenVan(o, r.meldingen).map((m) => m.code)).toEqual(["klep-wand"]);
    }
  });

  it("de losse doos van de handleiding (RP5) heeft dezelfde hoek als het geheel; zonder zo'n klep is zij het resultaat van de motor zelf", () => {
    for (const [basis, voor, kant, hoek] of [[TOREN, "laag2~", "voor", 90], [LT, "", "links", 92]] as [Ontwerp, string, K, number][]) {
      const o = eigen(basis, voor, kant);
      const los = losseRompen(o, berekenTemplate(o));
      expect(los.flatMap((d) => (d.r.scharnieren ?? []).filter((s) => s.module).map((s) => graden(s.hoek))), voor).toEqual([hoek]);
    }
    const vrij = eigen(LT, "", "rechts");
    const los = losseRompen(vrij, berekenTemplate(vrij));
    expect(los.flatMap((d) => (d.r.scharnieren ?? []).filter((s) => s.module).map((s) => graden(s.hoek)))).toEqual([100]);
  });

  it("G22: een doos met één romp blijft zoals zij was (100°, de klep in de wand); een ontwerp zonder zo'n klep is hetzelfde object", () => {
    const o = eigen(GEWOON, "", "achter");
    const r = berekenTemplate(o);
    expect(klep(o).map((s) => graden(s.hoek))).toEqual([100]);
    expect(r.meldingen.filter((m) => m.code === "klep-wand")).toEqual([]);
    expect(metKlepTegenWand(o, r, 0.2)).toBe(r);
    const leeg = berekenTemplate(LT);
    expect(metKlepTegenWand(LT, leeg, 0.2)).toBe(leeg);
    // de zwenkniveaus doen niet mee (het gereedschap weigert daar, V567 (4))
    expect(code(doe(ZD, [[{ soort: "zwenk", hb: 60 }, ""]]), [N("0.0.0"), vak("0.0.0"), dek("klep", "0.0.0/0.0.0", "links")])).toBe("zwenkKlepWand");
  });

  it("de teksten: de melding zegt wat er gebeurt (tot welke hoek), in nl en en", () => {
    expect(nl["melding.klep-wand"]).toContain("zij kan niet helemaal open (tot {hoek}°, niet tot {vol}°)");
    expect(en["melding.klep-wand"]).toContain("it cannot open fully (to {hoek}°, not to {vol}°)");
  });
});

describe("V634 (O-096-65): onder het dek van een cel met vakken blijft het bovenste niveau van elk vak leeg", () => {
  const C = "0.0.0";
  const V0 = `${C}/0.0.0`;
  // 0.9.7, stap C1 (V668, O-096-71): het gereedschap weigert de combinatie nu ook in een doos met één romp. De bouw is
  // niet veranderd: een bestand van 0.9.6 dat haar al heeft (hier: het dek van de cel direct in het ontwerp gezet, zoals
  // een bestand het brengt), wordt gebouwd zoals het was, met de twee dekken op dezelfde hoogte (INV1).
  // (Deze test eiste tot 0.9.6 dat het gereedschap de combinatie in een gewone doos toeliet: "dat blijft zo (G22)".)
  /** Een doos met één romp met de combinatie "uit een bestand": een cel met een vast dek, vakken en een lade bovenin. */
  const uitBestand = (basis: Ontwerp): Ontwerp => {
    // met een niveau boven de cel laat het gereedschap de lade toe (het dek van het vak ligt dan onder de tussenbodem);
    // het bestand heeft dat niveau niet
    const o = doe(basis, [dek("vast", C), vak(C), N(C), lade(V0, "voor")]);
    const [cel] = o.modulair!.ruimte.inhoud["0.0"]!;
    const { hoogte: _h, ...zonderHoogte } = cel!;
    void _h;
    return { ...o, modulair: { ...o.modulair!, ruimte: { ...o.modulair!.ruimte, inhoud: { ...o.modulair!.ruimte.inhoud, "0.0": [zonderHoogte] } } } } as Ontwerp;
  };
  it("V668 (0.9.7, O-096-71): ook in een doos met één romp weigert het gereedschap; een bestand met de combinatie wordt gebouwd zoals het was: de twee dekken op dezelfde hoogte (INV1)", () => {
    expect(code(GEWOON, [dek("vast", C), vak(C), lade(V0, "voor")])).toBe("vakOnderDek");
    const o = uitBestand(GEWOON);
    const r = berekenTemplate(o);
    expect(invarianten(r).map((x) => `${x.code}: ${x.fout}`)).toEqual(["INV1: DK1 en DK2 overlappen 6942 mm³"]);
    const [dk1, dk2] = ["DK1", "DK2"].map((id) => r.blokken.find((b) => b.id === id)!);
    expect([dk1!.min[1], dk2!.min[1]]).toEqual([131.1, 131.1]);
    expect(volOnderDek(o.modulair!)).toEqual([V0]);
  });

  it.each([
    ["de ladetoren, de linker romp", LT, ""],
    ["de ladetoren, de rechter romp", LT, "rompRechts~"],
  ] as [string, Ontwerp, string][])("%s: een lade, een dek of een losse bak op het bovenste niveau van een vak onder het dek van de cel is geweigerd", (_, basis, voor) => {
    const c = `${voor}${C}`;
    const v0 = `${voor}${V0}`;
    for (const boven of ["vast", "klep", "los"] as const) {
      const start = doe(basis, [dek(boven, c), vak(c)]);
      // zonder inhoud bovenin: goed
      expect(invarianten(berekenTemplate(start)), boven).toEqual([]);
      for (const stap of [lade(v0, "voor"), dek("vast", v0), dek("klep", v0), dek("los", v0), BAK(v0)]) expect(code(start, [stap]), `${boven} ${JSON.stringify(stap[0])}`).toBe("vakOnderDek");
    }
  });

  it("de remedie werkt: een niveau in het vak en het onderste gebruiken; of het dek van de cel weg", () => {
    for (const stap of [lade(V0, "voor"), BAK(V0), dek("vast", V0)]) {
      const o = doe(LT, [dek("vast", C), vak(C), N(V0), stap]);
      expect(invarianten(berekenTemplate(o)), JSON.stringify(stap[0])).toEqual([]);
      expect(volOnderDek(o.modulair!)).toEqual([]);
    }
    const zonder = doe(LT, [dek("vast", C), vak(C), [{ soort: "dek", dek: null }, C], lade(V0, "voor")]);
    expect(invarianten(berekenTemplate(zonder))).toEqual([]);
  });

  it("andersom ook: het dek op een cel waarvan een vak bovenin gevuld is; en de gum die het niveau erboven weghaalt", () => {
    // een cel onder een niveau: het dek van het vak ligt onder de tussenbodem (geen fout)
    const onder = doe(LT, [N(C), dek("vast", C), vak(C), lade(V0, "voor")]);
    expect(invarianten(berekenTemplate(onder))).toEqual([]);
    expect(volOnderDek(onder.modulair!)).toEqual([]);
    // de gum op het niveau erboven maakt de cel de bovenste: haar dek en dat van het vak zouden samenvallen
    expect(code(onder, [[{ soort: "gum" }, "0.0.1"]])).toBe("vakOnderDek");
  });

  it("alleen een NIEUWE fout weigert (MR22): een bestand met de combinatie opent en laat elk ander gereedschap toe", () => {
    const fout = uitBestand(GEWOON);
    const inLt = { ...LT, modulair: { ...LT.modulair!, ruimte: fout.modulair!.ruimte } } as Ontwerp;
    expect(volOnderDek(inLt.modulair!)).toEqual([V0]);
    expect(isW(stappen(inLt, [[{ soort: "greep", greep: "knop" }, V0]]))).toBe(false);
    expect(isW(stappen(inLt, [N("rompRechts~0.0.0")]))).toBe(false);
    // de gum haalt de lade weg; haar dek erna
    expect(isW(stappen(inLt, [[{ soort: "gum" }, V0]]))).toBe(false);
  });

  it("de teksten: reden en remedie, in nl en en", () => {
    expect(nl["weiger.vakOnderDek.reden"]).toBe("Onder het dek van een cel met vakken blijft het bovenste niveau van elk vak leeg: een dek, een lade of een losse bak daar ligt in het dek van de cel.");
    expect(nl["weiger.vakOnderDek.remedie"]).toBe("Maak eerst een niveau in het vak en gebruik het onderste, of haal het dek van de cel weg.");
    expect(en["weiger.vakOnderDek.reden"]).toContain("the top level of each compartment stays empty");
    expect(en["weiger.vakOnderDek.remedie"]).toContain("or remove the panel of the cell");
    // G22: de oudere weigering `dekOnderDek` (V120) houdt haar eigen tekst; geen sleutel staat twee keer in een taalbestand
    expect(nl["weiger.dekOnderDek.reden"]).toBe("Het dekseltje of de klep van de bak kan niet open: er ligt een vast dek boven de bak.");
    for (const t of ["nl", "en"]) {
      const sleutels = [...readFileSync(`src/i18n/${t}.json`, "utf8").matchAll(/^  "([^"]+)":/gm)].map((m) => m[1]);
      expect(new Set(sleutels).size, t).toBe(sleutels.length);
    }
  });
});

describe("V635 (O-096-69 (1)): Nodig bij de ladeplanken en de bovenplaat van de ladetoren", () => {
  const nodig = (o: Ontwerp) => {
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    return model.stappen.filter((s) => /legplank\.buiten:/.test(s.id)).map((s) => [s.id.replace(/^.*buiten:/, ""), ...s.nodig.karton.map((k) => `${k.code} × ${k.aantal}`)]);
  };
  it("de kaart (twee gelijke rompen): 8 ladeplanken en 2 bovenplaten, samen de 10 platen LG1 van de stuklijst", () => {
    const o = voorbeeldRomp("ladetoren");
    expect(berekenTemplate(o).karton.filter((k) => k.code === "LG1").map((k) => k.aantal)).toEqual([10]);
    expect(nodig(o)).toEqual([["legplank", "LG1 × 8"], ["ladebovenplaat", "LG1 × 2"]]);
  });
  it("twee verschillende rompen (5 en 3 lades): per romp haar eigen platen", () => {
    expect(nodig(ladetoren(reeks(5, 26), reeks(3, 40)))).toEqual([["legplank", "LG1 × 4"], ["ladebovenplaat", "LG1 × 1"], ["legplank", "LG1R × 2"], ["ladebovenplaat", "LG1R × 1"]]);
  });
});
