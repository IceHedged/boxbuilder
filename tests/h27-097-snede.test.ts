// Regeldocument H27.34, V756 (0.9.7, stap C2; KH5a, BC19): de snede van een lage wand blijft boven de bodem uit, zodat het vel van
// deze stap (dat op de bodem begint) niet helemaal verdwijnt. Gevonden met de matrix: modulair-mat-059@klein (lade van 4 mm karton).
import { describe, expect, it } from "vitest";
import { neemSnedeOver, snijAf } from "../src/boxbuilder/kern/instructie/camera";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";

type Blok = Beeld["delen"][number]["blok"];
const wand = (h: number): Blok => ({ id: "LV1", code: "LV1", groep: "lade", materiaal: "karton", min: [0, 0, 0], max: [4, h, 40] }) as unknown as Blok;
/** Een beeld met één afgesneden wand (35,5 hoog, zoals in het ontwerp) en een vel dat op hoogte `voet` begint. */
const beeld = (voet: number, metDoel = true): Beeld => {
  const vol = wand(35.5);
  return {
    snedeAls: "volgende",
    delen: [{ blok: snijAf(vol), vol, doorsnede: true }],
    papier: [{ id: "P14:p1", punten: [[4, voet, 0], [4, voet + 18, 0], [4, voet + 18, 40], [4, voet, 40]], ...(metDoel ? { doel: ["LV1"] } : {}) }],
  } as unknown as Beeld;
};
const na = (b: Beeld) => (neemSnedeOver([b], true), { hoog: b.delen[0]!.blok.max[1], papier: b.papier.map((p) => [Math.min(...p.punten.map((q) => q[1])), Math.max(...p.punten.map((q) => q[1]))]) });

describe("V756 (KH5a): de afgesneden wand komt boven de bodem uit", () => {
  it("een bodem van 4: de wand was 3,55 hoog en het vel verdween; nu 5 hoog, met 1 mm van het vel", () => {
    expect(snijAf(wand(35.5)).max[1]).toBeCloseTo(3.55, 6);
    const x = na(beeld(4));
    expect(x.hoog).toBeCloseTo(5, 6);
    expect(x.papier).toEqual([[4, 5]]);
  });
  it("een bodem van 2 (het gewone karton): niets verandert (3,55 hoog, het vel van 2 tot 3,55)", () => {
    const x = na(beeld(2));
    expect(x.hoog).toBeCloseTo(3.55, 6);
    expect(x.papier[0]![1]).toBeCloseTo(3.55, 6);
  });
  it("papier dat hoger op de wand begint, of papier van een eerdere stap, verhoogt de snede niet", () => {
    expect(na(beeld(12))).toEqual({ hoog: snijAf(wand(35.5)).max[1], papier: [] });
    expect(na(beeld(4, false))).toEqual({ hoog: snijAf(wand(35.5)).max[1], papier: [] });
  });
});
