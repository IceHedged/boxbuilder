// H27, 27.31 ZN1–ZN4 (V525–V530, V554–V557; met RP1, RP3, RP4, RP5 en RP6; ronde 0.9.5 "nieuwe vormen", versie 0.9.6,
// stap C): de basis zwenk in de kern: de tabel, het bestand, de maten, de plaats van elk deel per stand, de beweging
// (de arm is een scharnier, de bak zijn kind met `recht`), KB5, de weigeringen en de stuklijst. De getallen van de
// voorbeelden van ZN1–ZN4 staan in tests/h27-096.test.ts (met de formules en met de echte kern).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { maakBoom, zetLadeGroep, zetScharnieren } from "../../../src/boxbuilder/drie-d/boom";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { uitslagenPerVlak } from "../../../src/boxbuilder/kern/bekleding/uitslagen";
import { KB5_GRENS, kb5, kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { hulpmiddelRegel } from "../../../src/boxbuilder/kern/bouwstenen/magneet";
import { handleidingBlokken, handleidingStappen, handleidingVlakken } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { BASIS, ietsBoven } from "../../../src/boxbuilder/kern/modulair/basis";
import { basisKeuzes } from "../../../src/boxbuilder/kern/modulair/bediening";
import { ZWENK } from "../../../src/boxbuilder/kern/modulair/boom";
import { berekenRompVan } from "../../../src/boxbuilder/kern/modulair/bouw";
import { doosMaten } from "../../../src/boxbuilder/kern/modulair/cellen";
import { pasToe, zetDoosMaat, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { dichteWandenVan, rompNamen, rompOntwerp, rompSoorten, zwenkBak, ZWENK_LINKS, ZWENK_RECHTS } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../../../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { ARMEN, armAfstand, isZwenk, zwenkFouten, zwenkKleinsteLengte, zwenkMaten, zwenkPlaats, zwenkStand } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { onderdelenVan } from "../../../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { blokMaten, matPunt, omhulling, rechteHoeken, transformeer, schuifMat, type Blok3D, type Scharnier, type Vec3 } from "../../../src/boxbuilder/kern/ruimte";
import { aantalFasen, heeftFasen, standBij, standInFasen, standMatrices, standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const nee = (o: Ontwerp, g: Gereedschap, pad: string): Weigering => {
  const x = pasToe(o, g, pad);
  if (!isW(x)) throw new Error("geen weigering");
  return x;
};
const r3 = (x: number) => Math.round(x * 1000) / 1000 + 0;
const ZD = voorbeeldRomp("zwenk");
const R = berekenTemplate(ZD);
const M = zwenkMaten(ZD);
const karton = (blokken: Blok3D[]) => blokken.filter((b) => b.materiaal === "karton");
const perId = (blokken: Blok3D[]) => new Map(blokken.map((b) => [b.id, b]));
const bakBlokken = (blokken: Blok3D[], romp: string) => blokken.filter((b) => b.id.startsWith(`${romp}~`) && b.groep !== "arm");
const metLengte = (o: Ontwerp, Li: number): Ontwerp => {
  const x = zetDoosMaat(o, "Li", Li);
  if (isW(x)) throw new Error("weigering");
  return x;
};
const teksten = [nl, en] as Record<string, string>[];

describe("ZN1: de basis zwenk in de tabel, het type en het bestand (RP1, RP2)", () => {
  it("de tabel: de doos en twee zwenkbakken, geen deksel (de bakken liggen erop), geen kast; de voorwand en de achterwand zijn dicht", () => {
    const regel = BASIS.zwenk;
    expect([regel.template, regel.rompen, regel.deksel, regel.kast, regel.invoer, regel.segment, regel.klepstop, regel.dekselPlaat, regel.rug, regel.voorklep]).toEqual(["o1", "zwenk", "bakken", false, "doos", "bak", null, null, null, false]);
    expect(regel.dichteWanden).toEqual(["voor", "achter"]);
    // SI2 (V537): voetjes niet bij de toren en de ladetoren; bij de zwenkniveaus mogen zij
    expect(regel.voetjes).toBe(true);
    expect(rompNamen(ZD)).toEqual(["bak", ZWENK_LINKS, ZWENK_RECHTS]);
    for (const romp of rompNamen(ZD)) expect(dichteWandenVan(ZD, romp)).toEqual(["voor", "achter"]);
    expect(isZwenk(ZD)).toBe(true);
    expect(isZwenk(voorbeeld("leeg"))).toBe(false);
  });

  it("ZN1: boven de doos liggen de bakken, boven een zwenkbak ligt niets; een zwenkbak rekent met haar eigen Li, Wi en Hi", () => {
    expect(ietsBoven(rompOntwerp(ZD, "bak").modulair!)).toBe(true);
    for (const romp of [ZWENK_LINKS, ZWENK_RECHTS]) {
      const o = rompOntwerp(ZD, romp);
      expect(ietsBoven(o.modulair!)).toBe(false);
      expect([o.parameters.Li!.waarde, o.parameters.Wi!.waarde, o.parameters.Hi!.waarde]).toEqual([117, 150, 38]);
    }
    expect(zwenkBak(ZD)).toEqual({ Li: 117, Wi: 150, Hi: 38 });
    // het hele ontwerp houdt de invoer van de doos
    expect([ZD.parameters.Li!.waarde, ZD.parameters.Wi!.waarde, ZD.parameters.Hi!.waarde]).toEqual([240, 150, 60]);
  });

  it("een gereedschap in een zwenkbak laat de invoer van de doos met rust: Li, Wi en Hi blijven 240 × 150 × 60, geen veld `deksel`", () => {
    const o = doe(ZD, { soort: "bak" }, `${ZWENK_LINKS}~0.0.0`);
    expect([o.parameters.Li!.waarde, o.parameters.Wi!.waarde, o.parameters.Hi!.waarde]).toEqual([240, 150, 60]);
    expect(o.parameters.Li).toBe(ZD.parameters.Li);
    expect(o.modulair!.deksel).toBeUndefined();
    expect(Object.keys(o.modulair!.rompen!)).toEqual([ZWENK_LINKS]);
    expect(o.modulair!.ruimte).toEqual(ZD.modulair!.ruimte);
  });

  it("MU40, V574 (stap D): de keuze van de basis in de bediening heeft ook de zwenkniveaus, als laatste", () => {
    expect(basisKeuzes(voorbeeld("leeg")).map((k) => k.waarde)).toEqual(["bak", "scharnier", "magneet", "toren", "ladetoren", "zwenk"]);
    expect(basisKeuzes(ZD).filter((k) => k.aan).map((k) => k.waarde)).toEqual(["zwenk"]);
  });

  it("het bestand: schrijven en lezen geeft hetzelfde ontwerp, met de bakken onder hun naam en het veld `zwenk`", () => {
    let o = doe(doe(ZD, { soort: "zwenk", hb: 45 }, ""), { soort: "zwenk", splitpen: 5 }, "");
    o = doe(o, { soort: "lade", kant: "links" }, `${ZWENK_LINKS}~0.0.0`);
    o = doe(o, { soort: "lade", kant: "rechts" }, `${ZWENK_RECHTS}~0.0.0`);
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok).toBe(true);
    if (!terug.ok) return;
    expect(terug.ontwerp.modulair).toEqual(o.modulair);
    expect(terug.ontwerp.modulair!.zwenk).toEqual({ hb: 45, splitpen: 5 });
    expect(Object.keys(terug.ontwerp.modulair!.rompen!)).toEqual([ZWENK_LINKS, ZWENK_RECHTS]);
    // een romp met een andere naam dan de tabel kent, wordt niet gelezen
    expect(leesOntwerp(schrijfOntwerp(o).replace(`"${ZWENK_LINKS}"`, '"zwenkMidden"')).ok).toBe(false);
    // null = terug naar de standaard; een leeg veld verdwijnt uit het ontwerp
    expect(doe(doe(o, { soort: "zwenk", hb: null }, ""), { soort: "zwenk", splitpen: null }, "").modulair!.zwenk).toBeUndefined();
  });

  it("RP6 (V521): de basis wisselen naar de zwenkniveaus: Li, Wi en Hi blijven; de inhoud blijft in de doos; hb en de splitpen krijgen hun standaard", () => {
    const naai = voorbeeld("naaidoos");
    const o = doe(naai, { soort: "basis", basis: "zwenk" }, "");
    expect(o.modulair!.basis).toBe("zwenk");
    for (const k of ["Li", "Wi", "Hi"] as const) expect(o.parameters[k]).toEqual(naai.parameters[k]);
    expect(o.modulair!.ruimte).toEqual(naai.modulair!.ruimte);
    expect(o.modulair!.rompen).toBeUndefined();
    expect(o.modulair!.zwenk).toBeUndefined();
    expect(o.modulair!.deksel).toBeUndefined();
    // terug: de doos houdt haar inhoud; het veld `zwenk` gaat niet mee
    const terug = doe(doe(o, { soort: "zwenk", hb: 50 }, ""), { soort: "basis", basis: "bak" }, "");
    expect(terug.modulair!.zwenk).toBeUndefined();
    expect(terug.modulair!.ruimte).toEqual(naai.modulair!.ruimte);
    // RP6: hebben de bakken inhoud, dan weigert de app (`basisRompen`)
    const metInhoud = doe(ZD, { soort: "lade", kant: "links" }, `${ZWENK_LINKS}~0.0.0`);
    for (const basis of ["bak", "scharnier", "toren", "ladetoren"] as const) expect(nee(metInhoud, { soort: "basis", basis }, "").reden, basis).toBe("weiger.basisRompen.reden");
    for (const t of teksten) expect(t["weiger.basisRompen.reden"]).toBeTruthy();
    expect(nl["weiger.basisRompen.reden"]).toContain("hebben nog inhoud");
  });

  it("G22: een oud ontwerp heeft geen fasen, geen recht scharnier en geen veld van de zwenkniveaus", () => {
    for (const naam of ["leeg", "sieradendoos", "schrijfdoos", "luikjes"] as const) {
      const r = berekenTemplate(voorbeeld(naam));
      expect(heeftFasen(r), naam).toBe(false);
      expect(kb5Van(r), naam).toBeNull();
      expect(r.modulair?.zwenk, naam).toBeUndefined();
      expect((r.scharnieren ?? []).some((s) => s.recht !== undefined), naam).toBe(false);
      // RP3 (c): zonder rechte scharnieren geeft `rechteHoeken` hetzelfde object terug (de oude code)
      const hoeken = { x: 1 };
      expect(rechteHoeken(r.scharnieren ?? [], hoeken)).toBe(hoeken);
    }
  });
});

describe("ZN1–ZN3: de maten van de Zwenkdoos uit de kern", () => {
  it("ZN1: de zwenkbak: karton 121 × 154 × 40, bekleed 121,4 × 154,4 × 40,2; de ruimte netto 116,6 × 149,6, Hr 37,8 (de echte cellen)", () => {
    expect(M.bak.karton).toEqual({ lengte: 121, breedte: 154, hoogte: 40 });
    expect([M.bak.bekleed.lengte, M.bak.bekleed.breedte, M.bak.bekleed.hoogte].map(r3)).toEqual([121.4, 154.4, 40.2]);
    expect(M.bak.B.breedte).toBe(ZWENK.hb);
    // MR1: de ruimte van een zwenkbak, zoals de motor haar rekent (`doosMaten` van het ontwerp gezien vanuit de bak)
    for (const romp of [ZWENK_LINKS, ZWENK_RECHTS]) {
      const ruimte = doosMaten(rompOntwerp(ZD, romp));
      expect([r3(ruimte.netto.lengte), r3(ruimte.netto.breedte), r3(ruimte.Hr)], romp).toEqual([116.6, 149.6, 37.8]);
    }
    expect([R.modulair!.zwenk!.bak.netto, R.modulair!.zwenk!.bak.hr]).toEqual([{ lengte: 116.6, breedte: 149.6 }, 37.8]);
    // de doos zelf: 240 × 150 × 60, netto 239,6 × 149,6, Hr 59,8
    const doos = doosMaten(rompOntwerp(ZD, "bak"));
    expect([r3(doos.netto.lengte), r3(doos.netto.breedte), r3(doos.Hr)]).toEqual([239.6, 149.6, 59.8]);
  });

  it("ZN1: een andere hoogte van de bakken (hb = 50): Hi = 48, Hr = 47,8; de armen veranderen niet", () => {
    const o = doe(ZD, { soort: "zwenk", hb: 50 }, "");
    const m = zwenkMaten(o);
    expect([m.hb, m.bak.B.breedte, r3(m.hr), r3(m.bak.bekleed.hoogte)]).toEqual([50, 50, 47.8, 50.2]);
    expect([m.arm, m.e, m.inDoos]).toEqual([M.arm, M.e, M.inDoos]);
    expect(r3(m.dicht.hoogte)).toBe(112.4);
    expect(kb5Van(berekenTemplate(o))).toEqual([]);
  });

  it("ZN2: de vaste maten (V526–V528): draaipunt 20, rand 12, arm 15 breed, 3 lagen, spel 1; de stop ts + 2", () => {
    expect(ZWENK).toEqual({ hb: 40, splitpen: 4, c: 1, draai: 20, rand: 12, armBreed: 15, armLagen: 3, armSpel: 1, stop: 2, gatSpel: 0.5, spreiden: 6, kop: 1.5 });
    expect([r3(M.stop), M.hoogte, M.armplaat.dikte]).toEqual([4.4, 40, 6]);
  });

  it("ZN2 (V528): de kleinste doos: 177,5 lang; 177 past niet, 177,5 en 178 wel", () => {
    expect(zwenkKleinsteLengte(ZD)).toBe(177.5);
    expect(R.modulair!.zwenk!.kleinsteLengte).toBe(177.5);
    expect([177, 177.5, 178].map((Li) => zwenkMaten(ZD, Li).past)).toEqual([false, true, true]);
    expect([zwenkMaten(ZD, 178).bak.bekleed.lengte, zwenkMaten(ZD, 178).arm, zwenkMaten(ZD, 178).e].map(r3)).toEqual([90.4, 58.5, 23.5]);
    // boven de kleinste doos past elke lengte (op 0,5)
    for (let Li = 177.5; Li <= 400; Li += 0.5) expect(zwenkMaten(ZD, Li).past, String(Li)).toBe(true);
  });

  it("ZN3: een andere splitpen (5): het gat 5,5; de lengte blijft 15; een dikker bord (t = 3): 9,4 + 3,4 + 6 = 18,8 → 19", () => {
    const m = zwenkMaten(doe(ZD, { soort: "zwenk", splitpen: 5 }, ""));
    expect(m.splitpen).toEqual({ doorsnee: 5, gat: 5.5, lengte: 15, aantal: 16 });
    const dik = zwenkMaten({ ...ZD, instellingen: { ...ZD.instellingen, t: 3 } });
    expect([dik.splitpen.lengte, r3(dik.perKant), dik.armplaat.dikte]).toEqual([19, 10.9, 9]);
  });
});

describe("ZN1, ZN2: de plaats van elk deel in de ruimte, per stand", () => {
  const stand = (s: Parameters<typeof zwenkStand>[1], bak?: string) => standVan(R, zwenkStand(R, s, bak));

  it("dicht: de bakken liggen op de beklede rand van de doos (62,2), buiten gelijk met de doos, met 1,6 ertussen (karton 2)", () => {
    const doos = omhulling(R.blokken.filter((b) => !b.id.includes("~")));
    expect([doos.min, doos.max]).toEqual([[-122, 0, -77], [122, 62, 77]]);
    const links = omhulling(bakBlokken(R.blokken, ZWENK_LINKS));
    const rechts = omhulling(bakBlokken(R.blokken, ZWENK_RECHTS));
    expect([links.min, links.max]).toEqual([[-122, 62.2, -77], [-1, 102.2, 77]]);
    expect([rechts.min, rechts.max]).toEqual([[1, 62.2, -77], [122, 102.2, 77]]);
    // bekleed: elke bak p breder aan elke kant: de naad 2 − 2 × 0,2 = 1,6
    expect(r3(rechts.min[0] - links.max[0] - 2 * M.p)).toBe(1.6);
    expect(R.modulair!.zwenk!.naad).toBe(1.6);
    // ZN3 (V529): de buitenmaat telt de armen en de koppen mee: 154 + 2 × 7,9 (tests/h27-096-volledig-zwenk.test.ts)
    expect(R.buitenmaat).toEqual({ lengte: 244, breedte: 169.8, hoogte: 102.2 });
    expect(R.modulair!.zwenk!.dicht).toEqual({ lengte: 244.4, breedte: 170.2, hoogte: 102.4 });
  });

  it("ZN2: de armen: 8 armen van 3 lagen (85,5 × 15 × 2), buiten op de voorwand en de achterwand; de draaipunten op 12 en 40,5 en op 70,05 en 98,55", () => {
    const armen = R.blokken.filter((b) => b.groep === "arm");
    expect(armen).toHaveLength(24);
    for (const b of armen) expect(blokMaten(b).map(r3).sort((x, y) => y - x), b.id).toEqual([85.5, 15, 2]);
    // voor: het karton van de arm begint 2p buiten het karton van de wand (77) en is 3 lagen dik
    const voor = omhulling(armen.filter((b) => b.id.includes(".voor")));
    const achter = omhulling(armen.filter((b) => b.id.includes(".achter")));
    expect([voor.min[2], voor.max[2], achter.min[2], achter.max[2]].map(r3)).toEqual([77.4, 83.4, -83.4, -77.4]);
    const plan = R.modulair!.zwenk!;
    expect(plan.bakken.map((b) => [b.romp, b.kant, b.voor, b.scharnier, b.armen.map((a) => a.naam)])).toEqual([
      [ZWENK_LINKS, "links", "zwenkLinks~", ZWENK_LINKS, [...ARMEN]],
      [ZWENK_RECHTS, "rechts", "zwenkRechts~", ZWENK_RECHTS, [...ARMEN]],
    ]);
    const links = plan.bakken[0]!;
    const kop = -244.4 / 2;
    // de draaipunten gemeten vanaf de beklede kopwand van de doos (= het buiteneind van de beklede bak)
    expect(links.armen.map((a) => r3(a.inDoos[0] - kop))).toEqual([12, 40.5, 12, 40.5]);
    expect(links.armen.map((a) => Math.round((a.inBak[0] - kop) * 100) / 100)).toEqual([70.05, 98.55, 70.05, 98.55]);
    // 20 onder de rand van de doos (62,2) en 20 boven de onderkant van de bak
    expect(links.armen.map((a) => [r3(a.inDoos[1]), r3(a.inBak[1])])).toEqual(Array(4).fill([42.2, 82.2]));
    // rechts gespiegeld
    expect(plan.bakken[1]!.armen.map((a) => r3(a.inDoos[0]))).toEqual(links.armen.map((a) => r3(-a.inDoos[0])));
    // elke arm is hart op hart 70,5 lang
    for (const b of plan.bakken) for (const a of b.armen) expect(r3(Math.hypot(a.inBak[0] - a.inDoos[0], a.inBak[1] - a.inDoos[1]))).toBe(70.5);
  });

  it("ZN4: halverwege (90°): elke bak 58,05 opzij en 30,5 omhoog; open: 116,1 opzij en weer op de rand; de bak rust 5,3 op de doos", () => {
    const half = stand("half");
    const open = stand("open");
    for (const [romp, s] of [[ZWENK_LINKS, -1], [ZWENK_RECHTS, 1]] as const) {
      const d = omhulling(bakBlokken(R.blokken, romp));
      const h = omhulling(bakBlokken(half, romp));
      const o = omhulling(bakBlokken(open, romp));
      expect([Math.round((h.min[0] - d.min[0]) * s * 100) / 100, r3(h.min[1] - d.min[1])], romp).toEqual([58.05, 30.5]);
      expect([Math.round((o.min[0] - d.min[0]) * s * 10) / 10, r3(o.min[1] - d.min[1]), r3(o.min[2] - d.min[2])], romp).toEqual([116.1, 0, 0]);
      // de bak houdt haar maat (zij draait niet)
      for (const x of [h, o]) expect([0, 1, 2].map((i) => r3(x.max[i]! - x.min[i]!)), romp).toEqual([121, 40, 154]);
    }
    // open: het binneneind van de linker bak ligt nog 5,3 (bekleed) binnen de beklede kopwand van de doos
    const links = omhulling(bakBlokken(open, ZWENK_LINKS));
    expect(Math.round((links.max[0] + M.p - -244.4 / 2) * 10) / 10).toBe(5.3);
    expect(M.rust).toBeGreaterThanOrEqual(M.stop);
    expect(Math.round(R.modulair!.zwenk!.open.lengte * 10) / 10).toBe(476.6);
  });

  it("ZN4: bij elke stand ligt de bak recht (de matrix is een zuivere verschuiving) en volgt zij de baan van de regel; elke arm blijft aan zijn twee draaipunten", () => {
    const plan = R.modulair!.zwenk!;
    for (let i = 0; i <= 20; i++) {
      const f = i / 20;
      const st = standInFasen(R, 0, [f]);
      const matrices = standMatrices(R, st);
      const hoek = M.beginhoek + f * M.draai;
      const baan = zwenkPlaats(M, hoek);
      for (const bak of plan.bakken) {
        const s = bak.kant === "links" ? -1 : 1;
        const m = matrices.get(`${bak.voor}A`)!;
        // recht: geen draaiing
        expect([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]].map((x) => Math.round(x * 1e9) / 1e9 + 0), `${bak.romp} ${f}`).toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1]);
        expect([m[3] * s, m[7], m[11]].map(r3), `${bak.romp} ${f}`).toEqual([r3(baan.opzij), r3(baan.omhoog), 0]);
        // ZN4: de bak ligt nergens onder de rand van de doos
        expect(m[7]).toBeGreaterThanOrEqual(-1e-9);
        for (const arm of bak.armen) {
          const ma = matrices.get(arm.blokken[0]!)!;
          // het draaipunt in de doos blijft staan; het draaipunt in de bak gaat met de bak mee
          expect(matPunt(ma, arm.inDoos).map(r3), `${arm.scharnier} ${f}`).toEqual(arm.inDoos.map(r3));
          expect(matPunt(ma, arm.inBak).map(r3), `${arm.scharnier} ${f}`).toEqual(matPunt(m, arm.inBak).map(r3));
        }
      }
    }
    // dicht en open ligt de onderkant van de bak op de rand van de doos (0 omhoog)
    expect([zwenkPlaats(M, M.beginhoek).omhoog, zwenkPlaats(M, Math.PI - M.beginhoek).omhoog].map(r3)).toEqual([0, 0]);
    // ZN4: de afstand tussen de armen van een paar is het kleinst dicht en open: 16,2 (≥ 15 + 1)
    expect(Math.round(armAfstand(M, M.beginhoek) * 10) / 10).toBe(16.2);
    expect(armAfstand(M, M.beginhoek)).toBeGreaterThanOrEqual(ZWENK.armBreed + ZWENK.armSpel);
  });

  it("één bak apart: de linker bak open, de rechter blijft dicht", () => {
    const b = stand("open", ZWENK_LINKS);
    const dicht = perId(R.blokken);
    expect(r3(perId(b).get(`${ZWENK_LINKS}~A`)!.min[0] - dicht.get(`${ZWENK_LINKS}~A`)!.min[0])).toBe(r3(-M.opzij));
    for (const x of b.filter((y) => y.id.startsWith(`${ZWENK_RECHTS}~`))) expect(x.min, x.id).toEqual(dicht.get(x.id)!.min);
  });

  it("het plan: de cellen van de doos en van elke bak met hun pad, op hun plaats", () => {
    const cellen = R.modulair!.cellen;
    expect(cellen.map((c) => c.pad)).toEqual(["0.0.0", "zwenkLinks~0.0.0", "zwenkRechts~0.0.0"]);
    const [doos, links, rechts] = cellen as [(typeof cellen)[number], (typeof cellen)[number], (typeof cellen)[number]];
    expect(doos.max[1]).toBeLessThanOrEqual(62);
    expect([links.max[0] < 0, rechts.min[0] > 0, links.min[1] > 62, rechts.min[1] > 62]).toEqual([true, true, true, true]);
    expect(Object.keys(R.segmenten).sort()).toEqual(["bak", ZWENK_LINKS, ZWENK_RECHTS].sort());
  });
});

describe("ZN4, RP3: de beweging: de arm is een scharnier, de bak zijn kind met `recht`", () => {
  const per = new Map((R.scharnieren ?? []).map((s) => [s.id, s]));

  it("per bak één vrij scharnier (de eerste arm, om zijn draaipunt in de doos); de bak en de andere armen zijn recht", () => {
    expect(R.scharnieren!.map((s) => [s.id, s.ouder ?? "", !!s.recht, s.fase])).toEqual([
      ["zwenkLinks.arm.voor1", "", false, 1],
      ["zwenkRechts.arm.voor1", "", false, 1],
      ["zwenkLinks", "zwenkLinks.arm.voor1", true, 1],
      ["zwenkRechts", "zwenkRechts.arm.voor1", true, 1],
      ["zwenkLinks.arm.voor2", "zwenkLinks", true, 1],
      ["zwenkLinks.arm.achter1", "zwenkLinks", true, 1],
      ["zwenkLinks.arm.achter2", "zwenkLinks", true, 1],
      ["zwenkRechts.arm.voor2", "zwenkRechts", true, 1],
      ["zwenkRechts.arm.achter1", "zwenkRechts", true, 1],
      ["zwenkRechts.arm.achter2", "zwenkRechts", true, 1],
    ]);
    // de draai 110,9°; links om +z (tegen de klok in, van voren gezien), rechts om −z
    const links = per.get("zwenkLinks.arm.voor1")!;
    const rechts = per.get("zwenkRechts.arm.voor1")!;
    expect([Math.round(((links.hoek * 180) / Math.PI) * 10) / 10, links.as, rechts.as]).toEqual([110.9, [0, 0, 1], [0, 0, -1]]);
    expect([R.modulair!.zwenk!.beginhoek, R.modulair!.zwenk!.draai, R.modulair!.zwenk!.eindhoek].map((x) => Math.round(x * 10) / 10)).toEqual([34.6, 110.9, 145.4]);
  });

  it("RP3 (c): de hoek van een recht scharnier is altijd min de hoek van zijn ouder, wat zijn eigen stand ook zegt", () => {
    const hoeken = rechteHoeken(R.scharnieren!, { "zwenkLinks.arm.voor1": 0.7, "zwenkRechts.arm.voor1": 0.2, zwenkLinks: 99, "zwenkLinks.arm.achter2": -5 });
    expect(hoeken).toMatchObject({ "zwenkLinks.arm.voor1": 0.7, zwenkLinks: -0.7, "zwenkLinks.arm.voor2": 0.7, "zwenkLinks.arm.achter1": 0.7, "zwenkLinks.arm.achter2": 0.7, zwenkRechts: -0.2, "zwenkRechts.arm.achter1": 0.2 });
    // een stand die het rechte scharnier zelf zet, verandert niets
    const a = standMatrices(R, { open: 0, deksel: 0, lades: {}, scharnieren: { "zwenkLinks.arm.voor1": 0.5 } });
    const b = standMatrices(R, { open: 0, deksel: 0, lades: {}, scharnieren: { "zwenkLinks.arm.voor1": 0.5, zwenkLinks: 1, "zwenkLinks.arm.voor2": 0 } });
    for (const id of ["zwenkLinks~A", "zwenkLinks~ZA.voor2.1", "zwenkLinks~ZA.achter1.3"]) expect(b.get(id)).toEqual(a.get(id));
    // een kring van ouders loopt niet eindeloos
    const kring: Scharnier[] = [
      { id: "a", blokken: [], punt: [0, 0, 0], as: [0, 0, 1], hoek: 1, volgorde: 1, ouder: "b", recht: true },
      { id: "b", blokken: [], punt: [0, 0, 0], as: [0, 0, 1], hoek: 1, volgorde: 1, ouder: "a", recht: true },
    ];
    expect(() => rechteHoeken(kring, { a: 1, b: 1 })).not.toThrow();
  });

  it("KB1: elk blok staat in ten hoogste één scharnier; elke bak en elke arm heeft zijn eigen scharnier", () => {
    const telling = new Map<string, number>();
    for (const s of R.scharnieren!) for (const b of s.blokken) telling.set(b, (telling.get(b) ?? 0) + 1);
    expect([...telling.values()].every((n) => n === 1)).toBe(true);
    expect(per.get(ZWENK_LINKS)!.blokken).toEqual(["zwenkLinks~A", "zwenkLinks~B1", "zwenkLinks~C1", "zwenkLinks~B2", "zwenkLinks~C2"]);
    for (const b of R.blokken.filter((x) => x.groep === "arm")) expect(telling.get(b.id), b.id).toBe(1);
    // de doos staat stil
    for (const b of R.blokken.filter((x) => !x.id.includes("~"))) expect(telling.has(b.id), b.id).toBe(false);
  });

  /** Een zwenkdoos met een lade in de linker kopwand van de doos, een lade links in de linker bak en een klep op de rechter bak. */
  const metInhoud = (): Ontwerp => {
    let o = doe(ZD, { soort: "lade", kant: "links" }, "0.0.0");
    o = doe(o, { soort: "lade", kant: "links" }, `${ZWENK_LINKS}~0.0.0`);
    return doe(o, { soort: "dek", dek: { soort: "klep" } }, `${ZWENK_RECHTS}~0.0.0`);
  };

  it("RP3 (a): de schuif: eerst de bakken (0 – ½), daarna wat in de doos en in de bakken zit (½ – 1); de lade van een bak zit in het scharnier van haar bak", () => {
    const r = berekenTemplate(metInhoud());
    expect(aantalFasen(r)).toBe(2);
    expect(r.lades!.map((l) => [l.id, l.fase, l.inScharnier ?? ""])).toEqual([["0.0.0", 2, ""], ["zwenkLinks~0.0.0", 2, ZWENK_LINKS]]);
    const klep = r.scharnieren!.filter((s) => !s.id.includes(".arm.") && s.id !== ZWENK_LINKS && s.id !== ZWENK_RECHTS);
    expect(klep.length).toBeGreaterThan(0);
    for (const s of klep) expect([s.fase, s.ouder, !!s.recht], s.id).toEqual([2, ZWENK_RECHTS, false]);
    const half = standBij(r, 0.5);
    expect([half.scharnieren!["zwenkLinks.arm.voor1"], half.lades["0.0.0"], half.lades["zwenkLinks~0.0.0"]]).toEqual([1, 0, 0]);
    expect(standBij(r, 0.25).scharnieren!["zwenkLinks.arm.voor1"]).toBe(0.5);
    const eind = standBij(r, 1);
    expect([eind.lades["0.0.0"], eind.lades["zwenkLinks~0.0.0"], eind.scharnieren![klep[0]!.id]]).toEqual([0.6, 0.6, 1]);
    // KB5: de baan in elke fase is vrij; de invarianten zijn schoon
    expect(kb5Van(r)).toEqual([]);
    expect(invarianten(r)).toEqual([]);
  });

  it("RP3 (b, c): de kern en 3D geven dezelfde plaats: de bak blijft recht, de armen draaien, de lade van een bak schuift met haar bak mee", () => {
    const r = berekenTemplate(metInhoud());
    const model = new THREE.Group();
    const boom = maakBoom(model, new THREE.Group(), r.blokken, r);
    const punt = new Map<string, THREE.Object3D>();
    for (const b of r.blokken) {
      const deel = new THREE.Object3D();
      deel.position.set(b.min[0], b.min[1], b.min[2]);
      boom.plaats(b, deel);
      punt.set(b.id, deel);
    }
    const klep = r.scharnieren!.find((s) => s.fase === 2)!;
    const ids = ["A", "zwenkLinks~A", "zwenkLinks~C2", "zwenkRechts~B1", "zwenkLinks~ZA.voor1.1", "zwenkLinks~ZA.voor2.3", "zwenkRechts~ZA.achter2.2", ...r.lades!.flatMap((l) => l.blokken.slice(0, 1)), klep.blokken[0]!];
    for (const [open, lade, k] of [[0.3, 0, 0], [0.5, 0, 0], [1, 0.6, 1], [1, 1, 0.4]] as const) {
      const stand = { open: 0, deksel: 0, lades: Object.fromEntries(r.lades!.map((l) => [l.id, lade])), scharnieren: { "zwenkLinks.arm.voor1": open, "zwenkRechts.arm.voor1": open, [klep.id]: k } };
      zetScharnieren(boom, 0, null, stand.scharnieren);
      for (const x of boom.ladeGroepen.values()) zetLadeGroep(x, stand.lades[x.l.id]!);
      model.updateMatrixWorld(true);
      const matrices = standMatrices(r, stand);
      for (const id of ids) {
        const b = r.blokken.find((x) => x.id === id)!;
        const kern = matPunt(matrices.get(id)!, b.min as Vec3).map(r3);
        const drie = punt.get(id)!.getWorldPosition(new THREE.Vector3());
        expect([r3(drie.x), r3(drie.y), r3(drie.z)], `${id} bij ${open}/${lade}/${k}`).toEqual(kern);
      }
      // 3D: de groep van de bak staat recht (haar draaiing in de wereld is nul)
      const q = boom.scharnierGroepen.get(ZWENK_LINKS)!.groep.getWorldQuaternion(new THREE.Quaternion());
      expect([q.x, q.y, q.z].map(r3), `recht bij ${open}`).toEqual([0, 0, 0]);
    }
  });
});

describe("RP4, ZN4: KB5, de baan in de ruimte", () => {
  it("het voorbeeld Zwenkdoos botst nergens: dicht, elke bak apart, beide samen; ook zonder grens (0) zit geen deel in een ander", () => {
    expect(kb5Van(R, { grens: 0 })).toEqual([]);
    expect(kb5Van(R)).toEqual([]);
    // INV5 loopt voor een beweging met fasen door KB5; alle invarianten zijn schoon
    expect(invarianten(R)).toEqual([]);
  });

  it("raken is geen botsen: de bak ligt op de rand van de doos (0,2 papier ertussen), dicht en open", () => {
    const dicht = perId(R.blokken);
    expect(r3(dicht.get("zwenkLinks~A")!.min[1] - dicht.get("B1")!.max[1])).toBe(0.2);
    const open = perId(standVan(R, zwenkStand(R, "open")));
    expect(r3(open.get("zwenkLinks~A")!.min[1] - dicht.get("C1")!.max[1])).toBe(0.2);
    // open ligt de bodem van de bak nog boven de kopwand van de doos (de eindstop)
    expect(open.get("zwenkLinks~A")!.max[0]).toBeGreaterThan(dicht.get("C1")!.max[0]);
  });

  it("rood (RP4): een zwenkbak met een arm van 60 in plaats van 70,5: de bak zakt in de doos", () => {
    // de botsing rechtstreeks in de berekende blokken en beweging, buiten de armlengte om: met een arm van 60 en dezelfde
    // draaipunten in de lengte haalt de arm de hoogte van 40 niet: √(60² − 58,05²) = 15,2: de bak ligt 24,8 lager
    const zak = M.hoogte - Math.sqrt(60 ** 2 - M.half ** 2);
    expect(Math.round(zak * 10) / 10).toBe(24.8);
    const neer = schuifMat([0, -zak, 0]);
    const blokken = R.blokken.map((b) => (b.id.startsWith(`${ZWENK_LINKS}~`) && b.groep !== "arm" ? transformeer(b, neer) : b));
    const scharnieren = R.scharnieren!.map((s) => (s.id === ZWENK_LINKS || (s.ouder === ZWENK_LINKS && s.recht) ? { ...s, punt: [s.punt[0], s.punt[1] - zak, s.punt[2]] as Vec3 } : s));
    const fout = kb5({ ...R, blokken, scharnieren });
    expect(fout.length).toBeGreaterThan(0);
    const dicht = fout.filter((f) => f.deel === "dicht");
    // de wanden van de bak zitten 2 diep in de wanden van de doos; onderweg raakt haar bodem de kopwand
    expect(dicht.map((f) => [f.a, f.b, f.diep])).toEqual([["B1", "zwenkLinks~B1", 2], ["C1", "zwenkLinks~C1", 2], ["B2", "zwenkLinks~B2", 2]]);
    expect(fout.some((f) => f.deel === "scharnier zwenkLinks.arm.voor1" && f.a === "C1" && f.b === "zwenkLinks~A")).toBe(true);
    expect(Math.max(...fout.map((f) => f.diep))).toBeGreaterThan(KB5_GRENS);
    // de rechter bak, met haar arm van 70,5, botst niet
    expect(fout.some((f) => f.a.startsWith(`${ZWENK_RECHTS}~`) && f.b.startsWith(`${ZWENK_RECHTS}~`))).toBe(false);
  });

  it("rood (ZN2): twee armen van een paar die te dicht bij elkaar liggen (e = 20 in plaats van 28,5) raken elkaar", () => {
    // 20 × sin 34,6° = 11,3 < 15: de tweede arm ligt over de eerste
    const d = 28.5 - 20;
    const naar = schuifMat([-d, 0, 0]);
    const blokken = R.blokken.map((b) => (b.id.startsWith("zwenkLinks~ZA.voor2.") ? transformeer(b, naar) : b));
    const scharnieren = R.scharnieren!.map((s) => (s.id === "zwenkLinks.arm.voor2" ? { ...s, punt: [s.punt[0] - d, s.punt[1], s.punt[2]] as Vec3 } : s));
    const fout = kb5({ ...R, blokken, scharnieren });
    expect(fout.some((f) => f.a.startsWith("zwenkLinks~ZA.voor1.") && f.b.startsWith("zwenkLinks~ZA.voor2."))).toBe(true);
    expect(fout.every((f) => f.a.includes("ZA.voor") && f.b.includes("ZA.voor"))).toBe(true);
  });

  it("rood: een blok in de doos dat boven de rand uitsteekt, botst met de bak in de dichte stand", () => {
    const blok: Blok3D = { id: "hoog", code: "X", groep: "bak", materiaal: "karton", min: [-100, 50, -10], max: [-90, 70, 10] };
    const fout = kb5({ ...R, blokken: [...R.blokken, blok] });
    expect(fout.map((f) => [f.a, f.b, f.deel])).toEqual([["hoog", "zwenkLinks~A", "dicht"]]);
  });

  it("rood: een blok in de baan van de bak (naast de doos, onder de open bak is vrij; erboven niet) botst onderweg", () => {
    // onder de open bak, naast de kopwand: vrij
    const onder: Blok3D = { id: "onder", code: "X", groep: "bak", materiaal: "karton", min: [-200, 0, -10], max: [-130, 60, 10] };
    expect(kb5({ ...R, blokken: [...R.blokken, onder] })).toEqual([]);
    const hoog: Blok3D = { ...onder, id: "inBaan", max: [-130, 80, 10] };
    const fout = kb5({ ...R, blokken: [...R.blokken, hoog] });
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => [f.a, f.b].includes("inBaan") && f.deel !== "dicht" && f.bij > 0)).toBe(true);
    expect(fout.every((f) => f.a.startsWith(`${ZWENK_LINKS}~`) || f.b.startsWith(`${ZWENK_LINKS}~`))).toBe(true);
  });
});

describe("ZN1, ZN2: de weigeringen, elk met een code, een reden en een remedie (nl en en)", () => {
  const heeft = (code: string) => {
    for (const t of teksten) {
      expect(t[`weiger.${code}.reden`], code).toBeTruthy();
      expect(t[`weiger.${code}.remedie`], code).toBeTruthy();
    }
  };

  it("`zwenkArmWand`: een lade, een deurtje of een vrij gat in de voorwand of de achterwand van de doos of van een bak; links en rechts mag", () => {
    for (const romp of ["", "zwenkLinks~", "zwenkRechts~"]) {
      for (const kant of ["voor", "achter"] as const) {
        const w = nee(ZD, { soort: "lade", kant }, `${romp}0.0.0`);
        expect([w.reden, w.remedie, w.waarden], `${romp}${kant}`).toEqual(["weiger.zwenkArmWand.reden", "weiger.zwenkArmWand.remedie", { kant }]);
        expect(nee(ZD, { soort: "deur", kant }, `${romp}0.0.0`).reden, `${romp}${kant}`).toBe("weiger.zwenkArmWand.reden");
      }
      for (const kant of ["links", "rechts"] as const) {
        const o = doe(ZD, { soort: "lade", kant }, `${romp}0.0.0`);
        expect(zwenkFouten(o), `${romp}${kant}`).toEqual([]);
      }
    }
    heeft("zwenkArmWand");
    expect([nl["weiger.zwenkArmWand.reden"], nl["weiger.zwenkArmWand.remedie"]]).toEqual(["Op deze wand draaien de armen.", "Kies de linker- of de rechterwand."]);
  });

  it("`zwenkArmWand`: een vrij gat in de voorwand van de doos of van een bak", () => {
    const gat = { soort: "gat", gat: { kant: "voor", vorm: "rond", x: 60, y: 20, doorsnee: 10 } } as unknown as Gereedschap;
    for (const pad of ["0.0.0", "zwenkLinks~0.0.0"]) {
      const w = pasToe(ZD, gat, pad);
      expect(isW(w), pad).toBe(true);
    }
    // een fout uit een bestand met een gat in de voorwand: de code van de zwenkniveaus
    const fout: Ontwerp = { ...ZD, modulair: { ...ZD.modulair!, ruimte: { ...ZD.modulair!.ruimte, inhoud: { "0.0": [{ gaten: [{ kant: "voor", vorm: "rond", x: 60, y: 20, doorsnee: 10 }] }] } } } } as unknown as Ontwerp;
    expect(zwenkFouten(fout).map((f) => [f.code, f.pad, f.waarden.kant])).toEqual([["zwenkArmWand", "0.0.0", "voor"]]);
  });

  it("uit een bestand: een lade in de voorwand wordt niet geweigerd bij het lezen, maar gemeld (`zwenk-zwenkArmWand`); zij houdt een andere wijziging niet tegen (MR22)", () => {
    const goed = doe(ZD, { soort: "lade", kant: "links" }, "zwenkRechts~0.0.0");
    const fout: Ontwerp = JSON.parse(JSON.stringify(goed).replace('"kant":"links"', '"kant":"voor"'));
    expect(zwenkFouten(fout).map((f) => [f.code, f.pad, f.waarden.kant])).toEqual([["zwenkArmWand", "zwenkRechts~0.0.0", "voor"]]);
    expect(berekenTemplate(fout).meldingen.map((m) => m.code)).toContain("zwenk-zwenkArmWand");
    expect(isW(pasToe(fout, { soort: "zwenk", hb: 45 }, ""))).toBe(false);
    for (const t of teksten) expect(t["melding.zwenk-zwenkArmWand"]).toBeTruthy();
  });

  it("`zwenkHoogte`: de bak ten minste 20 + 12 = 32 hoog; de doos buiten ten minste 32 (Hi + t + p)", () => {
    const w = nee(ZD, { soort: "zwenk", hb: 31.5 }, "");
    expect([w.reden, w.remedie, w.waarden]).toEqual(["weiger.zwenkHoogte.reden", "weiger.zwenkHoogte.remedie", { deel: "bak", hoogte: 31.5, min: 32 }]);
    expect(isW(pasToe(ZD, { soort: "zwenk", hb: 32 }, ""))).toBe(false);
    // de doos: Hi = 29,5 → 31,7 < 32; Hi = 30 → 32,2. Een maat gaat door met een melding (MR22); de bakken worden niet gebouwd
    const laag: Ontwerp = { ...ZD, parameters: { ...ZD.parameters, Hi: { waarde: 29.5, bron: "gebruiker", status: "vastgezet" } } };
    expect(zwenkFouten(laag).map((f) => [f.code, f.waarden])).toEqual([["zwenkHoogte", { deel: "doos", hoogte: 31.7, min: 32 }]]);
    expect(zwenkFouten({ ...ZD, parameters: { ...ZD.parameters, Hi: { waarde: 30, bron: "gebruiker", status: "vastgezet" } } })).toEqual([]);
    const r = berekenTemplate(laag);
    expect(r.meldingen.map((m) => m.code)).toEqual(["zwenk-zwenkHoogteDoos"]);
    expect(r.modulair!.zwenk!.bakken).toEqual([]);
    expect(r.blokken.some((b) => b.id.includes("~"))).toBe(false);
    expect(invarianten(r)).toEqual([]);
    // wat er al fout in zat, houdt een andere wijziging niet tegen; een nieuwe fout (de bak) wel
    expect(isW(pasToe(laag, { soort: "zwenk", splitpen: 5 }, ""))).toBe(false);
    expect(nee(laag, { soort: "zwenk", hb: 20 }, "").waarden).toMatchObject({ deel: "bak" });
    heeft("zwenkHoogte");
    expect([nl["weiger.zwenkHoogte.reden"], nl["weiger.zwenkHoogte.remedie"]]).toEqual(["De draaipunten passen niet in de wand: die moet ten minste {min} mm hoog zijn.", "Maak de bak of de doos hoger."]);
    for (const t of teksten) for (const deel of ["Bak", "Doos"]) expect(t[`melding.zwenk-zwenkHoogte${deel}`]).toBeTruthy();
  });

  it("`zwenkLengte` (V528): een doos van 177 lang: gemeld, de bakken en de armen niet gebouwd; 177,5 wordt gebouwd", () => {
    const kort = metLengte(ZD, 177);
    expect(zwenkFouten(kort)).toEqual([{ code: "zwenkLengte", pad: "", waarden: { lengte: 177, min: 177.5 } }]);
    const r = berekenTemplate(kort);
    expect(r.meldingen).toEqual([{ code: "zwenk-zwenkLengte", waarden: { lengte: 177, min: 177.5 } }]);
    expect(r.modulair!.zwenk!.bakken).toEqual([]);
    expect(r.karton.map((k) => k.code)).toEqual(["A", "B", "C"]);
    expect(heeftFasen(r)).toBe(false);
    expect(invarianten(r)).toEqual([]);
    expect(() => handleidingStappen(kort, r)).not.toThrow();
    const past = berekenTemplate(metLengte(ZD, 177.5));
    expect(past.meldingen).toEqual([]);
    expect(past.modulair!.zwenk!.bakken).toHaveLength(2);
    expect(kb5Van(past)).toEqual([]);
    expect(invarianten(past)).toEqual([]);
    // het gereedschap weigert een NIEUWE fout: een kader dat er al was, houdt niets tegen
    expect(isW(pasToe(kort, { soort: "zwenk", hb: 45 }, ""))).toBe(false);
    heeft("zwenkLengte");
    expect([nl["weiger.zwenkLengte.reden"], nl["weiger.zwenkLengte.remedie"]]).toEqual(["De armen passen niet op de bak.", "Maak de doos langer."]);
    for (const t of teksten) expect(t["melding.zwenk-zwenkLengte"]).toBeTruthy();
  });

  it("RP6: wisselen naar de zwenkniveaus met een korte doos gaat door, met de melding van het kader (MR22)", () => {
    const klein = metLengte(voorbeeld("leeg"), 120);
    const o = doe(klein, { soort: "basis", basis: "zwenk" }, "");
    expect(o.modulair!.basis).toBe("zwenk");
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toEqual(["zwenk-zwenkLengte"]);
  });

  it("`zwenkBasis`: de bakken en de splitpen horen bij de basis zwenk; het deksel en de klepstop van de basis niet", () => {
    const w = nee(voorbeeld("leeg"), { soort: "zwenk", hb: 45 }, "");
    expect([w.reden, w.remedie]).toEqual(["weiger.zwenkBasis.reden", "weiger.zwenkBasis.remedie"]);
    expect(nee(voorbeeldRomp("ladetoren"), { soort: "zwenk", hb: 45 }, "").reden).toBe("weiger.zwenkBasis.reden");
    heeft("zwenkBasis");
    expect(isW(pasToe(ZD, { soort: "deksel", aan: true }, ""))).toBe(true);
    expect(isW(pasToe(ZD, { soort: "klepstop", klepstop: {} }, ""))).toBe(true);
    expect(nee(ZD, { soort: "ladetoren", dm: 70 }, "").reden).toBe("weiger.ladetorenBasis.reden");
    // een bak die niet bestaat
    expect(nee(ZD, { soort: "lade", kant: "links" }, "rompRechts~0.0.0").reden).toBe("weiger.rompOnbekend.reden");
  });

  it("ZN1 (27.16): een klep of een dekseltje op een zwenkbak mag", () => {
    for (const dek of ["klep", "los"] as const) {
      const o = doe(ZD, { soort: "dek", dek: { soort: dek } }, `${ZWENK_LINKS}~0.0.0`);
      const r = berekenTemplate(o);
      expect(r.meldingen, dek).toEqual([]);
      expect(kb5Van(r), dek).toEqual([]);
    }
  });

  it("RP1, RP6: een romp zonder plaats (een naam van een andere basis, uit een bestand) wordt gemeld", () => {
    const o: Ontwerp = { ...ZD, modulair: { ...ZD.modulair!, rompen: { laag2: { ruimte: doe(ZD, { soort: "lade", kant: "links" }, "0.0.0").modulair!.ruimte } } } };
    expect(berekenTemplate(o).meldingen).toEqual([{ code: "romp-zonder-plaats", waarden: { romp: "laag2" } }]);
  });
});

describe("RP5, ZN2, ZN3: de stuklijst, de vlakken en de onderdelen", () => {
  it("de doos, de twee gelijke bakken als één set (× 2, de codes met Z) en de armen: 24 platen van 85,5 × 15", () => {
    expect(rompSoorten(ZD).map((s) => [s.rompen, s.eigen])).toEqual([[["bak"], false], [[ZWENK_LINKS, ZWENK_RECHTS], false]]);
    expect(R.karton.map((k) => [k.code, k.lengte, k.breedte, k.aantal])).toEqual([
      ["A", 240, 150, 1], ["B", 244, 62, 2], ["C", 150, 62, 2],
      ["AZ", 117, 150, 2], ["BZ", 121, 40, 4], ["CZ", 150, 40, 4],
      ["ZA", 85.5, 15, 24],
    ]);
    // elk blok heeft een regel en elke regel het goede aantal blokken (INV3)
    expect(invarianten(R, ["INV1", "INV2", "INV3", "INV4", "INV6"])).toEqual([]);
    expect(karton(R.blokken).filter((b) => b.code === "ZA")).toHaveLength(24);
    // één bak, in haar eigen assen (voor de handleiding: één keer bouwen, × 2)
    const bak = berekenRompVan(ZD, ZWENK_LINKS);
    expect(bak.karton.map((k) => [k.code, k.lengte, k.breedte, k.aantal])).toEqual([["A", 117, 150, 1], ["B", 121, 40, 2], ["C", 150, 40, 2]]);
    expect(berekenRompVan(ZD, ZWENK_RECHTS).karton).toEqual(bak.karton);
    expect(bak.buitenmaat).toEqual({ lengte: 121, breedte: 154, hoogte: 40 });
    expect(berekenRompVan(ZD, "bak").buitenmaat).toEqual({ lengte: 244, breedte: 154, hoogte: 62 });
  });

  it("ZN3: de splitpennen onder Hulpmiddelen: \"Splitpen 4 × 15, 16 stuks\"", () => {
    expect(R.hulpmiddelen).toEqual([{ code: "splitpen", lengte: 15, breedte: 4, aantal: 16 }]);
    const tk = (t: Record<string, string>) => ({ t: (k: string) => t[k] ?? k, g: (n: number) => String(n).replace(".", ",") });
    expect(hulpmiddelRegel(R.hulpmiddelen![0]!, tk(nl as Record<string, string>))).toBe("Splitpen 4 × 15, 16 stuks");
    expect(hulpmiddelRegel(R.hulpmiddelen![0]!, tk(en as Record<string, string>))).toBe("Split pin 4 × 15, 16 pieces");
    expect(R.modulair!.zwenk!.splitpen).toEqual({ doorsnee: 4, gat: 4.5, lengte: 15, aantal: 16 });
  });

  it("een rechter bak met een andere inhoud: drie soorten; de linker houdt Z, de rechter krijgt ZR; elke code is uniek", () => {
    const o = doe(ZD, { soort: "lade", kant: "rechts" }, `${ZWENK_RECHTS}~0.0.0`);
    expect(rompSoorten(o).map((s) => s.rompen)).toEqual([["bak"], [ZWENK_LINKS], [ZWENK_RECHTS]]);
    const r = berekenTemplate(o);
    const codes = r.karton.map((k) => k.code);
    expect(codes).toEqual(expect.arrayContaining(["A", "AZ", "BZ", "CZ", "AZR", "BZR", "CZR", "ZA"]));
    expect(new Set(codes).size).toBe(codes.length);
    expect([r.karton.find((k) => k.code === "AZ")!.aantal, r.karton.find((k) => k.code === "AZR")!.aantal]).toEqual([1, 1]);
    expect([r.blokken.find((b) => b.id === "zwenkLinks~A")!.code, r.blokken.find((b) => b.id === "zwenkRechts~A")!.code]).toEqual(["AZ", "AZR"]);
    expect(invarianten(r)).toEqual([]);
    // dezelfde inhoud in beide bakken: weer één set
    const beide = doe(doe(ZD, { soort: "lade", kant: "links" }, `${ZWENK_LINKS}~0.0.0`), { soort: "lade", kant: "links" }, `${ZWENK_RECHTS}~0.0.0`);
    expect(rompSoorten(beide).map((s) => s.rompen)).toEqual([["bak"], [ZWENK_LINKS, ZWENK_RECHTS]]);
    expect(berekenTemplate(beide).karton.some((k) => k.code.endsWith("ZR"))).toBe(false);
  });

  it("de vlakken: de doos, en per bak de vlakken van een bak (met de naam van de bak ervoor)", () => {
    expect(R.bekleding.map((v) => [v.id, v.type])).toEqual([
      ["bak.buiten", "bak-buiten"], ["bak.binnen", "binnen-kruis"],
      ["zwenkLinks~bak.buiten", "bak-buiten"], ["zwenkLinks~bak.binnen", "binnen-kruis"],
      ["zwenkRechts~bak.buiten", "bak-buiten"], ["zwenkRechts~bak.binnen", "binnen-kruis"],
      // ZN2, V602 (stap E): de bekleding van de armen
      ["arm.buiten", "vrij-plaat"],
    ]);
  });

  it("de onderdelen (het kleinste voor stap C): de doos, de zwenkbak × 2 en de armen × 8; de handleiding, de uitslagen en het papier rekenen", () => {
    const { onderdelen, samenvoegingen, fouten } = onderdelenVan(R);
    expect(fouten).toEqual([]);
    expect(onderdelen.map((o) => [o.id, o.soort, o.exemplaren.length])).toEqual([["bak", "bak", 1], ["zwenkbak", "bak", 2], ["arm", "plaat", 8]]);
    expect(samenvoegingen.map((s) => [s.id, s.verbinding])).toEqual([["armenOpDoos", "splitpen"], ["bakkenOpArmen", "splitpen"]]); // V603 (stap E)
    expect(handleidingStappen(ZD, R).length).toBeGreaterThan(5);
    const vlakken = handleidingVlakken(ZD, R);
    expect(vlakken.map((v) => v.id)).toEqual(R.bekleding.map((v) => v.id));
    expect(uitslagenPerVlak(ZD, vlakken, handleidingBlokken(R)).length).toBeGreaterThan(0);
    expect(berekenPapier(ZD, R).length).toBeGreaterThan(0);
    for (const t of teksten) {
      for (const k of ["onderdeel.zwenkDoos", "onderdeel.zwenkBak", "onderdeel.zwenkArm", "lid.zwenkDoos", "lid.zwenkBak", "lid.zwenkArm", "samen.bakkenOpArmen.kop", "samen.bakkenOpArmen.uitleg", "box.cel.basis.zwenk", "hulpmiddel.splitpen", "hulpmiddel.stuks", "deel.ZA", "deel.AZ", "deel.BZ", "deel.CZ"]) expect(t[k], k).toBeTruthy();
    }
    expect(R.meldingen).toEqual([]);
  });

  it("in het Engels rekent het voorbeeld hetzelfde", () => {
    const r = berekenTemplate(voorbeeldRomp("zwenk", "en"));
    expect(r.karton).toEqual(R.karton);
    expect(r.blokken.map((b) => b.id)).toEqual(R.blokken.map((b) => b.id));
  });
});
