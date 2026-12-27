// H11.6, plan 0.2 T3: templates O1 vakkenbak en O2 scharnierdoos, met presets.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import { berekenTemplate, nieuwOntwerpVan, TEMPLATE_INFO } from "../src/boxbuilder/kern/templates";

const stuk = (r: ReturnType<typeof berekenTemplate>, code: string) =>
  r.karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);

describe("H11.6 O1 vakkenbak (225 × 150 × 35, 3 + 3)", () => {
  const r = berekenTemplate(nieuwOntwerpVan("o1", "nl"));

  it("buiten 229 × 154 × 37; hs 33,5", () => {
    expect(r.buitenmaat).toEqual({ lengte: 229, breedte: 154, hoogte: 37 });
    expect(r.afgeleid.hs).toBe(33.5);
  });

  it("lang schot 224,5 × 33,5; kort schot 73,5 × 33,5 (4×)", () => {
    expect(stuk(r, "SL")).toEqual([[224.5, 33.5, 1]]);
    expect(stuk(r, "SK")).toEqual([[73.5, 33.5, 4]]);
    expect(stuk(r, "A")).toEqual([[225, 150, 1]]);
    expect(stuk(r, "B")).toEqual([[229, 37, 2]]);
    expect(stuk(r, "C")).toEqual([[150, 37, 2]]);
  });

  it("segment bak: 2 rijen van 3 vakken", () => {
    const seg = r.segmenten.bak!;
    expect(seg.maten.rijen.map((rij) => rij.vakken.length)).toEqual([3, 3]);
    expect(seg.maten.rijen[0]!.maat).toBeCloseTo(73.6);
  });

  it("3D: bak, 1 lang en 4 korte schotten, alles binnen de buitenmaat", () => {
    expect(r.blokken.filter((b) => b.code === "SL")).toHaveLength(1);
    expect(r.blokken.filter((b) => b.code === "SK")).toHaveLength(4);
    for (const b of r.blokken) {
      expect(b.max[0] - b.min[0]).toBeLessThanOrEqual(229 + 1e-9);
      expect(b.max[1]).toBeLessThanOrEqual(37 + 1e-9);
    }
  });

  it("preset pennenbak: 120 × 46 × 72, 1 schot op 78", () => {
    const preset = TEMPLATE_INFO.o1.presets.find((p) => p.id === "pennenbak")!;
    const p = berekenTemplate(nieuwOntwerpVan("o1", "nl", preset.id));
    expect(p.buitenmaat).toEqual({ lengte: 124, breedte: 50, hoogte: 74 });
    const vakken = p.segmenten.bak!.maten.rijen[0]!.vakken;
    expect(vakken).toHaveLength(2);
    expect(vakken[0]).toBe(78);
    expect(stuk(p, "SK")).toHaveLength(1);
    expect(stuk(p, "SL")).toEqual([]);
  });
});

describe("H11.6 O2 scharnierdoos (speelkaarten)", () => {
  const r = berekenTemplate(nieuwOntwerpVan("o2", "nl"));

  it("bak 135 × 92,5 × 24; K1 = K3 = 145,5 × 102; K2 = 145,5 × 26,5; doos 145,5 × 102 × 30,5", () => {
    expect(stuk(r, "A")).toEqual([[135, 92.5, 1]]);
    expect(stuk(r, "K1")).toEqual([[145.5, 102, 1]]);
    expect(stuk(r, "K3")).toEqual([[145.5, 102, 1]]);
    expect(stuk(r, "K2")).toEqual([[145.5, 26.5, 1]]);
    expect(r.buitenmaat).toEqual({ lengte: 145.5, breedte: 102, hoogte: 30.5 });
    expect(r.afgeleid).toMatchObject({ uk: 3, g: 3, hs: 22.5 });
  });

  it("2 vakken 66 × 92", () => {
    const rij = r.segmenten.bak!.maten.rijen;
    expect(rij).toHaveLength(1);
    expect(rij[0]!.vakken.map((v) => Math.floor(v * 2) / 2)).toEqual([66, 66]);
    expect(Math.floor(rij[0]!.maat * 2) / 2).toBe(92);
  });

  it("vastgezette uk werkt door in K1 en K3", () => {
    const o = nieuwOntwerpVan("o2", "nl");
    o.parameters.uk = { waarde: 6, bron: "gebruiker", status: "vastgezet" };
    const v = berekenTemplate(o);
    expect(stuk(v, "K1")).toEqual([[151.5, 105, 1]]);
  });

  it("melding als een vastgezet schot het deksel raakt", () => {
    const o = nieuwOntwerpVan("o2", "nl");
    o.segmenten!.bak!.schotHoogte = { waarde: 24, bron: "gebruiker", status: "vastgezet" };
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("schot-raakt-deksel");
  });
});

describe("plan 0.2 2.4: elk nieuw ontwerp is een geldig bestand", () => {
  it("O1 en O2 (en de kraagdoos) openen na opslaan zonder fout", () => {
    for (const id of ["kraagdoos", "o1", "o2"] as const) {
      const o = nieuwOntwerpVan(id, "nl");
      // 27.33, OZ1–OZ3 (0.9.7, stap C3): openen zet O1 en O2 om naar de modulaire doos; een bestand in de vrije modus
      // houdt de oude template (EK4) en opent zonder verschil
      expect(leesOntwerp(schrijfOntwerp(o))).toEqual({ ok: true, ontwerp: zetOm(o) });
      const vrij = { ...o, modus: "vrij" as const };
      expect(leesOntwerp(schrijfOntwerp(vrij))).toEqual({ ok: true, ontwerp: vrij });
      expect(berekenTemplate(o).blokken.length).toBeGreaterThan(0);
    }
  });
});
