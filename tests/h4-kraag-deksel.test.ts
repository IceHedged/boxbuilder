// H4: kraag, deksel en binnenbodem, met het voorbeeld uit het bouwplan (hoofdstuk 3).
import { describe, expect, it } from "vitest";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { voorbeeldOntwerp } from "./voorbeeld";

describe("H4 binnenbodem karton (bouwplan voorbeeld)", () => {
  const m = berekenMaten(voorbeeldOntwerp());

  it("binnenbodem: plaat 111 × 71, papier 131 × 91", () => {
    expect(m.binnenbodem.soort).toBe("karton");
    expect(m.binnenbodem.plaat).toMatchObject({ lengte: 111, breedte: 71 });
    expect(m.binnenbodem.papier).toEqual({ lengte: 131, breedte: 91 });
  });

  it("D lange kraag 110,5 × 78,5 en E korte kraag 66,0 × 78,5", () => {
    expect(m.delen.D).toMatchObject({ lengte: 110.5, breedte: 78.5, aantal: 2, meetNa: true });
    expect(m.delen.E).toMatchObject({ lengte: 66, breedte: 78.5, aantal: 2, meetNa: true });
  });

  it("papier D 116,5 × 100,5 en E 66 × 100,5", () => {
    expect(m.kraagpapier.D.lengte).toBeCloseTo(116.5, 9);
    expect(m.kraagpapier.D.breedte).toBeCloseTo(100.5, 9);
    expect(m.kraagpapier.E.lengte).toBeCloseTo(66, 9);
    expect(m.kraagpapier.E.breedte).toBeCloseTo(100.5, 9);
  });

  it("verwachte buitenmaat kraag 110,9 × 70,8", () => {
    expect(m.kraagBuitenVerwacht.lengte).toBeCloseTo(110.9, 9);
    expect(m.kraagBuitenVerwacht.breedte).toBeCloseTo(70.8, 9);
  });

  it("F dekselplaat 112,5 × 72,5", () => {
    expect(m.delen.F).toMatchObject({ lengte: 112.5, breedte: 72.5, aantal: 1, meetNa: true });
  });

  it("G 116,5 × 18 en H 72,5 × 18; hd 18, binnenhoogte deksel 16", () => {
    expect(m.delen.G).toMatchObject({ lengte: 116.5, breedte: 18, aantal: 2 });
    expect(m.delen.H).toMatchObject({ lengte: 72.5, breedte: 18, aantal: 2 });
    expect(m.hd).toBe(18);
    expect(m.binnenhoogteDeksel).toBe(16);
    expect(m.buitenmaatDeksel).toEqual({ lengte: 116.5, breedte: 76.5, hoogte: 18 });
    expect(m.meldingen).toEqual([]);
  });
});

describe("H4, A6 binnenbodem papier", () => {
  const m = berekenMaten(voorbeeldOntwerp({ binnenbodem: "papier" }));

  it("db = p, alleen papier 111 × 71", () => {
    expect(m.db).toBe(0.2);
    expect(m.binnenbodem.soort).toBe("papier");
    expect(m.binnenbodem.plaat).toBeUndefined();
    expect(m.binnenbodem.papier).toEqual({ lengte: 111, breedte: 71 });
  });

  it("kraaghoogte Hi + u − db = 80,8 → 80,5 (naar beneden)", () => {
    expect(m.delen.D).toMatchObject({ lengte: 110.5, breedte: 80.5 });
    expect(m.delen.E).toMatchObject({ lengte: 66, breedte: 80.5 });
    expect(m.kraagpapier.D.breedte).toBeCloseTo(102.5, 9);
  });

  it("nuttige hoogte Hi − db = 65,8", () => {
    expect(m.nuttigeMaatKraag.hoogte).toBeCloseTo(65.8, 9);
  });

  it("deksel gelijk aan karton-variant", () => {
    expect(m.delen.F).toMatchObject({ lengte: 112.5, breedte: 72.5 });
    expect(m.delen.G).toMatchObject({ lengte: 116.5, breedte: 18 });
    expect(m.delen.H).toMatchObject({ lengte: 72.5, breedte: 18 });
  });
});

describe("H1, H4 nagemeten maten: deksel rekent mee", () => {
  it("kraag 1 lager (nagemeten u = 14): kraag lager, hd 17, G en H 1 lager", () => {
    const m = berekenMaten(
      voorbeeldOntwerp({ u: { waarde: 14, bron: "nagemeten", status: "vastgezet" } }),
    );
    expect(m.delen.D.breedte).toBe(77.5); // 77,6 → 77,5
    expect(m.hd).toBe(17);
    expect(m.delen.G).toMatchObject({ lengte: 116.5, breedte: 17 });
    expect(m.delen.H).toMatchObject({ lengte: 72.5, breedte: 17 });
    expect(m.binnenhoogteDeksel).toBe(15);
  });

  it("nagemeten buitenmaat kraag 110,5 × 70,5: F = 111,8 → 112 × 71,8 → 72", () => {
    const m = berekenMaten(
      voorbeeldOntwerp({ nagemeten: { kraagBuiten: { lengte: 110.5, breedte: 70.5 } } }),
    );
    expect(m.delen.F.exact.lengte).toBeCloseTo(111.8, 9);
    expect(m.delen.F).toMatchObject({ lengte: 112, breedte: 72 });
    expect(m.delen.G).toMatchObject({ lengte: 116, breedte: 18 });
    expect(m.delen.H).toMatchObject({ lengte: 72, breedte: 18 });
  });

  it("nagemeten binnenmaat bak 110,6 × 70,6: kraag en deksel volgen", () => {
    const m = berekenMaten(
      voorbeeldOntwerp({ nagemeten: { binnenmaatBak: { lengte: 110.6, breedte: 70.6 } } }),
    );
    expect(m.Lb).toBe(110.6);
    expect(m.delen.D.lengte).toBe(110); // 110,1 → 110
    expect(m.delen.E.lengte).toBe(65.5); // 65,6 → 65,5
    expect(m.delen.F).toMatchObject({ lengte: 112, breedte: 72 }); // 111,7 / 71,6
  });

  it("één nagemeten waarde: de andere blijft berekend", () => {
    const m = berekenMaten(voorbeeldOntwerp({ nagemeten: { kraagBuiten: { lengte: 110.5 } } }));
    expect(m.kraagBuiten.lengte).toBe(110.5);
    expect(m.kraagBuiten.breedte).toBeCloseTo(70.8, 9);
  });
});

describe("H4, H8.2, B2 hd afgeleid of vastgezet", () => {
  it("afgeleid: waarde in het bestand telt niet, hd = u + 1 + t", () => {
    const m = berekenMaten(
      voorbeeldOntwerp({ hd: { waarde: 30, bron: "template", status: "afgeleid" } }),
    );
    expect(m.hd).toBe(18);
  });

  it("vastgezet hoger: hd volgt de gebruiker, geen melding", () => {
    const m = berekenMaten(
      voorbeeldOntwerp({ hd: { waarde: 21, bron: "gebruiker", status: "vastgezet" } }),
    );
    expect(m.hd).toBe(21);
    expect(m.delen.G.breedte).toBe(21);
    expect(m.binnenhoogteDeksel).toBe(19);
    expect(m.meldingen).toEqual([]);
  });

  it("vastgezet lager dan u + 1 + t: waarschuwing", () => {
    const m = berekenMaten(
      voorbeeldOntwerp({ hd: { waarde: 16, bron: "gebruiker", status: "vastgezet" } }),
    );
    expect(m.hd).toBe(16);
    expect(m.meldingen).toEqual([{ code: "hd-onder-minimum", hd: 16, minimum: 18 }]);
  });
});
