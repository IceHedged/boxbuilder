// H11.6, plan 0.2 T6: templates O3 clamshell, O4 kabinet, O5 ladekast.
import { metFrontplaat } from "./voorbeeld";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates";

const stuk = (r: TemplateResultaat, code: string) => r.karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

describe("H11.6 O3 clamshell (Li 210, Wi 144,5, Hk 45, Hb 45,5; D2)", () => {
  const r = berekenTemplate(nieuwOntwerpVan("o3", "nl"));

  it("dekselbak 216 × 150,5 × 95; G 220 × 97; H 150,5 × 97 (2×)", () => {
    expect(r.afgeleid).toMatchObject({ Hd: 95, c: 1 });
    expect(r.afgeleid.dekselbakL).toBe(216);
    expect(r.afgeleid.dekselbakW).toBe(150.5);
    expect(stuk(r, "G")).toEqual([[220, 97, 1]]);
    expect(stuk(r, "H")).toEqual([[150.5, 97, 2]]);
  });

  it("K1 = K3 = 226 × 157,5; K2 = 226 × 97; doos 226 × 157,5 × 101", () => {
    expect(stuk(r, "K1")).toEqual([[226, 157.5, 1]]);
    expect(stuk(r, "K3")).toEqual([[226, 157.5, 1]]);
    expect(stuk(r, "K2")).toEqual([[226, 97, 1]]);
    expect(r.buitenmaat).toEqual({ lengte: 226, breedte: 157.5, hoogte: 101 });
  });

  it("romp Hr = 94,5 en een lade; segment bak boven met 1 vak", () => {
    expect(r.afgeleid.Hr).toBe(94.5);
    expect(stuk(r, "LB")).toHaveLength(1);
    expect(r.segmenten.bakBoven!.maten.rijen.map((x) => x.vakken.length)).toEqual([1]);
  });

  it("test 24: Hd vastgezet 1 lager → waarschuwing Hd < romp + 0,5", () => {
    const o = nieuwOntwerpVan("o3", "nl");
    o.parameters.Hd = vast(94);
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("hd-onder-romp");
  });
});

describe("H11.6 O4 kabinet (Li 170, Wi 130, Hk 45, Hb 80; D2)", () => {
  const r = berekenTemplate(nieuwOntwerpVan("o4", "nl"));

  it("K1 = K3 = 180 × 138,5; K2 = 180 × 129; K0 = 180 × 49; K4 = 180 × 79,5; doos 180 × 138,5 × 133", () => {
    expect(stuk(r, "K1")).toEqual([[180, 138.5, 1]]);
    expect(stuk(r, "K2")).toEqual([[180, 129, 1]]);
    expect(stuk(r, "K0")).toEqual([[180, 49, 1]]);
    expect(stuk(r, "K4")).toEqual([[180, 79.5, 1]]);
    expect(r.buitenmaat).toEqual({ lengte: 180, breedte: 138.5, hoogte: 133 });
  });

  it("r = 4; K0 + K4 + 0,5 = Hr", () => {
    expect(r.afgeleid.r).toBe(4);
    expect(r.afgeleid.naad! + 79.5 + 0.5).toBe(r.afgeleid.Hr);
  });

  it("lade zonder frontplaat, r = 4 → 168 × 43, bodem 164 × 122", () => {
    expect(stuk(r, "LV")).toEqual([[168, 43, 2]]);
    expect(stuk(r, "LB")).toEqual([[164, 122, 1]]);
    expect(stuk(r, "LF")).toEqual([]);
  });

  it("segment bak boven: 2 kolommen, 1 : 2", () => {
    const vakken = r.segmenten.bakBoven!.maten.rijen[0]!.vakken;
    expect(vakken).toHaveLength(2);
    expect(vakken[1]! / vakken[0]!).toBeCloseTo(2);
  });

  it("test 25: naad 10 hoger → K0 +10, K4 −10", () => {
    const o = nieuwOntwerpVan("o4", "nl");
    o.parameters.naad = vast(59);
    const v = berekenTemplate(o);
    expect(stuk(v, "K0")).toEqual([[180, 59, 1]]);
    expect(stuk(v, "K4")).toEqual([[180, 69.5, 1]]);
  });

  it("test 26: r = 2 → waarschuwing r < dikte trekker + 1", () => {
    const o = nieuwOntwerpVan("o4", "nl");
    o.parameters.r = vast(2);
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("r-te-klein");
  });
});

describe("H11.6 O5 ladekast (Bi 160, D 125, n 3, Hk 42)", () => {
  const r = berekenTemplate(metFrontplaat(nieuwOntwerpVan("o5", "nl")));

  it("Z 125 × 134 (2×); P 160 × 125 (4×); R 164 × 134", () => {
    expect(stuk(r, "Z")).toEqual([[125, 134, 2]]);
    expect(stuk(r, "P")).toEqual([[160, 125, 4]]);
    expect(stuk(r, "R")).toEqual([[164, 134, 1]]);
  });

  it("lade 158 × 40, bodem 154 × 117 (3×); kast 164 × 127 × 134", () => {
    expect(stuk(r, "LV")).toEqual([[158, 40, 6]]);
    expect(stuk(r, "LF")).toEqual([[158, 40, 3]]);
    expect(stuk(r, "LB")).toEqual([[154, 117, 3]]);
    expect(r.buitenmaat).toEqual({ lengte: 164, breedte: 127, hoogte: 134 });
  });

  it("test 27: legplank 5 omhoog = lade eronder +5, lade erboven −5; kast gelijk", () => {
    const o = nieuwOntwerpVan("o5", "nl");
    o.parameters.Hk1 = vast(47);
    o.parameters.Hk2 = vast(37);
    const v = berekenTemplate(o);
    expect(v.buitenmaat.hoogte).toBe(134);
    expect(stuk(v, "LV")).toEqual([
      [158, 45, 2],
      [158, 35, 2],
      [158, 40, 2],
    ]);
  });

  it("melding: Hk < 20 → lade te laag", () => {
    const o = nieuwOntwerpVan("o5", "nl");
    o.parameters.Hk = vast(18);
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("lade-te-laag");
  });
});

describe("O3, O4, O5: geldige bestanden met 3D", () => {
  it("opslaan → openen; blokken binnen de buitenmaat", () => {
    for (const id of ["o3", "o4", "o5"] as const) {
      const o = nieuwOntwerpVan(id, "nl");
      expect(leesOntwerp(schrijfOntwerp(o))).toEqual({ ok: true, ontwerp: o });
      const r = berekenTemplate(o);
      expect(r.blokken.length).toBeGreaterThan(8);
      const hoog = Math.max(...r.blokken.map((b) => b.max[1]));
      expect(hoog, id).toBeCloseTo(r.buitenmaat.hoogte, 6);
    }
  });
});
