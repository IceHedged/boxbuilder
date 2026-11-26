// X6/X7 (plan 0.4), H18: nieuwe templates met hun testwaarden (hoofdstuk 3 van plan 0.4) en snapshots.
import { describe, expect, it } from "vitest";
import { botsingVan, controleerBotsing } from "../src/kern/botsing";
import type { Ontwerp } from "../src/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/kern/templates";

const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
function ontwerp(id: Ontwerp["template"], extra: Record<string, number> = {}): Ontwerp {
  const o = nieuwOntwerpVan(id, "nl");
  for (const [k, w] of Object.entries(extra)) o.parameters[k] = par(w);
  return o;
}
const rond = (n: number) => Math.round(n * 10) / 10;

describe("H18.2: D3 diagonale kubus", () => {
  it("DL-a: a = 14, b = 100, scharnier links, kraag 98 → hoek 37,0°; naad 142,8; vrij tot 120°", () => {
    const r = berekenTemplate(ontwerp("d3"));
    expect(rond(r.afgeleid.hoek!)).toBe(37);
    expect(rond(r.afgeleid.naad!)).toBe(142.8);
    expect(r.afgeleid).toMatchObject({ a: 14, b: 100, hk: 98, hkMax: 100 });
    expect(r.meldingen).toEqual([]);
    const b = botsingVan(r)!;
    expect(b.samen).toEqual({});
    expect(b.apart).toEqual({});
  });

  it("DL-b: kraag 106 → botst bij 1°; voorstel kraag max. 100 (DL3)", () => {
    const r = berekenTemplate(ontwerp("d3", { hk: 106 }));
    expect(r.meldingen).toContainEqual({ code: "kraag-te-hoog", waarden: { max: 100 } });
    const b = controleerBotsing(r.blokken, r.scharnieren!);
    expect(b.samen.KV1?.hoek ?? b.samen.KZ2?.hoek).toBe(1);
    expect(Object.values(b.samen).some((x) => x.met.startsWith("DZR") || x.met === "DZR")).toBe(true);
  });

  it("DL-c: a = 57, b = 57 → hoek 0° → DL1", () => {
    const r = berekenTemplate(ontwerp("d3", { a: 57, b: 57 }));
    expect(r.afgeleid.hoek).toBe(0);
    expect(r.meldingen).toContainEqual({ code: "naad-te-vlak", waarden: { hoek: 0, min: 15 } });
  });

  it("voor- en achterwand zijn polygonen (vierhoeken); zijwanden rechthoeken (M4)", () => {
    const r = berekenTemplate(ontwerp("d3"));
    const plaat = (c: string) => r.karton.find((p) => p.code === c)!;
    expect(plaat("BV").vorm).toHaveLength(4);
    expect(plaat("DV").vorm).toHaveLength(4);
    expect(plaat("BZL").vorm).toBeUndefined();
    expect([plaat("BZL").lengte, plaat("BZL").breedte]).toEqual([110, 13.5]);
    expect([plaat("BZR").lengte, plaat("BZR").breedte]).toEqual([110, 99.5]);
    // M3: kraagdelen hk − t − p = 95,8 → 95,5 (naar beneden)
    expect([plaat("KV").lengte, plaat("KV").breedte]).toEqual([109.5, 95.5]);
  });
});

describe("H18.1: D2 ladekast met diagonale deuren", () => {
  it("korpus 164 × 127 × 134 (L1); buiten 168 × 129 × 138 (L2); r = 0,6 + 1 = 1,6", () => {
    const r = berekenTemplate(ontwerp("d2"));
    expect(r.afgeleid).toMatchObject({ Kx: 164, Kz: 127, Kh: 134, Mx: 168, Mz: 129, Mh: 138, r: 1.6, S: 84, PL: 0, PR: 168 });
    expect(r.buitenmaat).toEqual({ lengte: 168, breedte: 129, hoogte: 138 });
    // O5-lade met frontplaat en r = 1,6: diepte 125 − 0,2 − 1 − 2 − 0,6 − 1,6 = 119,6 → 119,5
    const lz = r.karton.find((p) => p.code === "LZ")!;
    expect(lz.lengte).toBe(119.5 - 4);
  });

  it("DL-d: S = 84, P_L = 0, P_R = 168: beide deuren vrij tot 110°, samen en apart", () => {
    const b = botsingVan(berekenTemplate(ontwerp("d2")))!;
    expect(b.samen).toEqual({});
    expect(b.apart).toEqual({});
    expect(b.maxHoek).toEqual({ deurL: 110, deurR: 110 });
  });

  it("de deurdriehoek is een driehoek; de middendriehoek ligt tussen de deuren", () => {
    const r = berekenTemplate(ontwerp("d2"));
    expect(r.karton.find((p) => p.code === "DD")!.vorm).toHaveLength(3);
    expect(r.karton.find((p) => p.code === "DD")!.aantal).toBe(4);
    expect(r.karton.find((p) => p.code === "MD")!.vorm!.length).toBeGreaterThanOrEqual(3);
    expect(r.karton.find((p) => p.code === "DV")).toMatchObject({ lengte: 81.5, breedte: 138, aantal: 2 });
    expect(r.karton.find((p) => p.code === "DZ")).toMatchObject({ lengte: 129, breedte: 138, aantal: 2 });
  });
});

describe("H18.3: D4 vleugelkubus", () => {
  it("dicht 98 × 98 × 95; schalen open 0–180° vrij", () => {
    const r = berekenTemplate(ontwerp("d4"));
    expect(r.buitenmaat).toEqual({ lengte: 98, breedte: 98, hoogte: 95 });
    const b = botsingVan(r)!;
    expect(b.samen).toEqual({});
    expect(b.apart).toEqual({});
    expect(b.maxHoek).toEqual({ schaalL: 180, schaalR: 180 });
  });

  it("M5: lint standaard (2 × 95 + 98 + 300 = 588); pen met lus als keuze", () => {
    expect(berekenTemplate(ontwerp("d4")).band).toEqual([{ code: "lint", lengte: 588, breedte: 10, aantal: 1 }]);
    const pen = berekenTemplate(ontwerp("d4", { sluiting: 1 }));
    expect(pen.band).toEqual([]);
    expect(pen.sluiting!.posities).toHaveLength(2);
  });
});

describe("H18.4: D6 molenwiek", () => {
  it("vak 81 × 81; lade 79 × 81 × 47 (4×), elk naar een andere kant", () => {
    const r = berekenTemplate(ontwerp("d6"));
    expect(r.afgeleid).toMatchObject({ vak: 81, ladeB: 79, ladeD: 81, ladeH: 47 });
    expect(r.karton.find((p) => p.code === "LV")).toMatchObject({ lengte: 79, breedte: 47, aantal: 8 });
    expect(r.lades!.map((l) => l.richting)).toEqual([[0, 0, 1], [-1, 0, 0], [0, 0, -1], [1, 0, 0]]);
    expect(r.karton.find((p) => p.code === "HW")).toMatchObject({ lengte: 83, breedte: 49, aantal: 4 });
  });
});

describe("H18.5: D7 middenklep met kopkappen", () => {
  it("middenklep lengte 224 − 2·70 − 2·1 = 82; kap 70 × 114 met een boog in stappen van 10°", () => {
    const r = berekenTemplate(ontwerp("d7"));
    expect(r.afgeleid.lm).toBe(82);
    expect(r.karton.find((p) => p.code === "MK")).toMatchObject({ lengte: 82, breedte: 114 });
    const kap = r.karton.find((p) => p.code === "KK")!;
    expect([kap.lengte, kap.breedte, kap.aantal]).toEqual([70, 114, 2]);
    // 4 hoekpunten + 19 boogpunten (−90° … 90°, om de 10°)
    expect(kap.vorm).toHaveLength(23);
    expect(botsingVan(r)!.samen).toEqual({});
  });
});

describe("snapshots per nieuwe template", () => {
  for (const id of ["bakkentoren", "d2", "d3", "d4", "d6", "d7"] as const) {
    it(`${id}: stuklijst, buitenmaat, scharnieren`, () => {
      const r = berekenTemplate(nieuwOntwerpVan(id, "nl"));
      expect({
        karton: r.karton.map((p) => `${p.code} ${p.lengte} × ${p.breedte} ${p.aantal}×${p.vorm ? ` (${p.vorm.length} punten)` : ""}`),
        buitenmaat: r.buitenmaat,
        scharnieren: (r.scharnieren ?? []).map((s) => `${s.id} ${s.blokken.length} delen`),
        lades: (r.lades ?? []).length,
      }).toMatchSnapshot();
    });
  }
});
