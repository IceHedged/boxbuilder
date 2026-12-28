// V1007 (0.9.7, na STOP 3, het samenvoegen; hoort bij antwoord 10a: V1000 en V1001; KP4, SC6, KH5, BC2b, BC3x, BC22, BC31): wat de volle
// matrix vond toen de pakketten A, B en C samen waren.
import { describe, expect, it } from "vitest";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { bc2b, bc31 } from "../src/boxbuilder/kern/instructie/controle";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities, matrix087Module, matrix092Materiaal, matrix094VrijeVorm, proefNieuw } from "./helpers/composities";
import { matrix096Vormen } from "./helpers/matrix-096";
import { maakBeeldmodel } from "./helpers/eens";
import { schotflapFouten } from "./helpers/schotflap";

const alle = [...composities(), ...matrix087Module(), ...matrix092Materiaal(), ...matrix094VrijeVorm(), ...matrix096Vormen()];
const geval = (id: string) => alle.find((c) => c.id === id)!;
const model = (id: string): Beeldmodel => {
  const o = geval(id).maak();
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};
const met = (m: Beeldmodel, zin: string) => m.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === zin);

describe("V1007: de flappen kiezen hun eigen zicht (KH5, BC2b)", () => {
  it("doos met klep (mat-048): de flappen om de kopse kant zijn te zien", () => {
    const m = model("modulair-mat-048@standaard");
    const beelden = met(m, "beeld.flappenKops");
    expect(beelden.length).toBeGreaterThan(0);
    for (const b of beelden) expect(bc2b(m).filter((f) => f.startsWith(`beeld ${b.id}:`)), b.id).toEqual([]);
  }, 60000);
  it("Molenwiek groot: niet meer meldingen van BC2b dan vóór V993 (9)", () => {
    expect(bc2b(model("d6@groot")).length).toBeLessThanOrEqual(9);
  }, 60000);
});

describe("V1007: een plaat uit stukken (V398) is één plaat", () => {
  it('schot met een vrij gat (vv-011 klein): "Leg SO1 plat op het vel", en het staat niet op een randje van een halve mm (BC31)', () => {
    const m = model("modulair-vv-011@klein");
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.plaatOpVel" && x.delen.some((d) => d.rol === "actie" && d.blok.stuk));
    expect(zinTekst(teksten("nl"), b!.zin)).toBe("Leg SO1 plat op het vel, tussen de vouwlijnen (vel P3).");
    expect(zinTekst(teksten("en"), b!.zin)).toBe("Lay SO1 flat on the sheet, between the fold lines (sheet P3).");
    expect(bc31(m)).toEqual([]);
  }, 60000);
  it("is bijna de hele plaat een geest, dan ook haar laatste smalle stukjes (`stukVolgtPlaat`)", () => {
    const maat = (delen: Beeld["delen"]) => delen.reduce((n, { blok: z }) => n + [0, 1, 2].reduce((k, i) => k * (z.max[i]! - z.min[i]!), 1), 0);
    const fout: string[] = [];
    let gezien = 0;
    for (const b of model("modulair-vv-001@standaard").stappen.flatMap((s) => s.beelden)) {
      const stukken = b.delen.filter((d) => d.blok.stuk && d.blok.materiaal === "karton" && d.rol !== "actie");
      for (const stuk of new Set(stukken.map((d) => d.blok.stuk!))) {
        const delen = stukken.filter((d) => d.blok.stuk === stuk);
        const dicht = delen.filter((d) => !d.geest);
        if (dicht.length < delen.length) gezien++;
        if (dicht.length && dicht.length < delen.length && maat(dicht) < 0.1 * maat(delen)) fout.push(`beeld ${b.id}: ${stuk}`);
      }
    }
    expect(gezien).toBeGreaterThan(0);
    expect(fout).toEqual([]);
  }, 60000);
});

describe("V1007: een scharniersteun met een eigen dikte (3,5) en een steun met een tweede beeld van achter", () => {
  it.each(["modulair-mat-077@standaard", "modulair-mat-018@klein"])("%s: geen papier in het karton (BC3)", (id) => {
    expect(proefNieuw(geval(id)).fouten.BC3).toEqual([]);
  }, 60000);
  it("de rechter romp van vorm-047: het beeld van achter (KH4) hoort bij hetzelfde vel (schotflapFouten)", () => {
    const m = model("modulair-vorm-047@standaard");
    expect(m.stappen.some((s) => s.beelden.some((b) => b.vanAchter && b.zin.sleutel === "beeld.schotFlappen"))).toBe(true);
    expect(schotflapFouten(m)).toEqual([]);
  }, 60000);
});
