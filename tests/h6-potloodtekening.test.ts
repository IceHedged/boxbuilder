// H6, R1–R8 (update 0.1.1): de potloodtekening is minimaal. Referentie: de originele tekening
// "Potloodlijnen voor kruis P1", waarmee het doosje echt gebouwd is.
import { describe, expect, test } from "vitest";
import { aftekeningen, maakAftekening } from "../src/boxbuilder/kern/aftekenen";
import { deelIn, type Randen } from "../src/boxbuilder/kern/indeling";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { berekenPapier } from "../src/boxbuilder/kern/papier";
import { berekenUitslagen, bouwBinnenbodemPapier, bouwKruis } from "../src/boxbuilder/kern/uitslag";
import { opmaakAftekening, tekenAftekening } from "../src/boxbuilder/teken/aftekentekening";
import { voorbeeldOntwerp } from "./voorbeeld";

const teksten = { getal: (n: number) => String(Math.round(n * 100) / 100).replace(".", ","), recht: "recht", schuin: "schuin" };

/** Kruis P1 van het origineel: Lo 116, Wo 76, Ho 68, t 2, o 10, f 12, op het vel op x 0, y 4. */
function referentie() {
  const u = bouwKruis("buiten-bak", 116, 76, { Ho: 68, t: 2, o: 10, f: 12 });
  return maakAftekening({ breedte: 300, hoogte: 250 }, [
    {
      deel: { id: "kruis", laag: "buiten-bak", naam: "kruis", label: "P1", b: u.breedte, h: u.hoogte, looprichting: "y", uitslag: u },
      x: 0,
      y: 4,
      b: u.breedte,
      h: u.hoogte,
      gedraaid: false,
    },
  ]);
}

describe("H6 referentie: kruis P1 van het origineel", () => {
  test("raster, 8 vouwlijnen, 2 typen inzet, maten 112, 55, 68, 72", () => {
    const a = referentie();
    // R1: liniaal alleen uit het raster (x 0 is de velrand)
    expect([0, ...a.xLiniaal]).toEqual([0, 12, 80, 196, 264, 276]);
    expect(a.yLiniaal).toEqual([4, 16, 84, 160, 228, 240]);
    // R2, R3: alleen de eerste omslagvouw; bodemrib en flapvouw samen één lijn
    expect(a.delen[0]!.vouwlijnen).toHaveLength(8);
    // R5: elk type inzet één keer (flap en V-inkeping), vanaf een rasterpunt
    expect(a.inzetten).toHaveLength(2);
    // R4: maten op de hoofdtekening alleen bij de lange snijlijnen
    const maten = new Set(opmaakAftekening(a, teksten).labels.filter((l) => l.soort === "segment").map((l) => l.tekst));
    expect([...maten].sort()).toEqual(["112", "55", "68", "72"]);
  });
});

describe("H6, R1: raster", () => {
  test("referentie: liniaal alleen uit het raster", () => {
    const a = referentie();
    expect(a.delen[0]!.raster).toEqual({ x: [0, 12, 80, 196, 264, 276], y: [4, 16, 84, 160, 228, 240] });
    expect(a.yLiniaal).toEqual([4, 16, 84, 160, 228, 240]);
  });

  test("elk kruis heeft hoogstens 6 waarden per as", () => {
    const m = berekenMaten(voorbeeldOntwerp());
    const u = berekenUitslagen(m);
    for (const k of [u.buitenBak.kruis, u.buitenDeksel.kruis, u.binnenDeksel]) {
      const a = maakAftekening({ breedte: 400, hoogte: 400 }, [
        { deel: { id: "k", laag: k.laag, naam: "kruis", b: k.breedte, h: k.hoogte, looprichting: "y", uitslag: k }, x: 10, y: 10, b: k.breedte, h: k.hoogte, gedraaid: false },
      ]);
      expect(a.delen[0]!.raster.x.length, k.laag).toBeLessThanOrEqual(6);
      expect(a.delen[0]!.raster.y.length, k.laag).toBeLessThanOrEqual(6);
    }
  });
});

describe("H6, R5: inzetten", () => {
  test("referentie: flap vanaf x 80, y 84 (4×) en V-inkeping vanaf x 80, y 16 (8×), andere hoeken gespiegeld", () => {
    const a = referentie();
    const inzetten = a.inzetten.map((i) => ({ punt: i.punt, aantal: i.aantal, gespiegeld: i.gespiegeld }));
    expect(inzetten).toContainEqual({ punt: { x: 80, y: 84 }, aantal: 4, gespiegeld: true });
    expect(inzetten).toContainEqual({ punt: { x: 80, y: 16 }, aantal: 8, gespiegeld: true });
  });

  test("aantal inzetten = aantal typen; elke inzet begint op een rasterpunt", () => {
    const o = voorbeeldOntwerp();
    o.papiersoorten = [{ id: "p1", naam: "Papier", kleur: "#7fb3d5", vellen: [{ breedte: 1000, hoogte: 700, aantal: 1 }] }];
    o.bekleding = ["buiten-bak", "buiten-deksel", "kraag", "binnenbodem", "binnen-deksel"].map((vlakken) => ({ papier: "p1", vlakken, methode: "automatisch" as const }));
    const [a] = aftekeningen(berekenPapier(o, berekenMaten(o))[0]!);
    const details = a!.delen.flatMap((d) => d.details);
    expect(a!.inzetten).toHaveLength(new Set(details.map((d) => d.sleutel)).size);
    for (const d of a!.delen) {
      for (const det of d.details) {
        expect(d.raster.x, d.label).toContain(det.punt.x);
        expect(d.raster.y, d.label).toContain(det.punt.y);
      }
    }
  });

  test("schuine hoek zonder rasterpunt (binnenbodem): inzet vanaf de hoek van het deel", () => {
    const m = berekenMaten(voorbeeldOntwerp());
    const b = bouwBinnenbodemPapier(m); // 131 × 91, verstek 16
    const a = maakAftekening({ breedte: 200, hoogte: 200 }, [
      { deel: { id: "b", laag: "binnenbodem", naam: "binnenbodem", b: b.breedte, h: b.hoogte, looprichting: null, uitslag: b }, x: 0, y: 0, b: b.breedte, h: b.hoogte, gedraaid: false },
    ]);
    expect(a.inzetten).toHaveLength(1);
    expect(a.inzetten[0]!.aantal).toBe(4);
    const p = a.inzetten[0]!.punt;
    expect([0, 131]).toContain(p.x);
    expect([0, 91]).toContain(p.y);
  });
});

describe("H5, H6 R6: gedeelde snee", () => {
  function vel(breedte: number, hoogte: number, bekleding: { vlakken: string; methode: "automatisch" | "band"; f?: number }[]) {
    const o = voorbeeldOntwerp();
    o.papiersoorten = [{ id: "p1", naam: "Papier", kleur: "#7fb3d5", vellen: [{ breedte, hoogte, aantal: 1 }] }];
    o.bekleding = bekleding.map((b) => ({ papier: "p1", ...b }));
    const r = berekenPapier(o, berekenMaten(o))[0]!;
    return { r, a: aftekeningen(r)[0]! };
  }

  test("twee kruisen op A4 (export 0.1.0 nagebouwd): de armeinden zijn één x-snee", () => {
    const { r, a } = vel(297, 210, [
      { vlakken: "buiten-deksel", methode: "automatisch" },
      { vlakken: "binnen-deksel", methode: "automatisch" },
    ]);
    expect(r.status).not.toBe("past-niet");
    expect(a.delen.map((d) => d.deel.naam)).toEqual(["kruis", "kruis"]);
    expect(a.gedeeldeSneden).toEqual([{ as: "x", waarde: 132.5, delen: ["P1", "P2"] }]);
    // één liniaalwaarde voor de gedeelde rand
    expect(a.xLiniaal.filter((x) => x === 132.5)).toHaveLength(1);
    // de delen raken elkaar alleen langs de gedeelde rand
    const [p, q] = a.delen;
    expect(p!.x + p!.breedte).toBe(q!.x);
  });

  test("band + S1 van het deksel (flap 3) delen x 79,5 zoals in het origineel; S2 ligt tegen de band", () => {
    const { a } = vel(120, 250, [{ vlakken: "buiten-deksel", methode: "band", f: 3 }]);
    const naam = (label: string) => a.delen.find((d) => d.label === label)!.deel.naam;
    const x = a.gedeeldeSneden.find((s) => s.as === "x")!;
    expect(x.waarde).toBe(79.5);
    expect(x.delen.map(naam).sort()).toEqual(["S1", "band"]);
    const y = a.gedeeldeSneden.find((s) => s.as === "y")!;
    expect(y.delen.map(naam).sort()).toEqual(["S2", "band"]);
  });

  test("controleblok noemt de gedeelde snee", () => {
    const { a } = vel(297, 210, [
      { vlakken: "buiten-deksel", methode: "automatisch" },
      { vlakken: "binnen-deksel", methode: "automatisch" },
    ]);
    const svg = tekenAftekening(a, {
      titel: "A4",
      vanafLinks: "vanaf linkerrand",
      vanafBoven: "vanaf bovenrand",
      controleblok: "Controleblok",
      details: "Details",
      recht: "recht",
      schuin: "schuin",
      inzetPunt: (x, y) => `x ${x}, y ${y}`,
      inzetAantal: (n) => `${n}×`,
      gedeeldeSnee: (as, waarde, delen) => `${as} ${waarde} is één snee (${delen})`,
      gedeeldeSchuin: (x1, y1, x2, y2, delen) => `${x1} ${y1} ${x2} ${y2} (${delen})`,
      snijSchuinNa: (a, b) => `Snijd eerst de rechthoek van ${a} en ${b} uit. Snijd daarna de schuine lijn.`,
      legenda: [],
      getal: teksten.getal,
      deelnaam: (l) => l,
    }, "#7fb3d5");
    expect(svg).toContain("x 132,5 is één snee (P1, P2)");
  });

  test("delen zonder rechte rand tegen elkaar houden hun tussenruimte 2", () => {
    const leeg = { links: [], rechts: [], boven: [], onder: [] };
    const recht = { links: [[0, 50]], rechts: [[0, 50]], boven: [[0, 50]], onder: [[0, 50]] } as Randen;
    const zonder = deelIn([{ id: "a", b: 50, h: 50, looprichting: null, randen: leeg }, { id: "b", b: 40, h: 40, looprichting: null, randen: leeg }], [{ breedte: 100, hoogte: 50 }]);
    expect(zonder.plaatsingen.map((p) => p.x)).toEqual([0, 52]);
    const met = deelIn([{ id: "a", b: 50, h: 50, looprichting: null, randen: recht }, { id: "b", b: 40, h: 40, looprichting: null, randen: recht }], [{ breedte: 100, hoogte: 50 }]);
    expect(met.plaatsingen.map((p) => p.x)).toEqual([0, 50]);
  });
});

describe("H6, R7: geen opvulling over het vel", () => {
  test("geen afvalvlak en geen rasterlijnen over het hele vel", () => {
    const a = referentie();
    const svg = tekenAftekening(a, {
      titel: "P1",
      vanafLinks: "vanaf linkerrand",
      vanafBoven: "vanaf bovenrand",
      controleblok: "Controleblok",
      details: "Details",
      recht: "recht",
      schuin: "schuin",
      inzetPunt: (x, y) => `x ${x}, y ${y}`,
      inzetAantal: (n) => `${n}×`,
      gedeeldeSnee: (as, w, d) => `${as} ${w} is één snee (${d})`,
      gedeeldeSchuin: (x1, y1, x2, y2, d) => `${x1} ${y1} ${x2} ${y2} (${d})`,
      snijSchuinNa: (a, b) => `Snijd eerst de rechthoek van ${a} en ${b} uit. Snijd daarna de schuine lijn.`,
      legenda: [],
      getal: teksten.getal,
      deelnaam: (l) => l,
    }, "#7fb3d5");
    // geen rood afvalvlak
    expect(svg).not.toMatch(/fill="#d0302b"/);
    // geen lijn over de hele hoogte of breedte van het vel (alleen de velrand zelf)
    const opmaak = opmaakAftekening(a, teksten);
    const velB = a.vel.breedte * opmaak.schaal;
    const velH = a.vel.hoogte * opmaak.schaal;
    for (const m of svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)) {
      const [x1, y1, x2, y2] = m.slice(1).map(Number) as [number, number, number, number];
      expect(Math.abs(y2 - y1)).toBeLessThan(velH - 1);
      expect(Math.abs(x2 - x1)).toBeLessThan(velB - 1);
    }
    // wel: velrand dik
    expect(svg).toContain('stroke="#111" stroke-width="0.9"');
  });
});
