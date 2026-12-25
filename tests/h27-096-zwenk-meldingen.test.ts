// H27, 27.31 ZN1, ZN4, TO2, LO2 met RP4 (V630, V631; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G: de antwoorden
// 5b, 6a en 7b van de gebruiker bij STOP 2). Drie dingen die de app TOELAAT en MELDT (geen weigering):
// (V630, 5b) een lade met een lusje of een halve maan in de wand van een zwenkbak aan de naad: botst zij bij het
//     opentrekken (de bakken uit) met een klep, een dekseltje of een plateau in de doos, dan zegt de melding van KB5
//     waarom en wat te doen (`reden: "naadLade"`), één regel per lade en per deel in de doos;
// (V630, 6a) een losse bak of een inzet in een vak van de doos tegen haar linker- of rechterwand: de melding
//     `zwenk-zwenkLosseBak` (de open zwenkbak ligt 2,9 over dat vak);
// (V631, 7b) een klep onder de rand die naar een wand scharniert, in de toren en de ladetoren: de melding van KB5 met de
//     reden `klepWand`. De zwenkniveaus weigeren haar (`zwenkKlepWand`, V567 (4)); dat blijft.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { legeRuimte } from "../src/boxbuilder/kern/modulair/boom";
import { kleppenOnderRand } from "../src/boxbuilder/kern/modulair/klep-wand";
import { ladetorenFouten } from "../src/boxbuilder/kern/modulair/ladetoren";
import { botsRegels, celVanBlok, kernMeldingenVan, rompNaam } from "../src/boxbuilder/kern/modulair/romp-bediening";
import { schuiven } from "../src/boxbuilder/kern/modulair/schuiven";
import { torenFouten } from "../src/boxbuilder/kern/modulair/toren";
import { ZWENK_LINKS, ZWENK_RECHTS } from "../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { zwenkFouten } from "../src/boxbuilder/kern/modulair/zwenk";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { standMatrices, zetInFasen, type Stand } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { MELDING_ONTWERPEN } from "./helpers/ontwerpen-096-meldingen";
import { ZD, M, L, R, type K, type Stap, code, dek, doe, lade, meldingen, plateau, uitBestand, vak } from "./helpers/zwenk-inhoud";

const teksten = [nl, en] as Record<string, string>[];
const N = (pad: string): Stap => [{ soort: "niveau" }, pad];
const BAK = (pad: string): Stap => [{ soort: "bak" }, pad];
const INZET = (pad: string): Stap => [{ soort: "inzet" }, pad];
const MAAN = (pad: string): Stap => [{ soort: "greep", greep: "halveMaan" }, pad];
/** De doos met drie vakken naast elkaar: "0.1.0" is het vak in het midden. */
const DRIE: Stap[] = [vak(""), vak("")];
const MIDDEN = "0.1.0";
const OVER = Math.round((M.rust - M.ts) * 10) / 10;
const regels = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  return botsRegels(o, r, kb5Van(r) ?? []);
};

describe("V630 (5b): een lade in de wand waar de twee zwenkbakken elkaar raken", () => {
  it("ZN1, V567 (2): het gereedschap laat een lade met een lusje of een halve maan in de wand aan de naad toe; zonder iets in de doos botst er niets", () => {
    for (const [pad, naad] of [[L, "rechts"], [R, "links"]] as [string, K][]) {
      for (const greep of [[], [MAAN(pad)]]) {
        const o = doe(ZD, [lade(pad, naad), ...greep]);
        expect(zwenkFouten(o), pad).toEqual([]);
        const r = berekenTemplate(o);
        expect(r.meldingen, pad).toEqual([]);
        expect(kb5Van(r), pad).toEqual([]);
        expect(invarianten(r), pad).toEqual([]);
      }
    }
    // een knop past niet in de naad van 1,6: die weigering blijft (V567 (2))
    expect(code(ZD, [lade(L, "rechts"), [{ soort: "greep", greep: "knop" }, L]])).toBe("zwenkNaadWand");
  });

  it.each([
    ["een klep", dek("klep", MIDDEN), "KL1"],
    ["een dekseltje", dek("los", MIDDEN), "DS1"],
    ["een plateau", plateau(MIDDEN), "PV1"],
  ] as [string, Stap, string][])("met %s in het middelste vak van de doos: toegestaan in beide volgordes, en KB5 meldt de botsing met de reden naadLade, één regel", (_, stap, deel) => {
    // geen weigering, in welke volgorde de gebruiker ook werkt
    expect(code(ZD, [...DRIE, stap, lade(L, "rechts")])).toBe("");
    const o = doe(ZD, [lade(L, "rechts"), ...DRIE, stap]);
    expect(zwenkFouten(o)).toEqual([]);
    const r = berekenTemplate(o);
    const kb = kb5Van(r)!;
    // KB5: de lade (de bakken uit) en het deel in de doos zitten 2 in elkaar, bij 68 % (V568)
    expect(kb.length).toBeGreaterThan(1);
    expect(Math.max(...kb.map((b) => b.diep))).toBe(2);
    // V632 (5): de paren die alleen kruiselings botsen (de lade uit, het deel half open) staan er sinds het nakijken bij
    const samen = kb.filter((b) => b.deel === "fase 2");
    expect(samen.length).toBeGreaterThan(1);
    expect(samen.every((b) => b.bij > 0.67 && b.bij < 0.75)).toBe(true);
    expect(kb.filter((b) => b.deel !== "fase 2").every((b) => /^lade \S+ uit: |^(?:scharnier|lade) \S+ (?:open|uit): lade /.test(b.deel))).toBe(true);
    const uit = botsRegels(o, r, kb);
    expect(uit.map((x) => [x.reden, x.a.romp?.sleutel, x.b.code, x.b.romp?.sleutel, x.diep, x.cel])).toEqual([["naadLade", "box.romp.zwenkLinks", deel, "box.romp.doos", 2, L]]);
    // het deel van de lade staat vooraan: haar front (LV), haar bodem of een zijwand
    expect(uit[0]!.a.code).toMatch(/^L[VBZA]1Z$/);
  });

  it("ook de rechter bak, en twee lades tegelijk: per lade een regel", () => {
    const o = doe(ZD, [lade(L, "rechts"), lade(R, "links"), ...DRIE, dek("klep", MIDDEN)]);
    expect(regels(o).map((x) => [x.reden, x.a.romp?.sleutel, x.b.code, x.cel])).toEqual([
      ["naadLade", "box.romp.zwenkLinks", "KL1", L],
      ["naadLade", "box.romp.zwenkRechts", "KL1", R],
    ]);
  });

  it("een lade in de buitenwand schuift niet over de doos: geen botsing; een andere botsing houdt de gewone tekst (geen reden)", () => {
    expect(regels(doe(ZD, [lade(L, "links"), ...DRIE, dek("klep", MIDDEN)]))).toEqual([]);
    // uit een bestand: een knop op de lade in de wand aan de naad zit dicht in de andere bak (V567 (2))
    const knop = uitBestand(ZWENK_LINKS, [lade("0.0.0", "rechts"), [{ soort: "greep", greep: "knop" }, "0.0.0"]]);
    const uit = regels(knop);
    expect(uit.length).toBeGreaterThan(0);
    expect(uit.map((x) => x.reden)).toEqual(uit.map(() => undefined));
  });

  it("RP3, V577: de schuif van de lade zet eerst de bakken uit; de lade schuift dan over de doos en raakt de andere bak niet", () => {
    const o = doe(ZD, [lade(L, "rechts")]);
    const r = berekenTemplate(o);
    const naadLade = r.modulair!.zwenk!.bakken[0]!.naadLades![0]!;
    const beweging = r.lades!.find((l) => l.id === naadLade)!;
    // de lade komt een fase na de armen, en zij schuift naar het midden van de doos (+x)
    expect(beweging.fase).toBe(2);
    expect(beweging.richting.map((v) => Math.round(v))).toEqual([1, 0, 0]);
    expect(schuiven(o, r).filter((s) => s.id === naadLade).map((s) => [s.soort, s.sleutel, s.romp?.sleutel])).toEqual([["lade", "drie-d.lade", "box.romp.zwenkLinks"]]);
    const dicht: Stand = { open: 0, deksel: 0, lades: {}, scharnieren: {} };
    const open = zetInFasen(r, dicht, { lades: { [naadLade]: 1 } });
    // elk vrij scharnier van fase 1 (de eerste arm van elke bak) staat op zijn eind
    const vrij = r.scharnieren!.filter((s) => (s.fase ?? 1) === 1 && !s.recht);
    expect(vrij).toHaveLength(2);
    for (const s of vrij) expect(open.scharnieren![s.id], s.id).toBe(1);
    expect(open.lades[naadLade]).toBe(1);
    // de bak is uitgezwenkt (de opzij van ZN4), de lade is haar afstand naar het midden geschoven
    const m = standMatrices(r, open);
    const r2 = (x: number) => Math.round(x * 100) / 100;
    const front = beweging.blokken.find((id) => r.blokken.find((b) => b.id === id)?.code?.startsWith("LV"))!;
    // de bak is uitgezwenkt (ZN4: 116,11 opzij, weer op de rand: 0 omhoog); de lade is haar afstand (117) terug naar het
    // midden geschoven en ligt dus boven de doos, 0,89 voorbij de plaats waar zij dicht lag
    expect([r2(m.get(`${ZWENK_LINKS}~A`)![3]), r2(m.get(`${ZWENK_LINKS}~A`)![7])]).toEqual([-r2(M.opzij), 0]);
    expect([r2(m.get(front)![3]), r2(m.get(front)![7])]).toEqual([r2(beweging.afstand - M.opzij), 0]);
    expect(r2(m.get(`${ZWENK_RECHTS}~A`)![3])).toBe(r2(M.opzij));
    // de rechter bak is even ver de andere kant op: de lade blijft er vrij van (KB5 over de hele baan: geen botsing)
    expect(beweging.afstand).toBeLessThan(2 * M.opzij);
    expect(kb5Van(r)).toEqual([]);
  });

  it("de teksten: reden en remedie, in nl en en", () => {
    for (const t of teksten) for (const veld of ["{a}", "{b}", "{diep}", "{bij}"]) expect(t["box.melding.botsingNaadLade"]).toContain(veld);
    expect(nl["box.melding.botsingNaadLade"]).toBe(
      "{a} en {b} botsen als de lade opengaat ({diep} mm, bij {bij} % van de beweging). De lade zit in de wand waar de twee zwenkbakken elkaar raken en schuift over de doos. Trek haar alleen open als de klep dicht is en het dekseltje of het plateau op zijn plaats ligt, of zet de lade in de buitenwand van de bak.",
    );
  });
});

describe("V630 (6a): een losse bak of een inzet in de doos tegen de linker- of de rechterwand", () => {
  it("toegestaan, met de melding zwenk-zwenkLosseBak (de open bak ligt 2,9 over het vak); KB5 en de invarianten blijven groen", () => {
    for (const stap of [BAK("0.0.0"), INZET("0.0.0")]) {
      expect(code(ZD, [stap])).toBe("");
      const o = doe(ZD, [stap]);
      expect(zwenkFouten(o)).toEqual([]);
      expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkLosseBak", waarden: { over: OVER } }]);
      const r = berekenTemplate(o);
      expect(kb5Van(r)).toEqual([]);
      expect(invarianten(r)).toEqual([]);
      // V576 (3): de melding staat in het venster Meldingen
      expect(kernMeldingenVan(o, r.meldingen).map((m) => m.code)).toEqual(["zwenk-zwenkLosseBak"]);
    }
    // V567 (1): de bak rust 5,3 op de rand en ligt 5,3 − 2,4 = 2,9 over de binnenruimte (hetzelfde getal als `zwenkRand`)
    expect(OVER).toBe(2.9);
  });

  it("alleen tegen de linker- of de rechterwand van de DOOS: het middelste vak, een zwenkbak en een lager niveau krijgen de melding niet", () => {
    expect(meldingen(doe(ZD, [...DRIE, BAK("0.0.0")]))).toEqual([{ code: "zwenk-zwenkLosseBak", waarden: { over: OVER } }]);
    expect(meldingen(doe(ZD, [...DRIE, INZET("0.2.0")]))).toEqual([{ code: "zwenk-zwenkLosseBak", waarden: { over: OVER } }]);
    // twee keer dezelfde melding staat er één keer
    expect(meldingen(doe(ZD, [...DRIE, BAK("0.0.0"), INZET("0.2.0")]))).toHaveLength(1);
    expect(meldingen(doe(ZD, [...DRIE, BAK(MIDDEN)]))).toEqual([]);
    expect(meldingen(doe(ZD, [BAK(L), INZET(R)]))).toEqual([]);
    // een lege doos en elke andere basis: niets
    expect(meldingen(ZD)).toEqual([]);
  });

  it("de tekst: reden en remedie, in nl en en", () => {
    for (const t of teksten) expect(t["melding.zwenk-zwenkLosseBak"]).toContain("{over}");
    expect(nl["melding.zwenk-zwenkLosseBak"]).toBe(
      "Een losse bak of een inzet staat in een vak van de doos tegen de linker- of de rechterwand: de open zwenkbak ligt {over} mm over dat vak. Til de bak of de inzet er schuin uit, of kies een vak dat niet tegen de linker- of de rechterwand ligt.",
    );
  });
});

describe("V631 (7b): een klep onder de rand die naar een wand scharniert, in de toren en de ladetoren", () => {
  const TOREN = voorbeeldRomp("torenDeksel");
  const LT = (() => {
    const o = voorbeeldRomp("ladetoren");
    const { rompen: _r, ...m } = o.modulair!;
    void _r;
    return { ...o, modulair: { ...m, ruimte: legeRuimte() } } as Ontwerp;
  })();
  /** De cel onderin krijgt een eigen ruimte met twee vakken; het linker vak raakt voor, achter en links. */
  const eigen = (o: Ontwerp, voor: string, kant: K) => doe(o, [N(`${voor}0.0.0`), vak(`${voor}0.0.0`), dek("klep", `${voor}0.0.0/0.0.0`, kant)]);

  it.each([
    ["de toren, bak 2", TOREN, "laag2~", "box.romp.laag"],
    ["de ladetoren, de linker romp", LT, "", "box.romp.links"],
    ["de ladetoren, de rechter romp", LT, "rompRechts~", "box.romp.rechts"],
  ] as [string, Ontwerp, string, string][])("%s: toegestaan; V633: de klep gaat open tot de wand (gemeten, geen 100°), KB5 blijft leeg en de kern meldt klep-wand", (_, basis, voor, romp) => {
    const cel = `${voor}0.0.0/0.0.0`;
    for (const kant of ["voor", "achter", "links"] as const) {
      const o = eigen(basis, voor, kant);
      expect([...torenFouten(o), ...ladetorenFouten(o)], kant).toEqual([]);
      expect(kleppenOnderRand(o).map((k) => [k.pad, k.kant]), kant).toEqual([[cel, kant]]);
      const r = berekenTemplate(o);
      // V573 (3): tot 100° lag de klep 2 in de wand. V633 (O-096-61): zij stopt 1° vóór de wand, ten minste rechtop
      const s = r.scharnieren!.find((x) => x.id === `${voor}klep.0.0.0/0.0.0`)!;
      const graden = (Math.abs(s.hoek) * 180) / Math.PI;
      expect(graden, kant).toBeGreaterThanOrEqual(90 - 1e-9);
      expect(graden, kant).toBeLessThan(95);
      expect(kb5Van(r), kant).toEqual([]);
      expect(invarianten(r), kant).toEqual([]);
      expect(botsRegels(o, r, kb5Van(r) ?? []), kant).toEqual([]);
      const meld = r.meldingen.filter((m) => m.code === "klep-wand");
      expect(meld.map((m) => [m.waarden?.vol, m.rompen?.length]), kant).toEqual([[100, 1]]);
      expect(meld[0]!.waarden!.hoek, kant).toBeCloseTo(graden, 6);
      expect(String(meld[0]!.waarden!.code), kant).toMatch(/^KL1/);
      expect(rompNaam(o, meld[0]!.rompen![0]!).sleutel, kant).toBe(romp);
    }
    // naar het schot (rechts) kan de klep open: geen botsing, geen melding, tot 100°
    const vrij = eigen(basis, voor, "rechts");
    expect(kleppenOnderRand(vrij)).toEqual([]);
    expect(regels(vrij)).toEqual([]);
    const rv = berekenTemplate(vrij);
    expect(rv.meldingen.filter((m) => m.code === "klep-wand")).toEqual([]);
    expect(rv.scharnieren!.filter((x) => x.module).map((x) => Math.round((Math.abs(x.hoek) * 180) / Math.PI))).toEqual([100]);
  });

  it("ook in een losse bak onder een hoger niveau (de wand en de speling van die bak zijn te weinig): V633, tot de wand", () => {
    const o = doe(LT, [N("0.0.0"), BAK("0.0.0"), dek("klep", "0.0.0/0.0.0", "achter")]);
    expect(regels(o)).toEqual([]);
    const r = berekenTemplate(o);
    expect(r.meldingen.filter((m) => m.code === "klep-wand").map((m) => m.waarden)).toEqual([{ code: "KL1", hoek: 91.7, vol: 100 }]);
  });

  it("de toren: de regels van de botsingscontrole komen er zonder fout (een torenbak heeft geen Li, Wi en Hi: die van TO1)", () => {
    const o = eigen(TOREN, "laag2~", "voor");
    const r = berekenTemplate(o);
    // de wand van de toren hoort bij geen cel; de klep bij haar cel in bak 2
    expect(celVanBlok(o, r, "WB1")).toBeUndefined();
    expect(celVanBlok(o, r, "laag2~KL1a")).toBe("laag2~0.0.0/0.0.0");
    expect(celVanBlok(o, r, "laag2~B2")).toBeUndefined();
  });

  it("een klep op het bovenste niveau komt boven de rand: geen melding; een doos met één romp doet niet mee (G22)", () => {
    expect(kleppenOnderRand(doe(TOREN, [dek("klep", "laag2~0.0.0", "achter")]))).toEqual([]);
    expect(regels(doe(TOREN, [dek("klep", "laag2~0.0.0", "achter")]))).toEqual([]);
    expect(kleppenOnderRand(doe(LT, [dek("klep", "0.0.0", "voor")]))).toEqual([]);
  });

  it("de zwenkniveaus weigeren zo'n klep nog steeds (V567 (4)); uit een bestand krijgt de botsing dezelfde reden", () => {
    const hoog = doe(ZD, [[{ soort: "zwenk", hb: 60 }, ""]]);
    expect(code(hoog, [N("0.0.0"), vak("0.0.0"), dek("klep", "0.0.0/0.0.0", "links")])).toBe("zwenkKlepWand");
    // V633 geldt alleen in de toren en de ladetoren: uit een bestand draait de klep van de zwenkdoos tot 100° en meldt KB5
    // de botsing met de reden klepWand (2 mm, bij meer dan 90 % van haar hoek)
    const o = uitBestand("bak", [N("0.0.0"), vak("0.0.0"), dek("klep", "0.0.0/0.0.0", "voor")], hoog);
    const r = berekenTemplate(o);
    expect(r.meldingen.map((m) => m.code)).toEqual(["zwenk-zwenkKlepWand"]);
    expect(r.scharnieren!.filter((x) => x.module).map((x) => Math.round((x.hoek * 180) / Math.PI))).toEqual([100]);
    const wand = regels(o).filter((x) => x.reden === "klepWand");
    expect(wand.map((x) => [x.diep, x.cel, x.bij > 0.9])).toEqual([[2, "0.0.0/0.0.0", true]]);
  });

  it("de teksten: reden en remedie, in nl en en", () => {
    for (const t of teksten) for (const veld of ["{a}", "{b}", "{diep}", "{bij}"]) expect(t["box.melding.botsingKlepWand"]).toContain(veld);
    expect(nl["box.melding.botsingKlepWand"]).toBe(
      "{a} en {b} botsen als de klep opengaat ({diep} mm, bij {bij} % van de beweging). De klep ligt onder de rand en scharniert tegen de wand: zij kan niet helemaal open. Kies een scharnierkant die niet tegen de wand ligt, of zet de klep op het bovenste niveau.",
    );
    // V633: de melding van de kern (de toren en de ladetoren): wat er gebeurt, met de gemeten hoek
    for (const t of teksten) for (const veld of ["{code}", "{hoek}", "{vol}"]) expect(t["melding.klep-wand"]).toContain(veld);
    expect(nl["melding.klep-wand"]).toBe(
      "Klep {code} ligt onder de rand en scharniert tegen de wand: zij kan niet helemaal open (tot {hoek}°, niet tot {vol}°). Kies een scharnierkant die niet tegen de wand ligt, of zet de klep op het bovenste niveau.",
    );
  });
});

describe("V630, V631: de ontwerpen van de UI-test (tests/fixtures/0.9.6/meldingen-*.boxbuilder)", () => {
  const MAP = "tests/fixtures/0.9.6";
  it.each(Object.entries(MELDING_ONTWERPEN))("%s: het bestand is letter voor letter het ontwerp dat de gereedschappen bouwen, en de app meldt wat de test verwacht", (naam, maak) => {
    const o = maak();
    const tekst = schrijfOntwerp(o);
    const pad = `${MAP}/${naam}.boxbuilder`;
    // MAAK_FIXTURES=1 schrijft het bestand opnieuw
    if (process.env.MAAK_FIXTURES) {
      mkdirSync(MAP, { recursive: true });
      writeFileSync(pad, tekst);
    }
    expect(existsSync(pad), pad).toBe(true);
    expect(readFileSync(pad, "utf8"), pad).toBe(tekst);
    const lees = leesOntwerp(tekst);
    if (!lees.ok) throw new Error(`${naam} opent niet`);
    const gelezen = lees.ontwerp;
    const r = berekenTemplate(gelezen);
    const uit = botsRegels(gelezen, r, kb5Van(r) ?? []);
    const verwacht: Record<string, [string[], (string | undefined)[]]> = {
      "meldingen-zwenk-naadlade": [[], ["naadLade"]],
      "meldingen-zwenk-naadlade-kruis": [[], ["naadLade"]],
      "meldingen-ladetoren-frontplaat": [["ladetoren-ladetorenFrontplaat"], []],
      "meldingen-ladetoren-lipje": [["ladetoren-ladetorenLipje", "ladetoren-ladetorenLipje"], []],
      "meldingen-zwenk-losse-bak": [["zwenk-zwenkLosseBak"], []],
      // V633 (O-096-61): de klep stopt vóór de wand: geen botsing meer, wel de melding van de kern
      "meldingen-toren-klep-wand": [["klep-wand"], []],
      "meldingen-ladetoren-klep-wand": [["klep-wand"], []],
    };
    expect([r.meldingen.map((m) => m.code), uit.map((x) => x.reden)]).toEqual(verwacht[naam]);
  });
});
