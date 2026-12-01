// H11.7, N22 (plan 0.6, 6.8): chitsu met sierpapier buiten: linnen scharnierstroken over elke spleet vóór het
// sierpapier (BV5), daarna het sierpapier met een vouwreeks; BV6 groen.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { vouwreeks } from "../src/boxbuilder/kern/bekleding/vouwreeks";
import { context, handleidingBlokken, handleidingStappen, stapBlokken, volgordeFouten, dekking } from "../src/boxbuilder/kern/handleiding";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { vlakIndexen } from "../src/boxbuilder/kern/zicht";

/** Chitsu A met Sierpapier 1 op kast.buiten. */
function metSierpapier(preset = "A", template: "chitsu" | "o2" | "o4" = "chitsu"): Ontwerp {
  const o = nieuwOntwerpVan(template, "nl", template === "chitsu" ? preset : undefined);
  const sier = o.papiersoorten!.find((p) => p.naam === "Sierpapier 1")!;
  o.bekleding = (o.bekleding ?? []).map((b) => (b.vlakken === "kast.buiten" ? { ...b, papier: sier.id } : b));
  return o;
}

describe("N22: chitsu met sierpapier buiten", () => {
  const o = metSierpapier();
  const r = berekenTemplate(o);
  const s = handleidingStappen(o, r);

  it("elke spleet een buitenscharnierstrook van linnen g + 2 × 10 (BB8) × plaatlengte, los in de stuklijst, onder het papier", () => {
    const stroken = r.linnenScharnieren!.filter((x) => x.zijde === "buiten");
    expect(stroken).toHaveLength(4);
    for (const x of stroken) {
      expect(x.apart && x.onderPapier).toBe(true);
      // BB8: g + 2 × 10
      expect([x.breedte, x.lengte]).toEqual([23, 212]);
    }
  });

  it("BV5: de stroken vóór het sierpapier; BV6 en HL9 groen", () => {
    const onder = s.findIndex((x) => x.id === "kast.onderScharnier");
    const buiten = s.findIndex((x) => x.vlak === "kast.buiten");
    expect(onder).toBeGreaterThan(0);
    expect(onder).toBeLessThan(buiten);
    expect(s[onder]!.scharnieren).toHaveLength(4);
    expect(volgordeFouten(o, r, s)).toEqual([]);
    expect(dekking(o, r, s)).toEqual([]);
  });

  it("de bekleedstap van het sierpapier heeft een vouwreeks (AR2: zonder opvulfases)", () => {
    const stap = s.find((x) => x.vlak === "kast.buiten")!;
    const vlak = alleVlakken(o, r).find((v) => v.id === "kast.buiten")!;
    const k = berekenPapier(o, r).flatMap((x) => x.keuzes).find((x) => x.laag === "kast.buiten")!;
    const fases = vouwreeks(vlak, k.optie.delen.map((d) => d.uitslag!).filter(Boolean), stapBlokken(r, stap, context(r)), { t: 2, zijden: vlakIndexen(vlak, handleidingBlokken(r)) });
    expect(fases.length).toBeGreaterThanOrEqual(1);
  });

  it("met linnen buiten (standaard): geen losse stroken, geen stap onder het papier", () => {
    const a = nieuwOntwerpVan("chitsu", "nl", "A");
    const ra = berekenTemplate(a);
    expect(ra.linnenScharnieren!.some((x) => x.onderPapier)).toBe(false);
    expect(handleidingStappen(a, ra).some((x) => x.id === "kast.onderScharnier")).toBe(false);
  });

  it("6.6: ook de kast van O2 en O4 met sierpapier buiten: eerst de scharnieren, dan de hele buitenkant", () => {
    for (const t of ["o2", "o4"] as const) {
      const ot = metSierpapier("A", t);
      const rt = berekenTemplate(ot);
      const st = handleidingStappen(ot, rt);
      expect(st.findIndex((x) => x.id === "kast.onderScharnier"), t).toBeLessThan(st.findIndex((x) => x.vlak === "kast.buiten"));
      expect(volgordeFouten(ot, rt, st), t).toEqual([]);
    }
  });
});
