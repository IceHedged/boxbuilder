// H2 en H3: uitslagen kruis en band + 2 stroken, met het voorbeeld uit het bouwplan.
import { describe, expect, it } from "vitest";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import {
  berekenUitslagen,
  bouwKruis,
  flappenPerNaad,
  NADEN,
  OVERLAP_BINNEN,
  OVERMAAT,
  type Punt,
  type Uitslagdeel,
} from "../src/boxbuilder/kern/uitslag";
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

const alleDelen = [
  u.buitenBak.kruis,
  ...u.buitenBak.band,
  u.buitenDeksel.kruis,
  ...u.buitenDeksel.band,
  u.binnenDeksel,
];

describe("H2 buitenmaat van de uitslag = formule", () => {
  it("kruis bak, o = 15: Lo + 2(Ho + t + o) = 286 × 246", () => {
    expect([u.buitenBak.kruis.breedte, u.buitenBak.kruis.hoogte]).toEqual([286, 246]);
  });

  it("kruis deksel, o = (hd − t) / 2 = 8: 172,5 × 132,5", () => {
    expect(u.buitenDeksel.o).toBe(8);
    expect([u.buitenDeksel.kruis.breedte, u.buitenDeksel.kruis.hoogte]).toEqual([172.5, 132.5]);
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
    expect([band!.breedte, band!.hoogte]).toEqual([172.5, 76.5 + 12]);
    expect([S1!.breedte, S1!.hoogte]).toEqual([116.5 + 24, 28 + OVERMAAT]);
    expect([S2!.breedte, S2!.hoogte]).toEqual([116.5, 28 + OVERMAAT]);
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

describe("H3, H4 omslag in het deksel = de helft van de binnenhoogte (hd − t) / 2", () => {
  it("instelling o = 20 geldt voor de bak; het deksel houdt o = 8", () => {
    const o = voorbeeldOntwerp();
    o.instellingen.o = 20;
    const uu = berekenUitslagen(berekenMaten(o));
    expect(uu.buitenBak.o).toBe(20);
    expect(uu.buitenDeksel.o).toBe(8);
  });

  it("kraag lager (u = 5): binnenhoogte 6, o = 3, waarschuwing onder minimum 8", () => {
    const o = voorbeeldOntwerp({ u: { waarde: 5, bron: "gebruiker", status: "vastgezet" } });
    const uu = berekenUitslagen(berekenMaten(o));
    expect(uu.buitenDeksel.o).toBe(3);
    expect(uu.meldingen).toContainEqual({ code: "o-onder-minimum", laag: "buiten-deksel", o: 3, minimum: 8 });
  });

  it("omslag en binnenbekleding bedekken samen de binnenwand, met 2 mm overlap", () => {
    for (const uw of [5, 10, 15, 25]) {
      for (const ow of [8, 15, 30]) {
        const o = voorbeeldOntwerp({ u: { waarde: uw, bron: "gebruiker", status: "vastgezet" } });
        o.instellingen.o = ow;
        const m = berekenMaten(o);
        const uu = berekenUitslagen(m);
        const armBinnen = (uu.binnenDeksel.hoogte - m.delen.F.breedte) / 2;
        expect(uu.buitenDeksel.o).toBe(m.binnenhoogteDeksel / 2);
        expect(uu.buitenDeksel.o + armBinnen).toBeCloseTo(m.binnenhoogteDeksel + OVERLAP_BINNEN, 9);
        expect(uu.buitenDeksel.o).toBeLessThanOrEqual(m.binnenhoogteDeksel - 1);
      }
    }
  });
});

describe("H4 binnenbekleding deksel", () => {
  const b = u.buitenDeksel && u.binnenDeksel;

  it("kruis: F + 2 × ((hd − t) / 2 + 2) = 132,5 × 92,5", () => {
    expect([b.breedte, b.hoogte]).toEqual([112.5 + 20, 72.5 + 20]);
    expect(b.laag).toBe("binnen-deksel");
    expect(b.looprichting).toBe("y");
  });

  it("elke binnenhoek heeft precies één flap (lange armen)", () => {
    expect(flappenPerNaad([b])).toEqual(Object.fromEntries(NADEN.map((n) => [n, 1])));
  });

  it("geen omslag: alleen vouwlijnen rond de plaat en aan de flappen", () => {
    // H6, R3: 4 ribben van de plaat; de flapvouwen liggen in het verlengde van de ribben en tellen mee
    expect(b.vouwlijnen).toHaveLength(4);
    // arm eindigt recht op 10 hoog (8 + 2 overlap): achterarm bij y = 0, linkerarm bij x = 0
    expect(heeftPunt(b, 10, 0)).toBe(true);
    expect(heeftPunt(b, 122.5, 0)).toBe(true);
    expect(heeftPunt(b, 0, 10)).toBe(true);
    expect(heeftPunt(b, 0, 82.5)).toBe(true);
  });

  it("zijflap: 45° vanaf het hoekpunt, stopt 1 mm voor de rand van de arm", () => {
    const flap = b.flappen.find((f) => f.naad === "achter-links")!;
    expect(flap.vorm).toEqual([
      { x: 10, y: 10 },
      { x: 1, y: 1 },
      { x: 1, y: 1 },
      { x: 10, y: 1 },
    ]);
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

  it("H6, R2, R3: kruis heeft 8 vouwlijnen (4 ribben met flapvouw, 4 eerste omslagvouwen)", () => {
    expect(u.buitenBak.kruis.vouwlijnen).toHaveLength(8);
    expect(u.buitenDeksel.kruis.vouwlijnen).toHaveLength(8);
    // de vouw t verder staat alleen in de uitslagweergave
    expect(u.buitenBak.kruis.hulpvouwen).toHaveLength(4);
  });

  it("H6, R3: bodemrib en flapvouw zijn één lijn van omslag tot omslag", () => {
    const k = bouwKruis("buiten-bak", 116, 76, { Ho: 68, t: 2, o: 10, f: 12 });
    // rib op x = 80: van 1 mm onder de bovenste omslagvouw (y 12 + 1) tot 1 mm boven de onderste (y 224 − 1)
    const rib = k.vouwlijnen.filter((l) => l.van.x === 80 && l.naar.x === 80);
    expect(rib).toHaveLength(1);
    expect([rib[0]!.van.y, rib[0]!.naar.y].sort((a, b) => a - b)).toEqual([13, 223]);
  });

  it("H6, R2: geen twee evenwijdige vouwlijnen op t afstand", () => {
    const t = 2;
    for (const deel of alleDelen) {
      const lijnen = deel.vouwlijnen;
      for (const a of lijnen) {
        for (const b of lijnen) {
          if (a === b) continue;
          const horizontaal = (l: typeof a) => l.van.y === l.naar.y;
          if (horizontaal(a) && horizontaal(b)) expect(Math.abs(Math.abs(a.van.y - b.van.y) - t) > 1e-9, deel.naam).toBe(true);
          if (!horizontaal(a) && !horizontaal(b) && a.van.x === a.naar.x && b.van.x === b.naar.x) {
            expect(Math.abs(Math.abs(a.van.x - b.van.x) - t) > 1e-9, deel.naam).toBe(true);
          }
        }
      }
    }
  });

  it("H6, R3: geen hoekpunt midden op een rechte snijlijn", () => {
    for (const deel of alleDelen) {
      const c = deel.contour;
      for (let i = 0; i < c.length; i++) {
        const a = c[(i + c.length - 1) % c.length]!;
        const p = c[i]!;
        const b = c[(i + 1) % c.length]!;
        const kruis = (p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x);
        expect(Math.abs(kruis) > 1e-9, `${deel.naam} punt ${i}`).toBe(true);
      }
    }
  });

  it("stroken: na-drogen-snijden-lijn op de rib, overmaat erbuiten", () => {
    const [, S1, S2] = u.buitenBak.band;
    expect(S1!.naDrogenSnijden).toEqual([{ van: { x: 12, y: 2 }, naar: { x: 128, y: 2 } }]);
    expect(S2!.naDrogenSnijden).toEqual([{ van: { x: 0, y: 2 }, naar: { x: 116, y: 2 } }]);
  });
});
