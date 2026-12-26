// LK1, BK1 (0.9.5, herstel na de controle van stap G; docs/0.9.5/blinde-lezer.md, G-21): loopt de opening van een
// LK-groep van de onderrand tot de bovenrand, dan ontbreekt die wand, en het buitenvel is een strook om drie wanden.
import { describe, expect, it } from "vitest";
import { strookRondom } from "../src/boxbuilder/kern/bekleding/vormen";

const m = { Lo: 200, Wo: 120, Ho: 80, t: 2, o: 15 } as unknown as Parameters<typeof strookRondom>[3];
const vel = (wand: "voor" | "achter" | "links" | "rechts", onder: "omslag" | "verborgen" = "omslag") =>
  strookRondom("buiten", 200, 120, m, { onder, openingen: [{ wand, z0: 0, z1: 80, weg: true }] });

describe("LK1: het buitenvel zonder de wand van de opening (strookRondom, `weg`)", () => {
  // de twee einden: om de kopse kant (2) en 15 naar binnen. Een lange wand loopt over de koppen van de korte wanden:
  // ontbreekt hij, dan zijn die op het vel 2 korter
  it.each([["voor", 118 + 200 + 118 + 34], ["achter", 118 + 200 + 118 + 34], ["links", 200 + 120 + 200 + 34], ["rechts", 200 + 120 + 200 + 34]] as const)("opening %s: lengte %d", (wand, lengte) => {
    const [strook, bodem] = vel(wand);
    expect(strook!.breedte).toBe(lengte);
    expect(strook!.drieWanden).toBe(wand);
    // geen naad: niets na het drogen te snijden, geen overlap
    expect(strook!.naDrogenSnijden).toEqual([]);
    expect(strook!.flappen).toEqual([]);
    // twee hoeken tussen de drie wanden, en twee vouwen om de kopse kant aan elk eind
    expect(strook!.vouwlijnen.filter((l) => l.van.x === l.naar.x)).toHaveLength(6);
    // H2, F5: het bodemvel ligt 1 binnen de rand. (Aangepast bij het slot van stap G, controle E: hier stond voor elke kant
    // [198, 118]; waar de wand ontbreekt, ligt de rand van de bodem 2 naar binnen en stak het vel 1 over die rand)
    // (Aangepast in 0.9.7, stap C1, O-096-52 met O-095-27, V675: hier stond [198, 116] en [196, 118]; aan de open kant komt
    // de omslag om de voorrand van bodem A erbij, 1 + t + o = 18 diep)
    expect([bodem!.breedte, bodem!.hoogte]).toEqual(wand === "voor" || wand === "achter" ? [198, 134] : [214, 118]);
  });
  it("verborgen onderrand (H15.3): alleen de strook, gelijk snijden op de onderrib", () => {
    const delen = vel("voor", "verborgen");
    expect(delen).toHaveLength(1);
    expect(delen[0]!.naDrogenSnijden).toHaveLength(1);
  });
  it("G22: zonder `weg` houdt een volle opening het vel om vier wanden", () => {
    const [strook] = strookRondom("buiten", 200, 120, m, { openingen: [{ wand: "voor", z0: 0, z1: 80 }] });
    expect(strook!.drieWanden).toBeUndefined();
    expect(strook!.breedte).toBeGreaterThan(640);
  });
});
