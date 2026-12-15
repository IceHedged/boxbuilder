// H29.9, SV11 h (hotfix 0.9.1, MT53): de as "uitsnede uit SVG" in de matrix, paarsgewijs. Licht: de reeks zelf en de
// invarianten per ontwerp. De volledige proef (beeldmodel, alle beeldcontroles, de matrixhash):
// tests/h27-matrix.zwaar.test.ts (`npm run test:matrix`).
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { leesSvgPad } from "../src/boxbuilder/kern/svgpad";
import { BEKEND_091, matrix091Svg, MATRIX091_ASSEN, paarsgewijs086, paarsgewijs091, proefLicht, telling } from "./helpers/composities";
import { SVG_VORMEN } from "./helpers/svg-vormen";

describe("SV11 h: de uitsnede uit SVG paarsgewijs", () => {
  const combinaties = paarsgewijs091();
  const reeks = matrix091Svg();

  it("de assen: maat, basis, vakken, plaats van de inzet, de vorm (6 eigen tekeningen), de grootte en de draai", () => {
    expect(Object.keys(MATRIX091_ASSEN)).toEqual(["maat", "basis", "vakken", "plaats", "vorm", "grootte", "draai"]);
    expect(MATRIX091_ASSEN.vorm).toEqual(["kruis", "sleutel", "ellips", "hart", "transform", "ster"]);
    // elke vorm wordt gelezen (SV1–SV4): rechte lijnen, A, Q, C en S, zonder eenheid, px met transformaties
    for (const v of MATRIX091_ASSEN.vorm) expect(leesSvgPad(SVG_VORMEN[v]).ok, v).toBe(true);
  });

  it("27 combinaties; elk paar waarden van twee assen komt voor", () => {
    expect(combinaties).toHaveLength(27);
    const assen = Object.keys(MATRIX091_ASSEN) as (keyof typeof MATRIX091_ASSEN)[];
    const mist: string[] = [];
    for (let i = 0; i < assen.length; i++)
      for (let j = i + 1; j < assen.length; j++)
        for (const x of MATRIX091_ASSEN[assen[i]!]) for (const y of MATRIX091_ASSEN[assen[j]!]) if (!combinaties.some((c) => c[assen[i]!] === x && c[assen[j]!] === y)) mist.push(`${assen[i]}=${x} × ${assen[j]}=${y}`);
    expect(mist).toEqual([]);
  });

  it("de oudere reeksen zijn niet veranderd (de vaste seed van MT12)", () => {
    expect(createHash("md5").update(JSON.stringify(paarsgewijs086())).digest("hex")).toBe("ab31533e1c9af024c88c1a154ff318b0");
  });

  it("24 ontwerpen: 3 combinaties weigert het gereedschap (een gedraaide vorm past niet in het plateau, IZ15)", () => {
    expect(reeks).toHaveLength(24);
    expect(new Set(reeks.map((c) => c.id)).size).toBe(24);
    for (const c of reeks) expect(c.kaart).toMatch(/^modulair-svg-\d{3}$/);
    const weg = combinaties.filter((_, i) => !reeks.some((c) => c.kaart === `modulair-svg-${String(i + 1).padStart(3, "0")}`));
    expect(weg.map((c) => [c.vorm, c.draai])).toEqual([["ellips", "30"], ["sleutel", "30"], ["sleutel", "30"]]);
    // elke vorm doet mee
    for (const v of MATRIX091_ASSEN.vorm) expect(reeks.some((c) => c.combinatie.vorm === v), v).toBe(true);
  });

  it("elk ontwerp heeft een inzet met één veelhoek uit SVG (SV8: naam en bron)", () => {
    for (const c of reeks) {
      const o = c.maak();
      const tekst = JSON.stringify(o.modulair);
      expect(tekst, c.id).toContain('"bron":"svg"');
      expect(tekst, c.id).toContain(`"naam":"${c.combinatie.vorm}"`);
    }
  });

  it("V294: BEKEND_091 noemt alleen twee ontwerpen van deze reeks, elk met BC39 in één beeld", () => {
    expect(BEKEND_091).toEqual({ "modulair-svg-009@standaard": { code: "BC39", beeld: "10b", aantal: 4 }, "modulair-svg-010@standaard": { code: "BC39", beeld: "8b", aantal: 3 } });
    for (const id of Object.keys(BEKEND_091)) expect(reeks.some((c) => c.id === id), id).toBe(true);
  });

  for (const c of reeks) {
    it(`${c.id}: rekent zonder fout en houdt de invarianten`, () => {
      const t = telling(proefLicht(c).fouten);
      expect(Object.entries(t).filter(([, n]) => n > 0)).toEqual([]);
    });
  }
});
