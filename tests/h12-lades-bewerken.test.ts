// H12.8 (plan 0.5, hoofdstuk 7, Y5): lades bewerken: elke lade is een segment met een eigen vakindeling.
import { metFrontplaat } from "./voorbeeld";
import { describe, expect, it } from "vitest";
import { kopieerNaarAlleLades } from "../src/boxbuilder/kern/templates/lades";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const drieVakken: Vakindeling = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 1 }] }] };

function aantal(o: Ontwerp, code: string): number {
  return effectieveStuklijst(o, berekenTemplate(o)).karton.filter((r) => r.code === code).reduce((s, r) => s + r.aantal, 0);
}

describe("LD1: elke lade is een segment", () => {
  it.each([
    ["o3", 1],
    ["o4", 1],
    ["o5", 3],
    ["d2", 3],
    ["d6", 4],
  ] as const)("%s: %i lades → segmenten lade1 …", (id, n) => {
    const r = berekenTemplate(nieuwOntwerpVan(id, "nl"));
    for (let i = 1; i <= n; i++) {
      const s = r.segmenten[`lade${i}`];
      expect(s, `lade${i}`).toBeDefined();
      // standaard 1 vak
      expect(s!.vakindeling.rijen.flatMap((x) => x.vakken)).toHaveLength(1);
    }
    expect(r.segmenten[`lade${n + 1}`]).toBeUndefined();
  });

  it("LD4: O5: netto = lade binnen − 2p; hs = lade binnenhoogte − p − 1", () => {
    const r = berekenTemplate(metFrontplaat(nieuwOntwerpVan("o5", "nl")));
    // lade 158 × 40, diepte 117 + 2t (bodem 154 × 117): binnen 154 × 117 − 2p
    const s = r.segmenten.lade1!;
    expect(s.netto.lengte).toBeCloseTo(154 - 0.4, 6);
    expect(s.netto.breedte).toBeCloseTo(117 - 0.4, 6);
    // binnenhoogte 40 − 2 = 38 → hs = 38 − 0,2 − 1 = 36,8 → 36,5 (naar beneden)
    expect(s.hs).toBe(36.5);
  });
});

describe("LD3, LD5 (Q1): kopieer naar alle lades", () => {
  it("O5: lade 2 → 3 vakken, kopieer naar alle lades → 6 korte schotten in de stuklijst", () => {
    let o = nieuwOntwerpVan("o5", "nl");
    o = { ...o, segmenten: { ...(o.segmenten ?? {}), lade2: { vakindeling: drieVakken } } };
    expect(aantal(o, "SK")).toBe(2);
    o = kopieerNaarAlleLades(o, berekenTemplate(o), "lade2");
    expect(aantal(o, "SK")).toBe(6);
    // de schotten schuiven mee met hun lade (3D)
    const r = berekenTemplate(o);
    const lade2 = r.lades!.find((l) => l.id === "lade2")!;
    expect(lade2.blokken.filter((b) => r.blokken.find((x) => x.id === b)?.groep === "schot")).toHaveLength(2);
    // schotpapier voor de schotten van de lades
    expect(r.bekleding.find((v) => v.id === "schotten")).toBeDefined();
  });

  it("de blokken van een lade horen bij zijn segment (klik in 3D)", () => {
    const r = berekenTemplate(metFrontplaat(nieuwOntwerpVan("o5", "nl")));
    const lf2 = r.blokken.find((b) => b.id === "LF2")!;
    expect(lf2.segment).toBe("lade2");
  });
});
