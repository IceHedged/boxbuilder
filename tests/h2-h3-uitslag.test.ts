// H2 en H3: uitslagen kruis en band + 2 stroken, met het voorbeeld uit het bouwplan.
import { describe, expect, it } from "vitest";
import { berekenMaten } from "../src/kern/maten";
import {
  berekenUitslagen,
  bouwKruis,
  flappenPerNaad,
  NADEN,
  OVERMAAT,
  type Punt,
  type Uitslagdeel,
} from "../src/kern/uitslag";
import { voorbeeldOntwerp } from "./voorbeeld";

const maten = berekenMaten(voorbeeldOntwerp());
const u = berekenUitslagen(maten);

function oppervlak(p: Punt[]): number {
  let som = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % p.length]!;
    som += a.x * b.y - b.x * a.y;
  }
  return som / 2;
}

function kruisen(a: Punt, b: Punt, c: Punt, d: Punt): boolean {
  const kant = (p: Punt, q: Punt, r: Punt) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = kant(c, d, a);
  const d2 = kant(c, d, b);
  const d3 = kant(a, b, c);
  const d4 = kant(a, b, d);
  return d1 * d2 < -1e-9 && d3 * d4 < -1e-9;
}

function zelfsnijdend(p: Punt[]): boolean {
  const n = p.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (kruisen(p[i]!, p[(i + 1) % n]!, p[j]!, p[(j + 1) % n]!)) return true;
    }
  }
  return false;
}

const heeftPunt = (deel: Uitslagdeel, x: number, y: number) =>
  deel.contour.some((p) => Math.abs(p.x - x) < 1e-9 && Math.abs(p.y - y) < 1e-9);

const alleDelen = [u.buitenBak.kruis, ...u.buitenBak.band, u.buitenDeksel.kruis, ...u.buitenDeksel.band];

describe("H2 buitenmaat van de uitslag = formule", () => {
  it("kruis bak, o = 15: Lo + 2(Ho + t + o) = 286 × 246", () => {
    expect([u.buitenBak.kruis.breedte, u.buitenBak.kruis.hoogte]).toEqual([286, 246]);
  });

  it("kruis deksel, o = 15 (≤ u): 186,5 × 146,5", () => {
    expect(u.buitenDeksel.o).toBe(15);
    expect([u.buitenDeksel.kruis.breedte, u.buitenDeksel.kruis.hoogte]).toEqual([186.5, 146.5]);
  });

  it("band bak: Lo + 2(Ho + t + o) lang, Wo + f breed", () => {
    const [band] = u.buitenBak.band;
    expect([band!.breedte, band!.hoogte]).toEqual([116 + 2 * 85, 76 + 12]);
  });

  it("stroken bak: S1 = Lo + 2f, S2 = Lo; hoogte Ho + t + o plus overmaat", () => {
    const [, S1, S2] = u.buitenBak.band;
    expect([S1!.breedte, S1!.hoogte]).toEqual([116 + 24, 85 + OVERMAAT]);
    expect([S2!.breedte, S2!.hoogte]).toEqual([116, 85 + OVERMAAT]);
  });

  it("band en stroken deksel", () => {
    const [band, S1, S2] = u.buitenDeksel.band;
    expect([band!.breedte, band!.hoogte]).toEqual([186.5, 76.5 + 12]);
    expect([S1!.breedte, S1!.hoogte]).toEqual([116.5 + 24, 35 + OVERMAAT]);
    expect([S2!.breedte, S2!.hoogte]).toEqual([116.5, 35 + OVERMAAT]);
  });
});

describe("H3 elke verticale naad heeft precies één flap", () => {
  it("kruis bak en deksel", () => {
    for (const laag of [u.buitenBak, u.buitenDeksel]) {
      expect(flappenPerNaad([laag.kruis])).toEqual(Object.fromEntries(NADEN.map((n) => [n, 1])));
    }
  });

  it("band + 2 stroken: band 2 flappen, S1 2 flappen, S2 geen", () => {
    for (const laag of [u.buitenBak, u.buitenDeksel]) {
      const [band, S1, S2] = laag.band;
      expect(band!.flappen).toHaveLength(2);
      expect(S1!.flappen).toHaveLength(2);
      expect(S2!.flappen).toHaveLength(0);
      expect(flappenPerNaad(laag.band)).toEqual(Object.fromEntries(NADEN.map((n) => [n, 1])));
    }
  });

  it("geen melding over naden", () => {
    expect(u.meldingen).toEqual([]);
  });
});

describe("H3 inkepingen en flappen (kruis bak: Ho 68, t 2, o 15, f 12)", () => {
  const kruis = u.buitenBak.kruis;
  // Armlengte A = 85; arm achter (B) loopt van y = 85 (bodemrib) naar y = 0.

  it("V-inkeping: punt op de vouwlijn, t breed op t boven de vouw, dan recht naar de rand", () => {
    expect(heeftPunt(kruis, 85, 17)).toBe(true); // op de vouwlijn (v = Ho)
    expect(heeftPunt(kruis, 87, 15)).toBe(true); // t breed op t boven de vouw
    expect(heeftPunt(kruis, 87, 0)).toBe(true); // recht naar de rand
    expect(heeftPunt(kruis, 116 + 85 - 2, 0)).toBe(true); // andere kant
  });

  it("zijflap: 45° vanaf het hoekpunt van de bodem, f breed, 1 mm onder de omslagvouw", () => {
    const flap = kruis.flappen.find((f) => f.naad === "achter-links")!;
    expect(flap.vorm).toEqual([
      { x: 85, y: 85 },
      { x: 73, y: 73 },
      { x: 73, y: 18 },
      { x: 85, y: 18 },
    ]);
  });

  it("korte armen (C) zonder flap: rand precies op de hoekrib", () => {
    // Arm links (C): x van 85 naar 0, rand op y = 85 (rib) in de wandzone.
    expect(heeftPunt(kruis, 17, 85)).toBe(true);
    expect(kruis.contour.some((p) => p.y < 85 && p.x < 85 && p.x > 17 && p.y > 73)).toBe(false);
  });

  it("flap smaller als de wand laag is: niet voorbij 1 mm onder de omslag", () => {
    const k = bouwKruis("buiten-deksel", 100, 60, { Ho: 10, t: 2, o: 7, f: 12 });
    const flap = k.flappen[0]!;
    const breedte = Math.max(...flap.vorm.map((p) => p.x)) - Math.min(...flap.vorm.map((p) => p.x));
    expect(breedte).toBe(9);
  });
});

describe("H3, A12 omslag in het deksel: o ≤ binnenhoogte deksel − 1", () => {
  it("o = 20 met binnenhoogte 16: deksel o = 15, met melding", () => {
    const o = voorbeeldOntwerp();
    o.instellingen.o = 20;
    const uu = berekenUitslagen(berekenMaten(o));
    expect(uu.buitenBak.o).toBe(20);
    expect(uu.buitenDeksel.o).toBe(15);
    expect(uu.meldingen).toContainEqual({ code: "o-deksel-verlaagd", van: 20, naar: 15 });
  });

  it("kraag lager (u = 5): deksel o = 5, waarschuwing onder minimum 8", () => {
    const o = voorbeeldOntwerp({ u: { waarde: 5, bron: "gebruiker", status: "vastgezet" } });
    const uu = berekenUitslagen(berekenMaten(o));
    expect(uu.buitenDeksel.o).toBe(5);
    expect(uu.meldingen).toContainEqual({ code: "o-onder-minimum", laag: "buiten-deksel", o: 5, minimum: 8 });
  });

  it("in elk deksel blijft o ≤ binnenhoogte − 1", () => {
    for (const uw of [5, 10, 15, 25]) {
      for (const ow of [8, 15, 30]) {
        const o = voorbeeldOntwerp({ u: { waarde: uw, bron: "gebruiker", status: "vastgezet" } });
        o.instellingen.o = ow;
        const m = berekenMaten(o);
        expect(berekenUitslagen(m).buitenDeksel.o).toBeLessThanOrEqual(m.binnenhoogteDeksel - 1);
      }
    }
  });
});

describe("vorm van de uitslagen", () => {
  it("snijlijn is een gesloten, niet-zelfsnijdende veelhoek met de klok mee", () => {
    for (const deel of alleDelen) {
      expect(zelfsnijdend(deel.contour), deel.naam).toBe(false);
      expect(oppervlak(deel.contour), deel.naam).toBeGreaterThan(0);
    }
  });

  it("oppervlak kruis = midden + 4 armen + 4 flappen", () => {
    const { Lo, Wo, Ho, o } = u.buitenBak;
    const t = 2;
    const arm = (w: number) => w * Ho + ((w + (w - 2 * t)) / 2) * t + (w - 2 * t) * o;
    const flap = 12 ** 2 / 2 + 12 * (Ho - 1 - 12);
    expect(oppervlak(u.buitenBak.kruis.contour)).toBeCloseTo(
      Lo * Wo + 2 * arm(Lo) + 2 * arm(Wo) + 4 * flap,
      6,
    );
  });

  it("alle punten liggen binnen de omhullende rechthoek vanaf (0, 0)", () => {
    for (const deel of alleDelen) {
      const lijnpunten = [...deel.vouwlijnen, ...deel.naDrogenSnijden].flatMap((l) => [l.van, l.naar]);
      for (const p of [...deel.contour, ...lijnpunten]) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(deel.breedte);
        expect(p.y).toBeLessThanOrEqual(deel.hoogte);
      }
    }
  });

  it("H5, A11 looprichting: kruis en strook langs y, band langs x", () => {
    expect(u.buitenBak.kruis.looprichting).toBe("y");
    expect(u.buitenBak.band.map((d) => d.looprichting)).toEqual(["x", "y", "y"]);
  });

  it("stroken: na-drogen-snijden-lijn op de rib, overmaat erbuiten", () => {
    const [, S1, S2] = u.buitenBak.band;
    expect(S1!.naDrogenSnijden).toEqual([{ van: { x: 12, y: 2 }, naar: { x: 128, y: 2 } }]);
    expect(S2!.naDrogenSnijden).toEqual([{ van: { x: 0, y: 2 }, naar: { x: 116, y: 2 } }]);
  });
});
