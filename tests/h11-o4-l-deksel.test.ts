// H11.3 (plan 0.5, 8.2, N3, Y7): O4 kabinet met L-deksel: K3 en K4 één rigide groep, scharnier op de rug.
import { describe, expect, it } from "vitest";
import { controleerBotsing } from "../src/boxbuilder/kern/botsing";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const r = berekenTemplate(nieuwOntwerpVan("o4", "nl"));
const plaat = (code: string) => {
  const p = r.karton.find((x) => x.code === code)!;
  return [p.lengte, p.breedte];
};

describe("O4: L-deksel (N3)", () => {
  it("testwaarden H11.6 blijven: K1 = K3 = 180 × 138,5; K2 180 × 129; K0 180 × 49; K4 180 × 79,5; doos 180 × 138,5 × 133", () => {
    expect(plaat("K1")).toEqual([180, 138.5]);
    expect(plaat("K3")).toEqual([180, 138.5]);
    expect(plaat("K2")).toEqual([180, 129]);
    expect(plaat("K0")).toEqual([180, 49]);
    expect(plaat("K4")).toEqual([180, 79.5]);
    expect(r.buitenmaat).toEqual({ lengte: 180, breedte: 138.5, hoogte: 133 });
  });

  it("K3 en K4 zijn één groep met het scharnier op de rug (K2–K3); K0 aan K1", () => {
    const deksel = r.scharnieren!.find((s) => s.id === "deksel")!;
    expect(deksel.blokken).toEqual(["K3", "K4"]);
    const K2 = r.blokken.find((b) => b.id === "K2")!;
    // as langs x op de buitenhoek van rug en deksel
    expect(deksel.as).toEqual([1, 0, 0]);
    expect(deksel.punt[2]).toBeCloseTo(K2.min[2], 6);
    expect(deksel.punt[1]).toBeCloseTo(K2.max[1] + 2, 6);
    expect(r.scharnieren!.map((s) => s.id).sort()).toEqual(["K0", "deksel"]);
  });

  it("KB: deksel vrij van 0 tot ten minste 180°, K0 vrij van 0 tot 90° (standaardmaten)", () => {
    const schuift = new Set((r.lades ?? []).flatMap((l) => l.blokken));
    const b = controleerBotsing(r.blokken.filter((x) => !schuift.has(x.id)), r.scharnieren!);
    expect(b.maxHoek.deksel).toBeGreaterThanOrEqual(180);
    expect(b.maxHoek.K0).toBe(90);
    expect(b.samen).toEqual({});
    expect(b.apart).toEqual({});
  });

  it("linnen: K3–K4 is een hoek (afstand t op het linnen); binnen een hoekversterking 2 × 15 × (plaatlengte − 4); scharnieren g + 2 × 10 (BB8)", () => {
    const kast = r.bekleding.find((v) => v.id === "kast.buiten")!;
    const stuk = kast.extra!.stukken![0]!;
    expect(stuk.spleten).toEqual([3, 3, 3, 2]);
    const s = r.linnenScharnieren!.filter((x) => x.zijde === "binnen");
    expect(s.map((x) => `${x.platen.join("-")} ${x.breedte} × ${x.lengte}`)).toEqual(["K0-K1 23 × 176", "K1-K2 23 × 176", "K2-K3 23 × 176", "K3-K4 30 × 176"]);
  });

  it("sluiting blijft: pen aan K4, lus op K0", () => {
    expect(r.sluiting!.penAan).toBe("K4");
    expect(r.sluiting!.lusOp).toBe("K0");
  });
});
