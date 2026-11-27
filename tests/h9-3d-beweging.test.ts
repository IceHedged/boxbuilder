// Plan 0.2, hoofdstuk 9 (T10): 3D generiek: scharnieren met een as, één schuif "open – dicht" in de goede
// volgorde, lades met een eigen schuif. Snapshots van de tekening per template.
import { describe, expect, it } from "vitest";
import { scharnierHoeken } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, nieuwOntwerpVan, TEMPLATE_INFO } from "../src/boxbuilder/kern/templates";
import { templatekaartSvg } from "../src/boxbuilder/teken/templatekaart";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";

describe("scharnieren", () => {
  it("elk scharnier verwijst naar bestaande blokken en een bestaande ouder", () => {
    for (const id of Object.keys(TEMPLATE_INFO) as TemplateId[]) {
      const r = berekenTemplate(nieuwOntwerpVan(id, "nl"));
      const ids = new Set(r.blokken.map((b) => b.id));
      const scharnieren = new Set((r.scharnieren ?? []).map((s) => s.id));
      for (const s of r.scharnieren ?? []) {
        for (const b of s.blokken) expect(ids.has(b), `${id}: ${b}`).toBe(true);
        if (s.ouder) expect(scharnieren.has(s.ouder), `${id}: ${s.ouder}`).toBe(true);
        expect(Math.hypot(...s.as)).toBeCloseTo(1);
      }
      for (const l of r.lades ?? []) for (const b of l.blokken) expect(ids.has(b), `${id}: ${b}`).toBe(true);
    }
  });

  it("dicht = alle hoeken 0; open = alle hoeken vol", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "C"));
    const dicht = scharnierHoeken(r.scharnieren!, 0);
    const open = scharnierHoeken(r.scharnieren!, 1);
    for (const s of r.scharnieren!) {
      expect(dicht[s.id]).toBe(0);
      expect(open[s.id]).toBeCloseTo(s.hoek);
    }
  });

  it("chitsu: dicht in de volgorde E → F → S1/P1 → S2/P3; openen gaat andersom", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "C"));
    const s = r.scharnieren!;
    const volgorde = (id: string) => s.find((x) => x.id === id)!.volgorde;
    expect(volgorde("E1")).toBeLessThan(volgorde("F1"));
    expect(volgorde("F1")).toBeLessThan(volgorde("S1"));
    expect(volgorde("S1")).toBe(volgorde("P1"));
    expect(volgorde("P1")).toBeLessThan(volgorde("S2"));
    expect(volgorde("S2")).toBe(volgorde("P3"));
    // een kwart open: alleen S2/P3 (sluit als laatste, opent als eerste)
    const kwart = scharnierHoeken(s, 0.25);
    expect(Math.abs(kwart.S2!)).toBeCloseTo(Math.PI / 2);
    expect(kwart.S1).toBe(0);
    expect(kwart.E1).toBe(0);
  });

  // plan 0.5, N3: K4 is een deel van het L-deksel (K3 + K4)
  it("O4: K0 sluit eerst, het L-deksel erover", () => {
    const s = berekenTemplate(nieuwOntwerpVan("o4", "nl")).scharnieren!;
    expect(s.find((x) => x.id === "K0")!.volgorde).toBeLessThan(s.find((x) => x.id === "deksel")!.volgorde);
  });

  it("lades: O3 en O4 één, O5 één per lade", () => {
    expect(berekenTemplate(nieuwOntwerpVan("o3", "nl")).lades).toHaveLength(1);
    expect(berekenTemplate(nieuwOntwerpVan("o4", "nl")).lades).toHaveLength(1);
    expect(berekenTemplate(nieuwOntwerpVan("o5", "nl")).lades).toHaveLength(3);
  });
});

describe("snapshots: tekening per template (dicht)", () => {
  for (const id of Object.keys(TEMPLATE_INFO) as TemplateId[]) {
    it(id, async () => {
      const r = berekenTemplate(nieuwOntwerpVan(id, "nl"));
      await expect(templatekaartSvg(r.blokken)).toMatchFileSnapshot(`__snapshots__/template-${id}.svg`);
    });
  }
});

describe("aftekening van de kartondelen (rechthoeken, R1–R8)", () => {
  it("O5: alle platen op het grijsbord, met gedeelde sneden (P-platen)", async () => {
    const { kartonAftekeningen } = await import("../src/boxbuilder/kern/kartonindeling");
    const r = berekenTemplate(nieuwOntwerpVan("o5", "nl"));
    const a = kartonAftekeningen(r.karton);
    const aantal = r.karton.reduce((s, p) => s + p.aantal, 0);
    expect(a.flatMap((x) => x.delen)).toHaveLength(aantal);
    const sneden = a.flatMap((x) => x.gedeeldeSneden);
    expect(sneden.length).toBeGreaterThan(0);
    // R1: een rechthoek heeft alleen zijn vier randen als raster
    for (const d of a[0]!.delen) {
      expect(d.raster.x.length).toBeLessThanOrEqual(2);
      expect(d.raster.y.length).toBeLessThanOrEqual(2);
      expect(d.details).toEqual([]);
    }
  });

  it("O2: K1 en K3 (gelijk) delen een snee", async () => {
    const { kartonAftekeningen } = await import("../src/boxbuilder/kern/kartonindeling");
    const r = berekenTemplate(nieuwOntwerpVan("o2", "nl"));
    const a = kartonAftekeningen(r.karton);
    const labels = a.flatMap((x) => x.gedeeldeSneden.flatMap((s) => s.delen));
    expect(labels).toEqual(expect.arrayContaining(["K1", "K3"]));
  });
});
