// H12: vakindeling: generator V1–V8, vastzetten, bewerkingen, slepen (SL), methode kruis (H12.6).
import { appendFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  bewerk,
  controleer,
  gelijkeIndeling,
  kanKruis,
  varianten,
  vakMaten,
  verschuifSchot,
  herstelSchot,
} from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { Vakindeling } from "../src/boxbuilder/kern/ontwerp";

const ts = 2.4;
const O1 = { lengte: 224.6, breedte: 149.6 };
const O2 = { lengte: 134.6, breedte: 92.1 };
const regels = { vmin: 20, vmax: 4 };

function vakken(vi: Vakindeling, netto = O1) {
  const m = vakMaten(vi, netto, ts);
  return m.rijen.flatMap((r) => r.vakken.map((v) => [v, r.maat]));
}

describe("H12.2 generator", () => {
  it("V6: n = 6 op O1 (225 × 150) geeft 8 varianten; de eerste is 3 + 3", () => {
    const v = varianten(6, O1, ts, regels);
    expect(v).toHaveLength(8);
    expect(v[0]!.label).toEqual({ soort: "rijen", aantallen: [3, 3], dubbel: false });
    expect(v[0]!.vakindeling.richting).toBe("lengte");
  });

  it("n = 1 geeft 1 variant", () => {
    const v = varianten(1, O1, ts, regels);
    expect(v).toHaveLength(1);
    expect(v[0]!.label.aantallen).toEqual([1]);
  });

  it("V5: n = 2 op 135 × 92,5 geeft geen dubbelen", () => {
    const v = varianten(2, O2, ts, regels);
    const sleutels = v.map((x) => x.sleutel);
    expect(new Set(sleutels).size).toBe(sleutels.length);
    expect(v.length).toBeGreaterThanOrEqual(1);
  });

  it("V4: geen vak kleiner dan vmin, geen verhouding boven 1 : vmax", () => {
    for (const n of [1, 2, 3, 4, 6, 8, 12]) {
      for (const v of varianten(n, O1, ts, regels)) {
        for (const [a, b] of vakken(v.vakindeling)) {
          expect(Math.min(a!, b!)).toBeGreaterThanOrEqual(20);
          expect(Math.max(a!, b!) / Math.min(a!, b!)).toBeLessThanOrEqual(4 + 1e-9);
        }
        expect(vakken(v.vakindeling)).toHaveLength(n);
      }
    }
  });

  it("V7: dezelfde invoer geeft dezelfde varianten in dezelfde volgorde", () => {
    expect(varianten(7, O1, ts, regels)).toEqual(varianten(7, O1, ts, regels));
  });

  it("V8: geen variant mogelijk → lege lijst", () => {
    expect(varianten(24, { lengte: 60, breedte: 40 }, ts, regels)).toEqual([]);
  });

  it("rekentijd n = 24 < 50 ms", () => {
    varianten(24, O1, ts, regels); // opwarmen
    // de snelste van 5 metingen: een drukke CI-runner (parallelle testbestanden) geeft anders ruis
    let snelste = Infinity;
    let v: ReturnType<typeof varianten> = [];
    for (let i = 0; i < 5; i++) {
      const start = performance.now();
      v = varianten(24, { lengte: 400, breedte: 300 }, ts, regels);
      snelste = Math.min(snelste, performance.now() - start);
    }
    // O9-1 (bouwplan 0.9, ronde 0.9.0): MEET_O9=<bestand> schrijft de snelste meting weg, voor de meting in de volle run
    // van `npm test`. De grens van 50 ms blijft (SD6, G16).
    if (process.env.MEET_O9) appendFileSync(process.env.MEET_O9, `${snelste.toFixed(2)}\n`);
    expect(snelste).toBeLessThan(50);
    expect(v.length).toBeGreaterThan(0);
  });
});

describe("H12.3 vastzetten en bewerken", () => {
  it("een vastgezette rij blijft gelijk bij een andere Li", () => {
    const vi: Vakindeling = {
      richting: "breedte",
      methode: "doorlopend",
      rijen: [
        { aandeel: 1, vastMm: 60, vakken: [{ aandeel: 1 }, { aandeel: 1 }] },
        { aandeel: 1, vakken: [{ aandeel: 1 }] },
        { aandeel: 1, vakken: [{ aandeel: 1 }] },
      ],
    };
    const a = vakMaten(vi, O1, ts);
    const b = vakMaten(vi, { ...O1, lengte: O1.lengte + 20 }, ts);
    expect(a.rijen[0]!.maat).toBe(60);
    expect(b.rijen[0]!.maat).toBe(60);
    expect(b.rijen[1]!.maat).toBeCloseTo(a.rijen[1]!.maat + 10);
  });

  it("controleer meldt welke rij en welk vak te klein is", () => {
    const vi: Vakindeling = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1, vastMm: 210 }, { aandeel: 1 }] }] };
    expect(controleer(vi, O1, ts, regels)).toEqual([{ rij: 0, vak: 1, reden: "te-klein" }]);
  });

  it("bewerkingen: vak erbij, rij erbij, draai, gelijk verdelen", () => {
    let vi = gelijkeIndeling("lengte", [3, 3]);
    vi = bewerk(vi, { soort: "vak-erbij", rij: 0 });
    expect(vi.rijen.map((r) => r.vakken.length)).toEqual([4, 3]);
    vi = bewerk(vi, { soort: "rij-erbij" });
    expect(vi.rijen).toHaveLength(3);
    vi = bewerk(vi, { soort: "draai" });
    expect(vi.richting).toBe("breedte");
    vi = bewerk(vi, { soort: "rij-weg", rij: 2 });
    vi = bewerk(vi, { soort: "vak-weg", rij: 0 });
    vi = bewerk(vi, { soort: "zet-vak", rij: 0, vak: 0, mm: 50 });
    expect(vi.rijen[0]!.vakken[0]!.vastMm).toBe(50);
    vi = bewerk(vi, { soort: "gelijk" });
    expect(vi.rijen.flatMap((r) => r.vakken).every((v) => v.vastMm === undefined && v.aandeel === 1)).toBe(true);
    expect(vi.rijen.every((r) => r.vastMm === undefined)).toBe(true);
  });
});

describe("H12.5 schotten slepen", () => {
  it("SL2, SL6: schot tussen vak 1 en 2 +10: vak 1 +10, vak 2 −10, beide vastgezet; de rest gelijk (test 19)", () => {
    const vi = gelijkeIndeling("lengte", [3, 3]);
    const voor = vakMaten(vi, O1, ts);
    const r = verschuifSchot(vi, O1, ts, regels, { soort: "vak", rij: 0, na: 0 }, 10);
    const na = vakMaten(r.vakindeling, O1, ts);
    expect(na.rijen[0]!.vakken[0]).toBeCloseTo(voor.rijen[0]!.vakken[0]! + 10);
    expect(na.rijen[0]!.vakken[1]).toBeCloseTo(voor.rijen[0]!.vakken[1]! - 10);
    expect(na.rijen[0]!.vakken[2]).toBeCloseTo(voor.rijen[0]!.vakken[2]!);
    expect(na.rijen[1]!.vakken).toEqual(voor.rijen[1]!.vakken);
    expect(r.vakindeling.rijen[0]!.vakken[0]!.vastMm).toBeDefined();
    expect(r.vakindeling.rijen[0]!.vakken[1]!.vastMm).toBeDefined();
    expect(r.vakindeling.rijen[0]!.vakken[2]!.vastMm).toBeUndefined();
  });

  it("SL3: sprong 0,5 mm; met fijn 0,1", () => {
    const vi = gelijkeIndeling("lengte", [2]);
    const a = verschuifSchot(vi, O1, ts, regels, { soort: "vak", rij: 0, na: 0 }, 3.3);
    expect(a.verschuiving).toBe(3.5);
    const b = verschuifSchot(vi, O1, ts, regels, { soort: "vak", rij: 0, na: 0 }, 3.33, true);
    expect(b.verschuiving).toBeCloseTo(3.3);
  });

  it("SL5: het schot stopt bij vmin", () => {
    const vi = gelijkeIndeling("lengte", [2]);
    const r = verschuifSchot(vi, O1, ts, regels, { soort: "vak", rij: 0, na: 0 }, 500);
    const m = vakMaten(r.vakindeling, O1, ts);
    // vak 2 is minstens vmin en hoogstens 4 × zo lang als breed
    expect(m.rijen[0]!.vakken[1]).toBeGreaterThanOrEqual(149.6 / 4 - 1e-9);
    expect(r.begrensd).toBe(true);
  });

  it("rijschot verschuift twee rijen", () => {
    const vi = gelijkeIndeling("lengte", [3, 3]);
    const r = verschuifSchot(vi, O1, ts, regels, { soort: "rij", na: 0 }, -5);
    const m = vakMaten(r.vakindeling, O1, ts);
    expect(m.rijen[0]!.maat).toBeCloseTo(73.6 - 5);
    expect(m.rijen[1]!.maat).toBeCloseTo(73.6 + 5);
  });

  it("SL7: dubbelklik: de twee vakken weer gelijk en afgeleid", () => {
    const vi = gelijkeIndeling("lengte", [3]);
    const r = verschuifSchot(vi, O1, ts, regels, { soort: "vak", rij: 0, na: 0 }, 10).vakindeling;
    const h = herstelSchot(r, { soort: "vak", rij: 0, na: 0 });
    expect(h.rijen[0]!.vakken[0]!.vastMm).toBeUndefined();
    expect(h.rijen[0]!.vakken[1]!.vastMm).toBeUndefined();
    const m = vakMaten(h, O1, ts);
    expect(m.rijen[0]!.vakken[0]).toBeCloseTo(m.rijen[0]!.vakken[1]!);
  });
});

describe("H12.6 methode kruis", () => {
  it("alleen bij een regelmatig raster", () => {
    expect(kanKruis(gelijkeIndeling("lengte", [3, 3]), O1, ts)).toBe(true);
    expect(kanKruis(gelijkeIndeling("lengte", [3, 2]), O1, ts)).toBe(false);
    const scheef = verschuifSchot(gelijkeIndeling("lengte", [3, 3]), O1, ts, regels, { soort: "vak", rij: 0, na: 0 }, 5).vakindeling;
    expect(kanKruis(scheef, O1, ts)).toBe(false);
  });

  it("O1 met kruis: 1 lang schot en 2 doorlopende korte schotten met inkeping", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    o.segmenten!.bak!.vakindeling!.methode = "kruis";
    const r = berekenTemplate(o);
    expect(r.karton.filter((d) => d.code === "SK").map((d) => [d.lengte, d.aantal])).toEqual([[149.5, 2]]);
    expect(r.meldingen).toEqual([]);
  });

  it("kruis bij een onregelmatig raster: doorlopend met een melding", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    o.segmenten!.bak!.vakindeling = { ...gelijkeIndeling("lengte", [3, 2]), methode: "kruis" };
    const r = berekenTemplate(o);
    expect(r.meldingen.map((m) => m.code)).toContain("kruis-niet-regelmatig");
    expect(r.karton.filter((d) => d.code === "SK").reduce((s, d) => s + d.aantal, 0)).toBe(3);
  });
});

describe("H12.5 SL8: slepen bij kruis", () => {
  it("een kort schot schuift in alle rijen; het raster blijft regelmatig", async () => {
    const { sleepSchot } = await import("../src/boxbuilder/kern/bouwstenen/vakindeling");
    const vi = { ...gelijkeIndeling("lengte", [3, 3]), methode: "kruis" as const };
    const r = sleepSchot(vi, O1, ts, regels, { soort: "vak", rij: 0, na: 1 }, 7);
    expect(r.verschuiving).toBe(7);
    expect(kanKruis(r.vakindeling, O1, ts)).toBe(true);
    const m = vakMaten(r.vakindeling, O1, ts);
    expect(m.rijen[1]!.vakken[1]).toBeCloseTo(m.rijen[0]!.vakken[1]!);
  });
});
