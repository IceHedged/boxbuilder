// H25.15, stap 4: de toets van een deel tegen de stukken en de mat van zijn materiaal.
import { describe, expect, it } from "vitest";
import { bruikbaar, kaders, matVoor, snijUit, vlak } from "../../../src/boxbuilder/kern/cricut/matstuk";
import type { BewerktDeel, Profiel, Stuk } from "../../../src/boxbuilder/kern/cricut/soorten";
import { grootsteRand, magStand, toets } from "../../../src/boxbuilder/kern/cricut/toetsen";

const deel = (code: string, b: number, h: number, looprichting: "x" | "y" | null = null): BewerktDeel => ({
  id: code, code, looprichting, b, h,
  contour: [{ x: 0, y: 0 }, { x: b, y: 0 }, { x: b, y: h }, { x: 0, y: h }],
  verschuiving: { x: 0, y: 0 }, rillen: [], sneden: [], zonderOvermaat: false, losStuk: false,
});
const profiel = (stukken: Stuk[], extra: Partial<Profiel> = {}): Profiel => ({
  sleutel: "papier:proef", soort: "papier", stukken, mat: "auto", rand: 10, tussen: 0,
  gereedschap: { mes: "fijn", rilpen: true, pen: false }, ...extra,
});
const vel = (breedte: number, hoogte: number, extra: Partial<Stuk> = {}): Stuk => ({ breedte, hoogte, aantal: 1, ...extra });

describe("Cricut stap 4: het stuk op de mat", () => {
  it("CM3: 210 × 297 geeft de kleine mat, 304,8 × 609,6 de grote", () => {
    expect(matVoor(297, "auto")).toBe("klein");
    expect(matVoor(304.8, "auto")).toBe("klein");
    expect(matVoor(609.6, "auto")).toBe("groot");
    expect(kaders(vel(210, 297), "auto")).toMatchObject([{ bron: "vel", breedte: 210, hoogte: 297, gedraaid: false }]);
    expect(kaders(vel(304.8, 609.6), "auto")).toMatchObject([{ bron: "vel", breedte: 304.8, hoogte: 609.6 }]);
  });

  it("CM2: de lange zijde ligt langs y en de looprichting draait mee (CR8)", () => {
    expect(kaders(vel(297, 210, { looprichting: "breedte" }), "auto")).toMatchObject([{ bron: "vel", breedte: 210, hoogte: 297, gedraaid: true, looprichting: "y" }]);
    expect(kaders(vel(210, 297, { looprichting: "breedte" }), "auto")).toMatchObject([{ gedraaid: false, looprichting: "x" }]);
  });

  it("CM2: een stuk breder dan 304,8 of langer dan 609,6 geeft een matstuk van ten hoogste 304,8 × 609,6", () => {
    expect(kaders(vel(500, 700), "auto")).toMatchObject([{ bron: "matstuk", breedte: 304.8, hoogte: 609.6, gedraaid: false }]);
    // met een looprichting tellen beide standen op het vel
    expect(kaders(vel(500, 700, { looprichting: "hoogte" }), "auto")).toMatchObject([
      { breedte: 304.8, hoogte: 609.6, gedraaid: false, looprichting: "y" },
      { breedte: 304.8, hoogte: 500, gedraaid: true, looprichting: "x" },
    ]);
    expect(kaders(vel(304.8, 609.6, { rol: true, aantal: Infinity }), "auto")).toMatchObject([{ bron: "rol", breedte: 304.8, hoogte: 609.6 }]);
  });

  it("CM4: het bruikbare vlak is het stuk min de rand, en niet groter dan het snijvlak", () => {
    expect(bruikbaar({ breedte: 210, hoogte: 297 }, 10, "klein")).toEqual({ breedte: 190, hoogte: 277 });
    const groot = bruikbaar({ breedte: 304.8, hoogte: 609.6 }, 10, "groot");
    expect(groot.breedte).toBeCloseTo(284.8, 6);
    expect(groot.hoogte).toBeCloseTo(589.6, 6);
    // met de kleinste rand is het snijvlak de grens (CR3)
    const smal = bruikbaar({ breedte: 304.8, hoogte: 609.6 }, 6.35, "groot");
    expect(smal.breedte).toBeCloseTo(292.1, 6);
    expect(smal.hoogte).toBeCloseTo(596.9, 6);
    // een smal stuk met een brede rand: het snijvlak min (rand − 6,35) is de grens
    expect(bruikbaar({ breedte: 304.8, hoogte: 304.8 }, 6.35, "klein").hoogte).toBeCloseTo(292.1, 6);
    expect(vlak(kaders(vel(500, 700), "auto")[0]!, 10, "auto").breedte).toBeCloseTo(284.8, 6);
  });

  it("CM6: alleen klein maakt van een lang vel stukken van 304,8; alleen groot geeft altijd de grote mat", () => {
    expect(kaders(vel(210, 400), "klein")).toMatchObject([
      { bron: "matstuk", breedte: 210, hoogte: 304.8, gedraaid: false, ingekort: true },
      { bron: "matstuk", breedte: 304.8, hoogte: 210, gedraaid: true, ingekort: true },
    ]);
    expect(kaders(vel(210, 297), "klein")).toMatchObject([{ bron: "vel", ingekort: false }]);
    expect(kaders(vel(500, 700), "klein")).toMatchObject([{ bron: "matstuk", breedte: 304.8, hoogte: 304.8, ingekort: false }]);
    expect(matVoor(297, "groot")).toBe("groot");
    expect(matVoor(609.6, "klein")).toBe("klein");
  });

  it("CM9: het matstuk komt uit een hoek van het vel; de verdeling met het grootste reststuk wint", () => {
    const s = snijUit({ breedte: 500, hoogte: 700 }, { breedte: 284.65, hoogte: 504.15 }, [false, true])!;
    expect(s.eerst).toBe("langs");
    expect(s.gedraaid).toBe(false);
    expect(s.resten[0]!.breedte).toBeCloseTo(215.35, 6);
    expect(s.resten[0]!.hoogte).toBe(700);
    expect(s.resten[1]!.breedte).toBeCloseTo(284.65, 6);
    expect(s.resten[1]!.hoogte).toBeCloseTo(195.85, 6);
    // de stand op het vel die het grootste reststuk geeft
    const t = snijUit({ breedte: 700, hoogte: 250 }, { breedte: 220, hoogte: 300 }, [false, true])!;
    expect(t.gedraaid).toBe(true);
    expect(snijUit({ breedte: 700, hoogte: 250 }, { breedte: 220, hoogte: 300 }, [false])).toBeNull();
    // een zijde gaat op: één reststuk
    expect(snijUit({ breedte: 300, hoogte: 700 }, { breedte: 300, hoogte: 200 }, [false])!.resten).toEqual([{ breedte: 300, hoogte: 500 }]);
  });
});

describe("Cricut stap 4: toets", () => {
  it("CM4: past zonder draaien, of alleen een kwartslag gedraaid", () => {
    const p = profiel([vel(210, 297)]);
    expect(toets(deel("P1", 190, 277), p)).toBe("past");
    expect(toets(deel("P2", 277, 190), p)).toBe("past-gedraaid");
    expect(toets(deel("P3", 100, 100), profiel([vel(500, 700)]))).toBe("past");
    expect(toets(deel("P4", 284.8, 589.6), profiel([vel(500, 700)]))).toBe("past");
  });

  it("CR8: draaien mag alleen als de looprichting het toelaat; zonder looprichting van het vel is draaien vrij", () => {
    expect(magStand({ looprichting: "x" }, false, "x")).toBe(true);
    expect(magStand({ looprichting: "x" }, true, "x")).toBe(false);
    expect(magStand({ looprichting: "y" }, true, "x")).toBe(true);
    expect(magStand({ looprichting: "y" }, true, undefined)).toBe(true);
    expect(magStand({ looprichting: null }, true, "y")).toBe(true);
    // het vel van 210 × 297 met de vezel langs de hoogte: op de mat langs y
    const p = profiel([vel(210, 297, { looprichting: "hoogte" })]);
    expect(toets(deel("P1", 277, 190, "x"), p)).toBe("past-gedraaid");
    expect(toets(deel("P2", 277, 190, "y"), p)).toBe("geen-vel-lang-genoeg");
    expect(toets(deel("P3", 277, 190, "y"), profiel([vel(210, 297)]))).toBe("past-gedraaid");
    expect(toets(deel("P4", 190, 277, "y"), p)).toBe("past");
  });

  it("CR9: een deel van 492 × 334 is te groot; een strook van 647 × 61 en van 645 × 59 ook", () => {
    const p = profiel([vel(500, 700), vel(304.8, 609.6, { rol: true, aantal: Infinity })]);
    expect(toets(deel("P1", 492, 334), p)).toBe("te-groot");
    expect(toets(deel("P2", 647, 61), p)).toBe("te-groot");
    expect(toets(deel("P3", 645, 59), p)).toBe("te-groot");
    expect(toets(deel("P4", 596.9, 59), p)).toBe("smalle-rand");
  });

  it("CR10: past alleen met een rand kleiner dan de keuze, maar ten minste 6,35", () => {
    const p = profiel([vel(210, 297)]);
    expect(toets(deel("P1", 195, 280), p)).toBe("smalle-rand");
    expect(toets(deel("P2", 197.3, 284.3), p)).toBe("smalle-rand");
    expect(toets(deel("P3", 198, 280), p)).toBe("geen-vel-lang-genoeg");
    // met de kleinste rand als keuze is er geen smalle rand
    expect(toets(deel("P4", 197.3, 284.3), profiel([vel(210, 297)], { rand: 6.35 }))).toBe("past");
    const k = kaders(vel(210, 297), "auto")[0]!;
    expect(grootsteRand(deel("P1", 195, 280), k, "auto", 10)).toEqual({ rand: 7.5, gedraaid: false });
    expect(grootsteRand(deel("P5", 280, 195), k, "auto", 10)).toEqual({ rand: 7.5, gedraaid: true });
    expect(grootsteRand(deel("P6", 100, 100), k, "auto", 10)).toEqual({ rand: 10, gedraaid: false });
    expect(grootsteRand(deel("P3", 198, 280), k, "auto", 10)).toBeNull();
  });

  it("CM7: de grote mat staat uit", () => {
    const d = deel("P1", 250, 400);
    expect(toets(d, profiel([vel(304.8, 609.6)]))).toBe("past");
    expect(toets(d, profiel([vel(304.8, 609.6)], { mat: "klein" }))).toBe("grote-mat-uit");
    expect(toets(d, profiel([vel(500, 700)], { mat: "klein" }))).toBe("grote-mat-uit");
    expect(toets(deel("P2", 250, 250), profiel([vel(304.8, 609.6)], { mat: "klein" }))).toBe("past");
  });

  it("CM7: geen vel is lang genoeg (een binnenkruis van 424 × 266 op vellen van 304,8 × 304,8)", () => {
    const p = profiel([vel(304.8, 304.8, { aantal: 6 })]);
    expect(toets(deel("P1", 424, 266), p)).toBe("geen-vel-lang-genoeg");
    expect(toets(deel("P1", 424, 266), profiel([vel(304.8, 609.6)]))).toBe("past-gedraaid");
    // een profiel zonder stukken, of met stukken die op zijn
    expect(toets(deel("P2", 100, 100), profiel([]))).toBe("geen-vel-lang-genoeg");
    expect(toets(deel("P2", 100, 100), profiel([vel(210, 297, { aantal: 0 })]))).toBe("geen-vel-lang-genoeg");
    expect(toets(deel("P3", 700, 700), profiel([]))).toBe("te-groot");
  });

  it("CM6: alleen groot verandert de toets niet", () => {
    expect(toets(deel("P1", 190, 277), profiel([vel(210, 297)], { mat: "groot" }))).toBe("past");
    expect(toets(deel("P2", 250, 400), profiel([vel(304.8, 609.6)], { mat: "groot" }))).toBe("past");
  });
});
