// H27, 27.31 RP3, RP4, TO2, LO2, ZN2–ZN4, SI1–SI3, MU9 (V518, V557, V565, V577; ronde 0.9.5 "nieuwe vormen", versie
// 0.9.6, stap D): de 3D-weergave en de beweging van de nieuwe basissen. De kern en 3D geven per fase dezelfde plaats
// (de bewegingsboom van drie-d/boom.ts tegen `standMatrices`); één schuif houdt de fasen op orde (`zetInFasen`); het
// deksel van de toren is na zijn fase af (`afInStand`); Uit elkaar tilt de losse bakken van elke romp zonder dat een
// deel in een ander staat; de armen staan in 3D in hun echte vorm, met de koppen van de splitpennen op hun draaipunten;
// de magneten van een ladevanger liggen in een gedraaide romp in hun plaat, tegenover elkaar; de rode delen komen uit KB5.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { eigenDoos, maakBoom, zetLadeGroep, zetScharnieren } from "../src/boxbuilder/drie-d/boom";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { afInStand, kb5Van, kb5Weg, overlapDiepte } from "../src/boxbuilder/kern/botsing-baan";
import { uitElkaarStand } from "../src/boxbuilder/kern/modulair/bediening";
import { vangerAssen, vangerBlokken } from "../src/boxbuilder/kern/modulair/module/vanger";
import { uitElkaar, uitElkaarWeg } from "../src/boxbuilder/kern/modulair/plaats";
import { GROEP_VOETJE, GROEP_ETIKET, GROEP_VULLING } from "../src/boxbuilder/kern/modulair/sier";
import { GROEP_ARM, GROEP_SPLITPEN, splitpenBlokken } from "../src/boxbuilder/kern/modulair/zwenk";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { hoekenVan, matPunt, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { aantalFasen, heeftFasen, LADE_OPEN, standBij, standMatrices, standVan, zetInFasen, type Stand } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { bouw, ONTWERPEN_3D, plaatsen3D, type Ontwerp3D } from "./helpers/ontwerpen-096-3d";

const MAP = "tests/fixtures/0.9.6";
const r3 = (x: number) => Math.round(x * 1000) / 1000 + 0;
const NAMEN = Object.keys(ONTWERPEN_3D) as Ontwerp3D[];
// elk ontwerp één keer berekend (W1: geen test van meer dan 1 s)
const ontwerpen = new Map<Ontwerp3D, Ontwerp>();
const uitkomsten = new Map<Ontwerp3D, TemplateResultaat>();
const O = (n: Ontwerp3D): Ontwerp => ontwerpen.get(n) ?? (ontwerpen.set(n, ONTWERPEN_3D[n]()), ontwerpen.get(n)!);
const R = (n: Ontwerp3D): TemplateResultaat => uitkomsten.get(n) ?? (uitkomsten.set(n, berekenTemplate(O(n))), uitkomsten.get(n)!);
const DICHT: Stand = { open: 0, lades: {}, deksel: 0 };

/** De bewegingsboom van 3D zonder renderer: per blok een punt op zijn `min` (zoals de weergave een deel plaatst). */
function boomVan(r: TemplateResultaat, extra: Blok3D[] = []) {
  const model = new THREE.Group();
  const alle = [...r.blokken, ...extra];
  const boom = maakBoom(model, new THREE.Group(), alle, r);
  const punt = new Map<string, THREE.Object3D>();
  for (const b of alle) {
    const deel = new THREE.Object3D();
    deel.position.set(b.min[0], b.min[1], b.min[2]);
    boom.plaats(b, deel);
    punt.set(b.id, deel);
  }
  const zet = (s: Stand) => {
    zetScharnieren(boom, s.open, null, s.scharnieren);
    for (const x of boom.ladeGroepen.values()) zetLadeGroep(x, s.lades[x.l.id] ?? 0);
    model.updateMatrixWorld(true);
  };
  const plaats = (id: string): Vec3 => {
    const p = punt.get(id)!.getWorldPosition(new THREE.Vector3());
    return [r3(p.x), r3(p.y), r3(p.z)];
  };
  return { boom, zet, plaats, alle };
}

/** De paren kartondelen die in deze blokken meer dan de grens van KB5 in elkaar zitten. */
function inElkaar(blokken: Blok3D[]): string[] {
  const karton = blokken.filter((b) => b.materiaal === "karton" && !b.volgt);
  const uit: string[] = [];
  for (let i = 0; i < karton.length; i++) for (let j = i + 1; j < karton.length; j++) if (overlapDiepte(karton[i]!, karton[j]!) > 0.05) uit.push(`${karton[i]!.id} × ${karton[j]!.id}`);
  return uit;
}

describe("de ontwerpen van de 3D-test (tests/fixtures/0.9.6)", () => {
  it("elk bestand is letter voor letter het ontwerp dat de gereedschappen bouwen, en opent zonder melding", () => {
    for (const n of NAMEN) {
      const tekst = schrijfOntwerp(O(n));
      const pad = `${MAP}/${n}.boxbuilder`;
      // MAAK_FIXTURES=1 schrijft de bestanden opnieuw (na een wijziging van een voorbeeld of van het bestand)
      if (process.env.MAAK_FIXTURES) {
        mkdirSync(MAP, { recursive: true });
        writeFileSync(pad, tekst);
      }
      expect(existsSync(pad), pad).toBe(true);
      expect(readFileSync(pad, "utf8"), pad).toBe(tekst);
      expect(leesOntwerp(tekst).ok, n).toBe(true);
    }
  });

  it("3d-plaatsen.json (waar de Playwright-test 3D tegen meet) is wat de kern nu geeft", () => {
    const tekst = `${JSON.stringify(plaatsen3D(R), null, 1)}\n`;
    const pad = `${MAP}/3d-plaatsen.json`;
    if (process.env.MAAK_FIXTURES) writeFileSync(pad, tekst);
    expect(readFileSync(pad, "utf8")).toBe(tekst);
  });
});

describe("RP3 (a, b, c): de kern en 3D geven per fase dezelfde plaats", () => {
  it("de fasen per ontwerp: toren 1 (zonder inhoud, zoals de Bakkentoren), toren met klep en lade 3, ladetoren 2, zwenkdoos 1, met inhoud 2", () => {
    expect(Object.fromEntries(NAMEN.map((n) => [n, heeftFasen(R(n)) ? aantalFasen(R(n)) : 0]))).toEqual({ toren: 0, "toren-deksel": 3, "toren-bakken": 2, ladetoren: 2, "ladetoren-vangers": 2, zwenk: 1, "zwenk-sier": 2, sier: 0 });
  });

  // de basis bak met een los deksel (sier) beweegt met `zetDekselGroep`, niet met scharnieren of lades: die hoort hier niet
  for (const n of NAMEN.filter((x) => x !== "sier")) {
    it(`${n}: elk blok staat bij elke stand van de schuif Alles (dicht, midden in elke fase, het eind van elke fase) waar de kern het zet`, () => {
      const r = R(n);
      const { zet, plaats } = boomVan(r);
      const fasen = aantalFasen(r);
      const standen = [0, ...Array.from({ length: fasen }, (_, k) => [(k + 0.5) / fasen, (k + 1) / fasen]).flat()];
      let bewogen = 0;
      for (const t of standen) {
        const s = standBij(r, t);
        zet(s);
        const matrices = standMatrices(r, s);
        for (const b of r.blokken) {
          const kern = matPunt(matrices.get(b.id)!, b.min).map(r3);
          expect(plaats(b.id), `${n}: ${b.id} bij ${t}`).toEqual(kern);
          if (kern.some((x, i) => Math.abs(x - b.min[i]!) > 0.01)) bewogen++;
        }
      }
      expect(bewogen, n).toBeGreaterThan(0);
    });
  }

  it("toren (TO2 a, RP3): halverwege fase 1 hangt het deksel 43 hoger en staat de rest dicht; in fase 2 draait helft B; in fase 3 de klep (met helft B mee) en de lade", () => {
    const r = R("toren-deksel");
    const { zet, plaats } = boomVan(r);
    const dicht = (id: string) => r.blokken.find((b) => b.id === id)!.min.map(r3);
    zet(standBij(r, 1 / 6));
    expect(plaats("KA")[1]! - dicht("KA")[1]!).toBeCloseTo(43, 6);
    for (const id of ["laag2~A", "laag2~KL1a", "laag1~LB1"]) expect(plaats(id), id).toEqual(dicht(id));
    zet(standBij(r, 1 / 2));
    expect(plaats("KA")[1]! - dicht("KA")[1]!).toBeCloseTo(86, 6);
    expect(plaats("laag2~A")).not.toEqual(dicht("laag2~A"));
    expect(plaats("laag1~LB1")).toEqual(dicht("laag1~LB1"));
    // de klep is in fase 2 nog dicht: zij ligt op haar bak (dezelfde draaiing als de bak, om de as van de helft)
    const s2 = standBij(r, 2 / 3);
    expect(s2.scharnieren).toEqual({ helftB: 1, "laag2~klep.0.0.0": 0 });
    const s3 = standBij(r, 1);
    expect(s3.scharnieren).toEqual({ helftB: 1, "laag2~klep.0.0.0": 1 });
    expect(s3.lades).toEqual({ deksel: 1, "0.0.0": LADE_OPEN });
  });

  it("ladetoren (LO2, RP3 b; V623: de lade is 79 diep): een lade schuift in de assen van haar romp: met de romp 90° open gaat de lade van de linker romp naar voren (+z), niet opzij", () => {
    const r = R("ladetoren");
    const { zet, plaats } = boomVan(r);
    const s = standBij(r, 1);
    zet({ ...s, lades: {} });
    const dicht = plaats("LB1");
    zet(s);
    const uit = plaats("LB1");
    expect([r3(uit[0] - dicht[0]), r3(uit[1] - dicht[1]), r3(uit[2] - dicht[2])]).toEqual([0, 0, r3(79 * LADE_OPEN)]);
    const rechts = plaats("rompRechts~LB1");
    zet({ ...s, lades: {} });
    expect(r3(rechts[2] - plaats("rompRechts~LB1")[2])).toBe(r3(79 * LADE_OPEN));
  });
});

describe("RP3 (a), V577: één schuif van Open en dicht houdt de fasen op orde (zetInFasen)", () => {
  it("ladetoren (LO2): een lade uittrekken zet eerst de rompen open; de rompen dichtdoen schuift eerst de lades in", () => {
    const r = R("ladetoren");
    const s1 = zetInFasen(r, DICHT, { lades: { "0.0.2": 0.4 } });
    expect(s1.scharnieren).toEqual({ rompLinks: 1, rompRechts: 1 });
    expect(s1.open).toBe(1);
    expect(s1.lades["0.0.2"]).toBe(0.4);
    expect(Object.values(s1.lades).filter((x) => x > 0)).toEqual([0.4]);
    // nog een lade erbij: de eerste blijft staan
    const s2 = zetInFasen(r, s1, { lades: { "rompRechts~0.0.0": 1 } });
    expect([s2.lades["0.0.2"], s2.lades["rompRechts~0.0.0"]]).toEqual([0.4, 1]);
    // de schuif van de scharnieren naar 0,5: de rompen halfopen, alle lades dicht
    const s3 = zetInFasen(r, s2, { scharnieren: 0.5 });
    expect(s3.scharnieren).toEqual({ rompLinks: 0.5, rompRechts: 0.5 });
    expect(Object.values(s3.lades).every((x) => x === 0)).toBe(true);
    // een lade dicht laat de rompen open
    expect(zetInFasen(r, s2, { lades: { "0.0.2": 0 } }).scharnieren).toEqual({ rompLinks: 1, rompRechts: 1 });
  });

  it("toren (TO2 a): de schuif van de scharnieren speelt helft B (fase 2) en dan de klep (fase 3), en neemt eerst het deksel af; het deksel terugzetten sluit alles", () => {
    const r = R("toren-deksel");
    // stap D, de rest (V581): het deksel is het eerste deel van de schuif (het gaat zichtbaar omhoog): drie delen van
    // 1/3: het deksel, helft B, de klep. Vóór V581 sprong het deksel in één keer af en telde de schuif twee delen
    const begin = zetInFasen(r, DICHT, { scharnieren: 0.25 });
    expect(begin.scharnieren).toEqual({ helftB: 0, "laag2~klep.0.0.0": 0 });
    expect(begin.lades).toEqual({ deksel: 0.75, "0.0.0": 0 });
    const half = zetInFasen(r, DICHT, { scharnieren: 0.5 });
    expect(half.scharnieren).toEqual({ helftB: 0.5, "laag2~klep.0.0.0": 0 });
    expect(half.lades).toEqual({ deksel: 1, "0.0.0": 0 });
    const klep = zetInFasen(r, half, { scharnieren: 0.75 });
    expect(klep.scharnieren).toEqual({ helftB: 1, "laag2~klep.0.0.0": 0.25 });
    expect(klep.open).toBe(0.75);
    // de lade (fase 3) uit: het deksel af en helft B open (RP3: zij opent pas als helft B open is)
    const lade = zetInFasen(r, DICHT, { lades: { "0.0.0": 0.6 } });
    expect(lade.scharnieren).toEqual({ helftB: 1, "laag2~klep.0.0.0": 0 });
    expect(lade.lades).toEqual({ deksel: 1, "0.0.0": 0.6 });
    // het deksel weer op de toren: alles van een latere fase is dicht
    const terug = zetInFasen(r, zetInFasen(r, lade, { scharnieren: 1 }), { lades: { deksel: 0.5 } });
    expect(terug.scharnieren).toEqual({ helftB: 0, "laag2~klep.0.0.0": 0 });
    expect(terug.lades).toEqual({ deksel: 0.5, "0.0.0": 0 });
  });

  it("zwenkniveaus (ZN4): de klep op een zwenkbak (fase 2) openen zet de bakken uit; de bakken blijven recht (recht = − ouder)", () => {
    const r = R("zwenk-sier");
    const s = zetInFasen(r, DICHT, { scharnieren: 0.75 });
    expect(s.scharnieren!["zwenkLinks.arm.voor1"]).toBe(1);
    expect(s.scharnieren!["zwenkLinks~klep.0.0.0"]).toBe(0.5);
    const { zet, boom } = boomVan(r);
    zet(s);
    const q = boom.scharnierGroepen.get("zwenkLinks")!.groep.getWorldQuaternion(new THREE.Quaternion());
    expect([q.x, q.y, q.z].map(r3)).toEqual([0, 0, 0]);
  });

  it("de stand van de schuif Alles is bij elke t een stand die zetInFasen laat staan (dezelfde volgorde)", () => {
    for (const n of ["toren-deksel", "ladetoren-vangers", "zwenk-sier"] as const) {
      const r = R(n);
      for (const t of [0.2, 0.5, 0.8, 1]) {
        const s = standBij(r, t);
        const lade = r.lades?.find((l) => (s.lades[l.id] ?? 0) > 0);
        if (lade) expect(zetInFasen(r, s, { lades: { [lade.id]: s.lades[lade.id]! } }).scharnieren, `${n} ${t}`).toEqual(s.scharnieren);
      }
    }
  });
});

describe("TO2 (a), V565, V577: het deksel van de toren is na zijn fase af", () => {
  it("KB5 en 3D gebruiken dezelfde lijst: het deksel is weg na zijn fase", () => {
    expect(kb5Weg(R("toren-deksel"))).toEqual(["deksel"]);
    expect(kb5Weg(R("toren"))).toEqual([]);
    expect(kb5Weg(R("ladetoren"))).toEqual([]);
  });

  it("het deksel is in beeld tot en met zijn eigen fase en af zodra helft B, de klep of de lade beweegt", () => {
    const r = R("toren-deksel");
    const af = (t: number) => afInStand(r, standBij(r, t));
    expect([af(0), af(0.2), af(1 / 3), af(0.34), af(0.7), af(1)]).toEqual([[], [], [], ["deksel"], ["deksel"], ["deksel"]]);
    // het deksel is af zodra het helemaal omhoog is (86, zijn hele weg) en iets van een latere fase begint
    expect(standBij(r, 0.34).lades.deksel).toBe(1);
    // de delen die 3D dan verbergt: het hele deksel (de kap van 58 hoog met haar bekleding)
    const delen = r.lades!.find((l) => l.id === "deksel")!.blokken;
    expect(r.blokken.filter((b) => b.groep === "deksel" && b.materiaal === "karton").every((b) => delen.includes(b.id))).toBe(true);
    // zonder fasen (de toren zonder inhoud, elk ontwerp van vóór 0.9.6) is niets af
    expect(afInStand(R("toren"), standBij(R("toren"), 1))).toEqual([]);
    expect(afInStand(R("sier"), standBij(R("sier"), 1))).toEqual([]);
  });
});

describe("MU9, V577: Uit elkaar bij meer rompen", () => {
  it("de losse bakken van elke romp staan in het plan op hun plaats (rompBakken); zonder losse bak ontbreekt het veld", () => {
    expect(R("toren-bakken").modulair!.rompBakken!.map((b) => [b.pad, b.voor, b.rand])).toEqual([["laag2~0.0.0", "laag2~", 125]]);
    expect(R("zwenk-sier").modulair!.rompBakken!.map((b) => [b.pad, b.voor, b.rand])).toEqual([["0.1.0", "", 62], ["zwenkRechts~0.0.0", "zwenkRechts~", 102.2]]);
    for (const n of ["toren", "toren-deksel", "ladetoren", "zwenk", "sier"] as const) expect(R(n).modulair!.rompBakken, n).toBeUndefined();
  });

  it("elke losse bak stijgt tot 12 boven de rand van zijn eigen romp, met alles wat erin staat; de delen van een andere romp blijven staan", () => {
    const r = R("zwenk-sier");
    expect(uitElkaarWeg(r)).toBeCloseTo(62 + 12 - 2.4, 6);
    const op = uitElkaar(r, r.blokken, 1);
    const dy = (id: string) => r3(op.find((b) => b.id === id)!.min[1] - r.blokken.find((b) => b.id === id)!.min[1]);
    const bakDoos = r.blokken.filter((b) => b.groep === "losseBak" && !b.id.includes("~"));
    const bakRechts = r.blokken.filter((b) => b.groep === "losseBak" && b.id.startsWith("zwenkRechts~"));
    expect(bakDoos.length).toBeGreaterThan(0);
    expect(bakRechts.length).toBeGreaterThan(0);
    for (const b of bakDoos) expect(dy(b.id), b.id).toBe(71.6);
    for (const b of bakRechts) expect(dy(b.id), b.id).toBe(r3(102.2 + 12 - 64.6));
    for (const b of r.blokken.filter((x) => x.groep !== "losseBak" && x.groep !== "bandlus")) expect(dy(b.id), b.id).toBe(0);
  });

  for (const n of ["toren-bakken", "zwenk-sier"] as const) {
    it(`${n}: over de hele schuif (eerst alle fasen open, dan de bakken omhoog) staat geen deel in een ander`, () => {
      const r = R(n);
      expect(inElkaar(r.blokken), "dicht").toEqual([]);
      // de eerste helft van de schuif opent de doos (standBij), de tweede tilt de bakken (Studio: OPEN_DEEL 0,5)
      for (const f of [0, 0.25, 0.5, 0.75, 1]) {
        const s = uitElkaarStand(r, standBij(r, 1));
        // het deksel van de toren is dan af (`afInStand`)
        const weg = new Set(afInStand(r, s).flatMap((id) => r.lades!.find((l) => l.id === id)!.blokken));
        const blokken = standVan(r, s, uitElkaar(r, r.blokken, f)).filter((b) => !weg.has(b.id));
        expect(inElkaar(blokken), `${n} bij ${f}`).toEqual([]);
      }
    });
  }

  it("bekend, voor de gebruiker (O-096-16): een losse bak in een vak van de doos tegen de linker- of de rechterwand staat bij Uit elkaar 1,39 in de open zwenkbak", () => {
    const o = bouw(ONTWERPEN_3D.zwenk(), [[{ soort: "bak" }, "0.0.0"]]);
    const r = berekenTemplate(o);
    const blokken = standVan(r, uitElkaarStand(r, standBij(r, 1)), uitElkaar(r, r.blokken, 1));
    const paren = inElkaar(blokken);
    expect(paren.length).toBeGreaterThan(0);
    expect(paren.every((p) => /zwenk(Links|Rechts)~C/.test(p))).toBe(true);
    const wand = blokken.find((b) => b.id === "zwenkLinks~C2")!;
    const bak = blokken.filter((b) => b.groep === "losseBak" && b.materiaal === "karton");
    expect(r3(Math.max(...bak.map((b) => overlapDiepte(b, wand))))).toBe(1.392);
  });
});

describe("ZN2, ZN3, V557, V577: de armen en de splitpennen in 3D", () => {
  it("een arm staat in 3D in zijn echte vorm: 85,5 × 15 × 2, schuin onder de beginhoek (34,6°), niet als omvattende doos", () => {
    const r = R("zwenk");
    const armen = r.blokken.filter((b) => b.groep === GROEP_ARM);
    expect(armen).toHaveLength(24);
    for (const b of armen) {
      const d = eigenDoos(b)!;
      expect(d.maat.map(r3), b.id).toEqual([85.5, 15, 2]);
      // de hoeken van de getekende doos zijn de hoeken van het blok in de kern
      const half = d.maat.map((x) => x / 2);
      const drie = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => new THREE.Vector3(x * half[0]!, y * half[1]!, z * half[2]!).applyQuaternion(d.draai).add(new THREE.Vector3(...d.midden)))));
      const sleutel = (p: number[]) => p.map((x) => Math.round(x * 100) / 100 + 0).join(",");
      expect(drie.map((p) => sleutel([p.x, p.y, p.z])).sort(), b.id).toEqual(hoekenVan(b).map(sleutel).sort());
      // de omvattende doos (wat 3D vóór stap D tekende) is veel groter
      expect((b.max[0] - b.min[0]) * (b.max[1] - b.min[1])).toBeGreaterThan(3 * 85.5 * 15);
    }
    const hoek = 2 * Math.acos(Math.abs(eigenDoos(armen[0]!)!.draai.w));
    expect(r3((Math.min(hoek, Math.PI - hoek) * 180) / Math.PI)).toBeCloseTo(34.6, 0);
    // elk ander blok (ook de gevouwen lip van een inzet, met een vorm) blijft zoals het was (G22)
    expect(r.blokken.filter((b) => b.groep !== GROEP_ARM).every((b) => eigenDoos(b) === null)).toBe(true);
  });

  it("16 koppen: op elk draaipunt één, buiten op de arm, Ø 8 × 1,5 bij een splitpen van 4; niet in de blokken van de kern", () => {
    const r = R("zwenk");
    const koppen = splitpenBlokken(r);
    expect(koppen).toHaveLength(16);
    expect(new Set(koppen.map((b) => b.id)).size).toBe(16);
    const plan = r.modulair!.zwenk!;
    for (const bak of plan.bakken)
      for (const arm of bak.armen)
        for (const [waar, punt] of [["doos", arm.inDoos], ["bak", arm.inBak]] as const) {
          const k = koppen.find((b) => b.id === `${arm.scharnier}.splitpen.${waar}`)!;
          expect(k.groep).toBe(GROEP_SPLITPEN);
          expect([r3((k.min[0] + k.max[0]) / 2), r3((k.min[1] + k.max[1]) / 2)], k.id).toEqual([r3(punt[0]), r3(punt[1])]);
          expect([r3(k.max[0] - k.min[0]), r3(k.max[2] - k.min[2])], k.id).toEqual([8, 1.5]);
          // buiten op de arm: 3 lagen van 2 en het papier (2p + 2p)
          const lagen = r.blokken.filter((b) => arm.blokken.includes(b.id));
          const buiten = punt[2] > 0 ? Math.max(...lagen.map((b) => b.max[2])) : Math.min(...lagen.map((b) => b.min[2]));
          expect(punt[2] > 0 ? k.min[2] : k.max[2], k.id).toBe(buiten);
          expect(arm.blokken).toContain(k.volgt);
        }
    expect(r.blokken.some((b) => b.groep === GROEP_SPLITPEN)).toBe(false);
    expect(splitpenBlokken(R("ladetoren"))).toEqual([]);
    // een dikkere splitpen: een grotere kop, binnen de arm van 15
    const dik = berekenTemplate(bouw(ONTWERPEN_3D.zwenk(), [[{ soort: "zwenk", splitpen: 8 }, ""]]));
    expect(r3(splitpenBlokken(dik)[0]!.max[0] - splitpenBlokken(dik)[0]!.min[0])).toBe(12);
  });

  it("in elke stand blijft elke kop op zijn draaipunt: die in de doos staat stil, die in de bak gaat met de bak mee (3D = kern)", () => {
    const r = R("zwenk");
    const koppen = splitpenBlokken(r);
    const { zet, plaats } = boomVan(r, koppen);
    for (const t of [0.25, 0.5, 1]) {
      const s = standBij(r, t);
      zet(s);
      const matrices = standMatrices(r, s);
      for (const k of koppen) {
        const arm = matrices.get(k.volgt!)!;
        expect(plaats(k.id), `${k.id} bij ${t}`).toEqual(matPunt(arm, k.min).map(r3));
        const bak = k.id.startsWith("zwenkLinks") ? "zwenkLinks~A" : "zwenkRechts~A";
        const b = r.blokken.find((x) => x.id === bak)!;
        const weg = matPunt(matrices.get(bak)!, b.min).map((x, i) => x - b.min[i]!);
        const midden = (m: Vec3) => [(k.min[0] + k.max[0]) / 2, (k.min[1] + k.max[1]) / 2].map((x, i) => r3(matPunt(arm, [(k.min[0] + k.max[0]) / 2, (k.min[1] + k.max[1]) / 2, k.min[2]])[i]! - x - m[i]!));
        expect(midden(k.id.endsWith(".doos") ? [0, 0, 0] : (weg as Vec3)), `${k.id} bij ${t}`).toEqual([0, 0]);
      }
    }
  });
});

describe("SI1–SI3: de sierkeuzes staan als blokken in 3D", () => {
  it("de vulling, de vier voetjes en het bord van het etiketvak (met zijn venster) zijn blokken van de kern; de doos staat op de voetjes", () => {
    for (const n of ["sier", "zwenk-sier"] as const) {
      const r = R(n);
      const groep = (g: string) => r.blokken.filter((b) => b.groep === g);
      expect(groep(GROEP_VULLING).length, n).toBe(1);
      expect(groep(GROEP_VOETJE).length, n).toBe(12);
      expect(groep(GROEP_ETIKET).length, n).toBeGreaterThanOrEqual(1);
      // SI2: de voetjes steken 3 × 2 = 6 onder de doos uit (de bodem van de doos blijft op y = 0); al het andere ligt daarboven
      expect(Math.min(...groep(GROEP_VOETJE).map((b) => b.min[1])), n).toBe(-6);
      expect(Math.max(...groep(GROEP_VOETJE).map((b) => b.max[1])), n).toBe(0);
      expect(Math.min(...r.blokken.filter((b) => b.groep !== GROEP_VOETJE).map((b) => b.min[1])), n).toBeGreaterThanOrEqual(0);
    }
    // SI1: de vulling van de klep op de zwenkbak beweegt met de klep mee (zij volgt haar plaat), in 3D en in de kern
    const r = R("zwenk-sier");
    const vulling = r.blokken.find((b) => b.groep === GROEP_VULLING)!;
    const { zet, plaats } = boomVan(r);
    const s = standBij(r, 1);
    zet(s);
    expect(plaats(vulling.id)).toEqual(matPunt(standMatrices(r, s).get(vulling.id)!, vulling.min).map(r3));
    expect(plaats(vulling.id)).not.toEqual(vulling.min.map(r3));
  });
});

describe("MG22, MU41: de magneten van een ladevanger in een gedraaide romp", () => {
  const gevallen: [string, () => Ontwerp][] = [
    ["ladetoren, de linker en de rechter romp (een halve slag gedraaid)", ONTWERPEN_3D["ladetoren-vangers"]],
    ["toren, bak 1 (scharnierhoek achter)", ONTWERPEN_3D["toren-deksel"]],
    ["toren, bak 1 met de scharnierhoek voor (het spiegelbeeld)", () => ({ ...ONTWERPEN_3D["toren-deksel"](), parameters: { ...ONTWERPEN_3D["toren-deksel"]().parameters, hoek: { waarde: 1, bron: "gebruiker", status: "vastgezet" } } }) as Ontwerp],
    ["zwenkniveaus, een lade in de buitenwand van elke zwenkbak", () => bouw(ONTWERPEN_3D.zwenk(), [[{ soort: "lade", kant: "rechts" }, "zwenkRechts~0.0.0"], [{ soort: "magneet" }, "zwenkRechts~0.0.0"], [{ soort: "lade", kant: "links" }, "zwenkLinks~0.0.0"], [{ soort: "magneet" }, "zwenkLinks~0.0.0"]])],
  ];
  for (const [naam, maak] of gevallen) {
    it(`${naam}: elke magneet ligt in zijn plaat, vlak met het bord, en de twee van een paar liggen recht tegenover elkaar; open draaien zij met hun plaat mee`, () => {
      const r = berekenTemplate(maak());
      const vangers = r.vangers ?? [];
      expect(vangers.length).toBeGreaterThan(0);
      const blokken = vangerBlokken(r);
      expect(blokken).toHaveLength(vangers.reduce((s, v) => s + 2 * v.inLade.length, 0));
      vangers.forEach((v, i) => {
        const { a, h, d, naar } = vangerAssen(v);
        const wand = r.blokken.find((b) => b.id === v.wand)!;
        const lade = r.blokken.find((b) => b.id === v.lade)!;
        // `naar`: van de lade naar de wand (de assen draaien met de romp mee)
        expect(Math.sign((wand.min[d]! + wand.max[d]!) / 2 - (lade.min[d]! + lade.max[d]!) / 2), v.pad).toBe(naar);
        v.inLade.forEach((_, n) => {
          const inWand = blokken.find((b) => b.id === `vanger${i + 1}.${n + 1}`)!;
          const inLade = blokken.find((b) => b.id === `vanger${i + 1}.${n + 1}l`)!;
          for (const [m, plaat] of [[inWand, wand], [inLade, lade]] as const) {
            expect(m.volgt, m.id).toBe(plaat.id);
            for (const as of [0, 1, 2]) {
              expect(m.min[as]!, `${m.id} as ${as}`).toBeGreaterThanOrEqual(plaat.min[as]! - 1e-6);
              expect(m.max[as]!, `${m.id} as ${as}`).toBeLessThanOrEqual(plaat.max[as]! + 1e-6);
            }
          }
          // vlak met het bord aan de kant van de ander: de magneet in de wand naar de lade toe, die in de lade naar de wand
          expect(naar > 0 ? inWand.min[d] : inWand.max[d], inWand.id).toBe(naar > 0 ? wand.min[d] : wand.max[d]);
          expect(naar > 0 ? inLade.max[d] : inLade.min[d], inLade.id).toBe(naar > 0 ? lade.max[d] : lade.min[d]);
          // recht tegenover elkaar (MG2: ± 0,1 langs de wand; in de hoogte telt de speling van de lade)
          expect(Math.abs((inWand.min[a]! + inWand.max[a]!) / 2 - (inLade.min[a]! + inLade.max[a]!) / 2), `${inWand.id} langs`).toBeLessThanOrEqual(0.1);
          expect(Math.abs((inWand.min[h]! + inWand.max[h]!) / 2 - (inLade.min[h]! + inLade.max[h]!) / 2), `${inWand.id} hoog`).toBeLessThanOrEqual(0.2);
          // tussen de twee alleen de spleet tussen de wand en de lade (zij zitten niet in elkaar)
          const tussen = naar > 0 ? inWand.min[d]! - inLade.max[d]! : inLade.min[d]! - inWand.max[d]!;
          expect(tussen, `${inWand.id} tussen`).toBeGreaterThan(0);
          expect(tussen, `${inWand.id} tussen`).toBeLessThanOrEqual(1.5);
        });
      });
      // open: 3D zet elke magneet waar de kern zijn plaat zet (hij volgt zijn plaat; de lade uit haar romp, de romp open)
      const { zet, plaats } = boomVan(r, blokken);
      const s = standBij(r, 1);
      zet(s);
      const matrices = standMatrices(r, s);
      for (const m of blokken) expect(plaats(m.id), m.id).toEqual(matPunt(matrices.get(m.volgt!)!, m.min).map(r3));
    });
  }
});

describe("RP4, KB5, V577: de rode delen in 3D", () => {
  it("elk deel dat KB5 noemt, is een blok van het ontwerp (3D kleurt het rood); zonder botsing is niets rood", () => {
    const gelezen = leesOntwerp(readFileSync(`${MAP}/zwenk-valklep-knop.boxbuilder`, "utf8"));
    if (!gelezen.ok) throw new Error("zwenk-valklep-knop.boxbuilder opent niet");
    const r = berekenTemplate(gelezen.ontwerp);
    const botsingen = kb5Van(r)!;
    expect(botsingen.length).toBeGreaterThan(0);
    const rood = [...new Set(botsingen.flatMap((b) => [b.a, b.b]))];
    const ids = new Set(r.blokken.map((b) => b.id));
    expect(rood.every((id) => ids.has(id))).toBe(true);
    expect(rood).toContain("zwenkLinks~A");
    for (const n of ["toren-deksel", "toren-bakken", "ladetoren", "ladetoren-vangers", "zwenk", "zwenk-sier"] as const) expect(kb5Van(R(n)), n).toEqual([]);
    // zonder fasen loopt KB5 niet (de oude controle van H17.6 kleurt daar, zoals altijd)
    expect(kb5Van(R("toren"))).toBeNull();
    expect(kb5Van(R("sier"))).toBeNull();
  });
});
