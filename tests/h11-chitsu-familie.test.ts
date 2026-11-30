// H11.7 (plan 0.5, 8.5, N6, N10): chitsu als één familie met de presets A, B, C. Testwaarden 3 × A5 × 5 letterlijk uit 8.5.
import { describe, expect, it } from "vitest";
import { alleVlakken, laagVoor } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { contextVan, optiesVoorVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";

const AUTO = { methode: "automatisch" as const };
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

function linnen(o: Ontwerp) {
  const r = berekenTemplate(o);
  const v = alleVlakken(o, r).find((x) => x.id === "kast.buiten")!;
  const opties = optiesVoorVlak(v, laagVoor(o, "kast.buiten") ?? AUTO, contextVan(o, pasOnderdelenToe(r.blokken, o.onderdelen))).opties;
  return opties[0]!.delen;
}

/** N10: loodrechte afstand van het hoekpunt van het grijsbord (omslag 15 van beide randen) tot de eerste knip van 45°. */
function marge(o: Ontwerp): number {
  const u = linnen(o)[0]!.uitslag!;
  const [a, b] = u.contour as [{ x: number; y: number }, { x: number; y: number }];
  // de contour begint met (c, 0); de knip loopt van (0, c) naar (c, 0): x + y = c (punten afgerond, schoon)
  expect(b.y).toBe(0);
  return (15 + 15 - a.x) / Math.SQRT2;
}

describe("8.5 testgeval A (3 × A5 × 5)", () => {
  it("platen 150 × 212 / 20 / 150 / 22 / 152; linnen 536 × 242 in één stuk", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "a5x3");
    const r = berekenTemplate(o);
    expect(r.karton.map((d) => [d.code, d.lengte, d.breedte])).toEqual([
      ["P1", 150, 212],
      ["S1", 20, 212],
      ["P2", 150, 212],
      ["S2", 22, 212],
      ["P3", 152, 212],
    ]);
    const d = linnen(o);
    expect(d).toHaveLength(1);
    expect([d[0]!.uitslag!.breedte, d[0]!.uitslag!.hoogte]).toEqual([536, 242]);
  });

  it("CH4: binnenlinnen S1 = 20 + 6 + 30 = 56 × 210; S2 = 58 × 210", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "a5x3"));
    expect(r.linnen!.filter((l) => l.code.startsWith("binnenlinnen")).map((l) => [l.code, l.breedte, l.lengte])).toEqual([
      ["binnenlinnen S1", 56, 210],
      ["binnenlinnen S2", 58, 210],
    ]);
  });

  it("N10, CH3: hoekmarge 3,5 in de uitslag (t = 2); met t = 3: hoekmarge 5", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "a5x3");
    expect(berekenTemplate(o).afgeleid.hm).toBe(3.5);
    expect(marge(o)).toBeCloseTo(3.5, 4);
    o.instellingen.t = 3;
    expect(berekenTemplate(o).afgeleid.hm).toBe(5);
    expect(marge(o)).toBeCloseTo(5, 4);
  });
});

describe("8.5 preset B: kopkleppen van bord", () => {
  it("S1 22, S2 24, F1 106, F2 105; F1 + F2 + 1 = Hc", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "B"));
    const maat = (c: string) => r.karton.find((d) => d.code === c)!;
    expect([maat("S1").lengte, maat("S2").lengte, maat("F1").breedte, maat("F2").breedte]).toEqual([22, 24, 106, 105]);
    expect(106 + 105 + 1).toBe(r.afgeleid.Hc);
  });

  it("CH2: uitslag kruis in één stuk 540 × 505", () => {
    const d = linnen(nieuwOntwerpVan("chitsu", "nl", "B"));
    expect(d).toHaveLength(1);
    expect([d[0]!.uitslag!.breedte, d[0]!.uitslag!.hoogte]).toEqual([540, 505]);
    // een kruis: meer dan de 8 punten van een rechthoek met afgeknipte hoeken
    expect(d[0]!.uitslag!.contour.length).toBeGreaterThan(8);
  });

  it("CH4: binnenlinnen S1 58 × 214, S2 60 × 214, E 54 × 148 (2×)", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "B"));
    expect(r.linnen!.filter((l) => l.code.startsWith("binnenlinnen")).map((l) => [l.code, l.breedte, l.lengte, l.aantal])).toEqual([
      ["binnenlinnen S1", 58, 214, 1],
      ["binnenlinnen S2", 60, 214, 1],
      ["binnenlinnen E", 54, 148, 2],
    ]);
  });
});

describe("8.5 preset C en CH6", () => {
  it("C: verhouding 0,37 : 0,63 → F1 78, F2 133", () => {
    const r = berekenTemplate(nieuwOntwerpVan("chitsu", "nl", "C"));
    expect(r.karton.filter((d) => d.code.startsWith("F")).map((d) => [d.code, d.breedte])).toEqual([
      ["F1", 78],
      ["F2", 133],
    ]);
  });

  it("CH6: optie Dunne platen in linnen laten → geen binnenpapier op S en E", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "B");
    const platen = (x: Ontwerp) =>
      (berekenTemplate(x).bekleding.find((v) => v.id === "kast.binnen")!.extra!.platen as { code: string }[]).map((p) => p.code);
    expect(platen(o)).toEqual(["P1", "S1", "P2", "S2", "P3", "E", "F1", "F2"]);
    o.parameters.dunneLinnen = vast(1);
    expect(platen(o)).toEqual(["P1", "P2", "P3", "F1", "F2"]);
  });
});

describe("N6: migratie van chitsuA/B/C", () => {
  const oud = (template: string) => {
    const o = nieuwOntwerpVan("chitsu", "nl", "A") as unknown as Record<string, unknown>;
    const p = { ...(o.parameters as Record<string, unknown>) };
    delete p.kleppen;
    delete p.verhouding;
    return JSON.stringify({ ...o, template, parameters: p });
  };
  it("chitsuA opent als preset A zonder melding", () => {
    const r = leesOntwerp(oud("chitsuA"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.ontwerp.template).toBe("chitsu");
    expect(r.ontwerp.parameters.kleppen?.waarde).toBe(0);
    expect(r.waarschuwingen).toBeUndefined();
  });
  it("chitsuB en chitsuC openen als preset B en C met een melding", () => {
    for (const [id, v] of [["B", 0.5], ["C", 0.37]] as const) {
      const r = leesOntwerp(oud(`chitsu${id}`));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.ontwerp.parameters.kleppen?.waarde).toBe(1);
      expect(r.ontwerp.parameters.verhouding?.waarde).toBe(v);
      expect(r.waarschuwingen).toEqual([{ code: "chitsu-herzien", waarden: { preset: id } }]);
    }
  });
});

describe("BB14: chitsu dicht en open zonder overlap (E op de bodem, E = Tc + t)", () => {
  it.each(["A", "B", "C"])("%s", async (p) => {
    const { standVan } = await import("../src/boxbuilder/kern/stand");
    const { overlapVolume } = await import("../src/boxbuilder/kern/instructie/geometrie");
    const { berekenTemplate: bt, nieuwOntwerpVan: nw } = await import("../src/boxbuilder/kern/templates");
    const r = bt(nw("chitsu", "nl", p));
    for (const f of [0, 0.5, 1]) {
      const s = standVan(r, { open: f, lades: {}, deksel: 0 }).filter((b) => b.materiaal === "karton");
      for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) expect(overlapVolume(s[i]!, s[j]!), `${f} ${s[i]!.id}/${s[j]!.id}`).toBeLessThan(0.01);
    }
    if (p !== "A") {
      // dicht: F ligt onder P1, met de bovenkant gelijk aan die van E
      const d = standVan(r, { open: 0, lades: {}, deksel: 0 });
      const y = (id: string) => d.find((b) => b.id === id)!;
      expect(y("F1").max[1]).toBeCloseTo(y("E1").max[1], 6);
      expect(y("P1").min[1]).toBeCloseTo(y("F1").max[1], 6);
    }
  });
});
