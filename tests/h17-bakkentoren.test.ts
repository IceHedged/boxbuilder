// X3 (plan 0.4), H17: template bakkentoren. Testwaarden BT-a … BT-f (H17.4, met L3), BT1–BT3, DL-e.
import { describe, expect, it } from "vitest";
import { controleerBotsing } from "../src/boxbuilder/kern/botsing";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
function toren(extra: Record<string, number> = {}, preset?: string): Ontwerp {
  const o = nieuwOntwerpVan("bakkentoren", "nl", preset);
  for (const [k, w] of Object.entries(extra)) o.parameters[k] = par(w);
  return o;
}
const regel = (o: Ontwerp, code: string) => berekenTemplate(o).karton.filter((p) => p.code === code);

describe("H17.4: testwaarden", () => {
  it("BT-a: D1 117 × 117, n = 5, dak, H = 160 → Sx = Sy = 122; hb = 30; wanden 122 × 160 en 118 × 160 (L3); driehoek 117 × 117", () => {
    const o = toren();
    const r = berekenTemplate(o);
    expect(r.afgeleid).toMatchObject({ Sx: 122, Sy: 122, hb: 30, H: 160 });
    expect(regel(o, "WL").map((p) => [p.lengte, p.breedte, p.aantal])).toEqual([[122, 160, 2]]);
    expect(regel(o, "WK").map((p) => [p.lengte, p.breedte, p.aantal])).toEqual([[118, 160, 2]]);
    const dd = regel(o, "DD")[0]!;
    expect([dd.lengte, dd.breedte, dd.aantal]).toEqual([117, 117, 4]);
    expect(dd.vorm).toHaveLength(3);
    expect(r.buitenmaat).toEqual({ lengte: 122, breedte: 122, hoogte: 160 });
    expect(r.lagen!.map((l) => l.helft)).toEqual(["A", "B", "A", "B", "A"]);
    expect(r.meldingen).toEqual([]);
  });

  it("BT-b: n = 6, totale hoogte vast → hb = 24,5", () => {
    expect(berekenTemplate(toren({ n: 6 })).afgeleid.hb).toBe(24.5);
  });

  it("BT-c: n = 6, bakhoogte vast (hb 30) → H = 191", () => {
    const r = berekenTemplate(toren({ n: 6, vast: 1, hb: 30 }));
    expect(r.afgeleid).toMatchObject({ hb: 30, H: 191 });
    expect(r.buitenmaat.hoogte).toBe(191);
  });

  it("BT-d: n = 8 → hb = 18; binnenhoogte 16 < 20 → waarschuwing (M1)", () => {
    const r = berekenTemplate(toren({ n: 8 }));
    expect(r.afgeleid.hb).toBe(18);
    expect(r.meldingen).toContainEqual({ code: "bak-te-laag", waarden: { hb: 18, binnen: 16, min: 20 } });
  });

  it("BT-e: preset D5 (124 × 124, n = 2, deksel, hb = 62) → Sx = Sy = 129; H = 125; dekselbak binnen 130,5 × 130,5; hd = 56", () => {
    const o = toren({}, "d5");
    const r = berekenTemplate(o);
    expect(r.afgeleid).toMatchObject({ Sx: 129, Sy: 129, H: 125, hd: 56 });
    const F = regel(o, "F")[0]!;
    expect([F.lengte, F.breedte]).toEqual([130.5, 130.5]);
    expect(regel(o, "DD")).toEqual([]);
    expect(r.sluiting).toBeUndefined();
    // H17.3: de onderste bak staat op tafel
    expect(r.lagen!.map((l) => l.y0)).toEqual([0, 63]);
  });

  it("BT-f: rechthoekig 155 × 95, n = 3, dak → Sx = 160, Sy = 100; vrij tot 120°", () => {
    const r = berekenTemplate(toren({ Ab: 155, Db: 95, n: 3 }));
    expect(r.afgeleid).toMatchObject({ Sx: 160, Sy: 100 });
    const b = controleerBotsing(r.blokken, r.scharnieren!);
    expect(b.samen).toEqual({});
    expect(b.apart).toEqual({});
  });

  it("BT-a: vrij tot 120°, samen en apart", () => {
    const r = berekenTemplate(toren());
    expect(r.botsing).toBe(true);
    const b = controleerBotsing(r.blokken, r.scharnieren!);
    expect(b.samen).toEqual({});
    expect(b.maxHoek).toEqual({ helftB: 120 });
  });
});

describe("H17.1: bouw, BT1–BT3", () => {
  it("BT1: elke bak zit in de hoek van één helft; de bakken van helft B draaien met B mee", () => {
    const r = berekenTemplate(toren());
    const inB = new Set(r.scharnieren![0]!.blokken);
    expect(inB.has("L1A")).toBe(false);
    expect(inB.has("L2A")).toBe(true);
    expect(inB.has("WB1") && inB.has("WB2") && inB.has("DB1") && inB.has("DB2")).toBe(true);
    // bak 1 (bekleed, + p) tegen de binnenkant van de wanden van A (achter, rechts)
    const a = r.blokken.filter((b) => b.id.startsWith("L1"));
    expect(Math.max(...a.map((b) => b.max[0]))).toBeCloseTo(61 - 2 - 0.2);
    expect(Math.min(...a.map((b) => b.min[2]))).toBeCloseTo(-61 + 2 + 0.2);
  });

  it("BT3: per laag de helft omwisselen (laag 2 naar A); de controle blijft vrij", () => {
    const r = berekenTemplate(toren({ helft2: 0 }));
    expect(r.lagen!.map((l) => l.helft)).toEqual(["A", "A", "A", "B", "A"]);
    expect(new Set(r.scharnieren![0]!.blokken).has("L2A")).toBe(false);
    expect(controleerBotsing(r.blokken, r.scharnieren!).samen).toEqual({});
  });

  it("K4, M9: scharnierhoek voor = spiegelbeeld; de toren blijft vrij", () => {
    const r = berekenTemplate(toren({ scharnierhoek: 1 }));
    expect(r.scharnieren![0]!.punt).toEqual([-61, 0, 61]);
    expect(controleerBotsing(r.blokken, r.scharnieren!).samen).toEqual({});
  });

  it("K3: n buiten 2–12 → op de grens, met een melding", () => {
    expect(berekenTemplate(toren({ n: 1 })).lagen).toHaveLength(2);
    const r = berekenTemplate(toren({ n: 13 }));
    expect(r.lagen).toHaveLength(12);
    expect(r.meldingen).toContainEqual({ code: "lagen-grens", waarden: { n: 12, min: 2, max: 12 } });
  });

  it("K6: elke bak is een segment; een vakindeling per laag geeft schotten in die laag", () => {
    const o = toren();
    o.segmenten = { laag3: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] } } };
    const r = berekenTemplate(o);
    expect(Object.keys(r.segmenten)).toEqual(["laag1", "laag2", "laag3", "laag4", "laag5"]);
    expect(r.blokken.some((b) => b.id === "L3SK1")).toBe(true);
    expect(r.blokken.some((b) => b.id === "L2SK1")).toBe(false);
  });

  it("K7, H17.5: D1 sluiting pen met lus op de hoogte H (S3: 2 sluitingen)", () => {
    const s = berekenTemplate(toren()).sluiting!;
    expect(s.penAan).toBe("WA2");
    expect(s.lusOp).toBe("WB1");
    expect(s.posities.map((x) => Math.round(x * 10) / 10)).toEqual([35.2, 124.8]);
  });
});

describe("DL-e: daldriehoek per helft", () => {
  it("een polygoon met 3 punten; naad j = 1 langs de diagonaal", () => {
    const r = berekenTemplate(toren());
    const A = r.blokken.find((b) => b.id === "DA2")!.prisma!.punten;
    const B = r.blokken.find((b) => b.id === "DB2")!.prisma!.punten;
    expect(A).toHaveLength(3);
    expect(B).toHaveLength(3);
    // afstand van elk punt tot de diagonaal x = z (vierkant): de schuine zijden liggen 0,5 aan elke kant
    const afstand = ([x, z]: [number, number]) => (x - z) / Math.SQRT2;
    const schuinA = A.map(afstand).filter((d) => d > 0.4 && d < 0.6);
    const schuinB = B.map(afstand).filter((d) => d < -0.4 && d > -0.6);
    expect(schuinA).toHaveLength(2);
    expect(schuinB).toHaveLength(2);
    expect(Math.min(...schuinA) - Math.max(...schuinB)).toBeCloseTo(1);
  });
});
