// H11.7 chitsu A, B, C en H13 sluiting: testwaarden 3 × A5 × 5 (W 148, H 210, T = 3 × 5).
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenTemplate, nieuwOntwerpVan, TEMPLATE_INFO } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates";

const stuk = (r: TemplateResultaat, code: string) => r.karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

describe("H11.7 chitsu", () => {
  it("preset 3 × A5 × 5: invoer W 148, H 210, aantal 3 × dikte 5", () => {
    const preset = TEMPLATE_INFO.chitsu.presets.find((p) => p.id === "a5x3")!;
    expect(preset.parameters).toMatchObject({ W: 148, H: 210, aantal: 3, dikte: 5 });
  });

  it("A: P1 150 × 212, S1 20, P2 150, S2 22, P3 152; dicht 154 × 212 × 22; linnen 536 × 242", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "a5x3"));
    expect(stuk(r, "P1")).toEqual([[150, 212, 1]]);
    expect(stuk(r, "S1")).toEqual([[20, 212, 1]]);
    expect(stuk(r, "S2")).toEqual([[22, 212, 1]]);
    expect(stuk(r, "P3")).toEqual([[152, 212, 1]]);
    expect(r.buitenmaat).toEqual({ lengte: 154, breedte: 212, hoogte: 22 });
    // CH2, CH4: buitenlinnen in één stuk en binnenlinnen op S1 en S2
    expect(r.linnen).toEqual([
      { code: "linnen", lengte: 536, breedte: 242, aantal: 1 },
      { code: "binnenlinnen S1", lengte: 210, breedte: 56, aantal: 1 },
      { code: "binnenlinnen S2", lengte: 210, breedte: 58, aantal: 1 },
    ]);
  });

  // plan 0.5, 8.5: B heeft nu kopkleppen van bord (0,5 : 0,5), geen stofkleppen van linnen meer
  it("B: lengte 216; S1 22, S2 24; E 150 × 18 (2×); F1 148 × 106, F2 148 × 105 van bord; dicht 154 × 216 × 24", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "B"));
    expect(stuk(r, "P2")).toEqual([[150, 216, 1]]);
    expect(stuk(r, "S1")).toEqual([[22, 216, 1]]);
    expect(stuk(r, "S2")).toEqual([[24, 216, 1]]);
    expect(stuk(r, "E")).toEqual([[150, 18, 2]]);
    expect(stuk(r, "F1")).toEqual([[148, 106, 1]]);
    expect(stuk(r, "F2")).toEqual([[148, 105, 1]]);
    expect(r.linnen!.map((l) => l.code)).not.toContain("F");
    expect(r.buitenmaat).toEqual({ lengte: 154, breedte: 216, hoogte: 24 });
  });

  it("C: S1 22; S2 24; E 150 × 18; F1 78; F2 133; dicht 154 × 216 × 24", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "C"));
    expect(stuk(r, "S1")).toEqual([[22, 216, 1]]);
    expect(stuk(r, "S2")).toEqual([[24, 216, 1]]);
    expect(stuk(r, "E")).toEqual([[150, 18, 2]]);
    expect(stuk(r, "F1")).toEqual([[148, 78, 1]]);
    expect(stuk(r, "F2")).toEqual([[148, 133, 1]]);
    expect(r.buitenmaat).toEqual({ lengte: 154, breedte: 216, hoogte: 24 });
  });

  it("melding bij te dikke inhoud: kies O2 of O3", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "A");
    o.parameters.T = vast(80);
    delete o.parameters.aantal;
    delete o.parameters.dikte;
    expect(berekenTemplate(o).meldingen.map((m) => m.code)).toContain("inhoud-te-dik");
  });

  it("test 28: S1 en S2 3 hoger (T + 3) → vrije lengte lipje + 3", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "a5x3");
    const voor = berekenTemplate(o);
    o.parameters.dikte = vast(6);
    const na = berekenTemplate(o);
    expect(stuk(na, "S1")[0]![0]).toBe(23);
    expect(stuk(na, "S2")[0]![0]).toBe(25);
    expect(na.sluiting!.vrijeLengte - voor.sluiting!.vrijeLengte).toBe(1.5);
  });
});

describe("H13 sluiting", () => {
  // plan 0.5, 8.5: B heeft nu kopkleppen van bord (S1 = Tc + 3t = 22): vrije lengte 25, zoals C
  it("chitsu: pen aan P3, lus op S1 midden; vrije lengte 24 (A) of 25 (B, C); 2 sluitingen (S3)", () => {
    for (const [id, vrij] of [["A", 24], ["B", 25], ["C", 25]] as const) {
      const s = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", id)).sluiting!;
      expect(s.penAan).toBe("P3");
      expect(s.lusOp).toBe("S1");
      expect(s.vrijeLengte, id).toBe(vrij);
      expect(s.posities).toHaveLength(2);
    }
  });

  it("O4: pen aan K4, lus op K0 12 onder de naad, vrije lengte 24,5", () => {
    const s = berekenTemplate(nieuwOntwerpVan("o4", "nl")).sluiting!;
    expect(s.penAan).toBe("K4");
    expect(s.lusOp).toBe("K0");
    expect(s.vrijeLengte).toBe(24.5);
    expect(s.posities).toHaveLength(2);
  });

  it("S7: een nagemeten lusplaats gaat voor", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "a5x3");
    o.sluiting = { aantal: 3, penLengte: 30, lusPositie: { waarde: 14, bron: "nagemeten", status: "vastgezet" } };
    const s = berekenTemplate(o).sluiting!;
    expect(s.vrijeLengte).toBe(26);
    expect(s.posities).toHaveLength(3);
  });

  it("stuklijst: pen, lipje en lus", () => {
    const s = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "a5x3")).sluiting!;
    expect(s.pen).toEqual({ lengte: 30, breedte: 7, dikte: 3 });
    // S4: lipje = vrije lengte + lijmvlak ≥ 25
    expect(s.lipje).toEqual({ breedte: 8, lengte: 24 + 25 });
    expect(s.lus).toEqual({ afstandSneden: 10, snedeLengte: 7, hoogte: 4, breedte: 6 });
  });
});

describe("chitsu: geldige bestanden", () => {
  it("opslaan → openen", () => {
    for (const id of ["chitsu"] as const) {
      const o = nieuwOntwerpVan(id, "nl");
      expect(leesOntwerp(schrijfOntwerp(o))).toEqual({ ok: true, ontwerp: o });
      expect(berekenTemplate(o).blokken.length).toBeGreaterThanOrEqual(5);
    }
  });
});
