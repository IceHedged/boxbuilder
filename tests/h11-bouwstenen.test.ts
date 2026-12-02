// H11 bouwstenen, H13 sluiting: testwaarden uit plan 0.2 (3.6) en H11.6, H11.7.
import { describe, expect, it } from "vitest";
import { bouwBak } from "../src/boxbuilder/kern/bouwstenen/bak";
import { bouwKast } from "../src/boxbuilder/kern/bouwstenen/kast";
import { bouwLade } from "../src/boxbuilder/kern/bouwstenen/lade";
import { bouwChitsu, hoekmarge, presetOpties } from "../src/boxbuilder/kern/bouwstenen/platenrij";
import { bouwRomp } from "../src/boxbuilder/kern/bouwstenen/romp";
import { bouwSchotten, schotHoogte } from "../src/boxbuilder/kern/bouwstenen/schotten";
import { lus, sluitingen, vrijeLengte } from "../src/boxbuilder/kern/bouwstenen/sluiting";

const t = 2;
const p = 0.2;
const maat = (d: { lengte: number; breedte: number }) => [d.lengte, d.breedte];

describe("H11.1 bak", () => {
  it("O1 225 × 150 × 35 → karton buiten 229 × 154 × 37", () => {
    const bak = bouwBak(225, 150, 35, t, p);
    expect(maat(bak.A)).toEqual([225, 150]);
    expect(maat(bak.B)).toEqual([229, 37]);
    expect(maat(bak.C)).toEqual([150, 37]);
    expect(bak.karton).toEqual({ lengte: 229, breedte: 154, hoogte: 37 });
    expect(bak.bekleed.lengte).toBeCloseTo(229.4);
    expect(bak.bekleed.hoogte).toBeCloseTo(37.2);
    expect(bak.netto.lengte).toBeCloseTo(224.6);
  });
});

describe("H11.2 schotten", () => {
  it("O1: hs = 33,5; lang schot 224,5 × 33,5; kort schot 73,5 × 33,5 (4×)", () => {
    const hs = schotHoogte(35, p);
    expect(hs).toBe(33.5);
    const rij = (149.6 - 2.4) / 2;
    const s = bouwSchotten(
      { richting: "lengte", methode: "doorlopend", A: 224.6, B: 149.6, rijen: [{ maat: rij, vakken: [72, 72, 72] }, { maat: rij, vakken: [72, 72, 72] }] },
      hs,
      t,
      p,
    );
    expect(s.lang.map((d) => [d.lengte, d.breedte, d.aantal])).toEqual([[224.5, 33.5, 1]]);
    expect(s.kort.map((d) => [d.lengte, d.breedte, d.aantal])).toEqual([[73.5, 33.5, 4]]);
    // H11.2: schotpapier = (lengte + 2 × 8) × (2hs + t)
    expect(s.papier.map((d) => [d.lengte, d.breedte, d.aantal])).toEqual([
      [240.5, 69, 1],
      [89.5, 69, 4],
    ]);
    expect(s.inkeping).toBeUndefined();
  });

  it("kruis: elk schot loopt door; inkeping ts + 0,3 breed, hs / 2 diep", () => {
    const s = bouwSchotten(
      { richting: "lengte", methode: "kruis", A: 224.6, B: 149.6, rijen: [{ maat: 73.6, vakken: [73.27, 73.27, 73.27] }, { maat: 73.6, vakken: [73.27, 73.27, 73.27] }] },
      33.5,
      t,
      p,
    );
    expect(s.lang.map((d) => [d.lengte, d.aantal])).toEqual([[224.5, 1]]);
    expect(s.kort.map((d) => [d.lengte, d.aantal])).toEqual([[149.5, 2]]);
    expect(s.inkeping?.breedte).toBeCloseTo(2.7);
    expect(s.inkeping?.diepte).toBe(16.75);
  });

  it("geen schotten bij 1 vak", () => {
    const s = bouwSchotten({ richting: "lengte", methode: "doorlopend", A: 100, B: 50, rijen: [{ maat: 50, vakken: [100] }] }, 30, t, p);
    expect(s.lang).toEqual([]);
    expect(s.kort).toEqual([]);
  });
});

describe("H11.3 kast", () => {
  it("O2: K1 = K3 = 145,5 × 102; K2 = 145,5 × 26,5 (beklede bak 135 × 92,5 × 24)", () => {
    const bak = bouwBak(135, 92.5, 24, t, p);
    const kast = bouwKast({ L: bak.bekleed.lengte, uk: 3, diepte: bak.bekleed.breedte + t + 3, rug: bak.bekleed.hoogte, t, g: 3 });
    expect(maat(kast.K1)).toEqual([145.5, 102]);
    expect(maat(kast.K3)).toEqual([145.5, 102]);
    expect(maat(kast.K2)).toEqual([145.5, 26.5]);
    expect(kast.dicht).toEqual({ lengte: 145.5, breedte: 102, hoogte: 30.5 });
    // H2.1: linnen in één stuk, spleet g, omslag 15
    expect(kast.linnen).toEqual({ lengte: 145.5 + 30, breedte: 102 + 3 + 26.5 + 3 + 102 + 30 });
  });

  it("O4: K0 + K4 + 0,5 = Hr, kleppen aan K1 en K3", () => {
    const kast = bouwKast({ L: 174, uk: 3, diepte: 134 + 2 * p + 2 * t, rug: 129, t, g: 3, K0: 2 * t + 45, K4: 129 - 49 - 0.5 });
    expect(maat(kast.K1)).toEqual([180, 138.5]);
    expect(maat(kast.K2)).toEqual([180, 129]);
    expect(maat(kast.K0!)).toEqual([180, 49]);
    expect(maat(kast.K4!)).toEqual([180, 79.5]);
    expect(kast.dicht.hoogte).toBe(133);
  });
});

describe("H11.4 romp", () => {
  it("O4: Hr = t + Hk + t + Hb = 129; ladevak 170 × 45 × 132", () => {
    const romp = bouwRomp(170, 130, 45, 80, t, p);
    expect(romp.Hr).toBe(129);
    expect(maat(romp.A)).toEqual([170, 130]);
    expect(maat(romp.T)).toEqual([170, 130]);
    expect(maat(romp.achter)).toEqual([174, 129]);
    expect(maat(romp.voorBoven)).toEqual([174, 82]);
    expect(maat(romp.zij)).toEqual([130, 129]);
    expect(romp.zij.aantal).toBe(2);
    expect(romp.ladevak).toEqual({ lengte: 170, hoogte: 45, diepte: 132 });
    expect(romp.karton).toEqual({ lengte: 174, breedte: 134, hoogte: 129 });
  });
});

describe("H11.5 lade", () => {
  it("O4: zonder frontplaat, r = 4 → 168 × 43, bodem 164 × 122", () => {
    const lade = bouwLade({ B: 170, H: 45, D: 132, t, p, sl: 1, tf: 0, r: 4 });
    expect([lade.lengte, lade.hoogte, lade.diepte]).toEqual([168, 43, 126]);
    expect(maat(lade.bodem)).toEqual([164, 122]);
    expect(maat(lade.voorAchter)).toEqual([168, 43]);
    expect(maat(lade.zij)).toEqual([122, 43]);
    expect(lade.front).toBeUndefined();
  });

  it("O5: frontplaat tf = t (D4) → 158 × 40, bodem 154 × 117", () => {
    const lade = bouwLade({ B: 160, H: 42, D: 125, t, p, sl: 1, tf: t, r: 0 });
    expect([lade.lengte, lade.hoogte]).toEqual([158, 40]);
    expect(maat(lade.bodem)).toEqual([154, 117]);
    expect(maat(lade.front!)).toEqual([158, 40]);
  });
});

describe("H11.7 platenrij (chitsu), 3 × A5 × 5 (plan 0.5, 8.5)", () => {
  it("A: 150 × 212 / 20 / 150 / 22 / 152; dicht 154 × 212 × 22; linnen 536 × 242", () => {
    const c = bouwChitsu(presetOpties("A"), 148, 210, 15, t, 3);
    expect([c.Wc, c.Hc, c.Tc]).toEqual([150, 212, 16]);
    expect(c.rij.map((d) => [d.code, d.lengte, d.breedte])).toEqual([
      ["P1", 150, 212],
      ["S1", 20, 212],
      ["P2", 150, 212],
      ["S2", 22, 212],
      ["P3", 152, 212],
    ]);
    expect(c.dicht).toEqual({ lengte: 154, breedte: 212, hoogte: 22 });
    // CH2: buitenlinnen in één stuk
    expect(c.linnen).toEqual({ lengte: 536, breedte: 242 });
    expect(c.kop).toEqual([]);
    expect(c.meldingen).toEqual([]);
  });

  it("A, CH4: binnenlinnen S1 = 20 + 6 + 30 = 56 × 210; S2 = 58 × 210", () => {
    const c = bouwChitsu(presetOpties("A"), 148, 210, 15, t, 3);
    expect(c.binnenlinnen.map((b) => [b.code, b.breedte, b.lengte, b.aantal])).toEqual([
      ["S1", 56, 210, 1],
      ["S2", 58, 210, 1],
    ]);
  });

  it("N10, CH3: hoekmarge hm = 1,5 × t + 0,5 (t = 2 → 3,5; t = 3 → 5)", () => {
    expect(hoekmarge(2)).toBe(3.5);
    expect(hoekmarge(3)).toBe(5);
    expect(bouwChitsu(presetOpties("A"), 148, 210, 15, 2, 3).hm).toBe(3.5);
    expect(bouwChitsu(presetOpties("A"), 148, 210, 15, 3, 4).hm).toBe(5);
  });

  it("B: kopkleppen van bord; S1 22, S2 24, F1 106, F2 105; kruis 540 × 505 in één stuk", () => {
    const c = bouwChitsu(presetOpties("B"), 148, 210, 15, t, 3);
    expect(c.rij.every((d) => d.breedte === 216)).toBe(true);
    expect(c.rij.map((d) => d.lengte)).toEqual([150, 22, 150, 24, 152]);
    expect(c.kop.map((d) => [d.code, d.lengte, d.breedte, d.aantal])).toEqual([
      ["E", 150, 18, 2],
      ["F1", 148, 106, 1],
      ["F2", 148, 105, 1],
    ]);
    // 8.5: F1 + F2 + 1 = Hc
    expect(106 + 105 + 1).toBe(c.Hc);
    expect(c.linnen).toEqual({ lengte: 540, breedte: 505 });
    expect(c.dicht).toEqual({ lengte: 154, breedte: 216, hoogte: 24 });
  });

  it("B, CH4: binnenlinnen S1 58 × 214, S2 60 × 214, E 54 × 148 (2×)", () => {
    const c = bouwChitsu(presetOpties("B"), 148, 210, 15, t, 3);
    expect(c.binnenlinnen.map((b) => [b.code, b.breedte, b.lengte, b.aantal])).toEqual([
      ["S1", 58, 214, 1],
      ["S2", 60, 214, 1],
      ["E", 54, 148, 2],
    ]);
  });

  it("C: S1 22; S2 24; E 150 × 18; F1 78; F2 133; dicht 154 × 216 × 24", () => {
    const c = bouwChitsu(presetOpties("C"), 148, 210, 15, t, 3);
    expect(c.rij.map((d) => d.lengte)).toEqual([150, 22, 150, 24, 152]);
    expect(c.kop.map((d) => [d.code, d.lengte, d.breedte])).toEqual([
      ["E", 150, 18],
      ["F1", 148, 78],
      ["F2", 148, 133],
    ]);
    expect(c.dicht).toEqual({ lengte: 154, breedte: 216, hoogte: 24 });
  });

  it("melding: Tc > 0,4 × Wc → inhoud te dik", () => {
    expect(bouwChitsu(presetOpties("A"), 100, 150, 45, t, 3).meldingen).toEqual(["inhoud-te-dik"]);
  });
});

describe("H13 sluiting", () => {
  it("S3: rand ≤ 250 → 2, > 250 → 3; afstand 0,22 × lengte, minstens 30", () => {
    expect(sluitingen(212)).toEqual([46.64, 212 - 46.64].map((x) => expect.closeTo(x, 6)));
    expect(sluitingen(260)).toHaveLength(3);
    expect(sluitingen(260)[1]).toBe(130);
    expect(sluitingen(120)[0]).toBe(30);
  });
  it("S3: rand < 90 → 1 sluiting in het midden (twee pennen van 30 overlappen daar); 90 → 2", () => {
    expect(sluitingen(62)).toEqual([31]);
    expect(sluitingen(89.9)).toHaveLength(1);
    expect(sluitingen(90)).toEqual([30, 60]);
    // een aantal dat de gebruiker kiest, blijft
    expect(sluitingen(62, 2)).toHaveLength(2);
  });

  it("S4: vrije lengte = afstand klepkant tot midden lus + 12 (O4 24,5; chitsu A 24, C 25)", () => {
    expect(vrijeLengte(12.5)).toBe(24.5);
    expect(vrijeLengte(20 / 2 + t)).toBe(24);
    expect(vrijeLengte(22 / 2 + t)).toBe(25);
  });

  it("S5: lus: afstand sneden pen + 3, snede lus + 1, hoogte pendikte + 1", () => {
    expect(lus()).toEqual({ afstandSneden: 10, snedeLengte: 7, hoogte: 4 });
  });
});
