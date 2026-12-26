// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, groep M (27.33, 27.34):
// O-097-1 (V693; antwoord 9a, V664: V406 "geen algemene regel voor de camera met zicht" is omgedraaid).
// Een beeld van een modulaire doos dat BC2c niet haalt (onder 60 % als de geest afdekt, en alleen goedgekeurd omdat een
// ander beeld van achter in de stap 60 % haalt), krijgt in elke stap zijn eigen zicht, niet alleen in een helft van een toren:
// - de camera waarin het doel voor ten minste 60 % te zien is (er komt geen beeld bij);
// - laat geen camera alle panelen zien (twee evenwijdige wanden), dan zijn eigen beeld van achter met de panelen die het
//   beeld zelf niet laat zien (V620, `vouwenAchter`).
// Wat uit geen camera te zien is (een omslag onder de bodem, een omslag binnen in een omgekeerde bak) blijft zoals het was
// en staat nog in `BEKEND_094`: 19 bevindingen in 12 ontwerpen (was 38 in 14). De getallen zijn gemeten vóór en na het herstel
// (docs/changelog/0.9.7-omzetten.md, stap C1, pakket P7).
import { beforeAll, describe, expect, it } from "vitest";
import { maakGeesten } from "../src/boxbuilder/kern/instructie/camera";
import { bc2b, bc2c } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { BEKEND_090, BEKEND_091, BEKEND_092, BEKEND_094, gereedschapReeksen086, matrix092Materiaal, splitsBc2c } from "./helpers/composities";

type Stap = Beeldmodel["stappen"][number];
const model = (c: { maak: () => Parameters<typeof berekenTemplate>[0] }): Beeldmodel => {
  const o = c.maak();
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};
const bakBuiten = (m: Beeldmodel): Stap => m.stappen.find((s) => s.id === "bak.buiten:bak.buiten")!;
/** De bevindingen van BC2c in één stap, als beeld-id's. */
const bc2cIn = (m: Beeldmodel, s: Stap) => bc2c(m).filter((f) => f.startsWith(`beeld ${s.nummer}`)).map((f) => /^beeld (\w+):/.exec(f)![1]!);
/** Hetzelfde beeld in een andere camera, met de geesten van die camera (zoals camera.ts meet): wat BC2b dan vindt. */
const inCamera = (m: Beeldmodel, s: Stap, b: Beeld, camera: Beeld["camera"]) => {
  const kopie: Beeld = { ...b, camera, delen: b.delen.map(({ geest: _g, vol, doorsnede: _d, ...d }) => ({ ...d, blok: vol ?? d.blok })), papier: b.papier.map(({ geest: _g, ...p }) => ({ ...p })) };
  maakGeesten(kopie, 90, !!kopie.inBak);
  return bc2b({ ...m, stappen: [{ ...s, beelden: [kopie] }] });
};

describe("O-097-1 (V693): de camera met zicht in 'bak buiten bekleden' (`modulair-mat-003@groot`)", () => {
  const ID = "modulair-mat-003@groot";
  let m: Beeldmodel;
  let s: Stap;
  beforeAll(() => {
    m = model(matrix092Materiaal().find((c) => c.id === ID)!);
    s = bakBuiten(m);
  }, 30000);
  it("de strook om de vierde wand kiest de camera van achter-links; er komt geen beeld bij (8 beelden)", () => {
    expect(s.beelden.map((b) => `${b.letter}${b.vanAchter ? "*" : ""}:${b.soort}`)).toEqual(["a:lijmen", "b:plaatsen", "c:vouwen", "d*:vouwen", "e:vouwen", "f:vouwen", "g:vouwen", "h:vouwen"]);
    const g = s.beelden[6]!;
    expect(g.zin).toMatchObject({ sleutel: "beeld.strookWand", waarden: { n: 4 } });
    expect(g.camera).toBe("boven-achter-links");
    // de andere beelden van de groep houden hun camera (G22)
    expect(["a", "b", "c", "e", "f", "h"].map((l) => s.beelden.find((b) => b.letter === l)!.camera)).toEqual(Array(6).fill("boven-voor-rechts"));
  });
  it("in de camera van de groep was de wand voor 15 % te zien als de geest afdekt; nu haalt het beeld BC2b zelf", () => {
    const g = s.beelden[6]!;
    const oud = inCamera(m, s, g, "boven-voor-rechts");
    expect(oud).toHaveLength(1);
    expect(oud[0]).toMatch(/^beeld \d+g: 15 % zichtbaar als de geest afdekt$/);
    expect(bc2b({ ...m, stappen: [{ ...s, beelden: [g] }] })).toEqual([]);
  });
  it("BC2c in deze stap: alleen nog 3h (de omslagen binnen en onder: uit geen camera te zien); dat staat in BEKEND_094", () => {
    expect(bc2cIn(m, s)).toEqual(["3h"]);
    expect(s.beelden[7]!.zin.sleutel).toBe("beeld.omslagBinnenOpening");
    expect(BEKEND_094[ID]).toEqual({ code: "BC2c", beelden: ["3h"], aantal: 1 });
    expect(splitsBc2c(ID, bc2c(m))).toEqual({ rest: [], bekend: 1 });
    // geen camera haalt 60 % voor 3h: het beeld blijft zoals het was
    const h = s.beelden[7]!;
    for (const k of ["boven-voor-rechts", "boven-voor-links", "boven-achter-rechts", "boven-achter-links"] as const) expect(inCamera(m, s, h, k), k).toHaveLength(1);
  });
});

describe("O-097-1 (V693), V620: twee evenwijdige wanden krijgen een eigen beeld van achter (`modulair-reeks086-140@klein`)", () => {
  const ID = "modulair-reeks086-140@klein";
  let m: Beeldmodel;
  let s: Stap;
  beforeAll(() => {
    m = model(gereedschapReeksen086().find((c) => c.id === ID)!);
    s = bakBuiten(m);
  }, 30000);
  it("'band om de hoek': beeld c toont de wand voor, zijn eigen beeld d (van achter) de wand achter; 16 beelden (was 15)", () => {
    expect(s.beelden).toHaveLength(16);
    const [c, d] = [s.beelden[2]!, s.beelden[3]!];
    expect([c.zin.sleutel, c.soort, c.camera, !!c.vanAchter]).toEqual(["beeld.bandOmHoek", "vouwen", "boven-voor-rechts", false]);
    expect([d.zin.sleutel, d.soort, d.camera, d.vanAchter, d.groep === c.groep]).toEqual(["beeld.bandOmHoek", "vouwen", "boven-achter-links", true, true]);
    // c vouwt twee panelen (z = 62 en z = −62); d alleen het paneel dat c niet laat zien
    const actie = (b: Beeld) => b.papier.filter((p) => p.actie).map((p) => Math.round(p.punten[0]![2]));
    expect(actie(c).sort((x, y) => x - y)).toEqual([-62, 62]);
    expect(actie(d)).toEqual([-62]);
    expect(bc2b({ ...m, stappen: [{ ...s, beelden: [d] }] })).toEqual([]);
  });
  it("BC2c in deze stap: 10c is weg (was 39 %); 4 blijven (een omslag onder de bodem, de omslagen in een opening)", () => {
    expect(bc2cIn(m, s)).toEqual(["10e", "10i", "10n", "10p"]);
    expect(BEKEND_094[ID]).toEqual({ code: "BC2c", beelden: ["10e", "10i", "10n", "10p"], aantal: 4 });
    expect(splitsBc2c(ID, bc2c(m))).toEqual({ rest: [], bekend: 4 });
  });
});

describe("HZ5n, O-097-1: de vier lijsten na pakket P7", () => {
  it("BEKEND_090, _091 en _092 zijn leeg; BEKEND_094: 12 ontwerpen met 19 × BC2c (was 14 met 38)", () => {
    expect(BEKEND_090).toEqual({});
    expect(BEKEND_091).toEqual({});
    expect(BEKEND_092).toEqual({});
    const b = Object.entries(BEKEND_094);
    expect(b).toHaveLength(12);
    expect(b.reduce((t, [, x]) => t + x.aantal, 0)).toBe(19);
    // twee ontwerpen zijn uit de lijst: bij het begin van pakket P7 vond BC2c daar niets meer (gemeten)
    for (const id of ["modulair-reeks086-022@klein", "modulair-reeks086-040@klein"]) expect(BEKEND_094[id], id).toBeUndefined();
    // de negen ontwerpen in de maat groot: elk nog één beeld, het laatste vouwbeeld van de strook
    const groot = b.filter(([id]) => id.endsWith("@groot"));
    expect(groot).toHaveLength(9);
    for (const [id, x] of groot) expect([x.aantal, /^\d+h$/.test(x.beelden[0]!)], id).toEqual([1, true]);
    // de Bakkentoren is een oude kaart: zij houdt haar twee beelden tot zij herzien en omgezet is (HZ2, stap C2 en C3)
    expect(BEKEND_094["bakkentoren@standaard"]).toEqual({ code: "BC2c", beelden: ["6d", "6i"], aantal: 2 });
  });
});
