// H27.31, LO1, ZN1, ZN4, TO2, LO2 met RP4 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G): V632, het herstel na het
// nakijken van V627–V631. Elke test was rood vóór het herstel (behalve waar "bevestigd" staat: daar legt de test vast wat
// de nakijker vond en wat het besluit erover zegt).
import { describe, expect, it } from "vitest";
import { laagVoor } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import type { Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { ladetorenFouten } from "../src/boxbuilder/kern/modulair/ladetoren";
import { botsRegels } from "../src/boxbuilder/kern/modulair/romp-bediening";
import { ROMP_RECHTS } from "../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { legeRuimte } from "../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { ladetoren, LADETORENS, reeks } from "./helpers/ladetorens";
import { ZD, L, R, type K, type Stap, dek, doe, lade, meldingen, uitBestand, vak } from "./helpers/zwenk-inhoud";

const N = (pad: string): Stap => [{ soort: "niveau" }, pad];
const BAK = (pad: string): Stap => [{ soort: "bak" }, pad];
const INZET = (pad: string): Stap => [{ soort: "inzet" }, pad];
const MAAN = (pad: string): Stap => [{ soort: "greep", greep: "halveMaan" }, pad];
const regels = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  return botsRegels(o, r, kb5Van(r) ?? []);
};

describe("V632 (1), V627: een basiswissel naar de ladetoren weigert nooit om de inhoud (RP6)", () => {
  it("bevestigd: een doos met een lade met een frontplaat mag naar de basis ladetoren; de plaat blijft, met de melding van V627", () => {
    const na = pasToe(voorbeeld("ladekastje"), { soort: "basis", basis: "ladetoren" }, "");
    expect("reden" in na).toBe(false);
    const o = na as Ontwerp;
    expect(ladetorenFouten(o).map((f) => f.code)).toContain("ladetorenFrontplaat");
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("ladetoren-ladetorenFrontplaat");
    // daarna: een tweede plaat erbij weigert, weghalen mag (MR22)
    const pad = ladetorenFouten(o).find((f) => f.code === "ladetorenFrontplaat")!.pad;
    const weg = pasToe(o, { soort: "frontplaat", aan: false }, pad);
    expect("reden" in weg).toBe(false);
  });
});

describe("V632 (2), V629: het dek loopt alleen door boven ÉÉN lade; boven een reeks lades staat er een strook van de voorwand voor", () => {
  const met = (n: number, soort: "klep" | "los", extra: object = {}) => {
    const ru = (): Ruimte => {
      const r = reeks(n, n === 1 ? 0 : 24) as unknown as { inhoud: Record<string, { dek: object }[]> };
      r.inhoud["0.0"]![n - 1]!.dek = { soort, ...extra };
      return r as unknown as Ruimte;
    };
    return ladetoren(ru(), ru());
  };
  const dekBotst = (r: TemplateResultaat) => invarianten(r).filter((x) => /B2\.boven en (?:rompRechts~B2\.boven en )?(?:rompRechts~)?(?:KL|DS)1a/.test(x.fout));

  it.each([2, 3, 5])("%i lades boven elkaar: een klep of een dekseltje met een knop blijft achter de strook (geen nieuwe botsing met B2.boven)", (n) => {
    for (const soort of ["klep", "los"] as const) {
      const r = berekenTemplate(met(n, soort, { greep: "knop" }));
      expect(dekBotst(r), soort).toEqual([]);
      // het karton van vóór V629: 97 × 75 (klep) en 97 × 77 (dekseltje)
      expect(r.karton.find((k) => k.code === (soort === "klep" ? "KL1" : "DS1"))!.breedte, soort).toBe(soort === "klep" ? 75 : 77);
    }
  });

  it("boven een reeks is het lipje geen fout van de ladetoren: de knop zou het dek daar niet laten doorlopen", () => {
    for (const soort of ["klep", "los"] as const) expect(ladetorenFouten(met(3, soort)).map((f) => f.code), soort).toEqual([]);
    // boven één lade blijft V629 gelden
    expect(ladetorenFouten(met(1, "los")).map((f) => f.code)).toEqual(["ladetorenLipje", "ladetorenLipje"]);
    expect(berekenTemplate(met(1, "los", { greep: "knop" })).karton.find((k) => k.code === "DS1")!.breedte).toBe(80);
  });

  it("V632 (4): de melding noemt ook de halve maan (zonder knop is er een lipje of een halve maan aan de voorrand)", () => {
    expect(ladetorenFouten(met(1, "klep", { greep: "duim" })).map((f) => f.code)).toEqual(["ladetorenLipje", "ladetorenLipje"]);
    expect(nl["melding.ladetoren-ladetorenLipje"]).toContain("een lipje of een halve maan aan de voorrand");
    expect(en["melding.ladetoren-ladetorenLipje"]).toContain("a tab or a half-moon at the front edge");
  });
});

describe("V632 (3), V628: een bestand van 0.9.6 van vóór V628 opent met het buitenpapier op de bovenplaat", () => {
  it("het vlak `ladebovenplaat` zonder opgeslagen papier volgt het papier van de buitenkant van zijn romp; de handleiding heeft de stap", () => {
    const nu = LADETORENS["het voorbeeld (5 lades per romp)"]!();
    const sleutels = ["ladebovenplaat", `${ROMP_RECHTS}~ladebovenplaat`];
    expect((nu.bekleding ?? []).map((l) => l.vlakken).filter((v) => typeof v === "string" && v.endsWith("ladebovenplaat"))).toEqual(sleutels);
    // het bestand van vóór V628: zonder de lagen van de bovenplaat
    const gelezen = leesOntwerp(schrijfOntwerp({ ...nu, bekleding: (nu.bekleding ?? []).filter((l) => !(typeof l.vlakken === "string" && l.vlakken.endsWith("ladebovenplaat"))) }));
    if (!gelezen.ok) throw new Error("het bestand leest niet");
    const oud = gelezen.ontwerp;
    expect((oud.bekleding ?? []).some((l) => typeof l.vlakken === "string" && l.vlakken.endsWith("ladebovenplaat"))).toBe(false);
    for (const k of sleutels) {
      const buiten = laagVoor(oud, k.replace("ladebovenplaat", "bak.buiten"))?.papier;
      expect(buiten, k).toBeTruthy();
      expect(laagVoor(oud, k)?.papier, k).toBe(buiten);
    }
    const r = berekenTemplate(oud);
    expect(handleidingStappen(oud, r).filter((s) => s.kop.sleutel === "hkop.ladebovenplaat")).toHaveLength(1);
    // een eigen keuze (ook "niet bekleden" kan niet: een laag heeft altijd papier) gaat voor
    const eigen: Ontwerp = { ...oud, bekleding: [...(oud.bekleding ?? []), { vlakken: "ladebovenplaat", methode: "automatisch", papier: laagVoor(oud, "bak.binnen")!.papier }] };
    expect(laagVoor(eigen, "ladebovenplaat")?.papier).toBe(laagVoor(oud, "bak.binnen")!.papier);
  });
});

describe("V632 (5), V630 (5b): de lade aan de naad en een klep die van haar af scharniert", () => {
  const DRIE: Stap[] = [vak(""), vak("")];
  it.each([
    ["de linker lade, de klep scharniert rechts", L, "rechts" as K, "rechts" as K, false],
    ["de rechter lade (halve maan), de klep scharniert links", R, "links" as K, "links" as K, true],
  ])("%s: KB5 vindt de botsing (de lade uit, de klep half open) en Meldingen geeft de regel naadLade", (_, pad, naad, kant, maan) => {
    const o = doe(ZD, [lade(pad, naad), ...(maan ? [MAAN(pad)] : []), ...DRIE, dek("klep", "0.1.0", kant)]);
    const r = berekenTemplate(o);
    const kb = kb5Van(r)!;
    expect(kb.length).toBeGreaterThan(0);
    expect(Math.max(...kb.map((b) => b.diep))).toBe(2);
    expect(kb.every((b) => b.deel.startsWith("lade ") && b.deel.includes(" uit: "))).toBe(true);
    const uit = botsRegels(o, r, kb);
    expect(uit.map((x) => [x.reden, x.b.code, x.diep, x.cel])).toEqual([["naadLade", "KL1", 2, pad]]);
  });

  it("twee lades en een klep die naar één kant scharniert: per lade een regel", () => {
    const o = doe(ZD, [lade(L, "rechts"), lade(R, "links"), ...DRIE, dek("klep", "0.1.0", "rechts")]);
    expect(regels(o).map((x) => [x.reden, x.cel]).sort()).toEqual([["naadLade", L], ["naadLade", R]]);
  });

  it("zonder iets dat opengaat in de doos blijft KB5 leeg (geen valse melding)", () => {
    for (const [pad, naad] of [[L, "rechts"], [R, "links"]] as [string, K][]) expect(kb5Van(berekenTemplate(doe(ZD, [lade(pad, naad), ...DRIE]))), pad).toEqual([]);
  });
});

describe("V632 (6), V631: de reden klepWand alleen als de klep een wand raakt", () => {
  const LT = (() => {
    const o = voorbeeldRomp("ladetoren");
    const { rompen: _r, ...m } = o.modulair!;
    void _r;
    return { ...o, modulair: { ...m, ruimte: legeRuimte() } } as Ontwerp;
  })();
  // V633 (O-096-61): in de toren en de ladetoren stopt de klep vóór de wand: daar meldt de kern `klep-wand` en geeft KB5
  // voor de wand geen regel meer. De bak erboven raakt zij nog steeds bij 1 à 2 %: gewone regels, zonder reden
  it.each([
    ["de ladetoren", LT, ""],
    ["de toren, bak 2", voorbeeldRomp("torenDeksel"), "laag2~"],
  ] as [string, Ontwerp, string][])("%s: met een losse bak op het niveau erboven stoot de klep eerst tegen die bak: gewone regels; de wand staat in de melding van de kern (V633)", (_, basis, voor) => {
    const o = doe(basis, [N(`${voor}0.0.0`), vak(`${voor}0.0.0`), dek("klep", `${voor}0.0.0/0.0.0`, "voor"), BAK(`${voor}0.0.1`)]);
    const uit = regels(o);
    expect(uit.filter((x) => x.reden === "klepWand")).toEqual([]);
    expect(berekenTemplate(o).meldingen.filter((m) => m.code === "klep-wand")).toHaveLength(1);
    // de bak erboven: gewone regels, zonder reden
    expect(uit.length).toBeGreaterThan(0);
    expect(uit.every((x) => [x.a.code, x.b.code].some((c) => c.startsWith("M")))).toBe(true);
    expect(Math.min(...uit.map((x) => x.bij))).toBeLessThan(0.05);
  });

  // de zwenkdoos uit een bestand (het gereedschap weigert haar, V567 (4)): daar draait de klep tot 100° en blijft de reden
  const HOOG = doe(ZD, [[{ soort: "zwenk", hb: 60 }, ""]]);
  it("de zwenkdoos uit een bestand: de wand van de doos krijgt de reden, de zwenkbak erboven een gewone regel", () => {
    const o = uitBestand("bak", [N("0.0.0"), vak("0.0.0"), dek("klep", "0.0.0/0.0.0", "voor")], HOOG);
    const uit = regels(o);
    const wand = uit.filter((x) => x.reden === "klepWand");
    expect(wand).toHaveLength(1);
    expect(wand[0]!.bij).toBeGreaterThan(0.9);
    expect([wand[0]!.a.code, wand[0]!.b.code]).toContain("B");
    const rest = uit.filter((x) => x.reden === undefined);
    expect(rest.length).toBeGreaterThan(0);
    expect(rest.every((x) => [x.a.code, x.b.code].includes("ZA"))).toBe(true);
  });

  it("V632 (9): de klep van de eerste romp draagt de naam van haar romp in de regel", () => {
    const o = uitBestand("bak", [N("0.0.0"), vak("0.0.0"), dek("klep", "0.0.0/0.0.0", "achter")], HOOG);
    const [x] = regels(o).filter((y) => y.reden === "klepWand");
    expect([x!.a.romp?.sleutel, x!.b.romp?.sleutel]).toEqual(["box.romp.doos", "box.romp.doos"]);
  });
});

describe("V632 (7), V630 (6a): ook een losse bak of een inzet op een lager niveau tegen de linker- of de rechterwand krijgt de melding", () => {
  it("op het onderste van twee niveaus, met het bovenste leeg; het middelste vak en een zwenkbak nog steeds niet", () => {
    for (const stap of [BAK("0.0.0"), INZET("0.0.0")]) expect(meldingen(doe(ZD, [N("0.0.0"), stap])).map((m) => m.code)).toEqual(["zwenk-zwenkLosseBak"]);
    expect(meldingen(doe(ZD, [vak(""), vak(""), N("0.1.0"), BAK("0.1.0")]))).toEqual([]);
    expect(meldingen(doe(ZD, [BAK(L), INZET(R)]))).toEqual([]);
  });
});

describe("V632 (8): de bovenplaat heet in het Engels overal `top plate`", () => {
  it("de uitslag heet `Top plate paper`", () => {
    expect((en as Record<string, string>)["uitslag.deel.bovenplaat"]).toBe("Top plate paper");
  });
});
