// H5: indeling op het vel (rechthoeken, twee oriëntaties, looprichting, tussenruimte, hoeken van een kruis).
import { describe, expect, it } from "vitest";
import { deelIn, draai, oriëntaties, speling, type Plaatsing, type TePlaatsen, type VelMaat } from "../src/boxbuilder/kern/indeling";

const overlapt = (a: Plaatsing, b: Plaatsing, g: number) =>
  a.vel === b.vel &&
  a.x < b.x + b.b + g - 1e-9 &&
  b.x < a.x + a.b + g - 1e-9 &&
  a.y < b.y + b.h + g - 1e-9 &&
  b.y < a.y + a.h + g - 1e-9;

function controleer(delen: TePlaatsen[], vellen: VelMaat[], g = 2) {
  const res = deelIn(delen, vellen, g);
  for (const p of res.plaatsingen) {
    const vel = vellen[p.vel]!;
    expect(p.x).toBeGreaterThanOrEqual(0);
    expect(p.y).toBeGreaterThanOrEqual(0);
    expect(p.x + p.b).toBeLessThanOrEqual(vel.breedte + 1e-9);
    expect(p.y + p.h).toBeLessThanOrEqual(vel.hoogte + 1e-9);
  }
  return res;
}

describe("H5 indeling", () => {
  it("één deel past precies: tegen de linker- en bovenrand, speling 0", () => {
    const res = controleer([{ id: "a", b: 100, h: 50, looprichting: null }], [{ breedte: 100, hoogte: 50 }]);
    expect(res.gelukt).toBe(true);
    expect(res.plaatsingen[0]).toMatchObject({ x: 0, y: 0, gedraaid: false });
    expect(speling(res, { breedte: 100, hoogte: 50 }, 0)).toBe(0);
  });

  it("past alleen gedraaid", () => {
    const res = controleer([{ id: "a", b: 50, h: 100, looprichting: null }], [{ breedte: 100, hoogte: 60 }]);
    expect(res.plaatsingen[0]).toMatchObject({ gedraaid: true, b: 100, h: 50 });
  });

  it("H5, A11: looprichting van vel en deel moeten gelijk lopen", () => {
    const deel: TePlaatsen = { id: "a", b: 50, h: 100, looprichting: "y" };
    expect(oriëntaties(deel, { breedte: 200, hoogte: 200, looprichting: "hoogte" })).toEqual([false]);
    expect(oriëntaties(deel, { breedte: 200, hoogte: 200, looprichting: "breedte" })).toEqual([true]);
    expect(oriëntaties(deel, { breedte: 200, hoogte: 200 })).toEqual([false, true]);
    // past alleen gedraaid, maar de looprichting verbiedt dat
    const res = deelIn([deel], [{ breedte: 100, hoogte: 60, looprichting: "hoogte" }]);
    expect(res.gelukt).toBe(false);
  });

  it("H5: tussenruimte 2 mm tussen delen, niet aan de velrand", () => {
    const delen = [
      { id: "a", b: 49, h: 30, looprichting: null },
      { id: "b", b: 49, h: 30, looprichting: null },
    ];
    expect(deelIn(delen, [{ breedte: 100, hoogte: 30 }], 2).gelukt).toBe(true);
    expect(deelIn(delen, [{ breedte: 99, hoogte: 30 }], 2).gelukt).toBe(false);
    expect(deelIn(delen, [{ breedte: 99, hoogte: 30 }], 1).gelukt).toBe(true);
  });

  it("geen overlap, ook met veel delen en meer vellen", () => {
    const delen: TePlaatsen[] = Array.from({ length: 14 }, (_, i) => ({
      id: `d${i}`,
      b: 20 + ((i * 37) % 60),
      h: 15 + ((i * 23) % 50),
      looprichting: null,
    }));
    const vellen = [
      { breedte: 150, hoogte: 120 },
      { breedte: 150, hoogte: 120 },
      { breedte: 150, hoogte: 120 },
    ];
    const res = controleer(delen, vellen);
    expect(res.gelukt).toBe(true);
    for (const a of res.plaatsingen) for (const b of res.plaatsingen) if (a !== b) expect(overlapt(a, b, 2)).toBe(false);
  });

  it("H5: klein deel in de vrije hoek van een kruis", () => {
    const kruis: TePlaatsen = {
      id: "kruis",
      b: 200,
      h: 150,
      looprichting: null,
      vrij: [{ x: 0, y: 0, b: 50, h: 50 }],
    };
    const klein: TePlaatsen = { id: "klein", b: 40, h: 40, looprichting: null };
    const res = controleer([kruis, klein], [{ breedte: 200, hoogte: 150 }]);
    expect(res.gelukt).toBe(true);
    expect(res.plaatsingen.find((p) => p.id === "klein")).toMatchObject({ x: 0, y: 0 });
  });

  it("vrije hoek draait mee met het deel", () => {
    expect(draai({ x: 0, y: 0, b: 50, h: 20 }, 150)).toEqual({ x: 130, y: 0, b: 20, h: 50 });
  });
});
