// H18.5 (vanaf 0.5, N7, plan 0.5, 8.6): D7 opnieuw volgens foto img/box7.jpg: binnendoos met vaste bovenplaten en
// middenklep, kopkappen die ov = 10 over de klep schuiven. Testwaarden letterlijk uit 8.6.
import { describe, expect, it } from "vitest";
import { leesOntwerp } from "../src/kern/bestand";
import { botsingVan } from "../src/kern/botsing";
import type { Ontwerp } from "../src/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/kern/templates";

const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
function ontwerp(extra: Record<string, number> = {}): Ontwerp {
  const o = nieuwOntwerpVan("d7", "nl");
  for (const [k, w] of Object.entries(extra)) o.parameters[k] = par(w);
  return o;
}
const stuk = (o: Ontwerp, code: string) => berekenTemplate(o).karton.filter((d) => d.code === code).map((d) => [d.lengte, d.breedte, d.aantal]);

describe("8.6 testgeval: doos binnen 220 × 110 × 50, e = 70, ov = 10", () => {
  it("Lo 224; Lm 108; vaste plaat 57,5 (2×)", () => {
    const r = berekenTemplate(ontwerp());
    expect(r.afgeleid).toMatchObject({ Lo: 224, Lm: 108, vast: 57.5 });
    expect(stuk(ontwerp(), "MK")).toEqual([[108, 114, 1]]);
    expect(stuk(ontwerp(), "BP")).toEqual([[57.5, 114, 2]]);
  });

  it("binnendoos: bodem Li × Wi, lange wand Lo × (Hi + t) 2×, korte wand Wi × (Hi + t) 2×; Ho = Hi + 2t", () => {
    const o = ontwerp();
    expect(stuk(o, "A")).toEqual([[220, 110, 1]]);
    expect(stuk(o, "B")).toEqual([[224, 52, 2]]);
    expect(stuk(o, "C")).toEqual([[110, 52, 2]]);
    expect(berekenTemplate(o).afgeleid.Ho).toBe(54);
  });

  it("vaste platen, middenklep en naad j sluiten de lengte: 2 × 57,5 + 108 + 1 = Lo", () => {
    const a = berekenTemplate(ontwerp()).afgeleid;
    expect(2 * a.vast! + a.Lm! + 1).toBe(a.Lo);
  });

  it("kap binnen = (Wo + 2p + 1) × (Ho + 2p + 1) naar boven op 0,5 = 115,5 × 55,5; diepte e − t = 68", () => {
    const o = ontwerp();
    const a = berekenTemplate(o).afgeleid;
    expect([a.kapB, a.kapH, a.kapD]).toEqual([115.5, 55.5, 68]);
    // kap = bouwsteen bak (liggend): bodem = kopse kant, wanden om de bodem (H1)
    expect(stuk(o, "KA")).toEqual([[115.5, 55.5, 2]]);
    expect(stuk(o, "KC")).toEqual([[55.5, 70, 4]]);
    expect(stuk(o, "KB")).toEqual([[119.5, 70, 2]]);
    // bovenwand met de uitsparing (halve cirkel ru aan de binnenrand), als polygoon
    const ku = berekenTemplate(o).karton.find((d) => d.code === "KU")!;
    expect([ku.lengte, ku.breedte, ku.aantal]).toEqual([70, 119.5, 2]);
    expect(ku.vorm!.length).toBeGreaterThan(4);
  });

  it("uitsparing is optioneel: zonder uitsparing 4 gelijke wanden KB, geen KU", () => {
    const o = ontwerp({ uitsparing: 0 });
    expect(stuk(o, "KB")).toEqual([[119.5, 70, 4]]);
    expect(stuk(o, "KU")).toEqual([]);
  });

  it("scharnier middenklep: linnen (Lm − 4) × (2 × 15 + j) = 104 × 31", () => {
    const r = berekenTemplate(ontwerp());
    expect(r.bekleding.some((v) => v.id === "scharnier")).toBe(true);
    const ls = r.linnenScharnieren!.filter((x) => x.draai === "middenklep");
    expect(ls.map((x) => [x.lengte, x.breedte])).toEqual([[104, 31]]);
  });

  it("buitenmaat dicht: Lo × (kap buiten) — de kappen zijn het breedst en het hoogst", () => {
    const r = berekenTemplate(ontwerp());
    expect(r.buitenmaat).toEqual({ lengte: 224 + 2 * 2, breedte: 119.5, hoogte: 59.5 });
  });
});

describe("8.6 3D en KB: kappen en klep", () => {
  it("schuif 'kappen' 0 … ov + 5 = 15; klep 0–110°", () => {
    const r = berekenTemplate(ontwerp());
    expect(r.lades).toEqual([expect.objectContaining({ id: "kappen", afstand: 15 })]);
    const klep = r.scharnieren!.find((s) => s.id === "middenklep")!;
    expect(Math.round((klep.hoek * 180) / Math.PI)).toBe(110);
  });

  it("KB: de klep botst bij kappen dicht", () => {
    const b = botsingVan(berekenTemplate(ontwerp()), { kappen: 0 })!;
    expect(b.samen.MK?.scharnier).toBe("middenklep");
    expect(b.samen.MK!.hoek).toBeLessThanOrEqual(2);
  });

  it("KB: kappen minder dan ov naar buiten (9 mm): de klep botst nog", () => {
    const b = botsingVan(berekenTemplate(ontwerp()), { kappen: 9 / 15 })!;
    expect(b.samen.MK).toBeDefined();
  });

  it("KB: kappen ≥ ov naar buiten: de klep is vrij", () => {
    for (const stand of [10 / 15, 1]) {
      const b = botsingVan(berekenTemplate(ontwerp()), { kappen: stand })!;
      expect(b.samen, String(stand)).toEqual({});
    }
  });
});

describe("8.6 bekleding en migratie", () => {
  it("vlakken: doos.buiten, doos.binnen, bovenplaat, middenklep.buiten, middenklep.binnen, kap.buiten, kap.binnen, scharnier", () => {
    const ids = berekenTemplate(ontwerp()).bekleding.map((v) => v.id);
    expect(ids).toEqual(["doos.buiten", "doos.binnen", "bovenplaat", "middenklep.buiten", "middenklep.binnen", "kap.buiten", "kap.binnen", "scharnier"]);
  });

  it("trekker (lintje) aan de voorrand van de klep in de stuklijst", () => {
    expect(berekenTemplate(ontwerp()).band).toContainEqual(expect.objectContaining({ code: "trekker" }));
  });

  it("een bestand van 0.4 (onderbak L × W × Ho = 224 × 114 × 52) opent met doos binnen 220 × 110 × 50", () => {
    const o = nieuwOntwerpVan("d7", "nl") as unknown as { parameters: Record<string, unknown>; bekleding: { vlakken: string }[] };
    const oud = {
      ...o,
      parameters: { L: par(224), W: par(114), Ho: par(52), e: par(70), ru: par(25) },
      bekleding: o.bekleding.map((b) => ({ ...b, vlakken: b.vlakken.replace(/^doos\./, "onderbak.") })),
    };
    const r = leesOntwerp(JSON.stringify(oud));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const p = r.ontwerp.parameters;
    expect([p.Li?.waarde, p.Wi?.waarde, p.Hi?.waarde, p.e?.waarde, p.ru?.waarde]).toEqual([220, 110, 50, 70, 25]);
    expect(p.L).toBeUndefined();
    expect((r.ontwerp.bekleding ?? []).map((b) => b.vlakken)).toContain("doos.buiten");
  });
});
