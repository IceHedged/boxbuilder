// Ronde 0.9.3 (versie 0.9.4), stap C, deel C7 (MT50): O5-1, "BC2b per beeld" (V376, V390). Een beeld dat BC2 of BC2b
// niet haalt, telt alleen als zijn EIGEN beeld van achter (het volgende beeld van de stap, `vanAchter`, met dezelfde
// soort en groep) 60 % haalt. BC2 en BC2b blijven zoals ze zijn (G16, G22); de strengere regel is een eigen code, BC2c,
// buiten de gehashte lijst (de matrixhashes van de oude ontwerpen blijven gelijk). Wat BC2c in de oude ontwerpen vindt,
// staat met een getal in `BEKEND_094` (tests/fixtures/0.9.4/bekend-094.json) en in docs/0.9.4/o51-telling.md.
// De camera (O5-1, alleen `herzien`): O-093-12, "Steunen plaatsen" in een cel van 70 hoog, maat groot: 59 % in de camera
// van de groep als de geest afdekt; met de regel ten minste 60 %.
import { existsSync, readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { BC, BC_EXTRA, bc2, bc2b, bc2c, BC2C } from "../src/boxbuilder/kern/instructie/controle";
import { nieuwBeeld, type Beeld, type BeeldDeel, type Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakGeesten } from "../src/boxbuilder/kern/instructie/camera";
import { KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import { BEELDPROEF } from "../src/boxbuilder/kern/instructie/proef";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { metZichtGeheugen } from "../src/boxbuilder/kern/instructie/raster";
import { BEKEND_094, BEKEND_094_PAD, CONTROLES, matrixHash, proef, schaal, splitsBc2c } from "./helpers/composities";

const doos = (id: string, min: Vec3, max: Vec3): Blok3D => ({ id, code: id, groep: "bak", materiaal: "karton", min, max });
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest", geest = false): BeeldDeel => ({ blok: b, rol, ...(geest ? { geest: true } : {}) });
const beeld = (x: Partial<Beeld> = {}, i = 0): Beeld => nieuwBeeld(1, i, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "bak", zin: { sleutel: "z" + i }, ...x });
const model = (...b: Beeld[]): Beeldmodel => ({ kaart: "t", template: "o2", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [], stappen: [{ nummer: 1, id: "s", kop: { sleutel: "k" }, nodig: { karton: [], papier: [], hulp: [] }, beelden: b }] });

// de kijker staat op (+1, +1, +1): een doos bij de kijker dekt de doos achter hem
const achter = doos("A", [0, 0, 0], [10, 10, 10]);
const voor = doos("V", [12, 0, 12], [40, 30, 40]);
/** BC2 haalt het (de geest is doorzichtig), BC2b niet (de geest dekt af). */
const afgedekt = (i: number, x: Partial<Beeld> = {}) => beeld({ delen: [deel(achter, "actie"), deel(voor, "rest", true)], ...x }, i);
/** BC2 en BC2b halen het niet: de doos ervoor is geen geest. */
const dicht = (i: number, x: Partial<Beeld> = {}) => beeld({ delen: [deel(achter, "actie"), deel(voor, "rest")], ...x }, i);
/** Een goed beeld van achter: alleen het actiedeel. */
const vanAchter = (i: number, x: Partial<Beeld> = {}) => beeld({ delen: [deel(achter, "actie")], camera: "boven-achter-links", vanAchter: true, ...x }, i);

describe("O5-1, V390: BC2c, alleen het eigen beeld van achter telt", () => {
  it("het eigen beeld van achter (het volgende, zelfde soort en groep) maakt het goed: BC2b en BC2c leeg", () => {
    const m = model(afgedekt(0), vanAchter(1));
    expect(bc2b(m)).toEqual([]);
    expect(bc2c(m)).toEqual([]);
  });
  it("een beeld van achter vóór het beeld: BC2b keurt goed (oude regel), BC2c meldt het", () => {
    const m = model(vanAchter(0), afgedekt(1));
    expect(bc2b(m)).toEqual([]);
    expect(bc2c(m)).toHaveLength(1);
    expect(bc2c(m)[0]).toMatch(/^beeld 1b: \d+ % zichtbaar als de geest afdekt; geen eigen beeld van achter/);
  });
  it("het volgende beeld van achter hoort bij een andere groep of een andere soort: BC2c meldt het", () => {
    expect(bc2b(model(afgedekt(0), vanAchter(1, { groep: "deksel" })))).toEqual([]);
    expect(bc2c(model(afgedekt(0), vanAchter(1, { groep: "deksel" })))).toHaveLength(1);
    // (een beeld van achter van een andere soort telde ook vroeger niet: BC2b meldt het, BC2c niet nog eens)
    expect(bc2b(model(afgedekt(0), vanAchter(1, { soort: "lijmen" })))).toHaveLength(1);
    expect(bc2c(model(afgedekt(0), vanAchter(1, { soort: "lijmen" })))).toEqual([]);
    expect(bc2b(model(vanAchter(0), afgedekt(1), vanAchter(2, { soort: "lijmen" })))).toEqual([]);
    expect(bc2c(model(vanAchter(0), afgedekt(1), vanAchter(2, { soort: "lijmen" }))).map((f) => f.split(":")[0])).toEqual(["beeld 1b"]);
  });
  it("een beeld van achter verder in de stap (niet direct erna): BC2c meldt het", () => {
    const m = model(afgedekt(0), beeld({ delen: [deel(achter, "actie")] }, 1), vanAchter(2));
    expect(bc2b(m)).toEqual([]);
    expect(bc2c(m).map((f) => f.split(":")[0])).toEqual(["beeld 1a"]);
  });
  it("BC2 (de geest doorzichtig): een vreemd beeld van achter telt niet meer", () => {
    const m = model(vanAchter(0), dicht(1));
    expect(bc2(m)).toEqual([]);
    expect(bc2c(m)).toHaveLength(1);
    expect(bc2c(m)[0]).toMatch(/^beeld 1b: \d+ % zichtbaar; geen eigen beeld van achter/);
    expect(bc2c(model(dicht(0), vanAchter(1)))).toEqual([]);
  });
  it("BC2 blijft ook de beelden van achter beoordelen: een slecht beeld van achter, gered door een ander", () => {
    const m = model(vanAchter(0), vanAchter(1, { delen: [deel(achter, "actie"), deel(voor, "rest")], camera: "boven-voor-rechts" }));
    expect(bc2(m)).toEqual([]);
    expect(bc2c(m).map((f) => f.split(":")[0])).toEqual(["beeld 1b"]);
  });
  it("geen dubbele melding: wat BC2 of BC2b al meldt (geen enkel beeld van achter), meldt BC2c niet", () => {
    const m = model(afgedekt(0), dicht(1));
    expect(bc2(m)).toHaveLength(1);
    expect(bc2b(m)).toHaveLength(2);
    expect(bc2c(m)).toEqual([]);
  });
  it("een snijbeeld en een beeld zonder doel tellen niet (zoals BC2b)", () => {
    expect(bc2c(model(vanAchter(0), afgedekt(1, { soort: "snijden" })))).toEqual([]);
    expect(bc2c(model(vanAchter(0), beeld({ delen: [deel(achter), deel(voor, "rest", true)] }, 1)))).toEqual([]);
  });
});

describe("V390, G22: BC2c staat buiten de gehashte lijst", () => {
  it("BC2c is geen code van BC, BC_EXTRA, BEELDPROEF of CONTROLES", () => {
    expect(BC2C).toBe("BC2c");
    for (const lijst of [BC as readonly string[], BC_EXTRA as readonly string[], BEELDPROEF, CONTROLES]) expect(lijst).not.toContain(BC2C);
  });
  it("de matrixhash van een uitkomst verandert niet door een extra veld BC2c", () => {
    const leeg = Object.fromEntries(CONTROLES.map((c) => [c, [] as string[]]));
    expect(matrixHash("m", { ...leeg, BC2c: ["beeld 1a: 50 % zichtbaar"] })).toEqual(matrixHash("m", leeg));
  });
});

describe("V390, SD13: BC2c in het geheugen van het zicht van de beeldproef (haak `ook`)", () => {
  it("`ook` krijgt na de controles hetzelfde beeldmodel als `zie`, één keer; BC2c is daar gelijk aan BC2c los", () => {
    const gezien: Beeldmodel[] = [];
    const ook: Beeldmodel[] = [];
    let binnen: string[] = [];
    proef(
      // W1, RS3: de Lege basisdoos (de kleinste proef; het gaat om het mechanisme, niet om de bevindingen)
      { id: "leeg", kaart: "leeg", variant: "standaard", maak: () => voorbeeld("leeg") },
      (m) => gezien.push(m),
      (m) => {
        ook.push(m);
        binnen = bc2c(m);
      },
    );
    expect(gezien).toHaveLength(1);
    expect(ook).toEqual([gezien[0]]);
    expect(ook[0]).toBe(gezien[0]);
    expect(binnen).toEqual(metZichtGeheugen(() => bc2c(gezien[0]!)));
  });
});

describe("V376, V390: BEKEND_094, de telling van BC2c in de oude ontwerpen", () => {
  it("de lijst staat in een eigen bestand; elk ontwerp met de beelden en het aantal", () => {
    expect(existsSync(BEKEND_094_PAD)).toBe(true);
    const ids = Object.keys(BEKEND_094);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const b = BEKEND_094[id]!;
      expect(b.aantal, id).toBe(b.beelden.length);
      expect(b.beelden.every((x) => /^\d+[a-z]+$/.test(x)), id).toBe(true);
    }
  });
  it("het totaal in docs/0.9.4/o51-telling.md is de som van de lijst; elk ontwerp staat erin", () => {
    const telling = readFileSync("docs/0.9.4/o51-telling.md", "utf8");
    const totaal = Object.values(BEKEND_094).reduce((s, b) => s + b.aantal, 0);
    expect(telling).toContain(`BC2c: ${totaal} bevindingen in ${Object.keys(BEKEND_094).length} ontwerpen`);
    for (const id of Object.keys(BEKEND_094)) expect(telling, id).toContain(`| ${id} |`);
  });
  it("splitsBc2c: binnen de bekende beelden en het aantal is bekend; meer, of een ander beeld, telt (rood)", () => {
    const [id, b] = Object.entries(BEKEND_094)[0]!;
    const lijst = b.beelden.map((x) => `beeld ${x}: 40 % zichtbaar als de geest afdekt; geen eigen beeld van achter`);
    expect(splitsBc2c(id, lijst)).toEqual({ rest: [], bekend: lijst.length });
    expect(splitsBc2c(id, [...lijst, "beeld 99z: 1 % zichtbaar"]).rest).toHaveLength(lijst.length + 1);
    expect(splitsBc2c("bestaat-niet@standaard", lijst)).toEqual({ rest: lijst, bekend: 0 });
    expect(splitsBc2c("bestaat-niet@standaard", [])).toEqual({ rest: [], bekend: 0 });
  });
});

describe("O5-1, O-093-12: de camera op de meting van BC2b (alleen herzien)", () => {
  // de kaart "Doos met luikjes" (dekDeurWand) met hoogte 70, in de maat groot (× 1,3), zoals bij stap F van 0.9.3
  let m: Beeldmodel;
  beforeAll(() => {
    const o = voorbeeld("dekDeurWand");
    o.parameters = { ...o.parameters, Hi: { ...o.parameters.Hi!, waarde: 70 } };
    const g = schaal(o, 1.3);
    m = maakBeeldmodel(g, berekenTemplate(g)).model;
  }, 20000);
  const steunen = () => m.stappen.filter((s) => s.id.startsWith("samen.steunenPlaatsen."));
  it("'Steunen plaatsen': geen beeld onder 60 % als de geest afdekt (BC2b, BC2c)", () => {
    expect(steunen().length).toBeGreaterThan(0);
    const nummers = new Set(steunen().map((s) => s.nummer));
    const inStap = (f: string) => nummers.has(Number(/^beeld (\d+)/.exec(f)?.[1]));
    expect(bc2b(m).filter(inStap)).toEqual([]);
    expect(bc2c(m).filter(inStap)).toEqual([]);
  });
  it("het beeld dat de steun plaatst kiest een andere camera dan die van de groep (was 59 %)", () => {
    const s = steunen().find((x) => x.beelden.some((b) => !b.vanAchter && b.camera !== x.beelden[0]!.camera));
    expect(s, "een beeld met een eigen camera").toBeDefined();
    const b = s!.beelden.find((x) => !x.vanAchter && x.camera !== s!.beelden[0]!.camera)!;
    expect(b.soort).toBe("plaatsen");
    expect(bc2b({ ...m, stappen: [{ ...s!, beelden: [b] }] })).toEqual([]);
    // het geval van O-093-12 zelf: in de camera van de groep (met de geesten van die camera, zoals camera.ts meet)
    // haalt dit beeld als de geest afdekt 59 % (geen 60 %)
    const kopie: Beeld = { ...b, camera: s!.beelden[0]!.camera, delen: b.delen.map(({ geest: _g, vol, doorsnede: _d, ...d }) => ({ ...d, blok: vol ?? d.blok })), papier: b.papier.map(({ geest: _g, ...p }) => ({ ...p })) };
    maakGeesten(kopie, 90, !!kopie.inBak);
    const inGroep = bc2b({ ...m, stappen: [{ ...s!, beelden: [kopie] }] });
    expect(inGroep).toHaveLength(1);
    // (0.9.7, V742: 58 %; het papier op de afgesneden wand gaat mee met de snede)
    expect(inGroep[0]).toMatch(/: 58 % zichtbaar als de geest afdekt$/);
  });
});
