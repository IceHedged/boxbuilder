// Plan 0.8, W5 (H25.5, HM1–HM9, 6.3): samenvoegen. Testgevallen 6.3 voor de bakkentoren (HM4a: per laag).
import { describe, expect, it } from "vitest";
import { botsingInBaan } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

describe("6.3, HM4a: bakken verlijmen per laag", () => {
  const o = nieuwOntwerpVan("bakkentoren", "nl");
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  const stap = model.stappen.find((s) => s.id === "samen.bakkenVerlijmen")!;
  it("geen fout; per laag één beeld en één beeld aandrukken", () => {
    expect(fouten).toEqual([]);
    expect(stap.beelden).toHaveLength((r.lagen?.length ?? 0) + 1);
    expect(stap.beelden.at(-1)!.soort).toBe("aandrukken");
  });
  it("elke bak: geen botsing in de baan; eindstand = de hoogte uit r.lagen (y0)", () => {
    const lagen = [...(r.lagen ?? [])].sort((a, b) => a.y0 - b.y0);
    stap.beelden.slice(0, -1).forEach((b, i) => {
      expect(botsingInBaan(b), b.id).toBeUndefined();
      const eind = b.beweging!.eind;
      const actie = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
      expect(Math.min(...actie.map((x) => x.min[1]))).toBeGreaterThanOrEqual(lagen[i]!.y0 - 1e-6);
      expect(eind[1]).toBeGreaterThan(lagen[i]!.y0);
    });
  });
  it("BC10: de bakken die nog komen, staan in het beeld", () => {
    const eerste = stap.beelden[0]!;
    const ids = new Set(eerste.delen.map((d) => d.blok.id));
    for (const l of r.lagen ?? []) expect(ids.has(`L${l.i}A`), `L${l.i}A`).toBe(true);
  });
});
