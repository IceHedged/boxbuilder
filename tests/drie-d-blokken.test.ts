// Bouwplan M3: het 3D-model volgt de maten (H1, H4).
import { describe, expect, it } from "vitest";
import { bouwBlokken, omhulling, type Blok3D } from "../src/boxbuilder/drie-d/blokken";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { voorbeeldOntwerp } from "./voorbeeld";

const groep = (blokken: Blok3D[], g: Blok3D["groep"]) => blokken.filter((b) => b.groep === g);

function overlapt(a: Blok3D, b: Blok3D): boolean {
  const EPS = 1e-9;
  return [0, 1, 2].every((i) => a.min[i]! < b.max[i]! - EPS && b.min[i]! < a.max[i]! - EPS);
}

describe("3D-blokken (bouwplan voorbeeld)", () => {
  const m = berekenMaten(voorbeeldOntwerp());
  const blokken = bouwBlokken(m);

  it("15 delen: A, 2B, 2C, binnenbodem, 2D, 2E, F, 2G, 2H", () => {
    expect(blokken).toHaveLength(15);
    expect(blokken.map((b) => b.id).sort()).toEqual(
      ["A", "B1", "B2", "C1", "C2", "binnenbodem", "D1", "D2", "E1", "E2", "F", "G1", "G2", "H1", "H2"].sort(),
    );
  });

  it("H1: buitenmaat bak 116 × 76 × 68", () => {
    const { min, max } = omhulling(groep(blokken, "bak"));
    expect([max[0] - min[0], max[2] - min[2], max[1] - min[1]]).toEqual([116, 76, 68]);
  });

  it("H4: buitenmaat deksel 116,5 × 76,5 × 18, rust op de bak", () => {
    const { min, max } = omhulling(groep(blokken, "deksel"));
    expect(max[0] - min[0]).toBeCloseTo(116.5, 9);
    expect(max[2] - min[2]).toBeCloseTo(76.5, 9);
    expect(max[1] - min[1]).toBeCloseTo(18, 9);
    expect(min[1]).toBe(68);
  });

  it("H4: kraag steekt u = 15 boven de wand uit", () => {
    const { max } = omhulling(groep(blokken, "kraag"));
    expect(max[1] - 68).toBeCloseTo(14.9, 9); // 78,5 afgerond naar beneden: 0,1 lager dan 15
  });

  it("H4: 1 mm ruimte tussen kraag en dekselplaat (binnenhoogte deksel = u + 1)", () => {
    const kraagTop = omhulling(groep(blokken, "kraag")).max[1];
    const F = blokken.find((b) => b.id === "F")!;
    expect(F.min[1] - kraagTop).toBeCloseTo(1.1, 9); // 1 + 0,1 door afronden kraag
  });

  it("geen enkel deel overlapt een ander", () => {
    for (let i = 0; i < blokken.length; i++) {
      for (let j = i + 1; j < blokken.length; j++) {
        expect(overlapt(blokken[i]!, blokken[j]!), `${blokken[i]!.id} / ${blokken[j]!.id}`).toBe(false);
      }
    }
  });

  it("kraag past binnen de bak, deksel past om de kraag", () => {
    const kraag = omhulling(groep(blokken, "kraag"));
    expect(kraag.max[0] - kraag.min[0]).toBeLessThanOrEqual(m.Lb);
    expect(kraag.max[2] - kraag.min[2]).toBeLessThanOrEqual(m.Wb);
    const F = blokken.find((b) => b.id === "F")!;
    expect(F.max[0] - F.min[0]).toBeGreaterThan(kraag.max[0] - kraag.min[0]);
    expect(F.max[2] - F.min[2]).toBeGreaterThan(kraag.max[2] - kraag.min[2]);
  });

  it("Li wijzigen: het model wijzigt mee", () => {
    const o = voorbeeldOntwerp();
    o.parameters.Li = { waarde: 150, bron: "gebruiker", status: "vastgezet" };
    const { min, max } = omhulling(bouwBlokken(berekenMaten(o)));
    expect(max[0] - min[0]).toBeCloseTo(154.5, 9); // deksel: F 150,5 + 2t
  });

  it("binnenbodem papier: dun papier, kraag staat lager", () => {
    const bp = bouwBlokken(berekenMaten(voorbeeldOntwerp({ binnenbodem: "papier" })));
    const bb = bp.find((b) => b.id === "binnenbodem")!;
    expect(bb.materiaal).toBe("papier");
    expect(bb.max[1] - bb.min[1]).toBeCloseTo(0.2, 9);
    expect(omhulling(groep(bp, "kraag")).min[1]).toBeCloseTo(2.2, 9);
  });
});
