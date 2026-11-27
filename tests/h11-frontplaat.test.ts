// H11.5, N14 (plan 0.6, 6.7): de frontplaat van een lade is optioneel en standaard uit; oude bestanden houden hem.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { metFrontplaat } from "./voorbeeld";

describe("N14: frontplaat", () => {
  it("O5 standaard: elke lade heeft 4 wanden en geen LF; de lade is t dieper", () => {
    const r = berekenTemplate(nieuwOntwerpVan("o5", "nl"));
    expect(r.karton.some((p) => p.code === "LF")).toBe(false);
    const lade1 = r.lades!.find((l) => l.id === "lade1")!.blokken;
    expect(lade1.filter((id) => /^L[VZ]/.test(id))).toHaveLength(4);
    // H11.5: diepte = D − p − 1 − tf − 3p − r = 125 − 0,2 − 1 − 0 − 0,6 − 0 = 123,2 → 123 (naar beneden); bodem 154 × 119
    expect(r.karton.find((p) => p.code === "LB")).toMatchObject({ lengte: 154, breedte: 119 });
    expect(r.karton.find((p) => p.code === "LZ")).toMatchObject({ lengte: 119, breedte: 40 });
    expect(r.bekleding.find((v) => v.id === "lade.front")?.extra?.front?.tf).toBe(0);
  });

  it("met de schakelaar aan: zoals tot 0.5 (tf = t, LF 158 × 40, bodem 154 × 117)", () => {
    const r = berekenTemplate(metFrontplaat(nieuwOntwerpVan("o5", "nl")));
    expect(r.karton.find((p) => p.code === "LF")).toMatchObject({ lengte: 158, breedte: 40, aantal: 3 });
    expect(r.karton.find((p) => p.code === "LB")).toMatchObject({ lengte: 154, breedte: 117 });
  });

  it("een nieuw ontwerp bewaart frontplaat 0; een bestand van vóór 0.6 (O5, D2) houdt de frontplaat, met een melding", () => {
    expect(nieuwOntwerpVan("o5", "nl").parameters.frontplaat?.waarde).toBe(0);
    for (const naam of ["o5", "d2"]) {
      const r = leesOntwerp(readFileSync(`tests/fixtures/0.4/${naam}.boxbuilder`, "utf8"));
      expect(r.ok).toBe(true);
      if (!r.ok) continue;
      expect(r.ontwerp.parameters.frontplaat?.waarde, naam).toBe(1);
      expect(r.waarschuwingen?.map((w) => w.code) ?? [], naam).toContain("frontplaat-behouden");
      expect(berekenTemplate(r.ontwerp).karton.some((p) => p.code === "LF"), naam).toBe(true);
    }
  });
});
