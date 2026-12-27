// Het zware deel van h27-097-camera-zicht.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { beforeAll, describe, expect, it } from "vitest";
import { bc2b, bc2c } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { BEKEND_094, gereedschapReeksen086, splitsBc2c } from "./helpers/composities";

type Stap = Beeldmodel["stappen"][number];
const model = (c: { maak: () => Parameters<typeof berekenTemplate>[0] }): Beeldmodel => {
  const o = c.maak();
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};
const bakBuiten = (m: Beeldmodel): Stap => m.stappen.find((s) => s.id === "bak.buiten:bak.buiten")!;
/** De bevindingen van BC2c in één stap, als beeld-id's. */
const bc2cIn = (m: Beeldmodel, s: Stap) => bc2c(m).filter((f) => f.startsWith(`beeld ${s.nummer}`)).map((f) => /^beeld (\w+):/.exec(f)![1]!);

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
