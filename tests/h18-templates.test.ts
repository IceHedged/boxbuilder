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
