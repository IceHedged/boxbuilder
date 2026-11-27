// X1 (plan 0.4), H19.1: polygoonplaten. Een gedeelde plaat is een polygoon (Plaat.vorm); stuklijst met de
// omvattende rechthoek en de vorm; grijsbordindeling met de omvattende rechthoek (M11); 3D-prisma.
import { describe, expect, it } from "vitest";
import { polygoonPlaat, vormNaam } from "../src/boxbuilder/kern/bouwstenen/karton";
import { kartonAftekeningen } from "../src/boxbuilder/kern/kartonindeling";
import { prismaBlok } from "../src/boxbuilder/kern/ruimte";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";

const driehoek = polygoonPlaat("BD", [[0, 0], [120, 0], [0, 120]], "in", 2);

describe("H19.1: polygoonplaat", () => {
  it("een driehoek 120 × 120: omvattende rechthoek en vorm met 3 punten", () => {
    expect(driehoek.lengte).toBe(120);
    expect(driehoek.breedte).toBe(120);
    expect(driehoek.vorm).toEqual([[0, 0], [120, 0], [0, 120]]);
    expect(vormNaam(driehoek.vorm)).toBe("driehoek");
    expect(vormNaam([[0, 0], [1, 0], [1, 1], [0, 1]])).toBe("vierhoek");
    expect(vormNaam([[0, 0], [2, 0], [3, 1], [1, 2], [0, 1]])).toBe("veelhoek");
  });

  it("de vorm begint in de oorsprong (omvattende rechthoek vanaf 0, 0); afronden naar 0,5 (H1.1)", () => {
    const p = polygoonPlaat("X", [[10, 5], [127.3, 5], [10, 122.6]], "in");
    expect(p.lengte).toBe(117);
    expect(p.breedte).toBe(117.5);
    expect(p.exact).toEqual({ lengte: 117.3, breedte: 117.6 });
    expect(p.vorm![0]).toEqual([0, 0]);
  });

  it("een rechthoekige plaat heeft geen vorm (bestaande bestanden veranderen niet)", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    expect(JSON.stringify(o)).not.toContain("vorm");
  });

  it("stuklijst: de driehoek staat erin als driehoek, met zijn 3D-prisma gekoppeld", () => {
    const blok = prismaBlok("BD1", "BD", "helft", 1, [[0, 0], [120, 0], [0, 120]], 0, 2);
    expect(blok.min).toEqual([0, 0, 0]);
    expect(blok.max).toEqual([120, 2, 120]);
    const r = { karton: [driehoek], blokken: [blok] } as unknown as TemplateResultaat;
    const s = effectieveStuklijst(nieuwOntwerpVan("o1", "nl"), r);
    expect(s.karton[0]!.vorm).toHaveLength(3);
    expect(s.karton[0]!.aantal).toBe(2);
  });

  it("grijsbordindeling: omvattende rechthoek, de snijlijn is de driehoek (M11)", () => {
    const a = kartonAftekeningen([driehoek]);
    expect(a).toHaveLength(1);
    expect(a[0]!.delen).toHaveLength(2);
    const d = a[0]!.delen[0]!;
    expect([d.breedte, d.hoogte]).toEqual([120, 120]);
    expect(d.contour).toHaveLength(3);
  });
});
