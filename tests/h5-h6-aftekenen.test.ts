// H5 aftekenen en H6 aftekentekening; H4 kraag- en binnenbodempapier; H1.1 hele millimeters.
import { describe, expect, it } from "vitest";
import { aftekeningen, maakAftekening } from "../src/boxbuilder/kern/aftekenen";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { berekenPapier, berekenPapiersoort, type LaagId } from "../src/boxbuilder/kern/papier";
import { bouwBinnenbodemPapier, bouwKraagpapier } from "../src/boxbuilder/kern/uitslag";
import { voorbeeldOntwerp } from "./voorbeeld";

const maten = berekenMaten(voorbeeldOntwerp());

function reken(vellen: { breedte: number; hoogte: number; aantal: number }[], lagen: LaagId[]) {
  return berekenPapiersoort(
    { id: "p1", naam: "Papier", kleur: "#7fb3d5", vellen },
    lagen.map((laag) => ({ laag, instelling: { papier: "p1", vlakken: laag, methode: "automatisch" } })),
    maten,
  );
}

const heel = (n: number) => Math.abs(n - Math.round(n)) < 1e-6;

describe("H4 kraagpapier", () => {
  const D = bouwKraagpapier(maten, "D");
  const E = bouwKraagpapier(maten, "E");

  it("maten: D + 2 × 3 = 116,5 en E = 66; hoogte kraagplaat + t + 20 = 100,5", () => {
    expect([D.breedte, D.hoogte]).toEqual([116.5, 100.5]);
    expect([E.breedte, E.hoogte]).toEqual([66, 100.5]);
  });

  it("D: flap van 3 aan de buitenzijde, alleen in het uitstekende deel (u), 45°; binnen D − 2t (V988)", () => {
    // buitenzijde 20 (y = 0 is haar onderrand); uitsteek werkelijk 14,9 → de flap van y = 5,1 tot de eerste vouw op 20
    const flapPunten = D.contour.filter((p) => p.x < 3 - 1e-9);
    expect(Math.min(...flapPunten.map((p) => p.y))).toBeCloseTo(5.1 + 3, 9);
    expect(Math.max(...flapPunten.map((p) => p.y))).toBeCloseTo(20 - 3, 9);
    // de binnenzijde (vanaf de tweede vouw, y = 22) ligt tussen de E's: 2 smaller aan elk eind
    expect(D.contour).toContainEqual({ x: 5, y: 22 });
    expect(D.contour).toContainEqual({ x: 5, y: 100.5 });
  });

  it("vouwlijn op de bovenrand van de kraag (20); H6, R2: de vouw op 20 + t alleen in de uitslagweergave", () => {
    expect(E.vouwlijnen.map((l) => l.van.y)).toEqual([20]);
    expect(E.hulpvouwen.map((l) => l.van.y)).toEqual([22]);
  });

  it("buitenzijde minstens u + 5 (u = 25 → 30)", () => {
    const m = berekenMaten(voorbeeldOntwerp({ u: { waarde: 25, bron: "gebruiker", status: "vastgezet" } }));
    expect(m.kraagBuitenzijde).toBe(30);
    expect(bouwKraagpapier(m, "E").hoogte).toBeCloseTo(m.delen.E.breedte + 2 + 30, 9);
  });
});

describe("H4 binnenbodempapier", () => {
  it("karton: 131 × 91, hoeken in verstek door het punt t buiten het plaathoekpunt", () => {
    const b = bouwBinnenbodemPapier(maten);
    expect([b.breedte, b.hoogte]).toEqual([131, 91]);
    expect(b.contour[0]).toEqual({ x: 16, y: 0 });
    expect(b.contour[7]).toEqual({ x: 0, y: 16 });
    // H6, R2: vouw op de plaatrand; die op de onderkant van de plaat (t verder) alleen in de uitslagweergave
    expect(b.vouwlijnen).toHaveLength(4);
    expect(b.hulpvouwen).toHaveLength(4);
  });

  it("papier: alleen een rechthoek 111 × 71", () => {
    const m = berekenMaten(voorbeeldOntwerp({ binnenbodem: "papier" }));
    const b = bouwBinnenbodemPapier(m);
    expect([b.breedte, b.hoogte, b.contour.length, b.vouwlijnen.length]).toEqual([111, 71, 4, 0]);
  });
});

describe("H5, H6 aftekening per vel", () => {
  const r = reken([{ breedte: 385, hoogte: 245, aantal: 1 }], ["buiten-bak"]);
  const [a] = aftekeningen(r);

  it("één vel, één deel: kruis verlaagd 272 × 232 tegen de linker- en bovenrand", () => {
    expect(a!.delen).toHaveLength(1);
    expect(a!.controle).toEqual([{ label: "kruis", breedte: 272, hoogte: 232, x: 0, y: 0 }]);
  });

  it("controleblok = omhullende van de snijlijn = maat van de uitslag (binnen 0,5)", () => {
    for (const c of a!.controle) {
      const d = a!.delen.find((x) => x.label === c.label)!;
      const u = d.deel.uitslag!;
      const [b, h] = d.gedraaid ? [u.hoogte, u.breedte] : [u.breedte, u.hoogte];
      expect(Math.abs(c.breedte - b)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(c.hoogte - h)).toBeLessThanOrEqual(0.5);
    }
  });

  it("H6, R1: liniaal bevat alleen de rasterwaarden (buitenranden, ribben, eerste omslagvouw)", () => {
    const d = a!.delen[0]!;
    // kruis verlaagd (o 8, f 3): A = 68 + 2 + 8 = 78; x 0, 10, 78, 194, 262, 272 (0 is de velrand)
    expect(d.raster.x).toEqual([0, 10, 78, 194, 262, 272]);
    expect(a!.xLiniaal).toEqual([10, 78, 194, 262, 272]);
    expect(a!.yLiniaal).toEqual([10, 78, 154, 222, 232]);
  });

  it("H1.1: maten op hele millimeters", () => {
    expect(a!.xLiniaal.every(heel)).toBe(true);
    expect(a!.yLiniaal.every(heel)).toBe(true);
  });

  it("H6, R5: inzetten beginnen op een rasterpunt; elk type één keer", () => {
    const d = a!.delen[0]!;
    for (const det of d.details) {
      expect(d.raster.x).toContain(det.punt.x);
      expect(d.raster.y).toContain(det.punt.y);
    }
    expect(a!.inzetten.length).toBe(new Set(d.details.map((x) => x.sleutel)).size);
    expect(a!.inzetten.reduce((n, i) => n + i.aantal, 0)).toBe(d.details.length);
  });

  it("H5: snijlijn op de velrand is gemarkeerd (rechte rand is al gesneden)", () => {
    const d = a!.delen[0]!;
    expect(d.segmenten.some((s) => s.opRand)).toBe(true);
  });
});

describe("H1.1 verschuiven naar hele millimeters", () => {
  it("deel op x = 0,5 schuift naar 1 zodat de maten heel worden", () => {
    const u = bouwKraagpapier(maten, "E");
    const a = maakAftekening({ breedte: 200, hoogte: 200 }, [
      { deel: { id: "e", laag: "kraag", naam: "E", b: u.breedte, h: u.hoogte, looprichting: "y", uitslag: u }, x: 10.5, y: 4.5, b: u.breedte, h: u.hoogte, gedraaid: false },
    ]);
    expect(a.delen[0]).toMatchObject({ x: 11, y: 5 });
  });

  it("deel tegen de velrand blijft liggen (rand = snijlijn)", () => {
    const u = bouwKraagpapier(maten, "D"); // 116,5 breed
    const a = maakAftekening({ breedte: 200, hoogte: 200 }, [
      { deel: { id: "d", laag: "kraag", naam: "D", b: u.breedte, h: u.hoogte, looprichting: "y", uitslag: u }, x: 0, y: 0, b: u.breedte, h: u.hoogte, gedraaid: false },
    ]);
    expect(a.delen[0]).toMatchObject({ x: 0, y: 0 });
  });

  it("verschuiven laat delen elkaar niet raken", () => {
    const r = reken([{ breedte: 300, hoogte: 300, aantal: 1 }], ["kraag", "binnenbodem"]);
    for (const a of aftekeningen(r)) {
      for (const p of a.delen) {
        for (const q of a.delen) {
          if (p === q) continue;
          const los = p.x + p.breedte < q.x + 1 - 1e-9 + 0 || q.x + q.breedte < p.x + 1 - 1e-9 || p.y + p.hoogte < q.y + 1 - 1e-9 || q.y + q.hoogte < p.y + 1 - 1e-9;
          expect(los || p.x + p.breedte <= q.x || q.x + q.breedte <= p.x || p.y + p.hoogte <= q.y || q.y + q.hoogte <= p.y).toBe(true);
        }
      }
    }
  });
});

describe("H9.3 zonder velmaat: elk deel een eigen aftekening op het kleinste vel", () => {
  it("labels P1, P2… over alle papiersoorten", () => {
    const o = voorbeeldOntwerp();
    o.papiersoorten = [{ id: "p1", naam: "Sier", kleur: "#7fb3d5", vellen: [] }];
    o.bekleding = [
      { papier: "p1", vlakken: "buiten-bak", methode: "automatisch" },
      { papier: "p1", vlakken: "kraag", methode: "automatisch" },
    ];
    const [r] = berekenPapier(o, berekenMaten(o));
    const a = aftekeningen(r!);
    expect(a.map((x) => [x.delen[0]!.label, x.vel.breedte, x.vel.hoogte])).toEqual([
      ["P1", 286, 246],
      ["P2", 117, 101],
      ["P3", 117, 101],
      ["P4", 66, 101],
      ["P5", 66, 101],
    ]);
  });
});
