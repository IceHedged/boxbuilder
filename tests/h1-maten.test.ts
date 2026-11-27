// H1: begrippen en maatregels, met het voorbeeld uit het bouwplan (hoofdstuk 3).
import { describe, expect, it } from "vitest";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { voorbeeldOntwerp } from "./voorbeeld";

describe("H1 maatregels (binnenbodem karton)", () => {
  const m = berekenMaten(voorbeeldOntwerp());

  it("k = t + 2p, db karton = t + 2p", () => {
    expect(m.p).toBe(0.2);
    expect(m.k).toBeCloseTo(2.4, 9);
    expect(m.db).toBeCloseTo(2.4, 9);
  });

  it("H1 opbouw onderbak: A, B, C en buitenmaat", () => {
    expect(m.delen.A).toMatchObject({ lengte: 112, breedte: 72, aantal: 1 });
    expect(m.delen.B).toMatchObject({ lengte: 116, breedte: 68, aantal: 2 });
    expect(m.delen.C).toMatchObject({ lengte: 72, breedte: 68, aantal: 2 });
    expect(m.buitenmaatBak).toEqual({ lengte: 116, breedte: 76, hoogte: 68 });
  });

  it("H1, A2: Lb = Li − 2p − 2l, Wb = Wi − 2p − 2l", () => {
    expect(m.Lb).toBeCloseTo(111.0, 9);
    expect(m.Wb).toBeCloseTo(71.0, 9);
  });

  it("H1: nuttige binnenmaat kraag = (Lb − 2k) × E, hoogte Hi − db", () => {
    expect(m.nuttigeMaatKraag.lengte).toBeCloseTo(106.2, 9);
    expect(m.nuttigeMaatKraag.breedte).toBe(66);
    expect(m.nuttigeMaatKraag.hoogte).toBeCloseTo(63.6, 9);
  });

  it("H1.1: exacte maat blijft bewaard naast de afgeronde", () => {
    expect(m.delen.D.exact.breedte).toBeCloseTo(78.6, 9);
    expect(m.delen.D.breedte).toBe(78.5);
    expect(m.delen.F.exact.lengte).toBeCloseTo(112.2, 9);
    expect(m.delen.F.exact.breedte).toBeCloseTo(72.1, 9);
  });

  it("H1.1: kraag rondt naar beneden, deksel naar boven", () => {
    for (const code of ["D", "E"] as const) expect(m.delen[code].afronding).toBe("in");
    for (const code of ["F", "G", "H"] as const) expect(m.delen[code].afronding).toBe("om");
  });

  it("H1: niet-gehele invoer rekent door met de werkelijke (afgeronde) bak", () => {
    const o = voorbeeldOntwerp();
    o.parameters.Hi = { waarde: 66.2, bron: "gebruiker", status: "vastgezet" };
    const m2 = berekenMaten(o);
    expect(m2.delen.B.breedte).toBe(68); // 68,2 → 68
    expect(m2.nuttigeMaatKraag.hoogte).toBeCloseTo(63.6, 9);
  });
});
