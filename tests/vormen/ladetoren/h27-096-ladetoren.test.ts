// H27, 27.31 LO1–LO3 met RP1, RP3, RP4 en RP5 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; stap C): de
// basis ladetoren in de kern. De getallen van de voorbeelden van de regels staan in tests/h27-096.test.ts; hier de
// opbouw: de tabel en het bestand, de plaats van elk deel per stand, de beweging (fasen, `inScharnier`), KB5 (de baan in
// de ruimte, met rode tests), de weigeringen, de stuklijst en wat er niet stuk mag gaan (handleiding, invarianten, 3D).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { maakBoom, zetLadeGroep, zetScharnieren } from "../../../src/boxbuilder/drie-d/boom";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { KB5_GRENS, KB5_STAP, kb5, kb5Van, overlapDiepte } from "../../../src/boxbuilder/kern/botsing-baan";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { uitslagenPerVlak } from "../../../src/boxbuilder/kern/bekleding/uitslagen";
import { handleidingBlokken, handleidingStappen, handleidingVlakken } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { BASIS } from "../../../src/boxbuilder/kern/modulair/basis";
import { basisKeuzes } from "../../../src/boxbuilder/kern/modulair/bediening";
import { LADETOREN, LADETOREN_INVOER } from "../../../src/boxbuilder/kern/modulair/boom";
import { berekenRompVan } from "../../../src/boxbuilder/kern/modulair/bouw";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { ladetorenFouten, ladetorenMaten, ladetorenStand, ladeUitsteek, MIDDEN_LADE, ROMP_MAX, ROMP_OPEN, ROMP_SCHARNIER } from "../../../src/boxbuilder/vormen/ladetoren/regels";
import { dichteWandenVan, ROMP_RECHTS, rompNamen, rompSoorten } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../../../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { onderdelenVan } from "../../../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { matPunt, omhulling, type Blok3D, type Vec3 } from "../../../src/boxbuilder/kern/ruimte";
import { aantalFasen, heeftFasen, standBij, standInFasen, standMatrices, standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import { DEUR_OPEN } from "../../../src/boxbuilder/kern/templates/d2-diagonale-deuren";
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
const LT = voorbeeldRomp("ladetoren");
const R = berekenTemplate(LT);
const karton = (blokken: Blok3D[]) => blokken.filter((b) => b.materiaal === "karton");
const doos = (blokken: Blok3D[]) => {
  const h = omhulling(karton(blokken));
  return { min: h.min.map(r3), max: h.max.map(r3) };
};
const perId = (blokken: Blok3D[]) => new Map(blokken.map((b) => [b.id, b]));
/** Een lege ladetoren: de basis gewisseld vanaf de Lege basisdoos (RP6). */
const LEEG = doe(voorbeeld("leeg"), { soort: "basis", basis: "ladetoren" }, "");

describe("LO1: de basis ladetoren in de tabel, het type en het bestand (RP1, RP2)", () => {
  it("de tabel: twee rompen, geen deksel, geen kast, drie dichte wanden; de rompen heten bak (links) en rompRechts", () => {
    const regel = BASIS.ladetoren;
    expect([regel.rompen, regel.deksel, regel.kast, regel.invoer, regel.segment]).toEqual(["twee", "geen", false, "doos", "bak"]);
    expect(regel.dichteWanden).toEqual(["achter", "links", "rechts"]);
    expect(rompNamen(LT)).toEqual(["bak", ROMP_RECHTS]);
    expect(dichteWandenVan(LT, "bak")).toEqual(["achter", "links", "rechts"]);
    expect(dichteWandenVan(LT, ROMP_RECHTS)).toEqual(["achter", "links", "rechts"]);
  });

  it("MU40, V574 (stap D): de keuze van de basis in de bediening heeft ook de ladetoren, na de toren", () => {
    expect(basisKeuzes(voorbeeld("leeg")).map((k) => k.waarde)).toEqual(["bak", "scharnier", "magneet", "toren", "ladetoren", "zwenk"]);
    expect(basisKeuzes(LT).filter((k) => k.aan).map((k) => k.waarde)).toEqual(["ladetoren"]);
  });

  it("het bestand: schrijven en lezen geeft hetzelfde ontwerp, met `rompRechts` en het veld `ladetoren`", () => {
    const o = doe(doe(LT, { soort: "ladetoren", dm: 70 }, ""), { soort: "ladetoren", lade: { hoogte: 40 } }, "");
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok).toBe(true);
    if (!terug.ok) return;
    expect(terug.ontwerp.modulair).toEqual(o.modulair);
    expect(terug.ontwerp.modulair!.ladetoren).toEqual({ dm: 70, lade: { hoogte: 40 } });
    expect(Object.keys(terug.ontwerp.modulair!.rompen!)).toEqual([ROMP_RECHTS]);
    // een romp met een andere naam dan de tabel kent, wordt niet gelezen
    expect(leesOntwerp(schrijfOntwerp(o).replace(`"${ROMP_RECHTS}"`, '"rompLinks"')).ok).toBe(false);
  });

  it("RP6: de basis wisselen naar de ladetoren: de inhoud wordt de linker romp, Li, Wi en Hi worden 100 × 80 × 132, met de melding `basisMaat`", () => {
    expect(LADETOREN_INVOER).toEqual({ Li: 100, Wi: 80, Hi: 132 });
    expect([LEEG.parameters.Li!.waarde, LEEG.parameters.Wi!.waarde, LEEG.parameters.Hi!.waarde]).toEqual([100, 80, 132]);
    expect(LEEG.modulair!.basis).toBe("ladetoren");
    expect(LEEG.modulair!.deksel).toBeUndefined();
    expect(rompNamen(LEEG)).toEqual(["bak", ROMP_RECHTS]);
    // een lege ladetoren rekent: twee lege rompen (een bak met vier wanden: zonder lade is er geen opening) en het
    // middendeel. De naad zonder lades: 0 (V623); de breedte 2 × 84,4 − 0,4 = 168,4 → 168,5; gebouwd is de naad 0,1
    const r = berekenTemplate(LEEG);
    expect(r.karton.map((k) => [k.code, k.lengte, k.breedte, k.aantal])).toEqual([["A", 100, 80, 2], ["B", 104, 134, 4], ["C", 80, 134, 4], ["NA", 164.5, 130, 1], ["NB", 168.5, 60, 2], ["NC", 130, 60, 2]]);
    expect([r.modulair!.ladetoren!.naadFormule, r.modulair!.ladetoren!.naad]).toEqual([0, 0.1]);
    expect(kb5Van(r)).toEqual([]);
    expect(invarianten(r)).toEqual([]);
    // terug naar de bak: het veld `ladetoren` gaat niet mee; met inhoud in de rechter romp weigert de app (`basisRompen`)
    const terug = doe(doe(LEEG, { soort: "ladetoren", dm: 80 }, ""), { soort: "basis", basis: "bak" }, "");
    expect(terug.modulair!.ladetoren).toBeUndefined();
    expect(terug.modulair!.rompen).toBeUndefined();
    expect(nee(LT, { soort: "basis", basis: "bak" }, "").reden).toBe("weiger.basisRompen.reden.ladetoren");
    expect(nee(LT, { soort: "basis", basis: "toren" }, "").reden).toBe("weiger.basisRompen.reden.ladetoren");
  });

  it("G22: een oud ontwerp heeft geen fasen en geen veld van de ladetoren; `standBij` loopt door de oude code", () => {
    for (const naam of ["leeg", "sieradendoos", "schrijfdoos"] as const) {
      const r = berekenTemplate(voorbeeld(naam));
      expect(heeftFasen(r), naam).toBe(false);
      expect(kb5Van(r), naam).toBeNull();
      expect(r.modulair?.ladetoren, naam).toBeUndefined();
      expect((r.lades ?? []).some((l) => l.inScharnier !== undefined || l.fase !== undefined), naam).toBe(false);
    }
    const d2 = berekenTemplate(nieuwOntwerpVan("d2", "nl"));
    expect(heeftFasen(d2)).toBe(false);
    expect(DEUR_OPEN).toBe(110);
  });
});

describe("LO1: de plaats van elk deel in de ruimte, per stand", () => {
  it("dicht: het middendeel achter, de rompen ervoor met c = 1, de fronten naar de naad; x = de breedte, z = de diepte", () => {
    const b = perId(R.blokken);
    // het middendeel: karton 168,5 breed, 60 diep, 134 hoog; de achterwand tussen bodem, dak en zijwanden
    expect(doos(R.blokken.filter((x) => x.groep === "midden"))).toEqual({ min: [-84.25, 0, -82.6], max: [84.25, 134, -22.6] });
    expect([b.get("NA")!.min, b.get("NA")!.max]).toEqual([[-82.25, 2, -82.6], [82.25, 132, -80.6]]);
    // de linker romp: karton 84 (de diepte van de romp) × 104 (de breedte van het front), 1,2 vóór het middendeel
    // (c = 1 en p = 0,2 van de romp); haar buitenwand in het vlak van de zijwand van het middendeel
    const links = R.blokken.filter((x) => !x.id.startsWith("rompRechts~") && x.groep !== "midden");
    const rechts = R.blokken.filter((x) => x.id.startsWith("rompRechts~"));
    expect(doos(links)).toEqual({ min: [-84.25, 0, -21.4], max: [-0.25, 134, 82.6] });
    expect(doos(rechts)).toEqual({ min: [0.25, 0, -21.4], max: [84.25, 134, 82.6] });
    // de naad: 2 × 0,25 (karton) − 2p = 0,1 bekleed
    expect(r3(doos(rechts).min[0]! - doos(links).max[0]! - 2 * 0.2)).toBe(R.modulair!.ladetoren!.naad);
    // de wand met het scharnier (achter, B1) is de buitenwand; de fronten van de lades liggen aan de naad
    expect([b.get("B1")!.min[0], b.get("B1")!.max[0]]).toEqual([-84.25, -82.25]);
    expect([b.get("rompRechts~B1")!.min[0], b.get("rompRechts~B1")!.max[0]]).toEqual([82.25, 84.25]);
    // V623: het front van een lade met een lusje ligt 1 achter de voorrand van zijn romp (0,25 + 1)
    expect(b.get("LV1a")!.max[0]).toBe(-1.25);
    expect(b.get("rompRechts~LV1a")!.min[0]).toBe(1.25);
    // de rechter romp is de linker, een halve slag om de verticale as gedraaid (geen spiegelbeeld): elk blok ligt op
    // (−x, y, −z + 2 × het midden van de romp)
    const zm = (doos(links).min[2]! + doos(links).max[2]!) / 2;
    for (const l of links) {
      const r = b.get(`rompRechts~${l.id}`)!;
      expect([r3(r.min[0]), r3(r.max[0]), r.min[1], r3(r.min[2]), r3(r.max[2])], l.id).toEqual([r3(-l.max[0]), r3(-l.min[0]), l.min[1], r3(2 * zm - l.max[2]), r3(2 * zm - l.min[2])]);
    }
    // geen blok houdt een gedraaide vorm: in de dichte stand ligt alles recht
    expect(R.blokken.some((x) => x.vorm)).toBe(false);
    expect(R.buitenmaat).toEqual({ lengte: 168.5, breedte: 165.2, hoogte: 134 });
  });

  it("open: de rompen 90° om de voorrand van het middendeel, links en rechts ernaast, de lades naar voren", () => {
    const open = standVan(R, ladetorenStand(R, "open"));
    const b = perId(open);
    const links = open.filter((x) => !x.id.startsWith("rompRechts~") && x.groep !== "midden");
    // karton: 104 breed naast het middendeel, 84 diep; bekleed 379,7 breed (2 × 189,65 + 2p)
    expect(doos(links)).toEqual({ min: [-189.65, 0, -22.4], max: [-85.65, 134, 61.6] });
    expect(doos(open)).toEqual({ min: [-189.65, 0, -82.6], max: [189.65, 134, 61.6] });
    expect(r3(doos(open).max[0]! - doos(open).min[0]! + 2 * 0.2)).toBe(R.modulair!.ladetoren!.open.breed);
    // het front van een lade wijst naar voren (+z), 1 achter de voorrand (V623); de wand met het scharnier ligt achter
    const front = omhulling([b.get("LV1a")!]);
    expect([r3(front.min[2]), r3(front.max[2])]).toEqual([58.6, 60.6]);
    expect(r3(omhulling([b.get("B1")!]).min[2])).toBe(-22.4);
    // tussen het middendeel en de open romp ligt c = 1 (bekleed): 85,65 − 84,25 − 2p
    expect(r3(-doos(links).max[0]! - 84.25 - 2 * 0.2)).toBe(1);
  });

  it("lade uit: de lade schuift in de assen van haar romp (naar voren als de romp open is), 60 % of één lade apart", () => {
    const uit = standVan(R, ladetorenStand(R, "ladeUit"));
    // 60 % van 79 = 47,4 verder naar voren dan open (het front op 60,6; V623)
    expect(doos(uit).max[2]).toBe(108);
    expect(doos(uit).min[0]).toBe(-189.65);
    const stand = ladetorenStand(R, "ladeUit", "rompRechts~0.0.2");
    expect(Object.entries(stand.lades).filter(([, f]) => f > 0)).toEqual([["rompRechts~0.0.2", 0.6]]);
    const een = perId(standVan(R, stand));
    const open = perId(standVan(R, ladetorenStand(R, "open")));
    const d = (id: string) => [0, 1, 2].map((i) => r3(omhulling([een.get(id)!]).min[i]! - omhulling([open.get(id)!]).min[i]!));
    expect(d("rompRechts~LB1.3")).toEqual([0, 0, 47.4]);
    expect(d("rompRechts~LB1.2")).toEqual([0, 0, 0]);
    expect(d("LB1.3")).toEqual([0, 0, 0]);
    expect(ladetorenStand(R, "dicht")).toEqual(standBij(R, 0));
  });
});

describe("LO2, RP3: de beweging: de rompen in fase 1, de lades in fase 2, `inScharnier`", () => {
  it("twee scharnieren op de voorranden van het middendeel: 90° open, ten hoogste 110° (D2), links naar links en rechts naar rechts", () => {
    const [links, rechts] = R.scharnieren!;
    expect(R.scharnieren!.map((s) => s.id)).toEqual([ROMP_SCHARNIER.links, ROMP_SCHARNIER.rechts]);
    expect([ROMP_OPEN, ROMP_MAX]).toEqual([90, DEUR_OPEN]);
    expect(R.scharnieren!.map((s) => Math.round((s.hoek * 180) / Math.PI))).toEqual([90, 90]);
    expect([R.modulair!.ladetoren!.hoek, R.modulair!.ladetoren!.maxHoek]).toEqual([90, 110]);
    // de as: verticaal, op de beklede buitenhoek van de voorrand van het middendeel (84,25 + p; z = de voorrand)
    expect([links!.punt, links!.as]).toEqual([[-84.45, 0, -22.6], [0, -1, 0]]);
    expect([rechts!.punt, rechts!.as]).toEqual([[84.45, 0, -22.6], [0, 1, 0]]);
    expect(R.scharnieren!.map((s) => s.fase)).toEqual([1, 1]);
  });

  it("KB1: elk blok staat in ten hoogste één scharnier; de lades zitten in het scharnier van hun romp", () => {
    const telling = new Map<string, number>();
    for (const s of R.scharnieren!) for (const id of s.blokken) telling.set(id, (telling.get(id) ?? 0) + 1);
    expect([...telling.values()].every((n) => n === 1)).toBe(true);
    const inLinks = new Set(R.scharnieren![0]!.blokken);
    expect(R.blokken.filter((b) => b.groep === "midden").some((b) => telling.has(b.id))).toBe(false);
    for (const l of R.lades!) {
      const romp = l.id.startsWith("rompRechts~") ? ROMP_SCHARNIER.rechts : ROMP_SCHARNIER.links;
      expect([l.inScharnier, l.fase], l.id).toEqual([romp, 2]);
      expect(l.blokken.every((id) => inLinks.has(id) === (romp === ROMP_SCHARNIER.links)), l.id).toBe(true);
    }
    // de richting van een lade in de dichte stand: naar de naad (links +x, rechts −x)
    expect(R.lades!.map((l) => l.richting[0])).toEqual([1, 1, 1, 1, 1, -1, -1, -1, -1, -1]);
    expect(R.lades!.map((l) => l.id)).toEqual(["0.0.0", "0.0.1", "0.0.2", "0.0.3", "0.0.4", "rompRechts~0.0.0", "rompRechts~0.0.1", "rompRechts~0.0.2", "rompRechts~0.0.3", "rompRechts~0.0.4"]);
  });

  it("RP3 (a): de schuif: eerst de rompen (0 – ½), dan de lades (½ – 1); een lade schuift pas als haar romp open is", () => {
    expect([heeftFasen(R), aantalFasen(R)]).toEqual([true, 2]);
    const half = standBij(R, 0.25);
    expect([half.scharnieren!.rompLinks, half.scharnieren!.rompRechts, half.lades["0.0.0"]]).toEqual([0.5, 0.5, 0]);
    const midden = standBij(R, 0.5);
    expect([midden.scharnieren!.rompLinks, midden.lades["0.0.0"]]).toEqual([1, 0]);
    const eind = standBij(R, 1);
    expect([eind.scharnieren!.rompRechts, eind.lades["rompRechts~0.0.4"]]).toEqual([1, 0.6]);
    expect(standInFasen(R, 0, [1, 0.5], true).lades["0.0.0"]).toBe(0.5);
  });

  it("RP3 (b): de kern en 3D geven dezelfde plaats: de lade schuift eerst in de assen van haar romp en draait dan mee", () => {
    const model = new THREE.Group();
    const boom = maakBoom(model, new THREE.Group(), R.blokken, R);
    const punt = new Map<string, THREE.Object3D>();
    for (const b of R.blokken) {
      const deel = new THREE.Object3D();
      deel.position.set(b.min[0], b.min[1], b.min[2]);
      boom.plaats(b, deel);
      punt.set(b.id, deel);
    }
    for (const [open, lade] of [[0.4, 0], [1, 0.6], [1, 1], [110 / 90, 0.3]] as const) {
      const stand = { open: 0, deksel: 0, lades: Object.fromEntries(R.lades!.map((l) => [l.id, lade])), scharnieren: { rompLinks: open, rompRechts: open } };
      zetScharnieren(boom, 0, null, stand.scharnieren);
      for (const x of boom.ladeGroepen.values()) zetLadeGroep(x, stand.lades[x.l.id]!);
      model.updateMatrixWorld(true);
      const matrices = standMatrices(R, stand);
      for (const id of ["A", "LV1a", "LB2", "LG1.3", "rompRechts~LV1a.4", "rompRechts~C1", "NA"]) {
        const b = R.blokken.find((x) => x.id === id)!;
        const kern = matPunt(matrices.get(id)!, b.min as Vec3).map(r3);
        const drie = punt.get(id)!.getWorldPosition(new THREE.Vector3());
        expect([r3(drie.x), r3(drie.y), r3(drie.z)], `${id} bij ${open}/${lade}`).toEqual(kern);
      }
    }
  });
});

describe("RP4, LO2: KB5, de baan in de ruimte", () => {
  it("de grens en de stap: 1 mm voor het verste punt, een overlap tot 0,05 is raken (V519, V550); strenger dan KB2 (0,3)", () => {
    expect([KB5_STAP, KB5_GRENS]).toEqual([1, 0.05]);
  });

  it("het voorbeeld Ladetoren botst nergens: dicht, elke romp apart tot 110°, beide samen, elke lade apart en alle lades uit; gemeten: de diepste overlap is 0", () => {
    // gemeten voor de grens (V550): ook zonder grens (0) zit geen deel in een ander
    expect(kb5Van(R, { grens: 0 })).toEqual([]);
    // INV5 loopt voor een beweging met fasen door KB5 (met de grens 0,05)
    expect(invarianten(R, ["INV5"])).toEqual([]);
  });

  it("rood (RP4): twee knoppen van 10 tegenover elkaar bij een naad van 0,1 botsen al in de dichte stand", () => {
    // de botsing rechtstreeks in de berekende blokken, buiten de afgeleide naad om: een knop van 10 hoog op het front
    // van de onderste lade van elke romp (de fronten liggen 2,5 uit elkaar)
    const knop = (id: string, volgt: string, x0: number, x1: number): Blok3D => ({ id, code: "knop", groep: "knop", materiaal: "papier", min: [x0, 8, 25], max: [x1, 20, 37], volgt });
    const blokken = [...R.blokken, knop("knop.L", "LV1a", -1.25, 8.75), knop("knop.R", "rompRechts~LV1a", -8.75, 1.25)];
    const lades = R.lades!.map((l) => (l.id === "0.0.0" ? { ...l, blokken: [...l.blokken, "knop.L"] } : l.id === "rompRechts~0.0.0" ? { ...l, blokken: [...l.blokken, "knop.R"] } : l));
    const fout = kb5Van({ ...R, blokken, lades })!;
    expect(fout.length).toBeGreaterThan(0);
    const paren = fout.map((f) => `${[f.a, f.b].sort().join("|")}|${f.deel}`);
    expect(paren).toContain("knop.L|knop.R|dicht");
    // elke knop zit ook in het front van de andere romp (10 > 2,5)
    expect(paren).toContain("knop.L|rompRechts~LV1a|dicht");
    expect(paren).toContain("LV1a|knop.R|dicht");
    expect(fout.find((f) => [f.a, f.b].sort().join() === "knop.L,knop.R")!.diep).toBe(10);
  });

  it("de kern zelf maakt de naad breder: een knop van 10 geeft de naad 21,4 en geen botsing", () => {
    let o = LT;
    for (const pad of ["0.0.0", "rompRechts~0.0.0"]) o = doe(o, { soort: "greep", greep: "knop" }, pad);
    const r = berekenTemplate(o);
    expect([ladeUitsteek(o), r.modulair!.ladetoren!.naadFormule]).toEqual([10.2, 21.4]);
    expect(r.blokken.filter((b) => b.code === "knop").map((b) => b.id).sort()).toEqual(["knop.LV1a", "rompRechts~knop.LV1a"].sort());
    expect(kb5Van(r)).toEqual([]);
  });

  it("rood: een romp die 5 mm in het middendeel staat botst in de dichte stand", () => {
    const zit = R.blokken.map((b) => (b.id === "C2" ? { ...b, min: [b.min[0], b.min[1], b.min[2] - 5] as Vec3 } : b));
    expect(kb5({ ...R, blokken: zit }).map((f) => `${f.a}|${f.b}|${f.deel}`)).toContain("C2|NB1|dicht");
  });

  it("rood: een lade tegen een blok in haar baan botst onderweg, op de plaats waar zij het raakt", () => {
    // een blok vóór de open linker romp, 30 voor het front van lade 0.0.0: de lade raakt het na 30 van de 80
    const open = perId(standVan(R, ladetorenStand(R, "open")));
    const f = omhulling([open.get("LV1a")!]);
    const paal: Blok3D = { id: "paal", code: "X", groep: "midden", materiaal: "karton", min: [f.min[0] + 10, 0, f.max[2] + 30], max: [f.min[0] + 20, 20, f.max[2] + 40] };
    const fout = kb5Van({ ...R, blokken: [...R.blokken, paal] })!.filter((x) => x.b === "paal" || x.a === "paal");
    expect(fout.map((x) => x.deel)).toContain("lade 0.0.0");
    const eerste = fout.find((x) => x.deel === "lade 0.0.0")!;
    expect(eerste.bij).toBeGreaterThan(30 / 80);
    expect(eerste.bij).toBeLessThanOrEqual(32 / 80);
  });

  it("raken is geen botsen: twee blokken die tegen elkaar liggen hebben diepte 0; 0,1 in elkaar telt", () => {
    const a: Blok3D = { id: "a", code: "X", groep: "x", materiaal: "karton", min: [0, 0, 0], max: [10, 10, 10] };
    const naast = (d: number): Blok3D => ({ ...a, id: "b", min: [10 - d, 0, 0], max: [20 - d, 10, 10] });
    expect(overlapDiepte(a, naast(0))).toBe(0);
    expect(overlapDiepte(a, naast(0.04))).toBe(0);
    expect(r3(overlapDiepte(a, naast(0.1)))).toBe(0.1);
    expect(r3(overlapDiepte(a, naast(3)))).toBe(3);
  });
});

describe("LO1, LO2: de weigeringen, elk met een code, een reden en een remedie (nl en en)", () => {
  const teksten = [nl, en] as Record<string, string>[];
  const heeft = (code: string) => {
    for (const t of teksten) {
      expect(t[`weiger.${code}.reden`], code).toBeTruthy();
      expect(t[`weiger.${code}.remedie`], code).toBeTruthy();
    }
  };

  it("`ladeTorenWand`: een lade, een deurtje of een vrij gat in een dichte wand van een romp; voor mag", () => {
    for (const romp of ["", "rompRechts~"]) {
      for (const kant of ["achter", "links", "rechts"] as const) {
        const w = nee(LEEG, { soort: "lade", kant }, `${romp}0.0.0`);
        expect([w.reden, w.remedie], `${romp}${kant}`).toEqual(["weiger.ladeTorenWand.reden", "weiger.ladeTorenWand.remedie"]);
        expect(nee(LEEG, { soort: "deur", kant }, `${romp}0.0.0`).reden, `${romp}${kant}`).toBe("weiger.ladeTorenWand.reden");
      }
      const metLade = doe(LEEG, { soort: "lade", kant: "voor" }, `${romp}0.0.0`);
      expect(ladetorenFouten(metLade)).toEqual([]);
      // een lade zonder kant: de eerste buitenwand is voor
      expect(isW(pasToe(LEEG, { soort: "lade" }, `${romp}0.0.0`))).toBe(false);
    }
    heeft("ladeTorenWand");
    expect(nl["weiger.ladeTorenWand.reden"]).toBe("Deze wand is dicht bij de ladetoren.");
    expect(nl["weiger.ladeTorenWand.remedie"]).toBe("Zet de lade aan de voorkant.");
  });

  it("uit een bestand: een lade in een dichte wand wordt niet geweigerd bij het lezen, maar gemeld (`ladetoren-ladeTorenWand`)", () => {
    const fout: Ontwerp = JSON.parse(JSON.stringify(LT).replace('"kant":"voor"', '"kant":"achter"'));
    expect(ladetorenFouten(fout).map((f) => [f.code, f.pad, f.waarden.kant])).toEqual([["ladeTorenWand", "0.0.0", "achter"]]);
    const r = berekenTemplate(fout);
    expect(r.meldingen.map((m) => m.code)).toContain("ladetoren-ladeTorenWand");
    for (const t of teksten) expect(t["melding.ladetoren-ladeTorenWand"]).toBeTruthy();
    // wat er al fout in zat, houdt een andere wijziging niet tegen (MR22)
    expect(isW(pasToe(fout, { soort: "ladetoren", dm: 80 }, ""))).toBe(false);
  });

  it("het middendeel: de diepte 30 … 300 (`ladetorenDiepte`), de lade onderin die past (`ladetorenLade`), alleen bij de ladetoren (`ladetorenBasis`)", () => {
    expect(LADETOREN).toEqual({ dm: 60, ladevak: 42, dmMin: 30, dmMax: 300 });
    expect(nee(LT, { soort: "ladetoren", dm: 29 }, "").reden).toBe("weiger.ladetorenDiepte.reden");
    expect(nee(LT, { soort: "ladetoren", dm: 301 }, "").waarden).toEqual({ dm: 301, min: 30, max: 300 });
    expect(ladetorenMaten(doe(LT, { soort: "ladetoren", dm: 30 }, "")).dm).toBe(30);
    // de lade onderin: lager dan 15 of hoger dan het middendeel: geweigerd
    expect(nee(LT, { soort: "ladetoren", lade: { hoogte: 15 } }, "").reden).toBe("weiger.ladetorenLade.reden");
    expect(nee(LT, { soort: "ladetoren", lade: { hoogte: 129 } }, "").reden).toBe("weiger.ladetorenLade.reden");
    expect(isW(pasToe(LT, { soort: "ladetoren", lade: { hoogte: 128 } }, ""))).toBe(false);
    expect(nee(voorbeeld("leeg"), { soort: "ladetoren", dm: 70 }, "").reden).toBe("weiger.ladetorenBasis.reden");
    for (const code of ["ladetorenDiepte", "ladetorenLade", "ladetorenBasis"]) heeft(code);
    // null = terug naar de standaard; een leeg veld verdwijnt uit het ontwerp
    const metDm = doe(LT, { soort: "ladetoren", dm: 70 }, "");
    expect(doe(metDm, { soort: "ladetoren", dm: null }, "").modulair!.ladetoren).toBeUndefined();
  });

  it("het deksel en de klepstop van de basis horen niet bij de ladetoren", () => {
    expect(isW(pasToe(LT, { soort: "deksel", aan: true }, ""))).toBe(true);
    expect(isW(pasToe(LT, { soort: "klepstop", klepstop: {} }, ""))).toBe(true);
  });

  it("V600 (stap E): de sluiting met pen en lus wordt gebouwd: de pen aan de rechter romp, de lus aan de linker; geen melding", () => {
    const o = doe(LT, { soort: "ladetoren", sluiting: "penLus" }, "");
    const r = berekenTemplate(o);
    expect(r.meldingen).toEqual([]);
    expect([r.sluiting!.penAan, r.sluiting!.lusOp]).toEqual(["rompRechts~C2", "C1"]);
    expect(r.karton).toEqual(R.karton);
    for (const t of teksten) expect(t["melding.ladetoren-sluiting"]).toBeUndefined();
  });
});

describe("LO1: het middendeel: de nis en de lade onderin", () => {
  const metLade = doe(LT, { soort: "ladetoren", lade: {} }, "");
  const r = berekenTemplate(metLade);

  it("zonder lade: een nis (een bak op zijn kant): NA 164,5 × 130, NB 168,5 × 60 (2×), NC 130 × 60 (2×); twee vlakken", () => {
    expect(R.karton.filter((k) => k.code.startsWith("N")).map((k) => [k.code, k.lengte, k.breedte, k.aantal])).toEqual([["NA", 164.5, 130, 1], ["NB", 168.5, 60, 2], ["NC", 130, 60, 2]]);
    const buiten = R.bekleding.find((v) => v.id === "midden.buiten")!;
    expect([buiten.type, buiten.maat]).toEqual(["bak-buiten", { Lo: 168.5, Wo: 134, Ho: 60 }]);
    expect(R.bekleding.find((v) => v.id === "midden.binnen")!.maat).toEqual({ Lo: 164.5, Wo: 130, Ho: 58 });
  });

  it("met de lade onderin (H11.4, H11.5): het ladevak 164,5 × 42 × 58, de tussenbodem NT 164,5 × 58, de lade 162,5 × 40 × 56", () => {
    const m = ladetorenMaten(metLade);
    expect(m.lade!.vak).toEqual({ lengte: 164.5, hoogte: 42, diepte: 58 });
    // H11.5: de lade = het vak − 2p − sl − 2p = − 1,8, naar beneden op 0,5: 162,7 → 162,5; 40,2 → 40; de diepte 58 − 1,8 → 56
    expect([m.lade!.maten.lengte, m.lade!.maten.hoogte, m.lade!.maten.diepte]).toEqual([162.5, 40, 56]);
    const erbij = r.karton.filter((k) => !R.karton.some((x) => x.code === k.code)).map((k) => [k.code, k.lengte, k.breedte, k.aantal]);
    expect(erbij).toEqual([["NT", 164.5, 58, 1], ["NLB", 158.5, 52, 1], ["NLV", 162.5, 40, 2], ["NLZ", 52, 40, 2]]);
    const b = perId(r.blokken);
    // de tussenbodem ligt op 2 + 42 boven de onderkant; de lade staat in het vak, haar front gelijk met de voorrand
    expect([b.get("NT")!.min[1], b.get("NT")!.max[1]]).toEqual([44, 46]);
    expect(b.get("NLV2")!.max[2]).toBe(-22.6);
    expect(invarianten(r)).toEqual([]);
  });

  it("de lade onderin schuift naar voren in fase 2 (de rompen staan er dicht voor); KB5 vindt geen botsing", () => {
    const l = r.lades!.find((x) => x.id === MIDDEN_LADE)!;
    expect([l.richting, l.afstand, l.fase, l.inScharnier]).toEqual([[0, 0, 1], 56, 2, undefined]);
    expect(kb5Van(r)).toEqual([]);
    // V623 (8): het lusje is zo lang als zijn front toelaat: 22, 24,5 en 40 hoog (was 11 × 80)
    expect(r.band!.filter((x) => x.code === "lusje").map((x) => [x.lengte, x.aantal])).toEqual([[44.5, 8], [49, 2], [72.5, 1]]);
  });

  it("rood: schuift de lade onderin met de rompen dicht, dan botst zij tegen de romp", () => {
    const zonderFase = { ...r, scharnieren: r.scharnieren!.map((s) => ({ ...s, fase: 2 })), lades: r.lades!.map((l) => (l.id === MIDDEN_LADE ? { ...l, fase: 1 } : l)) };
    const fout = kb5Van(zonderFase)!;
    expect(fout.some((f) => f.deel === `lade ${MIDDEN_LADE}` || f.deel === "fase 1")).toBe(true);
  });
});

describe("RP5, LO1: de stuklijst, de vlakken en de onderdelen", () => {
  it("gelijke rompen: één set met × 2; daarna het middendeel", () => {
    expect(rompSoorten(LT).map((s) => s.rompen)).toEqual([["bak", ROMP_RECHTS]]);
    expect(R.karton.map((k) => [k.code, k.lengte, k.breedte, k.aantal])).toEqual([
      // V623: de lades zijn de hele voorkant: A en C lopen door tot de voorrand (80 + 2)
      ["A", 100, 82, 2], ["B", 104, 134, 2], ["C", 82, 134, 4],
      ["LB1", 94, 75, 8], ["LV1", 98, 22, 16], ["LZ1", 75, 22, 16],
      ["LB2", 94, 75, 2], ["LV2", 98, 24.5, 4], ["LZ2", 75, 24.5, 4],
      ["LG1", 99.5, 81.5, 10],
      ["NA", 164.5, 130, 1], ["NB", 168.5, 60, 2], ["NC", 130, 60, 2],
    ]);
    // elk blok heeft een regel en elke regel het goede aantal blokken (INV3)
    expect(invarianten(R, ["INV1", "INV2", "INV3", "INV4", "INV6"])).toEqual([]);
    // één romp, in haar eigen assen: de helft van de set (voor de handleiding: één keer bouwen, × 2)
    const romp = berekenRompVan(LT, "bak");
    expect(romp.karton.map((k) => [k.code, k.aantal])).toEqual(R.karton.filter((k) => !k.code.startsWith("N")).map((k) => [k.code, k.aantal / 2]));
    expect(berekenRompVan(LT, ROMP_RECHTS).karton).toEqual(romp.karton);
    expect(romp.buitenmaat).toEqual({ lengte: 104, breedte: 84, hoogte: 134 });
  });

  it("een rechter romp met een andere inhoud: twee soorten; haar delen krijgen een eigen code (… R)", () => {
    // de rechter romp krijgt een knop op haar onderste lade: de lade is anders, de romp dus ook
    const o = doe(LT, { soort: "hoogte", waarde: 30 }, "rompRechts~0.0.0");
    expect(rompSoorten(o).map((s) => s.rompen)).toEqual([["bak"], [ROMP_RECHTS]]);
    const r = berekenTemplate(o);
    const codes = r.karton.map((k) => k.code);
    expect(codes.filter((c) => c.endsWith("R"))).toEqual(expect.arrayContaining(["AR", "BR", "CR", "LB1R", "LG1R"]));
    expect(new Set(codes).size).toBe(codes.length);
    expect(r.karton.find((k) => k.code === "A")!.aantal).toBe(1);
    expect(r.karton.find((k) => k.code === "AR")!.aantal).toBe(1);
    // de blokken van de rechter romp dragen de eigen code; de ids blijven `rompRechts~…`
    expect(r.blokken.find((b) => b.id === "rompRechts~A")!.code).toBe("AR");
    expect(invarianten(r)).toEqual([]);
  });

  it("de vlakken: per romp de vlakken van een bak met lades (de rechter met `rompRechts~`), het middendeel en de stroken", () => {
    const ids = R.bekleding.map((v) => v.id);
    const romp = ["bak.buiten", "bak.binnen", "lade1.buiten", "lade1.binnen", "lade1.front", "lade2.buiten", "lade2.binnen", "lade2.front", "legplank", "ladebovenplaat"]; // V628: de bovenplaat heeft haar eigen vlak (buitenpapier)
    expect(ids).toEqual([...romp, ...romp.map((x) => `rompRechts~${x}`), "midden.buiten", "midden.binnen", "scharnier"]);
    expect(new Set(ids).size).toBe(ids.length);
    // elk vlak wijst naar blokken die bestaan
    const blokken = new Set(R.blokken.map((b) => b.id));
    for (const v of R.bekleding) for (const z of v.blokken) expect(blokken.has(z.id), `${v.id}: ${z.id}`).toBe(true);
    // V544 (stap E): de kern geeft nu per romp het vlak van een bak met een open voorkant; er is nog geen eigen regel
    // voor het papier onder de strook van het scharnier
    const buiten = R.bekleding.find((v) => v.id === "bak.buiten")!;
    expect([buiten.type, buiten.maat]).toEqual(["bak-buiten", { Lo: 104, Wo: 86, Ho: 134 }]); // V623: 84 + 2; aan de open kant gaat er 2 af (27.29)
  });

  it("BB15, BB16 (V532): het vlak `scharnier` van D2: buiten 22 × 130 en binnen 20 × 130, elk 2×; de buitenstrook op B1 en de zijwand van het middendeel", () => {
    const vlak = R.bekleding.find((v) => v.id === "scharnier")!;
    expect(vlak.extra!.polygonen!.map((d) => [d.punten[2]![0], d.punten[2]![1], d.aantal])).toEqual([[22, 130, 2], [20, 130, 2]]);
    expect(vlak.extra!.strookPlaten).toEqual([["B1", "NC1"], ["rompRechts~B1", "NC2"]]);
    const d2 = berekenTemplate(nieuwOntwerpVan("d2", "nl")).bekleding.find((v) => v.id === "scharnier")!;
    expect([vlak.type, vlak.groep, vlak.stap]).toEqual([d2.type, d2.groep, d2.stap]);
    // V596 (stap E): de binnenstrook heeft haar eigen platen (de zijwand C naast de open voorkant), voor de handleiding
    expect(R.linnenScharnieren!.map((s) => [s.id, s.platen, s.breedte, s.lengte])).toEqual([
      ["B1-NC1.buiten", ["B1", "NC1"], 22, 130],
      ["C2-NC1.binnen", ["C2", "NC1"], 20, 130],
      ["rompRechts~B1-NC2.buiten", ["rompRechts~B1", "NC2"], 22, 130],
      ["rompRechts~C1-NC2.binnen", ["rompRechts~C1", "NC2"], 20, 130],
    ]);
    expect(R.modulair!.ladetoren!.stroken).toEqual({ buiten: { breedte: 22, lengte: 130 }, binnen: { breedte: 20, lengte: 130 }, aantal: 2 });
  });

  it("de onderdelen (het kleinste voor stap C): het middendeel, de romp × 2, de ladeplanken en de lades; de handleiding loopt", () => {
    const { onderdelen, samenvoegingen, fouten } = onderdelenVan(R);
    expect(fouten).toEqual([]);
    expect(onderdelen.map((o) => [o.id, o.soort, o.exemplaren.length])).toEqual([["midden", "bak", 1], ["bak", "bak", 2], ["legplank", "legplank", 10], ["lade", "lade", 10]]);
    expect(samenvoegingen.map((s) => [s.id, s.verbinding, s.scharnieren.length])).toEqual([["rompenOpMidden", "linnen", 4], ["ladePassen", "schuif", 0]]);
    const stappen = handleidingStappen(LT, R);
    expect(stappen.length).toBeGreaterThan(10);
    for (const t of [nl, en] as Record<string, string>[]) {
      for (const k of ["onderdeel.ladetorenMidden", "onderdeel.ladetorenRomp", "lid.ladetorenMidden", "lid.ladetorenRomp", "samen.rompenOpMidden.kop", "samen.rompenOpMidden.uitleg", "box.cel.basis.ladetoren"]) expect(t[k], k).toBeTruthy();
    }
    expect(R.meldingen).toEqual([]);
  });

  it("niets gaat stuk: de vlakken van de handleiding, de uitslagen en het papier rekenen op de ladetoren", () => {
    const vlakken = handleidingVlakken(LT, R);
    expect(vlakken.map((v) => v.id)).toEqual(R.bekleding.map((v) => v.id));
    const uitslagen = uitslagenPerVlak(LT, vlakken, handleidingBlokken(R));
    expect(uitslagen.length).toBeGreaterThan(0);
    expect(berekenPapier(LT, R).length).toBeGreaterThan(0);
  });

  it("een opening in de voorwand (een deurtje) in beide rompen: de delen van de wand houden per romp hun eigen plaat (`stuk`)", () => {
    let o = LEEG;
    for (const pad of ["0.0.0", "rompRechts~0.0.0"]) o = doe(o, { soort: "deur", kant: "voor" }, pad);
    const r = berekenTemplate(o);
    const stukken = (voor: boolean) => new Set(r.blokken.filter((b) => b.stuk !== undefined && b.id.startsWith("rompRechts~") === voor).map((b) => b.stuk!));
    expect(stukken(false).size).toBeGreaterThan(0);
    for (const x of stukken(true)) {
      expect(x.startsWith("rompRechts~"), x).toBe(true);
      expect(stukken(false).has(x), x).toBe(false);
    }
    // de deurtjes draaien met hun romp mee (de romp is de ouder, fase 2); elk blok in ten hoogste één scharnier (KB1)
    const deurtjes = r.scharnieren!.filter((s) => s.ouder);
    expect(deurtjes.map((s) => [s.ouder, s.fase])).toEqual([["rompLinks", 2], ["rompRechts", 2]]);
    const telling = new Map<string, number>();
    for (const s of r.scharnieren!) for (const id of s.blokken) telling.set(id, (telling.get(id) ?? 0) + 1);
    expect([...telling.values()].every((n) => n === 1)).toBe(true);
    expect(invarianten(r, ["INV1", "INV2", "INV3", "INV4"])).toEqual([]);
  });

  it("het plan: de cellen van beide rompen met hun pad, op hun plaats in de toren", () => {
    const cellen = R.modulair!.cellen;
    expect(cellen.map((c) => c.pad)).toEqual(["0.0.0", "0.0.1", "0.0.2", "0.0.3", "0.0.4", "rompRechts~0.0.0", "rompRechts~0.0.1", "rompRechts~0.0.2", "rompRechts~0.0.3", "rompRechts~0.0.4"]);
    for (const c of cellen) {
      expect(c.pad.startsWith("rompRechts~") ? c.min[0] > 0 : c.max[0] < 0, c.pad).toBe(true);
      for (let i = 0; i < 3; i++) expect(c.min[i]!, c.pad).toBeLessThan(c.max[i]!);
    }
    expect(R.modulair!.ladetoren!.rompen.map((x) => [x.romp, x.voor, x.scharnier, x.soort])).toEqual([["bak", "", "rompLinks", 0], [ROMP_RECHTS, "rompRechts~", "rompRechts", 0]]);
    expect(Object.keys(R.segmenten).sort()).toEqual(expect.arrayContaining(["bak", ROMP_RECHTS]));
  });
});
